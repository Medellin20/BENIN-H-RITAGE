import { TSHIRT_PRICE } from "./format";
import { BRAND, SIZES, type Size } from "./brand";
import type { Collection, Product, Variant } from "./types";

/**
 * Catalogue de lancement. Sert au mode démo (sans Supabase) et à générer
 * supabase/seed.sql (npm run seed:sql).
 */

export const SEED_COLLECTIONS: Collection[] = [
  { id: "c-essentiels", slug: "essentiels", name: "Essentiels", description: "Le logo, le point, la signature. Les pièces fondatrices." },
  { id: "c-architecture", slug: "architecture", name: "Architecture", description: "Abomey, Tata somba, Ganvié : les volumes du Bénin en aplats." },
  { id: "c-royaumes", slug: "royaumes", name: "Royaumes", description: "Hommages graphiques à l'histoire du Danxomè." },
];

type SeedInput = {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  story: string;
  price: number;
  compare_at_price?: number;
  collection: string;
  design: string;
  colors: (keyof typeof COLOR_BY_KEY)[];
  tags: string[];
  featured?: boolean;
  lowStock?: boolean;
  created_at: string;
};

const COLOR_BY_KEY = {
  noir: { name: "Noir Encre", hex: BRAND.noir },
  ivoire: { name: "Ivoire Calicot", hex: BRAND.ivoire },
  bordeaux: { name: "Bordeaux Héritage", hex: BRAND.bordeaux },
  terre: { name: "Terre d'Abomey", hex: BRAND.terre },
  ocre: { name: "Ocre Dahomey", hex: BRAND.ocre },
  vert: { name: "Vert Palmeraie", hex: BRAND.vert },
};

const INPUT: SeedInput[] = [
  {
    slug: "le-point-tee",
    name: "Le Point",
    subtitle: "Tee logo officiel · Coton lourd 240 g",
    description:
      "La pièce manifeste. Le logo officiel BENIN HÉRITAGE en sérigraphie une couleur, poitrine 26 cm. Coton biologique peigné 240 g/m², coupe boxy, col côtelé épais.",
    story: "Tout commence par le point. Il symbolise le Bénin, son territoire, son existence et son identité.",
    price: TSHIRT_PRICE,
    collection: "essentiels",
    design: "logo",
    colors: ["noir", "ivoire", "bordeaux"],
    tags: ["logo", "best-seller"],
    featured: true,
    created_at: "2026-11-02T10:00:00Z",
  },
  {
    slug: "signature-heritage-tee",
    name: "Signature Héritage",
    subtitle: "Tee wordmark · Coton lourd 240 g",
    description:
      "HÉRITAGE, largement espacé, posé sous le point. Une signature de transmission : stable, lisible, continue. Impression sérigraphie, finition douce au toucher.",
    story: "La culture n'est pas seulement un souvenir du passé : c'est une richesse vivante, qui se réinterprète et se porte aujourd'hui.",
    price: TSHIRT_PRICE,
    collection: "essentiels",
    design: "heritage",
    colors: ["ivoire", "noir", "vert"],
    tags: ["typographie"],
    created_at: "2026-11-10T10:00:00Z",
  },
  {
    slug: "trame-origine-tee",
    name: "Trame d'Origine",
    subtitle: "Tee trame de points · Édition 01",
    description:
      "La trame de points, motif maison dérivé du logo : chaque point est une origine. Dégradé de diamètres imprimé en aplat, coupe oversize.",
    story: "Volontairement simple, le point est l'élément le plus élémentaire de la composition, et le plus fondamental.",
    price: TSHIRT_PRICE,
    collection: "essentiels",
    design: "dots",
    colors: ["noir", "ocre", "ivoire"],
    tags: ["motif", "édition limitée"],
    featured: true,
    created_at: "2026-12-01T10:00:00Z",
  },
  {
    slug: "abomey-reliefs-tee",
    name: "Abomey Reliefs",
    subtitle: "Tee bas-reliefs · Coton lourd 260 g",
    description:
      "Une lecture graphique des bas-reliefs des palais royaux d'Abomey : neuf cases, neuf signes géométriques. Impression deux tons, coton 260 g/m².",
    story: "Les palais royaux d'Abomey, inscrits au patrimoine mondial de l'UNESCO depuis 1985, racontent l'histoire du royaume par leurs bas-reliefs.",
    price: TSHIRT_PRICE,
    collection: "architecture",
    design: "reliefs",
    colors: ["ivoire", "terre", "noir"],
    tags: ["architecture", "abomey"],
    featured: true,
    created_at: "2026-11-20T10:00:00Z",
  },
  {
    slug: "blocs-etages-tee",
    name: "Blocs Étagés",
    subtitle: "Tee motif architecture · Coupe boxy",
    description:
      "Les blocs massifs et les fentes du mot BENIN, déployés en trame. Pleins et vides, rythmes de murs épais. Terre d'Abomey et Noir Encre.",
    story: "Volumes pleins, parois épaisses, rythmes de pleins et de vides : l'architecture de terre devient motif.",
    price: TSHIRT_PRICE,
    collection: "architecture",
    design: "blocks",
    colors: ["ivoire", "ocre", "vert"],
    tags: ["motif", "architecture"],
    created_at: "2026-11-15T10:00:00Z",
  },
  {
    slug: "tata-somba-tee",
    name: "Tata Somba",
    subtitle: "Tee volumes superposés",
    description:
      "Les habitations de terre du nord-ouest, leurs tourelles et leurs toits coniques, réduites à l'essentiel. Une silhouette monumentale imprimée poitrine.",
    story: "Au pays Batammariba, la Koutammakou (Togo) et l'Atacora béninois abritent les tata, maisons-forteresses de terre aux volumes superposés.",
    price: TSHIRT_PRICE,
    collection: "architecture",
    design: "tata",
    colors: ["terre", "ivoire", "noir"],
    tags: ["architecture", "nord"],
    lowStock: true,
    created_at: "2026-10-28T10:00:00Z",
  },
  {
    slug: "ganvie-pilotis-tee",
    name: "Ganvié",
    subtitle: "Tee pilotis · Lac Nokoué",
    description:
      "La cité lacustre de Ganvié, ses maisons sur pilotis et ses trames répétées sur l'eau du lac Nokoué. Graphisme vertical, lignes d'eau en ocre.",
    story: "Surnommée la « Venise de l'Afrique », Ganvié s'est construite sur le lac Nokoué, à quelques kilomètres de Cotonou.",
    price: TSHIRT_PRICE,
    collection: "architecture",
    design: "ganvie",
    colors: ["vert", "noir", "ivoire"],
    tags: ["architecture", "promo"],
    created_at: "2026-10-15T10:00:00Z",
  },
  {
    slug: "damier-dahomey-tee",
    name: "Damier Dahomey",
    subtitle: "Tee damier de modules · All-over poitrine",
    description:
      "Le damier de modules de la charte : Noir Encre, Ocre Dahomey, Vert Palmeraie, Bordeaux Héritage. Un manifeste chromatique imprimé en quadrichromie textile.",
    story: "Terre, ocre et vert : les accents de la palette habillent les collections.",
    price: TSHIRT_PRICE,
    collection: "royaumes",
    design: "damier",
    colors: ["ivoire", "noir"],
    tags: ["couleur", "motif"],
    created_at: "2026-12-05T10:00:00Z",
  },
  {
    slug: "agojie-tee",
    name: "Agojie",
    subtitle: "Tee hommage · Édition limitée",
    description:
      "Hommage aux Agojie, le corps militaire féminin du royaume du Danxomè. Rangs serrés, point central en ocre. Édition numérotée, étiquette tissée.",
    story: "Du XVIIe au XIXe siècle, les Agojie ont défendu le royaume du Danxomè. Leur mémoire est aujourd'hui célébrée dans tout le Bénin.",
    price: TSHIRT_PRICE,
    collection: "royaumes",
    design: "agojie",
    colors: ["bordeaux", "noir"],
    tags: ["édition limitée", "histoire"],
    featured: true,
    lowStock: true,
    created_at: "2026-12-08T10:00:00Z",
  },
];

function buildVariants(slug: string, colors: SeedInput["colors"], lowStock?: boolean): Variant[] {
  const out: Variant[] = [];
  colors.forEach((key, ci) => {
    const c = COLOR_BY_KEY[key];
    SIZES.forEach((size: Size, si) => {
      // stock déterministe, quelques tailles épuisées pour la démo
      let stock = ((slug.length * 7 + ci * 13 + si * 5) % 23) + 4;
      if (lowStock) stock = Math.max(0, stock % 6) ;
      if (size === "XS" && ci === 1) stock = 0;
      out.push({
        id: `${slug}-${key}-${size}`,
        color_name: c.name,
        color_hex: c.hex,
        size,
        sku: `BH-${slug.slice(0, 4).toUpperCase()}-${key.slice(0, 3).toUpperCase()}-${size}`,
        stock,
      });
    });
  });
  return out;
}

export const SEED_PRODUCTS: Product[] = INPUT.map((p) => ({
  id: p.slug,
  slug: p.slug,
  name: p.name,
  subtitle: p.subtitle,
  description: p.description,
  story: p.story,
  price: p.price,
  compare_at_price: p.compare_at_price ?? null,
  category: "tshirt",
  collection: SEED_COLLECTIONS.find((c) => c.slug === p.collection) ?? null,
  design: p.design,
  images: [],
  model_url: null,
  tags: p.tags,
  featured: Boolean(p.featured),
  is_active: true,
  created_at: p.created_at,
  variants: buildVariants(p.slug, p.colors, p.lowStock),
}));
