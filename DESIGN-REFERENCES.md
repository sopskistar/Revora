# Design references

Research for the December 4 correction began before implementation. The [baseline captures](evidence/design/before/) reproduce the previous public landing at 1440 and 390 pixels.

## OpenRail

Chromium rendered the [landing](https://openrail.incepture.dev/), signed-out [workspace](https://openrail.incepture.dev/app) and [documentation](https://openrail.incepture.dev/docs). The landing uses a cool neutral field, saturated accent, typographic left column, deferred globe, chain strip, product mock and evidence table. The workspace exposes distinct tasks in a sidebar and supplies wallet gating. The documentation puts integration steps and verification in the same index. The landing linked individual NearBlocks receipts and its separate proof route. Some remote token icons were missing in the captured render. Chromium also captured the mobile landing and public proof route on retry. The proof links onchain records to NearBlocks. The hover capture did not finish.

Read-only repository checkout `6b27103` used to confirm Next.js 16 App Router, React 19, Tailwind 4, Inter and JetBrains Mono from Fontsource, Lucide, Motion, Three, Recharts, local CSS tokens, and separate landing, app and documentation components. The Three landing globe uses offscreen and reduced-motion checks. Reveal and count-up utilities likewise check visibility or motion preferences. The [root license](https://github.com/deyoungjohn/openrail/blob/main/LICENSE) is MIT with an OpenRail contributors notice. Revora adopts functional separation and motion restraint as patterns. No reference code, fonts, illustrations, logos or external assets were copied.

## Pokter

Chromium rendered the [landing](https://pokter.xyz/), [proof](https://pokter.xyz/proof), [signed-out workspace](https://pokter.xyz/workspace) , [discovery](https://pokter.xyz/discover) and [developer documentation](https://pokter.xyz/developers). The landing offers a task search with sample queries and recent activity. The proof route uses a separate network summary followed by a filterable transaction table, distinguishes team and outside-wallet funding, and states what escrow evidence can establish. The documentation separates API use, contract details and runtime provenance. Revora adopted a distinct proof route, direct links from indexed agreements to their evidence, and clear provenance for configured networks and fork results. No Pokter marketplace, metrics, or identity were copied.

## Secondary references

- [Framer Ledger](https://www.framer.com/marketplace/templates/ledger/) informed generous editorial space around business copy.
- [Linear](https://linear.app/) informed the relationship between purposeful product interactions and quiet surrounding navigation.
- [shadcn tab reference](https://ui.shadcn.com/docs/components/tabs) informed active context and keyboard conventions. Revora uses native links and selects.
- The connector could not open the five shared images. Chromium opened and displayed all five. ZeroFlow and NextVault emphasize stacked dashboard composition, PayEra uses warm accents to separate signals, Slash uses serif-led hierarchy, and Xenta aligns tabular information around a single dominant visual. The chosen treatment uses Slash’s typographic emphasis and a restrained signal color. It keeps the dark dashboard and layered effects out of Revora’s operational surfaces.

## Art directions considered

1. Light editorial broadsheet. Oversized Instrument Serif over a full-width technical plate, with ruled operational ledgers and a warm oxide signal for the reserve path.
2. Dark settlement instrument. A compact tabular lead with stronger dark navigation and a visual ledger on the first screen. It brought working data too close to the marketing fold before any live vault was available and resembled the rejected category convention.

Selected direction 1. The type and composition carry the landing. The unnumbered diagram shows actual product mechanics without presenting illustrative transactions. Operational views use quiet rules, explicit empty states, native forms and receipt links.

## Evidence pages

Kavren's public gallery source and evidence adapter organize expected and observed results with trust layers, source context and transaction provenance. Revora uses a ruled editorial casebook, disclosure controls, and a separate live settlement route. Existing OpenRail and Pokter research informed source-forward navigation and a readable technical hierarchy. Instrument Serif, the original warm paper palette and the dark technical plate carry the established Revora visual language into both routes.
