# Revora submission package

**Split the revenue. Share the refund.**

## Short description

Revora protects capped refunds when a digital-product sale pays multiple earners. An order vault reserves the committed refund amount and lets each participant withdraw only the portion that leaves coverage intact. TapeOut evaluates the withdrawal guard on X Layer.

## Detailed description

Revora began as **ReturnSplit**, with the principle “When a sale is reversed, every commission should reverse correctly too.” A single marketplace sale can pay its merchant, affiliate, creator and marketplace. When a refund arrives after payout, the platform may have to refund the buyer while it reconciles and recovers distributed funds.

Existing payment systems address this with split refunds, transfer reversals, reserves and netting. Stripe documents a destination-balance requirement for certain reversals. Adyen recommends explicit partial-refund splits and can fall back to the liable platform account. Simple Affiliate can offset a reversed commission against later earnings if the participant has already been paid. [Stripe Connect](https://docs.stripe.com/api/transfer_reversals) · [Adyen](https://docs.adyen.com/marketplaces/split-transactions/split-refunds) · [Simple Affiliate](https://simple-affiliate.com/blogs/faqs/faq-what-do-the-earnings-figures-on-the-affiliate-dashboard-mean#unpaid) · [Research analysis](docs/PROBLEM-VALIDATION.md)

Revora puts the protected liability in the funded order. The merchant commits the split, cap and deadlines before checkout. The vault holds the protected amount and offers independent beneficiary withdrawals subject to entitlement and reserve coverage. Merchant-approved refunds recalculate entitlements. X Layer records the terms, transfers and final financial state. Cerebr circuit 1 combines the two withdrawal checks and Solidity enforces them independently.

The first target is a digital asset, course or creator marketplace with at least two independent earners per order. Agreement #1 reconciled 100 rUSD paid, 40 refunded and 60 withdrawn. Agreement #5 demonstrates the timing problem directly. A first withdrawal of 56 rUSD left 44 in the vault and all 20 of the protected reserve. The later refund used that reserve, and the order settled at 100 paid, 20 refunded and 80 withdrawn. [Mainnet receipt and reconciliation evidence](LIVE-SETTLEMENTS.md)

## Ecosystem and evidence

[Standard settlement](https://revora-six-sand.vercel.app/settlements/#settlement-01) · [Partial refund](https://revora-six-sand.vercel.app/settlements/#settlement-02) · [Full refund](https://revora-six-sand.vercel.app/settlements/#settlement-03) · [Sequential refunds](https://revora-six-sand.vercel.app/settlements/#settlement-04) · [Reserve-protected payout](https://revora-six-sand.vercel.app/settlements/#settlement-05)

- [Public website](https://revora-six-sand.vercel.app/), [wallet-free demo](https://revora-six-sand.vercel.app/demo/), [Break It](https://revora-six-sand.vercel.app/attacks/) and [public GitHub repository](https://github.com/sopskistar/Revora).
- [Cerebr processor](https://www.okx.com/web3/explorer/xlayer/address/0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF), circuit ID 1. The contract invokes the circuit to combine participant entitlement and global reserve checks. It also checks both numerically in Solidity. [TapeOut evidence](TAPEOUT-INTEGRATION.md)
- [Latest mainnet read-only proof](evidence/xlayer-tapeout-final-proof.json), [test evidence](TEST-EVIDENCE.md) and [isolated-fork transactions](evidence/local-script-settlement.json). The public [vault](https://www.okx.com/web3/explorer/xlayer/address/0x950Da09A280FF074031dEaD65C704df760D1B914) and [rUSD asset](https://www.okx.com/web3/explorer/xlayer/address/0x390bC613b1856897b8cDa1138DbAC2BfFc20e525) are source-verified. Both official X Layer RPCs independently verified five mainnet settlements, 50 successful transaction receipts and 10 Cerebr authorizations. [Deployment and receipts](LIVE-SETTLEMENTS.md) The five orders total 430 rUSD paid, 140 refunded and 290 withdrawn, with zero left in the vault and zero outstanding reserves. Aggregate network fees were 0.000225764250813686 OKB. Mainnet validation uses unbacked demonstration rUSD. The amounts document protocol execution.
- [Production screenshots](docs/screenshots/), [mainnet storyboard](video/MAINNET-STORYBOARD.md) and [approved narration](video/MAINNET-NARRATION.md). The final video URL is pending production and owner approval.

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

The primary proposed revenue model is a usage-based settlement fee for affiliate platforms, creator marketplaces, digital-product stores, social commerce and Web3 marketplaces. Reach operators directly and through developer integrations, commerce platform partnerships and open-source connectors. A pilot should measure reconciliation time, unrecovered commissions, payout timing and checkout completion. Operators would pay if the savings justify switching and would retain the service if participants get predictable payouts and reliable per-order records.

Potential additions include marketplace integration APIs, merchant subscriptions, enterprise reporting and affiliate or creator-platform integrations. These are hypotheses. MVP transactions collect no fees. [Go-to-market research](MARKET-RESEARCH.md)

## Scope and readiness

Revora focuses on digital-product settlement. It excludes a full marketplace, fiat rails, lending, cross-chain transfers and dispute arbitration. It is tested on an X Layer fork and has live TapeOut read-only proof. All five mainnet settlements are independently verified. Final media and submission approval are pending. [Acceptance checklist](SUBMISSION.md) The [official submission form](https://forms.gle/EoDNbxQ65dev1wFd9) requires Google sign-in. The official deadline is December 7, 2026 at 23:59 UTC (December 8 at 00:59 WAT). [Competition requirements](HACKATHON-REQUIREMENTS.md)

## Judge verification

1. Review the [public protocol proof](https://revora-six-sand.vercel.app/proof/) and check the configured RPC. Reproduce both accepted and denied TapeOut responses with the pinned commands in [TapeOut integration](TAPEOUT-INTEGRATION.md).
2. Use the [developer guide](https://revora-six-sand.vercel.app/developers/) and the [fork instructions](DEPLOYMENT.md) to publish an agreement, fund its checkout, request and approve a refund, inspect a denied withdrawal, and reconcile the final settlement with the participant receipts.
3. Review the source-verified vault and payment asset in the deployment manifest. Open the five verified mainnet records, inspect their transaction histories and check the zero final vault balances. The MVP is unaudited. Only the merchant may authorize refunds, and a failed upstream processor can delay participant withdrawals.

## Defensive evidence

[Break Revora](https://revora-six-sand.vercel.app/attacks/) presents 14 defensive cases from local and isolated fork verification. See the [reproducible security checks](ATTACKS.md). [Live Settlements](https://revora-six-sand.vercel.app/settlements/) links funded agreements to their actual inspector records and transaction receipts. The planned demo uses one professional male narrator throughout.
