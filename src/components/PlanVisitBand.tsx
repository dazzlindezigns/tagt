import { Eyebrow } from "./Hero";
import { ButtonLink } from "./Button";
import { text } from "@/lib/content";

/** Closing band used on detail pages: the Visit Us invitation, in the Visit Us words. */
export function PlanVisitBand() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-purple-950 via-purple-900 to-purple-800 text-white">
      <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-gold/15 blur-3xl" aria-hidden="true" />
      <div className="mx-auto flex max-w-site flex-col items-start gap-5 px-gutter py-16 md:flex-row md:items-center md:justify-between md:py-20">
        <div className="flex max-w-[620px] flex-col gap-3">
          <Eyebrow light>{text("3-visit-us", 1)}</Eyebrow>
          <h2 className="font-serif text-[clamp(1.9rem,3.5vw,2.8rem)] font-semibold leading-tight">{text("3-visit-us", 2)}</h2>
          <p className="text-lg text-white/85">{text("3-visit-us", 22)}</p>
        </div>
        <ButtonLink href="/visit">{text("0-every-page", 10)}</ButtonLink>
      </div>
    </section>
  );
}
