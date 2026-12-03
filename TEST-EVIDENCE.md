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
| Public landing and developer guide | Vercel production alias, unauthenticated HTTP | Both returned content with the Revora headline and pinned block. The site has no configured mainnet vault. |
| Official mainnet fee preflight | X Layer RPC | Chain ID 196, gas quote 20,000,001 wei, priority estimation 1 wei and base fee 20,000,000 wei over the five inspected blocks. No transaction was sent |

Browser evidence uses local transactions executed against a fork of the real TapeOut contract. The public RPC truth-table proof remains read-only. See [browser reconciliation](evidence/local-browser-settlement.json), [fork receipts](evidence/local-script-settlement.json) and [screenshots](evidence/screenshots/).
