import Link from "next/link";
import { getCollections, getFeatured, getProducts } from "@/lib/catalog";
import { Hero } from "@/components/home/Hero";
import { Intro } from "@/components/home/Intro";
import { Marquee } from "@/components/home/Marquee";
import { FadeUp, WordReveal } from "@/components/home/Reveal";
import { Story } from "@/components/home/Story";
import { Showroom } from "@/components/home/Showroom";
import { ProductCard } from "@/components/ProductCard";
import { CollectionTile } from "@/components/home/CollectionTile";

export default async function Home() {
  const [featured, all, collections] = await Promise.all([getFeatured(), getProducts(), getCollections()]);
  return (
    <>
      <Intro />
      <Hero />
      <Marquee
        items={[
          "Abomey", "Ouidah", "Porto-Novo", "Allada", "Nikki", "Djougou",
          "Parakou", "Kétou", "Savè", "Savalou", "Natitingou", "Grand-Popo",
          "Ganvié", "Cotonou", "Bohicon", "Dassa-Zoumè", "Boukoumbé",
        ]}
      />

      <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 md:py-40">
        <p className="eyebrow mb-10 text-ocre">Manifeste</p>
        <WordReveal
          className="display max-w-6xl text-[2.1rem] leading-[1.02] md:text-6xl xl:text-7xl"
          text="Faire du patrimoine béninois une culture vivante, portée avec fierté par la jeunesse. Liberté. Tradition. Confiance."
        />
      </section>

      <section className="mx-auto max-w-[1600px] px-5 pb-28 md:px-10">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <FadeUp>
            <p className="eyebrow text-ocre">Sélection</p>
            <h2 className="display mt-3 text-4xl md:text-6xl">Pièces signatures</h2>
          </FadeUp>
          <Link href="/boutique" className="eyebrow border-b border-noir/40 pb-1 hover:border-ocre hover:text-ocre">
            Tout voir ({all.length})
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
          {featured.slice(0, 4).map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      <Story />

      {featured.length > 0 && <Showroom products={featured.slice(0, 5)} />}

      <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10">
        <FadeUp>
          <p className="eyebrow text-ocre">Collections</p>
          <h2 className="display mt-3 text-4xl md:text-6xl">Trois chapitres</h2>
        </FadeUp>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {collections.map((c, i) => (
            <CollectionTile key={c.id} collection={c} index={i} />
          ))}
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1600px] divide-y divide-line px-5 md:grid-cols-3 md:divide-x md:divide-y-0 md:px-10">
          {[
            ["01", "Liberté", "Des pièces pensées pour être vécues, portées, transmises — dans la rue comme ailleurs."],
            ["02", "Tradition", "Chaque motif part d'une référence béninoise documentée, jamais d'un motif africain générique."],
            ["03", "Confiance", "Coton lourd, sérigraphie durable, paiement par dépôt MoMo, suivi de commande en temps réel."],
          ].map(([n, t, d]) => (
            <FadeUp key={n} className="py-14 md:px-10 first:md:pl-0">
              <span className="font-mono text-xs text-ocre">{n}</span>
              <h3 className="display mt-3 text-3xl">{t}</h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-noir/60">{d}</p>
            </FadeUp>
          ))}
        </div>
      </section>
    </>
  );
}
