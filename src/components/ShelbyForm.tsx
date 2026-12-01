"use client";

import { useEffect, useRef } from "react";

/**
 * A Shelby Next (ministryforms.net) form: online giving and event sign-ups.
 * Shelby's own embed script finds its <script> tag and puts the form's iframe right after it,
 * so payment details go straight to Shelby and never touch this website.
 */
export function ShelbyForm({ formId, title, className = "" }: { formId: string; title: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || !/^[0-9a-f-]{36}$/i.test(formId)) return;
    const script = document.createElement("script");
    script.src = `https://forms.ministryforms.net/embed.aspx?formId=${formId}`;
    script.async = true;
    el.appendChild(script);
    // Name the iframe for screen readers once Shelby adds it.
    const watch = new MutationObserver(() => el.querySelector("iframe")?.setAttribute("title", title));
    watch.observe(el, { childList: true });
    return () => {
      watch.disconnect();
      el.replaceChildren();
    };
  }, [formId, title]);

  return <div ref={box} className={`min-h-[640px] w-full ${className}`} />;
}
