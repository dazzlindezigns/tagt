import type { Metadata } from "next";
import { T } from "@/components/Sheet";
import { Hero, Eyebrow } from "@/components/Hero";
import { Headline } from "@/components/Headline";
import { Calendar } from "@/components/Calendar";
import { EventList } from "@/components/EventList";
import { eventsPageData } from "@/lib/calendar";
import { sheetAttrs, text } from "@/lib/content";

const P = "6-events" as const;
export const metadata: Metadata = { title: text(P, 2), description: text(P, 3) };
// Church events come from Shelby Next; check for changes every 15 minutes.
export const revalidate = 900;

export default async function Events() {
  const { today, calendar, list } = await eventsPageData();
  const anySignup = list.some((e) => e.signup);
  return (
    <>
      <Hero photo={{ page: P, n: 4 }}>
        <Eyebrow light>
          <T page={P} n={1} />
        </Eyebrow>
        <Headline page={P} n={2} />
        <T page={P} n={3} as="p" className="max-w-[50ch] text-lg text-white/85" />
      </Hero>

      <section className="mx-auto grid max-w-site gap-10 px-gutter py-14 md:grid-cols-[1fr_1.1fr]">
        <div className="flex min-w-0 flex-col gap-4">
          <T page={P} n={5} as="h2" className="h-section" />
          <Calendar items={calendar} today={today} eventsLabel={text(P, 9)} eventsLabelAttrs={sheetAttrs(P, 9)} />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <T page={P} n={6} as="h2" className="h-section" />
          {list.length ? (
            <EventList items={list} signupLabel={text(P, 7)} signupAttrs={sheetAttrs(P, 7)} />
          ) : (
            <T page={P} n={8} as="p" className="text-sub" />
          )}
          {/* Rows that only show in some cases stay on the page, hidden, so the content sheet pictures can number them. */}
          {!anySignup && <T page={P} n={7} className="hidden" data-sheet-hidden="until-signup-events" />}
          {list.length > 0 && <T page={P} n={8} className="hidden" data-sheet-hidden="when-empty" />}
          {!calendar.some((c) => c.kind === "event") && <T page={P} n={9} className="hidden" data-sheet-hidden="until-church-events" />}
        </div>
      </section>
    </>
  );
}
