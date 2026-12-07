import { expect, test, type Browser, type Page } from "@playwright/test";
import { createPublicClient, createWalletClient, http, type Address } from "viem";
import { mkdir, writeFile } from "node:fs/promises";

const rpcUrl = process.env.REVORA_E2E_RPC ?? "http://127.0.0.1:8545";
const evidenceDirectory = process.env.REVORA_E2E_EVIDENCE ?? "evidence/design";
const screenshots = `${evidenceDirectory}/after`;
const titles = ["Merchant", "Affiliate", "Creator", "Marketplace"];

async function injected(browser: Browser, address: Address, baseURL: string) {
  const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 940 } });
  await context.addInitScript(({ address, rpcUrl }) => {
    let connected = false;
    let chain = "0x1";
    const events = new Map<string, Set<(...args: unknown[]) => void>>();
    Object.defineProperty(window, "ethereum", {
      value: {
        on(name: string, fn: (...args: unknown[]) => void) {
          const listeners = events.get(name) ?? new Set();
          listeners.add(fn);
          events.set(name, listeners);
        },
        removeListener(name: string, fn: (...args: unknown[]) => void) { events.get(name)?.delete(fn); },
        async request({ method, params }: { method: string; params?: unknown[] }) {
          if (method === "eth_requestAccounts") {
            connected = true;
            for (const callback of events.get("accountsChanged") ?? []) callback([address]);
            return [address];
          }
          if (method === "eth_accounts") return connected ? [address] : [];
          if (method === "eth_chainId") return chain;
          if (method === "wallet_switchEthereumChain") {
            chain = (params?.[0] as { chainId: string }).chainId;
            for (const callback of events.get("chainChanged") ?? []) callback(chain);
            return null;
          }
          if (method === "eth_sendTransaction") {
            if (!connected || chain !== "0x7a69") throw new Error("Test wallet is on the wrong chain");
            const transaction = params?.[0] as { from: string };
            if (transaction.from.toLowerCase() !== address.toLowerCase()) throw new Error("Unexpected test sender");
          }
          const response = await fetch(rpcUrl, {
            method: "POST", headers: { "content-type": "application/json" },
            body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: params ?? [] }),
          });
          const body = await response.json();
          if (body.error) throw Object.assign(new Error(body.error.message), body.error);
          return body.result;
        },
      },
    });
  }, { address, rpcUrl });
  return context.newPage();
}

async function connect(page: Page) {
  const button = page.getByRole("button", { name: "Connect wallet" });
  const switchButton = page.getByRole("button", { name: "Switch network" });
  // A static preview can paint the button before the client attaches its handler.
  await expect(async () => {
    if (await button.isVisible()) await button.click();
    await expect(switchButton).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
  await switchButton.click();
  await expect(switchButton).toHaveCount(0);
}

test("landing, proof, responsive layout and reduced motion", async ({ page }) => {
  await mkdir(screenshots, { recursive: true });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Split the revenue/);
  await expect(page.getByRole("region", { name: "How one payment settles" })).toBeVisible();
  await expect(page.getByText("$100", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Launch App" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Watch Demo" })).toHaveCount(0);
  await expect(page.locator("video")).toHaveCount(0);
  const story = page.getByRole("region", { name: "The hidden cost of shared revenue." });
  await expect(story.getByText("Originally ReturnSplit")).toBeAttached();
  await expect(story.getByRole("link", { name: "Stripe Connect" })).toHaveAttribute("href", "https://docs.stripe.com/api/transfer_reversals");
  await expect(story.getByRole("link", { name: "Adyen" })).toHaveAttribute("href", "https://docs.adyen.com/marketplaces/split-transactions/split-refunds");
  await expect(story.getByRole("link", { name: "Simple Affiliate" })).toHaveAttribute("href", /simple-affiliate\.com\/blogs\/faqs/);
  await expect(page.getByText("Left in vault after 56 rUSD withdrawal")).toBeAttached();
  await expect(page.getByRole("link", { name: "20 rUSD stayed protected" })).toHaveAttribute("href", /0xd60f69df4f2f03a753bc4e20ee74c85b3a4f9eb8ff889f72864f824aded0ad6e$/);
  const ledger = page.getByRole("region", { name: "How one payment settles" });
  await ledger.getByRole("button", { name: "Settled" }).click();
  await expect(ledger.getByRole("button", { name: "Settled" })).toHaveAttribute("aria-pressed", "true");
  await expect(ledger.locator(".ledger-balances")).toContainText(/Refunded40.*Withdrawn60/);
  await ledger.getByRole("button", { name: "Payment" }).click();
  await page.reload();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  for (const [name, width, height] of [["desktop-wide", 1920, 1080], ["desktop", 1440, 940], ["tablet", 768, 1024], ["mobile", 390, 844], ["mobile-small", 360, 780]] as const) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `${screenshots}/landing-${name}.png`, fullPage: true });
  }
  await page.getByRole("button", { name: "Next product screen" }).click();
  await expect(page.getByRole("region", { name: "One agreement, from checkout to payout." })).toContainText("Buyer checkout");
  await page.getByRole("link", { name: "Proof", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Protocol proof" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "0x01", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Check configured RPC" }).click();
  await expect(page.getByText(/reported block/)).toBeVisible();
  await page.screenshot({ path: `${screenshots}/proof-mobile.png`, fullPage: true });
  await page.getByLabel("Application menu").click();
  await page.getByRole("link", { name: "Developers", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Integration guide" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Contract ABI" })).toBeVisible();
});

test("canonical merchant, buyer and participant flow against an X Layer fork", async ({ browser, baseURL }) => {
  test.skip(process.env.REVORA_E2E_FORK !== "1", "Requires locally deployed vault on a pinned X Layer fork");
  if (!baseURL) throw new Error("No app URL configured");
  await mkdir(screenshots, { recursive: true });
  const rpc = createPublicClient({ transport: http(rpcUrl) });
  if (await rpc.getChainId() !== 31337) throw new Error("This test only sends transactions on local chain 31337");
  const [buyer, merchant, affiliate, creator, marketplace] = await createWalletClient({ transport: http(rpcUrl) }).getAddresses();
  const actors = [merchant, affiliate, creator, marketplace];
  const merchantPage = await injected(browser, merchant, baseURL);
  await merchantPage.goto("/workspace/");
  await connect(merchantPage);
  await merchantPage.getByLabel("Product title").fill("Digital creator kit");
  await merchantPage.getByLabel("Buyer wallet").fill(buyer);
  await merchantPage.getByLabel("Payment (rUSD)", { exact: true }).fill("100");
  await merchantPage.getByLabel("Maximum refund (rUSD)", { exact: true }).fill("40");
  for (let i = 0; i < 3; i++) await merchantPage.getByRole("button", { name: "Add participant" }).click();
  for (const [index, share] of [70, 15, 10, 5].entries()) {
    await merchantPage.getByLabel(`Wallet ${index + 1}`, { exact: true }).fill(actors[index]);
    await merchantPage.getByLabel("Share (%)").nth(index).fill(String(share));
  }
  await expect(merchantPage.getByRole("region", { name: "Agreement preview" }).getByText("40 rUSD", { exact: true })).toBeVisible();
  await merchantPage.screenshot({ path: `${screenshots}/agreement-desktop.png`, fullPage: true });
  await merchantPage.getByRole("button", { name: "Publish agreement" }).click();
  const checkout = merchantPage.getByRole("link", { name: "Open buyer checkout" });
  await expect(checkout).toBeVisible();
  const checkoutUrl = await checkout.getAttribute("href");
  const id = new URL(checkoutUrl!, baseURL).searchParams.get("order");

  const buyerPage = await injected(browser, buyer, baseURL);
  await buyerPage.goto(checkoutUrl!);
  await connect(buyerPage);
  const claim = buyerPage.getByRole("button", { name: "Claim test rUSD" });
  const approve = buyerPage.getByRole("button", { name: "Approve order amount" });
  const fund = buyerPage.getByRole("button", { name: "Fund order" });
  await expect(claim.or(approve).or(fund).first()).toBeVisible();
  if (await claim.isVisible()) await claim.click();
  await expect(approve.or(fund).first()).toBeVisible();
  if (await approve.isVisible()) await approve.click();
  await fund.click();
  await expect(buyerPage.getByRole("heading", { name: "Buyer receipt" })).toBeVisible();
  await expect(buyerPage.getByText("Payment funded", { exact: true })).toBeVisible();
  await buyerPage.screenshot({ path: `${screenshots}/checkout-funded.png`, fullPage: true });

  const earnings = await injected(browser, merchant, baseURL);
  await earnings.goto(`/participants/?order=${id}`);
  await connect(earnings);
  await earnings.getByLabel("Proposed withdrawal (rUSD)").fill("43");
  await earnings.getByRole("button", { name: "Evaluate withdrawal" }).click();
  await expect(earnings.getByText(/Withdrawal rejected because the amount exceeds/)).toBeVisible();
  await earnings.screenshot({ path: `${screenshots}/unsafe-withdrawal-desktop.png`, fullPage: true });

  await buyerPage.getByLabel("Requested refund (rUSD)").fill("20");
  await buyerPage.getByRole("button", { name: "Request refund", exact: true }).click();
  await expect(buyerPage.getByText(/buyer request for 20 rUSD is pending/)).toBeVisible();
  await merchantPage.goto(`/workspace/?order=${id}`);
  await connect(merchantPage);
  await merchantPage.getByLabel("Refund amount (rUSD)").fill("20");
  await expect(merchantPage.getByText("Estimated effect before authorization")).toBeVisible();
  await merchantPage.screenshot({ path: `${screenshots}/refund-preview.png`, fullPage: true });
  await merchantPage.getByRole("button", { name: "Approve and refund" }).click();
  await expect(merchantPage.getByText(/refunds 20 rUSD/)).toBeVisible();

  const explorer = await browser.newPage({ baseURL, viewport: { width: 1440, height: 940 } });
  await explorer.goto("/inspect/");
  await expect(explorer.getByRole("link", { name: /Digital creator kit/ }).first()).toBeVisible();
  await explorer.screenshot({ path: `${screenshots}/explorer-desktop.png`, fullPage: true });
  const inspector = await browser.newPage({ baseURL, viewport: { width: 1440, height: 940 } });
  await inspector.goto(`/inspect/?order=${id}`);
  await expect(inspector.getByText("Fully covered")).toBeVisible();
  await expect(inspector.getByRole("cell", { name: "56 rUSD", exact: true })).toBeVisible();
  await expect(inspector.getByText("Refund paid", { exact: true })).toBeVisible();
  await inspector.screenshot({ path: `${screenshots}/inspector-desktop.png`, fullPage: true });
  await inspector.setViewportSize({ width: 820, height: 1180 });
  await inspector.screenshot({ path: `${screenshots}/inspector-tablet.png`, fullPage: true });
  await inspector.setViewportSize({ width: 390, height: 844 });
  await inspector.screenshot({ path: `${screenshots}/inspector-mobile.png`, fullPage: true });

  for (const [index, value] of [42, 9, 6, 3].entries()) {
    const page = await injected(browser, actors[index], baseURL);
    await page.goto(`/participants/?order=${id}`);
    await connect(page);
    await page.getByLabel("Proposed withdrawal (rUSD)").fill(String(value));
    await page.getByRole("button", { name: "Evaluate withdrawal" }).click();
    await page.getByRole("button", { name: `Withdraw ${value} rUSD` }).click();
    await expect(page.getByText("Transaction confirmed.", { exact: false })).toBeVisible();
    await page.context().close();
  }

  await merchantPage.reload();
  await connect(merchantPage);
  await merchantPage.getByLabel("Refund amount (rUSD)").fill("20");
  await merchantPage.getByRole("button", { name: "Authorize refund" }).click();
  await merchantPage.getByRole("button", { name: "Close protection" }).click();
  await merchantPage.getByRole("button", { name: "Finalize settlement" }).click();
  await expect(merchantPage.getByText("Settled", { exact: true })).toBeVisible();
  await expect(merchantPage.getByText(/refunds 40 rUSD \+ withdrawals 60 rUSD \+ vault 0 rUSD/)).toBeVisible();

  await inspector.getByRole("button", { name: "Refresh onchain state" }).click();
  await expect(inspector.getByText("Settlement finalized", { exact: true })).toBeVisible();
  await expect(inspector.getByText("Earnings withdrawn", { exact: true })).toHaveCount(titles.length);
  await inspector.setViewportSize({ width: 1440, height: 940 });
  await inspector.screenshot({ path: `${screenshots}/inspector-final-desktop.png`, fullPage: true });
  await writeFile(`${evidenceDirectory}/local-browser-settlement.json`, JSON.stringify({
    environment: "Local Anvil fork of X Layer mainnet at block 77482567",
    order: id, status: "Settled", original: 100, refunded: 40, withdrawn: 60, remaining: 0,
    rejected: "Read-only evaluation of 43 rUSD from merchant; no transaction submitted",
    timeline: await inspector.locator(".timeline > li").allTextContents(),
  }, null, 2) + "\n");
});
