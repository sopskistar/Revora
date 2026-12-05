import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { cases, balanceNote } from './security-cases.mjs';

export const reportPath = 'evidence/break-revora.json';
const sha = (data) => createHash('sha256').update(data).digest('hex');
export const reportDigest = ({ digest, ...body }) => sha(JSON.stringify(body));
const files = [...new Set([...cases.flatMap((row) => row.sources), 'foundry.toml', 'package-lock.json', 'scripts/security-cases.mjs'])].sort();
const forge = process.env.REVORA_FORGE ?? 'forge';
const compiler = process.env.REVORA_SOLC ? ['--use', process.env.REVORA_SOLC] : [];

export function execute() {
  const fingerprints = Object.fromEntries(files.map((path) => [path, sha(readFileSync(path))]));
  const parsed = new Map();
  const groups = [
    ['RevoraAcceptanceTest', 'test', 'Local Foundry test'],
    ['RevoraVaultTest', '^testForkXLayerProcessorRunsInsideWithdrawal', 'Isolated X Layer fork'],
  ];
  for (const [contract, pattern, environment] of groups) {
    const command = spawnSync(forge, ['test', ...compiler, '--match-contract', `^${contract}$`, '--match-test', pattern, '--json'], {
      encoding: 'utf8', timeout: 180_000, maxBuffer: 8 * 1024 * 1024,
      env: { ...process.env, ...(environment === 'Isolated X Layer fork' ? { REVORA_FORK_RPC: process.env.REVORA_FORK_RPC || 'https://rpc.xlayer.tech' } : {}) },
    });
    try {
      const suites = Object.values(JSON.parse(command.stdout));
      const tests = suites.flatMap((suite) => Object.entries(suite.test_results));
      for (const [name, result] of tests) parsed.set(name, result);
      if (!tests.length || command.error || (command.status !== 0 && tests.every(([, result]) => result.status === 'Success'))) {
        throw new Error(`Foundry did not complete ${environment}`);
      }
    } catch (cause) {
      console.error(`${environment}: ${command.error?.message ?? (command.stderr?.trim() || cause.message)}`);
    }
  }
  const build = sha(JSON.stringify(fingerprints));
  const results = cases.map(({ observed, ...definition }) => {
    const run = parsed.get(`${definition.test}()`);
    const passed = run?.status === 'Success';
    return { ...definition, build, result: passed ? 'matched' : run?.status === 'Failure' ? 'unexpected' : 'unverified',
      actual: passed ? observed : run?.reason || `Foundry status: ${run?.status ?? 'no completed result'}.`,
      transactionHash: null, forkBlock: definition.environment === 'Isolated X Layer fork' ? 77482567 : null };
  });
  return { schema: 1, generatedAt: new Date().toISOString(), balanceNote, build, fingerprints, results };
}

export function markdown(report) {
  const matched = report.results.filter(({ result }) => result === 'matched').length;
  const lines = ['# Break Revora evidence', '', `Run ${report.generatedAt} · ${matched}/${report.results.length} matched`, '',
    `Build digest \`${report.build}\``, `Report digest \`${report.digest}\``, '', report.balanceNote, '',
    'The checks run on disposable Foundry state. The pinned fork calls real Cerebr code in a local EVM. Local and fork executions produce no public transaction hash. An unexpected result requires investigation and does not by itself establish a vulnerability. This finite suite is not an independent audit.', '',
    'Reproduce with `npm run security:generate` and independently replay and compare with `npm run security:verify`. Set `REVORA_SOLC` and `REVORA_FORGE` if needed.', ''];
  for (const row of report.results) lines.push(`## ${row.title}`, '', row.objective, '',
    `- State · ${row.state}`, `- Expected · ${row.expected}`, `- Observed (${row.result}) · ${row.actual}`,
    `- Protection · ${row.layer}`, `- Environment · ${row.environment}${row.forkBlock ? ` at ${row.forkBlock}` : ''}`,
    `- Trace · \`${row.reproduction}\``, `- Source · ${row.sources.map((path) => `[${path}](${path})`).join(', ')}`, '');
  return lines.join('\n');
}

export function generate() {
  const report = execute();
  report.digest = reportDigest(report);
  writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
  writeFileSync('ATTACKS.md', markdown(report));
  for (const row of report.results) console.log(`${row.result.padEnd(10)} ${row.id}`);
  if (report.results.some(({ result }) => result !== 'matched')) process.exitCode = 1;
}
