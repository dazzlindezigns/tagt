"use server";

import { redirect } from "next/navigation";
import { sendFormEmail } from "@/lib/mail";
import { findMinistry, ministryName } from "@/lib/ministries";
import { text } from "@/lib/content";

/**
 * Form handlers. Each submission is emailed to the church (src/lib/mail.ts); nothing is stored
 * on the website. Giving and event sign-ups are Shelby Next forms, not these.
 */
const notSent = () =>
  `Sorry, that didn't go through. Please try again, or email us at ${text("0-every-page", 26) || "info@tagtministry.org"}.`;
const clean = (v: FormDataEntryValue | null, max = 2000) => String(v ?? "").trim().slice(0, max);

/** On an error the form re-renders with what the person typed, so nothing is lost. */
export type FormState = { error?: string; values?: Record<string, string> };

export async function submitVisit(_: FormState, form: FormData): Promise<FormState> {
  if (clean(form.get("website"))) redirect("/visit/thanks"); // honeypot
  const data = {
    name: clean(form.get("name"), 120),
    email: clean(form.get("email"), 200),
    phone: clean(form.get("phone"), 40),
    service: clean(form.get("service"), 60),
    guests: clean(form.get("guests"), 10),
    note: clean(form.get("note")),
  };
  if (!data.name) return { error: "Please tell us your name.", values: data };
  if (!data.email && !data.phone) return { error: "Please add an email or phone number so we can say hello.", values: data };
  const sent = await sendFormEmail({
    subject: `Plan Your Visit: ${data.name}`,
    replyTo: data.email,
    fields: [
      ["Form", "Plan Your Visit"],
      ["Name", data.name],
      ["Email", data.email],
      ["Phone", data.phone],
      ["Service", data.service],
      ["Guests", data.guests],
      ["Note", data.note],
    ],
  });
  if (!sent) return { error: notSent(), values: data };
  redirect("/visit/thanks");
}

export async function submitPrayer(_: FormState, form: FormData): Promise<FormState> {
  if (clean(form.get("website"))) redirect("/prayer/thanks");
  const visibility = clean(form.get("visibility"), 20);
  const data = {
    name: clean(form.get("name"), 120),
    contact: clean(form.get("contact"), 200),
    request: clean(form.get("request"), 4000),
    visibility: ["pastors", "team", "wall"].includes(visibility) ? visibility : "pastors",
  };
  if (!data.request) return { error: "Please write your prayer request.", values: data };
  const WHO: Record<string, string> = { pastors: "Pastors only", team: "Prayer team", wall: "Share with the church family" };
  const who = WHO[data.visibility] ?? WHO.pastors;
  // Prayer text is sensitive: it goes in the email only, never in the server logs.
  const sent = await sendFormEmail({
    subject: `Prayer Request (${who})${data.name ? `: ${data.name}` : ""}`,
    replyTo: data.contact,
    fields: [
      ["Form", "Prayer Request"],
      ["Who may see this request", who],
      ["Name", data.name],
      ["Email or phone", data.contact],
      ["Prayer request", data.request],
    ],
  });
  if (!sent) return { error: notSent(), values: data };
  redirect("/prayer/thanks");
}

export async function submitMinistry(_: FormState, form: FormData): Promise<FormState> {
  const ministry = clean(form.get("ministry"), 60);
  if (clean(form.get("website"))) redirect(`/ministries/thanks?m=${encodeURIComponent(ministry)}`);
  const data = {
    ministry,
    name: clean(form.get("name"), 120),
    email: clean(form.get("email"), 200),
    phone: clean(form.get("phone"), 40),
    note: clean(form.get("note")),
  };
  if (!data.name) return { error: "Please tell us your name.", values: data };
  if (!data.email && !data.phone) return { error: "Please add an email or phone number so the leaders can reach you.", values: data };
  const m = findMinistry(data.ministry);
  const name = m ? ministryName(m) : "Ministries (general)";
  const sent = await sendFormEmail({
    subject: `Get Involved: ${name} (${data.name})`,
    replyTo: data.email,
    fields: [
      ["Form", "Get Involved"],
      ["Ministry", name],
      ["Name", data.name],
      ["Email", data.email],
      ["Phone", data.phone],
      ["Note", data.note],
    ],
  });
  if (!sent) return { error: notSent(), values: data };
  redirect(`/ministries/thanks?m=${encodeURIComponent(ministry)}`);
}
