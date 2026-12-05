# Decisions

| Date (UTC) | Decision | Rationale |
| --- | --- | --- |
| 2026-12-02 | Prioritize X Layer mainnet read-only TapeOut evidence | Official materials allow existing circuits. Mainnet is the documented TapeOut deployment. Read-only calls need no wallet or spending |
| 2026-12-02 | Start from a single non-upgradeable settlement vault and one reviewed exact-transfer ERC-20 per deployment | One source of financial truth and a bounded token trust surface. Order accounting remains separate inside the vault |
| 2026-12-02 | Use a deterministic unit schedule for allocation and a fixed safe entitlement basis of P − M during protection | Cumulative allocation must be monotonic, conserving every unit and preserving withdrawals across repeated refunds |
| 2026-12-02 | Proposed merchant-authorized refunds, with unresolved onchain requests holding reserves after the request window | Solvency and eligibility remain separate. Contract must define expiry and claim resolution so no unresolved eligible claim is released prematurely |
| 2026-12-02 | Preserve Revora after preliminary name screening | A creator-commerce business also uses the name. Keep the mandated hackathon identity. The search is preliminary and commercial availability remains unverified |
| 2026-12-02 | Reuse registered Cerebr circuit #1 as the withdrawal AND gate | Two mainnet RPCs reproduce the complete truth table and 51,183 standalone gas estimate. Solidity keeps independent monetary checks and binds the call to current state |
| 2026-12-02 | Implement highest-averages rounding with fixed order tie breaks | Conservation and monotonicity hold simultaneously. At most three rounding units need explicit allocation for four participants |
| 2026-12-04 | Replace the receipt mock with a warm editorial canvas and an unnumbered settlement diagram | Owner rejected the previous art direction and illustrative activity. Publish only confirmed records and clearly labeled previews |
| 2026-12-04 | Separate public protocol proof from the agreement explorer | Upstream read-only evidence exists before Revora's mainnet deployment. Keep test, fork and mainnet claims independently inspectable |
| 2026-12-04 | Add an opt-in native USDC fork check without changing the default rUSD deployment | The frozen asset can be selected by the deploy script. Real stablecoin use requires separate funding authority |
