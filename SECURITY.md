# Security and threat model

Revora is a tested hackathon MVP. It has not received an independent audit. Its default asset is an unbacked demo ERC-20.

| Threat | Control and residual risk |
| --- | --- |
| Unauthorized funding, refund or withdrawal | Immutable roles constrain funding and refunds to the named buyer and authorizing merchant. Participants withdraw only their share. Unit tests exercise unauthorized calls. Merchant discretion remains |
| Reserve depletion or rounding manipulation | Solidity independently checks both withdrawal limits and requires the current TapeOut result to agree. Highest-averages rounding and checked operations preserve total balances. Fuzz, fork and stateful invariant tests cover conservation and solvency |
| Duplicate or competing operations | Single funding transition, unique order/request/refund IDs and per-order expected version reject duplicates and stale operations. Tests exercise these paths |
| Policy substitution or administrator abuse | No privileged sweep, editing or upgrade methods. The commitment includes chain, vault, asset, order, merchant and all terms. A unit test checks immutability through mutations |
| Reentrancy and malformed ERC-20 transfers | OpenZeppelin guard and safe ERC-20 calls, with effects first and exact balance deltas. Fee-on-transfer fixture reverts atomically |
| Rebasing, freezes or dishonest token balances | One immutable vetted token per vault. Aggregate accounted balance is checked before transfers. Unsupported behavior can halt settlement. A token administrator can still freeze balances |
| Deadline and unresolved claims | Exclusive timestamps use L2 chain time. Timely pending claims retain reserve after expiry until merchant decision or buyer dismissal. L2 availability and indefinite claim holds are residual risks |
| Bad or stale circuit responses | Vault sends current state-derived input with bounded static gas and verifies returned bytes and expected output. A malicious or unavailable upstream proxy can delay withdrawals but cannot authorize excess withdrawals. Refunds do not use the processor. Unit tests simulate failure and fork test uses the deployed processor |
| Compromised frontend, wallet or RPC | Solidity is authoritative. Verify configured deployment and check wallet prompts. A dishonest client can still misrepresent policy or transaction information |

Unsolicited transfers do not enter any order's accounting, and the vault offers no recovery method. Native network fees are outside order accounting.

## Defensive verification

[Break Revora](ATTACKS.md) records disposable local tests and a pinned X Layer fork. Rejected actions are checked against a snapshot of the order, allocation balances, accounted assets and token balances of the vault and fixture actors. Rounding checks also cover a full settlement with exact conservation. Processor fault tests use a local fixture, while the pinned fork executes the real upstream code. The deployed contracts accept no administrator withdrawal. These checks describe the tested cases and are not an independent audit.
