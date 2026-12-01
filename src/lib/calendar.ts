import { SERVICES, austinToday, occurrences, type Occurrence } from "./services";
import { eventDays, eventSlug, eventTime, shelbyEvents, type ShelbyEvent } from "./shelby";

/** The Events page: weekly services (from the content sheet) plus church events (from Shelby Next). */
export type CalendarItem = { date: string; kind: string; title: string; time: string; slug: string };

export function addDays(iso: string, days: number) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function shiftMonths(iso: string, m: number) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + m, 1);
  return d.toISOString().slice(0, 10);
}

const serviceStart = (kind: string) => {
  const s = SERVICES.find((x) => x.key === kind);
  return s ? `${String(s.hour).padStart(2, "0")}:${String(s.minute).padStart(2, "0")}` : "00:00";
};

export function eventOccurrence(e: ShelbyEvent): Occurrence {
  return {
    id: `event-${e.instanceId}`,
    date: e.startDate,
    title: e.title,
    time: eventTime(e),
    line: e.description.split("\n")[0] ?? "",
    kind: "event",
    slug: eventSlug(e),
    signup: Boolean(e.formId),
  };
}

export async function eventsPageData(now = new Date()) {
  const today = austinToday(now);
  const from = shiftMonths(today, -2);
  const to = shiftMonths(today, 7);
  const events = await shelbyEvents(from, to);

  const calendar: CalendarItem[] = [
    ...occurrences(from, to).map(({ date, kind, title, time, slug }) => ({ date, kind, title, time, slug })),
    ...events.flatMap((e) => eventDays(e).map((date) => ({ date, kind: "event", title: e.title, time: eventTime(e), slug: eventSlug(e) }))),
  ];

  // The list: every church event in the next 90 days (a repeating event once, at its next date),
  // plus the next date of each weekly service.
  const soon = addDays(today, 90);
  const seen = new Set<number>();
  const upcomingEvents = events.filter((e) => {
    const last = eventDays(e).at(-1) ?? e.startDate;
    if (last < today || e.startDate > soon || seen.has(e.eventId)) return false;
    seen.add(e.eventId);
    return true;
  });
  const nextServices = SERVICES.flatMap((s) => occurrences(today, addDays(today, 7)).find((o) => o.kind === s.key) ?? []);
  const list = [
    ...nextServices.map((o) => ({ o, key: o.date + serviceStart(o.kind) })),
    ...upcomingEvents.map((e) => ({ o: eventOccurrence(e), key: (e.startDate < today ? today : e.startDate) + (e.startTime || "00:00") })),
  ]
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((x) => x.o)
    .slice(0, 12);

  return { today, calendar, list };
}
