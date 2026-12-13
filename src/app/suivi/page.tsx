import { TrackForm } from "@/components/account/TrackForm";

export const metadata = { title: "Suivi de commande" };

export default function Suivi() {
  return (
    <div className="mx-auto min-h-[80vh] max-w-[1000px] px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <p className="eyebrow text-ocre">Suivi</p>
      <h1 className="display mt-3 text-5xl md:text-7xl">Où est ma commande ?</h1>
      <p className="mt-4 max-w-lg text-sm text-ivoire/60">Saisissez votre numéro de commande (ex. BH-2026-1001) et l&apos;e-mail utilisé lors de l&apos;achat. Connecté ? Retrouvez tout dans votre compte.</p>
      <TrackForm />
    </div>
  );
}
