# Market research

Verified December 2, 2026. Revora targets multi-party digital-product sales. The documented problem is recovery and reconciliation after funds have already moved. The commercial hypotheses below still need customer interviews and real purchase decisions.

## Evidence and alternatives

| Source | Existing capability and operational edge |
| --- | --- |
| Stripe Connect | Separate charges and transfers can distribute to multiple parties. Partial and full transfer reversals exist. Reversal can depend on destination balance or reserve configuration, and refunds, disputes and fees can create negative balances that interrupt refund processing. [Charges and transfers](https://docs.stripe.com/connect/separate-charges-and-transfers) · [Transfer reversals](https://docs.stripe.com/api/transfer_reversals) · [Negative balances](https://support.stripe.com/questions/fix-the-negative-balance-on-your-account) |
| Adyen for Platforms | Partners can send explicit refund splits. An invalid or closed balance destination can shift the transaction and fees to the marketplace's liable account. Some aged negative balances are also debited to that liable account. [Split refunds](https://docs.adyen.com/marketplaces/split-transactions/split-refunds) · [Balance verification](https://docs.adyen.com/marketplaces/reconciliation-use-cases/verify-balances/) |
| PayPal Complete Payments Platform | Supports multiparty seller payments and refund operations. Refunding partner platform fees via the API requires that PayPal enable the feature. [Platform documentation](https://developer.paypal.com/platforms/overview/) |
| Tapfiliate and Insert Affiliate | Operators can reverse commissions in the ledger. Already-paid commission can become a negative affiliate balance. Insert Affiliate documents carry-forward and optional recovery, and notes that an affiliate who never earns again can retain a negative balance. [Tapfiliate adjustments](https://support.tapfiliate.com/en/articles/3084530-how-do-refunds-or-commission-corrections-affect-affiliate-balances-in-tapfiliate) · [Insert Affiliate payouts](https://docs.insertaffiliate.com/paying-affiliates/automatic-payouts/) |
| Rewardful | Recalculates commission for partial and full Stripe refunds. Commission payouts occur outside its balance calculation. [Stripe integration](https://help.rewardful.com/en/articles/2213091-how-does-rewardful-use-my-stripe-account) · [Payout workflow](https://help.rewardful.com/en/articles/2773351-how-do-i-pay-commissions) |
| OpenZeppelin PaymentSplitter | The historical pull splitter distributes proportional shares of funds received. Its released-balance accounting exposes no per-sale refund cap or buyer reserve. [PaymentSplitter changelog](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/master/CHANGELOG.md) · [Implementation](https://raw.githubusercontent.com/OpenZeppelin/openzeppelin-contracts/v4.9.6/contracts/finance/PaymentSplitter.sol) |
| Commerce Payments Protocol (Base and Shopify) | Demonstrates established onchain authorization, capture and merchant refunds. Its authorization and capture workflow addresses payment timing. Revora's initial focus is reserving a cap from an already funded order while multiple independent participants each withdraw according to an explicit limit. [Protocol](https://github.com/base/commerce-payments) · [Shopify engineering](https://shopify.engineering/commerce-payments-protocol) |
| Marketplace implementation discussion | Bubble developers discuss explicit connected-account balance checking and the platform being debited for destination-charge refunds. This is an example of the work involved, without establishing how often it occurs. [Community thread](https://forum.bubble.io/t/stripe-connect-marketplace-payments-plugin-includes-detailed-tutorial/224483?page=2) |
| TapeOut ecosystem | Cerebr shows circuit evaluation in an X Layer application. TapeID combines a verifiable onchain revenue split with circuit ownership. These illustrate reuse and transparent allocations. Their published descriptions do not describe a seller/affiliate/creator order-level protected refund reserve. [Cerebr](https://github.com/NetLayerLabs/Cerebr) · [TapeID](https://github.com/JogJohgoeg/tapeid) |

There are two unresolved questions for prospective customers. How much earnings delay will participants tolerate for a known refund reserve? How much work is saved once refunds, partial allocations, and irrevocable withdrawals share one transaction history? Existing platforms address parts of each problem with reversal, netting, liable accounts, delayed capture, or reserves.

Revora's proposition is a portable policy per order with verifiable reserve coverage and independent participant withdrawals. The reserve is funded by the buyer’s payment and the payout delay is economically real. It covers only the committed cap and the merchant still owns approval.

## Proposed customer and commercial model

Start with small digital template, course and asset marketplaces already comfortable accepting stable-value crypto. Seek teams with at least two independent earners per order, refunds inside a known window and current payout reconciliation work. A marketplace engineering or operations lead is the buyer. Buyer and participant receipts help explain the resulting balances.

Recruit design partners via direct contact with marketplace builders and creator-commerce operators, then test a standalone API integration with a small eligible order cohort. Track time spent reconciling partial refunds, unrecovered commissions, time to payout, and checkout completion. A pilot fee hypothesis is 0.25% of settled volume, with a second hypothesis of a flat $49/month developer API tier. These are test prices, with no current revenue or MVP fee collection. Enterprise integrations are a future possibility.

Adoption barriers include established provider integrations, fiat and stablecoin differences, participant liquidity, wallet UX, compliance and asset risk, and switching costs. It is unknown whether loss frequency, administrative savings or willingness to reserve proceeds justify changing the payment flow.

## Operator interview guide

1. How many digital orders are refunded each month, and how much is typically refunded?
2. When are merchants, creators and affiliates paid, and where are obligations tracked?
3. Walk through a recent partial refund after one participant had been paid. Who covered the refund, and what had to be reconciled?
4. How do you recover commissions from inactive affiliates or negative balances? How long does it take?
5. Which processors and commerce systems do you use today? What event, API and reporting integration is essential?
6. What amount and duration would you hold back? What would participants accept?
7. What would prevent a wallet or stable-value token checkout from being usable for your customers?
8. What outcome would justify paying a monthly or per-order fee, and who would approve a pilot?
