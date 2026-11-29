import Link from "next/link";
import { Photo } from "./Sheet";
import { Icon } from "./Icons";
import { text } from "@/lib/content";
import { ministryName, ministrySummary, type Ministry } from "@/lib/ministries";

/** Photo cards linking to ministry pages. */
export function MinistryCards({ items }: { items: readonly Ministry[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((m) => (
        <li key={m.slug}>
          <Link
            href={`/ministries/${m.slug}`}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-cream-line bg-cream-card shadow-card transition hover:-translate-y-0.5 hover:border-gold"
          >
            <Photo page={m.section} n={6} className="aspect-[16/10] w-full" />
            <span className="flex flex-1 flex-col gap-2 p-5">
              <span className="font-serif text-xl font-semibold text-purple-800">{ministryName(m)}</span>
              {ministrySummary(m) && <span className="line-clamp-2 text-sm text-sub">{ministrySummary(m)}</span>}
              <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-purple-800 group-hover:underline">
                {text("4-ministries", 17)} <Icon name="arrow" className="h-4 w-4" />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
