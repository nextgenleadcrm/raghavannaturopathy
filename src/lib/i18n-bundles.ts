// Builds static translation bundles served at /i18n/hi/*.json for same-URL language switching.
// Runs at build time (and on demand in astro dev) directly from src/i18n/hi.json and src/content/hi/.
import { site, clinicPhones, departments, formatPhone, whatsappHref } from '../config/site';
import { rich } from './rich';
import {
  artTitleOf,
  itemHtml,
  parseNotice,
  splitClosingSections,
  splitEyebrows,
  splitIntro,
  stripColon,
  type DiseaseSection,
} from './disease-format';
import { dictionary, langs, t, type Dict } from '../i18n';
import { getContent, hasContent, pages } from '../i18n/pages';
import { liverPage } from './liver';
import type { Doctor, DoctorGroup, Section as DocSection } from './doctors';

export interface I18nBundle {
  _meta?: { title: string; description: string };
  text: Record<string, string>;
  html: Record<string, string>;
  attr: Record<string, string>;
}

const emptyBundle = (): I18nBundle => ({ text: {}, html: {}, attr: {} });

function flattenDict(obj: Dict, prefix = '', out: Record<string, string> = {}): Record<string, string> {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('_')) continue;
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out[key] = v;
    else if (v && typeof v === 'object') flattenDict(v as Dict, key, out);
  }
  return out;
}

export function buildSharedBundle(): I18nBundle {
  const b = emptyBundle();
  const hiDict = dictionary('hi');
  if (!hiDict) return b;

  for (const [k, v] of Object.entries(flattenDict(hiDict))) {
    b.text[`ui:${k}`] = v;
  }

  if (hasContent('hi', 'settings')) {
    const settings = getContent('hi', 'settings');
    for (const [k, v] of Object.entries(settings)) {
      if (k.startsWith('_')) continue;
      if (typeof v === 'string') b.text[`settings:${k}`] = v;
      else if (v && typeof v === 'object') {
        for (const [sk, sv] of Object.entries(v as Record<string, string>)) {
          b.text[`settings:${k}.${sk}`] = sv;
        }
      }
    }
  }

  if (hasContent('hi', 'home')) {
    const home = getContent('hi', 'home');
    if (home.reviewStrip) {
      for (const [k, v] of Object.entries(home.reviewStrip as Record<string, string>)) {
        b.text[`reviewStrip:${k}`] = v;
      }
    }
  }

  if (hasContent('hi', 'pages/contact')) {
    const contact = getContent('hi', 'pages/contact');
    b.text['contact:whatsappLabel'] = contact.whatsappLabel ?? '';
    const callClinic = t('hi', 'contact.callClinic');
    const waLabel = contact.whatsappLabel ?? 'WhatsApp';
    for (const clinic of Object.keys(clinicPhones) as (keyof typeof clinicPhones)[]) {
      for (const dept of departments) {
        for (const n of clinicPhones[clinic][dept]) {
          b.attr[`phone:call.${n}`] = `${callClinic} ${formatPhone(n)}`;
          b.attr[`phone:wa.${n}`] = `${waLabel} ${formatPhone(n)}`;
        }
      }
    }
  }

  if (hasContent('hi', 'pages/doctors')) {
    const docsPage = getContent('hi', 'pages/doctors');
    if (docsPage.home) {
      for (const [k, v] of Object.entries(docsPage.home as Record<string, string>)) {
        b.text[`doctors:home.${k}`] = v;
      }
    }
    if (docsPage.labels) {
      for (const [k, v] of Object.entries(docsPage.labels as Record<string, string>)) {
        b.text[`doctors:labels.${k}`] = v;
      }
    }
    const labels = docsPage.labels ?? {};
    for (const [gi, g] of ((docsPage.groups ?? []) as DoctorGroup[]).entries()) {
      b.text[`doctors:groups.${gi}.title`] = g.title ?? '';
      if (g.subtitle) b.text[`doctors:groups.${gi}.subtitle`] = g.subtitle;
    }
    for (const d of (docsPage.doctors ?? []) as Doctor[]) {
      if (!d.published || !d.slug) continue;
      const p = `doctors:card.${d.slug}`;
      b.text[`${p}.name`] = d.name;
      if (d.credentials) b.text[`${p}.credentials`] = d.credentials;
      if (d.role) b.text[`${p}.role`] = d.role;
      if (d.clinic) b.text[`${p}.clinic`] = `${labels.clinic ?? ''}: ${d.clinic}`;
      if (d.summary) b.text[`${p}.summary`] = d.summary;
      b.attr[`${p}.name`] = d.name;
      b.attr[`${p}.callAria`] = `${labels.call ?? ''} ${d.name}`;
      b.attr[`${p}.waAria`] = `${labels.whatsapp ?? ''} ${d.name}`;
      d.interests?.forEach((it, ii) => {
        b.text[`${p}.int.${ii}`] = it.title;
      });
    }
  }

  // Footer direction arrow helper
  b.text['ui:footer.directionsArrow'] = `${t('hi', 'footer.directions')} →`;
  return b;
}

function addHomeBundle(b: I18nBundle) {
  const home = getContent('hi', 'home');
  b._meta = {
    title: `${home.meta.title} | ${site.name}`,
    description: home.meta.description ?? '',
  };
  if (home.hero) {
    b.text['page:hero.eyebrow'] = home.hero.eyebrow;
    b.text['page:hero.heading'] = home.hero.heading;
    b.text['page:hero.text'] = home.hero.text;
    if (home.hero.imageAlt) b.attr['page:hero.imageAlt'] = home.hero.imageAlt;
  }
  if (home.vision) {
    b.text['page:vision.heading'] = home.vision.heading;
    b.text['page:vision.text'] = home.vision.text;
  }
  if (home.mission) {
    b.text['page:mission.heading'] = home.mission.heading;
    b.text['page:mission.text'] = home.mission.text;
  }
  if (home.areas) {
    b.text['page:areas.heading'] = home.areas.heading;
    b.text['page:areas.linkLabel'] = home.areas.linkLabel;
    home.areas.items?.forEach((a: { title: string; text: string }, i: number) => {
      b.text[`page:areas.items.${i}.title`] = a.title;
      b.text[`page:areas.items.${i}.text`] = a.text;
    });
  }
  if (home.divisions) {
    b.text['page:divisions.heading'] = home.divisions.heading;
    b.text['page:divisions.linkLabel'] = home.divisions.linkLabel;
    if (home.divisions.intro) {
      b.text['page:divisions.intro.title'] = home.divisions.intro.title;
      b.text['page:divisions.intro.text'] = home.divisions.intro.text;
    }
    home.divisions.items?.forEach((d: { title: string; paragraphs: string[] }, i: number) => {
      b.text[`page:divisions.items.${i}.title`] = d.title;
      d.paragraphs?.forEach((p, pi) => {
        b.text[`page:divisions.items.${i}.p.${pi}`] = p;
      });
    });
  }
  if (home.commitment) {
    b.text['page:commitment.eyebrow'] = home.commitment.eyebrow;
    b.text['page:commitment.heading'] = home.commitment.heading;
    b.attr['page:commitment.imageAlt'] = home.commitment.imageAlt ?? '';
    home.commitment.paragraphs?.forEach((p: string, i: number) => {
      b.text[`page:commitment.p.${i}`] = p;
    });
    home.commitment.points?.forEach((p: string, i: number) => {
      b.text[`page:commitment.pt.${i}`] = p;
    });
  }
  if (home.future) {
    b.text['page:future.eyebrow'] = home.future.eyebrow;
    b.text['page:future.heading'] = home.future.heading;
    home.future.paragraphs?.forEach((p: string, i: number) => {
      b.text[`page:future.p.${i}`] = p;
    });
  }
  if (home.closing) {
    b.text['page:closing.name'] = home.closing.name;
    b.text['page:closing.tagline'] = home.closing.tagline;
  }
}

function addAboutBundle(b: I18nBundle) {
  const about = getContent('hi', 'pages/about');
  b._meta = {
    title: `${about.meta.title} | ${site.name}`,
    description: about.meta.description ?? '',
  };
  if (about.profile) {
    const p = about.profile;
    b.text['page:profile.eyebrow'] = p.eyebrow;
    b.text['page:profile.name'] = p.name;
    b.text['page:profile.credentials'] = p.credentials;
    b.text['page:profile.headline'] = p.headline;
    b.text['page:profile.role'] = p.role;
    p.intro?.forEach((x: string, i: number) => (b.text[`page:profile.intro.${i}`] = x));
    p.highlights?.forEach((h: { label: string; text: string }, i: number) => {
      b.text[`page:profile.hl.${i}.label`] = h.label;
      b.text[`page:profile.hl.${i}.text`] = h.text;
    });
  }
  about.vision?.sections?.forEach((s: { heading: string; paragraphs: string[] }, i: number) => {
    b.text[`page:vision.s.${i}.heading`] = s.heading;
    s.paragraphs?.forEach((x, pi) => (b.text[`page:vision.s.${i}.p.${pi}`] = x));
  });
  if (about.interests) {
    b.text['page:interests.heading'] = about.interests.heading;
    about.interests.items?.forEach((it: { title: string }, i: number) => {
      b.text[`page:interests.it.${i}`] = it.title;
    });
  }
  if (about.philosophy) {
    b.text['page:philosophy.heading'] = about.philosophy.heading;
    b.text['page:philosophy.quote'] = `“${about.philosophy.quote}”`;
    b.text['page:philosophy.name'] = about.philosophy.name;
    b.text['page:philosophy.role'] = about.philosophy.role;
    b.text['page:philosophy.tagline'] = about.philosophy.tagline;
  }
  if (about.inspirations) {
    const ins = about.inspirations;
    b.text['page:insp.heading'] = ins.heading;
    b.text['page:insp.intro'] = ins.intro;
    b.text['page:insp.listHeading'] = ins.listHeading;
    ins.items?.forEach((it: { name: string; field: string; text: string }, i: number) => {
      b.text[`page:insp.it.${i}.name`] = it.name;
      b.text[`page:insp.it.${i}.field`] = it.field;
      b.text[`page:insp.it.${i}.text`] = it.text;
      b.attr[`page:insp.it.${i}.alt`] = it.name;
    });
    if (ins.broader) {
      b.text['page:insp.broader.heading'] = ins.broader.heading;
      b.text['page:insp.broader.text'] = ins.broader.text;
      ins.broader.fields?.forEach((f: string, fi: number) => {
        b.text[`page:insp.broader.f.${fi}`] = f;
      });
    }
  }
  if (about.principle) {
    b.text['page:principle.heading'] = about.principle.heading;
    b.text['page:principle.text'] = about.principle.text;
    about.principle.steps?.forEach((st: string, i: number) => {
      b.text[`page:principle.st.${i}`] = st;
    });
  }
}

function addContactBundle(b: I18nBundle) {
  const c = getContent('hi', 'pages/contact');
  b._meta = {
    title: `${c.meta.title} | ${site.name}`,
    description: c.meta.description ?? '',
  };
  b.text['page:title'] = c.title;
  b.text['page:intro'] = c.intro;
  if (c.heading) b.text['page:heading'] = c.heading;
  b.text['page:phoneHeading'] = c.phoneHeading;
  b.text['page:mapHeading'] = c.mapHeading;
  c.branches?.forEach((br: { name: string; doctor?: string; address?: string; hours?: string }, i: number) => {
    b.text[`page:br.${i}.name`] = br.name;
    b.attr[`page:br.${i}.mapTitle`] = `${br.name}, Google Maps`;
    if (br.doctor) b.text[`page:br.${i}.doctor`] = br.doctor;
    if (br.address) b.text[`page:br.${i}.address`] = br.address;
    if (br.hours) b.text[`page:br.${i}.hours`] = br.hours;
  });
}

function addPrivacyBundle(b: I18nBundle) {
  const p = getContent('hi', 'pages/privacy');
  b._meta = { title: `${p.meta.title} | ${site.name}`, description: p.meta.description ?? '' };
  if (p.draft) b.html['page:draft'] = rich(p.draft);
  b.text['page:title'] = p.title;
  b.text['page:lastUpdatedLabel'] = p.lastUpdatedLabel;
  b.text['page:lastUpdated'] = p.lastUpdated;
  p.sections?.forEach((s: { heading: string; before?: string[]; bullets?: string[]; after?: string[] }, i: number) => {
    b.text[`page:s.${i}.heading`] = s.heading;
    s.before?.forEach((x, j) => (b.html[`page:s.${i}.b.${j}`] = rich(x)));
    s.bullets?.forEach((x, j) => (b.html[`page:s.${i}.l.${j}`] = rich(x)));
    s.after?.forEach((x, j) => (b.html[`page:s.${i}.a.${j}`] = rich(x)));
  });
  if (p.contact) {
    b.text['page:c.heading'] = p.contact.heading;
    b.text['page:c.phoneLabel'] = p.contact.phoneLabel;
    b.text['page:c.phone'] = p.contact.phone;
    b.text['page:c.address'] = p.contact.address;
  }
}

function addDisclaimerBundle(b: I18nBundle) {
  const d = getContent('hi', 'pages/disclaimer');
  b._meta = { title: `${d.meta.title} | ${site.name}`, description: d.meta.description ?? '' };
  if (d.draft) b.html['page:draft'] = rich(d.draft);
  b.text['page:title'] = d.title;
  b.text['page:lastUpdatedLabel'] = d.lastUpdatedLabel;
  b.text['page:lastUpdated'] = d.lastUpdated;
  if (d.emergency) {
    b.text['page:em.title'] = d.emergency.title;
    b.text['page:em.text'] = d.emergency.text;
  }
  d.sections?.forEach((s: { heading: string; before?: string[] }, i: number) => {
    b.text[`page:s.${i}.heading`] = s.heading;
    s.before?.forEach((x, j) => (b.html[`page:s.${i}.b.${j}`] = rich(x)));
  });
  if (d.questions) {
    b.text['page:q.heading'] = d.questions.heading;
    b.text['page:q.text'] = d.questions.text;
    b.text['page:q.phone'] = d.questions.phone;
  }
}

// The care landing pages show the contact page's clinic addresses.
function addClinicAddresses(b: I18nBundle) {
  getContent('hi', 'pages/contact').branches.forEach((br: { clinic: string; address: string }) => {
    if (br.address) b.text[`page:address.${br.clinic}`] = br.address;
  });
}

function addOncologyBundle(b: I18nBundle) {
  addClinicAddresses(b);
  const o = getContent('hi', 'pages/oncology');
  b._meta = { title: `${o.meta.title} | ${site.name}`, description: o.meta.description ?? '' };
  for (const [k, v] of Object.entries(flattenDict(o))) {
    if (k.startsWith('meta.')) continue;
    b.text[`page:${k}`] = v;
  }
  // The page shows hero.lead under the key page:hero.intro (HeroBlend.astro).
  b.text['page:hero.intro'] = o.hero.lead;
  b.attr['page:waHref'] = `${whatsappHref(clinicPhones.patna.cancer[0])}?text=${encodeURIComponent(o.labels.whatsappMessage)}`;
}

function addNephrologyBundle(b: I18nBundle) {
  const n = getContent('hi', 'pages/nephrology');
  b._meta = { title: `${n.meta.title} | ${site.name}`, description: n.meta.description ?? '' };
  for (const [k, v] of Object.entries(flattenDict(n))) {
    if (k.startsWith('meta.')) continue;
    b.text[`page:${k}`] = v;
  }
  addClinicAddresses(b);
  b.attr['page:waHref'] = `${whatsappHref(clinicPhones.patna.kidney[0])}?text=${encodeURIComponent(n.labels.whatsappMessage)}`;
}

function addDoctorBundle(b: I18nBundle, slug: string) {
  const page = getContent('hi', 'pages/doctors');
  const d = (page.doctors as Doctor[]).find((x) => x.slug === slug);
  if (!d) return;
  const title = [d.name, d.credentials].filter(Boolean).join(', ');
  b._meta = {
    title: `${title} | ${site.name}`,
    description: d.summary || d.bio?.[0] || '',
  };
  b.text['page:title'] = d.name;
  b.attr['page:photoAlt'] = d.name;
  if (d.credentials) b.text['page:credentials'] = d.credentials;
  if (d.role) b.text['page:role'] = d.role;
  if (d.summary) b.text['page:summary'] = d.summary;
  const waMsg = page.labels?.whatsappMessage?.replace('{name}', d.name) ?? '';
  if (waMsg) b.attr['page:waHref'] = `${site.whatsappUrl}?text=${encodeURIComponent(waMsg)}`;
  d.bio?.forEach((p, i) => (b.text[`page:bio.${i}`] = p));
  d.experience?.forEach((it, i) => (b.text[`page:exp.${i}`] = it));
  d.qualifications?.forEach((it, i) => (b.text[`page:qual.${i}`] = it));
  d.awards?.forEach((it, i) => (b.text[`page:award.${i}`] = it));
  d.interests?.forEach((it, i) => (b.text[`page:int.${i}`] = it.title));
  if (d.clinic) b.text['page:fact.clinic'] = d.clinic;
  d.timings?.forEach((tm, i) => (b.text[`page:fact.time.${i}`] = tm));
  if (d.languages?.length) b.text['page:fact.lang'] = d.languages.join(', ');
  if (d.registration) b.text['page:fact.reg'] = d.registration;
  d.facts?.forEach((f, i) => {
    b.text[`page:fact.extra.${i}.label`] = f.label;
    b.text[`page:fact.extra.${i}.val`] = f.value;
  });
  (d.sections ?? []).forEach((s: DocSection, si: number) => {
    b.text[`page:sec.${si}.heading`] = s.heading;
    b.text[`page:sec.${si}.toc`] = s.heading;
    s.blocks?.forEach((blk, bi) => {
      if (blk.type === 'subheading' || blk.type === 'text') {
        if (blk.type === 'subheading') b.text[`page:sec.${si}.b.${bi}`] = blk.text;
        else b.html[`page:sec.${si}.b.${bi}`] = rich(blk.text);
      } else if (blk.type === 'list') {
        blk.items.forEach((it, ii) => (b.html[`page:sec.${si}.b.${bi}.it.${ii}`] = rich(it)));
      } else if (blk.type === 'table') {
        blk.headers.forEach((h, hi) => (b.text[`page:sec.${si}.b.${bi}.th.${hi}`] = h));
        blk.rows.forEach((r, ri) =>
          r.cells.forEach((c, ci) => (b.html[`page:sec.${si}.b.${bi}.td.${ri}.${ci}`] = rich(c))),
        );
      }
    });
  });
  (d.faq ?? []).forEach((q, qi) => {
    b.text[`page:faq.${qi}.q`] = q.question;
    b.html[`page:faq.${qi}.a`] = rich(q.answer);
  });
  if (d.note) b.html['page:note'] = rich(d.note);
  if (d.cta?.heading) b.text['page:cta.heading'] = d.cta.heading;
  if (d.cta?.text) b.text['page:cta.text'] = d.cta.text;
}

function addDiseaseBundle(b: I18nBundle, slug: string) {
  const enRaw = getContent('en', `diseases/${slug}`);
  const hiRaw = getContent('hi', `diseases/${slug}`);
  const enData = slug === 'liver' ? liverPage(enRaw) : enRaw;
  const hiData = slug === 'liver' ? liverPage(hiRaw) : hiRaw;

  b._meta = {
    title: `${hiRaw.meta.title} | ${site.name}`,
    description: hiRaw.meta.description ?? '',
  };

  b.text['page:title'] = hiData.title;
  b.text['page:artTitle'] = artTitleOf(hiData.title);
  b.html['page:intro'] = rich(hiData.intro ?? '');

  const waMsg = t('hi', 'diseasePage.whatsappMessage', { title: hiData.title });
  b.attr['page:waHref'] = `${site.whatsappUrl}?text=${encodeURIComponent(waMsg)}`;

  if (hiData.image?.alt) b.attr['page:heroImgAlt'] = hiData.image.alt;
  if (hiData.heroArt?.alt) b.attr['page:heroArtAlt'] = hiData.heroArt.alt;

  if (hiData.hero) {
    b.text['page:hero.label'] = hiData.hero.label;
    b.text['page:hero.title'] = hiData.hero.title;
    b.text['page:hero.intro'] = hiData.hero.intro;
    if (hiData.hero.tagline) b.text['page:hero.tagline'] = hiData.hero.tagline;
    hiData.hero.topics?.forEach((tp: { label: string }, i: number) => {
      b.text[`page:hero.topic.${i}`] = tp.label;
    });
    const full = hiData.intro ?? '';
    const more = full.startsWith(hiData.hero.intro) ? full.slice(hiData.hero.intro.length).trim() : full;
    b.html['page:hero.more'] = rich(more);
  }

  // Hero splitIntro matching the exact English branching so HTML structure never diverges.
  const enBold = enData.heroArt ? (enData.intro ?? '').match(/^\*\*[^*]+\*\*\s+/)?.[0] ?? '' : '';
  const [, enRest] = splitIntro((enData.intro ?? '').slice(enBold.length), enData.heroArt ? 60 : undefined);
  const enHasRest = Boolean((enBold + enRest).trim());

  const hiBold = hiData.heroArt ? (hiData.intro ?? '').match(/^\*\*[^*]+\*\*\s+/)?.[0] ?? '' : '';
  const [hiHead, hiTail] = splitIntro((hiData.intro ?? '').slice(hiBold.length), hiData.heroArt ? 60 : undefined, enHasRest);
  const hiRest = (hiBold + hiTail).trim();
  b.html['page:introHead'] = rich(hiHead);
  b.html['page:introRest'] = rich(hiRest);

  splitEyebrows(hiData.eyebrow).forEach((eb, i) => {
    b.text[`page:eb.${i}`] = eb;
  });
  b.text['page:ebCaption'] = splitEyebrows(hiData.eyebrow).slice(1).join(' ');

  const { label: nLabel, text: nText } = parseNotice(hiData.notice);
  if (nLabel) b.text['page:noticeLabel'] = nLabel;
  if (nText) b.html['page:noticeText'] = rich(nText);

  if (hiData.emergency) {
    b.text['page:em.title'] = hiData.emergency.title;
    hiData.emergency.items?.forEach((it: string, i: number) => (b.text[`page:em.it.${i}`] = it));
  }
  if (hiData.callout) {
    b.text['page:callout.title'] = hiData.callout.title;
    b.text['page:callout.text'] = hiData.callout.text;
  }

  const allSections: DiseaseSection[] = hiData.sections ?? [];
  allSections.forEach((s, si) => {
    b.text[`page:s.${si}.heading`] = s.heading;
    b.text[`page:s.${si}.nav`] = s.navLabel || s.heading;
    if (s.notice) b.html[`page:s.${si}.notice`] = rich(s.notice);
    if (s.image?.alt) b.attr[`page:s.${si}.imgAlt`] = s.image.alt;

    s.paragraphs?.forEach((p, pi) => {
      b.html[`page:s.${si}.p.${pi}`] = rich(p);
      b.text[`page:s.${si}.pLead.${pi}`] = stripColon(p);
    });
    s.items?.forEach((it, ii) => {
      b.html[`page:s.${si}.it.${ii}`] = itemHtml(it);
    });
    s.figures?.forEach((f, fi) => {
      b.attr[`page:s.${si}.fig.${fi}.alt`] = f.alt;
      b.text[`page:s.${si}.fig.${fi}.label`] = `${t('hi', 'common.photoNeeded')}: ${f.alt}`;
    });
    s.subsections?.forEach((sub, ji) => {
      if (sub.heading) {
        b.text[`page:s.${si}.sub.${ji}.h`] = sub.heading;
        b.text[`page:s.${si}.sub.${ji}.hColon`] = stripColon(sub.heading);
      }
      sub.paragraphs?.forEach((p, pi) => {
        b.html[`page:s.${si}.sub.${ji}.p.${pi}`] = rich(p);
        b.text[`page:s.${si}.sub.${ji}.pLead.${pi}`] = stripColon(p);
      });
      sub.items?.forEach((it, ii) => {
        b.html[`page:s.${si}.sub.${ji}.it.${ii}`] = itemHtml(it);
      });
      sub.figures?.forEach((f, fi) => {
        b.attr[`page:s.${si}.sub.${ji}.fig.${fi}.alt`] = f.alt;
        b.text[`page:s.${si}.sub.${ji}.fig.${fi}.label`] = `${t('hi', 'common.photoNeeded')}: ${f.alt}`;
      });
    });
    s.below?.forEach((bel, ji) => {
      if (bel.heading) b.text[`page:s.${si}.bel.${ji}.h`] = bel.heading;
      bel.paragraphs?.forEach((p, pi) => {
        b.html[`page:s.${si}.bel.${ji}.p.${pi}`] = rich(p);
      });
      bel.items?.forEach((it, ii) => {
        b.html[`page:s.${si}.bel.${ji}.it.${ii}`] = itemHtml(it);
      });
      bel.figures?.forEach((f, fi) => {
        b.attr[`page:s.${si}.bel.${ji}.fig.${fi}.alt`] = f.alt;
      });
    });
    if (s.table) {
      s.table.headers.forEach((h, hi) => (b.text[`page:s.${si}.tbl.h.${hi}`] = h));
      s.table.rows.forEach((r, ri) =>
        r.forEach((c, ci) => (b.html[`page:s.${si}.tbl.r.${ri}.${ci}`] = rich(c))),
      );
    }
    if (s.videos) {
      if (s.videos.note) b.text[`page:s.${si}.vid.note`] = s.videos.note;
      s.videos.items?.forEach((v, vi) => (b.text[`page:s.${si}.vid.${vi}`] = v.title));
    }
    if (/reference/.test(s.id) && s.paragraphs) {
      b.text[`page:s.${si}.refsShow`] = t('hi', 'diseasePage.showReferences', { n: String(s.paragraphs.length) });
    }
  });

  const { closing, closingName, closingTagline } = splitClosingSections(allSections);
  if (closing) {
    if (closingName) b.text['page:closingName'] = closingName;
    closingTagline.forEach((p, i) => (b.html[`page:closingTag.${i}`] = rich(p)));
  }

  if (hiData.consultation) {
    b.text['page:consult.heading'] = hiData.consultation.heading;
    b.text['page:consult.intro'] = hiData.consultation.intro;
  }
}

export function listBundleSlugs(): string[] {
  const slugs = ['shared', '404'];
  for (const p of pages) {
    if (hasContent('hi', p.content)) slugs.push(p.content);
  }
  if (hasContent('hi', 'pages/doctors')) {
    const docs = getContent('hi', 'pages/doctors');
    for (const d of (docs.doctors ?? []) as Doctor[]) {
      if (d.published && !d.profileHref && d.slug) slugs.push(`doctors/${d.slug}`);
    }
  }
  return [...new Set(slugs)];
}

export function buildBundle(slug: string): I18nBundle {
  if (slug === 'shared') return buildSharedBundle();
  const b = emptyBundle();
  if (slug === '404') {
    b._meta = {
      title: `${t('hi', 'notFound.title')} | ${site.name}`,
      description: t('hi', 'notFound.text'),
    };
    return b;
  }
  if (slug === 'home' && hasContent('hi', 'home')) addHomeBundle(b);
  else if (slug === 'pages/about' && hasContent('hi', 'pages/about')) addAboutBundle(b);
  else if (slug === 'pages/contact' && hasContent('hi', 'pages/contact')) addContactBundle(b);
  else if (slug === 'pages/privacy' && hasContent('hi', 'pages/privacy')) addPrivacyBundle(b);
  else if (slug === 'pages/disclaimer' && hasContent('hi', 'pages/disclaimer')) addDisclaimerBundle(b);
  else if (slug === 'pages/oncology' && hasContent('hi', 'pages/oncology')) addOncologyBundle(b);
  else if (slug === 'pages/nephrology' && hasContent('hi', 'pages/nephrology')) addNephrologyBundle(b);
  else if (slug === 'pages/doctors' && hasContent('hi', 'pages/doctors')) {
    const docs = getContent('hi', 'pages/doctors');
    b._meta = { title: `${docs.meta.title} | ${site.name}`, description: docs.meta.description ?? '' };
    if (docs.hero) {
      b.text['page:hero.eyebrow'] = docs.hero.eyebrow;
      b.text['page:hero.heading'] = docs.hero.heading;
      b.text['page:hero.text'] = docs.hero.text;
    }
  } else if (slug.startsWith('doctors/') && hasContent('hi', 'pages/doctors')) {
    addDoctorBundle(b, slug.slice('doctors/'.length));
  } else if (slug.startsWith('diseases/') && hasContent('hi', slug)) {
    addDiseaseBundle(b, slug.slice('diseases/'.length));
  }
  return b;
}

export const supportedLangs = langs;
