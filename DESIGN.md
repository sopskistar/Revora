# Revora design system

A pair of opposed routes shares a middle segment in the Revora mark. It represents revenue going out and refunds returning. Parallel receipt columns and a ring were also explored. The chosen symbol reads at favicon size and has light- and dark-ground variants. Instrument Serif gives headlines an editorial voice, with Manrope for forms and body. The fonts are self-hosted under the bundled SIL Open Font Licenses.

The name stays Revora. A preliminary search found a creator-commerce business also using the name. Commercial trademark clearance remains open. [Existing Revora business](https://shoprevora.eu/?lang=en)

## Direction and references

The landing page draws from the hierarchy of a transaction receipt. Its signature is the working $100 accounting example, with direct controls for funding, a partial refund and using the full cap. The app keeps the same type and colors and focuses on balances, policy and chain evidence. A processor-first technical guide and a large editorial illustration were explored. The receipt direction makes allocation legible sooner, even for operators unfamiliar with TapeOut. Impeccable's concept-seed command ran in degraded mode without its challenger catalog.

- Framer's free Ledger preview informed pacing and editorial typography. No template assets were copied. [Ledger](https://www.framer.com/marketplace/templates/ledger/)
- shadcn's input groups and tables informed input/action adjacency and access to wide amounts. Revora uses native controls. [Input Group](https://ui.shadcn.com/docs/components/base/input-group) · [Table](https://ui.shadcn.com/docs/components/table)
- beUI's composition chart informed semantic money slices. A straight bar keeps fractions legible on small screens. [beUI charts](https://beui.dev/charts)
- Magic UI's Animated Beam, 60fps and React Bits informed short visual feedback. Revora animates receipt changes using CSS. [Animated Beam](https://magicui.design/docs/components/animated-beam) · [60fps](https://60fps.design/) · [React Bits](https://reactbits.dev/)
- Reviewed the public examples and catalogs at [21st](https://21st.dev/), [Recent](https://recent.design/), [Mobbin](https://mobbin.com/), [Landdding](https://landdding.com/), [Motion](https://motionin.design/), [Footer](https://www.footer.design/) and [Backgrounds Supply](https://backgrounds.supply/) while selecting a restrained work surface and compact navigation.

## Tokens

| Role | Value |
| --- | --- |
| Base surfaces | Warm paper `#F4F1E8`, sheets `#FFFDF6`, receipt `#182F28` |
| Text | Pine `#172D27`, muted `#4B5A50`, dark surface text `#F9F4E6` |
| Financial categories | Available green `#9FC1A7`, protected gold `#F0CE89`, refunded coral `#EF998C`, withdrawn lilac `#C4BEE2` |
| Type | Instrument Serif display, Manrope body, mono identifiers, tabular amounts |
| Rhythm | 6, 10, 14, 16, 22, 28, 36, 48 and 72 px base tokens, fluid gutters and capped content |
| Controls | 44 px minimum button and input heights, native labels, keyboard focus rings, disabled and busy states |
| Responsive tables | Labeled horizontally scrollable region. Headers and exact values accompany the visual slices |
| Motion | Short opacity and transform transitions, with reduced-motion support |

## Visual QA

See TEST-EVIDENCE.md for captured screens and the visual review.

The desktop, tablet and phone captures were inspected for overflows, heading wraps, control depth, data readability and active navigation. Review tightened the desktop headline to two lines, removed the duplicate zero in the legend, added values to each live fund slice and removed the framework's development indicator. The inspector's table remains horizontally scrollable on phones and all financial states have text labels. Screenshots in evidence/screenshots are from the executed Playwright journeys, with the inspector labeled as a local fork.

Hallmark's source sweep and Playwright screenshots cover the static and rendered checks respectively. Hallmark's optional Puppeteer render tier could not run with the installed dependencies. Impeccable's source detector flagged the semantic notice's left stripe, which was replaced with a neutral border. Its font warning cites Instrument Serif even though Instrument Serif is absent from the finding's own font list.

The final Hallmark source sweep reported zero failures. The remaining notices concern density differences between forms and sections, numeric styling on non-numeric labels, and the scanner's inability to follow the transaction receipt check through the wallet hook. The optional automated Impeccable review is awaiting permission for its independent agents.
