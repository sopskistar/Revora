# Revora submission package

**Split the revenue. Share the refund.**

[Live application](https://revora-six-sand.vercel.app/) · [Final narrated video](https://youtu.be/bVLE7p7pc_A) · [GitHub](https://github.com/sopskistar/Revora)

## Elevator pitch

Revora protects capped refunds when a digital-product sale pays multiple earners. An order vault reserves the committed refund amount and lets each participant withdraw only the portion that leaves coverage intact. TapeOut evaluates the withdrawal guard on X Layer.

## Original inspiration

Revora began as **ReturnSplit**, with the principle “When a sale is reversed, every commission should reverse correctly too.” A single marketplace sale can pay its merchant, affiliate, creator and marketplace. When a refund arrives after payout, the platform may have to refund the buyer while it reconciles and recovers distributed funds.

## Documented problem

Existing payment systems address this with split refunds, transfer reversals, reserves and netting. Stripe documents a destination-balance requirement for certain reversals. Adyen recommends explicit partial-refund splits and can fall back to the liable platform account. Simple Affiliate can offset a reversed commission against later earnings if the participant has already been paid. [Stripe Connect](https://docs.stripe.com/api/transfer_reversals) · [Adyen](https://docs.adyen.com/marketplaces/split-transactions/split-refunds) · [Simple Affiliate](https://simple-affiliate.com/blogs/faqs/faq-what-do-the-earnings-figures-on-the-affiliate-dashboard-mean#unpaid) · [Research analysis](docs/PROBLEM-VALIDATION.md)

## Competitive differentiation

Revora puts the protected liability in the funded order. The merchant commits the split, cap and deadlines before checkout. The vault holds the protected amount and offers independent beneficiary withdrawals subject to entitlement and reserve coverage. Merchant-approved refunds recalculate entitlements. X Layer records the terms, transfers and final financial state. Cerebr circuit 1 combines the two withdrawal checks and Solidity enforces them independently.

## Target users

The first users are operators of digital asset, course and creator marketplaces where a single order pays several independent earners. This includes affiliate-program operators and marketplaces that share each sale with creators and partners.

## Verified mainnet results

Agreement #1 reconciled 100 rUSD paid, 40 refunded and 60 withdrawn. Agreement #5 demonstrates the timing problem directly. A first withdrawal of 56 rUSD left 44 in the vault and all 20 of the protected reserve. The later refund used that reserve, and the order settled at 100 paid, 20 refunded and 80 withdrawn. [Mainnet receipt and reconciliation evidence](LIVE-SETTLEMENTS.md)

## X Layer and TapeOut integration

Revora uses X Layer mainnet (chain ID 196) for the vault’s financial state and receipts. On each authorized withdrawal path, the vault evaluates the participant entitlement and the remaining refund coverage. It encodes both results as inputs to Cerebr circuit 1 through the TapeOut processor. The vault requires the circuit result and independently enforces both conditions in Solidity.

## Ecosystem and evidence

[Standard settlement](https://revora-six-sand.vercel.app/settlements/#settlement-01) · [Partial refund](https://revora-six-sand.vercel.app/settlements/#settlement-02) · [Full refund](https://revora-six-sand.vercel.app/settlements/#settlement-03) · [Sequential refunds](https://revora-six-sand.vercel.app/settlements/#settlement-04) · [Reserve-protected payout](https://revora-six-sand.vercel.app/settlements/#settlement-05)

- [Public website](https://revora-six-sand.vercel.app/), [wallet-free demo](https://revora-six-sand.vercel.app/demo/), [Break It](https://revora-six-sand.vercel.app/attacks/) and [public GitHub repository](https://github.com/sopskistar/Revora).
- [Cerebr processor](https://www.okx.com/web3/explorer/xlayer/address/0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF), circuit ID 1. The contract invokes the circuit to combine participant entitlement and global reserve checks. It also checks both numerically in Solidity. [TapeOut evidence](TAPEOUT-INTEGRATION.md)
- [Latest mainnet read-only proof](evidence/xlayer-tapeout-final-proof.json), [test evidence](TEST-EVIDENCE.md) and [isolated-fork transactions](evidence/local-script-settlement.json). The public [vault](https://www.okx.com/web3/explorer/xlayer/address/0x950Da09A280FF074031dEaD65C704df760D1B914) and [rUSD asset](https://www.okx.com/web3/explorer/xlayer/address/0x390bC613b1856897b8cDa1138DbAC2BfFc20e525) are source-verified. Both official X Layer RPCs independently verified five mainnet settlements, 50 successful transaction receipts and 10 Cerebr authorizations. [Deployment and receipts](LIVE-SETTLEMENTS.md) The five orders total 430 rUSD paid, 140 refunded and 290 withdrawn, with zero left in the vault and zero outstanding reserves. Aggregate network fees were 0.000225764250813686 OKB. Mainnet validation uses unbacked demonstration rUSD. The amounts document protocol execution.
- [Production screenshots](docs/screenshots/), [mainnet storyboard](video/MAINNET-STORYBOARD.md) and [approved narration](video/MAINNET-NARRATION.md). [Approved public walkthrough](https://youtu.be/bVLE7p7pc_A).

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

## Proposed revenue model

Charge operators a usage-based settlement fee for each order processed. The MVP does not charge a fee. Adoption and willingness to pay still need validation. [Go-to-market research](MARKET-RESEARCH.md)

## Customer acquisition

Start with direct outreach to creator marketplaces and affiliate-commerce operators that reconcile refunds across several earners. Offer an integration guide and a limited pilot. Publish reference connectors and approach commerce platforms about distribution once integrations have evidence of value.

## Why customers would pay and keep using Revora

Operators could justify the fee if order-level reserves reduce manual reconciliation and the need to recover distributed payouts. Participants get predictable withdrawal limits, and buyer refunds and settlement balances can be checked per order. In a pilot, measure reconciliation time, unrecovered commissions, time to first payout and checkout completion.

## Current limitations

Revora supports a reviewed exact-transfer ERC-20 per deployment and up to four participants per order. Refund approvals are merchant-controlled and subject to the published window and cap. Outstanding requests and reserves follow the contract’s published rules. A processor failure can delay withdrawals. The unaudited MVP excludes a full marketplace, fiat rails, lending, cross-chain transfers and dispute arbitration. Current mainnet evidence uses unbacked demonstration rUSD. Commercial adoption, partnership commitments and revenue remain unverified. [Security assumptions](SECURITY.md) · [Acceptance checklist](SUBMISSION.md)

The [official submission form](https://forms.gle/EoDNbxQ65dev1wFd9) requires Google sign-in. The [competition page](https://web3.okx.com/xlayer/build-x-series) lists December 7, 2026 at 23:59 UTC (December 8 at 00:59 WAT).

## Judge verification

1. Review the [public protocol proof](https://revora-six-sand.vercel.app/proof/) and check the configured RPC. Reproduce both accepted and denied TapeOut responses with the pinned commands in [TapeOut integration](TAPEOUT-INTEGRATION.md).
2. Use the [developer guide](https://revora-six-sand.vercel.app/developers/) and the [fork instructions](DEPLOYMENT.md) to publish an agreement, fund its checkout, request and approve a refund, inspect a denied withdrawal, and reconcile the final settlement with the participant receipts.
3. Review the source-verified vault and payment asset in the deployment manifest. Open the five verified mainnet records, inspect their transaction histories and check the zero final vault balances. The MVP is unaudited. Only the merchant may authorize refunds, and a failed upstream processor can delay participant withdrawals.

## Defensive evidence

[Break Revora](https://revora-six-sand.vercel.app/attacks/) presents 14 defensive cases from local and isolated fork verification. See the [reproducible security checks](ATTACKS.md). [Live Settlements](https://revora-six-sand.vercel.app/settlements/) links funded agreements to their actual inspector records and transaction receipts. [Approved narrated demo](https://youtu.be/bVLE7p7pc_A).
