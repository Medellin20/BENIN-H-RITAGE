"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Minus, Plus, Rotate3d, Ruler, ShieldCheck, Truck } from "lucide-react";
import type { Product } from "@/lib/types";
import { SIZES } from "@/lib/brand";
import { useCart } from "@/lib/store";
import { TShirtArt } from "../TShirtArt";
import { FavoriteButton } from "../FavoriteButton";
import { Price } from "../Price";
import { uniqueColors } from "../ProductCard";
import { DESIGNS, type DesignKey } from "@/lib/designs";
import clsx from "clsx";

const TeeViewer = dynamic(() => import("../three/TeeViewer"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center"><span className="h-3 w-3 animate-ping rounded-full bg-ivoire" /></div>,
});

function ProductScene({ product, color }: { product: Product; color: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const idleTimer = useRef<number | undefined>(undefined);
  const manuallyPaused = useRef(false);

  useEffect(() => {
    const media = video.current;
    function stop() {
      window.clearTimeout(idleTimer.current);
      media?.pause();
    }
    function onVisibilityChange() {
      if (document.hidden) stop();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", stop);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", stop);
    };
  }, []);

  function interact() {
    const media = video.current;
    if (!media || manuallyPaused.current || document.hidden) return;
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => media.pause(), 2500);
    if (media.paused) {
      media.play().catch((error) => {
        if (error.name === "NotSupportedError") setFailed(true);
      });
    }
  }

  return (
    <>
      <video
        ref={video}
        src="/note_vocale_fond_web.mp4"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      <div
        className="absolute inset-0"
        onPointerDownCapture={interact}
        onPointerMoveCapture={(event) => {
          if (event.buttons) interact();
        }}
        onPointerUpCapture={interact}
        onWheelCapture={interact}
      >
        <TeeViewer color={color} design={product.design} modelUrl={product.model_url} />
      </div>
      {!failed && (
        <button
          type="button"
          className="absolute bottom-4 left-4 rounded-full bg-noir/70 px-4 py-3 text-xs text-ivoire"
          onClick={() => {
            manuallyPaused.current = playing;
            if (playing) video.current?.pause();
            else interact();
          }}
        >
          {playing ? "Pause" : "Écouter la note vocale"}
        </button>
      )}
    </>
  );
}

type View = "3d" | "front" | "back" | "detail" | `img-${number}`;

export function ProductView({ product }: { product: Product }) {
  const colors = uniqueColors(product);
  const [color, setColor] = useState(colors[0]);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [view, setView] = useState<View>("3d");
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const add = useCart((s) => s.add);

  const variantsForColor = useMemo(() => product.variants.filter((v) => v.color_name === color.name), [product, color]);
  const variant = variantsForColor.find((v) => v.size === size);
  const stock = variant?.stock ?? 0;

  function onAdd() {
    if (!size || !variant) return setError("Choisissez une taille.");
    if (stock <= 0) return setError("Cette taille est épuisée.");
    setError(null);
    add(
      {
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        design: product.design,
        colorName: color.name,
        colorHex: color.hex,
        size: variant.size,
        price: product.price,
        maxStock: variant.stock,
      },
      qty,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  const thumbs: { key: View; label: string }[] = [
    { key: "3d", label: "360°" },
    { key: "front", label: "Face" },
    { key: "back", label: "Dos" },
    { key: "detail", label: "Détail" },
    ...product.images.map((_, i) => ({ key: `img-${i}` as View, label: `Photo ${i + 1}` })),
  ];

  return (
    <div className="mx-auto grid max-w-[1600px] gap-10 px-5 md:grid-cols-12 md:px-10">
      {/* Galerie */}
      <div className="md:col-span-7">
        <div className="relative aspect-square overflow-hidden bg-ink-2 md:aspect-[5/5.2]">
          <div className="dot-grid absolute inset-0 text-ivoire/[0.05]" />
          <AnimatePresence mode="wait">
            <motion.div
              key={view + (view === "3d" ? "" : color.hex)}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              {view === "3d" ? (
                <ProductScene key={product.id} product={product} color={color.hex} />
              ) : view.startsWith("img-") ? (
                <Image src={product.images[Number(view.slice(4))]} alt={product.name} fill className="object-cover" sizes="60vw" priority />
              ) : (
                <div className="absolute inset-[8%]">
                  <TShirtArt color={color.hex} design={product.design} view={view as "front" | "back" | "detail"} id="pdp" className="drop-shadow-[0_40px_60px_rgba(0,0,0,.55)]" />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          {view === "3d" && (
            <span className="eyebrow pointer-events-none absolute left-4 top-4 flex items-center gap-2 text-ivoire/60">
              <Rotate3d size={14} /> Glisser pour tourner à 360°
            </span>
          )}
          <FavoriteButton productId={product.id} className="absolute right-4 top-4 h-11 w-11 bg-noir/50 backdrop-blur" />
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {thumbs.map((t) => (
            <button
              key={t.key}
              onClick={() => setView(t.key)}
              className={clsx("relative h-20 w-20 shrink-0 overflow-hidden border bg-ink-2 transition-colors", view === t.key ? "border-ivoire" : "border-transparent hover:border-ivoire/40")}
            >
              {t.key === "3d" ? (
                <span className="display grid h-full place-items-center text-sm">360°</span>
              ) : t.key.startsWith("img-") ? (
                <Image src={product.images[Number(t.key.slice(4))]} alt="" fill className="object-cover" sizes="80px" />
              ) : (
                <div className="absolute inset-1.5">
                  <TShirtArt color={color.hex} design={product.design} view={t.key as "front"} id={`th-${t.key}`} />
                </div>
              )}
              <span className="sr-only">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Infos */}
      <div className="md:col-span-5 md:pl-6">
        <div className="md:sticky md:top-28">
          <p className="eyebrow text-ocre">{product.collection?.name} · REF. {product.slug.toUpperCase().slice(0, 10)}</p>
          <h1 className="display mt-3 text-5xl md:text-7xl">{product.name}</h1>
          <p className="mt-3 text-sm text-ivoire/60">{product.subtitle}</p>
          <Price amount={product.price} compareAt={product.compare_at_price} className="mt-6 block text-2xl" />

          <div className="mt-10">
            <p className="eyebrow mb-3 text-ivoire/50">
              Couleur — <span className="text-ivoire">{color.name}</span>
            </p>
            <div className="flex gap-3">
              {colors.map((c) => (
                <button
                  key={c.hex}
                  aria-label={c.name}
                  onClick={() => {
                    setColor(c);
                    setSize(null);
                  }}
                  className="h-10 w-10 rounded-full border border-ivoire/30 transition-transform hover:scale-110"
                  style={{ background: c.hex, outline: c.hex === color.hex ? "1px solid #F4F0E8" : "none", outlineOffset: 4 }}
                />
              ))}
            </div>
          </div>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <p className="eyebrow text-ivoire/50">Taille</p>
              <a href="/aide#tailles" className="flex items-center gap-1 text-xs text-ivoire/60 underline-offset-4 hover:underline">
                <Ruler size={13} /> Guide des tailles
              </a>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {SIZES.map((s) => {
                const v = variantsForColor.find((x) => x.size === s);
                const out = !v || v.stock <= 0;
                return (
                  <button
                    key={s}
                    disabled={out}
                    onClick={() => {
                      setSize(s);
                      setQty(1);
                      setError(null);
                    }}
                    className={clsx(
                      "relative border py-3 text-sm transition-colors",
                      size === s ? "border-ivoire bg-ivoire text-noir" : "border-ivoire/20 hover:border-ivoire",
                      out && "cursor-not-allowed text-ivoire/25 line-through hover:border-ivoire/20",
                    )}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 h-4 text-xs">
              {variant && stock > 0 && stock <= 5 && <span className="text-ocre">Plus que {stock} en stock</span>}
              {variant && stock > 5 && <span className="text-ivoire/50">En stock · expédié sous 48 h</span>}
              {error && <span className="text-[#e0566f]">{error}</span>}
            </p>
          </div>

          <div className="mt-6 flex gap-3">
            <div className="flex items-center border border-ivoire/20">
              <button className="px-3 py-4" aria-label="Diminuer" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                <Minus size={14} />
              </button>
              <span className="w-8 text-center">{qty}</span>
              <button className="px-3 py-4" aria-label="Augmenter" onClick={() => setQty((q) => Math.min(stock || 1, q + 1))}>
                <Plus size={14} />
              </button>
            </div>
            <button onClick={onAdd} className="btn btn-light flex-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={added ? "ok" : "add"} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} className="flex items-center gap-2">
                  {added ? (<><Check size={16} /> Ajouté</>) : "Ajouter au panier"}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>

          <ul className="mt-8 grid grid-cols-3 gap-3 text-[0.7rem] text-ivoire/60">
            <li className="flex flex-col items-start gap-2 border border-line p-3"><Truck size={16} /> Livraison offerte dès 50 000 FCFA</li>
            <li className="flex flex-col items-start gap-2 border border-line p-3"><ShieldCheck size={16} /> Paiement 100 % sécurisé</li>
            <li className="flex flex-col items-start gap-2 border border-line p-3"><Rotate3d size={16} /> Retours sous 14 jours</li>
          </ul>

          <div className="mt-10 divide-y divide-line border-y border-line">
            <Accordion title="Description" defaultOpen>
              {product.description}
            </Accordion>
            {product.story && <Accordion title="L'histoire derrière la pièce">{product.story}</Accordion>}
            <Accordion title="Matière & entretien">
              100 % coton biologique peigné, grammage lourd. Impression : {DESIGNS[product.design as DesignKey] ?? product.design}, sérigraphie à l&apos;eau. Lavage à 30 °C sur l&apos;envers, ne pas repasser l&apos;impression.
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
}

function Accordion({ title, children, defaultOpen }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div>
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between py-4 text-left text-sm font-medium" aria-expanded={open}>
        {title}
        <Plus size={16} className={clsx("transition-transform duration-300", open && "rotate-45")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <p className="pb-5 text-sm leading-relaxed text-ivoire/65">{children}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
