# Revora architecture

## Components

The funded agreement is the source of truth in one non-upgradeable Solidity vault. It records one immutable asset, the buyer, merchant, 1–4 participants, basis points, payment, refund cap and deadlines. The app uses wallet signatures for actions and reads balances and events over RPC. Shareable checkout and inspector links carry the order ID and identify the network. There is no separate ledger service.

A registered TapeOut processor on X Layer executes the two-input withdrawal gate. The vault computes its inputs internally and invokes the processor within the same withdrawal transaction. See TAPEOUT-INTEGRATION.md for the network proof and trust boundary.

## Financial model

For payment `P`, cap `M`, cumulative refunds `R`, cumulative withdrawals `W`, and vault order balance `B`:

- `B = P − R − W`.
- While the policy is open, `O = M − R`. After valid closure, `O = 0`.
- For each participant `i`, initial entitlement is `A_i(P)` and adjusted entitlement is `A_i(P − R)`.
- The cumulative withdrawal limit is `A_i(P − M)` before closure and `A_i(P − R)` after closure. Prior withdrawals are subtracted from the limit.
- Reserved entitlement is adjusted entitlement minus the cumulative withdrawal limit. Participant reserves sum exactly to `O` while open.
- While open, `W ≤ P − M` and therefore `B − O = P − M − W ≥ 0`. Paying an approved refund lowers both `B` and `O` by the same amount. Deadlines and prior claims govern closure.

`A(x)` allocates the first `x` smallest token units in a highest-averages (Jefferson / D’Hondt) sequence with ties resolved by the original participant order. Start from `floor(x * share_i / 10000)`. Those units are precisely the priorities at least `10000 / x` for positive `x`. Award at most three leftover units by comparing `share_i / (alreadyAllocated_i + 1)` with integer cross products. As `x` grows, the sequence only adds units, so a later partial refund cannot make the original cumulative safe withdrawal limit exceed adjusted entitlement. The largest intermediate product is below `2^78` for 64-bit raw amounts and basis points. Six-decimal assets represent up to 18,446,744,073,709.551615 units.

## Proposed lifecycle for the vault

1. Merchant commits fixed agreement fields and an order ID. Funding is possible once, by the named buyer, before the funding deadline. A funded order starts with a state version and receipt.
2. An order with remaining protected capacity accepts a buyer's request by the refund deadline. At most one pending request is recorded. The request has an amount, unique request identifier and wallet identity. Merchant approval pays immediately to the buyer and resolves the request. Merchant denial and buyer cancellation are explicit events. Merchant refunds without a pending request must be before the deadline.
3. Expiry stops new requests and discretionary refunds. Merchants can resolve a request submitted on time after expiry. The vault retains the capped reserve while a request is unresolved. Buyer cancellation or a merchant decision can resolve this condition. This policy gives the merchant discretion and has no arbitration.
4. Anyone can close protection after expiry once there is no unresolved request, or earlier when the cap is exhausted and no request is pending. Participants then withdraw remaining adjusted entitlements. Final settlement requires closed protection and an empty order balance.

## Development plan

Foundry for contracts and fuzzing, OpenZeppelin for safe token interactions, TypeScript and Viem for wallet/RPC integration, and Playwright for frontend verification. The framework and dependency versions will be pinned when first used. Local fixtures, fork transactions and actual public transactions will be recorded separately.
