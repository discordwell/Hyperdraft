/** The words of a card, and what the ones that are Magic's own mean, as far as a card has room for it: "Reach" and "Evolve" alone say nothing to somebody who has to choose. (Decided by the coordinator, 29 December 2026: "nobody can choose
 *  what to give back without knowing what it does".) */
import { termsIn } from '../kit/Words';
import type { Card } from './shape';
import { TERMS } from './signs';

/** `lead`: a word that stands for itself on the card, with its price; `means`: what that is. Without a lead it is a sentence of the card. `also`: a word from the middle of a sentence. */
export interface Line { lead?: string; text?: string; means?: string; also?: boolean }

const ROOM = 185; // letters on a card, its own and what they mean
const { Planeswalker: _, ...KNOWN } = TERMS, NAMES = Object.keys(KNOWN), PRICE = /^(?:[\s—-]*(?:\{[^}]+\}|\d+|X|[WUBRG]+))*\.?$/;
const keyOf = (part: string) => NAMES.filter((t) => part.toLowerCase().startsWith(t.toLowerCase()) && PRICE.test(part.slice(t.length))).sort((a, b) => b.length - a.length)[0];

export function plainly(card: Pick<Card, 'text' | 'name'>): Line[] {
  const own = card.text.replace(/ ?\([^)]*\)/g, '').trim();
  let room = ROOM - own.length;
  const fits = (t: string) => KNOWN[t].length <= room && !!(room -= KNOWN[t].length + 2);
  const lines = own.split('\n').filter(Boolean).flatMap((line): Line[] => {
    const parts = line.split(/, |; /), keys = parts.map(keyOf);
    if (!keys.every(Boolean)) return [{ text: /[\w}]$/.test(line) ? `${line}.` : line }]; // "Enchant creature": where lines run on, it ends
    return parts.map((part, i) => ({ lead: (part[0].toUpperCase() + part.slice(1)).replace(/\.$/, ''), means: fits(keys[i]!) ? KNOWN[keys[i]!] : undefined }));
  });
  const led = lines.flatMap(({ lead }) => (lead ? [keyOf(lead)!] : [])), inside = termsIn(lines.map((l) => l.text ?? '').join('\n'), KNOWN, card.name).filter((t) => !led.includes(t) && fits(t));
  return [...lines, ...inside.map((t): Line => ({ lead: t, means: KNOWN[t], also: true }))];
}

/** Whether the card itself says what this word means. */
export const saysItself = (card: Pick<Card, 'text' | 'name'>, term: string): boolean => plainly(card).some(({ lead, means }) => !!means && !!lead && keyOf(lead) === term);
