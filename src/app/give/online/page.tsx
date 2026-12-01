import type { Metadata } from "next";
import { T } from "@/components/Sheet";
import { Eyebrow } from "@/components/Hero";
import { ShelbyForm } from "@/components/ShelbyForm";
import { text } from "@/lib/content";
import { shelby } from "@/lib/site";

const P = "20-give-online";
export const metadata: Metadata = { title: text(P, 2), description: text(P, 3) };

/** Online giving runs through the church's Shelby Next giving form (docs/DECISIONS.md, "Shelby Next"). */
export default function GiveOnline() {
  return (
    <>
      <section className="bg-gradient-to-br from-purple-950 via-purple-950 to-purple-800 text-white">
        <div className="mx-auto flex max-w-site flex-col gap-4 px-gutter pb-32 pt-14 md:pb-36 md:pt-20">
          <Eyebrow light>
            <T page={P} n={1} />
          </Eyebrow>
          <T page={P} n={2} as="h1" className="h-display" />
          <T page={P} n={3} as="p" className="max-w-[44ch] text-lg text-white/85" />
        </div>
      </section>

      {/* Shelby's form draws its own card. */}
      <section className="relative z-10 mx-auto -mt-28 max-w-[700px] px-gutter pb-12">
        <ShelbyForm formId={shelby.givingFormId} title={text(P, 2)} />
      </section>
    </>
  );
}
