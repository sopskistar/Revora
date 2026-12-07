# Release verification

| Area | Evidence |
| --- | --- |
| Financial mechanism | [Architecture](ARCHITECTURE.md) and [contract tests](TEST-EVIDENCE.md) |
| Product workflows | Merchant agreement, buyer checkout, refund, beneficiary withdrawal and reconciliation in the [browser tests](e2e/settlement.spec.ts) |
| Live records | [Five verified X Layer settlements](LIVE-SETTLEMENTS.md), with 50 receipts and 10 Cerebr authorizations |
| Defensive tests | [Break Revora casebook](ATTACKS.md), including local and pinned-fork evidence |
| Token scope | Public vault uses unbacked rUSD. Native USDC is covered by an isolated fork test. [Deployment details](DEPLOYMENT.md) |
| Frontend | [Visual QA](VISUAL-QA.md) and [release checklist](SUBMISSION.md) |
