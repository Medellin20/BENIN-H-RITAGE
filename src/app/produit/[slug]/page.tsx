import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProduct, getRelated } from "@/lib/catalog";
import { ProductView } from "@/components/shop/ProductView";
import { ProductCard } from "@/components/ProductCard";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description ?? undefined } : { title: "Pièce introuvable" };
}

export default async function ProductPage({ params, searchParams }: { params: Params; searchParams: Promise<{ couleur?: string }> }) {
  const { couleur } = await searchParams;
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const related = await getRelated(product);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: "BENIN HÉRITAGE" },
    offers: { "@type": "Offer", price: product.price, priceCurrency: "XOF", availability: product.variants.some((v) => v.stock > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };
  return (
    <div className="pt-24 md:pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="mx-auto max-w-[1600px] px-5 pb-6 font-mono text-[0.7rem] text-ivoire/50 md:px-10">
        <Link href="/boutique" className="hover:text-ivoire">Boutique</Link>
        {product.collection && (
          <>
            {" / "}
            <Link href={`/boutique?collection=${product.collection.slug}`} className="hover:text-ivoire">{product.collection.name}</Link>
          </>
        )}
        {" / "}
        <span className="text-ivoire">{product.name}</span>
      </nav>
      <ProductView key={product.id + couleur} product={product} initialColor={couleur} />
      <section className="mx-auto max-w-[1600px] px-5 py-24 md:px-10">
        <h2 className="display mb-10 text-3xl md:text-5xl">Vous aimerez aussi</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
          {related.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
