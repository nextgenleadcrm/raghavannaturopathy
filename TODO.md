# TODO: Raghavan Naturopathy site

Open items after the disease pages were built. Source of truth for the full checklist: `Raghavan-Naturopathy-React-Migration-Plan.md` (in the handoff folder).

## 1. Remove unsupported claims (needs action)

- [ ] `src/pages/index.astro`: "तेज और स्थायी रिकवरी सुनिश्चित करना" (line ~52): "ensuring fast and permanent recovery"
- [ ] `src/pages/index.astro`: "परिणाम स्थायी और प्रभावी हों" (line ~56): "results will be permanent and effective"
- [ ] `src/pages/index.astro`: "रोग का समाधान स्थायी और सुरक्षित तरीके से हो सके" (line ~102)
- [ ] `src/pages/index.astro`: "जड़ से काम करते हैं" (line ~383): "we work at the root" for kidney failure, diabetes and chronic diseases
- [ ] `src/pages/index.astro`: "पूरी तरह holistic" in the Diabetes, Cancer, Neurology and Autoimmune cards (lines ~17, 23, 35, 41). Replace "पूरी तरह" with "समग्र" or remove it.
- [ ] `src/pages/index.astro`: Autoimmune card says the treatment helps arthritis, asthma and gas (line ~41). Reword as an aim, or remove.
- [ ] `src/pages/index.astro`: Neurology card says migraine and sleep problems get relief (line ~35). Reword as an aim, or remove.
- [ ] `src/pages/index.astro`: "बीमारी को केवल दवाओं से दबाने के बजाय" (line ~316): implies medicines are not enough. Reword.
- [ ] `src/pages/index.astro`: "निःशुल्क रहने की सुविधा" (line ~343): free accommodation. Confirm with the owner before keeping it.
- [x] `src/config/site.ts`: `aboutText` (shown in the old footer) said the centre helps patients "avoid or delay dialysis and organ transplants" and named Vaishali Choudhary and Sarita Kumari. Replaced with a one-line `footerTagline` during the footer redesign. Owner to confirm the team names and whether a longer About text should return.
- [ ] Footer: add clinic hours to the contact band once the owner confirms them.

## 2. Owner decisions on removed material

Each disease page has a comment at the top listing what was removed. The owner needs to decide whether any of it comes back, and in what reviewed form.

- [ ] Kidney: transplant-risk section and allopathy comparison table
- [ ] Diabetes: allopathy comparison tables and the insulin-risk wording
- [ ] Heart: stent and bypass surgery-risk sections (a cardiologist should review any reworded version)
- [ ] Autoimmune: knee-plate and knee-replacement sections (this may belong on a separate orthopaedic page)
- [ ] Liver: transplant comparison title and the fasting/detox advice
- [ ] Cancer: chemotherapy and radiation passage and the allopathy table (oncologist review needed)
- [ ] Neurology: allopathy table and the "cures brain disease" claims

## 3. Clinical review before launch

- [ ] Cancer page: review by an oncologist. This is the highest-risk page.
- [ ] Liver page: hepatic encephalopathy and ascites wording, reviewed by a hepatologist.
- [ ] Heart page: emergency warning and surgery wording, reviewed by a cardiologist.
- [ ] Medical disclaimer and privacy policy: legal and medical review (both are drafts).

## 4. Owner inputs (from CLAUDE.md)

- [ ] Logo file (PNG or SVG). The header uses `public/images/logo.png`, taken from the existing site with approval. Replace it with the owner's original file when supplied. The footer uses the same file on a white panel.
- [ ] Primary phone number: 9231421482 or 9231421484 (Contact page uses 484).
- [ ] Purnia clinic: active or not, and its address.
- [ ] Team names: they differ between the Home page, About page and footer.
- [ ] Contact hours (not in the content).
- [ ] Real clinic and doctor photos. Every image is currently an `ImagePlaceholder`.
- [ ] Final header menu: include Blog or not (no blog exists).
- [ ] Header booking button ("अपॉइंटमेंट बुक करें") opens WhatsApp. Confirm the owner wants this target, or give a booking page.
- [ ] Meta descriptions: the disease pages' descriptions are written, but check them against the owner's wording.
- [ ] Privacy policy: controller name, analytics decision, retention periods, chat and lead service details.
- [ ] Hindi versions of the privacy policy and medical disclaimer.

## 5. Images

- [x] No page loads a third-party image. The Unsplash, gstatic, Wikimedia and abmgood links in the Markdown source were not carried over.
- [x] All six self-owned images from `images-optimized/` are in `public/images/` (1600 px WebP).
- [x] Placed: Home hero, Home "Neurology" card and Home wellness photo (already); Neurology hero (`clinician-explains-a-brain-model`), Neurology lifestyle (`holistic-brain-health-wellness-scene`), Heart hero (`stethoscope-and-botanical-wellness-still-life`).
- [x] Unsplash photos: 9 of the 17 downloaded photos are self-hosted in `public/images/` (WebP, 1600 px) and placed on Home, Kidney, Diabetes, Liver, Autoimmune and Cancer. The other 8 were left out because they don't fit (surgery, spilled pills, crowd of masked people, stock doctor portraits).
- [ ] Unsplash photo credits: the Unsplash licence doesn't require credit, but decide whether to add one. The source photo IDs are listed in `content/*.md` in the handoff folder.
- [ ] The About page has no photos yet. Its placeholders were not in the grep, so check whether it needs any.
- [ ] Unused self-owned image: `serene-brain-with-botanical-accents.webp`. No placement fits yet.
- [x] Home disease cards (Kidney, Diabetes, Heart, Cancer, Autoimmune) and the four "Inspirations" cards now use topical photos from the site's own set. Inspirations use topical photos, not the named people's portraits.
- [ ] Still placeholders, need the owner's real photos: Naturopath Ratnesh and Naturopath Vijay Raghavan (Home team), and the Patna centre photo on Home. Stock photos would pass as the clinic's own staff or centre.
- [ ] The "Inspirations" section on Home names people (Max Gerson, Joel Wallach, Thomas Seyfried, Joseph Mercola) and repeats treatment claims (detox, "Dead Doctors Don't Lie", the cancer-metabolic argument). Owner and legal review needed. It may need to be cut or rewritten as in the disease pages.
- [x] Inspiration photos reassigned to match their cards: Gerson (food), Wallach (botanical brain image, now used), Seyfried (microscope research), Mercola (outdoor yoga). Diabetes card no longer repeats the Wallach photo.
- [x] Other pages checked (Home, Kidney, Diabetes, Liver, Autoimmune, Cancer, Heart, Neurology). Two weak matches swapped: Cancer "हर मरीज़ की स्थिति अलग है" card now uses the doctor-consultation photo; Liver "सिरोसिस" card now uses the clinical report review photo. About, Contact and both policy pages have no photos.
- [ ] Home "निरंतर ऑनलाइन सपोर्ट सिस्टम" card uses the stethoscope and herbs photo. It fits loosely; a support or chat photo would be better once the chat widget exists.
- [x] Inspirations now use portraits of the four people, cut from the photo supplied from the existing site (`public/images/inspiration-*.webp`). Local copies, not hotlinks.
- [ ] Rights check: these are photos of real people from third-party sources (the old site used them, and some came from Wikimedia or abmgood). Confirm with the owner that they have the rights, or add credits, or remove the portraits, before launch. The Inspirations text also needs the review noted above.
- [x] Logo: the header now uses `public/images/logo.png`, taken from the existing site with the owner's approval (trimmed to its content). The owner's original file is still to come (see section 4).
- [ ] Do not use the photos of named third-party people (Joseph Wallach, Dr. Seyfried, Dr. Mercola) from `home.md`; they are not the clinic's and need consent/licence.
- [ ] Owner photos still needed: doctors (Ratnesh, Vijay Raghavan), team cards, Patna session, clinic and consultation shots.

## 6. Remaining build phases (from the migration plan)

- [ ] Phase 4: Decap CMS at `/admin` for content editing
- [ ] Phase 5: n8n chat backend and the Cloudflare Pages Function `/api/chat` (secrets in environment variables only)
- [ ] Phase 6: React chat widget. Must reply in Hindi and English, must not diagnose or advise, and must show a consent note before collecting contact details.
- [ ] Phase 7: privacy policy and disclaimer, once the owner inputs above are in. Then tick the item in the migration plan.
- [ ] Phase 8: git repository and GitHub push (needs the owner's GitHub repo)
- [ ] Phase 9: Cloudflare Pages connection and domain setup

## 7. Housekeeping

- [ ] `npm audit` reported vulnerabilities after install. Not yet reviewed.
- [ ] Migration plan: tick the disease-page items as they are reviewed (not yet done for Kidney, Diabetes, Heart, Autoimmune, Liver, Neurology, Cancer).
- [ ] Remove the `dist/` folder from version control once the repo exists (add it to `.gitignore`).
