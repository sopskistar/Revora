# Judge readiness

The project is a mainnet-validated hackathon MVP. The public judge path is [Interactive Demo](https://revora-six-sand.vercel.app/demo/), [Live Settlements](https://revora-six-sand.vercel.app/settlements/), [Break It](https://revora-six-sand.vercel.app/attacks/) and [Protocol Proof](https://revora-six-sand.vercel.app/proof/).

## Research and product

| Criterion | Status | Evidence and remaining action |
| --- | --- | --- |
| Sponsor requirements and judging criteria | Met | The rubric, eligibility, December 7 23:59 UTC deadline and three-minute video recommendation are recorded. [Event rules](https://web3.okx.com/xlayer/build-x-series) |
| Competitor research and real-world problem | Met | Stripe, Adyen and Simple Affiliate document transfer, refund and commission reversal mechanisms. [Research](PROBLEM-VALIDATION.md) |
| User pain validation | Partially met | Publisher sources document the operational burden. Operator interviews, frequency estimates and willingness to pay remain open. [Pilot design](../MARKET-RESEARCH.md) |
| Technical constraints | Met | The agreement, one exact-transfer asset, limits and processor trust boundary are documented. [Architecture](../ARCHITECTURE.md) |
| Target users and distinctive insight | Met | Multi-earner digital-product marketplaces keep each order’s committed refund amount funded before beneficiaries withdraw. [Product](../PRODUCT.md) |
| Recurring utility | Partially met | The workflow recurs with marketplace orders. A commercial pilot would verify repeat use and reconciliation savings. [Commercial model](../README.md#proposed-commercial-model-and-roadmap) |
| Live proof and sponsor integration | Met | Five settled orders and ten Cerebr circuit 1 authorizations through the actual mainnet vault. [Mainnet evidence](../LIVE-SETTLEMENTS.md) |
| Benefit legible within ten seconds | Met | The landing headline leads immediately into the refund promise and visual ledger. [Public landing](https://revora-six-sand.vercel.app/) |

## Implementation and experience

| Criterion | Status | Evidence and remaining action |
| --- | --- | --- |
| Hardest mechanism, complete core workflow, genuine execution and accounting | Met | Agreement #5 retains 20 rUSD of protection after the 56 rUSD withdrawal. Agreement #1 reconciles two partial refunds. Both are independently verifiable. [Receipt verification](../LIVE-SETTLEMENTS.md) |
| Sponsor verification and independent reproduction | Met | The pinned circuit truth table and the 21 replay snapshots can be checked over both official RPCs. [Judge commands](../README.md#evaluate-revora-in-five-minutes) |
| Defensive evidence and end-to-end testing | Met | Fourteen recorded local/fork defensive cases, the contract suite, the model and the browser workflow. [Test evidence](../TEST-EVIDENCE.md) · [Casebook](../ATTACKS.md) |
| Clear landing explanation and polished interface | Met | Existing financial visual system with direct Demo and Break It navigation. [Public landing](https://revora-six-sand.vercel.app/) |
| Working wallet-free demo | Met | Both mainnet agreements, 21 operations and read-only receipt inspection. [Interactive Demo](https://revora-six-sand.vercel.app/demo/) |
| Prominent settlements and Break It | Met | Landing header, replay links and judge guide expose both. [Public landing](https://revora-six-sand.vercel.app/) |
| Responsive and accessible interaction | Met | Keyboard operation, responsive widths and reduced-motion behavior are covered by the [judge browser check](../scripts/verify-judge-browser.mjs). |
| Helpful loading and error states | Met | The published replay is bundled locally. Existing live routes show loading, RPC errors and retry. [Production test evidence](../TEST-EVIDENCE.md) |

## Documentation and submission

| Criterion | Status | Evidence and remaining action |
| --- | --- | --- |
| Readable opening, top screenshot, sponsor, problem and solution | Met | Deployment status and public links precede the verification guide. [README](../README.md) |
| Five-minute guide, architecture, evidence and verification | Met | Five numbered checks, read-only commands, implementation table and direct receipt links. [README](../README.md) |
| Security, commercial potential and honest limitations | Met | Recorded defensive cases, processor dependency, MVP constraints and a proposed fee model. [README](../README.md) |
| Verbatim approved narration | Met | [Approved script](../video/MAINNET-NARRATION.md) |
| Five-second opening, documented research and working product footage | Partially met | The opening, captured primary sources and final product shot list are prepared. Private video delivery and owner review complete this gate. [Storyboard](../video/MAINNET-STORYBOARD.md) |
| Financial outcomes, TapeOut, target users and business model in video | Partially met | Evidence and approved narration are in place. The final cut is under private production. [Storyboard](../video/MAINNET-STORYBOARD.md) |
| One consistent narrator and duration | Partially met | Private production includes one voice and FFprobe runtime verification. The official recommendation is three minutes or less. [Event rules](https://web3.okx.com/xlayer/build-x-series) |
| Public submission links | Partially met | App, source, proofs and records are public. The video URL follows owner review and publication authorization. The official form requires sign-in and separate submission authorization. [Submission draft](../HACKATHON-SUBMISSION.md) |
