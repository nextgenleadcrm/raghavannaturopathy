// Shared pure formatting helpers for DiseasePage.astro and the Hindi i18n bundle generator.
// Keeping these in one module guarantees English HTML slots and Hindi translation maps stay 1:1.
import { site } from '../config/site';
import { rich } from './rich';

export interface DiseaseItem {
  title?: string;
  text?: string;
}

export interface DiseaseSub {
  heading?: string;
  icon?: string;
  paragraphs?: string[];
  items?: (string | DiseaseItem)[];
  figures?: { src?: string; video?: string; alt: string; position?: 'left' | 'center' | 'right'; fit?: 'crop' | 'whole' }[];
}

export interface DiseaseSection {
  id: string;
  heading: string;
  navLabel?: string;
  paragraphs?: string[];
  items?: (string | DiseaseItem)[];
  table?: { headers: string[]; rows: string[][] };
  tableStyle?: string;
  image?: { src: string; alt: string };
  figures?: { src?: string; video?: string; alt: string; position?: 'left' | 'center' | 'right'; fit?: 'crop' | 'whole' }[];
  notice?: string;
  subsections?: DiseaseSub[];
  below?: DiseaseSub[];
  layout?: 'split' | 'grid';
  panel?: 'left' | 'right';
  figuresIn?: 'panel' | 'top' | 'text' | 'intro';
  tone?: 'navy';
  videos?: { items: { id: string; title: string }[]; note?: string; titleLang?: string };
}

export const INTRO_MIN = 220;
export const INTRO_REST = 120;

export function splitEyebrows(eyebrow = ''): string[] {
  return eyebrow
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseNotice(notice?: string): { label?: string; text?: string } {
  if (!notice) return {};
  const parts = notice.match(/^\*\*([^*]+?):\*\*\s*([\s\S]*)$/);
  return parts ? { label: parts[1], text: parts[2] } : { text: notice };
}

export function splitIntro(text: string, min = INTRO_MIN, forceSplit = false): [string, string] {
  const end = /[.!?।]["”']?\s+/g;
  let firstSplit: [string, string] | null = null;
  for (let m; (m = end.exec(text)); ) {
    const at = m.index + m[0].length;
    const head = text.slice(0, at);
    if ((head.match(/\*\*/g) ?? []).length % 2) continue;
    const rest = text.slice(at).trim();
    if (!firstSplit && rest) firstSplit = [head.trim(), rest];
    if (at < min) continue;
    if (rest.length >= INTRO_REST) return [head.trim(), rest];
  }
  if (forceSplit && firstSplit) return firstSplit;
  return [text, ''];
}

export function artTitleOf(title: string): string {
  return title.replace(new RegExp(`\\s+(?:[–—-]|at)\\s+${site.name}$`), '');
}

export function itemHtml(i: string | DiseaseItem): string {
  return typeof i === 'string'
    ? rich(i)
    : i.title
      ? rich(`**${i.title}:** ${i.text ?? ''}`)
      : rich(i.text ?? '');
}

export function splitClosingSections(allSections: DiseaseSection[]) {
  const last = allSections[allSections.length - 1];
  const closing = last && ['first-step', 'begin'].includes(last.id) ? last : undefined;
  const sections = closing ? allSections.slice(0, -1) : allSections;
  const closingName = closing?.below?.[0]?.paragraphs?.[0]?.replace(/\*\*/g, '');
  const closingTagline = closing?.below?.flatMap((b) => b.paragraphs ?? []).slice(1) ?? [];
  return { closing, sections, closingName, closingTagline };
}

export const stripColon = (s: string) => s.trim().replace(/[:：]\s*$/, '');
