// Doctors: the Our Doctors page (/doctors/), one profile page per doctor (/doctors/<slug>/), the
// "Meet our doctors" strip on the home page and the "Doctors for this condition" box on disease pages.
// Everything comes from src/content/<lang>/pages/doctors.json (editable in /cms/).
//
// A doctor shows on the site only with "published": true and a name. "profileHref" sends the doctor's
// card to an existing page instead of a generated profile (the founder's card goes to /about/).
// "interests" link to disease pages; a doctor appears on each disease page listed there.
import type { Lang } from '../i18n';
import { getContent, isPublished, pageUrl } from '../i18n/pages';

export interface Interest {
  title: string;
  href?: string;
}

// One part of a profile section: a paragraph, a small heading, a tick list or a table. Text may use **bold**.
export type Block =
  | { type: 'text'; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; headers: string[]; rows: { cells: string[] }[] };

export interface Section {
  heading: string;
  blocks: Block[];
}

export interface Doctor {
  slug: string;
  published: boolean;
  profileHref?: string;
  // Leaves out the Call and WhatsApp buttons on the doctors list.
  hideContact?: boolean;
  // Leaves out only the Call button on the doctors list.
  hideCall?: boolean;
  // Own number for this doctor's Call and WhatsApp buttons (10 digits, no +91). Empty = the clinic's number.
  phone?: string;
  founder?: boolean;
  name: string;
  credentials?: string;
  role?: string;
  clinic?: string;
  photo?: string;
  summary?: string;
  bio?: string[];
  qualifications?: string[];
  // Shown in a highlight panel inside the Qualifications box.
  awards?: string[];
  experience?: string[];
  interests?: Interest[];
  languages?: string[];
  timings?: string[];
  registration?: string;
  // Extra lines for the side card ("Designation", "Education", ...).
  facts?: { label: string; value: string }[];
  // Longer profile, in order; listed under "On this page".
  sections?: Section[];
  faq?: { question: string; answer: string }[];
  // The booking card at the end; empty uses the site's usual text.
  cta?: { heading?: string; text?: string };
  // Medical note shown before the booking card.
  note?: string;
}

// "Clinical Philosophy" -> "clinical-philosophy", for links to a section.
export const sectionId = (heading: string) =>
  heading
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const KEY = 'pages/doctors';

// The page's text (title, labels, home strip), or undefined when the page is not published in this language.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function doctorsPage(lang: Lang): any {
  return isPublished(lang, KEY) ? getContent(lang, KEY) : undefined;
}

// A section of the Our Doctors page; its buttons use the Patna numbers of the department.
export interface DoctorGroup {
  title: string;
  subtitle?: string;
  department: 'kidney' | 'cancer';
  doctors: string[];
}

// Published doctors, in the file's order (the founder first).
export function getDoctors(lang: Lang): Doctor[] {
  const page = doctorsPage(lang);
  return ((page?.doctors ?? []) as Doctor[]).filter((d) => d.published && d.name?.trim() && d.slug?.trim());
}

// Doctors with their own generated profile page (no profileHref).
export const profileDoctors = (lang: Lang) => getDoctors(lang).filter((d) => !d.profileHref);

// Link to a doctor's profile.
export const doctorHref = (lang: Lang, d: Doctor) => pageUrl(lang, d.profileHref || `/doctors/${d.slug}/`);

// Doctors who list a page (for example "/kidney/") among their interests.
export const doctorsFor = (lang: Lang, path: string) =>
  getDoctors(lang).filter((d) => d.interests?.some((i) => i.href === path));

// "Dr. Vijay Raghavan" -> "VR", for a doctor without a photo.
export const initials = (name: string) =>
  name
    .replace(/^dr\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
