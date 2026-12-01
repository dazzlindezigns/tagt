import { text } from "./content";

/** Settings that are not page copy. These move to the `settings` table with the admin console. */
export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://tagtministry.org",
  // The TAGT YouTube channel (public, not a secret).
  youtubeChannelId: process.env.YOUTUBE_CHANNEL_ID || "UCa1RK9QABO0KllO5YGg9IPw",
  // Where website form submissions are emailed.
  formsEmail: process.env.FORMS_EMAIL_TO || "info@tagtministry.org",
};

/** Shelby Next runs giving, the events calendar, and event sign-ups. These IDs are public (they are in Shelby's embed codes). */
export const shelby = {
  host: "https://tagt.shelbynextchms.com",
  givingFormId: "e742b3b2-ae39-409a-af14-10fd31d79ea5",
  calendarId: "85fdaa7765e5c7028ee83a0866d5fdf1",
};

export function address() {
  const street = text("0-every-page", 24);
  const cityLine = text("0-every-page", 25);
  return { street, cityLine, oneLine: [street, cityLine].filter(Boolean).join(", ") };
}

/** Maps find the building, not the suite, so the suite is left out of map searches. */
const mapsQuery = () => address().oneLine.replace(/,?\s*(suite|ste\.?|#)\s*[\w-]+/i, "");

export function mapsLink() {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapsQuery())}`;
}

export function mapsEmbed() {
  return `https://maps.google.com/maps?q=${encodeURIComponent(mapsQuery())}&z=15&output=embed`;
}

/** Turns "facebook.com/x" into a full https link. */
export function hrefFrom(value: string) {
  if (!value) return "";
  return /^https?:\/\//.test(value) ? value : `https://${value}`;
}
