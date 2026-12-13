import { LOGO_BENIN_PATH, LOGO_BENIN_VIEWBOX, LOGO_HERITAGE_PATH, LOGO_VIEWBOX } from "@/lib/logo-paths";

type Props = {
  variant?: "stacked" | "benin";
  className?: string;
  title?: string;
};

/**
 * Logo officiel (tracé vectoriel de la charte). Strictement noir ou blanc :
 * la couleur suit `currentColor` — utiliser text-noir ou text-ivoire uniquement.
 * Ne jamais déformer, pivoter, recolorer ni ajouter d'effet (charte p.14).
 */
export function Logo({ variant = "stacked", className, title = "BENIN HÉRITAGE" }: Props) {
  return (
    <svg
      viewBox={variant === "stacked" ? LOGO_VIEWBOX : LOGO_BENIN_VIEWBOX}
      className={className}
      fill="currentColor"
      fillRule="evenodd"
      role="img"
      aria-label={title}
      preserveAspectRatio="xMidYMid meet"
    >
      <path d={LOGO_BENIN_PATH} />
      {variant === "stacked" && <path d={LOGO_HERITAGE_PATH} />}
    </svg>
  );
}
