import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[80vh] place-items-center px-5 pt-24 text-center">
      <div>
        <span className="mx-auto block h-6 w-6 rounded-full bg-ivoire" />
        <h1 className="display mt-10 text-6xl md:text-8xl">Page introuvable</h1>
        <p className="mt-4 text-ivoire/60">Cette page s&apos;est perdue en chemin.</p>
        <Link href="/" className="btn btn-light mt-10">Retour à l&apos;accueil</Link>
      </div>
    </div>
  );
}
