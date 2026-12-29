import { findMotif, printArea } from "@/lib/motifs";
import { inkFor } from "@/lib/brand";
import { backDesignSvg, designSvg, logoBenin } from "@/lib/designs";
import clsx from "clsx";

export const TEE_PATH =
  "M140 28C158 48 242 48 260 28L338 56C356 63 370 74 380 90L404 150C407 158 403 166 396 169L346 188C339 191 331 187 328 180L318 156V418C318 426 312 432 304 432H96C88 432 82 426 82 418V156L72 180C69 187 61 191 54 188L4 169C-3 166 -7 158 -4 150L20 90C30 74 44 63 62 56Z";

type Props = {
  personalized?: boolean;
  // Anciennes commandes avec visuel importé.
  artwork?: { image: string; width: number; top: number };
  color: string;
  design: string;
  view?: "front" | "back" | "detail";
  className?: string;
  id?: string;
};

/** Rendu vectoriel procédural d'un T-shirt — sert de visuel quand aucune photo n'est fournie. */
export function TShirtArt({ personalized, artwork, color, design, view = "front", className, id = "t" }: Props) {
  const ink = inkFor(color);
  const uid = `${id}-${design}-${color.replace("#", "")}-${view}`;
  const motif = (personalized ? view === "back" : view !== "back") && findMotif(design);
  const print = personalized ? logoBenin(ink, 142, 98, 116) : view === "back" ? backDesignSvg(ink) : designSvg(design, ink, color);
  const detail = motif
    ? `${printArea.x - 8} ${printArea.y - 8} ${printArea.width + 16} ${printArea.height + 16}`
    : "120 102 160 160";
  const vb = view === "detail" ? detail : "-10 0 420 440";
  return (
    <svg viewBox={vb} className={clsx("h-full w-full", className)} aria-hidden>
      <defs>
        <linearGradient id={`sh-${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".28" />
          <stop offset=".18" stopColor="#000" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".06" />
          <stop offset=".82" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
        <clipPath id={`cl-${uid}`}>
          <path d={TEE_PATH} />
        </clipPath>
      </defs>
      <path d={TEE_PATH} fill={color} />
      <g clipPath={`url(#cl-${uid})`}>
        {artwork ? (artwork.image && <image href={artwork.image} x={200-artwork.width/2} y={artwork.top}
          width={artwork.width} height={artwork.width} preserveAspectRatio="xMidYMid meet" />) : motif ? <image href={`/motifs/${motif.id}.webp`} {...printArea} /> : <g
          transform={personalized ? undefined : view === "back" ? "translate(100 60)" : "translate(130 112) scale(.7)"}
          dangerouslySetInnerHTML={{ __html: print }}
        />}
        <rect x="-10" y="0" width="420" height="440" fill={`url(#sh-${uid})`} />
        {/* plis */}
        <path d="M110 200C130 260 120 330 128 420" stroke="#000" strokeOpacity=".08" strokeWidth="8" fill="none" />
        <path d="M296 230C280 290 292 360 284 420" stroke="#000" strokeOpacity=".07" strokeWidth="10" fill="none" />
        <path d="M82 156L62 56M318 156L338 56" stroke="#000" strokeOpacity=".12" strokeWidth="2" />
      </g>
      {/* col côtelé */}
      {view === "back" ? (
        <path d="M140 28C160 38 240 38 260 28" stroke="#000" strokeOpacity=".25" strokeWidth="7" fill="none" />
      ) : (
        <path d="M140 28C158 48 242 48 260 28C246 64 154 64 140 28Z" fill="#000" fillOpacity=".22" />
      )}
      <path d="M140 28C158 48 242 48 260 28" stroke="#fff" strokeOpacity=".12" strokeWidth="2" fill="none" />
    </svg>
  );
}
