# Runbook

## Run the site locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Copy `.env.example` to `.env.local` and fill in what you have. Everything has a safe default when empty.

## Publishing

Dani's standing instruction: push every update to `main` as well as the working branch.
Run the checks below first. Vercel deploys `main` to the shared link within a few minutes.

## Checks before every push

```bash
npm run lint         # ESLint + "no Syne font" check
npm run build        # type check + production build
```

## Numbered page pictures for the content sheet

Needs Playwright with Chromium (`npm i -D playwright && npx playwright install chromium` on a new machine).

```bash
npm run build && npm start      # leave running
npm run number-screenshots      # writes content/page-pictures/<section>.png
```

The script also checks that the numbers on each page match `content/sheet-seed.json` and fails if they don't.

## How page copy works

- Every editable spot renders through `<T page n>` or `<Photo page n>` (`src/components/Sheet.tsx`). The page section and number are the same as the content sheet's.
- Copy comes from `content/sheet-seed.json`, which is updated from the content sheet Google Doc.
- Rows marked `[Needs your words]` are hidden on the live site. They only show (yellow) in the sheet pictures.

## Importing the team's changes from the content sheet

These notes are kept here, not in the Google Doc. Dani asked for the team sheet to hold only what the team needs.

- Export the Google Doc as Markdown to `content/site-copy.md`. Photos go in `content/images/`.
- A row is identified by page section plus number (for example `3-visit-us #5`). Section keys are the `slug` values in `content/sheet-seed.json`.
- Only rows where "Your new words" or "Photo file name" is filled in get imported. Empty means keep what's live.
- Write photo alt text from the image itself.
- Never renumber. New spots get the next unused number in their section.
- Run `scripts/import-content` (to be built). Report every change, and never publish without Dani's go-ahead.

## Updating the Google Doc after the pages change

1. `npm run build && npm start`, then `npm run number-screenshots`, `node scripts/read-sheet-rows.mjs`, `python3 scripts/split-page-pictures.py`.
2. Commit and push, so the picture pieces are on GitHub (the doc fetches them from the public repo).
3. Read the doc first and keep anything the team typed. Add new sections with `scripts/content-sheet-gdoc.py`. Don't add a "for Dani and Claude Code" section to the doc.

## Forms

Plan Your Visit, Prayer Requests, and ministry Get Involved forms are emailed to info@tagtministry.org (`src/lib/mail.ts`). Nothing is stored on the site. Giving and event sign-ups are Shelby Next forms and go straight to Shelby.

Turn email on in Vercel → Settings → Environment Variables (Production), then redeploy. Pick one:

- **Gmail (no DNS changes).** In the Google account that will send (for example info@ or a website@ account): turn on 2-Step Verification, then create an app password at myaccount.google.com/apppasswords. Set `SMTP_USER` to that address and `SMTP_PASS` to the 16-letter app password. If the Workspace admin has turned app passwords off, use Resend.
- **Resend.** Verify tagtministry.org in Resend (it gives DNS records to add), then set `RESEND_API_KEY` and `MAIL_FROM` (for example `TAGT Website <website@tagtministry.org>`).

Optional: `FORMS_EMAIL_TO` sends to a different address. Test by sending one prayer request and one ministry form after deploying.

Until email is set up, the forms tell people their message didn't go through and show the church email, so nothing is silently lost.

## Shelby Next

- Giving form ID and calendar ID: `shelby` in `src/lib/site.ts` (both public, copied from Shelby's embed codes).
- Events: add, edit, or cancel them in Shelby. The site picks up changes within 15 minutes. To put a sign-up form on an event, attach a form to the event in Shelby.
- If the Events page shows only the weekly services, Shelby's feed couldn't be reached. The server log says `[shelby] calendar unavailable`.

## Not done yet

Email service for the forms (see Forms). Pointing tagtministry.org at Vercel when the church is ready to switch.
