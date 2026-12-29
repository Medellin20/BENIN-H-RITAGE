"use client";

import { useState } from "react";
import { Upload, ShoppingBag, Check } from "lucide-react";
import { TShirtArt } from "@/components/TShirtArt";
import { SIZES, type Size } from "@/lib/brand";
import { DESIGN_NAME, DESIGN_PRICE, palette } from "@/lib/custom";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/store";

async function prepare(file: File) {
  if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 10000000)
    throw new Error("Choisissez un PNG, JPG ou WebP de 10 Mo maximum.");
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL("image/webp", 0.93);
    if (!image.startsWith("data:image/webp;base64,") || image.length > 1900000)
      throw new Error("Essayez une image plus légère ou un autre navigateur.");
    return image;
  } finally { bitmap.close(); }
}

export default function Design() {
  const [index, select] = useState(0);
  const [color, hex] = palette[index];
  const [size, choose] = useState<Size>("M");
  const [image, setImage] = useState("");
  const [width, resize] = useState(150);
  const [top, move] = useState(100);
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const lines = useCart(s => s.lines);
  const add = useCart(s => s.add);
  const price = formatPrice(DESIGN_PRICE);

  function order() {
    if (JSON.stringify(lines).length + image.length > 2200000) {
      warn("Votre panier contient trop de visuels. Finalisez cette commande avant d’en ajouter un autre.");
      return;
    }
    add({ variantId: "design-" + crypto.randomUUID(), productId: "design", slug: "design",
      design: "custom", colorName: color, colorHex: hex, size, price: DESIGN_PRICE,
      name: DESIGN_NAME, maxStock: 20, custom: { image, width, top, color, size } });
    warn("");
  }

  return <section className="mx-auto grid max-w-6xl items-start gap-7 px-5 pt-24 pb-16 lg:grid-cols-[1.2fr_1fr] lg:gap-14 lg:pt-32">
    <div className="relative overflow-hidden rounded-3xl bg-ink-2 p-5 lg:sticky lg:top-24">
      <div className="dot-grid absolute inset-0 text-black/5" />
      <div className="eyebrow relative flex justify-between"><span>Vue de face</span><span>{size} / {color}</span></div>
      <div className="relative h-[34svh] min-h-56 py-3 drop-shadow-xl lg:h-[62vh]">
        <TShirtArt id="studio" design="custom" color={hex} artwork={{image,width,top}} />
        {!image && <label htmlFor="art" className="absolute top-[42%] left-1/2 -translate-1/2 cursor-pointer rounded-xl border border-dashed border-white bg-black/35 p-4 text-center text-xs text-white"><Upload className="mx-auto mb-1" />Votre visuel</label>}
      </div>
      <div className="relative flex justify-between text-xs"><span>Aperçu indicatif</span><span className="font-mono">{hex}</span></div>
    </div>
    <div className="min-w-0 space-y-6 text-sm">
      <div><p className="eyebrow text-bordeaux">Bénin Héritage / Design</p>
        <h1 className="display my-3 text-4xl md:text-5xl">Mon atelier</h1>
        <p>Créez votre t-shirt avec votre logo ou votre image.</p></div>
      <fieldset><legend className="mb-3 font-medium">01　Couleur · {color}</legend>
        <div className="flex flex-wrap gap-2">{palette.map(([name,bg],i)=>
          <button key={name} aria-label={name} title={name} aria-pressed={i===index} onClick={()=>select(i)}
            className="grid size-10 cursor-pointer place-items-center rounded-full border-3 border-white aria-pressed:outline" style={{background:bg}}>
            {i===index && <Check className="text-white drop-shadow" size={18}/>}
          </button>)}</div>
      </fieldset>
      <div><p className="mb-3 font-medium">02　Visuel</p>
        <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-black/30 p-4 hover:bg-ink-2 focus-within:outline">
          <Upload/><span>{busy?"Import en cours…":image?"Remplacer le visuel":"Importer mon visuel"}<small className="block text-black/60">PNG, JPG ou WebP · 10 Mo max.</small></span>
          <input id="art" type="file" className="sr-only" disabled={busy} accept="image/png,image/jpeg,image/webp" onChange={async e=>{
            const file=e.target.files?.[0];
            if(!file)return;
            e.target.value="";
            wait(true); warn("");
            try { setImage(await prepare(file)); }
            catch(err){ warn(err instanceof Error && !(err instanceof DOMException)?err.message:"Image illisible."); }
            finally {wait(false);}
          }}/>
        </label>
        {image && <div className="mt-4 grid grid-cols-2 gap-5 text-xs">
          <label>Largeur<input className="mt-2 w-full accent-bordeaux" type="range" min="60" max="190" value={width} onChange={e=>resize(+e.target.value)}/></label>
          <label>Position verticale<input className="mt-2 w-full accent-bordeaux" type="range" min="70" max="200" value={top} onChange={e=>move(+e.target.value)}/></label>
        </div>}
      </div>
      <fieldset><legend className="mb-3 font-medium">03　Taille</legend>
        <div className="grid grid-cols-6 gap-1">{SIZES.map(s=><button key={s} aria-pressed={size===s} onClick={()=>choose(s)} className="h-11 cursor-pointer rounded-lg border border-line aria-pressed:bg-black aria-pressed:text-white">{s}</button>)}</div>
      </fieldset>
      {error && <p role="alert" className="text-bordeaux">{error}</p>}
      <div className="flex items-center justify-between border-t border-line pt-4">Impression incluse<strong className="text-xl">{price}</strong></div>
      <button disabled={!image||busy} onClick={order} className="btn btn-dark w-full rounded-xl"><ShoppingBag size={18}/>Ajouter au panier</button>
    </div>
  </section>;
}
