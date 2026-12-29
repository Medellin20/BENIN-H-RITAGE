"use client";
import { TSHIRT_PRICE } from "@/lib/format";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Trash2, Upload } from "lucide-react";
import { SIZES, standardColor, TEE_COLORS } from "@/lib/brand";
import { motifs, shirtMotif } from "@/lib/motifs";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { deleteProduct, saveProduct, type VariantInput } from "@/app/admin/actions";
import { TShirtArt } from "../TShirtArt";

type DbProduct = {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  story: string | null;
  price: number;
  compare_at_price: number | null;
  collection_id: string | null;
  design: string;
  images: string[];
  model_url: string | null;
  tags: string[];
  featured: boolean;
  is_active: boolean;
  variants: (VariantInput & { id: string })[];
};

export function ProductEditor({ product, collections }: { product?: DbProduct; collections: { id: string; name: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [design, setDesign] = useState(product?.design ?? "logo");
  const [uploading, setUploading] = useState(false);

  const initialColors = product ? [...new Set(product.variants.map((v) => v.color_name).filter(standardColor))] : ["Noir", "Blanc"];
  const [colors, setColors] = useState<string[]>(initialColors);
  const [stock, setStock] = useState<Record<string, number>>(() => {
    const m: Record<string, number> = {};
    product?.variants.forEach((v) => (m[`${v.color_name}|${v.size}`] = v.stock));
    return m;
  });
  const hexOf = (name: string) => standardColor(name)?.hex ?? product?.variants.find((v) => v.color_name === name)?.color_hex ?? "#0A0A0A";

  const previewColor = hexOf(colors[0] ?? "Noir Encre");
  const previewMotif = shirtMotif(design, previewColor);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const sb = getBrowserSupabase();
    const files = e.target.files;
    if (!sb || !files?.length) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      const path = `${Date.now()}-${file.name.replace(/[^a-z0-9.]+/gi, "-").toLowerCase()}`;
      const { error } = await sb.storage.from("products").upload(path, file, { upsert: false, contentType: file.type });
      if (error) setMsg({ ok: false, text: error.message });
      else setImages((im) => [...im, sb.storage.from("products").getPublicUrl(path).data.publicUrl]);
    }
    setUploading(false);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const variants: VariantInput[] = colors.flatMap((c) =>
      SIZES.map((s) => ({ color_name: c, color_hex: hexOf(c), size: s, stock: stock[`${c}|${s}`] ?? 0 })),
    );
    start(async () => {
      const res = await saveProduct({
        id: product?.id,
        name: String(f.get("name")),
        slug: String(f.get("slug") || ""),
        subtitle: String(f.get("subtitle") || ""),
        description: String(f.get("description") || ""),
        story: String(f.get("story") || ""),
        price: TSHIRT_PRICE,
        compare_at_price: null,
        collection_id: String(f.get("collection_id") || "") || null,
        design,
        images,
        model_url: String(f.get("model_url") || "") || null,
        tags: String(f.get("tags") || "").split(",").map((t) => t.trim()).filter(Boolean),
        featured: f.get("featured") === "on",
        is_active: f.get("is_active") === "on",
        variants,
      });
      if (res?.error) setMsg({ ok: false, text: res.error });
      else {
        setMsg({ ok: true, text: "Produit enregistré." });
        if (!product && res?.id) router.replace(`/admin/produits/${res.id}`);
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-3xl [overflow-wrap:anywhere] sm:text-4xl">{product ? product.name : "Nouveau produit"}</h1>
        <div className="flex flex-wrap gap-3">
          {product && (
            <button type="button" onClick={() => confirmDelete(product.id)} className="btn btn-outline text-[#e0566f]">
              <Trash2 size={14} /> Supprimer
            </button>
          )}
          <button disabled={pending} className="btn btn-light">{pending ? "Enregistrement…" : "Enregistrer"}</button>
        </div>
      </div>
      {msg && <p className={`mt-4 text-sm ${msg.ok ? "text-ocre" : "text-[#e0566f]"}`}>{msg.text}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Field label="Nom"><input name="name" required defaultValue={product?.name} className="input" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Slug (URL)"><input name="slug" defaultValue={product?.slug} placeholder="auto" className="input font-mono" /></Field>
            <Field label="Collection">
              <select name="collection_id" defaultValue={product?.collection_id ?? ""} className="input bg-white">
                <option value="">—</option>
                {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Sous-titre"><input name="subtitle" defaultValue={product?.subtitle ?? ""} className="input" /></Field>
          <Field label="Description"><textarea name="description" rows={4} defaultValue={product?.description ?? ""} className="input" /></Field>
          <Field label="Histoire (storytelling)"><textarea name="story" rows={3} defaultValue={product?.story ?? ""} className="input" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Prix"><input name="price" type="number" min={0} readOnly value={TSHIRT_PRICE} className="input" /></Field>
            <Field label="Tags (virgules)"><input name="tags" defaultValue={product?.tags.join(", ")} className="input" /></Field>
          </div>
          <Field label="Modèle 3D .glb (URL, optionnel)"><input name="model_url" defaultValue={product?.model_url ?? ""} placeholder="https://…/tee.glb" className="input font-mono" /></Field>
          <div className="flex gap-8 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} className="accent-[#C58B2A]" /> En ligne</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={product?.featured} className="accent-[#C58B2A]" /> Mis en avant</label>
          </div>
        </div>

        <div className="space-y-4">
          <Field label="Motif par défaut en boutique">
            <select value={previewMotif.id} onChange={(e) => setDesign(e.target.value)} className="input bg-white">
              {motifs.filter(m => shirtMotif(m.id, previewColor).id === m.id).map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </Field>
          <div className="aspect-square bg-ink-2 p-6"><TShirtArt color={previewColor} design={previewMotif.id} id="editor" /></div>
          <Field label="Photos">
            <div className="grid grid-cols-3 gap-2">
              {images.map((src) => (
                <div key={src} className="group relative aspect-square bg-ink-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setImages((im) => im.filter((x) => x !== src))} className="absolute right-1 top-1 grid size-9 place-items-center bg-white/90" aria-label="Retirer"><Trash2 size={12} /></button>
                </div>
              ))}
              <label className="grid aspect-square cursor-pointer place-items-center border border-dashed border-noir/25 text-noir/50 hover:border-ocre">
                {uploading ? "…" : <Upload size={18} />}
                <input type="file" accept="image/*" multiple className="hidden" onChange={onUpload} />
              </label>
            </div>
          </Field>
        </div>
      </div>

      <div className="mt-10 border border-line p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="eyebrow text-noir/50">Couleurs & stock par taille</p>
          <div className="flex flex-wrap gap-2">
            {TEE_COLORS.map((c) => {
              const key = initialColors.find(n => standardColor(n) === c) ?? c.name;
              const on = colors.includes(key);
              return (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => setColors((cs) => (on ? cs.filter((x) => x !== key) : [...cs, key]))}
                  className={`flex items-center gap-2 border px-3 py-1.5 text-xs ${on ? "border-noir" : "border-noir/15 opacity-50"}`}
                >
                  <span className="h-3 w-3 rounded-full border border-noir/30" style={{ background: c.hex }} /> {c.name}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="admin-table w-full min-w-[600px]">
            <thead><tr><th>Couleur</th>{SIZES.map((s) => <th key={s}>{s}</th>)}</tr></thead>
            <tbody>
              {colors.map((c) => (
                <tr key={c}>
                  <td className="whitespace-nowrap"><span className="mr-2 inline-block h-3 w-3 rounded-full align-middle" style={{ background: hexOf(c) }} />{standardColor(c)?.name}</td>
                  {SIZES.map((s) => (
                    <td key={s}>
                      <input
                        type="number"
                        min={0}
                        value={stock[`${c}|${s}`] ?? 0}
                        onChange={(e) => setStock((m) => ({ ...m, [`${c}|${s}`]: Number(e.target.value) }))}
                        className="input w-20 px-2 py-1.5 text-center font-mono"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </form>
  );
}

function confirmDelete(id: string) {
  if (window.confirm("Supprimer définitivement ce produit ?")) deleteProduct(id);
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow mb-2 block text-noir/50">{label}</span>
      {children}
    </label>
  );
}
