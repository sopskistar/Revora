# Revora release

The public release publishes the responsive application, ReturnSplit research, and five independently verifiable X Layer settlements. [Application](https://revora-six-sand.vercel.app/) · [Submission checklist](../SUBMISSION.md)

## Repository review

The release replaces internal build directives and stale status notes with engineering summaries. Older screenshots remain clearly labeled as historical evidence where they support reproduction. Current frontend screenshots are in [this repository](screenshots/). The tracked source and reachable Git history were scanned for common credential formats, secret assignments, wallet keystore data, sensitive filenames, and personal workspace paths. The scan found no probable secrets. An absolute workspace path was removed from the current deployment guide. The earlier deployment guide and settlement notes can still contain historical workspace paths. Git history was preserved.

[Asset provenance](ASSET-PROVENANCE.md) · [Problem validation](PROBLEM-VALIDATION.md)

## Rollback checkpoint

The previous public source revision is `2a686053cd775b348d5e1a9a1115148b3d241f76`. The corresponding Vercel production deployment is `dpl_Gk1JsNyrggtSnaP5EzuwEU6WTGsh`. Restore the prior deployment in the existing Vercel project if a production regression warrants a rollback. Any source rollback should preserve Git history.

## Verification and media

Use the [test commands](../README.md#run-locally), [browser checklist](../VISUAL-QA.md) and [read-only mainnet evidence](../LIVE-SETTLEMENTS.md). The demo player is enabled at build time only when approved public video and poster URLs are configured. [Media publication](../video/README.md#publish-approved-mainnet-media)
