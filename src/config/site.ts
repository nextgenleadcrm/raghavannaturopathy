// Shared site data: contact details, navigation and footer links.
// Single source for header, footer and (later) pages. Keep URLs as in the live WordPress site.

export const site = {
  name: 'Raghavan Naturopathy',
  brandName: 'RAGHAVAN NATUROPATHY',
  domain: 'https://raghavannaturopathy.com',
  // Primary phone/WhatsApp (CLAUDE.md: Contact page uses ...484, to confirm)
  phoneTel: '+919231421482',
  phoneDisplay: '9231421482',
  whatsappUrl: 'https://wa.me/919231421482',
  // Shown in the footer address block
  phoneNumbers: ['9231421482', '9231421483', '9231421484'],
  patnaAddress:
    'Raghavan Naturopathy, Vedant Hospital, House No. 5, Near Bandhan Bank, Devi Asthan Road, New Harni Chak, Anisabad, Patna – 800002',
  // Short footer description. The old aboutText promised to help patients "avoid or
  // delay dialysis and organ transplants" and named team members not listed elsewhere;
  // both removed pending owner review (TODO.md).
  footerTagline: 'पटना, बिहार में मेटाबॉलिक और प्राकृतिक देखभाल केंद्र।',
  copyright: '© 2026 Raghavan Naturopathy. All rights reserved.',
} as const;

export const bookingLabel = 'अपॉइंटमेंट बुक करें';

export interface NavLink {
  label: string;
  href: string;
}

// Header "Diseases" dropdown: every disease page that exists on the site.
export const diseaseNav: NavLink[] = [
  { label: 'Diabetes Care', href: '/diabetes/' },
  { label: 'Kidney Care', href: '/kidney/' },
  { label: 'Liver Health', href: '/liver/' },
  { label: 'Autoimmune Care', href: '/autoimmune-diseases/' },
  { label: 'Cancer Care', href: '/cancer/' },
  { label: 'Heart Care', href: '/heart-diseases/' },
  { label: 'Neurology', href: '/neurology/' },
];

export const mainNav: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Contact', href: '/contact/' },
  { label: 'About', href: '/about/' },
];

// Footer "रोग" (diseases) list
export const footerDiseases: NavLink[] = [
  { label: 'Kidney', href: '/kidney/' },
  { label: 'Diabetes', href: '/diabetes/' },
  { label: 'Liver', href: '/liver/' },
  { label: 'Heart', href: '/heart-diseases/' },
  { label: 'Cancer', href: '/cancer/' },
  { label: 'Autoimmune', href: '/autoimmune-diseases/' },
  { label: 'Neurology', href: '/neurology/' },
];

export const socialLinks = [
  { label: 'Facebook', href: 'https://www.facebook.com/raghavannaturopathy/' },
  { label: 'Instagram', href: 'https://www.instagram.com/raghavannaturopathypatna/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@RaghavanNaturopathyPatna' },
] as const;
