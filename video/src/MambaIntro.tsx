import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const MambaIntro = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const tagline = interpolate(frame, [25, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090909",
        color: "#f5f5f5",
        fontFamily: "Arial, Helvetica, sans-serif",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <div style={{ opacity: enter, transform: `translateY(${(1 - enter) * 60}px)` }}>
        <div style={{ fontSize: 170, fontWeight: 900, letterSpacing: "0.08em", marginRight: "-0.08em" }}>
          MAMBA
        </div>
        <div style={{ fontSize: 48, letterSpacing: "0.45em", marginRight: "-0.45em", color: "#c7c7c7" }}>
          LUXURY ®
        </div>
      </div>
      <div style={{ opacity: tagline, marginTop: 90, fontSize: 44, letterSpacing: "0.12em" }}>
        BORN TO STAND OUT.
      </div>
    </AbsoluteFill>
  );
};
