# Raghavan Naturopathy site: notes for Claude Code

Static Astro site for Raghavan Naturopathy, a naturopathy clinic in Patna, Bihar. It replaces the WordPress site at raghavannaturopathy.com, which is hosted on Hostinger. Content is in Hindi (Devanagari) with English nav labels. English is the default language: each main URL shows English once that page's English text is approved, and the Hindi page then moves under `/hi/` (`docs/plan/06-i18n-plan.md`). Hindi stays the source language. No English page is published yet, so every main URL still shows Hindi.

## Stack
- Astro 7 (static output) with `@astrojs/react` for interactive parts.
- Tailwind CSS v4 via `@tailwindcss/vite`. Brand tokens are in `src/styles/global.css`.
- Fonts (Brand Guideline 2025): Roboto (body), Archivo (headlines), Noto Sans Devanagari for Hindi, which neither brand font covers.
- Node `>=22.23.4`.

## Commands
- Dev server: `astro dev --background` (see `AGENTS.md`). Stop it with `astro dev stop`. The dev server runs on port 4321.
- Build: `npx astro build`. This is the check to run before reporting a change as done. It runs the language check first and stops on its errors.
- Language check alone: `npm run check:i18n` (`scripts/check-i18n.mjs`).
- CMS check: `python scripts/check-cms.py` (needs PyYAML). It compares `public/cms/config.yml` with every content file in both directions. Run it after changing a content file's fields or the CMS config. It is not part of the build.

## Layout
- `src/pages/`: the 12 pages at their main URLs. Home (`index.astro`), About, Contact, Privacy Policy, Medical Disclaimer, and seven disease pages: Kidney, Diabetes, Liver, Heart Diseases, Autoimmune Diseases, Neurology, Cancer. Each is a thin file that renders a view in `mainLang(path)`: English once approved, Hindi until then.
- `src/pages/hi/[...path].astro`: the Hindi copies (`/hi/about/` ...) of the pages whose main URL shows English (see Languages below); today none.
- `src/views/`: the page bodies, shared by all languages (`HomeView`, `AboutView`, `ContactView`, `PrivacyView`, `DisclaimerView`, `DiseaseView`). `src/lib/liver.ts` turns the Liver content into the shared disease page.
- `src/content/hi/`: the Hindi page text (`home.json`, `pages/*.json`, `diseases/*.json`, `settings.json` for address, footer and booking text). Each file starts with `meta` (page title and description). `src/content/settings.json` holds the phone numbers and WhatsApp link, shared by all languages. English files go in `src/content/en/` with the same names.
- `src/i18n/`: interface text (`hi.json`, `en.json`), `t()` and the language list (`index.ts`), and the page list with publishing rules (`pages.ts`).
- `src/components/`: `Header.astro` (sticky header with the Diseases dropdown, mobile menu and language link; a small inline script, no React), `Footer.astro`, `ImagePlaceholder.astro`, and the disease page parts. Components take `lang` as a prop.
- `src/config/site.ts`: shared values. Phone numbers, WhatsApp URL, navigation (as text keys), footer links and social links.
- `public/images/`: self-hosted images (WebP, max 1600 px) and `logo.png`.
- `docs/plan/01-migration-plan.md`: the migration plan and the open checklist (the old `TODO.md` was merged into it). Keep it current when items change.
- `docs/plan/`: the migration plan. Git-ignored, not published.
- `dist/`, `node_modules/`, `.astro/`: build output and dependencies, git-ignored.

## Brand and content
- Colours (Brand Guideline 2025, `ref/Raghavan Brand Guideline.md`): Blue `#2E3192` (token `navy`; hover `#3A3DA3`), Green `#76C04E` (`brand-green`), Grey `#999999`, Black `#231F20` (`title`), tints `sky` `#DDDFF1` and `mist` `#F2F3F7`. The guide prints Blue as `#0000FF`, but its CMYK value is 100/100/0/0, which is `#2E3192` on screen (confirmed for the site on 2026-12-17). Use the tokens in `src/styles/global.css`, not new hex values. Dark text on Green. Max content width 1180px.
- Phone: Patna 9231421482, 9231421483, 9231421484; Purnia 9231421476, 9231421477, 9231421478. Set once in `src/content/settings.json` (`patnaPhones`, `purniaPhones`), read through `clinicPhones` in `src/config/site.ts`, and shown by `PhoneList.astro` in the footer and on the Contact page.
- Clinic: Patna (Vedant Hospital, Anisabad). Purnia is unconfirmed.
- Keep these URLs (trailing slashes): `/`, `/about/`, `/contact/`, `/kidney/`, `/diabetes/`, `/liver/`, `/heart-diseases/`, `/autoimmune-diseases/`, `/neurology/`, `/cancer/`, `/privacy-policy/`, `/medical-disclaimer/`.

## Rules
- **Images:** do not hotlink third-party images (gstatic, Wikimedia, abmgood, Unsplash). Download the file, self-host it in `public/images/`, and get the user's permission before downloading. Use `ImagePlaceholder` for images still missing, and flag them in `docs/plan/01-migration-plan.md`.
- **Medical content:** no diagnoses, no treatment promises, and no advice to stop medical treatment. Remove or reword unsupported claims. Items under "Remove unsupported claims" in `docs/plan/01-migration-plan.md` are still open.
- **Chat (planned):** must reply in Hindi and English, point emergencies to a doctor or hospital, and show a consent note before collecting contact details.
- **Secrets:** keep webhook URLs and API keys in environment variables, never in code or in the repo.
- **Owner-only decisions:** logo file, phone number, team names, Purnia status, final menu (Blog or not), clinic hours, real photos. Do not invent these. See "Owner inputs" in `docs/plan/01-migration-plan.md`.
- **Personal details:** do not put the user's email or other personal details in external requests.
- **Languages:** no visible text in components or views. Page text goes in `src/content/<lang>/`, interface text in `src/i18n/<lang>.json`, read with `t(lang, 'key')`; a missing key stops the build. Add a new key to `hi.json` and `en.json` together. Internal links use `pageUrl(lang, path)`, which falls back to the Hindi page while the English one is not published. English text starts as `"_translation": { "status": "draft" }`; only a person who has reviewed it sets `"approved"`, and the medical-content rule applies to translations too. After a translation is checked against the current Hindi file, set its `sourceHash` to the value `npm run check:i18n` prints. A file written for its language instead of translated (the English About page) has `"origin": "own"` and skips the Hindi comparison. To view drafts, run the dev server with `PREVIEW_DRAFTS=true`.

## Git
- Repo: `git@github.com:nextgenleadcrm/raghavannaturopathy.git`, branch `main`.
- Commit messages end with `hello@knowvasystems.com`.
- Commit or push only when the user asks.
