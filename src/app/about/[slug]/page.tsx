import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { T, Photo } from "@/components/Sheet";
import { Hero, Eyebrow } from "@/components/Hero";
import { ButtonLink } from "@/components/Button";
import { Icon } from "@/components/Icons";
import { ServiceCards } from "@/components/ServiceCards";
import { PlanVisitBand } from "@/components/PlanVisitBand";
import { text } from "@/lib/content";
import { ABOUT_PAGES } from "@/lib/about";

const ABOUT = "2-about";
const find = (slug: string) => ABOUT_PAGES.find((p) => p.slug === slug);

export function generateStaticParams() {
  return ABOUT_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = find((await params).slug);
  return p ? { title: text(ABOUT, p.title), description: text(ABOUT, p.line) } : {};
}

export default async function AboutSubpage({ params }: { params: Promise<{ slug: string }> }) {
  const page = find((await params).slug);
  if (!page) notFound();
  const S = page.section;
  return (
    <>
      <Hero photo={{ page: S, n: 1 }} tall overlap>
        <Eyebrow light>
          <Link href="/about" className="hover:underline">{text(ABOUT, 1)}</Link>
        </Eyebrow>
        <h1 className="h-display">{text(ABOUT, page.title)}</h1>
      </Hero>

      {/* The short line from the About box, set as a statement card on the hero's edge. */}
      <section className="relative z-10 mx-auto -mt-20 max-w-[880px] px-gutter md:-mt-24">
        <div className="flex flex-col items-center gap-5 rounded-3xl border border-cream-line bg-cream-card px-8 py-12 text-center shadow-card md:px-14">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-purple-100 text-purple-800">
            <Icon name={page.icon} className="h-7 w-7" strokeWidth={1.4} />
          </span>
          <p className="max-w-[30ch] font-serif text-[clamp(1.6rem,3vw,2.3rem)] font-medium leading-snug text-purple-800">{text(ABOUT, page.line)}</p>
          <div className="h-1 w-16 rounded-full bg-gold" aria-hidden="true" />
          <T page={S} n={2} as="div" className="flex max-w-[60ch] flex-col gap-4 text-left text-lg leading-relaxed text-ink/85">
            {(w) =>
              w.split(/\n+/).map((para, i) =>
                // A paragraph that opens with a quotation mark is Scripture: set it as a quote.
                para.startsWith("\u201c") ? (
                  <blockquote key={i} className="border-l-4 border-gold pl-5 font-serif text-xl italic leading-relaxed text-purple-800">
                    {para}
                  </blockquote>
                ) : (
                  <p key={i}>{para}</p>
                ),
              )
            }
          </T>
          <ButtonLink href="/visit" className="mt-2">
            <T page={S} n={3} />
          </ButtonLink>
        </div>
      </section>

      <section className="mx-auto grid max-w-site items-center gap-10 px-gutter py-16 md:grid-cols-2 md:py-20">
        <Photo page={ABOUT} n={9} className="aspect-[4/3] w-full rounded-2xl shadow-card" />
        <div className="flex flex-col gap-4">
          <Eyebrow>{text(ABOUT, 5)}</Eyebrow>
          <h2 className="h-section">{text(ABOUT, 6)}</h2>
          <p className="max-w-[60ch] leading-relaxed text-ink/85">{text(ABOUT, 7)}</p>
        </div>
      </section>

      <section className="bg-purple-100/50">
        <div className="mx-auto max-w-site px-gutter py-16">
          <div className="grid gap-4 md:grid-cols-3">
            {ABOUT_PAGES.map((o) => {
              const current = o.slug === page.slug;
              return (
                <Link
                  key={o.slug}
                  href={`/about/${o.slug}`}
                  aria-current={current ? "page" : undefined}
                  className={`flex flex-col items-center gap-2 rounded-2xl border px-6 py-8 text-center transition ${
                    current ? "border-purple-800 bg-purple-800 text-white" : "border-cream-line bg-cream-card hover:border-gold"
                  }`}
                >
                  <Icon name={o.icon} className={`mb-1 h-10 w-10 ${current ? "text-gold-light" : "text-purple-800"}`} strokeWidth={1.4} />
                  <span className={`font-serif text-xl font-semibold ${current ? "text-white" : "text-purple-800"}`}>{text(ABOUT, o.title)}</span>
                  <span className={`max-w-[30ch] text-sm leading-relaxed ${current ? "text-white/80" : "text-sub"}`}>{text(ABOUT, o.line)}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16">
        <ServiceCards overlap={false} />
      </section>

      <PlanVisitBand />
    </>
  );
}
