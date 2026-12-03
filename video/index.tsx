import React from "react";
import {
  AbsoluteFill, Composition, Img, Sequence, Still, interpolate, registerRoot,
  staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import scenes from "./scenes.json";

const palette = {
  dark: "#172d27", light: "#f4f1e8", accent: "#f0ce89", available: "#9fc1a7",
  muted: "#c6d2c1", ink: "#172d27", mutedInk: "#4b5a50", edge: "#496053",
};
type SceneData = (typeof scenes)[number];
type Props = { mode: "fork" | "mainnet"; sceneIndex: number };

function Progress({ seconds }: { seconds: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <div style={{ height: 3, background: palette.edge }}>
    <div style={{ width: "100%", height: "100%", background: palette.accent, transformOrigin: "left",
      scale: `${interpolate(frame, [0, seconds * fps], [0, 1], { extrapolateRight: "clamp" })} 1` }} />
  </div>;
}

function ProofGraphic({ index, mode }: { index: number; mode: Props["mode"] }) {
  if (index === 0 || index === 1) {
    const roles = [["Merchant", "70", "42"], ["Affiliate", "15", "9"], ["Creator", "10", "6"], ["Marketplace", "5", "3"]];
    return <div style={{ background: palette.light, color: palette.ink, padding: 44, width: 760, borderRadius: 17 }}>
      <strong style={{ fontFamily: "Instrument", fontSize: 108, fontWeight: 400 }}>$100</strong>
      <div style={{ display: "flex", height: 18, marginBottom: 30 }}>
        <div style={{ flex: index === 0 ? 100 : 60, background: palette.available }} />
        {index === 1 && <div style={{ flex: 40, background: palette.accent }} />}
      </div>
      {roles.map(([role, original, available]) => <div key={role} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #b6c0ac", paddingBlock: 12, fontSize: 28 }}>
        <span>{role}</span><strong>${index === 0 ? original : available}</strong>
      </div>)}
      <p style={{ margin: "25px 0 0", color: palette.mutedInk, fontSize: 22 }}>{index === 0 ? "Original entitlements" : "$60 available / $40 protected reserve"}</p>
    </div>;
  }
  if (index === 6) {
    return <div style={{ fontSize: 36, width: 750, border: "1px solid #496053", borderRadius: 14, padding: 48 }}>
      <div style={{ color: palette.accent, fontSize: 31, marginBottom: 30 }}>X Layer mainnet · Circuit 1</div>
      {["00 → 00", "01 → 00", "02 → 00", "03 → 01"].map((item) => <div key={item} style={{ borderTop: "1px solid #496053", paddingBlock: 13, fontFamily: "monospace" }}>{item}</div>)}
      <div style={{ color: palette.muted, fontSize: 22, marginTop: 24 }}>Pinned X Layer block 77,482,567</div>
    </div>;
  }
  return <div style={{ fontSize: 31, maxWidth: 760 }}>
    <Img width={120} height={120} src={staticFile("mark-light.svg")} />
    <p style={{ color: palette.accent, fontSize: 50, fontFamily: "Instrument" }}>Revora</p>
    <div style={{ color: palette.muted, overflowWrap: "anywhere" }}>github.com/sopskistar/Revora</div>
    <p style={{ color: palette.muted, fontSize: 23 }}>{mode === "fork" ? "Settlement recorded on a local X Layer fork." : "Settlement recorded on X Layer mainnet, using unbacked rUSD."}</p>
  </div>;
}

function Scene({ scene, index, mode }: { scene: SceneData; index: number; mode: Props["mode"] }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const still = frame === 0;
  const caption = frame < scene.seconds * fps / 2 ? scene.caption[0] : scene.caption[1];
  const [start, end] = scene.camera ?? [0, 0];
  const offset = interpolate(frame / (scene.seconds * fps), [0, .26, .59, 1],
    [-start, -start, -end, -end], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: palette.dark, color: palette.light, fontFamily: "Manrope, Arial, sans-serif", padding: "60px 95px 55px" }}>
    <style>{`@font-face { font-family: Instrument; src: url(${staticFile("instrument-serif.ttf")}); } @font-face { font-family: Manrope; src: url(${staticFile("manrope.woff2")}); }`}</style>
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 30 }}>
      <Img width={49} height={49} src={staticFile("mark-light.svg")} /><strong style={{ fontSize: 31 }}>Revora</strong>
      <span style={{ color: palette.muted, marginLeft: "auto", fontSize: 23 }}>{scene.capture ? (mode === "fork" ? "Recorded on a local X Layer fork" : "Recorded on X Layer mainnet") : index < 2 ? "Illustrative example" : "Technical demonstration"}</span>
    </div>
    <div style={{ flex: 1, display: "grid", gridTemplateColumns: "670px 1fr", alignItems: "center", gap: 56, minHeight: 0 }}>
      <div>
        <h1 style={{ fontFamily: "Instrument, Georgia, serif", fontSize: 108, fontWeight: 400, margin: "0 0 28px", lineHeight: .91 }}>{scene.heading}</h1>
        <p style={{ fontSize: 32, lineHeight: 1.38, margin: 0, color: palette.muted }}>{scene.subheading}</p>
      </div>
      {scene.capture ? <div style={{ height: 620, borderRadius: 14, overflow: "hidden", border: "1px solid #496053", background: palette.light }}>
        <Img src={staticFile(scene.capture)} style={{ width: "100%", transformOrigin: "center top",
          scale: interpolate(frame, [0, scene.seconds * fps], [1.01, 1.04]), translate: `0 ${offset}px`, display: "block" }} />
      </div> : <ProofGraphic index={index} mode={mode} />}
    </div>
    <div style={{ marginTop: 35 }}>
      <p style={{ minHeight: 82, lineHeight: 1.36, margin: "0 0 17px", color: palette.light, fontSize: 30 }}>{caption}</p>
      {still ? <div style={{ height: 3, background: palette.edge }} /> : <Progress seconds={scene.seconds} />}
    </div>
  </AbsoluteFill>;
}

function Feature({ mode }: Props) {
  const { fps } = useVideoConfig();
  let position = 0;
  return <AbsoluteFill>{scenes.map((scene, index) => {
    const start = position;
    const frames = scene.seconds * fps;
    position += frames;
    return <Sequence key={scene.heading} from={start} durationInFrames={frames} name={scene.heading}>
      <Scene scene={scene} index={index} mode={mode} />
    </Sequence>;
  })}</AbsoluteFill>;
}

const seconds = scenes.reduce((total, scene) => total + scene.seconds, 0);
function Root() {
  return <>
    <Composition id="Revora" component={Feature} width={1920} height={1080} fps={30}
      durationInFrames={seconds * 30} defaultProps={{ mode: "fork", sceneIndex: 0 }} />
    {scenes.map((scene, index) => <Still key={scene.heading} id={`RevoraScene${index + 1}`}
      component={SceneStill} width={1920} height={1080} defaultProps={{ mode: "fork", sceneIndex: index }} />)}
  </>;
}

function SceneStill({ mode, sceneIndex }: Props) {
  return <Scene scene={scenes[sceneIndex]} index={sceneIndex} mode={mode} />;
}
registerRoot(Root);
