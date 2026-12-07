# Revora

**Split the revenue. Share the refund.**

Refund-aware revenue sharing powered by X Layer and TapeOut.

Revora keeps refunds funded when a digital marketplace sale pays multiple earners. The merchant commits the split and refund terms before checkout. The vault protects the agreed amount, adjusts everyone’s earnings after an approved refund, and authorizes only withdrawals the order can afford.

**Live on X Layer mainnet.** The five settled orders use unbacked rUSD for protocol validation. They represent demonstration activity.

[Watch the narrated demo (2:57)](https://youtu.be/bVLE7p7pc_A) · [Live application](https://revora-six-sand.vercel.app/) · [Interactive Demo](https://revora-six-sand.vercel.app/demo/) · [Live Settlements](https://revora-six-sand.vercel.app/settlements/) · [Break It](https://revora-six-sand.vercel.app/attacks/) · [Protocol Proof](https://revora-six-sand.vercel.app/proof/)

![Revora production home with the payment ledger and Try Demo action](docs/screenshots/landing.webp)

## Evaluate Revora in five minutes

1. Open [Interactive Demo](https://revora-six-sand.vercel.app/demo/) and select **Start demo**. Step through the signed mainnet history with no wallet, account or funds.
2. Inspect [Agreement #1](https://revora-six-sand.vercel.app/settlements/#settlement-02). Two separate 20 rUSD refunds and four authorized withdrawals reconcile to **100 paid = 40 refunded + 60 withdrawn**. [Final receipt](https://www.okx.com/web3/explorer/xlayer/tx/0xa0f899cb8598575b8a85788096bb8504d1872b276d64a66a8b01df49e3c4b368)
3. Inspect [Agreement #5](https://revora-six-sand.vercel.app/settlements/#settlement-05). The **56 rUSD** first withdrawal left **44 rUSD** in the vault, including the full **20 rUSD** reserve. Later the buyer received the 20 rUSD refund. [Withdrawal receipt](https://www.okx.com/web3/explorer/xlayer/tx/0xd60f69df4f2f03a753bc4e20ee74c85b3a4f9eb8ff889f72864f824aded0ad6e) · [Refund receipt](https://www.okx.com/web3/explorer/xlayer/tx/0x682770d1da97761dd2ed86f7a92471a446a3fdb041132f875817838f8c80a5da)
4. Open [Break It](https://revora-six-sand.vercel.app/attacks/#reserve-drain) and expand the reserve case. Check its expected result, observed balance behavior, contract source and execution environment.
5. Open [Protocol Proof](https://revora-six-sand.vercel.app/proof/) and the [verified contract addresses](#verified-contracts). The commands below re-read the two agreements’ 21 receipt snapshots, compare them against the published ledger, and independently evaluate Cerebr circuit 1.

With Node.js 22.18 or newer, run from a local copy. The verification calls use two public X Layer RPCs and require no signer.

```sh
npm ci
node scripts/verify-replay.mjs
python3 scripts/tapeout-proof.py --block 0x4a1445a
python3 scripts/tapeout-proof.py --rpc https://xlayerrpc.okx.com --block 0x4a1445a
```

## From ReturnSplit to Revora

Revora began as **ReturnSplit**. “When a sale is reversed, every commission should reverse correctly too.” A merchant, creator, affiliate, marketplace or distributor can share one sale. A refund after payout can leave the merchant or platform funding the buyer while it recovers the other participants’ shares.

- Stripe Connect supports full and partial transfer reversals. Some reversals depend on sufficient funds in the recipient account. [Stripe transfer reversals](https://docs.stripe.com/api/transfer_reversals)
- Adyen supports splitting refunds across balance accounts. It recommends explicit instructions for partial refunds, and fallback paths can charge the platform’s liable balance. [Adyen split refunds](https://docs.adyen.com/marketplaces/split-transactions/split-refunds)
- Simple Affiliate can offset a negative balance against future commissions after a paid referral is reversed. It also offers confirmation delays and manual referral reversals. [Earnings and refund FAQ](https://simple-affiliate.com/blogs/faqs/faq-what-do-the-earnings-figures-on-the-affiliate-dashboard-mean#unpaid) · [Manual reversal guide](https://simple-affiliate.com/pages/sc-faq/what-happens-to-a-commission-after-a-refund)

Existing providers address different parts of allocation and recovery. Revora combines order-level refund liability, reserve enforcement, independently verifiable entitlements, and TapeOut-authorized withdrawals in the same onchain settlement. It targets affiliate platforms, creator and Web3 marketplaces, digital-product stores and social-commerce platforms where one order pays several participants. [Source analysis and limitations](docs/PROBLEM-VALIDATION.md)

## How settlement works

1. The merchant commits the buyer, beneficiary split, refund cap, and deadlines before payment.
2. The vault holds the buyer-funded reserve. Each withdrawal must satisfy the beneficiary’s entitlement and preserve the outstanding reserve.
3. The merchant authorizes eligible refunds. The vault recalculates entitlements, then exposes final balances and receipts for independent reconciliation.

## What exists today

| Component | Implemented behavior | Verify |
| --- | --- | --- |
| [RevoraVault](contracts/RevoraVault.sol) | Committed agreement, funding, refunds and independent reserve enforcement | [Source-verified deployment](#verified-contracts) · [Contract test evidence](TEST-EVIDENCE.md) |
| [TapeOutGate](contracts/TapeOutGate.sol) | Combines entitlement and reserve flags through Cerebr with disagreement and failure handling | [Protocol Proof](https://revora-six-sand.vercel.app/proof/) · Read-only commands above |
| [Accounting model](src/accounting.mjs) | Smallest-unit allocation and reconciliation | `npm run test:model` |
| [Merchant workspace](app/workspace/page.tsx) | Creates agreements and authorizes eligible refunds | [Open workspace](https://revora-six-sand.vercel.app/workspace/) · [Fork browser test](e2e/settlement.spec.ts) |
| [Buyer checkout](app/checkout/page.tsx) | Shows committed terms, funds the order and requests a refund | [Open checkout](https://revora-six-sand.vercel.app/checkout/) · [Fork browser test](e2e/settlement.spec.ts) |
| [Beneficiary interface](app/participants/page.tsx) | Shows original and adjusted allocations, reserves and safe withdrawal availability | [Open earnings](https://revora-six-sand.vercel.app/participants/) |
| [Interactive replay](app/demo/page.tsx) | Wallet-free exploration of 21 genuine operations across two agreements | [Open demo](https://revora-six-sand.vercel.app/demo/) · [Both RPCs and accounting comparison](scripts/verify-replay.mjs) |
| [Settlement explorer](components/settlement-explorer.tsx) | Reads order balances and links genuine receipts | [Live Settlements](https://revora-six-sand.vercel.app/settlements/) |
| [Break Revora](app/attacks/page.tsx) | Publishes 14 recorded defensive cases with source, environment and results | [Break It](https://revora-six-sand.vercel.app/attacks/) · [Verifier](scripts/verify-security.mjs) · [Casebook](ATTACKS.md) |
| [Mainnet verifier](scripts/verify-mainnet.mjs) | Checks deployment bytecode, the complete receipt set, token transfers and financial state | [Read-only reproduction](LIVE-SETTLEMENTS.md#reproduce-the-verification) |
| [Contract tests](test/) and [browser tests](e2e/) | Financial boundaries, fork integration and wallet workflow regressions | [Recorded results and commands](TEST-EVIDENCE.md) |
| [Research](docs/PROBLEM-VALIDATION.md) | Origins, publisher documentation and commercial questions | [Market and pilot research](MARKET-RESEARCH.md) |

## What has been verified

Two official X Layer RPCs independently verified **five completed settlements, 50 successful receipts and ten TapeOut authorizations**. The receipts include contract deployments, role funding and settlement operations. All five final vault balances were zero. Agreement #1 settled at **100 paid = 40 refunded + 60 withdrawn**. In Agreement #5, the first **56 rUSD** withdrawal left **44 rUSD** in the vault, including the full **20 rUSD** protected reserve. The buyer was subsequently refunded **20 rUSD**, and the agreement finished with **80 rUSD** withdrawn. These are genuine protocol-validation transactions using unbacked rUSD. [Mainnet evidence and receipts](LIVE-SETTLEMENTS.md)

| Settlement label | Onchain agreement | Paid | Refunded | Withdrawn |
| --- | ---: | ---: | ---: | ---: |
| [01 · Standard](https://revora-six-sand.vercel.app/settlements/#settlement-01) | 2 | 80 | 0 | 80 |
| [02 · Partial refund](https://revora-six-sand.vercel.app/settlements/#settlement-02) | 1 | 100 | 40 | 60 |
| [03 · Full refund](https://revora-six-sand.vercel.app/settlements/#settlement-03) | 3 | 50 | 50 | 0 |
| [04 · Sequential refunds](https://revora-six-sand.vercel.app/settlements/#settlement-04) | 4 | 100 | 30 | 70 |
| [05 · Reserve-protected withdrawal](https://revora-six-sand.vercel.app/settlements/#settlement-05) | 5 | 100 | 20 | 80 |
| **Total (rUSD)** | | **430** | **140** | **290** |

All five vault balances and outstanding reserves ended at zero. Total confirmed network fees were **0.000225764250813686 OKB**.

## Break It and security

Thirteen cases ran locally in Foundry and one used the genuine Cerebr processor on an isolated X Layer fork. [All 14 case records](ATTACKS.md) · [Machine-readable evidence](evidence/break-revora.json)

| Recorded case | Protection | Observed result |
| --- | --- | --- |
| [Drain the protected reserve](https://revora-six-sand.vercel.app/attacks/#reserve-drain) | Reserve coverage and TapeOut | The withdrawal was denied and the full reserve remained funded. |
| [Collect the same payout twice](https://revora-six-sand.vercel.app/attacks/#duplicate-withdrawal) | Order version and paid balance | The repeat attempt moved no funds. |
| [Approve your own refund](https://revora-six-sand.vercel.app/attacks/#refund-authorization) | Merchant identity | The unauthorized call left the request and balances intact. |
| [Processor becomes unavailable](https://revora-six-sand.vercel.app/attacks/#processor-revert) | Bounded processor call | Earnings stayed in the vault and the eligible refund still cleared. |
| [Replay the reserve lifecycle against Cerebr](https://revora-six-sand.vercel.app/attacks/#upstream-fork) | Vault limits and genuine Cerebr code | The fork settled with 40 refunded, 60 withdrawn and zero remaining. |

## TapeOut on X Layer

The vault derives two bits from current state and asks Cerebr circuit **#1** whether both hold. The caller must be within their entitlement, and the remaining vault balance must cover the refund reserve. Solidity calculates and independently enforces the financial limits and requires the processor to agree. An unavailable or malformed processor response prevents a withdrawal with `CircuitUnavailable`. A disagreement prevents it with `CircuitMismatch`. Eligible refunds follow the vault’s merchant and policy rules without needing the withdrawal processor.

- Network: X Layer mainnet (196), pinned proof block 77,482,567.
- Processor: [`0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF`](https://www.okx.com/web3/explorer/xlayer/address/0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF).
- Ten successful withdrawal authorizations are recorded in the five settlements. All four circuit outputs were independently reproduced through two official RPC endpoints. The fork vault also evaluated the genuine processor during settlement. [Proof and reproduction](TAPEOUT-INTEGRATION.md)

## Verified contracts

| X Layer mainnet (196) | Verified address |
| --- | --- |
| Settlement vault | [`0x950Da09A280FF074031dEaD65C704df760D1B914`](https://www.okx.com/web3/explorer/xlayer/address/0x950Da09A280FF074031dEaD65C704df760D1B914) |
| Unbacked rUSD | [`0x390bC613b1856897b8cDa1138DbAC2BfFc20e525`](https://www.okx.com/web3/explorer/xlayer/address/0x390bC613b1856897b8cDa1138DbAC2BfFc20e525) |

## Run locally

Install Node.js 22 or newer, Foundry and Chromium via Playwright. The website is a static Next.js app. Financial settlement state comes from the contract.

```sh
npm ci
npm run dev
```

In a separate terminal, run the checks.

```sh
npm run test:model
forge test
python3 scripts/tapeout-proof.py
npm run typecheck
npm run build
npx playwright install chromium
bash scripts/verify-browser.sh
```

For a manual setup and deployment, see [DEPLOYMENT.md](DEPLOYMENT.md). The [network proof](evidence/xlayer-tapeout-proof.json), [browser evidence](evidence/local-browser-settlement.json) and [fork script evidence](evidence/local-script-settlement.json) state where each operation ran.

For read-only verification, compile the pinned contracts and run `node scripts/verify-mainnet.mjs` to compare receipts, deployments, financial state, and authorization events across both public RPCs. Run `npm run security:verify` to verify the published security cases. [Deployment and verification commands](DEPLOYMENT.md)

## Architecture and limitations

[Architecture](ARCHITECTURE.md) · [Security](SECURITY.md) · [Design](DESIGN.md) · [Market research](MARKET-RESEARCH.md) · [Final demo storyboard](video/MAINNET-STORYBOARD.md) · [Fork demo rendering](video/README.md)

The initial vault handles one exact-transfer token and up to four participant wallets per order. A fully refundable order keeps all earnings reserved during protection. Timely pending requests hold reserves until resolution. The upstream processor is upgradeable and an outage can interrupt withdrawals. Revora is an unaudited hackathon MVP. Mainnet used unbacked rUSD and there is no established commercial traction. The scope covers one-chain settlement without fiat rails, marketplace deductions, lending or dispute arbitration.

## Proposed commercial model and roadmap

Affiliate platforms, creator marketplaces and digital product stores share order revenue among independent earners. After a customer refund, those operators may have to recover money across multiple accounts. Usage-based settlement fees are the primary hypothesis. Marketplaces would pay if order-level coverage and reconciliation reduce recovery work, and continue using Revora if payout timing stays predictable. Developer APIs and merchant subscriptions are secondary options, with enterprise reporting and affiliate-platform integrations as potential extensions. Acquire design partners through direct marketplace outreach, developer integrations, commerce partnerships and open-source connectors.

Interview operators, then measure reconciliation effort, unrecovered commissions, payout timing, checkout completion and willingness to pay in an opt-in pilot. Commercial demand and fees remain unvalidated. [Market research and pilot design](MARKET-RESEARCH.md)

## Acknowledgments

Udeorji Sopuruchi Juliana maintains Revora. OpenAI Codex assisted with software implementation, testing, and documentation. [Asset and font credits](docs/ASSET-PROVENANCE.md)

[MIT License](LICENSE)

[Judge readiness audit](docs/JUDGE-READINESS.md) · [Submission draft](HACKATHON-SUBMISSION.md) · [Live Settlements screenshot](docs/screenshots/settlements.webp)
