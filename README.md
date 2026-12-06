# Revora

**Revenue flows both ways.**

Revora is reserve-backed revenue settlement for digital-product marketplaces. A merchant commits the revenue split and refund cap before the buyer pays. The vault keeps the protected amount available and pays out participant earnings within that limit.

[Public site](https://revora-six-sand.vercel.app/) · [Protocol proof](https://revora-six-sand.vercel.app/proof/) · [Developer guide](https://revora-six-sand.vercel.app/developers/) · [Deployment](DEPLOYMENT.md) · [Submission package](HACKATHON-SUBMISSION.md)

![Revora landing](evidence/design/after/landing-desktop.png)

## Refund-aware settlement

The merchant commits a split, refund cap and deadline before the buyer pays. The vault keeps the reserve funded and allows participants to withdraw only the available portion. Partial refunds adjust entitlements, and the merchant still approves each request. For numeric verification cases, see the labeled fork evidence below.

## What has been verified

The browser workflow on a pinned X Layer fork created and funded an order, evaluated the unsafe 43-unit withdrawal, paid a 20-unit partial refund, exercised four valid withdrawals, refunded the rest of the cap and finalized. The independent local deployment script reproduced the same reconciliation. The public site serves five independently verified X Layer mainnet settlements using unbacked rUSD. [Test evidence](TEST-EVIDENCE.md)

The unbacked rUSD demo asset has no redemption value. The 2:52 local-fork demo is available as a workspace MP4 at `evidence/video/revora-demo-fork.mp4`. See the [storyboard](video/STORYBOARD.md) and [rendering instructions](video/README.md).

## TapeOut on X Layer

The vault derives two bits from current state and asks Cerebr circuit **#1** whether both hold. The caller must be within their entitlement, and the remaining vault balance must cover the refund reserve. Solidity independently enforces the limits and requires the processor to agree.

- Network: X Layer mainnet (196), pinned proof block 77,482,567.
- Processor: [`0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF`](https://www.okx.com/web3/explorer/xlayer/address/0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF).
- All four outputs were independently reproduced through two official RPC endpoints. The fork vault also evaluated the genuine processor during settlement. [Proof and reproduction](TAPEOUT-INTEGRATION.md)

## Run locally

Install Node.js 22 or newer, Foundry and Chromium via Playwright. The website is a static Next.js app. Financial settlement state comes from the contract.

```sh
npm ci
npm run test:model
forge test
python3 scripts/tapeout-proof.py
npm run typecheck
npm run build
npx playwright install chromium
bash scripts/verify-browser.sh
```

For a manual setup and deployment, see [DEPLOYMENT.md](DEPLOYMENT.md). The [network proof](evidence/xlayer-tapeout-proof.json), [browser evidence](evidence/local-browser-settlement.json) and [fork script evidence](evidence/local-script-settlement.json) state where each operation ran.

## Architecture and limits

[Architecture](ARCHITECTURE.md) · [Security](SECURITY.md) · [Design](DESIGN.md) · [Market research](MARKET-RESEARCH.md) · [Demo rendering](video/README.md)

The initial vault handles one exact-transfer token and up to four participant wallets per order. A fully refundable order keeps all earnings reserved during protection. Timely pending requests hold reserves until resolution. The upstream processor is upgradeable and an outage can interrupt withdrawals. Revora is a tested hackathon MVP with no independent audit.

[MIT License](LICENSE)

## Public verification

- [Live Settlements](https://revora-six-sand.vercel.app/settlements/) · [Verified deployment and all five mainnet settlements](LIVE-SETTLEMENTS.md)
- [Break Revora](https://revora-six-sand.vercel.app/attacks/) · [Defensive evidence and reproduction](ATTACKS.md)
- [Submission acceptance checklist](SUBMISSION.md)
