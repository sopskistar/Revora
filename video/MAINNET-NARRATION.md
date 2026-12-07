# Revora mainnet demo narration

Revora protects customer refunds before shared revenue is withdrawn.

A single sale can reward a merchant, an affiliate, a creator and a marketplace. But when the customer requests a refund, recovering those earnings can become a problem of its own.

In our 2026 research, Stripe documented balance-dependent transfer reversals. Adyen documented marketplace refund allocation, and Simple Affiliate explained how refunds after payout can leave affiliates with negative balances.

That raised a question. Why recover refundable money after it leaves, when we can protect it before withdrawal?

That's why we built Revora.

Before checkout, merchants define revenue shares, refund limits and protection periods. The settlement vault keeps refundable funds protected, while participants can withdraw only what is safely available.

When an eligible refund is approved, the buyer receives their money and everyone's entitlement is recalculated according to the agreement.

Here's Revora running on X Layer mainnet.

In Agreement One, the buyer funded one hundred rUSD. After refunds, participant earnings were recalculated. Forty rUSD returned to the buyer, sixty was withdrawn by beneficiaries, and the vault finished with zero remaining.

Every operation is recorded onchain and independently verifiable.

But Revora goes beyond splitting refunds.

In Agreement Five, a beneficiary withdrew fifty-six rUSD from a hundred-unit payment. Forty-four remained in the vault, including the full twenty-unit refund reserve.

When the eligible refund arrived, the money was still available. The buyer was refunded without compromising the committed reserve or requiring recovery of the earlier withdrawal.

X Layer makes each settlement independently verifiable. Before applicable withdrawals, Revora uses TapeOut's Cerebr circuit to verify that the requested amount respects participant entitlements and leaves the required refund reserve protected.

The smart contract also enforces these financial limits directly, preventing withdrawals that would undermine committed refund obligations.

We have completed five mainnet settlements, fifty successful transactions and ten TapeOut authorizations, independently checked through two X Layer RPCs.

Break Revora also exposes fourteen defensive security cases, including attempts to withdraw protected funds. Mainnet validation uses unbacked demonstration rUSD.

Revora is built for affiliate platforms, creator marketplaces and digital stores where multiple participants share revenue.

Our proposed business model combines usage-based settlement fees with marketplace integrations. We'll target marketplace operators and developer partners, helping them reduce refund reconciliation complexity and keep committed refund obligations funded.

Revora.

Split the revenue. Share the refund.
