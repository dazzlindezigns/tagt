import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { T } from "@/components/Sheet";
import { Hero, Eyebrow } from "@/components/Hero";
import { ButtonLink } from "@/components/Button";
import { Icon } from "@/components/Icons";
import { IconCard } from "@/components/IconCard";
import { PlanVisitBand } from "@/components/PlanVisitBand";
import { ShelbyForm } from "@/components/ShelbyForm";
import { text } from "@/lib/content";
import { SERVICES, austinToday, findService, nextDates, type Service } from "@/lib/services";
import { address, mapsEmbed, mapsLink } from "@/lib/site";
import { eventDays, eventIcsUrl, eventIdFromSlug, eventTime, shelbyEventDates, type ShelbyEvent } from "@/lib/shelby";

const P = "19-event-page";
const E = "0-every-page";
const V = "3-visit-us";
// Church events come from Shelby Next; check for changes every 15 minutes.
export const revalidate = 900;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

/** A Shelby event page: its dates from today on (or its last date, if it's over). */
async function churchEvent(slug: string) {
  const id = eventIdFromSlug(slug);
  if (id === null) return null;
  const today = austinToday();
  const all = await shelbyEventDates(id, today);
  if (!all.length) return null;
  const upcoming = all.filter((e) => (eventDays(e).at(-1) ?? e.startDate) >= today);
  return { main: upcoming[0] ?? all[all.length - 1], upcoming };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const s = findService(slug);
  if (s) return { title: text(E, s.rows.name), description: text(E, s.rows.line) };
  const ev = await churchEvent(slug);
  return ev ? { title: ev.main.title, description: ev.main.description.split("\n")[0] || text("6-events", 3) } : {};
}

function parts(iso: string) {
  const d = new Date(iso + "T12:00:00Z");
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
  return { mon: f({ month: "short" }).toUpperCase(), day: d.getUTCDate(), weekday: f({ weekday: "long" }) };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const s = findService(slug);
  if (s) return <ServicePage s={s} />;
  const ev = await churchEvent(slug);
  if (!ev) notFound();
  return <ChurchEventPage main={ev.main} upcoming={ev.upcoming} />;
}

function ServicePage({ s }: { s: Service }) {
  const dates = nextDates(s, 6);
  const a = address();
  return (
    <>
      <Hero photo={{ page: "6-events", n: 4 }} tall>
        <Link href="/events" className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-gold-light hover:underline">
          <Icon name="chevL" className="h-4 w-4" /> <T page={P} n={1} />
        </Link>
        <Eyebrow light>{text(E, s.rows.day)}</Eyebrow>
        <h1 className="h-display">{text(E, s.rows.name)}</h1>
        <p className="inline-flex items-center gap-3 self-start rounded-full border border-white/20 bg-white/10 px-5 py-2 font-serif text-2xl text-gold-light backdrop-blur">
          {text(E, s.rows.time)}
        </p>
        <p className="max-w-[50ch] text-lg text-white/85">{text(E, s.rows.line)}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <ButtonLink href={`/events/${s.slug}/calendar.ics`} arrow={false}>
            <Icon name="book" className="h-4 w-4" /> <T page={P} n={3} />
          </ButtonLink>
          <ButtonLink href={mapsLink()} external variant="outline-light">
            {text(P, 5)}
          </ButtonLink>
        </div>
      </Hero>

      <section className="mx-auto max-w-site px-gutter py-16 md:py-20">
        <T page={P} n={2} as="h2" className="h-section mb-8" />
        {dates.length ? (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {dates.map((d, i) => (
              <Tile key={d.id} iso={d.date} time={d.time} first={i === 0} />
            ))}
          </ul>
        ) : (
          <T page={P} n={8} as="p" className="text-sub" />
        )}
        {dates.length > 0 && <T page={P} n={8} className="hidden" data-sheet-hidden="when-no-dates" />}
      </section>

      <section className="px-gutter pb-16 md:pb-20">
        <div className="mx-auto grid max-w-site overflow-hidden rounded-3xl border border-cream-line bg-cream-card shadow-card md:grid-cols-[1fr_1.3fr]">
          <div className="flex flex-col justify-center gap-4 p-8 md:p-10">
            <T page={P} n={4} as="h2" className="h-section" />
            <p className="flex items-start gap-3 text-lg text-purple-800">
              <Icon name="pin" className="mt-1 h-6 w-6 shrink-0" />
              <span>
                {text(E, 23)}
                <br />
                {a.street}
                <br />
                {a.cityLine}
              </span>
            </p>
            {text(V, 5) && <p className="text-sm leading-relaxed text-sub">{text(V, 5)}</p>}
            <ButtonLink href={mapsLink()} external variant="purple" className="self-start">
              <T page={P} n={5} />
            </ButtonLink>
          </div>
          <iframe title={`Map: ${a.oneLine}`} src={mapsEmbed()} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full md:h-full md:min-h-[340px]" />
        </div>
      </section>

      <FirstTimeHere />

      {/* Sign-up rows: used on Shelby events that have a sign-up form (see ChurchEventPage). Kept here, hidden, so the content sheet pictures can number them. */}
      <div className="mx-auto max-w-site px-gutter">
        <T page={P} n={6} className="hidden" data-sheet-hidden="signup-events-only" />
        <T page={P} n={7} className="hidden" data-sheet-hidden="signup-events-only" />
      </div>

      <PlanVisitBand />
    </>
  );
}

const longDate = (iso: string) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });

function FirstTimeHere() {
  return (
    <section className="bg-purple-100/50">
      <div className="mx-auto max-w-site px-gutter py-16">
        <Eyebrow className="mb-6 text-center">{text(V, 11)}</Eyebrow>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          <IconCard page={V} title={12} body={13} icon="smile" />
          <IconCard page={V} title={14} body={15} icon="music" />
          <IconCard page={V} title={16} body={17} icon="book" />
          <IconCard page={V} title={18} body={19} icon="heart" />
        </div>
      </div>
    </section>
  );
}

function Tile({ iso, time, first }: { iso: string; time: string; first: boolean }) {
  const p = parts(iso);
  return (
    <li
      className={`flex flex-col items-center gap-1 rounded-2xl border px-3 py-6 text-center shadow-card ${
        first ? "border-purple-800 bg-purple-800 text-white" : "border-cream-line bg-cream-card"
      }`}
    >
      <span className={`text-xs font-bold tracking-[0.14em] ${first ? "text-gold-light" : "text-gold-ink"}`}>{p.mon}</span>
      <span className={`font-serif text-4xl font-semibold leading-none tabular-nums ${first ? "text-white" : "text-purple-800"}`}>{p.day}</span>
      <span className={`mt-1 text-sm ${first ? "text-white/80" : "text-sub"}`}>{p.weekday}</span>
      <span className={`text-sm font-semibold tabular-nums ${first ? "text-white" : "text-purple-800"}`}>{time}</span>
    </li>
  );
}

/** A church event from Shelby Next. Staff edit the title, dates, description, picture, and sign-up form in Shelby. */
function ChurchEventPage({ main, upcoming }: { main: ShelbyEvent; upcoming: ShelbyEvent[] }) {
  const signupText = main.formButtonText || text(P, 7);
  const paragraphs = main.description.split("\n").filter(Boolean);
  return (
    <>
      <Hero photo={{ page: "6-events", n: 4 }} tall>
        <Link href="/events" className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-gold-light hover:underline">
          <Icon name="chevL" className="h-4 w-4" /> <T page={P} n={1} />
        </Link>
        <Eyebrow light>{longDate(main.startDate)}</Eyebrow>
        <h1 className="h-display">{main.title}</h1>
        <p className="inline-flex items-center gap-3 self-start rounded-full border border-white/20 bg-white/10 px-5 py-2 font-serif text-2xl text-gold-light backdrop-blur">
          {eventTime(main)}
        </p>
        {paragraphs[0] && <p className="max-w-[50ch] text-lg text-white/85">{paragraphs[0]}</p>}
        <div className="mt-2 flex flex-wrap gap-3">
          {main.formId && upcoming.length > 0 && (
            <ButtonLink href="#signup" variant="gold">
              {signupText}
            </ButtonLink>
          )}
          {upcoming.length > 0 && (
            <ButtonLink href={eventIcsUrl(main)} external arrow={false} variant={main.formId ? "outline-light" : "gold"}>
              <Icon name="book" className="h-4 w-4" /> <T page={P} n={3} />
            </ButtonLink>
          )}
        </div>
      </Hero>

      {(paragraphs.length > 1 || main.imageUrl) && (
        <section className="mx-auto grid max-w-site items-start gap-10 px-gutter pt-16 md:grid-cols-[1.2fr_1fr] md:pt-20">
          <div className="flex flex-col gap-4 text-lg leading-relaxed text-ink">
            {paragraphs.slice(1).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          {main.imageUrl && (
            // Shelby hosts event pictures; shown as-is so staff can change them in Shelby.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={main.imageUrl} alt={main.title} className="w-full rounded-3xl border border-cream-line object-cover shadow-card" />
          )}
        </section>
      )}

      <section className="mx-auto max-w-site px-gutter py-16 md:py-20">
        <T page={P} n={2} as="h2" className="h-section mb-8" />
        {upcoming.length ? (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {upcoming.slice(0, 6).map((e, i) => (
              <Tile key={e.instanceId} iso={e.startDate} time={eventTime(e)} first={i === 0} />
            ))}
          </ul>
        ) : (
          <T page={P} n={8} as="p" className="text-sub" />
        )}
      </section>

      {main.formId && upcoming.length > 0 && (
        <section id="signup" className="scroll-mt-24 px-gutter pb-16 md:pb-20">
          <div className="mx-auto flex max-w-[760px] flex-col gap-5">
            <T page={P} n={6} as="h2" className="h-section" />
            <ShelbyForm formId={main.formId} title={`${text(P, 6)}: ${main.title}`} />
          </div>
        </section>
      )}

      <FirstTimeHere />
      <PlanVisitBand />
    </>
  );
}
