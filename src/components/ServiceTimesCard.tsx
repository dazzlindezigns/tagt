import { Icon } from "./Icons";
import { ButtonLink } from "./Button";
import { text } from "@/lib/content";
import { SERVICES } from "@/lib/services";

const E = "0-every-page";

/** A compact list of the three weekly services, for page sidebars. */
export function ServiceTimesCard({ extra }: { extra?: React.ReactNode }) {
  return (
    <aside className="flex flex-col gap-5 rounded-3xl border border-cream-line bg-white p-7 shadow-card">
      {extra}
      <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-ink">{text("3-visit-us", 1)}</div>
      <ul className="flex flex-col divide-y divide-cream-line">
        {SERVICES.map((s) => (
          <li key={s.key} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-purple-100 text-purple-800">
              <Icon name={s.icon} className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-lg font-semibold text-purple-800">{text(E, s.rows.name)}</span>
              <span className="block text-sm capitalize text-sub">
                {text(E, s.rows.day).toLowerCase()} · {text(E, s.rows.time)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <ButtonLink href="/visit" variant="purple" className="w-full">
        {text(E, 10)}
      </ButtonLink>
    </aside>
  );
}
