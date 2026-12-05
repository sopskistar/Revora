# TapeOut integration

Verified December 2, 2026. Revora reuses Cerebr circuit **#1** at **`0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF`**, registered by the TapeOut factory on X Layer mainnet (chain 196). The circuit computes a two-input AND using two NAND gates. The organizer permits use of existing circuits and processors. [Competition rules](https://web3.okx.com/xlayer/build-x-series) · [Processor explorer](https://www.okx.com/web3/explorer/xlayer/address/0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF)

| Verified value | Result |
| --- | --- |
| Mainnet block | 77,482,567 · `0x6198a635defc78a725e64a8ba14b4b1492c84deb13440a75fb7800a040d4d40a` |
| TapeOut factory | `0x1f09DAeFA827f02CBb40967cc91b259763760761` |
| Factory registration | `isCPU(processor) == true` |
| Netlist bytes | `0x0000000300000200000004000004` |
| Shape | 2 input bits, 1 output bit, 0 state bits, 2 NAND gates |
| Proxy beacon | `0xf70d1ed4f62CF3780157B0b421b7E2F45bD0991C` |
| Beacon implementation at the verification block | `0x977f217887e085d298cb3819cdad5a0ee35f29b2` |
| Estimated standalone eval | 51,183 gas, including transaction overhead. This is a read-only gas estimate and does not measure the vault's integrated withdrawal. |
| RPC corroboration | Byte-for-byte matching outputs and metadata from both official X Layer RPC endpoints |

## What the circuit decides

Bit 0 means the positive requested amount is within the caller's available entitlement. Bit 1 means the proposed withdrawal leaves the committed refund reserve covered. The output permits the withdrawal only when both are true. Solidity calculates the raw 64-bit token amounts, independently checks the authorization and both conditions, and requires the circuit output to agree. The circuit receives Boolean inputs derived from the vault state, so its input width is independent of token decimals.

| Packed input | Output | Example |
| --- | --- | --- |
| `0x00` | `0x00` | A positive withdrawal from a fully reserved order |
| `0x01` | `0x00` | Participant limit true and reserve coverage false. Tested as a circuit input and an independent accounting defense |
| `0x02` | `0x00` | Merchant asks for 43 when authorized for 42, while there is still enough global headroom |
| `0x03` | `0x01` | Merchant asks for 42 when 42 is available and 40 stays protected |

The vault will obtain the result with a bounded static call during the withdrawal. The funded policy, order ID, actor, proposed amount and state version determine the input. The call consumes current state and has no externally supplied result to replay. The vault should emit the input and result on successful withdrawals. Rejected calls are simulated or reverted and cannot emit durable onchain logs.

The upstream processor is a beacon proxy. Its behavior could change. A wrong response or failed call must block the withdrawal, while preserving merchant refunds and protection closure. A processor outage can delay participant access to earnings. Revora should display this separately from an entitlement denial. An unreviewed replacement processor must never gain authority to spend vault funds.

## Reproduction

```sh
python3 scripts/tapeout-proof.py
python3 scripts/tapeout-proof.py --rpc https://xlayerrpc.okx.com
cmp evidence/xlayer-tapeout-proof.json evidence/xlayer-tapeout-okx-proof.json
node --test --test-isolation=none tests/accounting.test.mjs
```

The script reads factory registration, processor metadata and netlist, independently evaluates the read NAND records, then runs all four packed values via the live processor ABI. It also records the block hash and beacon implementation and estimates one standalone evaluation. All network observations in this gate are pinned read-only RPC calls. No Revora deposit, refund or withdrawal has been broadcast. [Official X Layer network information](https://web3.okx.com/onchainos/dev-docs/xlayer/developer/build-on-xlayer/network-information)

## Protocol research

- TAP-02 defines headerless `NAND`, `LATCH` and `REF` records, 24-bit big-endian wire indices and LSB-first bit packing. Its verified behavioral tests originally target BNB Chain. The current X Layer evidence verifies the specific ABI, format and circuit used by Revora. [TAP-02](https://github.com/TapeOutProtocol/TAPs/blob/main/TAPs/TAP-02.md)
- On X Layer, the community implementation reports `tapeout(bytes,uint32,uint32)` for registration, gate tokens burned at registration and a fee when taping out a new circuit. The existing AND circuit removes that cost and dependency from the Revora demo. See the official deployment proposal for the factory, beacon and X Layer hub. [TAP-10](https://github.com/TapeOutProtocol/TAPs/blob/main/TAPs/TAP-10.md) · [Cerebr integration notes](https://github.com/NetLayerLabs/Cerebr/blob/main/TAPEOUT.md)
- TapeKit documents integrity-checked onchain websites. DeWEB could publish a versioned policy explainer or frontend if direct circuit consumption became infeasible. The contract's actual committed policy would remain the financial source of truth. TapeSend addresses messaging and adds no value to Revora's single-chain fund movements. [TapeKit](https://github.com/TapeOutProtocol/TapeKit) · [TAP proposal index](https://github.com/TapeOutProtocol/TAPs)
- Tape4Fun's public page responded over HTTPS and points to TapeOut and TapeDeck. TapeID documents a 21-NAND car circuit, DeWEB publication and a trading-tax split. Fab X is a community circuit-mining project. TapeCode is described as an app builder in community ecosystem coverage. None is required to evaluate Revora's verified AND circuit. [Tape4Fun](https://tape4fun.com/) · [TapeID](https://github.com/JogJohgoeg/tapeid) · [Fab X](https://fabx.tech/en/about) · [TapeOut ecosystem monitor](https://tapeout-public-monitor.tapeout-labs.workers.dev/)

## Vault integration verification

The vault now checks circuit shape, netlist and four truth-table entries at construction. It runs a bounded processor static call both when quoting a withdrawal and during the state transition. A pinned X Layer fork test passed the complete canonical settlement against the actual processor. Fork transactions executed locally.

### Final mainnet read-only acceptance

Both official RPCs returned the same block hash and results at block **77,677,658**. The receipt-free calls and standalone estimate of **51,183 gas** are recorded in [the final processor proof](evidence/xlayer-tapeout-final-proof.json).

| Packed byte | Participant limit (bit 0) | Reserve coverage (bit 1) | Processor output |
| --- | --- | --- | --- |
| `0x00` | Fails | Fails | `0x00` |
| `0x01` | Passes | Fails | `0x00` |
| `0x02` | Fails | Passes | `0x00` |
| `0x03` | Passes | Passes | `0x01` |

`withdraw` first checks the expected order version and caller identity, and `_quote` checks the order status. Solidity then sets bit 0 when the amount is positive and at most the caller's current availability. It sets bit 1 when the amount is at most the remaining order balance and the balance after deduction covers the outstanding obligation. The vault submits the packed byte to `eval(1, bytes)` with a 100,000-gas static call. A financially unsafe request that reaches `_quote` still calls the circuit, which returns zero. An invalid version, caller or status can be rejected before evaluation. Only `0x03 → 0x01` permits a withdrawal, and both values are recorded in the success event. The withdrawal entry point recomputes them from current storage, so a client cannot supply or reuse a favorable response.

Solidity verifies the processor response against the same truth table. The circuit can block a withdrawal, and an upstream contract cannot authorize a withdrawal that fails Solidity's checks. Reverts, gas exhaustion or malformed ABI responses fail with `CircuitUnavailable`. Well-formed wrong results fail with `CircuitMismatch`. This can delay earnings until the upstream processor works again. Refund authorization, refund allocation and closing protection are separate Solidity paths. The circuit performs a one-bit decision and generates no zero-knowledge proof.

```sh
python3 scripts/tapeout-proof.py --block 0x4a1445a
python3 scripts/tapeout-proof.py --block 0x4a1445a --rpc https://xlayerrpc.okx.com
```

## Defensive acceptance and public deployment

The source-verified mainnet vault binds the Cerebr processor above and circuit 1. Solidity derives both input bits from the caller's remaining allocation and post-withdrawal reserve coverage, and checks that the bounded processor call returns the expected bit. The two checks, the processor response, and the transfer occur in the same withdrawal authorization path. Processor reverts, an out-of-range output and a contradictory positive result were tested with a local fixture. The isolated fork reruns a valid withdrawal and denied quote with actual Cerebr code. These cases do not generate public receipts. Mainnet withdrawal evidence is established only by a confirmed vault withdrawal and its circuit input/output event, or a matching call trace when the endpoint supports tracing. [Defensive cases](ATTACKS.md) · [Mainnet deployment](LIVE-SETTLEMENTS.md)
