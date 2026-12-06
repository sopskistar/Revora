# Visual QA

## Before and after

- [Prior landing, desktop](evidence/design/before/baseline-desktop.png) and [phone](evidence/design/before/baseline-mobile.png).
- Redesigned landing: [1920](evidence/design/after/landing-desktop-wide.png), [1440](evidence/design/after/landing-desktop.png), [768](evidence/design/after/landing-tablet.png), [390](evidence/design/after/landing-mobile.png), [360](evidence/design/after/landing-mobile-small.png).
- Order states, explicitly labeled local fork: [agreement builder](evidence/design/after/agreement-desktop.png), [funded checkout](evidence/design/after/checkout-funded.png), [refund preview](evidence/design/after/refund-preview.png), [unsafe withdrawal](evidence/design/after/unsafe-withdrawal-desktop.png), [public explorer](evidence/design/after/explorer-desktop.png), [inspector desktop](evidence/design/after/inspector-desktop.png), [tablet](evidence/design/after/inspector-tablet.png), [phone](evidence/design/after/inspector-mobile.png), [settled](evidence/design/after/inspector-final-desktop.png).

The previous hero devoted half its width to an invented example. The new opener uses a full-width, unnumbered technical illustration. Typography and white space establish hierarchy, while the vault-derived ledger and receipt timeline carry actual financial evidence in the application. The new operational screens replace bordered cards with horizontal rules. The older landing fit more explanation within its first panel. The revised diagram communicates the relationship between funds earlier, with the detailed terms on the real order.

## Critique and changes

- Hallmark source scan reported zero failures. The transaction confirmation finding is a static-analysis false positive because the wallet waits for a successful receipt. Form gaps intentionally differ from editorial section spacing. Optional Puppeteer render support was unavailable. Chromium captured the actual implementation.
- Impeccable's detector flagged Instrument Serif under an overused-font rule whose reason lists other faces. The manual review retained the existing distinctive display face, then refined mobile navigation into balanced rows and the receipt and focus states. No independent numeric critique score was assigned.
- Browser review caught a duplicate React key on two live settlement siblings when financial changes animated, and the refinements use separately keyed financial quantities. The screenshot capture moves focus away from the skip link only after independently testing it.
- The geometric SVG uses one prop-free asset with no animation or chart dependency. Live confirmation uses short opacity and transform transitions, with reduced motion enabled in the browser layout test. Numeric amounts and textual status remain legible without the chart's color.
- The desktop ledger uses a horizontal scrolling region at phone width rather than clipping fields. The public log reads use a bounded page size to respect both official RPCs' 100-block range limit. No synthetic performance score was assigned.

## Reference captures

OpenRail landing, mobile, workspace, docs and proof rendered in Chromium. Pokter landing, discovery, public proof, workspace and developer guide rendered in Chromium. All five shared image links rendered in Chromium after the web connector returned errors. Research captures are local under `evidence/design/research/` and are excluded from publication. The [reference notes](DESIGN-REFERENCES.md) link the original sources.

The [public proof capture](evidence/design/after/proof-public-desktop.png) shows a successful real RPC read on chain 196 and the still-unconfigured settlement vault. The public smoke test loaded all seven routes without signing in.

Studio guidance used in this pass: Hallmark for the redesign sweep, Impeccable for craft and detection, UI UX Pro Max for table and touch guidance, Anthropic Frontend Design and Premium UI Design for hierarchy and reference comparison, Brand Identity Studio for the asset variants, Frontend Motion Design for the confirmed-ledger transition, Frontend Visual QA for browser captures, and Design System for the semantic tokens. The independent Impeccable agent critique was not run. The installed source detector was run and the rendered screens were reviewed manually.

## December 5 render acceptance

The live landing was captured in Chromium at 1920, 1440, 768, 390 and 360 pixels. The public smoke test passed all seven routes and found no document overflow with reduced motion enabled. [Public browser evidence](evidence/design/acceptance/public-browser.json)

Hallmark's render tier flagged 127 words in a single scroll viewport and a wrapping proof link on the public landing. The refinement tightened the explanatory copy and shortened the link while preserving the editorial layout and payment diagram. Rechecking the fully loaded local static export returned **0 failures, 4 reflexes and 4 warnings**. Both local font files loaded. The copy warning fell to 92 words and the wrapping finding cleared. Hallmark reads the diagram outside its hero-content measurement, so the screenshot shows the dark diagram occupying the area that the tool reports as whitespace. The compact proof section, editorial spacing and short page remain deliberate.

The revised layout was captured at the same five sizes. [Desktop](evidence/design/acceptance/refined/landing-1440.png) · [Tablet](evidence/design/acceptance/refined/landing-768.png) · [Mobile](evidence/design/acceptance/refined/landing-360.png). These captures are from the verified local export. Vercel published the same revision. Live contract configuration remains pending. Independent Impeccable review awaits consent for its two reviewer agents.

## Mainnet evidence routes · December 5

Vercel production deployment `dpl_AvAQMgtjSjHXKaETdcseNriKp2jq` rendered both new routes using the established Revora typography and warm palette. Chromium returned HTTP 200 for all nine routes. The deployed vault returned bytecode and the settlement reader returned zero published agreements at the captured block. The Break Revora disclosures opened by keyboard. The pages fit desktop, tablet and mobile widths under reduced motion, with zero uncaught browser errors.

- Break Revora · [Desktop](evidence/design/mainnet-evidence/attacks-desktop.png), [tablet](evidence/design/mainnet-evidence/attacks-tablet.png), [mobile](evidence/design/mainnet-evidence/attacks-mobile.png)
- Live Settlements · [Desktop](evidence/design/mainnet-evidence/settlements-desktop.png), [tablet](evidence/design/mainnet-evidence/settlements-tablet.png), [mobile](evidence/design/mainnet-evidence/settlements-mobile.png)
- [Production browser recording metadata](evidence/design/mainnet-evidence/browser.json)

## Canonical mainnet record

Production deployment `dpl_HwPEh9BMqnBVbjYQ9wx3MBLEpDjn` served nine HTTP 200 routes. Chromium opened the actual settled agreement `#1`, verified the final explorer receipt and historical adjusted entitlements, then refreshed the live vault. The disclosure opened by keyboard. Desktop, tablet and mobile captures retained reduced motion and showed no browser errors. A browser-only fixture verified loading, RPC error and empty states, and an unmodified RPC retry restored the genuine canonical record.

[Desktop](evidence/design/canonical-mainnet/settlement-1440.png) · [Tablet](evidence/design/canonical-mainnet/settlement-768.png) · [Mobile](evidence/design/canonical-mainnet/settlement-390.png) · [Production checks](evidence/design/canonical-mainnet/browser.json)

## Five-settlement production acceptance · December 6

Chromium checked all nine public routes at the existing production alias on the five-settlement release. All five real records matched the dual-RPC verification report. The explorer opened all 44 operation links with their exact hashes, blocks and UTC timestamps, and the five inspector pages displayed the verified final settlement receipts. The 1440, 768 and 390 pixel captures preserved reduced-motion settings and showed no document overflow.

The browser-only failure fixture confirmed loading, RPC failure, index refresh, history retry and an empty index. Genuine reads returned the settled record after each retry. The first production run saw an interrupted browser network connection. A rerun passed all checks.

[Browser report](evidence/design/five-mainnet-settlements/browser.json) · [Overview](evidence/design/five-mainnet-settlements/settlements-1440.png) · [Reserve proof desktop](evidence/design/five-mainnet-settlements/reserve-1440.png) · [Tablet](evidence/design/five-mainnet-settlements/reserve-768.png) · [Phone](evidence/design/five-mainnet-settlements/reserve-390.png)

## OpenRail frontend review · December 6

OpenRail was the sole visual reference for this pass. Chromium inspected the landing page and application. Frame extraction at three-second intervals covered both supplied recordings, with an additional half-second contact sheet for the rotating screen sequence. The application uses a left rail, grouped navigation and denser financial surfaces. The landing page uses a split opening, an interactive settlement ledger and a scroll-driven perspective sequence with seven captures of Revora itself.

Agreement #1 is presented in three states from the verified mainnet evidence. The phase controls move the refund and withdrawal indicators and resize the beneficiary entitlement bars. The showcase angles the outgoing and incoming Revora screens around the reading plane. On smaller screens and with reduced motion, navigation stays manual and does not pin the viewport. No user wallet is needed to inspect the showcase.

The frontend design and Premium UI Design guidance informed composition and hierarchy. UI/UX Pro Max was used for reduced motion and interaction research. Frontend Motion Design and Design System guided the transition and theme tokens. Hallmark and Impeccable informed the craft review. Frontend Visual QA was applied through Chromium screenshots at desktop, tablet and phone widths. Creative Studio guidance was applied to the design and review workflow.

The existing production checkpoint is `2a686053cd775b348d5e1a9a1115148b3d241f76`. The redesigned branch is an owner-review preview. All published protocol facts continue to come from the [verified mainnet evidence](evidence/xlayer-mainnet-verification.json). The seven compressed product captures are in [public/showcase](public/showcase/). OpenRail research captures are for private comparison.

The production export passed Chromium verification for nine routes, five genuine settlement and inspector histories, and all 44 linked operation hashes, blocks and timestamps. Browser fixtures exercised loading, empty, RPC error and history retry states, then recovered using genuine reads. All five model tests, all 28 Solidity tests and the verifier for the 14 published defensive cases passed.

The wallet workflow and reduced-motion Playwright checks passed against a private X Layer fork on chain 31337. Chromium rendered all nine public routes at 1440, 768 and 390 pixels without page errors. Review of the first recording identified late-loading screen captures and a serial mainnet index read. The first showcase planes now load ahead of scroll, and the five independent settlement reads run in parallel while retaining their defined ordering.

The showcase uses opacity overlays and transform transitions, with the first screen and typography loaded ahead of interaction. Keyboard and reduced-motion checks passed. In a headless Chromium sample the overlay version reduced the median frame interval from about 167 ms to 83 ms. This environment still dropped frames and does not establish smoothness on physical devices.

## ReturnSplit storytelling review · December 6

The existing landing design now connects the documented refund recovery problem to two verified orders. Agreement #5 shows the protected reserve surviving an early withdrawal. Agreement #1 shows how refunds adjust participant entitlements and reconcile. Current source links and the original help center references are indexed in [Problem validation](docs/PROBLEM-VALIDATION.md).

Chromium checked the new sections at 1440, 768 and 390 pixels, the source link assertions, and the keyboard-operated showcase with reduced motion. The end-to-end browser run passed on a local X Layer fork. The read-only mainnet verifier independently rechecked 50 successful receipts and ten TapeOut authorizations against both official X Layer RPCs. Contract and evidence files were kept at the existing checkpoint.

The showcase now measures geometry on entry and resize and ignores offscreen scroll activity. Fully faded planes stop rendering. An instrumented Chromium run recorded eight showcase rectangle reads before the section and eight during the showcase at `3f8b92f`, versus zero in each sequence after initial measurement in the updated build. Both runs ended on the same product screen. Three paired headless frame samples still contained dropped frames and showed no consistent frame-rate gain. Smoothness on physical devices remains open for review.
