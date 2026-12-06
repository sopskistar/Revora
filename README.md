# Revora

**Split the revenue. Share the refund.**

Revora keeps refunds funded when a digital marketplace sale pays multiple earners. The merchant commits the split and refund terms before checkout. The vault protects the agreed amount, adjusts everyone’s earnings after an approved refund, and authorizes only withdrawals the order can afford.

[Public site](https://revora-six-sand.vercel.app/) · [Live Settlements](https://revora-six-sand.vercel.app/settlements/) · [Break Revora](https://revora-six-sand.vercel.app/attacks/) · [Submission draft](HACKATHON-SUBMISSION.md)

## From ReturnSplit to Revora

Revora began as **ReturnSplit**. “When a sale is reversed, every commission should reverse correctly too.” A merchant, creator, affiliate, marketplace or distributor can share one sale. A refund after payout can leave the merchant or platform funding the buyer while it recovers the other participants’ shares.

- Stripe Connect supports full and partial transfer reversals. Some reversals depend on sufficient funds in the recipient account. [Stripe transfer reversals](https://docs.stripe.com/api/transfer_reversals)
- Adyen supports splitting refunds across balance accounts. It recommends explicit instructions for partial refunds, and fallback paths can charge the platform’s liable balance. [Adyen split refunds](https://docs.adyen.com/marketplaces/split-transactions/split-refunds)
- Simple Affiliate can offset a negative balance against future commissions after a paid referral is reversed. It also offers confirmation delays and manual referral reversals. [Earnings and refund FAQ](https://simple-affiliate.com/blogs/faqs/faq-what-do-the-earnings-figures-on-the-affiliate-dashboard-mean#what-changes-unpaid-earnings) · [Manual reversal guide](https://simple-affiliate.com/pages/sc-faq/what-happens-to-a-commission-after-a-refund)

Existing providers address different parts of allocation and recovery. Revora combines order-level refund liability, reserve enforcement, independently verifiable entitlements, and TapeOut-authorized withdrawals in the same onchain settlement. It targets affiliate platforms, creator and Web3 marketplaces, digital-product stores and social-commerce platforms where one order pays several participants. [Source analysis and limitations](docs/PROBLEM-VALIDATION.md)

## How settlement works

1. The merchant commits the buyer, beneficiary split, refund cap, and deadlines before payment.
2. The vault holds the buyer-funded reserve. Each withdrawal must satisfy the beneficiary’s entitlement and preserve the outstanding reserve.
3. The merchant authorizes eligible refunds. The vault recalculates entitlements, then exposes final balances and receipts for independent reconciliation.

## What has been verified

Two official X Layer RPCs independently verified **five completed settlements, 50 successful receipts and ten TapeOut authorizations**. The receipts include contract deployments, role funding and settlement operations. All five final vault balances were zero. Agreement #1 settled at **100 paid = 40 refunded + 60 withdrawn**. In Agreement #5, the first **56 rUSD** withdrawal left **44 rUSD** in the vault, including the full **20 rUSD** protected reserve. The buyer was subsequently refunded **20 rUSD**, and the agreement finished with **80 rUSD** withdrawn. These are genuine protocol-validation transactions using unbacked rUSD. [Mainnet evidence and receipts](LIVE-SETTLEMENTS.md)

Break Revora publishes 14 defensive cases backed by local tests and an isolated X Layer fork. The linked engineering material identifies the environments, scope and reproduction commands. [Security validation](ATTACKS.md) · [Test evidence](TEST-EVIDENCE.md)

## TapeOut on X Layer

The vault derives two bits from current state and asks Cerebr circuit **#1** whether both hold. The caller must be within their entitlement, and the remaining vault balance must cover the refund reserve. Solidity independently enforces the limits and requires the processor to agree.

- Network: X Layer mainnet (196), pinned proof block 77,482,567.
- Processor: [`0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF`](https://www.okx.com/web3/explorer/xlayer/address/0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF).
- All four outputs were independently reproduced through two official RPC endpoints. The fork vault also evaluated the genuine processor during settlement. [Proof and reproduction](TAPEOUT-INTEGRATION.md)

## Run locally

Install Node.js 22 or newer, Foundry and Chromium via Playwright. The website is a static Next.js app. Financial settlement state comes from the contract.

```sh
npm ci
npm run test:model
forge test
python3 scripts/tapeout-proof.py
npm run typecheck
npm run build
npx playwright install chromium
bash scripts/verify-browser.sh
```

For a manual setup and deployment, see [DEPLOYMENT.md](DEPLOYMENT.md). The [network proof](evidence/xlayer-tapeout-proof.json), [browser evidence](evidence/local-browser-settlement.json) and [fork script evidence](evidence/local-script-settlement.json) state where each operation ran.

## Architecture and limits

[Architecture](ARCHITECTURE.md) · [Security](SECURITY.md) · [Design](DESIGN.md) · [Market research](MARKET-RESEARCH.md) · [Final demo storyboard](video/MAINNET-STORYBOARD.md) · [Fork demo rendering](video/README.md)

The initial vault handles one exact-transfer token and up to four participant wallets per order. A fully refundable order keeps all earnings reserved during protection. Timely pending requests hold reserves until resolution. The upstream processor is upgradeable and an outage can interrupt withdrawals. Revora is a tested hackathon MVP with no independent audit.

## Commercial validation roadmap

Interview marketplace operations leads about refunds after payout and the time spent recovering commissions. Use a small design-partner pilot to track reconciliation effort, unrecovered commissions, payout timing and checkout completion. Test willingness to pay for a settlement fee or developer subscription once the operating benefits are measured. These remain commercial hypotheses. [Research and pilot questions](docs/PROBLEM-VALIDATION.md)

[MIT License](LICENSE)

## Public verification

- [Live Settlements](https://revora-six-sand.vercel.app/settlements/) · [Verified deployment and all five mainnet settlements](LIVE-SETTLEMENTS.md)
- [Break Revora](https://revora-six-sand.vercel.app/attacks/) · [Defensive evidence and reproduction](ATTACKS.md)
- [Submission acceptance checklist](SUBMISSION.md)
