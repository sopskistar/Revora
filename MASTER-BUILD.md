# REVORA — MASTER PRODUCT, ENGINEERING, CREATIVE DIRECTION AND HACKATHON BUILD DIRECTIVE

## 1. YOUR ROLE AND MISSION

Act as the principal software architect, senior full-stack engineer, smart contract engineer, security engineer, product strategist, UI/UX designer, brand designer, QA engineer and technical hackathon submission specialist responsible for building Revora.

You are responsible for taking this project from its current repository state to a complete, tested, professionally designed, publicly accessible and independently verifiable hackathon submission.

Do not treat this as a simple prototype-building exercise.

Build a credible startup-quality MVP that solves a specific documented financial problem and demonstrates meaningful use of the TapeOut ecosystem and X Layer.

Work autonomously through the implementation phases defined in this directive. Preserve the complete product vision throughout development.

Do not drift into unrelated products or features.

Do not stop after creating a landing page, scaffolding a repository, writing smart contracts or producing a development plan.

The objective is a complete working product.

---

## 2. PROJECT IDENTITY

**Product name:** Revora

**Former working name:** ReturnSplit

**Primary tagline:** Revenue flows both ways.

**Secondary tagline:** Share the revenue. Share the refund responsibility.

**One-line pitch:**

Revenue sharing distributes money when a sale succeeds. Revora fixes what happens when that sale is reversed.

**Product positioning:**

Programmable refund-solvent settlement infrastructure for creator marketplaces, affiliate networks and digital commerce platforms.

**Repository:**

https://github.com/sopskistar/Revora

**Hackathon:**

OKX X Layer TapeOut Accelerate — Build X Series.

**Official competition website:**

https://web3.okx.com/xlayer/build-x-series

**Stated submission deadline:**

December 7, 2026, at 23:59 UTC.

Verify the official deadline and current requirements during Phase 0.

**Internal project completion target:**

December 5, 2026.

December 6 and December 7 are reserved for contingency fixes, final review and submission.

Use Revora consistently across the application, repository, documentation, contracts, branding, deployment and video.

Do not use ReturnSplit as the public-facing brand.

---

## 3. HACKATHON OBJECTIVE AND JUDGING STRATEGY

The organizers are looking for practical onchain applications powered by the TapeOut ecosystem that solve real problems, deliver commercial value and have the potential to become sustainable businesses.

The stated judging criteria include:

- User value and commercial potential.
- Innovation.
- Ecosystem integration.
- Product readiness and user experience.
- Demo video quality.

The project must demonstrate:

1. A specific real-world user and problem.
2. A distinctive mechanism that addresses the problem.
3. A working end-to-end product.
4. A meaningful reason to use TapeOut and X Layer.
5. Genuine technical execution.
6. A credible target market.
7. A sustainable proposed business model.
8. Outstanding design and product craftsmanship.
9. Independently verifiable technical evidence.

Study the official rules before implementation.

Determine whether:

- Mainnet deployment is mandatory.
- Testnet deployments are accepted.
- Individual participants may submit multiple independent projects.
- Existing processors or circuits may be reused.
- Circuit projects require a processor address and circuit ID.
- Public repositories are required.
- Shortlisted teams must attend an offline Demo Day.
- Geographic restrictions apply.
- Prize payments are milestone-based.
- Additional submission materials are required.

Record the findings in HACKATHON-REQUIREMENTS.md with source URLs and verification dates.

Do not assume that requirements from another hackathon apply to this competition.

---

## 4. WINNING PRODUCT PHILOSOPHY

The product direction is inspired by recurring characteristics observed in successful hackathon projects, including Sayso, Coupon, Overflow, CRESCO, Unsell, Roster Finance and Gatekeeper.

Do not copy these projects.

Apply their product-selection principles:

- Solve one recognizable problem exceptionally well.
- Identify a specific broken moment in an existing workflow.
- Introduce a distinctive technical mechanism.
- Make sponsor technology meaningful.
- Demonstrate actual results rather than hypothetical capabilities.
- Build a narrow MVP with a credible expansion opportunity.
- Provide a memorable explanation.
- Show both successful execution and attempted violations being prevented.

Revora must not become another generic payment splitter, escrow dashboard, cryptocurrency checkout or accounting platform.

Its central innovation is refund-solvent revenue settlement.

Every feature must contribute to that objective.

---

## 5. THE REAL-WORLD PROBLEM

A digital marketplace sells a product for $100.

Four independent participants earn revenue from the sale:

- Merchant: $70.
- Affiliate: $15.
- Creator: $10.
- Marketplace: $5.

The revenue is distributed.

Later, the customer requests an eligible refund.

The marketplace or merchant may now need to return money that has already been distributed to multiple independent recipients.

Some recipients may have withdrawn their funds.

Some may have insufficient balances.

Some may no longer participate in the marketplace.

The merchant may need to absorb refund costs, manually recover commissions or carry negative balances until future transactions occur.

Partial refunds make reconciliation more complicated.

The problem is not simply how to divide revenue.

The problem is how to preserve sufficient funds for protected refunds while maintaining fair and transparent revenue entitlements.

Existing payment processors such as Stripe Connect and Adyen already provide refund allocation and transfer-reversal mechanisms.

Affiliate-management systems also provide negative-balance and commission-adjustment mechanisms.

Do not claim that refund splitting, escrow or transfer reversal is unprecedented.

Revora's proposed differentiation is:

A portable, independently verifiable, reserve-backed settlement mechanism that prevents protected refund obligations from becoming underfunded through premature withdrawals.

---

## 6. TARGET USERS AND INITIAL MARKET

Revora is primarily a B2B financial infrastructure product.

The initial target customers are:

- Digital creator marketplaces.
- Affiliate marketing platforms.
- Digital course marketplaces.
- Template and digital asset stores.
- Web3 commerce platforms.
- Marketplace infrastructure developers.

For the hackathon, narrow the primary use case to digital products sold through marketplaces with multiple revenue participants.

Do not attempt to serve every industry.

The initial user personas are:

### Merchant or marketplace operator

Creates commercial agreements, receives customer payments, defines revenue allocation and refund policies, and authorizes eligible refunds.

### Customer

Purchases a digital product and receives a verifiable receipt explaining the applicable refund protection.

### Revenue participant

Receives a contractual entitlement to a portion of the sale and can inspect reserved earnings, adjusted earnings and withdrawable balances.

### Marketplace developer

Integrates Revora's settlement mechanism into an existing commerce application.

The marketplace operator or infrastructure developer is the likely paying customer.

Customers and revenue participants receive indirect value through reliable settlement, transparency and predictable financial rules.

---

## 7. MARKET AND COMPETITOR RESEARCH

Before committing to the architecture, investigate:

- Stripe Connect.
- Adyen marketplace payments.
- PayPal multiparty payment solutions.
- Affiliate commission reversal systems.
- Existing onchain payment splitters.
- Revenue-sharing smart contracts.
- Refund-aware commerce protocols.
- Marketplace reserve and chargeback mechanisms.
- Existing TapeOut ecosystem applications.

Initial references:

https://docs.stripe.com/api/transfer_reversals

https://docs.adyen.com/platforms/online-payments/split-transactions/refunds/

Investigate real user complaints and operational difficulties involving:

- Refunds after affiliate commissions have been paid.
- Negative marketplace balances.
- Commission clawbacks.
- Partial refund reconciliation.
- Insufficient recipient balances.
- Delayed payouts.
- Marketplace refund liability.
- Irreversible cryptocurrency settlements.

Use publicly accessible documentation, GitHub discussions, developer communities, Reddit, merchant communities and other credible sources.

Produce MARKET-RESEARCH.md containing:

- Documented evidence of the problem.
- Source URLs.
- Existing solutions.
- Competitor comparison.
- Unresolved pain points.
- Revora's differentiation.
- Target customer profiles.
- Adoption barriers.
- Proposed customer acquisition strategy.
- Proposed pricing.
- Outstanding assumptions.

Distinguish documented market problems from assumptions about demand for Revora.

Do not fabricate interviews, market statistics, customers, testimonials, revenue or adoption.

Prepare a short customer interview questionnaire for actual marketplace operators.

---

## 8. CORE PRODUCT MECHANISM

Implement refund-solvent revenue entitlements.

Every funded sale creates a committed settlement agreement that defines:

- Unique order identifier.
- Merchant identity.
- Customer identity.
- Supported payment asset.
- Original payment amount.
- Participant addresses.
- Revenue allocation percentages.
- Maximum refundable amount.
- Refund eligibility conditions.
- Refund deadline.
- Refund authorization rules.
- Cumulative refunds.
- Cumulative participant withdrawals.
- Remaining participant entitlements.
- Outstanding refund obligations.
- Reserved funds.
- Withdrawable funds.
- Settlement status.
- Policy version or commitment.
- Relevant timestamps.

The initial MVP should support up to four revenue participants unless technical research identifies a better bounded configuration.

Use proportional refund allocation for the first version.

Do not introduce unnecessarily complex commission structures before the core mechanism is verified.

The mechanism must preserve sufficient funds to satisfy the outstanding protected refund obligation.

A fully refundable sale cannot permit unrestricted withdrawals unless additional collateral covers the obligation.

Do not conceal this trade-off.

### Essential innovation

Separate:

1. Earned revenue entitlement.
2. Revenue reserved against refund obligations.
3. Revenue currently available for withdrawal.
4. Revenue already withdrawn.
5. Revenue returned to the customer.

An entitlement is not automatically equivalent to unrestricted withdrawable cash.

---

## 9. REQUIRED FINANCIAL EXAMPLE

Implement and verify the following canonical demonstration.

Original payment: 100 units of a supported stable-value token or clearly labeled test asset.

Revenue allocation:

- Merchant: 70%.
- Affiliate: 15%.
- Creator: 10%.
- Marketplace: 5%.

Maximum refundable amount: 40 units.

Initial entitlements:

- Merchant: 70.
- Affiliate: 15.
- Creator: 10.
- Marketplace: 5.

Protected reserve:

40 units.

Potentially withdrawable revenue before any refund:

- Merchant: 42.
- Affiliate: 9.
- Creator: 6.
- Marketplace: 3.

Total potentially withdrawable: 60 units.

The remaining 40 units must stay protected.

If the customer receives a partial refund of 20 units, adjusted total entitlements become:

- Merchant: 56.
- Affiliate: 12.
- Creator: 8.
- Marketplace: 4.

The remaining protected refund obligation becomes 20 units.

If no previous withdrawals have occurred, the original safely withdrawable amounts remain available under this proportional policy.

If withdrawals have occurred, subtract them from each participant's available amount.

Demonstrate that an attempted withdrawal exceeding the safe amount is rejected.

Demonstrate that the remaining refund obligation can still be satisfied even after all safely withdrawable revenue has been withdrawn.

Also implement a separate fully refundable sale scenario.

For a fully refundable sale, no unrestricted withdrawals should be permitted during the protected period unless separately funded collateral is explicitly supported.

Use these examples as deterministic test vectors.

---

## 10. FINANCIAL INVARIANTS

Financial correctness is a non-negotiable requirement.

For each funded order, define:

- P: Original payment.
- R: Cumulative refunds.
- W: Cumulative participant withdrawals.
- B: Remaining vault balance.
- M: Maximum refundable amount.
- O: Outstanding protected refund obligation.

Under the MVP's simple capped refund policy, before expiry:

O = M - R

After expiry, outstanding obligations may become zero only if the committed policy permits closure and there are no unresolved eligible claims.

The following invariants must hold:

### Conservation of funds

P = R + W + B

Exclude external network gas fees from the order accounting.

If separately funded collateral or platform fees are introduced, explicitly extend the accounting model.

### Refund solvency

B must always be greater than or equal to O.

### Refund limit

Cumulative refunds must never exceed the committed maximum refundable amount.

### Participant entitlement

A participant must never withdraw more than their safely available entitlement.

### Allocation consistency

The sum of adjusted participant entitlements must equal the original payment minus cumulative refunds, subject to explicitly defined fee treatment.

### Non-negative accounting

No balance, reserve, entitlement or withdrawal allowance may become negative.

### Policy integrity

Funded orders must remain bound to their original committed policy.

### Replay protection

A previously processed refund authorization or payment operation must not execute again.

### Rounding correctness

Use integer arithmetic.

Define a deterministic allocation and remainder strategy.

Do not use floating-point arithmetic for financial settlement.

Verify that rounding remains correct across repeated partial refunds and does not cause entitlement inconsistencies or make previously permitted withdrawals unsafe.

Use cumulative calculations rather than independently rounding each partial refund where appropriate.

Document supported amount ranges, precision, overflow constraints and circuit input limits.

Use fuzz testing and invariant testing wherever practical.

---

## 11. TAPEOUT TECHNICAL RESEARCH — MANDATORY FIRST GATE

Before building the full application, establish that meaningful TapeOut integration is technically achievable.

Research official and relevant community resources:

https://github.com/TapeOutProtocol/TAPs

https://github.com/TapeOutProtocol/TapeKit

https://tape4fun.com/

https://github.com/JogJohgoeg/tapeid

https://web3.okx.com/xlayer/build-x-series

Treat community repositories as examples requiring independent verification.

Investigate:

- TapeOut circuit architecture.
- NAND-based computational netlists.
- Circuit registration.
- Processor contracts.
- Circuit IDs.
- Supported input and output encoding.
- Numeric precision and bit widths.
- Circuit evaluation.
- Execution cost.
- Gas constraints.
- Supported networks.
- Existing deployed processors.
- TapeKit.
- TapeCode.
- FabX.
- DeWEB.
- TapeSend where relevant.

Do not assume that arbitrary Solidity or JavaScript logic can be uploaded as a TapeOut circuit.

Do not invent SDK functions, APIs, processor addresses, contract addresses or circuit IDs.

Inspect the actual specifications and available implementations.

### Preferred integration

Use a genuine TapeOut circuit for a bounded but meaningful settlement computation.

Potential responsibilities:

- Validate revenue allocation constraints.
- Calculate participant entitlements.
- Validate cumulative refund limits.
- Recalculate entitlements after partial refunds.
- Calculate outstanding protected reserves.
- Determine whether a proposed withdrawal is permissible.

Choose the smallest technically meaningful computation that can be reliably integrated within the available development time.

A reserve-solvency and withdrawal-eligibility circuit may be preferable to implementing every financial calculation inside a large circuit.

### Integration acceptance gate

Before proceeding to the full product, demonstrate:

1. Actual access to an officially supported TapeOut environment.
2. A real circuit or permitted existing circuit.
3. Known input values.
4. Correct independently reproducible outputs.
5. A documented integration path with X Layer.
6. Actual deployment or evaluation evidence where applicable.
7. Estimated execution cost and feasibility.

Document findings in TAPEOUT-INTEGRATION.md.

### Security requirements

The settlement contract must not blindly trust a frontend or backend that claims to have evaluated a circuit.

Where technically possible, bind genuine circuit results to:

- Order identifier.
- Committed policy.
- Current order state.
- Requested operation.
- Relevant amounts.
- State version or nonce.

Prevent stale-result reuse, replay and substitution.

The settlement contract must independently enforce critical authorization, state-transition and solvency constraints.

### Alternative integration

If direct circuit consumption is not feasible:

- Investigate permitted TapeOut ecosystem alternatives.
- Evaluate DeWEB for verifiable publication of committed settlement policies.
- Evaluate other supported TapeOut contracts, circuits or onchain data.
- Explain what genuine product value the alternative creates.
- Document security assumptions and limitations.

Do not silently substitute ordinary Solidity logic and describe it as TapeOut computation.

If meaningful ecosystem integration remains blocked, report the precise blocker and attempted alternatives before spending substantial time on unrelated frontend work.

---

## 12. X LAYER SMART CONTRACT ARCHITECTURE

Implement secure, maintainable contracts using appropriate established libraries.

Choose the simplest architecture that meets the requirements.

Potential components include:

- Settlement vault.
- Agreement or order registry.
- Refund policy logic.
- TapeOut integration adapter.
- Participant entitlement accounting.

Avoid unnecessary contract fragmentation.

### Required operations

- Create settlement agreement.
- Commit revenue allocation.
- Commit refund policy.
- Fund an order.
- Record payment confirmation.
- Calculate participant entitlements.
- Calculate protected reserves.
- Request or authorize refunds.
- Execute eligible partial refunds.
- Execute eligible full refunds.
- Calculate available withdrawals.
- Withdraw safely available earnings.
- Close refund periods.
- Finalize settlements.
- Query order state.
- Emit relevant events.

### Authorization

Define explicitly:

- Who creates an agreement.
- Who funds it.
- Who may request a refund.
- Who may authorize a refund.
- Who may execute settlement.
- Who may withdraw participant earnings.
- Whether anyone can finalize an expired agreement.

Customer refund requests are not automatically valid merely because they were submitted.

For the MVP, merchant-authorized refunds under committed limits may be appropriate.

If this model is chosen, clearly explain that Revora guarantees the availability of protected funds, not automatic approval of every customer refund request.

Do not build a full dispute-resolution service.

### Security controls

Implement appropriate:

- Access controls.
- Reentrancy protection.
- Safe ERC-20 transfers.
- Replay protection.
- Order-state validation.
- Refund limits.
- Withdrawal limits.
- Policy immutability.
- Deadline enforcement.
- Input validation.
- Duplicate-operation protection.
- Deterministic arithmetic.
- Safe handling of competing transactions.

Reject unsupported token behavior, including fee-on-transfer or rebasing behavior unless explicitly implemented and verified.

Prevent administrators from arbitrarily withdrawing customer funds or retroactively modifying funded agreements.

Avoid upgradeability unless there is a compelling documented reason.

Do not describe the contracts as independently audited unless an actual independent audit has occurred.

---

## 13. ORDER LIFECYCLE

Define and document a clear order lifecycle.

Potential states:

- Draft.
- Awaiting payment.
- Funded.
- Refund protection active.
- Partially refunded.
- Fully refunded.
- Refund period closed.
- Settled.

The exact state model may use fewer states or derived states if that produces a simpler and safer implementation.

Define permitted transitions.

Reject invalid transitions.

Handle:

- Duplicate funding.
- Expired checkout links.
- Incorrect payment amounts.
- Invalid participant addresses.
- Invalid allocation percentages.
- Duplicate refund authorizations.
- Excessive refunds.
- Unauthorized withdrawals.
- Premature settlement.
- Withdrawals after partial refunds.
- Full refund completion.
- Refund deadline boundaries.

Do not rely on frontend restrictions for financial security.

---

## 14. APPLICATION ARCHITECTURE AND TECHNOLOGY

Inspect the repository and installed tools before choosing the stack.

Prefer:

- Next.js or an appropriate existing React framework.
- TypeScript.
- A maintainable component system.
- Tailwind CSS where appropriate.
- Wagmi and Viem or another verified compatible wallet integration.
- Solidity.
- Foundry or Hardhat.
- Playwright.
- Minimal backend infrastructure.
- A lightweight database only where necessary.
- Free public hosting where practical.

Use the blockchain as the authoritative source for financial settlement state.

Do not maintain conflicting authoritative financial balances in a conventional database.

A database may support indexing, metadata, application preferences or non-financial workflows.

Do not introduce unnecessary services, paid APIs or complex infrastructure.

Reuse working dependencies and installed skills.

Pin important dependency versions.

Provide:

- .env.example.
- Environment validation.
- Reproducible installation commands.
- Development scripts.
- Test scripts.
- Deployment scripts.
- Production build instructions.

Never commit secrets.

---

## 15. PRODUCT EXPERIENCE AND REQUIRED APPLICATION INTERFACES

Build a complete but narrowly scoped product.

### A. Public landing page

Communicate:

- What Revora does.
- The exact financial problem.
- Why ordinary revenue splitting is insufficient.
- How protected revenue settlement works.
- Who should use Revora.
- How TapeOut and X Layer contribute.
- A clear path to the application.
- A clear path to documentation.

Avoid generic startup marketing copy.

Use the $100 revenue-sharing example to make the problem understandable.

### B. Merchant workspace

Allow merchants to:

- Create settlement agreements.
- Configure revenue participants.
- Define allocation percentages.
- Set the maximum refundable amount.
- Set refund deadlines.
- Review reserve implications before publishing.
- Generate checkout links.
- Inspect funded orders.
- Inspect outstanding refund obligations.
- Authorize eligible refunds.
- Inspect settlement history.
- View actual transaction evidence.

### C. Agreement builder

Provide a guided interface for configuring a revenue-sharing agreement.

Show a live preview of:

- Original payment amount.
- Participant allocations.
- Maximum refundable amount.
- Protected reserve.
- Safely withdrawable revenue.
- Refund deadline.

Explain the liquidity trade-off clearly.

Do not permit invalid agreements.

### D. Buyer checkout

Allow customers to:

- Inspect merchant information.
- Inspect the order amount.
- Read the committed refund policy.
- Understand the maximum protected refund.
- Connect a supported wallet.
- Approve the payment asset where required.
- Fund the order.
- Inspect payment confirmation.
- Access the order receipt.
- Request a refund where supported.

Distinguish protected refund availability from refund approval.

### E. Revenue participant workspace

Show:

- Original entitlement.
- Adjusted entitlement.
- Reserved earnings.
- Safely withdrawable earnings.
- Previous withdrawals.
- Refund-related adjustments.
- Settlement status.
- Actual withdrawal functionality.

When a withdrawal is not permitted, explain why.

### F. Settlement inspector

Build a dedicated verification interface.

Show:

- Order identifier.
- Original committed policy.
- Payment transaction.
- Participant allocations.
- Refund history.
- Withdrawal history.
- Remaining vault balance.
- Outstanding refund obligation.
- Conservation-of-funds reconciliation.
- Contract addresses.
- Processor address.
- Circuit ID.
- Actual TapeOut evaluation evidence.
- Explorer links.

Display only evidence that actually exists.

This interface is especially important for hackathon judges.

### G. Developer documentation

Provide a minimal reproducible integration example.

Explain:

- How to create an agreement.
- How to fund an order.
- How to inspect order state.
- How to process an authorized refund.
- How to inspect participant entitlements.
- How to withdraw eligible revenue.
- How to verify settlement evidence.

Build a small SDK or integration helper only if it improves the core product without threatening the deadline.

---

## 16. SIGNATURE PRODUCT FEATURE — LIVE REFUND SOLVENCY INSPECTOR

Revora must have one distinctive visual and technical feature that communicates its central mechanism immediately.

Create an interactive settlement inspector that visually separates:

- Original payment.
- Participant entitlements.
- Protected refund reserve.
- Available earnings.
- Executed refunds.
- Executed withdrawals.
- Remaining vault balance.

When a real refund occurs, animate the entitlement adjustments.

When a withdrawal would violate protected reserves, clearly show:

- Requested withdrawal.
- Maximum permitted withdrawal.
- Remaining refund obligation.
- Reason the operation is rejected.

Provide a readable solvency status derived from actual order state.

Example:

Protected refund obligation: 40 units.

Remaining protected funds: 40 units.

Status: Fully covered.

Do not use fabricated live data.

A separate explicitly labeled educational simulator may use hypothetical values, but it must never be confused with the live settlement interface.

The signature feature must demonstrate the financial mechanism rather than simply display a decorative dashboard.

---

## 17. MASTER CREATIVE DIRECTION — UI, BRANDING, ANIMATION AND DEMO VIDEO

Use my installed global Codex Creative Studio and all relevant design and video-production skills.

I want Revora to have a distinctive, professionally designed interface, excellent branding, meaningful motion and a high-quality demonstration video.

### Discover and use existing global skills

- Hallmark.
- Impeccable.
- UI UX Pro Max.
- Premium UI Design.
- Brand Identity Studio.
- Frontend Motion Design.
- Frontend Visual QA.
- Design System.
- Remotion Agent Skills.
- Hackathon Video Studio.

Inspect each available skill and follow its actual instructions.

Reuse installed skills and dependencies.

Do not reinstall tools that already work.

Do not claim to have used a skill that is unavailable.

### Professional UI research

Research the best publicly accessible free references appropriate for Revora.

Start with Framer Marketplace:

https://www.framer.com/marketplace/templates/

Also consult:

https://21st.dev

https://recent.design

https://mobbin.com

https://landdding.com

https://motionin.design

https://60fps.design

https://reactbits.dev

https://magicui.design

https://beui.dev

https://ui.shadcn.com

https://footer.design

https://backgrounds.supply

Study:

- Typography.
- Layout.
- Spacing.
- Navigation.
- Responsiveness.
- Financial information design.
- Data visualization.
- Branding.
- Illustrations.
- Composition.
- Animation.
- Interaction design.

Do not copy complete websites or restricted assets.

Document the selected visual references and the reasons they are appropriate.

Develop an original visual direction within the chosen framework.

Avoid:

- Generic AI-looking SaaS templates.
- Repetitive feature cards.
- Unnecessary gradients.
- Random glassmorphism.
- Generic typography.
- Excessive rounded containers.
- Decorative charts without meaning.
- Unnecessary cryptocurrency imagery.
- Visually noisy dashboards.

Research first, choose a strong visual direction, implement it, inspect actual screenshots and refine the result.

---

## 18. PROFESSIONAL BRAND IDENTITY

Use Brand Identity Studio and relevant installed skills.

Develop an original Revora identity.

The brand should communicate:

- Financial precision.
- Fairness.
- Reversibility.
- Accountability.
- Balance.
- Trustworthy infrastructure.

Explore a distinctive visual symbol inspired by revenue branching, reversible movement or balanced settlement.

The symbol should be recognizable at small sizes.

Do not default to generic shields, hexagons, meaningless symbols or random gradients.

Create where appropriate:

- Original logo concepts.
- Final icon-only logo.
- Wordmark.
- SVG versions.
- PNG versions.
- Light variations.
- Dark variations.
- Brand color palette.
- Professional typography.
- Favicon.
- Application icons.
- Open Graph preview image.
- Social media branding.
- GitHub repository preview graphic.
- Video intro assets.
- Video outro assets.

Use properly licensed free fonts and assets.

Do not require paid design tools.

Verify preliminary naming conflicts and availability where possible.

Do not change the approved project name without consulting me.

Document the brand system in DESIGN.md.

Preserve approved branding once established.

---

## 19. PROFESSIONAL FRONTEND MOTION

Use Frontend Motion Design and relevant installed skills.

Research suitable free components and motion references from:

- React Bits.
- Magic UI.
- beUI.
- 60fps.design.
- Motion in Design.

Use purposeful motion for:

- Payment confirmation.
- Revenue branching.
- Reserve creation.
- Refund recalculation.
- Entitlement adjustment.
- Withdrawal approval.
- Withdrawal rejection.
- Settlement completion.
- Page transitions.
- Navigation.
- Onboarding.
- Loading states.
- Error states.
- Success states.
- Interactive financial visualizations.

Support card-flip transitions, scroll storytelling or animated typography only where they improve the experience.

Do not introduce motion simply to make the application look busy.

Keep animations responsive and performant.

Respect reduced-motion preferences.

Maintain accessible keyboard interactions and readable financial information.

---

## 20. DESIGN SYSTEM AND VISUAL QA

Create a coherent design system.

Define:

- Typography scale.
- Spacing scale.
- Color tokens.
- Financial status colors.
- Borders.
- Component states.
- Buttons.
- Forms.
- Tables.
- Navigation.
- Data visualization conventions.
- Responsive behavior.
- Motion conventions.
- Accessibility requirements.

Before declaring frontend work complete:

1. Capture actual desktop screenshots.
2. Capture actual mobile screenshots.
3. Inspect tablet responsiveness.
4. Run Hallmark design critique.
5. Run Impeccable design critique.
6. Identify weak typography, spacing, hierarchy and composition.
7. Refine the design.
8. Verify application functionality.
9. Test navigation, forms, buttons and interactive states.
10. Check animations and loading states.
11. Verify accessibility and contrast.
12. Run relevant automated tests.

Use Playwright for browser verification.

Save representative screenshots and visual QA findings.

Do not claim a visual audit succeeded without inspecting actual screenshots.

Every visible button and meaningful interactive control must work.

Clearly label any intentionally unavailable functionality.

Do not leave dead navigation items, placeholder dashboards or misleading controls.

---

## 21. TESTING AND QUALITY ASSURANCE

Implement unit, integration, end-to-end, fuzz and invariant tests where appropriate.

### Agreement tests

- Valid agreement creation.
- Invalid allocation totals.
- Zero-value payments.
- Invalid participant addresses.
- Duplicate participants.
- Invalid refund limits.
- Invalid deadlines.
- Invalid policy configurations.

### Funding tests

- Successful payment.
- Incorrect payment amount.
- Insufficient token balance.
- Duplicate funding.
- Unsupported payment asset.
- Expired checkout.

### Refund tests

- Successful partial refund.
- Multiple partial refunds.
- Successful full refund.
- Refund after previous withdrawals.
- Excessive refund rejection.
- Duplicate refund rejection.
- Unauthorized refund rejection.
- Expired refund rejection.
- Invalid refund state.
- Deterministic rounding.

### Withdrawal tests

- Valid withdrawal.
- Excessive withdrawal rejection.
- Unauthorized withdrawal rejection.
- Withdrawal violating protected reserves.
- Withdrawal after partial refund.
- Repeated withdrawals.
- Withdrawal after refund period closes.
- Fully refundable order withdrawal rejection.

### Settlement tests

- Correct final settlement.
- Premature settlement rejection.
- Competing settlement attempts.
- Replay protection.
- Conservation of funds.
- Outstanding reserve solvency.
- Correct final participant balances.

### TapeOut integration tests

- Known input and output vectors.
- Invalid input handling.
- Supported numeric ranges.
- Circuit result verification.
- Stale-state rejection where applicable.
- Replay protection where applicable.
- Actual network evaluation.
- Integration failure handling.

### Frontend tests

- Merchant agreement creation.
- Wallet connection.
- Network switching.
- Checkout.
- Payment confirmation.
- Refund workflow.
- Participant withdrawal workflow.
- Settlement inspector.
- Error handling.
- Responsive layouts.
- Loading states.
- Navigation.

Record actual commands and results.

Distinguish:

- Local unit tests.
- Mocked integration tests.
- Local blockchain tests.
- Actual testnet verification.
- Actual mainnet verification.

Never describe a mocked test as live network evidence.

---

## 22. SECURITY AND THREAT MODEL

Create SECURITY.md.

Investigate threats including:

- Unauthorized refunds.
- Unauthorized withdrawals.
- Reserve depletion.
- Duplicate payment.
- Duplicate refund.
- Replay attacks.
- Stale computation results.
- Policy substitution.
- Reentrancy.
- Integer overflow.
- Rounding manipulation.
- Invalid allocation.
- Malicious token behavior.
- Frontend manipulation.
- Compromised backend.
- Administrator abuse.
- Competing transactions.
- Deadline manipulation within the relevant network assumptions.
- Circuit input and output manipulation.

Document:

- Threat.
- Potential impact.
- Mitigation.
- Test coverage.
- Residual risk.

Use established secure libraries.

Do not create unnecessary custom cryptographic primitives.

Do not expose private keys.

Do not commit credentials.

Do not use my personal wallet funds or deploy transactions requiring real expenditure without explicit authorization.

If deployment requires credentials, funding or a wallet signature, prepare the exact steps and request only the necessary user action.

The application should be described as a tested hackathon MVP, not an audited production financial service.

---

## 23. PUBLIC DEPLOYMENT AND GENUINE PROOF

Deploy the application publicly using free resources where practical.

Deploy the required contracts and ecosystem integrations on an officially permitted X Layer network.

Verify network configuration from authoritative documentation.

Do not guess chain IDs, RPC endpoints, explorer URLs or token addresses.

Use small-value test transactions where appropriate.

Create a deployment manifest containing:

- Public application URL.
- Repository URL.
- Git commit hash.
- Network name.
- Chain ID.
- Settlement contract address.
- Payment token address.
- Processor address.
- Circuit ID.
- Relevant deployment transaction hashes.
- Contract verification status.
- Deployment date.
- Reproduction instructions.

Record actual evidence of:

- Agreement creation.
- Customer payment.
- Revenue allocation.
- Protected reserve.
- Rejected unsafe withdrawal.
- Eligible partial refund.
- Recalculated participant entitlements.
- Valid withdrawal.
- Final settlement.
- Conservation of funds.
- Genuine TapeOut usage.

For rejected operations, accurately distinguish between:

- A rejected simulation.
- A failed gas estimation.
- A reverted submitted transaction.
- A rejected wallet signature.

Do not invent a transaction hash for an operation that was never broadcast.

Provide explorer links where available.

If the selected network uses a test asset, label it clearly.

Never present test tokens as real customer revenue.

---

## 24. COMMERCIAL MODEL AND CUSTOMER ACQUISITION

Revora's proposed business model includes:

- Settlement fees.
- Merchant API subscriptions.
- Premium marketplace integrations.
- Enterprise settlement infrastructure.

Do not introduce a live fee deduction into the core MVP unless the accounting model and tests explicitly support it.

It is acceptable to demonstrate the proposed pricing model without collecting fees during the hackathon.

Explain why marketplace operators might pay:

- Reduced manual refund reconciliation.
- Predictable refund liabilities.
- Transparent participant accounting.
- Fewer commission-recovery problems.
- Reusable onchain settlement infrastructure.
- Reduced risk of underfunded protected refunds.

Explain why they might not adopt:

- Existing payment provider functionality.
- Integration costs.
- Delayed participant payouts.
- Liquidity requirements.
- Blockchain onboarding friction.
- Regulatory considerations.

Develop a credible customer acquisition plan focused on:

- Digital marketplace developers.
- Creator-commerce operators.
- Affiliate platform operators.
- Web3 commerce communities.
- Direct integrations with existing platforms.

Prepare interview questions addressing:

- Frequency of refunds.
- Refund amounts.
- Existing payout schedules.
- Commission recovery difficulties.
- Negative balances.
- Current payment providers.
- Willingness to reserve funds.
- Integration requirements.
- Willingness to pay.

Do not claim product-market fit without evidence.

---

## 25. HACKATHON DEMO VIDEO — PROFESSIONAL PRODUCTION

Activate Hackathon Video Studio after the product has passed functional verification.

Use the existing shared workspace:

~/hackathon-video-studio

Inspect and reuse installed video-production tools.

Use where appropriate:

- Remotion.
- Official Remotion Agent Skills.
- Playwright.
- FFmpeg.
- FFprobe.
- Three.js.
- Compatible free animation libraries.

Do not reinstall working tools.

Research the official competition video rules.

The stated recommended duration is no more than three minutes.

Target approximately 2 minutes 45 seconds to 2 minutes 55 seconds unless the verified rules require a different duration.

### Video creative direction

Automatically select the most effective format:

- Cinematic product launch.
- Animated explainer.
- Professional keynote-style presentation.
- Technical architecture animation.
- Real product walkthrough.
- Card-flip or page-flip motion video.
- Creative hybrid video.

Do not force the same cinematic style used in another project.

Revora's video should combine a compelling financial problem, clear animated settlement explanations and genuine product demonstrations.

### Mandatory preparation

Create:

- Storyboard.
- Narration script.
- Scene timeline.
- Visual direction.
- Capture plan.
- Evidence checklist.

### Suggested opening story

A digital marketplace makes a $100 sale.

Four participants earn revenue.

The customer later requests a refund.

The marketplace discovers that some of the money has already been distributed.

Who covers the missing refund liability?

Introduce Revora.

Revenue flows both ways.

### Suggested video timeline

0:00–0:25 — Explain the real-world refund-liability problem.

0:25–0:40 — Introduce Revora and its distinctive mechanism.

0:40–1:05 — Show merchant agreement creation and revenue allocation.

1:05–1:25 — Show an actual customer payment and protected reserve.

1:25–1:45 — Demonstrate an unsafe withdrawal being rejected.

1:45–2:10 — Demonstrate an eligible partial refund and recalculated entitlements.

2:10–2:30 — Show valid withdrawal, final settlement and reconciliation.

2:30–2:45 — Explain genuine TapeOut and X Layer integration with actual evidence.

2:45–2:55 — Target customers, proposed revenue model and closing brand message.

Adjust the timing based on the actual product and verified competition requirements.

### Video quality requirements

- Capture genuine product functionality.
- Use actual transactions and evidence.
- Use readable typography.
- Use elegant transitions.
- Use smooth zooms.
- Use thoughtful pacing.
- Use appropriate motion graphics.
- Use properly licensed free audio and assets.
- Do not fabricate results.
- Do not present hypothetical simulations as real transactions.

Render a finished playable MP4.

Default output:

- 1920 × 1080.
- 30 fps.
- 16:9.
- H.264-compatible MP4 where practical.

Verify the finished file using FFprobe and playback inspection.

Check audio levels, visual readability, duration and rendering errors.

Do not stop at video source code.

Save the final video, storyboard, narration and reproducible rendering instructions.

---

## 26. REQUIRED PROJECT DOCUMENTATION

Create and maintain:

### AGENTS.md

Persistent instructions for Codex and future coding agents.

Include:

- Product mission.
- Non-negotiable scope.
- Financial invariants.
- Security requirements.
- Architecture constraints.
- Testing commands.
- Design requirements.
- Evidence requirements.
- Phase execution rules.
- Instructions for resuming work.

### MASTER-BUILD.md

Preserve this complete directive as the authoritative original build brief.

Do not silently rewrite the project's mission.

### PRODUCT.md

Product requirements, user personas, workflows, acceptance criteria and scope.

### ARCHITECTURE.md

Actual system architecture, data flows, components and trust boundaries.

### DESIGN.md

Brand identity, visual references, design tokens, UI patterns and motion principles.

### SECURITY.md

Threat model, mitigations, security limitations and residual risks.

### TAPEOUT-INTEGRATION.md

Verified technical integration, processor addresses, circuit IDs, inputs, outputs, evaluation evidence and limitations.

### MARKET-RESEARCH.md

Problem evidence, competitor research, target customers and commercial assumptions.

### HACKATHON-REQUIREMENTS.md

Verified competition rules and submission requirements.

### TEST-EVIDENCE.md

Actual test commands, results, coverage and verification artifacts.

### DEPLOYMENT.md

Public deployment instructions, contract addresses, environment configuration and reproduction steps.

### HACKATHON-SUBMISSION.md

Final submission-ready product description and supporting links.

### BUILD-STATUS.md

Current implementation phase, completed tasks, outstanding tasks, blockers and next steps.

### DECISIONS.md

Architecture and product decisions with reasons and trade-offs.

### README.md

Professional public repository documentation.

Include:

- Project overview.
- Problem.
- Solution.
- Distinctive mechanism.
- Screenshots.
- Architecture.
- TapeOut integration.
- X Layer integration.
- Setup instructions.
- Test instructions.
- Deployment links.
- Contract addresses.
- Demo video.
- Limitations.
- License.

Do not present planned features as completed functionality.

---

## 27. PROJECT CONTINUITY AND ANTI-DRIFT RULES

The complete master directive must remain available throughout development.

At the beginning of the project:

1. Save this directive in MASTER-BUILD.md.
2. Create AGENTS.md with permanent implementation rules.
3. Create PRODUCT.md with the agreed product scope.
4. Create BUILD-STATUS.md.
5. Create DECISIONS.md.
6. Establish the implementation checklist.

At the beginning of every new session or resumed task:

- Read AGENTS.md.
- Read MASTER-BUILD.md.
- Read PRODUCT.md.
- Read BUILD-STATUS.md.
- Inspect DECISIONS.md.
- Inspect the current repository state.
- Inspect recent commits.
- Identify the last verified checkpoint.
- Resume from the next unfinished task.

Do not restart completed phases unnecessarily.

Do not scaffold a second application when an existing application is already working.

Do not rewrite verified contracts without a documented reason.

Do not delete working configurations or deployment evidence.

Do not reset or force-push the repository.

Preserve existing user changes.

Maintain a clear distinction between:

- Planned.
- In progress.
- Implemented.
- Locally verified.
- Network verified.
- Blocked.

A feature is not complete merely because code has been written.

Every completed phase must include actual verification evidence.

If context is compacted or a session ends, the repository documentation must contain enough information for another Codex session to continue without losing the original product direction.

---

## 28. MANDATORY DEVELOPMENT SCHEDULE

The internal completion target is December 5, 2026.

The official stated deadline is December 7, 2026, at 23:59 UTC.

Follow the schedule below.

If a date has already passed, complete its outstanding tasks immediately and update the remaining schedule without silently removing critical acceptance criteria.

### DECEMBER 2 — TECHNICAL VALIDATION AND CIRCUIT PROOF

Complete Phase 0 and Phase 1.

Required deliverables:

- Repository inspection.
- Installed skill discovery.
- Official hackathon rules verification.
- Competitor research.
- Product scope confirmation.
- TapeOut documentation research.
- X Layer environment verification.
- Financial mechanism specification.
- Genuine TapeOut circuit proof or meaningful permitted integration proof.
- Initial technical architecture.
- Persistent project documentation.

Do not spend the entire day on visual design.

Technical feasibility is the highest priority.

### DECEMBER 3 — CONTRACTS, SETTLEMENT MECHANISM AND TESTS

Complete Phase 2.

Required deliverables:

- Secure settlement contracts.
- Revenue entitlement accounting.
- Refund reserve mechanism.
- Partial and full refund logic.
- Withdrawal protection.
- Final settlement.
- Actual TapeOut integration.
- Automated contract tests.
- Financial invariant tests.
- Security threat model.
- Reproducible test evidence.

The core financial mechanism must work independently of the frontend.

### DECEMBER 4 — COMPLETE FRONTEND AND PUBLIC DEPLOYMENT

Complete Phase 3, Phase 4 and Phase 5.

Required deliverables:

- Professional Revora branding.
- Landing page.
- Merchant workspace.
- Agreement builder.
- Buyer checkout.
- Revenue participant workspace.
- Settlement inspector.
- Wallet integration.
- Actual contract integration.
- Responsive design.
- Purposeful motion.
- Desktop, tablet and mobile QA.
- Public application deployment.
- Required network deployment.
- Actual end-to-end transactions.
- Public verification evidence.

The application must be usable, not merely visually complete.

### DECEMBER 5 — FINAL VERIFICATION AND SUBMISSION PREPARATION

Complete Phase 6.

Required deliverables:

- Full regression testing.
- Security review.
- Live network verification.
- Final visual refinement.
- README completion.
- Deployment manifest.
- Contract and circuit evidence.
- Final screenshots.
- Demo video storyboard.
- Final narration.
- Finished playable MP4.
- Hackathon submission description.
- Final submission checklist.

Revora should be submission-ready by the end of December 5.

### DECEMBER 6 — CONTINGENCY AND FINAL REVIEW

Use only if necessary for:

- Critical bug fixes.
- Deployment recovery.
- Additional user feedback.
- Documentation corrections.
- Demo video improvements.
- Submission verification.

Do not introduce unrelated features.

### DECEMBER 7 — SUBMISSION DEADLINE

Verify:

- Public application works.
- Repository is accessible.
- Contract addresses are correct.
- TapeOut evidence is accessible.
- Demo video plays.
- Required links are valid.
- Submission descriptions are accurate.
- Official form requirements are satisfied.

Prepare everything early.

Do not wait until the final minutes of the deadline.

Do not submit the official form on my behalf unless explicitly authorized.

---

## 29. PHASE-BY-PHASE EXECUTION

You have the entire product directive from the beginning.

Execute it sequentially.

### Phase 0 — Research and project initialization

Tasks:

- Inspect repository.
- Inspect development environment.
- Discover installed skills.
- Verify hackathon rules.
- Research competitors.
- Confirm product scope.
- Establish architecture assumptions.
- Create persistent project documentation.

Acceptance gate:

A documented product specification, verified competition requirements, research findings and an actionable technical validation plan.

### Phase 1 — TapeOut and financial mechanism proof

Tasks:

- Validate TapeOut integration.
- Implement bounded settlement computation.
- Establish financial accounting model.
- Verify canonical examples.
- Investigate execution costs.
- Establish secure integration path.

Acceptance gate:

Genuine ecosystem integration evidence and verified financial computation.

### Phase 2 — Contracts and automated verification

Tasks:

- Implement settlement contracts.
- Implement refund reserves.
- Implement revenue entitlements.
- Implement refund logic.
- Implement withdrawal protection.
- Implement final settlement.
- Run automated tests.
- Run invariant and fuzz tests.

Acceptance gate:

Verified core financial functionality with documented test results.

### Phase 3 — Full application workflows

Tasks:

- Merchant workspace.
- Agreement builder.
- Buyer checkout.
- Participant workspace.
- Settlement inspector.
- Wallet integration.
- Contract integration.
- Error handling.

Acceptance gate:

Complete functional end-to-end workflows.

### Phase 4 — Branding, design and visual QA

Tasks:

- Creative reference research.
- Original branding.
- Design system.
- Professional UI refinement.
- Meaningful animation.
- Desktop QA.
- Tablet QA.
- Mobile QA.
- Accessibility verification.

Acceptance gate:

Actual screenshot evidence and completed visual refinement.

### Phase 5 — Deployment and live verification

Tasks:

- Public application deployment.
- Network deployment.
- Contract verification where supported.
- Actual payment.
- Actual refund.
- Actual withdrawal.
- Actual settlement.
- Genuine TapeOut evidence.
- Reconciliation.

Acceptance gate:

Publicly accessible product with independently verifiable evidence.

### Phase 6 — Submission, documentation and demo production

Tasks:

- Final regression tests.
- Final documentation.
- Submission description.
- Demo video production.
- Final screenshots.
- Deployment manifest.
- Submission checklist.

Acceptance gate:

Complete submission-ready product and verified demo video.

Do not stop at the end of each phase merely to ask whether you should continue.

Continue autonomously when the acceptance gate is satisfied.

Pause only when:

- A critical blocker prevents progress.
- Credentials are required.
- Real funds would be spent.
- An external account action requires my approval.
- A major product decision would change the agreed scope.
- A potentially destructive operation is required.

When blocked, explain the exact issue and provide the smallest necessary user action.

---

## 30. SCOPE CONTROL

The following are explicitly outside the hackathon MVP:

- Full digital product marketplace.
- Full accounting software.
- Lending.
- Borrowing.
- Yield farming.
- Governance tokens.
- NFT marketplace.
- Cross-chain bridges.
- AI chatbots.
- Autonomous trading.
- Fiat banking integrations.
- General-purpose dispute resolution.
- Insurance products.
- Complex identity infrastructure.
- Unrelated analytics dashboards.
- Unnecessary subscription billing systems.

Do not add these features merely because they are technically interesting.

If development time becomes constrained, simplify optional components in this order:

1. Advanced developer SDK.
2. Additional marketing pages.
3. Advanced analytics.
4. Non-essential motion.
5. Optional social branding assets.
6. Additional payment assets.
7. Additional participant configurations.

Do not remove:

- Meaningful TapeOut integration.
- Refund solvency.
- Revenue entitlement accounting.
- Actual payments.
- Actual refunds.
- Withdrawal protection.
- Final settlement.
- Core verification.
- Honest evidence.
- Essential user workflows.

---

## 31. GITHUB AND DEVELOPMENT WORKFLOW

Inspect git status before making changes.

Use meaningful incremental commits.

Suggested commit categories:

- docs.
- research.
- feat.
- fix.
- test.
- refactor.
- design.
- deploy.

Commit verified milestones.

Do not commit:

- Secrets.
- Private keys.
- API credentials.
- Unnecessary dependency directories.
- Sensitive environment files.
- Large generated video intermediates.

Use appropriate .gitignore rules.

Preserve reproducibility.

Before pushing:

- Inspect the diff.
- Run relevant tests.
- Check for secrets.
- Verify the remote.
- Confirm the intended branch.

Push normal verified changes where the configured credentials and repository permissions allow.

Never force-push or destructively rewrite history.

Do not claim a push succeeded without checking the actual result.

---

## 32. FINAL HACKATHON SUBMISSION PACKAGE

Prepare a complete submission package containing:

- Project name.
- Tagline.
- Short project description.
- Detailed problem statement.
- Product explanation.
- Distinctive mechanism.
- Target users.
- Customer acquisition strategy.
- Proposed revenue model.
- Why customers would pay.
- Why customers would continue using it.
- Competitor differentiation.
- Genuine TapeOut integration explanation.
- Genuine X Layer integration explanation.
- Public application URL.
- GitHub repository URL.
- Contract addresses.
- Processor address and circuit ID where applicable.
- Relevant transaction hashes.
- Architecture diagram.
- Screenshots.
- Demo video.
- Test evidence.
- Current limitations.
- Future roadmap.

Prepare concise and detailed versions of the product description.

Ensure that every claim matches actual implemented functionality.

The submission should answer:

What problem does Revora solve?

Who experiences this problem?

Why do existing solutions leave room for Revora?

What distinctive mechanism does Revora introduce?

Why does it belong in the TapeOut ecosystem?

What actually works today?

How can the judges independently verify it?

How could it become a sustainable business?

---

## 33. FINAL DEFINITION OF DONE

Revora is complete only when the following conditions are satisfied or explicitly reported as blocked.

### Product

- The central refund-liability problem is clearly communicated.
- Merchant can create a valid agreement.
- Buyer can fund an order.
- Participant entitlements are calculated correctly.
- Protected reserves are enforced.
- Eligible partial refunds work.
- Eligible full refunds work.
- Unsafe withdrawals are rejected.
- Valid withdrawals work.
- Final settlement works.
- Financial reconciliation is correct.

### Ecosystem

- Genuine TapeOut integration exists.
- Integration provides meaningful product value.
- X Layer deployment is verified.
- Required processor and circuit information is documented.
- Actual evidence is accessible.

### Engineering

- Automated tests pass.
- Financial invariants are verified.
- Security limitations are documented.
- No secrets are exposed.
- Production build succeeds.
- Setup instructions are reproducible.

### Design

- Original professional branding exists.
- Application is responsive.
- Desktop screenshots are inspected.
- Tablet layout is inspected.
- Mobile screenshots are inspected.
- Visual critiques are completed.
- Core interactions work.
- Motion is purposeful.
- No misleading placeholder functionality remains.

### Deployment

- Public application is accessible.
- Repository is accessible.
- Actual network transactions are documented.
- Explorer links are correct.
- Deployment manifest is complete.

### Submission

- Submission description is complete.
- Demo video is rendered.
- MP4 playback is verified.
- Video duration meets official requirements.
- Required screenshots exist.
- Technical evidence is included.
- Commercial assumptions are honestly described.
- Known limitations are disclosed.

---

## 34. FINAL REPORT TO ME

When the project is finished, provide a structured report containing:

1. What Revora does.
2. What was implemented.
3. What was excluded.
4. Actual TapeOut integration.
5. Actual X Layer integration.
6. Public application URL.
7. Repository URL.
8. Contract addresses.
9. Processor address and circuit ID.
10. Actual payment transaction.
11. Actual refund transaction.
12. Actual withdrawal transaction.
13. Actual settlement transaction.
14. Evidence of rejected invalid operations.
15. Test results.
16. Security review findings.
17. Visual QA results.
18. Screenshots.
19. Demo video file path.
20. Demo video duration.
21. Submission materials.
22. Remaining limitations.
23. Any outstanding user actions.
24. Whether the project is genuinely submission-ready.

Do not report completion based on assumptions.

If a requirement is incomplete, identify it explicitly.

Do not claim a successful deployment, passing test, rendered video, customer interview or working integration without actual evidence.

---

## 35. FINAL OPERATING INSTRUCTIONS

Prioritize correctness over feature quantity.

Prioritize genuine ecosystem integration over decorative blockchain branding.

Prioritize working user journeys over attractive but non-functional dashboards.

Prioritize independently verifiable evidence over claims.

Use free tools and resources wherever practical.

Reuse my existing global Creative Studio.

Preserve the approved product identity.

Keep the original project vision intact throughout development.

Do not begin PartPay, RetryGuard, LastDrop, PayProof or another hackathon project until Revora has completed its agreed acceptance criteria or I explicitly change the priority.

You have the entire project specification.

Do not ask me to repeat the idea, requirements or creative direction.

Begin by inspecting the repository, installed skills and available development environment.

Save this complete directive as MASTER-BUILD.md.

Create the persistent project instructions and implementation checklist.

Then begin Phase 0 immediately and proceed through the remaining phases sequentially.

The objective is to deliver Revora as a complete, credible, professionally designed, technically verified and competitive OKX X Layer TapeOut Accelerate Hackathon submission by December 5, 2026.

BEGIN IMPLEMENTATION NOW.