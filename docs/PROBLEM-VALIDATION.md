# Problem validation and product origin

Research rechecked December 6, 2026. Revora began as **ReturnSplit** with a simple principle: “When a sale is reversed, every commission should reverse correctly too.”

A digital sale can pay a merchant, affiliate, creator, marketplace, or distributor. If a refund is due after proceeds have moved, paying the buyer and recovering the participants’ shares can become separate tasks. The merchant or platform may need to fund the refund while reconciling earlier payouts.

## What the official sources document

| Source | Documented mechanism and its scope |
| --- | --- |
| [Stripe Connect transfer reversals](https://docs.stripe.com/api/transfer_reversals) | Connect supports full and partial reversals. The API overview specifies that a transfer in a `transfer_group` requires enough balance in the destination account to reverse. This describes a liquidity dependency for that flow. Stripe also documents connected reserves in its [separate charges and transfers guide](https://docs.stripe.com/connect/separate-charges-and-transfers#reverse-transfers). |
| [Adyen split refunds](https://docs.adyen.com/marketplaces/split-transactions/split-refunds) | Adyen can allocate refunds across marketplace balance accounts and recommends explicit split instructions for partial refunds. Its documented fallback checks applicable default refund logic and an eligible full capture before booking the total to the platform’s liable balance account. Availability of that fallback logic varies. Invalid or closed balance destinations can also route the full transaction and fees to the liable account. |
| [Simple Affiliate commission balance FAQ](https://help.simple-affiliate.com/en/articles/4800441-faq-why-did-my-affiliate-s-commission-decrease-or-go-negative) | Reversing a paid commission can make the affiliate’s total owed balance negative. Future earnings offset the balance. The FAQ also describes a referral confirmation delay as a preventive option. |
| [Simple Affiliate manual reversal guide](https://help.simple-affiliate.com/en/articles/5159161-how-to-manually-reverse-a-referral) | A merchant can reverse a referral and deduct the commission from the affiliate balance. A referral reversal in the affiliate ledger leaves the Shopify refund as a separate action. The guide describes proportional commission adjustment when a partial refund is processed through Shopify. |

The original Simple Affiliate Help Center URLs above returned HTTP 404 when fetched directly. Indexed copies identified the original guidance. The publisher’s current articles corroborate the negative-balance and refund behavior and provide live links. [Earnings and refund FAQ](https://simple-affiliate.com/blogs/faqs/faq-what-do-the-earnings-figures-on-the-affiliate-dashboard-mean#what-changes-unpaid-earnings) · [Refunds, cancellations and manual reversals](https://simple-affiliate.com/pages/sc-faq/what-happens-to-a-commission-after-a-refund)

These sources establish mechanisms and examples of operational dependencies. They do not establish how common these cases are, how costly they are, or how often covered platforms lose money. Provider behavior depends on the payment flow and the account configuration. [Broader alternative and pilot research](../MARKET-RESEARCH.md)

## How the research informed Revora

Stripe, Adyen and affiliate systems already provide refund allocation, transfer reversals, reserves, delayed confirmation, and balance adjustments. The opportunity behind ReturnSplit was to make protection part of the terms of **each funded order**. Revora commits a refund cap, deadline, and beneficiary split before payment. The buyer’s payment funds the reserve. Each merchant-approved refund updates beneficiary entitlements. During protection, participants can withdraw only within their remaining entitlement and within the order’s reserve coverage. Cerebr circuit 1 combines those two checks and the Solidity vault independently enforces them. The settlement history can be reconciled from X Layer state and receipts. [Architecture](../ARCHITECTURE.md) · [TapeOut integration](../TAPEOUT-INTEGRATION.md)

## What the implementation proved

- **Agreement #1.** A 100 rUSD payment ended with 40 rUSD returned, 60 rUSD withdrawn and an empty vault. Four successful withdrawal authorizations were verified. [Settlement 02](https://revora-six-sand.vercel.app/settlements/#settlement-02)
- **Agreement #5.** From 100 rUSD paid, the first withdrawal of 56 rUSD left 44 in the vault, covering the full 20 rUSD protected reserve at block 77,746,977. An eligible refund returned 20 rUSD later. The final settlement recorded 80 rUSD withdrawn and zero remaining. [First withdrawal receipt](https://www.okx.com/web3/explorer/xlayer/tx/0xd60f69df4f2f03a753bc4e20ee74c85b3a4f9eb8ff889f72864f824aded0ad6e) · [Settlement 05](https://revora-six-sand.vercel.app/settlements/#settlement-05)
- **Scope of proof.** Two official X Layer RPCs independently verified five completed settlements, 50 successful receipts and ten TapeOut authorizations. These used unbacked demonstration rUSD. Break Revora separately publishes 14 defensive cases with local and fork evidence. [Mainnet verification](../LIVE-SETTLEMENTS.md) · [Defensive evidence](../ATTACKS.md)

## Commercial questions to validate

The first candidates are digital-product and creator marketplaces, affiliate platforms and digital stores with multiple independent earners. Operator interviews should establish how often refunds arrive after payout, which exceptions take time to reconcile, and how much buyers and participants would tolerate in payout delay or wallet friction. A limited design-partner pilot can compare operations before and after introducing order-level reserves and test fee willingness. Track reconciliation time, unrecovered commissions, time to payout, and checkout completion. Interviews, pilot outcomes, demand, and price acceptance remain unverified.
