export function Marquee({ items, className = "" }: { items: string[]; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={`relative overflow-hidden border-y border-line py-5 ${className}`}>
      <div className="flex w-max animate-marquee gap-12 pr-12 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} className="display flex items-center gap-12 text-2xl md:text-4xl">
            {t}
            <span className="inline-block h-3 w-3 rounded-full bg-ocre" />
          </span>
        ))}
      </div>
    </div>
  );
}
