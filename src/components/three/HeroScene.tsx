"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { ProceduralTee } from "./Tee3D";
import { Lights } from "./TeeViewer";

/** Trame de points 3D (motif « origine ») qui ondule et suit la souris. */
function DotField() {
  const ref = useRef<THREE.Points>(null);
  const { geometry, base } = useMemo(() => {
    const n = 64;
    const arr = new Float32Array(n * n * 3);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const k = (i * n + j) * 3;
        arr[k] = (i - n / 2) * 0.32;
        arr[k + 1] = (j - n / 2) * 0.32;
        arr[k + 2] = -4;
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return { geometry: g, base: arr.slice() };
  }, []);
  useFrame(({ clock, pointer }) => {
    const t = clock.elapsedTime;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const d = Math.hypot(x - pointer.x * 6, y - pointer.y * 4);
      pos.setZ(i, -4 + Math.sin(d * 0.9 - t * 1.4) * 0.18 + Math.max(0, 1.2 - d * 0.35));
    }
    pos.needsUpdate = true;
    if (ref.current) ref.current.rotation.z = Math.sin(t * 0.05) * 0.05;
  });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={0.045} color="#F4F0E8" transparent opacity={0.35} sizeAttenuation />
    </points>
  );
}

function Rig({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ pointer, clock }, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, pointer.x * 0.6 + Math.sin(clock.elapsedTime * 0.35) * 0.9, 2, dt);
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, -pointer.y * 0.15, 2, dt);
  });
  return <group ref={ref}>{children}</group>;
}

export default function HeroScene({ color, design }: { color: string; design: string }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 7], fov: 40 }} gl={{ antialias: true, alpha: true }}>
      <Lights />
      <DotField />
      <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.6}>
        <Rig>
          <group scale={0.68} position={[0, -0.15, 0]}>
            <ProceduralTee color={color} design={design} />
          </group>
        </Rig>
      </Float>
    </Canvas>
  );
}
