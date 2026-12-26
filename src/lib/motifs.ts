import { BRAND, inkFor } from "./brand";

export const motifs = [
  { id: "ganvie-lac", label: "Ganvié" },
  { id: "ouidah-porte", label: "Ouidah · Porte" },
  { id: "ouidah", label: "Ouidah · Sans fond" },
  { id: "somba", label: "Somba" },
  { id: "tokounouvisso", label: "Tokounouvisso" },
  { id: "zangbeto", label: "Zangbéto" },
  ...Object.entries({
    egun: "Egun",
    "grande-mosquee": "Grande Mosquée",
    sakpata: "Sakpata",
    "tata-somba": "Tata Somba",
    wassangari: "Wassangari",
  }).flatMap(([id, label]) => ["blanc", "noir"].map(ink => ({
    id: `${id}-${ink}`, label: `${label} · ${ink}`,
  }))),
];

export function findMotif(id?: string) {
  return motifs.find(m => m.id === id);
}

export function printedName(name: string, id?: string) {
  const motif = findMotif(id);
  return motif ? `${name} — Motif ${motif.label}` : name;
}

export const printArea = { x: 111, y: 94, width: 178, height: 236 };

// Les références historiques restent en base pour les produits existants.
const defaults: Record<string, string> = {
  logo: "egun-blanc",
  heritage: "ouidah",
  dots: "zangbeto",
  reliefs: "sakpata-blanc",
  blocks: "grande-mosquee-blanc",
  tata: "somba",
  ganvie: "ganvie-lac",
  damier: "tata-somba-blanc",
  agojie: "wassangari-blanc",
};

export function shirtMotif(design: string, color: string) {
  const ink = inkFor(color) === BRAND.noir ? "noir" : "blanc";
  const id = Object.hasOwn(defaults, design) ? defaults[design] : design;
  return findMotif(id.replace(/-(noir|blanc)$/, "-" + ink)) ?? motifs[0];
}
