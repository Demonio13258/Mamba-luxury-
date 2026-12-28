import React from "react";
import {Composition, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
const Demo: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  return <ThreeCanvas width={width} height={height} style={{background: "#203050"}} camera={{position: [0, 0, 4]}}>
    <ambientLight intensity={0.6}/><directionalLight position={[2, 3, 4]} intensity={2}/>
    <mesh rotation={[0.5, f / 15, 0]}><boxGeometry args={[1.5, 1.5, 1.5]}/><meshStandardMaterial color="#e8a33d"/></mesh>
  </ThreeCanvas>;
};
export const Root: React.FC = () => <Composition id="Demo" component={Demo} width={1080} height={1920} fps={30} durationInFrames={30}/>;
