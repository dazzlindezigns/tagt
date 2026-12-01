"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "./Icons";
import type { CalendarItem } from "@/lib/calendar";

const KIND_COLOR: Record<string, string> = { prayer: "bg-gold", worship: "bg-purple-800", bible: "bg-purple-600", event: "bg-[#B4446C]" };
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Month calendar. Tap a day to see what's happening and open the event page. */
export function Calendar({
  items,
  today,
  eventsLabel,
  eventsLabelAttrs,
}: {
  items: CalendarItem[];
  today: string;
  eventsLabel: string;
  eventsLabelAttrs: Record<string, string | number>;
}) {
  const [ym, setYm] = useState(today.slice(0, 7));
  const [picked, setPicked] = useState(today);
  const [year, month] = ym.split("-").map(Number);
  const byDate = useMemo(() => {
    const m = new Map<string, CalendarItem[]>();
    items.forEach((i) => m.set(i.date, [...(m.get(i.date) ?? []), i]));
    return m;
  }, [items]);

  const first = new Date(Date.UTC(year, month - 1, 1));
  const start = first.getUTCDay();
  const daysIn = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(start).fill(null), ...Array.from({ length: daysIn }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const label = first.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const shift = (d: number) => {
    const t = new Date(Date.UTC(year, month - 1 + d, 1));
    setYm(t.toISOString().slice(0, 7));
  };
  const legend = Array.from(new Map(items.map((i) => [i.kind, i.kind === "event" ? eventsLabel : i.title])).entries());
  const dayItems = byDate.get(picked) ?? [];
  const pickedLabel = new Date(picked + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });

  return (
    <div className="rounded-2xl border border-cream-line bg-cream-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" onClick={() => shift(-1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-purple-100" aria-label="Previous month">
          <Icon name="chevL" className="h-5 w-5 text-purple-800" />
        </button>
        <h3 className="font-serif text-xl font-semibold text-purple-800" aria-live="polite">{label}</h3>
        <button type="button" onClick={() => shift(1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-purple-100" aria-label="Next month">
          <Icon name="chevR" className="h-5 w-5 text-purple-800" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-xs tabular-nums">
        {DAYS.map((d) => (
          <div key={d} className="pb-2 font-semibold text-sub">{d}</div>
        ))}
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const iso = `${ym}-${String(d).padStart(2, "0")}`;
          const evs = byDate.get(iso) ?? [];
          const kinds = Array.from(new Set(evs.map((e) => e.kind)));
          const isToday = iso === today;
          const isPicked = iso === picked;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setPicked(iso)}
              aria-pressed={isPicked}
              aria-label={`${iso}${evs.length ? ": " + evs.map((e) => e.title).join(", ") : ""}`}
              className="flex flex-col items-center gap-1 rounded-lg py-1 hover:bg-purple-100/60"
            >
              <span
                className={`grid h-8 w-8 place-items-center rounded-full text-sm ${
                  isToday ? "bg-purple-800 font-semibold text-white" : isPicked ? "ring-2 ring-gold text-ink" : "text-ink"
                }`}
              >
                {d}
              </span>
              <span className="flex h-1.5 gap-0.5">
                {kinds.map((k) => (
                  <span key={k} className={`h-1.5 w-1.5 rounded-full ${KIND_COLOR[k] ?? "bg-sub"}`} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t border-cream-line pt-4" aria-live="polite">
        <p className="text-sm font-semibold text-purple-800">{pickedLabel}</p>
        {dayItems.length > 0 && (
          <ul className="mt-2 flex flex-col gap-1.5">
            {dayItems.map((e, i) => (
              <li key={`${e.slug}-${i}`}>
                <Link href={`/events/${e.slug}`} className="group flex items-center gap-2 text-sm">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${KIND_COLOR[e.kind] ?? "bg-sub"}`} />
                  <span className="font-medium text-ink group-hover:underline">{e.title}</span>
                  <span className="text-sub">· {e.time}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-sub">
        {legend.map(([k, t]) => (
          <li key={k} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${KIND_COLOR[k] ?? "bg-sub"}`} /> <span {...(k === "event" ? eventsLabelAttrs : {})}>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
