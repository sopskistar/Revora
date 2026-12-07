import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { formatUnits } from 'viem';

const origin = new URL(process.argv[2]).origin;
const capture = process.argv[3];
if (capture) await mkdir(capture, { recursive: true });
const replay = JSON.parse(await readFile(new URL('../evidence/xlayer-mainnet-replay.json', import.meta.url)));
const routes = ['/', '/demo/', '/workspace/', '/checkout/', '/participants/', '/inspect/', '/settlements/', '/proof/', '/attacks/', '/developers/'];
const evidence = { origin, routes: [], operations: 0, viewports: [], unauthenticated: true };
const browser = await chromium.launch({ executablePath: process.env.REVORA_CHROMIUM, args: ['--no-sandbox', '--disable-quic'] });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const page = await context.newPage();
  const unexpected = [];
  page.on('pageerror', (error) => unexpected.push(error.message));
  page.on('request', (request) => {
    if (page.url() === origin + '/demo/' && (request.method() !== 'GET' || new URL(request.url()).origin !== origin)) unexpected.push(request.url());
  });
  await page.addInitScript(() => {
    if (window.location.pathname !== '/demo/') return;
    let requests = 0;
    Object.defineProperty(window, 'ethereum', { value: { request() { requests++; throw new Error('Unexpected wallet access'); } } });
    Object.defineProperty(window, 'testWalletRequests', { get: () => requests });
  });
  async function visit(path) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded', timeout: 20_000 });
        assert.equal(response.status(), 200, path);
        return;
      } catch (error) {
        if (attempt === 2 || !/ERR_NETWORK_CHANGED|ERR_CONNECTION_RESET|Timeout/.test(error.message)) throw error;
      }
    }
  }
  for (const path of routes) {
    await visit(path);
    await page.getByRole('heading', { level: 1 }).waitFor();
    evidence.routes.push(path);
  }
  await visit('/');
  const primary = page.getByRole('navigation', { name: 'Primary' });
  assert.deepEqual(await primary.getByRole('link').allTextContents(), ['How it works', 'Demo', 'Product', 'Settlements', 'Proof', 'Break It']);
  await primary.getByRole('link', { name: 'Demo', exact: true }).click();
  await page.waitForURL('**/demo/');
  await visit('/');
  await primary.getByRole('link', { name: 'Break It', exact: true }).click();
  await page.waitForURL('**/attacks/');
  await page.getByRole('heading', { name: '14 of 14 outcomes matched' }).waitFor();
  await visit('/');
  const watch = page.getByRole('button', { name: 'Watch Demo' });
  await watch.waitFor();
  assert.equal(await page.locator('.demo-screen iframe').count(), 0);
  await watch.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Revora product demo' });
  await dialog.waitFor();
  assert.equal(await dialog.getByRole('link', { name: 'Watch on YouTube' }).getAttribute('href'), 'https://youtu.be/bVLE7p7pc_A');
  await dialog.getByRole('button', { name: 'Close' }).press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await watch.evaluate((button) => document.activeElement === button));
  await page.getByRole('link', { name: 'Try Demo' }).click();
  await page.waitForURL('**/demo/');

  for (const agreement of replay) {
    await page.getByRole('button', { name: new RegExp('Agreement #' + agreement.orderId) }).click();
    for (let i = 0; i < agreement.steps.length; i++) {
      const step = agreement.steps[i];
      await page.getByText(`Operation ${i + 1} of ${agreement.steps.length}`, { exact:true }).waitFor();
      assert.equal(await page.getByRole('link', { name: 'View verified receipt' }).getAttribute('href'),
        'https://www.okx.com/web3/explorer/xlayer/tx/' + step.hash);
      await page.getByText(step.hash, { exact:true }).waitFor();
      for (const [label, raw] of Object.entries({ vault:step.vault, reserve:step.obligation, refunded:step.refunded, withdrawn:step.withdrawn })) {
        assert.equal(await page.locator(`[data-balance="${label}"]`).first().innerText(), `${formatUnits(BigInt(raw), 6)} rUSD`);
      }
      if (step.authorization) await page.getByText('Cerebr circuit 1 authorized this withdrawal').waitFor();
      if (i < agreement.steps.length - 1) await page.getByRole('button', { name: i ? 'Next step' : 'Start demo' }).press('Enter');
      evidence.operations++;
    }
    await page.getByRole('button', { name:'Previous step' }).press('Enter');
    await page.getByText(`Operation ${agreement.steps.length - 1} of ${agreement.steps.length}`, {exact:true}).waitFor();
    await page.getByRole('button', { name:'Next step' }).press('Enter');
    await page.getByRole('button', { name:'Replay', exact:true }).press('Enter');
    assert.equal(await page.evaluate(() => window.testWalletRequests), 0);
  }

  for (const [width, height] of [[1440,960], [768,1024], [390,844], [320,800]]) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion:'reduce' });
    for (const path of ['/', '/demo/']) {
      await visit(path);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      if (path === '/demo/') {
        const duration = await page.locator('.replay-flow span').first().evaluate((el) => getComputedStyle(el).transitionDuration);
        assert.ok(Number.parseFloat(duration) < 0.001, duration);
      }
      if (capture) await page.screenshot({ path:join(capture, `${path === '/' ? 'landing' : 'demo'}-${width}.png`) });
    }
    evidence.viewports.push(width);
  }
  assert.deepEqual(unexpected, []);
  console.log(JSON.stringify(evidence, null, 2));
} finally {
  await browser.close();
}
