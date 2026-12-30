import type { Recit } from "@/lib/recits";

export function TexteRecit({ recit }: { recit: Recit }) {
  return (
    <div className="max-w-prose space-y-4 leading-relaxed text-noir/80">
      <p className="font-bold text-noir">{recit.accroche}</p>
      {recit.paragraphes.map((texte) => <p key={texte}>{texte}</p>)}
      <p className="font-bold text-noir">{recit.conclusion}</p>
      <p className="text-sm">
        BENIN HERITAGE{recit.signature === "courte" ? "." : recit.signature === "ligne"
          ? " — Porte ton histoire. Vis ta culture."
          : <><br /><em>Porte ton histoire. Vis ta culture.</em></>}
      </p>
    </div>
  );
}
