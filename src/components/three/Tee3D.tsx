"use client";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Center, useGLTF } from "@react-three/drei";
import { inkFor } from "@/lib/brand";
import { findMotif, printArea } from "@/lib/motifs";
import { backDesignSvg, designSvg, studioLogo } from "@/lib/designs";
import { TEE_PATH } from "../TShirtArt";

/**
 * T-shirt 3D procédural (aucun modèle fourni) :
 * deux surfaces maillées et bombées (avant / arrière) découpées par la silhouette
 * via la texture (alphaTest) — bords nets, volume du torse, impression identique aux visuels 2D.
 * Si un modèle .glb est fourni (product.model_url), il est chargé à la place.
 */

// Boîte englobante du tracé TEE_PATH (unités SVG)
const BX = -4, BY = 28, BW = 408, BH = 404;
const S = 1 / 100;
const W = BW * S;
const H = BH * S;
const CX = (BX + BW / 2 - 200) * S;
const CY = (230 - (BY + BH / 2)) * S;

function bulge(x: number, y: number) {
  const nx = Math.min(1, Math.abs(x) / 1.2); // torse : x ∈ [-1.18 ; 1.18]
  const ny = Math.min(1, Math.abs((y + 0.1) / 1.95));
  return 0.012 + 0.26 * Math.max(0, 1 - nx * nx) * Math.max(0, 1 - ny ** 4);
}

function loadSvg(inner: string, vb: string, w: number, h: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${inner}</svg>`;
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return new Promise<HTMLImageElement>((res, rej) => {
    img.onload = () => res(img);
    img.onerror = rej;
  });
}

async function paintSide(color: string, design: string, side: "front" | "back", personalized: boolean) {
  const ink = inkFor(color);
  const px = 1024;
  const scale = px / BW;
  const c = document.createElement("canvas");
  c.width = px;
  c.height = Math.round(BH * scale);
  const ctx = c.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.translate(-BX, -BY);
  const tee = new Path2D(TEE_PATH);
  ctx.fillStyle = color;
  ctx.fill(tee);
  ctx.save();
  ctx.clip(tee);
  const motif = side === (personalized ? "back" : "front") && findMotif(design);
  if (motif) {
    const image = new Image();
    image.src = `/motifs/${motif.id}.webp`;
    await image.decode();
    const { x, y, width, height } = printArea;
    const ratio = Math.min(width / image.width, height / image.height);
    const w = image.width * ratio, h = image.height * ratio;
    ctx.drawImage(image, x + (width - w) / 2, y + (height - h) / 2, w, h);
  } else if (personalized) {
    const logo = await loadSvg(studioLogo(ink), "0 0 400 440", 1200, 1320);
    ctx.drawImage(logo, 0, 0, 400, 440);
  } else {
    const inner = side === "front" ? designSvg(design, ink, color) : backDesignSvg(ink);
    const img = await loadSvg(inner, "0 0 200 200", 800, 800);
    if (side === "front") ctx.drawImage(img, 130, 112, 140, 140);
    else ctx.drawImage(img, 100, 60, 200, 200);
  }
  // ombrage doux
  const g = ctx.createLinearGradient(80, 0, 320, 0);
  g.addColorStop(0, "rgba(0,0,0,.18)");
  g.addColorStop(0.25, "rgba(0,0,0,0)");
  g.addColorStop(0.75, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,.18)");
  ctx.fillStyle = g;
  ctx.fillRect(BX, BY, BW, BH);
  ctx.restore();
  // col
  if (side === "front") {
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.fill(new Path2D("M140 28C158 48 242 48 260 28C246 64 154 64 140 28Z"));
  }
  ctx.strokeStyle = "rgba(0,0,0,.25)";
  ctx.lineWidth = 6;
  ctx.stroke(new Path2D("M140 28C158 48 242 48 260 28"));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function useSideTexture(color: string, design: string, side: "front" | "back", personalized: boolean) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let alive = true;
    let made: THREE.CanvasTexture | null = null;
    paintSide(color, design, side, personalized).then((t) => {
      if (!alive) return t.dispose();
      made = t;
      setTex(t);
    });
    return () => {
      alive = false;
      made?.dispose();
    };
  }, [color, design, side, personalized]);
  return tex;
}

function surface(side: 1 | -1) {
  const g = new THREE.PlaneGeometry(W, H, 64, 64);
  if (side === -1) g.rotateY(Math.PI);
  g.translate(CX, CY, 0);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setZ(i, side * bulge(pos.getX(i), pos.getY(i)));
  }
  g.computeVertexNormals();
  return g;
}

export function ProceduralTee({ color, design, personalized = false }: { color: string; design: string; personalized?: boolean }) {
  const front = useMemo(() => surface(1), []);
  const back = useMemo(() => surface(-1), []);
  const frontTex = useSideTexture(color, personalized ? "logo" : design, "front", personalized);
  const backTex = useSideTexture(color, design, "back", personalized);
  useEffect(() => () => { front.dispose(); back.dispose(); }, [front, back]);

  if (!frontTex || !backTex) return null;
  return (
    <group>
      <mesh geometry={front} castShadow>
        <meshStandardMaterial map={frontTex} alphaTest={0.5} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={back} castShadow>
        <meshStandardMaterial map={backTex} alphaTest={0.5} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function GltfTee({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}
