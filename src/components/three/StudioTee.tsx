"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { ProceduralTee } from "./Tee3D";

type Props = { color: string; design: string; angle: number };

function Shirt({ color, design, angle }: Props) {
  const aspect = useThree(state => state.size.width / state.size.height);
  return (
    <group scale={0.88 * Math.min(aspect, 1)} rotation={[0, angle * Math.PI / 180, 0]}>
      <ProceduralTee personalized color={color} design={design} />
    </group>
  );
}

export default function StudioTee(props: Props) {
  return (
    <Canvas frameloop="demand" dpr={[1, 2]} gl={{ alpha: true, antialias: true }}
      camera={{ position: [0, 0, 6.2], fov: 38 }}>
      <ambientLight intensity={2.1} />
      <directionalLight position={[-3, 4, 5]} intensity={1.5} />
      <directionalLight position={[3, 1, -3]} intensity={0.8} />
      <Shirt {...props} />
    </Canvas>
  );
}
