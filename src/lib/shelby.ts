import { shelby } from "./site";

/**
 * Events from the church's Shelby Next public calendar. Staff add and edit events in Shelby;
 * the website shows them in its own design. Refreshed every 15 minutes.
 * Weekly services are not in Shelby, so the site adds those itself (src/lib/services.ts).
 */
export type ShelbyEvent = {
  instanceId: number;
  eventId: number;
  title: string;
  startDate: string; // YYYY-MM-DD, Austin time
  endDate: string;
  startTime: string; // HH:MM (24h), "" when all day
  endTime: string;
  allDay: boolean;
  description: string; // plain text
  imageUrl: string;
  formId: string; // Shelby sign-up form, "" when none
  formButtonText: string;
  recurring: boolean;
};

type Raw = {
  instanceId: number;
  eventId: number;
  originalTitle?: string;
  title?: string;
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  allDay?: boolean;
  description?: string;
  imageUrl?: string | null;
  formId?: string | null;
  formButtonText?: string | null;
  recurring?: { isRecurring?: boolean };
};

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Shelby descriptions are HTML from its editor; the site shows them as plain paragraphs. */
function plain(html: string) {
  return html
    .replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

function clean(r: Raw): ShelbyEvent | null {
  if (!ISO.test(r.startDate) || !ISO.test(r.endDate) || !Number.isInteger(r.eventId)) return null;
  const allDay = Boolean(r.allDay) || !r.startTime;
  const image = r.imageUrl && /^https:\/\//.test(r.imageUrl) ? r.imageUrl : "";
  const formId = r.formId && /^[0-9a-f-]{36}$/i.test(r.formId) ? r.formId : "";
  return {
    instanceId: r.instanceId,
    eventId: r.eventId,
    title: (r.originalTitle || r.title || "").replace(/\s+/g, " ").trim(),
    startDate: r.startDate,
    endDate: r.endDate < r.startDate ? r.startDate : r.endDate,
    startTime: allDay ? "" : (r.startTime ?? ""),
    endTime: allDay ? "" : (r.endTime ?? ""),
    allDay,
    description: plain(r.description ?? ""),
    imageUrl: image,
    formId,
    formButtonText: (r.formButtonText ?? "").trim(),
    recurring: Boolean(r.recurring?.isRecurring),
  };
}

const unix = (iso: string) => Math.floor(new Date(iso + "T00:00:00-06:00").getTime() / 1000);

/** Events that touch the date range (inclusive). Returns [] if Shelby can't be reached, so pages still load. */
export async function shelbyEvents(fromIso: string, toIso: string): Promise<ShelbyEvent[]> {
  const url = `${shelby.host}/calendar/calendar_public/getEvents/${shelby.calendarId}?sendingSource=fullcalendar&start=${unix(fromIso)}&end=${unix(toIso) + 86400}`;
  try {
    const res = await fetch(url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: unknown = await res.json();
    if (!Array.isArray(data)) throw new Error("unexpected response");
    return data
      .map((r) => clean(r as Raw))
      .filter((e): e is ShelbyEvent => !!e && !!e.title)
      .sort((a, b) => (a.startDate + a.startTime).localeCompare(b.startDate + b.startTime));
  } catch (e) {
    console.error("[shelby] calendar unavailable:", e instanceof Error ? e.message : e);
    return [];
  }
}

/** Web address for an event: /events/<title words>-<Shelby event id>. */
export function eventSlug(e: Pick<ShelbyEvent, "title" | "eventId">) {
  const words = e.title
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return `${words || "event"}-${e.eventId}`;
}

export const eventIdFromSlug = (slug: string) => {
  const m = /-(\d+)$/.exec(slug) ?? /^(\d+)$/.exec(slug);
  return m ? Number(m[1]) : null;
};

function clock(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h)) return "";
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

const short = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** "7:00 PM – 9:00 PM", "All day", or "Dec 18 – Dec 19" for multi-day events. */
export function eventTime(e: ShelbyEvent) {
  const multi = e.endDate !== e.startDate && !(endsOvernight(e));
  if (multi) {
    return e.allDay ? `${short(e.startDate)} – ${short(e.endDate)}` : `${short(e.startDate)}, ${clock(e.startTime)} – ${short(e.endDate)}, ${clock(e.endTime)}`;
  }
  if (e.allDay) return "All day";
  return e.endTime && e.endTime !== e.startTime ? `${clock(e.startTime)} – ${clock(e.endTime)}` : clock(e.startTime);
}

/** A late event that ends after midnight (like a New Year's Eve service) belongs to its start day. */
function endsOvernight(e: ShelbyEvent) {
  if (e.allDay) return false;
  const next = new Date(e.startDate + "T12:00:00Z");
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10) === e.endDate && e.endTime <= "06:00";
}

/** Every calendar day the event covers. */
export function eventDays(e: ShelbyEvent): string[] {
  const out: string[] = [];
  const last = endsOvernight(e) ? e.startDate : e.endDate;
  for (let d = e.startDate; d <= last && out.length < 62; ) {
    out.push(d);
    const t = new Date(d + "T12:00:00Z");
    t.setUTCDate(t.getUTCDate() + 1);
    d = t.toISOString().slice(0, 10);
  }
  return out;
}

/** Shelby's own calendar file for one event (Add to Calendar). */
export const eventIcsUrl = (e: Pick<ShelbyEvent, "eventId">) => `${shelby.host}/calendar/calendar_public/getICSFIle/${e.eventId}`;

/** All dates of one Shelby event, from 4 months back to a year ahead. */
export async function shelbyEventDates(eventId: number, todayIso: string): Promise<ShelbyEvent[]> {
  const d = new Date(todayIso + "T12:00:00Z");
  const back = new Date(d.getTime() - 120 * 86400000).toISOString().slice(0, 10);
  const ahead = new Date(d.getTime() + 365 * 86400000).toISOString().slice(0, 10);
  return (await shelbyEvents(back, ahead)).filter((e) => e.eventId === eventId);
}
