# Revora submission package

**Revenue flows both ways.** Share the revenue. Share the refund responsibility.

## Short description

Revora protects capped refunds when a digital-product sale pays multiple earners. An order vault reserves the committed refund amount and lets each participant withdraw only the portion that leaves coverage intact. TapeOut evaluates the withdrawal guard on X Layer.

## Detailed description

Digital marketplaces often pay merchants, affiliates and creators from one sale. A later refund can fall to the platform if recipients already withdrew. Stripe Connect, Adyen and affiliate platforms provide allocation, reversal and negative-balance tools. Revora's approach commits an order-level reserve up front so the marketplace can verify that the promised amount is still available without recovering past payouts.

The initial customer is a digital asset, course or creator marketplace with at least two independent earners per order. A buyer funds a committed agreement. The vault preserves the refund cap, updates proportional entitlements after a refund and lets participants withdraw their safe amounts. The merchant approves refunds. Buyers receive a receipt with the original terms and the entire settlement history.

A 100 rUSD payment with a 40-unit cap leaves 60 available. A proposed 43-unit merchant withdrawal is rejected because the merchant can safely take 42. A 20-unit refund reduces the four adjusted entitlements to 56, 12, 8 and 4. After all 60 available units are withdrawn, the remaining 20 can still refund the buyer. The order ends at 100 = 40 + 60 + 0.

## Ecosystem and evidence

- [Public website](https://revora-six-sand.vercel.app/) and [public GitHub repository](https://github.com/sopskistar/Revora).
- [Cerebr processor](https://www.okx.com/web3/explorer/xlayer/address/0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF), circuit ID 1. The contract invokes the circuit to combine participant entitlement and global reserve checks. It also checks both numerically in Solidity. [TapeOut evidence](TAPEOUT-INTEGRATION.md)
- [Latest mainnet read-only proof](evidence/xlayer-tapeout-final-proof.json), [test evidence](TEST-EVIDENCE.md) and [isolated-fork transactions](evidence/local-script-settlement.json). The public vault and rUSD asset are source-verified. The canonical mainnet settlement is independently verified. Four additional mainnet flows require interactive signatures. [Deployment and receipts](LIVE-SETTLEMENTS.md) The fork uses real upstream code and unbacked demo rUSD.
- [Settlement inspector screenshots](evidence/design/after/) and [demo storyboard](video/STORYBOARD.md). The existing 2:52 recording covers the isolated fork. The final mainnet video is pending mainnet and product acceptance. [Fork video reproduction](video/README.md)

```mermaid
flowchart LR
  M[Merchant commits terms] --> V[Revora vault]
  B[Buyer funds order] --> V
  V --> R[Protected refund reserve]
  V --> P[Withdrawable participant earnings]
  V --> T[TapeOut circuit 1 on X Layer]
  T --> V
  R --> A[Merchant authorizes eligible refund]
  A --> B
```

## Commercial model

Reach marketplace operators and developers directly and through creator-commerce communities. Pilot a small digital-product cohort and measure reconciliation time, rejected or unrecoverable commission reversals, participant payout time and checkout completion. Charge a proposed percentage settlement fee or a developer subscription if those outcomes justify the switching cost. Buyers would continue using Revora if they can verify coverage and accounting per order, and participants can rely on the same availability rules. These are hypotheses and MVP transactions collect no fees.

## Scope and readiness

Revora focuses on digital-product settlement. It excludes a full marketplace, fiat rails, lending, cross-chain transfers and dispute arbitration. It is tested on an X Layer fork and has live TapeOut read-only proof. Mainnet settlement verification, production acceptance of the completed lifecycle and the final mainnet video remain necessary for submission readiness. [Acceptance checklist](SUBMISSION.md) The official submission form is login-gated in the unauthenticated check. [Competition requirements](HACKATHON-REQUIREMENTS.md)

## Judge verification

1. Review the [public protocol proof](https://revora-six-sand.vercel.app/proof/) and check the configured RPC. Reproduce both accepted and denied TapeOut responses with the pinned commands in [TapeOut integration](TAPEOUT-INTEGRATION.md).
2. Use the [developer guide](https://revora-six-sand.vercel.app/developers/) and the [fork instructions](DEPLOYMENT.md) to publish an agreement, fund its checkout, request and approve a refund, inspect a denied withdrawal, and reconcile the final settlement with the participant receipts.
3. Review the source-verified vault and payment asset in the deployment manifest. Review the verified canonical lifecycle receipts and attach the remaining four mainnet records after verification. The final video follows owner review. The MVP is unaudited. Only the merchant may authorize refunds, and a failed upstream processor can delay participant withdrawals.

## Defensive evidence

[Break Revora](https://revora-six-sand.vercel.app/attacks/) presents the [reproducible security checks](ATTACKS.md). [Live Settlements](https://revora-six-sand.vercel.app/settlements/) links funded agreements to their actual inspector records and transaction receipts. The final video uses one professional male narrator throughout.
