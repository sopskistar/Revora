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
