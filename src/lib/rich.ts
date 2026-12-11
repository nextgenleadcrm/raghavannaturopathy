// Turns editor-friendly markers in CMS text into inline markup.
// **x**  -> <strong class="font-bold text-title">x</strong>
// ~~x~~  -> <strong class="text-title">x</strong>
// __x__  -> <strong>x</strong>
// {{x}}  -> <span class="italic text-gray-500">x</span>   (placeholder that the owner still needs to fill in)
// Input is escaped first, so only these markers produce HTML.
export function rich(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-title">$1</strong>')
    .replace(/~~(.+?)~~/g, '<strong class="text-title">$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/\{\{(.+?)\}\}/g, '<span class="italic text-gray-500">$1</span>');
}
