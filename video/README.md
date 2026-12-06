# Revora walkthroughs

The owner-review package includes the [mainnet storyboard and sources](MAINNET-STORYBOARD.md) and the [single-narrator script](MAINNET-NARRATION.md). The existing renderer and scene assets below reproduce the earlier walkthrough.

## Existing fork render

Use the existing Hackathon Video Studio dependencies at `~/hackathon-video-studio`, or install the pinned video dependencies in this folder and set `REVORA_VIDEO_STUDIO` to this folder. Playwright creates the genuine capture screens in evidence/screenshots. The FFmpeg build needs its flite filter for local synthetic narration.

```sh
bash video/render.sh
```

The output is `evidence/video/revora-demo-fork.mp4`. The version labels the captured financial operation as a local fork and the independent circuit truth table as a public mainnet read. When verified mainnet captures are available, set `REVORA_VIDEO_MODE=mainnet REVORA_VIDEO_CAPTURES=<directory>`. Use that mode only for captures backed by actual public receipts.

Scene durations, headings, captions and narration are in scenes.json. See STORYBOARD.md for the sequence and proof checklist. Source visuals, typography and motion are original to Revora. No stock clips or music are included. The narration uses a local Flite voice. The renderer writes an FFprobe artifact for duration and codec checks.
