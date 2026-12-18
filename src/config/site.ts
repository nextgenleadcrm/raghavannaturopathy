// Shared site data: contact details, navigation and footer links.
// Single source for header, footer and pages. Keep URLs as in the live WordPress site.
// Phone numbers and the WhatsApp link live in src/content/settings.json (the same in every language);
// the address, footer text and booking label live in src/content/<lang>/settings.json. Both are
// editable in the CMS (/cms/). Menu and link labels are in src/i18n/<lang>.json under "nav".
import settings from '../content/settings.json';

export const site = {
  name: 'Raghavan Naturopathy',
  brandName: 'RAGHAVAN NATUROPATHY',
  domain: 'https://raghavannaturopathy.com',
  // Primary phone/WhatsApp (CLAUDE.md: Contact page uses ...484, to confirm)
  phoneTel: settings.phoneTel,
  phoneDisplay: settings.phoneDisplay,
  whatsappUrl: settings.whatsappUrl,
  // Shown in the footer address block
  phoneNumbers: settings.footerPhones
    .split('\n')
    .map((n) => n.trim())
    .filter(Boolean),
} as const;

// key: the label's key in src/i18n/<lang>.json, under "nav".
export interface NavLink {
  key: string;
  href: string;
}

// Header "Diseases" dropdown and footer list: every disease page that exists on the site.
export const diseaseNav: NavLink[] = [
  { key: 'diabetes', href: '/diabetes/' },
  { key: 'kidney', href: '/kidney/' },
  { key: 'liver', href: '/liver/' },
  { key: 'autoimmune', href: '/autoimmune-diseases/' },
  { key: 'cancer', href: '/cancer/' },
  { key: 'heart', href: '/heart-diseases/' },
  { key: 'neurology', href: '/neurology/' },
  { key: 'sexology', href: '/sexology/' },
  { key: 'digestive', href: '/digestive/' },
];

export const mainNav: NavLink[] = [
  { key: 'home', href: '/' },
  { key: 'contact', href: '/contact/' },
  { key: 'about', href: '/about/' },
];

export const footerLinks: NavLink[] = [
  { key: 'home', href: '/' },
  { key: 'about', href: '/about/' },
  { key: 'contact', href: '/contact/' },
  { key: 'privacyPolicy', href: '/privacy-policy/' },
  { key: 'medicalDisclaimer', href: '/medical-disclaimer/' },
];

export const socialLinks = [
  { label: 'Facebook', href: 'https://www.facebook.com/raghavannaturopathy/' },
  { label: 'Instagram', href: 'https://www.instagram.com/raghavannaturopathypatna/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@RaghavanNaturopathyPatna' },
] as const;
