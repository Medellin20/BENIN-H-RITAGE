"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { shirtMotif } from "@/lib/motifs";
import { ShoppingBag, Check, Rotate3d } from "lucide-react";
import { TShirtArt } from "@/components/TShirtArt";
import { SIZES, type Size } from "@/lib/brand";
import { backMotifs, customName, DESIGN_PRICE, palette } from "@/lib/custom";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/store";

const StudioTee = dynamic(() => import("@/components/three/StudioTee"), {
  ssr: false,
  loading: () => <p className="grid h-full place-items-center text-sm">Chargement de la vue 360°…</p>,
});

export default function Design() {
  const preview = useRef<HTMLDivElement>(null);
  const [index, select] = useState(0);
  const [color, hex] = palette[index];
  const [size, choose] = useState<Size>("M");
  const [selection, setSelection] = useState("tata-somba-blanc");
  const [angle, setAngle] = useState(0);
  const [mode, setMode] = useState<"idle" | "3d" | "flat">("idle");
  const drag = useRef<{ x: number; angle: number } | null>(null);
  const side = angle > 90 && angle < 270 ? "back" : "front";
  const setSide = (view: "front" | "back") => setAngle(view === "front" ? 0 : 180);

  function rotate(next: number) {
    if (mode === "idle") {
      const supported = document.createElement("canvas").getContext("webgl2");
      if (!supported) {
        setMode("flat");
        return;
      }
      supported.getExtension("WEBGL_lose_context")?.loseContext();
      setMode("3d");
    }
    setAngle(Math.round(next));
  }
  const motif = shirtMotif(selection, hex);
  const add = useCart(s => s.add);
  const price = formatPrice(DESIGN_PRICE);

  function order() {
    add({
      variantId: "design-" + crypto.randomUUID(), productId: "design", slug: "design",
      design: motif.id, colorName: color, colorHex: hex, size, price: DESIGN_PRICE,
      name: customName(motif.id), maxStock: 20, custom: { color, size },
    });
  }

  return <section className="mx-auto grid max-w-6xl items-start gap-7 px-5 pt-24 pb-16 lg:grid-cols-[1.2fr_1fr] lg:gap-14 lg:pt-32">
    <div ref={preview} className="relative scroll-mt-20 overflow-hidden rounded-3xl bg-ink-2 p-3 sm:p-5 lg:sticky lg:top-24 [@media(max-height:580px)]:static">
      <div className="dot-grid absolute inset-0 text-black/5" />
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-full bg-white p-1 text-xs font-medium">
          {(["front", "back"] as const).map(view =>
            <button key={view} aria-pressed={view === "front" ? angle % 360 === 0 : angle === 180} onClick={() => setSide(view)}
              className="cursor-pointer rounded-full px-4 py-3 aria-pressed:bg-black aria-pressed:text-white">
              {view === "front" ? "Face" : "Dos"}
            </button>)}
        </div>
        <span className="eyebrow">{size} / {color}</span>
      </div>
      <div className="relative h-[34svh] min-h-52 touch-pan-y select-none py-2 drop-shadow-xl lg:h-[clamp(210px,calc(100svh-380px),540px)]"
        style={{ cursor: mode === "flat" ? "default" : "grab" }}
        onPointerDown={event => {
          if (mode === "flat" || !event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, angle };
        }}
        onPointerMove={event => {
          if (mode === "flat" || !drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const delta = (event.clientX - drag.current.x) * 360 / event.currentTarget.clientWidth;
          if (mode === "idle" && Math.abs(delta) < 3) return;
          rotate(((drag.current.angle + delta) % 360 + 360) % 360);
        }}
        onLostPointerCapture={() => { drag.current = null; }}>
        <div className="pointer-events-none h-full">
          {mode === "3d" ? <StudioTee angle={angle} design={motif.id} color={hex} /> :
            <TShirtArt personalized id="studio" view={side} design={motif.id} color={hex} />}
        </div>
      </div>
      {mode === "flat" ? <p className="text-xs">3D indisponible sur ce navigateur. Utilisez Face et Dos.</p> :
        <label className="relative block text-xs">
          <span className="flex items-center gap-2">
            <Rotate3d size={18} aria-hidden /> Glissez pour tourner à 360°
            <span className="ml-auto font-mono">{angle}°</span>
          </span>
          <input type="range" min={0} max={360} value={angle} aria-label="Rotation du t-shirt"
            aria-valuetext={angle + " degrés"} onChange={event => rotate(event.currentTarget.valueAsNumber)}
            className="block h-10 w-full cursor-pointer accent-bordeaux" />
        </label>}
      <div className="relative flex items-center justify-between gap-4 text-xs">
        <span aria-live="polite">{side === "front" ? "Face · Logo Bénin" : "Dos · " + motif.label}</span>
        <button className="cursor-pointer rounded-xl border border-line bg-white p-1"
          aria-label={side === "front" ? "Voir le dos" : "Voir la face"}
          onClick={() => setSide(side === "front" ? "back" : "front")}>
          <div className="h-16 w-16">
            <TShirtArt personalized id="mini" view={side === "front" ? "back" : "front"} design={motif.id} color={hex} />
          </div>
        </button>
      </div>
    </div>
    <div className="min-w-0 space-y-6 text-sm">
      <div><p className="eyebrow text-bordeaux">Bénin Héritage / Design</p>
        <h1 className="display my-3 text-4xl md:text-5xl">Mon atelier</h1>
        <p>Le logo Bénin reste en haut à droite, au-dessus de la poitrine. Choisissez la couleur, le motif au dos et votre taille.</p></div>
      <fieldset><legend className="mb-3 font-medium">01　Couleur · {color}</legend>
        <div className="flex flex-wrap gap-2">{palette.map(([name,bg],i)=>
          <button key={name} aria-label={name} title={name} aria-pressed={i===index} onClick={()=>select(i)}
            className="grid size-10 cursor-pointer place-items-center rounded-full border-3 border-white aria-pressed:outline" style={{background:bg}}>
            {i===index && <Check className="text-white drop-shadow" size={18}/>}
          </button>)}</div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 font-medium">02　Motif au dos · {motif.label.replace(/ · (noir|blanc)$/, "")}</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {backMotifs(hex).map(m => {
            const label = m.label.replace(/ · (noir|blanc)$/, "");
            return <button key={m.id} aria-pressed={motif.id === m.id}
              onClick={() => { setSelection(m.id); setSide("back"); }}
              className="flex cursor-pointer flex-col items-center rounded-xl border border-line p-1 text-xs hover:border-black aria-pressed:border-black aria-pressed:ring-1">
              <span className="relative mb-1 block h-20 w-full rounded-lg" style={{ background: hex }}>
                <Image src={`/motifs/${m.id}-mini.webp`} alt="" fill unoptimized className="object-contain p-1" />
                {motif.id === m.id && <Check size={18} className="absolute top-1 right-1 rounded-full bg-white p-0.5" />}
              </span>
              {label}
            </button>;
          })}
        </div>
        <button className="mt-3 w-full rounded-lg border border-line py-3 lg:hidden"
          onClick={() => {
            setSide("back");
            preview.current?.scrollIntoView({ block: "start" });
          }}>
          Voir le motif sur le dos ↑
        </button>
      </fieldset>
      <fieldset><legend className="mb-3 font-medium">03　Taille</legend>
        <div className="grid grid-cols-6 gap-1">{SIZES.map(s=><button key={s} aria-pressed={size===s} onClick={()=>choose(s)} className="h-11 cursor-pointer rounded-lg border border-line aria-pressed:bg-black aria-pressed:text-white">{s}</button>)}</div>
      </fieldset>
      <div className="flex items-center justify-between border-t border-line pt-4">Impression incluse<strong className="text-xl">{price}</strong></div>
      <button onClick={order} className="btn btn-dark w-full rounded-xl"><ShoppingBag size={18}/>Ajouter au panier</button>
    </div>
  </section>;
}
