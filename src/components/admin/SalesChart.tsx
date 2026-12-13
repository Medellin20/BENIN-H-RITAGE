"use client";
import { useState } from "react";
import { formatPrice } from "@/lib/format";

/** Histogramme du chiffre d'affaires journalier (SVG, sans dépendance). */
export function SalesChart({ data }: { data: { day: string; revenue: number; orders: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.revenue));
  const W = 900, H = 220, gap = 4;
  const bw = W / data.length - gap;
  const h = hover != null ? data[hover] : null;
  return (
    <div>
      <p className="mb-3 h-5 text-sm">
        {h ? <><span className="font-mono text-ivoire/60">{new Date(h.day).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}</span> · {formatPrice(h.revenue)} · {h.orders} commande{h.orders > 1 ? "s" : ""}</> : <span className="text-ivoire/40">Survolez une barre</span>}
      </p>
      <svg viewBox={`0 0 ${W} ${H + 20}`} className="w-full" role="img" aria-label="Chiffre d'affaires par jour sur 30 jours">
        <line x1="0" x2={W} y1={H} y2={H} stroke="rgba(244,240,232,.15)" />
        {data.map((d, i) => {
          const bh = Math.max(d.revenue ? 3 : 1, (d.revenue / max) * (H - 10));
          return (
            <g key={d.day} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={i * (bw + gap)} y={0} width={bw + gap} height={H} fill="transparent" />
              <rect x={i * (bw + gap)} y={H - bh} width={bw} height={bh} fill={hover === i ? "#C58B2A" : d.revenue ? "#F4F0E8" : "rgba(244,240,232,.15)"} />
              {i % 5 === 0 && (
                <text x={i * (bw + gap)} y={H + 16} fontSize="11" fill="rgba(244,240,232,.45)" fontFamily="monospace">
                  {d.day.slice(8, 10)}/{d.day.slice(5, 7)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
