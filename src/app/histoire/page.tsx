import { recits } from "@/lib/recits";
import { TexteRecit } from "@/components/TexteRecit";
import Link from "next/link";
import { Story } from "@/components/home/Story";
import { FadeUp, WordReveal } from "@/components/home/Reveal";
import { Logo } from "@/components/Logo";
import { ParallaxBand } from "@/components/home/ParallaxBand";

export const metadata = { title: "Notre héritage", description: "L'histoire de BENIN HÉRITAGE : le point, les reliefs, la transmission. Abomey, Agojie, Ganvié, Tata somba." };

const TIMELINE = [
  ["1625", "Fondation du royaume du Danxomè sur le plateau d'Abomey."],
  ["XVIIe–XIXe s.", "Douze rois se succèdent ; chacun bâtit son palais et fait sculpter ses bas-reliefs."],
  ["1894", "Fin de l'indépendance du royaume, sous l'occupation coloniale française."],
  ["1960", "Le Dahomey accède à l'indépendance le 1er août."],
  ["1975", "Le pays prend le nom de République du Bénin."],
  ["1985", "Les palais royaux d'Abomey sont inscrits au patrimoine mondial de l'UNESCO."],
  ["2021", "Restitution par la France de 26 trésors royaux d'Abomey au Bénin."],
  ["2026", "BENIN HÉRITAGE : le patrimoine se porte."],
];

export default function Histoire() {
  return (
    <>
      <section className="grain relative flex min-h-svh flex-col justify-end overflow-hidden px-5 pb-16 pt-40 md:px-10">
        <div className="dot-grid absolute inset-0 text-noir/[0.06]" />
        <p className="eyebrow relative text-ocre">Notre héritage</p>
        <h1 className="display relative mt-6 text-[16vw] leading-[0.82] md:text-[11vw]">
          Une marque<br />née d&apos;un point.
        </h1>
        <p className="relative mt-10 max-w-xl text-noir/70">
          BENIN HÉRITAGE célèbre le patrimoine béninois à travers une expression contemporaine : une marque de streetwear culturel premium.
        </p>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10">
        <WordReveal className="display max-w-6xl text-[clamp(1.5rem,7.8vw,4.5rem)] leading-[1.02]" text="Transmettre l'histoire, l'art et l'identité du Bénin à travers des vêtements contemporains." />
      </section>

      <Story />

      <section id="recits" className="mx-auto max-w-5xl scroll-mt-24 px-5 py-20 md:px-10">
        <p className="eyebrow text-ocre">Notre patrimoine</p>
        <h2 className="display mt-3 text-4xl md:text-6xl">Les récits des créations</h2>
        <div className="mt-10 divide-y divide-line border-y border-line">
          {Object.entries(recits).map(([id, recit]) => (
            <details key={id} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold hover:text-ocre md:text-2xl">
                {recit.titre}
                <span aria-hidden="true" className="text-2xl text-ocre group-open:rotate-45">+</span>
              </summary>
              <div className="pb-8 md:text-lg">
                <TexteRecit recit={recit} />
              </div>
            </details>
          ))}
        </div>
      </section>

      <ParallaxBand />

      <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10">
        <FadeUp>
          <p className="eyebrow text-ocre">Repères</p>
          <h2 className="display mt-3 text-4xl md:text-6xl">Une histoire en dates</h2>
        </FadeUp>
        <ol className="mt-14 divide-y divide-line border-y border-line">
          {TIMELINE.map(([y, t], i) => (
            <FadeUp key={y} delay={i * 0.03}>
              <li className="grid gap-2 py-7 md:grid-cols-12">
                <span className="display text-3xl text-ocre md:col-span-3">{y}</span>
                <span className="text-noir/75 md:col-span-8 md:text-lg">{t}</span>
              </li>
            </FadeUp>
          ))}
        </ol>
        <p className="mt-6 text-xs text-noir/40">Les motifs BENIN HÉRITAGE proposent une lecture graphique de ces références, jamais une reproduction.</p>
      </section>

      <section className="bg-ivoire py-28 text-noir">
        <div className="mx-auto flex max-w-[1600px] flex-col items-center px-5 text-center md:px-10">
          <Logo className="w-56 text-noir" />
          <p className="mt-10 max-w-lg text-noir/70">Identité visuelle conçue par @Mr_Francegbe : conserver l&apos;ADN du logo, le professionnaliser, le déployer comme un système.</p>
          <Link href="/boutique" className="btn btn-dark mt-10">Porter l&apos;héritage</Link>
        </div>
      </section>
    </>
  );
}
