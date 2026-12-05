# Revora

Revora is reserve-backed revenue settlement for digital-product marketplaces. Revenue flows both ways. Preserve the original brief in MASTER-BUILD.md and keep work within the agreed scope.

## Resume

Read MASTER-BUILD.md, PRODUCT.md, ARCHITECTURE.md, BUILD-STATUS.md, MASTER-COMPLIANCE.md, DECISIONS.md and this file. Check git status, recent commits and the last verification artifacts. Resume the first unfinished acceptance gate. Preserve working changes and verified evidence.

## Implementation rules

- Execute discovery and the real TapeOut proof before implementing the settlement vault and application. Verify contracts before building workflows. Verify workflows before public release and video production.
- Keep blockchain state authoritative. Support one reviewed, exact-transfer ERC-20 per deployment and up to four participants. No administratively extractable deposits, mutable funded policies, collateral, platform deductions or dispute service in the MVP.
- Preserve payment conservation, refundable caps, reserve coverage, monotonic participant allocation, immutable committed policy and operation replay protection. Use integer arithmetic and test smallest-unit boundaries.
- A buyer request is a request. Only the merchant authorizes and executes a refund under the published window and cap. Define the treatment of unresolved requests explicitly.
- Bind circuit evaluations to current vault state. Independently enforce authorization, numerical limits and solvency onchain. Record upstream proxy and availability assumptions.
- Do not broadcast with personal funds or commit private credentials. Label local, fork, live read-only and broadcast evidence independently. Keep transaction hashes and public links tied to real artifacts.
- Use the installed Creative Studio references and relevant design, branding, motion and QA skills before and during frontend work. Verify actual desktop, tablet and mobile screenshots and respect reduced motion.
- Run `node --test tests/*.test.mjs` for the reference model once present, `forge test` for contracts and project scripts for frontend checks once defined. Update TEST-EVIDENCE.md with actual commands and results.
- Commit verified milestones and push normally if the configured permissions allow it. The official submission requires the user's explicit authorization.

## December 4 continuation

- The owner rejected the previous visual direction and withdrew the illustrative Settlement Lab requirement. Keep financial data tied to actual records and label all fork evidence.
- Consult the Creative Studio master direction at `~/hackathon-creative-studio/MASTER-CREATIVE-DIRECTION.md`. OpenRail and Pokter are craftsmanship references. Preserve original Revora artwork and the distinct product domain.
- The final mainnet demo video is authorized once mainnet deployment, meaningful TapeOut verification, financial acceptance and frontend acceptance have passed. Preserve existing video assets until that gate.
- Mainnet writes require the owner to confirm the dedicated funded signer. Total authorized essential gas remains 0.005 OKB. Prefer an interactive encrypted keystore and no plaintext password file.
- Do not submit the official form.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
