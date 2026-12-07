# Test evidence

## December 2, 2026

| Command | Environment | Result |
| --- | --- | --- |
| `node --test --test-isolation=none tests/accounting.test.mjs` | Local Node.js 24.22.2 | Five passed. Covers canonical and fully refundable orders, release after expiry, invalid history and deterministic checks of 800 splits over small and wide raw amounts |
| `python3 scripts/tapeout-proof.py` | X Layer mainnet, read-only | Registered processor and netlist confirmed. All four live outputs matched the local NAND evaluator and the expected bits. Gas estimate 51,183 |
| `python3 scripts/tapeout-proof.py --rpc https://xlayerrpc.okx.com` | Second official X Layer mainnet endpoint, read-only | Byte-for-byte matching proof at block 77,482,567 |

Outputs are in [evidence/](evidence/). The Node suite tests an accounting reference model. Solidity, browser and broadcast evidence will be added after those phases are verified.

## Solidity and fork checks

| Command | Environment | Result |
| --- | --- | --- |
| `forge test --use /tmp/revora-solc-0.8.28 -vv` | Local Foundry 1.10.1 and official Solidity 0.8.28 | 13 passed, 1 fork-only test skipped. Two 1,024-run fuzz tests and 256 stateful invariant runs with 16,384 handler calls |
| `REVORA_FORK_RPC=https://rpc.xlayer.tech forge test --use /tmp/revora-solc-0.8.28 --match-test testForkXLayerProcessorRunsInsideWithdrawal -vv` | Local EVM fork of X Layer mainnet, block 77,482,567 | 1 passed. Local vault rejected 43 units, used the actual processor for four safe withdrawals, paid both refunds and finalized |

## Application and operational checks

| Check | Environment | Result |
| --- | --- | --- |
| `npm run build` | Next.js static export | Passed. All six user routes exported |
| `REVORA_E2E_FORK=1 npm run test:e2e` | Chromium and local X Layer fork with injected test wallets | Passed both scenarios. Covered the illustrative landing flow, connected wallets, network switch, agreement, approval, funding, unsafe quote, refund request and approval, four withdrawals and final settlement |
| `node scripts/live-settlement.mjs --local --broadcast` | Separate vault on the same isolated fork | Completed the canonical lifecycle, confirmed the unsafe `eth_call` reverted and saved full local receipts |
| Public landing and developer guide | Vercel production alias, unauthenticated HTTP | All six app routes and the social image returned HTTP 200 after the final production deployment. The developer guide shows the pinned block. The site has no configured mainnet vault. |
| Official mainnet fee preflight | X Layer RPC | Chain ID 196, gas quote 20,000,001 wei, priority estimation 1 wei and base fee 20,000,000 wei over the five inspected blocks. No transaction was sent |

Browser evidence uses local transactions executed against a fork of the real TapeOut contract. The public RPC truth-table proof remains read-only. See [browser reconciliation](evidence/local-browser-settlement.json), [fork receipts](evidence/local-script-settlement.json) and [screenshots](evidence/screenshots/).

## Video and dependency verification

- Encoded and decoded `evidence/video/revora-demo-fork.mp4`. FFprobe reports 172 seconds, 1920 × 1080, H.264 at 30 fps and AAC at 48 kHz. Frame review checked the rejection, adjusted ledger, final receipt and mainnet read-only circuit proof. The full file decoded with zero errors. Narration mean level was −17.7 dBFS and peak was −2.5 dBFS. See [FFprobe output](evidence/video/ffprobe-fork.json).
- `npm audit --omit=dev` initially found a high-severity advisory for a transitive WebSocket package. After pinning the patched `ws` 8.23.0 release, the audit reported zero known production vulnerabilities. [Upstream advisory](https://github.com/advisories/GHSA-37g9-w4hg-h9qr)

## December 4 regression

`REVORA_FORK_RPC=https://rpc.xlayer.tech forge test --use /tmp/revora-solc-0.8.28 -vv` passed all 15 tests across three suites, including two 1,024-run fuzz tests, the 16,384-call settlement invariant, the original genuine TapeOut fork lifecycle and the new native USDC fork compatibility test. Solidity production contracts were unchanged. The USDC test checks six decimals, allowance consumption, exact buyer and vault balance changes, a 0.20 refund and a 0.42 participant withdrawal under a 0.40 maximum refund on a 1.00 payment. No mainnet stablecoin transaction was broadcast.

The December 4 production export and type check passed after correcting the typed receipt projection. The deployment smoke test returned HTTP 200 for all seven routes. A browser wallet-free network check on the public proof page reported chain 196 at block 77,663,494. The production dependency audit reported zero known vulnerabilities at verification time. This evidence establishes a public frontend and mainnet reads. It does not establish a deployed Revora vault.

The final Playwright rerun passed both tests. Its canonical path published an agreement with an actual local vault, loaded the buyer's deep link, approved and funded the payment, produced an unsafe read-only quote, previewed and approved a partial refund, exercised all four participant wallets, executed the second refund and reconciled the settled order. Under reduced motion the landing rendered at 1920, 1440, 768, 390 and 360 pixels with no document overflow. The keyboard reached the skip link. [Final browser evidence](evidence/design/local-browser-settlement.json)

## December 5 acceptance

| Command or check | Result |
| --- | --- |
| `npm run test:model` | Five passed |
| `REVORA_FORK_RPC=https://rpc.xlayer.tech forge test --use /tmp/revora-solc-0.8.28` | 15 passed. Includes two 1,024-case fuzz tests, a 16,384-call stateful invariant, the canonical TapeOut fork lifecycle and native USDC compatibility |
| `python3 scripts/tapeout-proof.py --block 0x4a1445a` on both official endpoints | Same chain, block hash, implementation, truth table and 51,183 gas standalone estimate. [Read-only mainnet evidence](evidence/xlayer-tapeout-final-proof.json) |
| `npm audit --omit=dev --json` | Zero reported production advisories |
| Public Playwright smoke at five viewport widths | Each public page returned 200. Landing stayed within all five widths with reduced motion enabled. [Browser evidence](evidence/design/acceptance/public-browser.json) |
| `REVORA_CHROMIUM=<installed Chromium> REVORA_SOLC=<Solidity 0.8.28> bash scripts/verify-browser.sh` | Both tests passed. The first attempt could not find the Chromium revision expected by Playwright. The rerun used the installed compatible Chromium and verified wallet switching, order creation, funding, refund approval, withdrawal gating and final reconciliation. [Fork browser evidence](evidence/design/acceptance/fork-browser-settlement.json) |
| `npm run typecheck` and `npm run build` | Passed. The final build exported all seven public routes |

The approval, refunds and withdrawals in the Foundry tests executed on a fork. The only current Revora mainnet evidence is from read-only RPC calls.

## December 5 funded-signer continuation

| Check | Result |
| --- | --- |
| Both official X Layer RPCs | Agreed at block 77,718,748 on chain 196, 0.0005 OKB in the dedicated signer, latest and pending nonce 0 and 20,000,001 wei per gas. [Read-only preflight](evidence/xlayer-mainnet-preflight.json) |
| Foundry deployment simulation from the funded address | Both constructors ran on chain 196 simulation. Foundry estimated 5,293,484 gas. No signed deployment was part of the simulation |
| `node --test tests/*.test.mjs` and `npm run test:model` | Passed. Five model tests in the expanded output |
| `REVORA_FORK_RPC=https://rpc.xlayer.tech forge test --use /tmp/revora-solc-0.8.28` | 15 passed. The first sandboxed run could not resolve RPC DNS. The rerun passed both upstream-dependent fork tests |
| Updated broadcaster on a disposable fork | 15 successful local receipts, 5,796,724 execution gas and four `Withdrawal` events with TapeOut input 3 and output 1. The 43 rUSD call reverted as expected. Final order accounting reconciled 100 = 40 + 60 + 0 |
| `bash scripts/verify-browser.sh` with installed Chromium and pinned solc | First run passed layout and reached participant withdrawals before a wallet-connect timing failure. After a test helper fix, both scenarios passed and the browser reconciled the settled fork order |
| Production export, type check and dependency audit | Passed `npm run build` and `npm run typecheck`. `npm audit --omit=dev --json` reported zero known production advisories |
| Existing Vercel production browser check | Seven routes returned HTTP 200. Five reduced-motion viewport captures showed no horizontal overflow and matched the committed acceptance screenshots byte for byte. Reviewed desktop, tablet and phone captures. [Live browser check](evidence/design/acceptance/refined/public-browser-live.json) |

## Mainnet deployment and defensive acceptance

- `node scripts/verify-mainnet.mjs` independently checked two official X Layer endpoints against both confirmed deployment receipts, constructor inputs, runtime bytecode and immutable configuration. OKLink returned `Pass - Verified` for both sources. [Deployment details](LIVE-SETTLEMENTS.md)
- `npm run security:generate` and `npm run security:verify` matched **14 of 14** recorded outcomes. Thirteen cases used local Foundry state and one used the pinned X Layer fork with the real Cerebr processor. The verifier replayed every case and checked the source fingerprints and Markdown against the JSON report. [Report](ATTACKS.md)
- `REVORA_FORK_RPC=https://rpc.xlayer.tech forge test --use /tmp/revora-solc-0.8.28` reported **28 passed** across four suites, including both pinned fork integrations and the settlement invariant.
- Headless Chromium passed all nine public routes on the static export, read current funded-agreement status and mainnet vault code, and opened the case details by keyboard. Reviewed both new routes at 1440, 768 and 390 pixels with reduced motion.
- The final `scripts/verify-browser.sh` rerun passed both scenarios from the project root, including the complete isolated-fork merchant, buyer and participant settlement. An earlier attempt from a scratch checkout failed to resolve symlinked dependencies under Turbopack. The production browser smoke and screenshots are recorded in [Visual QA](VISUAL-QA.md#mainnet-evidence-routes--december-5).

## Canonical settlement and additional-suite preflight

- The independent mainnet verifier reconciled 19 receipts on both official RPCs, including mint, allowance, historic refund allocation, all token transfers, four Cerebr-authorized withdrawals and final state. [Canonical report](evidence/xlayer-canonical-verification.json)
- The additional suite executed 31 operations in an isolated fork at X Layer block 77,739,772. All four scenarios reconciled with the deployed logic, including protected reserve after the first withdrawal in Settlement 05. The report includes per-role gas and balance checks. [Fork preflight](evidence/xlayer-suite-fork-preflight.json)
- The full Foundry suite passed all 28 tests. The independent Break Revora verifier replayed all 14 cases successfully.
- The final Playwright fork rerun passed both wallet and settlement scenarios. The first attempt lost both local services during the run. The live production check independently confirmed nine routes, the canonical receipt, historical entitlement amounts, and three viewport captures. [Production visual QA](VISUAL-QA.md#canonical-mainnet-record)

## Five-settlement mainnet acceptance

- `node scripts/verify-mainnet.mjs` independently agreed across both official X Layer RPCs on **50 unique successful receipts**, five settled orders, ten Cerebr authorizations, per-role balances and **0.000225764250813686 OKB** in fees. The report includes receipt block hashes checked against canonical blocks and timestamps. Settlement 05’s first withdrawal left 44 rUSD with the full 20 rUSD reserve at block 77,746,977. [Dual-RPC verification](evidence/xlayer-mainnet-verification.json)
- `npm run test:model` passed all five checks, and the full Foundry X Layer fork run passed all 28 tests across four suites. `npm run security:verify` independently replayed all 14 Break Revora cases. `npm run build` and the TypeScript check passed.
- The completed build passed both Playwright fork cases after the receipt index was present. An earlier concurrent run reached the inspector before that artifact was generated. Chromium against the built export read the five actual mainnet orders and checked all 44 operation links and timestamps, beneficiary amounts, final receipts and desktop, tablet and phone layouts.
- The public Vercel release passed the nine-route Chromium sweep, all five detail pages, all 44 operation links and UTC timestamps, three viewport checks, and loading, empty, error, and recovery fixtures. [Production browser report](evidence/design/five-mainnet-settlements/browser.json)

## December 7 public release

- Fresh Chromium against the unauthenticated production domain returned HTTP 200 for nine routes and checked all five settlement timelines and inspector deep links. All 44 operation hashes, links and UTC timestamps matched the dual-RPC receipt evidence. Desktop, tablet and phone checks passed at 1440, 768 and 390 pixels. [Browser report](evidence/design/five-mainnet-settlements/browser-release-2026-12-07.json)
- Browser-only fault injection against the public settlement page verified loading, RPC failure, index refresh, independent history retry and the empty state. Recovery used the actual read-only RPC.
- GitHub's manually dispatched security workflow succeeded on the deployed application commit, `22c6effe0fa1143db25b6fb98f542178e73e369a`. [Security replay](https://github.com/sopskistar/Revora/actions/runs/47730290412)

## Final judge experience

- `npm run build` exported all ten public routes. The judge browser regression checked both complete replays and matched all 21 displayed transaction hashes and balance snapshots, validated the landing navigation order and tested keyboard advancement and reduced motion at four viewport widths. [Browser verifier](scripts/verify-judge-browser.mjs)
- `node scripts/verify-replay.mjs` independently matched all historical balances and receipts against both official X Layer RPCs and reconciled funded steps with the accounting model. The README commands reproduced the circuit truth table at the pinned block on both endpoints. [Replay evidence](evidence/xlayer-mainnet-replay.json)
- All five accounting checks and the 28-test Foundry suite with isolated fork coverage passed. The existing security verifier replayed all 14 published defensive cases. [Defensive casebook](ATTACKS.md)

## Approved video release

- The production build exported all ten application routes. The five accounting model checks passed.
- Signed-out YouTube oEmbed returned the owner-approved Revora video and official embed source. The landing modal uses the approved Revora poster, defers third-party loading until requested, and leaves YouTube autoplay disabled. The browser verifier covers the modal’s keyboard entry, Escape dismissal, focus restoration, and separate Try Demo and Break It links.
