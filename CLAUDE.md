# Raghavan Naturopathy site: notes for Claude Code

Static Astro site for Raghavan Naturopathy, a naturopathy clinic in Patna, Bihar. It replaces the WordPress site at raghavannaturopathy.com, which is hosted on Hostinger. Content is in Hindi (Devanagari) with English nav labels.

## Stack
- Astro 7 (static output) with `@astrojs/react` for interactive parts.
- Tailwind CSS v4 via `@tailwindcss/vite`. Brand tokens are in `src/styles/global.css`.
- Font: Noto Sans Devanagari.
- Node `>=22.23.4`.

## Commands
- Dev server: `astro dev --background` (see `AGENTS.md`). Stop it with `astro dev stop`. The dev server runs on port 4321.
- Build: `npx astro build`. This is the check to run before reporting a change as done.

## Layout
- `src/pages/`: 12 pages. Home (`index.astro`), About, Contact, Privacy Policy, Medical Disclaimer, and seven disease pages: Kidney, Diabetes, Liver, Heart Diseases, Autoimmune Diseases, Neurology, Cancer.
- `src/components/`: `Header.tsx` (sticky header, React, with the Diseases dropdown and mobile menu), `Footer.astro`, `ImagePlaceholder.astro`.
- `src/config/site.ts`: shared values. Phone numbers, WhatsApp URL, navigation, footer disease list, social links, and the booking button label.
- `public/images/`: self-hosted images (WebP, max 1600 px) and `logo.png`.
- `docs/plan/01-migration-plan.md`: the migration plan and the open checklist (the old `TODO.md` was merged into it). Keep it current when items change.
- `docs/plan/`: the migration plan. Git-ignored, not published.
- `dist/`, `node_modules/`, `.astro/`: build output and dependencies, git-ignored.

## Brand and content
- Colours: navy `#0a1f5c`, navy hover `#132f82`, sky `#cdebf7`, headings `#111827`, body `#1f2937`. Max content width 1180px.
- Phone: 9231421482 (primary). The Contact page uses 9231421484, and the owner still needs to confirm which one.
- Clinic: Patna (Vedant Hospital, Anisabad). Purnia is unconfirmed.
- Keep these URLs (trailing slashes): `/`, `/about/`, `/contact/`, `/kidney/`, `/diabetes/`, `/liver/`, `/heart-diseases/`, `/autoimmune-diseases/`, `/neurology/`, `/cancer/`, `/privacy-policy/`, `/medical-disclaimer/`.

## Rules
- **Images:** do not hotlink third-party images (gstatic, Wikimedia, abmgood, Unsplash). Download the file, self-host it in `public/images/`, and get the user's permission before downloading. Use `ImagePlaceholder` for images still missing, and flag them in `docs/plan/01-migration-plan.md`.
- **Medical content:** no diagnoses, no treatment promises, and no advice to stop medical treatment. Remove or reword unsupported claims. Items under "Remove unsupported claims" in `docs/plan/01-migration-plan.md` are still open.
- **Chat (planned):** must reply in Hindi and English, point emergencies to a doctor or hospital, and show a consent note before collecting contact details.
- **Secrets:** keep webhook URLs and API keys in environment variables, never in code or in the repo.
- **Owner-only decisions:** logo file, phone number, team names, Purnia status, final menu (Blog or not), clinic hours, real photos. Do not invent these. See "Owner inputs" in `docs/plan/01-migration-plan.md`.
- **Personal details:** do not put the user's email or other personal details in external requests.

## Git
- Repo: `git@github.com:nextgenleadcrm/raghavannaturopathy.git`, branch `main`.
- Commit messages end with `hello@knowvasystems.com`.
- Commit or push only when the user asks.
