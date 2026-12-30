"use client";
import { recitDuMotif } from "@/lib/recits";
import { TexteRecit } from "@/components/TexteRecit";
import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Expand, X, Minus, Plus, Rotate3d, Ruler, ShieldCheck, Truck } from "lucide-react";
import type { Product } from "@/lib/types";
import { BRAND, inkFor, SIZES } from "@/lib/brand";
import { availableStock, useCart } from "@/lib/store";
import { TShirtArt } from "../TShirtArt";
import { FavoriteButton } from "../FavoriteButton";
import { Price } from "../Price";
import { uniqueColors } from "../ProductCard";
import { motifs, shirtMotif, printedName } from "@/lib/motifs";
import clsx from "clsx";

const TeeViewer = dynamic(() => import("../three/TeeViewer"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center"><span className="h-3 w-3 animate-ping rounded-full bg-noir" /></div>,
});

function ProductScene({ product, color }: { product: Product; color: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const media = video.current;
    if (!media) return;

    function play() {
      if (!document.hidden && media?.paused) {
        // Browsers may require a user gesture before allowing sound.
        void media.play().catch(() => {});
      }
    }
    function stop() {
      media?.pause();
    }
    function syncVisibility() {
      if (document.hidden) stop();
      else play();
    }

    play();
    document.addEventListener("click", play, true);
    document.addEventListener("keydown", play, true);
    document.addEventListener("visibilitychange", syncVisibility);
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", play);
    return () => {
      stop();
      document.removeEventListener("click", play, true);
      document.removeEventListener("keydown", play, true);
      document.removeEventListener("visibilitychange", syncVisibility);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("pageshow", play);
    };
  }, []);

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
      />
      <div className="absolute inset-0">
        <TeeViewer color={color} design={product.design} modelUrl={product.model_url} />
      </div>
    </>
  );
}

type View = "3d" | "front" | "back" | "detail" | `img-${number}`;

export function ProductView({ product, initialColor }: { product: Product; initialColor?: string }) {
  const colors = uniqueColors(product);
  const [color, setColor] = useState(colors.find(c => c.hex === initialColor) ?? colors[0]);
  const [selection, setSelection] = useState(product.design);
  const ink = inkFor(color.hex) === BRAND.noir ? "noir" : "blanc";
  const motif = shirtMotif(selection, color.hex);
  const motifId = motif.id;
  const recit = recitDuMotif(motifId);
  const first = shirtMotif(product.design, color.hex);
  const suggested = motifs.filter(m => m.id.endsWith("-" + ink));
  const illustrations = motifs.filter(m => !/-(noir|blanc)$/.test(m.id));
  const preview = useRef<HTMLDialogElement>(null);
  const design = motif.id;
  const strip = useRef<HTMLDivElement>(null);
  const lines = useCart(s => s.lines);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [view, setView] = useState<View>("3d");
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const add = useCart((s) => s.add);

  const variantsForColor = useMemo(() => product.variants.filter((v) => v.color_name === color.name), [product, color]);
  const variant = variantsForColor.find((v) => v.size === size);
  const stock = variant ? availableStock(lines, { variantId: variant.id, maxStock: variant.stock }) : 0;

  function onAdd() {
    if (!size || !variant) return setError("Choisissez une taille.");
    if (qty > stock) return setError(`Stock disponible hors panier : ${stock}.`);
    setError(null);
    add(
      {
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        name: printedName(product.name, motifId),
        design,
        colorName: color.name,
        colorHex: color.hex,
        size: variant.size,
        price: product.price,
        maxStock: variant.stock,
      },
      qty,
    );
    setQty(1);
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
      <div className="min-w-0 md:col-span-7">
        <div className="relative aspect-square overflow-hidden bg-[radial-gradient(ellipse_at_center,#fff,#edecea)] md:aspect-[5/5.2]">
          <div className="dot-grid absolute inset-0 text-noir/[0.05]" />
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
                <ProductScene key={product.id} product={{ ...product, design, model_url: null }} color={color.hex} />
              ) : view.startsWith("img-") ? (
                <Image src={product.images[Number(view.slice(4))]} alt={product.name} fill className="object-contain" sizes="60vw" priority />
              ) : (
                <div className="absolute inset-[8%]">
                  <TShirtArt color={color.hex} design={design} view={view as "front" | "back" | "detail"} id="pdp" className="drop-shadow-[0_40px_60px_rgba(0,0,0,.55)]" />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          {view === "3d" && (
            <span className="eyebrow pointer-events-none absolute left-4 top-4 flex items-center gap-2 text-noir/60">
              <Rotate3d size={14} /> Glisser pour tourner à 360°
            </span>
          )}
          <button type="button" aria-haspopup="dialog" onClick={() => preview.current?.showModal()}
            className="absolute bottom-3 right-3 flex min-h-11 items-center gap-2 border border-white/20 bg-white/85 px-3 text-sm">
            <Expand size={16} /> {view.startsWith("img-") ? "Voir la photo" : "Voir le motif"}
          </button>
          <dialog ref={preview} aria-label="Aperçu agrandi" className="fixed inset-0 m-auto w-[94vw] max-w-3xl bg-ink-2 text-noir backdrop:bg-black/85">
            <div className="flex items-center justify-between gap-2 px-4 py-2">
              <p>{view.startsWith("img-") ? product.name : motif.label}</p>
              <button type="button" aria-label="Fermer l’aperçu" className="grid h-11 w-11 shrink-0 place-items-center" onClick={() => preview.current?.close()}><X size={22} /></button>
            </div>
            <div className="relative h-[min(76dvh,860px)]" style={{ backgroundColor: color.hex }}>
              {view.startsWith("img-") ? (
                <Image src={product.images[Number(view.slice(4))]} alt={product.name} fill sizes="100vw" className="object-contain" />
              ) : (
                <Image src={`/motifs/${motif.id}.webp`} alt={motif.label} fill unoptimized className="object-contain p-3" />
              )}
            </div>
          </dialog>
          <FavoriteButton productId={product.id} className="absolute right-4 top-4 h-11 w-11 bg-white/50 backdrop-blur" />
        </div>
        <section aria-label="Personnalisation" className="mt-4 border-y border-line py-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="eyebrow text-ocre">Choisir un motif</h2>
              <p aria-live="polite" className="mt-1 text-sm">{motif.label}</p>
            </div>
            <div className="flex">
              {[-1, 1].map(direction => (
                <button key={direction} type="button" aria-label={direction < 0 ? "Défiler à gauche" : "Défiler à droite"}
                  className="h-11 w-11 border border-line hover:text-ocre"
                  onClick={() => strip.current?.scrollBy({ left: direction * strip.current.clientWidth * 0.8 })}>
                  {direction < 0 ? "←" : "→"}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-xs text-noir/70">Logos {ink === "blanc" ? "blancs" : "noirs"} pour le t-shirt {color.name} · Illustrations en couleur</p>
          <div ref={strip} className="mt-3 flex snap-x gap-2 overflow-x-auto pb-2">
            {[first, ...[...suggested, ...illustrations].filter(m => m.id !== first.id)].map(m => (
              <button key={m.id} type="button" aria-label={m.label} title={m.label} aria-pressed={motifId === m.id}
                className={clsx("relative h-24 w-20 shrink-0 snap-start border-2 p-1", motifId === m.id ? "border-ocre" : "border-transparent hover:border-noir/60")}
                style={{ backgroundColor: color.hex }}
                onClick={() => {
                  setSelection(m.id);
                  setView("front");
                  setAdded(false);
                  setError(null);
                }}>
                <Image src={`/motifs/${m.id}-mini.webp`} alt="" loading="eager" unoptimized fill className="object-contain p-1" />
                {motifId === m.id && <Check size={18} className="absolute right-0 top-0 bg-ocre text-white" />}
              </button>
            ))}
          </div>
        </section>
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {thumbs.map((t) => (
            <button
              title={t.label} key={t.key}
              onClick={() => setView(t.key)}
              className={clsx("relative h-20 w-20 shrink-0 overflow-hidden border bg-ink-2 transition-colors", view === t.key ? "border-noir" : "border-transparent hover:border-noir/40")}
            >
              {t.key === "3d" ? (
                <span className="display grid h-full place-items-center text-sm">360°</span>
              ) : t.key.startsWith("img-") ? (
                <Image src={product.images[Number(t.key.slice(4))]} alt="" fill className="object-contain" sizes="80px" />
              ) : (
                <div className="absolute inset-1.5">
                  <TShirtArt color={color.hex} design={design} view={t.key as "front"} id={`th-${t.key}`} />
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
          <h1 className="display mt-3 text-[clamp(1.75rem,8vw,3rem)] [overflow-wrap:anywhere] md:text-6xl xl:text-7xl">{product.name}</h1>
          <p className="mt-3 text-sm text-noir/60">{product.subtitle}</p>
          <Price amount={product.price} compareAt={product.compare_at_price} className="mt-6 block text-2xl" />

          <div className="mt-10">
            <p className="eyebrow mb-3 text-noir/50">
              Couleur — <span className="text-noir">{color.name}</span>
            </p>
            <div className="flex gap-3">
              {colors.map((c) => (
                <button
                  key={c.hex}
                  aria-label={c.name}
                  onClick={() => {
                    setColor(c);
                    setAdded(false);
                    setError(null);
                    setQty(1);
                    if (view !== "3d") setView("front");
                    setSize(null);
                  }}
                  className="h-10 w-10 rounded-full border border-noir/30 transition-transform hover:scale-110"
                  style={{ background: c.hex, outline: c.hex === color.hex ? "1px solid #151515" : "none", outlineOffset: 4 }}
                />
              ))}
            </div>
          </div>

          <Link href="/design" className="mt-5 block text-sm font-medium text-bordeaux underline underline-offset-4">
            Choisir une autre couleur et un motif au dos →
          </Link>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <p className="eyebrow text-noir/50">Taille</p>
              <a href="/aide#tailles" className="flex items-center gap-1 text-xs text-noir/60 underline-offset-4 hover:underline">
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
                      size === s ? "border-noir bg-noir text-white" : "border-noir/20 hover:border-noir",
                      out && "cursor-not-allowed text-noir/25 line-through hover:border-noir/20",
                    )}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 h-4 text-xs">
              {variant && stock > 0 && stock <= 5 && <span className="text-ocre">Plus que {stock} en stock</span>}
              {variant && stock > 5 && <span className="text-noir/50">En stock · expédié sous 48 h</span>}
              {error && <span className="text-[#e0566f]">{error}</span>}
            </p>
          </div>

          <p className="mt-4 text-sm">Motif choisi · {motif.label}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="flex items-center border border-noir/20">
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

          <ul className="mt-8 grid grid-cols-3 gap-3 text-[0.7rem] text-noir/60">
            <li className="flex flex-col items-start gap-2 border border-line p-3"><Truck size={16} /> Livraison offerte dès 50 000 FCFA</li>
            <li className="flex flex-col items-start gap-2 border border-line p-3"><ShieldCheck size={16} /> Dépôt MoMo</li>
            <li className="flex flex-col items-start gap-2 border border-line p-3"><Rotate3d size={16} /> Retours sous 14 jours</li>
          </ul>

          <div className="mt-10 divide-y divide-line border-y border-line">
            <Accordion title="Description" defaultOpen>
              {product.description}
            </Accordion>
            {recit && (
              <Accordion title={`Histoire du motif · ${recit.titre}`}>
                <TexteRecit recit={recit} />
              </Accordion>
            )}
            {product.story && <Accordion title="L'histoire derrière la pièce">{product.story}</Accordion>}
            <Accordion title="Matière & entretien">
              100 % coton biologique peigné, grammage lourd. Impression : {motif.label}, sérigraphie à l&apos;eau. Lavage à 30 °C sur l&apos;envers, ne pas repasser l&apos;impression.
            </Accordion>
          </div>
          <Link href="/histoire#recits" className="mt-5 inline-block text-sm underline underline-offset-4">
            Lire tous les récits des créations
          </Link>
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
            <div className="pb-5 text-sm leading-relaxed text-noir/65">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
