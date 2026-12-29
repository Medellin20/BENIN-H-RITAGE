import { BRAND } from "./brand";
import { LOGO_BENIN_PATH, LOGO_HERITAGE_PATH } from "./logo-paths";

/**
 * Motifs imprimés, dérivés de l'univers graphique de la charte (page 13) :
 * le point (origine), les blocs étagés (architecture), le damier de modules.
 * Chaque motif renvoie du SVG dans une zone d'impression de 200 × 200.
 * Le même rendu sert aux visuels 2D et aux textures 3D.
 */

export const DESIGNS = {
  logo: "Logo officiel",
  heritage: "Signature HÉRITAGE",
  dots: "Trame de points",
  blocks: "Blocs étagés",
  damier: "Damier de modules",
  reliefs: "Bas-reliefs d'Abomey",
  tata: "Tata somba",
  ganvie: "Pilotis de Ganvié",
  agojie: "Agojie",
} as const;
export type DesignKey = keyof typeof DESIGNS;

/** Logo empilé : point + BENIN + HÉRITAGE, proportions intactes. */
function logo(ink: string, x: number, y: number, w: number) {
  const s = w / 590;
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(-126 -286)" fill="${ink}" fill-rule="evenodd"><path d="${LOGO_BENIN_PATH}"/><path d="${LOGO_HERITAGE_PATH}"/></g>`;
}

/** Version simplifiée BENIN (petit format). */
export function logoBenin(ink: string, x: number, y: number, w: number) {
  const s = w / 590;
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(-126 -286)" fill="${ink}" fill-rule="evenodd"><path d="${LOGO_BENIN_PATH}"/></g>`;
}

function stair(x: number, y: number, u: number, fill: string) {
  // bloc étagé : trois marches
  return `<path d="M${x} ${y + 3 * u}h${3 * u}v${-3 * u}h${-u}v${u}h${-u}v${u}h${-u}z" fill="${fill}"/>`;
}

export function designSvg(design: string, ink: string, tee: string): string {
  const accent = ink === BRAND.noir ? BRAND.terre : BRAND.ocre;
  switch (design as DesignKey) {
    case "logo":
      return logo(ink, 10, 60, 180);

    case "heritage": {
      const s = 190 / 472;
      return `<circle cx="100" cy="70" r="14" fill="${ink}"/>
        <g transform="translate(5 110) scale(${s}) translate(-206.8 -470.8)" fill="${ink}"><path d="${LOGO_HERITAGE_PATH}"/></g>
        <rect x="70" y="150" width="60" height="2" fill="${ink}" opacity=".6"/>`;
    }

    case "dots": {
      let out = "";
      const n = 11;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const rad = 6.5 * (1 - r / (n + 1.5));
          out += `<circle cx="${10 + c * 18}" cy="${10 + r * 18}" r="${rad.toFixed(2)}" fill="${ink}"/>`;
        }
      }
      return out;
    }

    case "blocks": {
      let out = "";
      for (let r = 0; r < 5; r++)
        for (let c = 0; c < 5; c++) out += stair(8 + c * 38, 8 + r * 38, 9, (r + c) % 3 === 1 ? accent : ink);
      return out;
    }

    case "damier": {
      const palette = [ink, BRAND.ocre, BRAND.vert, tee === BRAND.bordeaux ? BRAND.ivoire : BRAND.bordeaux];
      let out = "";
      for (let r = 0; r < 10; r++)
        for (let c = 0; c < 10; c++) {
          const fill = palette[(r * 3 + c * 7 + ((r * c) % 4)) % palette.length];
          out += `<rect x="${4 + c * 19.5}" y="${4 + r * 19.5}" width="13" height="13" fill="${fill}"/>`;
        }
      return out;
    }

    case "reliefs": {
      // cases de bas-relief : lecture géométrique, sans reproduction
      const motifs = [
        (x: number, y: number) => `<circle cx="${x + 25}" cy="${y + 25}" r="11" fill="${ink}"/>`,
        (x: number, y: number) => stair(x + 11, y + 11, 9.5, ink),
        (x: number, y: number) => `<path d="M${x + 10} ${y + 40}L${x + 25} ${y + 10}L${x + 40} ${y + 40}z" fill="${accent}"/>`,
        (x: number, y: number) => `<rect x="${x + 12}" y="${y + 12}" width="26" height="26" fill="none" stroke="${ink}" stroke-width="5"/>`,
        (x: number, y: number) => `<rect x="${x + 14}" y="${y + 10}" width="6" height="30" fill="${ink}"/><rect x="${x + 30}" y="${y + 10}" width="6" height="30" fill="${ink}"/>`,
      ];
      let out = "";
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) {
          const x = 12 + c * 60;
          const y = 12 + r * 60;
          out += `<rect x="${x}" y="${y}" width="52" height="52" fill="none" stroke="${ink}" stroke-width="2.5"/>`;
          out += motifs[(r * 3 + c) % motifs.length](x + 1, y + 1);
        }
      return out;
    }

    case "tata": {
      // volumes de terre superposés
      const towers = [
        [20, 70, 34, 110],
        [62, 40, 40, 140],
        [110, 60, 34, 120],
        [152, 85, 30, 95],
      ];
      let out = "";
      towers.forEach(([x, y, w, h], i) => {
        out += `<path d="M${x} ${y + 14}L${x + w / 2} ${y - 12}L${x + w} ${y + 14}z" fill="${i % 2 ? accent : ink}"/>`;
        out += `<rect x="${x}" y="${y + 16}" width="${w}" height="${h - 16}" rx="${w / 2.6}" fill="${ink}"/>`;
        out += `<rect x="${x + w / 2 - 4}" y="${y + h - 26}" width="8" height="18" fill="${tee}"/>`;
      });
      out += `<rect x="10" y="182" width="180" height="5" fill="${ink}"/>`;
      return out;
    }

    case "ganvie": {
      let out = `<rect x="10" y="60" width="180" height="16" fill="${ink}"/><path d="M20 60L100 18L180 60z" fill="${ink}"/>`;
      for (let i = 0; i < 9; i++) out += `<rect x="${16 + i * 21}" y="76" width="6" height="${70 + (i % 2) * 6}" fill="${ink}"/>`;
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 6; i++)
          out += `<rect x="${8 + i * 32 + (r % 2) * 14}" y="${158 + r * 10}" width="20" height="3.5" fill="${r === 0 ? accent : ink}" opacity="${1 - r * 0.2}"/>`;
      return out;
    }

    case "agojie": {
      // hommage abstrait : rangs serrés, le point au centre
      let out = "";
      for (let i = 0; i < 9; i++) {
        const h = 150 - Math.abs(4 - i) * 18;
        out += `<rect x="${14 + i * 20}" y="${100 - h / 2}" width="11" height="${h}" fill="${ink}"/>`;
      }
      out += `<circle cx="100" cy="100" r="30" fill="${tee}"/><circle cx="100" cy="100" r="20" fill="${accent}"/>`;
      return out;
    }

    default:
      return logo(ink, 10, 60, 180);
  }
}

/** Impression dos : BENIN à droite pour la personne qui regarde, à hauteur de poitrine. */
export function backDesignSvg(ink: string) {
  return logoBenin(ink, 132, 56, 60);
}

/** Logo fixe de l’atelier, en haut à droite du t-shirt vu de face. */
export function studioLogo(ink: string) {
  return logoBenin(ink, 232, 90, 60);
}
