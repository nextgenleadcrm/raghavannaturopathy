// Shared site data: contact details, navigation and footer links.
// Single source for header, footer and pages. Keep URLs as in the live WordPress site.
// Clinic phone numbers and the WhatsApp link live in src/content/settings.json (the same in every language);
// the address, footer text and booking label live in src/content/<lang>/settings.json. Both are
// editable in the CMS (/cms/). Menu and link labels are in src/i18n/<lang>.json under "nav".
import siteConfig from '../i18n/site.json';
import settings from '../content/settings.json';

// Phone numbers per clinic: the one place they are set (src/content/settings.json, one per line, no +91).
// The footer, the Contact page and the search-engine data all read them from here (PhoneList.astro shows them).
const lines = (s: string) => s.split('\n').map((n) => n.trim()).filter(Boolean);
export type ClinicKey = 'patna' | 'purnia' | 'delhi' | 'siliguri';
// Each clinic has its own numbers for kidney and for cancer care.
export const departments = ['kidney', 'cancer'] as const;
export const clinicPhones: Record<ClinicKey, Record<(typeof departments)[number], string[]>> = {
  patna: { kidney: lines(settings.patnaKidneyPhones), cancer: lines(settings.patnaCancerPhones) },
  purnia: { kidney: lines(settings.purniaKidneyPhones), cancer: lines(settings.purniaCancerPhones) },
  delhi: { kidney: lines(settings.delhiKidneyPhones), cancer: lines(settings.delhiCancerPhones) },
  siliguri: { kidney: lines(settings.siliguriKidneyPhones), cancer: lines(settings.siliguriCancerPhones) },
};
// "9231421482" -> "92314 21482"
export const formatPhone = (n: string) => `${n.slice(0, 5)} ${n.slice(5)}`;
export const telHref = (n: string) => `tel:+91${n}`;
export const whatsappHref = (n: string) => `https://wa.me/91${n}`;

// Google Maps place id per clinic (the cid= number in the place's Google Maps link), also set in
// src/content/settings.json. When set, maps and "Get directions" open that exact place; when empty, they search the address.
export const clinicMapCid: Record<ClinicKey, string> = {
  patna: settings.patnaMapCid.trim(),
  purnia: settings.purniaMapCid.trim(),
  delhi: '',
  siliguri: '',
};
export const directionsHref = (clinic: ClinicKey, address: string) =>
  clinicMapCid[clinic]
    ? `https://www.google.com/maps?cid=${clinicMapCid[clinic]}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
export const mapEmbedSrc = (clinic: ClinicKey, query: string) =>
  clinicMapCid[clinic]
    ? `https://maps.google.com/maps?cid=${clinicMapCid[clinic]}&z=15&output=embed`
    : `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

export const site = {
  name: 'Raghavan Naturopathy',
  brandName: 'RAGHAVAN NATUROPATHY',
  // This site's domain (src/i18n/site.json: English .com, Hindi .in).
  domain: siteConfig.sites[siteConfig.lang as 'en' | 'hi'],
  whatsappUrl: settings.whatsappUrl,
  // Google listing links for the review strip on the Home page (src/content/settings.json). Empty = that button hidden; no links = strip hidden.
  googleReviewPatna: settings.googleReviewPatna,
  googleReviewPurnia: settings.googleReviewPurnia,
} as const;

// key: the label's key in src/i18n/<lang>.json, under "nav".
export interface NavLink {
  key: string;
  href: string;
}

// Header "Diseases" dropdown and footer list, in display order. Labels are in src/i18n/en.json (nav).
export const diseaseNav: NavLink[] = [
  { key: 'kidney', href: '/kidney/' },
  { key: 'cancer', href: '/cancer/' },
  { key: 'diabetes', href: '/diabetes/' },
  { key: 'sexology', href: '/sexology/' },
  { key: 'autoimmune', href: '/autoimmune-diseases/' },
  { key: 'heart', href: '/heart-diseases/' },
  { key: 'neurology', href: '/neurology/' },
  { key: 'digestive', href: '/digestive/' },
];

// Header "Our Research" dropdown, in display order. Labels are in src/i18n/en.json (nav).
// Each item links to its research page (the home page division cards link to the same pages).
export const researchNav: NavLink[] = [
  { key: 'researchStemCell', href: '/stem-cell-biology-regenerative/' },
  { key: 'researchDrugDiscovery', href: '/naturopathic-drug-discovery/' },
  { key: 'researchMolecular', href: '/molecular-cellular-biology/' },
  { key: 'researchAgeing', href: '/ageing-biology-longevity/' },
];

// Shown after the Diseases and Our Research dropdowns.
export const mainNav: NavLink[] = [
  { key: 'home', href: '/' },
  { key: 'doctors', href: '/doctors/' },
  { key: 'contact', href: '/contact/' },
  { key: 'about', href: '/about/' },
];

export const footerLinks: NavLink[] = [
  { key: 'home', href: '/' },
  { key: 'contact', href: '/contact/' },
  { key: 'about', href: '/about/' },
  { key: 'doctors', href: '/doctors/' },
  { key: 'privacyPolicy', href: '/privacy-policy/' },
  { key: 'medicalDisclaimer', href: '/medical-disclaimer/' },
];

export const socialLinks = [
  { label: 'Facebook', href: 'https://www.facebook.com/raghavannaturopathy/' },
  { label: 'Instagram', href: 'https://www.instagram.com/raghavannaturopathypatna/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@RaghavanNaturopathyPatna' },
  { label: 'WhatsApp', href: settings.whatsappUrl },
] as const;

// Clinic locations for search engines (schema.org MedicalClinic, on Home and Contact; see
// BaseLayout.astro). Addresses as on the Contact page (src/content/<lang>/pages/contact.json).
// Delhi and Siliguri are added here when the owner gives their addresses.
// Opening hours are not added: the owner has not given them (docs/plan/08-site-improvement-plan.md, D6).
export const clinics = [
  {
    name: 'Raghavan Naturopathy, Patna',
    telephone: `+91${clinicPhones.patna.kidney[0]}`,
    streetAddress: 'Vedant Hospital, House No. 5, Near Bandhan Bank, Devi Asthan Road, New Harni Chak, Anisabad',
    addressLocality: 'Patna',
    postalCode: '800002',
  },
  {
    name: 'Raghavan Naturopathy, Purnia',
    telephone: clinicPhones.purnia.kidney[0] ? `+91${clinicPhones.purnia.kidney[0]}` : undefined,
    streetAddress: 'Naka Chawk, Kasba Road, Purnia City',
    addressLocality: 'Purnia',
    postalCode: '854302',
  },
] as const;
