"use client";
import { Suspense, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type * as THREE from "three";
import { GltfTee, ProceduralTee } from "./Tee3D";

function Spinner({ children, auto }: { children: React.ReactNode; auto: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s, dt) => {
    if (!ref.current) return;
    ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.05;
    if (auto) ref.current.rotation.y += dt * 0.35;
  });
  return <group ref={ref}>{children}</group>;
}

export function Lights() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#C58B2A" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2} position={[0, 4, 4]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1} color="#C58B2A" position={[-5, 1, -2]} scale={[2, 6, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#700820" position={[4, -1, 2]} scale={2} />
      </Environment>
    </>
  );
}

/** Présentation 3D interactive : glisser pour tourner à 360°, molette/pincer pour zoomer. */
export default function TeeViewer({ color, design, modelUrl }: { color: string; design: string; modelUrl?: string | null }) {
  const [interacting, setInteracting] = useState(false);
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0.2, 6.2], fov: 38 }} gl={{ antialias: true, alpha: true }}>
      <Lights />
      <Suspense fallback={null}>
        <Spinner auto={!interacting}>
          <group scale={0.72}>{modelUrl ? <GltfTee url={modelUrl} /> : <ProceduralTee color={color} design={design} />}</group>
        </Spinner>
      </Suspense>
      <ContactShadows position={[0, -1.8, 0]} opacity={0.45} scale={8} blur={2.6} far={3} />
      <OrbitControls
        enablePan={false}
        minDistance={3.6}
        maxDistance={8}
        onStart={() => setInteracting(true)}
        onEnd={() => setTimeout(() => setInteracting(false), 2500)}
      />
    </Canvas>
  );
}
