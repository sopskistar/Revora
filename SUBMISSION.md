# Revora submission acceptance

Revora keeps capped buyer refunds funded while a digital marketplace pays multiple earners. The order vault records a committed reserve, recalculates participant entitlements after refunds and uses Cerebr circuit 1 as part of withdrawal authorization. The Solidity vault independently checks entitlement, coverage, caller and order version.

- [Application](https://revora-six-sand.vercel.app/) · [GitHub](https://github.com/sopskistar/Revora)
- [Live Settlements and deployment receipts](LIVE-SETTLEMENTS.md) · [Break Revora verification](ATTACKS.md)
- [Target customers, competitive positioning and business model](HACKATHON-SUBMISSION.md) · [Problem validation](docs/PROBLEM-VALIDATION.md)
- [Circuit integration](TAPEOUT-INTEGRATION.md) · [Security assumptions](SECURITY.md)

| Gate | Evidence |
| --- | --- |
| Contract source verification | Vault and rUSD verified on OKLink. Creation and runtime bytecode independently cross-checked on two official RPCs |
| Public security evidence | Fixed local and pinned-fork checks, JSON and Markdown, and an independent execution replay |
| Essential mainnet lifecycle | All five settlements, 50 successful receipts, 10 Cerebr authorizations and final wallet balances independently verified across both official RPCs |
| Production acceptance | All five public settlement records and inspector pages passed production checks with 44 operation links and UTC timestamps across desktop, tablet and phone. [Production evidence](VISUAL-QA.md#five-settlement-production-acceptance--december-6) |
| Final video | Begin only after the owner reviews the completed production application. Use one professional male narrator throughout, genuine product footage, captions and an opening that establishes the problem and solution in five seconds |
| Official submission | Requires owner approval |

The final video plan targets 2:48. [Storyboard and sources](video/MAINNET-STORYBOARD.md) · [Narration](video/MAINNET-NARRATION.md) Its local-fork predecessor is preserved under `evidence/video/` and is labeled as fork evidence. Use the final mainnet receipts and verified security page in the new cut. Provide editable Remotion source and a checked Windows Downloads export if the user's Windows filesystem is available.
