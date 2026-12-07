# Revora release

The public release publishes the responsive application, ReturnSplit research, and five independently verifiable X Layer settlements. [Application](https://revora-six-sand.vercel.app/) · [Submission checklist](../SUBMISSION.md)

## Repository review

The release replaces internal build directives and stale status notes with engineering summaries. Older screenshots remain clearly labeled as historical evidence where they support reproduction. Current frontend screenshots are in [this repository](screenshots/). The tracked source and reachable Git history were scanned for common credential formats, secret assignments, wallet keystore data, sensitive filenames, and personal workspace paths. The scan found no probable secrets. An absolute workspace path was removed from the current deployment guide. The earlier deployment guide and settlement notes can still contain historical workspace paths. Git history was preserved.

[Asset provenance](ASSET-PROVENANCE.md) · [Problem validation](PROBLEM-VALIDATION.md)

## Rollback checkpoint

The previous public source revision is `2a686053cd775b348d5e1a9a1115148b3d241f76`. The corresponding Vercel production deployment is `dpl_Gk1JsNyrggtSnaP5EzuwEU6WTGsh`. Restore the prior deployment in the existing Vercel project if a production regression warrants a rollback. Any source rollback should preserve Git history.

## Verification and media

Use the [test commands](../README.md#run-locally), [browser checklist](../VISUAL-QA.md) and [read-only mainnet evidence](../LIVE-SETTLEMENTS.md). The demo player is enabled at build time only when approved public video and poster URLs are configured. [Media publication](../video/README.md#publish-approved-mainnet-media)

## December 7 production checkpoint

The redesigned application shipped from `main` at `22c6effe0fa1143db25b6fb98f542178e73e369a`. The existing public alias pointed to Vercel production deployment `dpl_AW9Jac3sNyNinErfdpFUt2u9Ztcs`, whose Git source metadata matched that commit. The rollback tag `release/pre-frontend-2026-12-06` was verified on GitHub and resolves to the previous public source revision above. [Production deployment](https://vercel.com/sopskistars-projects/revora/AW9Jac3sNyNinErfdpFUt2u9Ztcs) · [GitHub security replay](https://github.com/sopskistar/Revora/actions/runs/47730290412)

A fresh unauthenticated browser passed all nine routes, all five settlement and inspector records, 44 operation links and timestamps, and viewport checks at 1440, 768 and 390 pixels. The landing copy, research destinations, product carousel and README screenshots matched production. The temporary review branch was deleted locally and on GitHub after verification. Controlled browser fault injection verified loading, RPC failure, independent history retry, index refresh and empty results. Actual wallet writes were covered in the existing two passing isolated-fork Playwright scenarios. [Public verification report](../evidence/design/five-mainnet-settlements/browser-release-2026-12-07.json) · [Test evidence](../TEST-EVIDENCE.md)

The owner-approved narration is in [MAINNET-NARRATION.md](../video/MAINNET-NARRATION.md). The [storyboard](../video/MAINNET-STORYBOARD.md) and [submission draft](../HACKATHON-SUBMISSION.md) are ready for the next approval gates. Full video production follows inspection of the public site and the owner's render authorization. Watch Demo stays hidden until an approved video and poster are configured. Publishing the video and sending the official form require separate authorization. The [official event page](https://web3.okx.com/xlayer/build-x-series) lists December 7, 2026 at 23:59 UTC (December 8 at 00:59 WAT). The [official form](https://forms.gle/EoDNbxQ65dev1wFd9) returned HTTP 401 without sign-in.
