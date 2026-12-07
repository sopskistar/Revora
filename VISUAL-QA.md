# Visual QA

## Historical screenshots

The historical Revora captures show earlier revisions and isolated fork states. Network labels and original evidence remain available for reproducibility. See the [current release screenshots](docs/screenshots/) for the public frontend.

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

## Responsive frontend verification

The application uses grouped navigation, compact financial forms and a ledger-driven landing page. The showcase presents seven actual Revora screens through perspective transitions. It supports manual navigation with reduced motion.

The production export passed Chromium verification for nine routes, five genuine settlement and inspector histories, and all 44 linked operation hashes, blocks and timestamps. Browser fixtures exercised loading, empty, RPC error and history retry states, then recovered using genuine reads. All five model tests, all 28 Solidity tests and the verifier for the 14 published defensive cases passed.

The wallet workflow and reduced-motion Playwright checks passed against a private X Layer fork on chain 31337. Chromium rendered all nine public routes at 1440, 768 and 390 pixels without page errors. Review of the first recording identified late-loading screen captures and a serial mainnet index read. The first showcase planes now load ahead of scroll, and the five independent settlement reads run in parallel while retaining their defined ordering.

The showcase uses opacity overlays and transform transitions, with the first screen and typography loaded ahead of interaction. Keyboard and reduced-motion checks passed. In a headless Chromium sample the overlay version reduced the median frame interval from about 167 ms to 83 ms. This environment still dropped frames and does not establish smoothness on physical devices.

## ReturnSplit storytelling review · December 6

The existing landing design now connects the documented refund recovery problem to two verified orders. Agreement #5 shows the protected reserve surviving an early withdrawal. Agreement #1 shows how refunds adjust participant entitlements and reconcile. Current source links and the original help center references are indexed in [Problem validation](docs/PROBLEM-VALIDATION.md).

Chromium checked the new sections at 1440, 768 and 390 pixels, the source link assertions, and the keyboard-operated showcase with reduced motion. The end-to-end browser run passed on a local X Layer fork. The read-only mainnet verifier independently rechecked 50 successful receipts and ten TapeOut authorizations against both official X Layer RPCs. Contract and evidence files were kept at the existing checkpoint.

The showcase now measures geometry on entry and resize and ignores offscreen scroll activity. Fully faded planes stop rendering. An instrumented Chromium run recorded eight showcase rectangle reads before the section and eight during the showcase at `3f8b92f`, versus zero in each sequence after initial measurement in the updated build. Both runs ended on the same product screen. Three paired headless frame samples still contained dropped frames and showed no consistent frame-rate gain. Smoothness on physical devices remains open for review.
