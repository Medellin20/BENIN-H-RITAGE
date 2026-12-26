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
