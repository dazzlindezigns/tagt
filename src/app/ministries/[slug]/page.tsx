import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { T } from "@/components/Sheet";
import { Hero, Eyebrow } from "@/components/Hero";
import { ButtonLink } from "@/components/Button";
import { Icon } from "@/components/Icons";
import { MinistryForm } from "@/components/Forms";
import { MinistryCards } from "@/components/MinistryCards";
import { ServiceTimesCard } from "@/components/ServiceTimesCard";
import { PlanVisitBand } from "@/components/PlanVisitBand";
import { hasRow, isMissing, sheetAttrs, text } from "@/lib/content";
import { MINISTRIES, findMinistry, ministryLine, ministryName } from "@/lib/ministries";

export function generateStaticParams() {
  return MINISTRIES.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const m = findMinistry((await params).slug);
  return m ? { title: ministryName(m), description: ministryLine(m) || undefined } : {};
}

/** The first sentence is set large, the rest as body text. */
function Story({ words }: { words: string }) {
  const paras = words.split(/\n+/);
  const [first, ...rest] = paras;
  const m = first.match(/^(.+?[.!?])(\s+.*)?$/);
  const lead = m ? m[1] : first;
  const tail = m?.[2]?.trim();
  return (
    <>
      <p className="font-serif text-[clamp(1.5rem,2.6vw,2rem)] font-medium leading-snug text-purple-800">{lead}</p>
      {tail && <p>{tail}</p>}
      {rest.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </>
  );
}

export default async function MinistryPage({ params }: { params: Promise<{ slug: string }> }) {
  const m = findMinistry((await params).slug);
  if (!m) notFound();
  const S = m.section;
  const others = MINISTRIES.filter((o) => o.slug !== m.slug).slice(0, 6);
  const facts = [
    { n: 3, label: "When", icon: "book" as const },
    { n: 4, label: "Led by", icon: "people" as const },
  ];

  return (
    <>
      <Hero photo={{ page: S, n: 6 }} tall>
        <Eyebrow light>
          <Link href="/ministries" className="hover:underline">{text("4-ministries", 1)}</Link>
        </Eyebrow>
        <T page={S} n={1} as="h1" className="h-display" />
        <T page={S} n={2} as="p" className="max-w-[44ch] text-xl text-white/85" />
        {/* Meeting time and leaders show here once the team has filled them in. */}
        <div className="flex flex-wrap gap-2">
          {facts.map((f) =>
            isMissing(S, f.n) ? null : (
              <span key={f.n} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm backdrop-blur">
                <Icon name={f.icon} className="h-4 w-4 text-gold-light" />
                <span className="text-white/70">{f.label}:</span> {text(S, f.n)}
              </span>
            ),
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-3">
          <ButtonLink href="#join">{text(S, 7)}</ButtonLink>
          <ButtonLink href="/visit" variant="outline-light">
            {text("0-every-page", 10)}
          </ButtonLink>
        </div>
      </Hero>

      <section className="mx-auto grid max-w-site gap-12 px-gutter py-16 md:grid-cols-[1.4fr_1fr] md:py-20">
        <div className="flex min-w-0 flex-col gap-5 text-lg leading-relaxed text-ink/85">
          <Eyebrow>{ministryName(m)}</Eyebrow>
          <div className="h-1 w-16 rounded-full bg-gold" aria-hidden="true" />
          <T page={S} n={5} as="div" className="flex flex-col gap-5">
            {(w) => <Story words={w} />}
          </T>
          {hasRow(S, 9) && <T page={S} n={9} as="p" className="font-serif text-xl italic text-purple-600" />}
        </div>
        <ServiceTimesCard
          extra={facts.map((f) =>
            isMissing(S, f.n) ? (
              <T key={f.n} page={S} n={f.n} as="p" />
            ) : (
              <div key={f.n} className="flex items-start gap-3 rounded-2xl bg-cream-card p-4">
                <Icon name={f.icon} className="mt-0.5 h-5 w-5 shrink-0 text-purple-800" strokeWidth={1.6} />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-ink">{f.label}</div>
                  <T page={S} n={f.n} as="p" className="font-medium text-purple-800" />
                </div>
              </div>
            ),
          )}
        />
      </section>

      <section id="join" className="scroll-mt-24 px-gutter pb-16 md:pb-20">
        <div className="mx-auto grid max-w-site overflow-hidden rounded-3xl shadow-card md:grid-cols-[1fr_1.3fr]">
          <div className="relative isolate flex flex-col justify-center gap-4 overflow-hidden bg-gradient-to-br from-purple-950 to-purple-800 p-8 text-white md:p-12">
            <div className="pointer-events-none absolute -bottom-16 -left-16 -z-10 h-56 w-56 rounded-full bg-gold/20 blur-3xl" aria-hidden="true" />
            <Eyebrow light>{ministryName(m)}</Eyebrow>
            <T page={S} n={7} as="h2" className="font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-semibold leading-tight" />
            {ministryLine(m) && <p className="text-lg text-white/80">{ministryLine(m)}</p>}
          </div>
          <div className="bg-white p-6 md:p-10">
            <MinistryForm ministry={m.slug} sendLabel={text(S, 8)} sheetAttrs={sheetAttrs(S, 8)} />
          </div>
        </div>
      </section>

      <section className="bg-purple-100/50">
        <div className="mx-auto max-w-site px-gutter py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <h2 className="h-section">{text("0-every-page", 33)}</h2>
            <Link href="/ministries" className="inline-flex items-center gap-2 text-sm font-semibold text-purple-800 hover:underline">
              {text("0-every-page", 3)} <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          <MinistryCards items={others} />
        </div>
      </section>

      <PlanVisitBand />
    </>
  );
}
