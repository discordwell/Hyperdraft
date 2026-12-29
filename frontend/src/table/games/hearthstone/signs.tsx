/** Small signs painted on jewels and tabs, and the reading of a card's words into them. */
import type { ReactNode } from 'react';
import type { Card } from './types';

export const PATHS = {
  flame: 'M12.4 1.6C13.6 6 18.8 8.4 18.8 14.6C18.8 19 15.8 22.2 12 22.2C8.2 22.2 5.2 19 5.2 14.8C5.2 11.6 7 9.8 8 7.4C9 9 9.4 9.8 9.8 11.4C11.8 9 12.8 5.4 12.4 1.6ZM12.2 13C11.6 15 9.8 15.8 9.8 18C9.8 19.6 10.8 20.6 12 20.6C13.2 20.6 14.4 19.6 14.4 18C14.4 16 12.8 15 12.2 13Z',
  lamp: 'M12 1.6V4.4M4.6 4.6L6.6 6.6M19.4 4.6L17.4 6.6M1.8 12H4.4M22.2 12H19.6M4.6 19.4L6.6 17.4M19.4 19.4L17.4 17.4M12 22.4V19.6|M12 6.6A5.4 5.4 0 1 1 12 17.4A5.4 5.4 0 1 1 12 6.6Z',
  jaws: 'M2.5 10.5C4 4.5 8 2.6 12 2.6C16 2.6 20 4.5 21.5 10.5L18.4 8.8L17 13L14.4 8.4L12 13L9.6 8.4L7 13L5.6 8.8ZM2.5 13.5C4 19.5 8 21.4 12 21.4C16 21.4 20 19.5 21.5 13.5L18.8 15.4L15.8 12.6L13.8 17L12 14.6L10.2 17L8.2 12.6L5.2 15.4Z',
  spark: 'M12 1L14.3 7.2L20.4 4.2L17.2 10L23 12.4L17 14.4L19.8 20.2L14 17.2L11.6 23L9.6 17L3.8 19.8L7 14L1 11.6L7 9.8L4.2 4L10 7Z',
  all: 'M7.5 3L9 7.6L13.4 6L11.4 10L15 12L11 13.4L12.4 17.6L8.4 15.6L6.6 20L5.2 15.4L1 16.8L3.2 12.8L-.4 11L4 9.4L2.4 5.2L6.4 7.2ZM18.6 1.6L19.6 4.4L22.4 3.4L21 6L23.4 7.4L20.8 8.2L21.6 11L19 9.6L17.8 12.2L17 9.4L14.4 10.2L15.8 7.6L13.6 6.4L16.2 5.6L15.4 3L17.8 4.2ZM19 13L20 16L23 15L21.4 17.8L24 19.2L21.2 20L22 23L19.4 21.6L18.2 24L17.2 21.2L14.6 22L16 19.2L13.6 18L16.4 17.2L15.6 14.4L18.2 15.8Z',
  card: 'M5.4 2H18.6A1.4 1.4 0 0 1 20 3.4V20.6A1.4 1.4 0 0 1 18.6 22H5.4A1.4 1.4 0 0 1 4 20.6V3.4A1.4 1.4 0 0 1 5.4 2ZM12 6.5L8 12L12 17.5L16 12Z',
  heart: 'M12 21.4C4.6 15.8 2 12 2 8C2 4.8 4.4 2.8 7 2.8C9.2 2.8 11 4 12 6C13 4 14.8 2.8 17 2.8C19.6 2.8 22 4.8 22 8C22 12 19.4 15.8 12 21.4Z',
  shield: 'M12 1.6C14.8 3.6 18 4.4 21.4 4.2C21.8 13 18.8 19 12 22.4C5.2 19 2.2 13 2.6 4.2C6 4.4 9.2 3.6 12 1.6Z',
  sword: 'M21.8 2.2L21 7.6L11.2 16.4L13.4 18.6L11.8 20.2L8.6 17L4.6 21.6L2.4 19.4L7 15.4L3.8 12.2L5.4 10.6L7.6 12.8L16.4 3Z',
  snow: 'M12 1.6V22.4M3 6.8L21 17.2M21 6.8L3 17.2M8.8 3.4L12 6L15.2 3.4M8.8 20.6L12 18L15.2 20.6M3.2 10.8L6.8 9L6.4 5M20.8 13.2L17.2 15L17.6 19M20.8 10.8L17.2 9L17.6 5M3.2 13.2L6.8 15L6.4 19|',
  body: 'M12 2.4A4.4 4.4 0 1 1 12 11.2A4.4 4.4 0 1 1 12 2.4ZM3.4 22C3.4 15.8 7 12.6 12 12.6C17 12.6 20.6 15.8 20.6 22Z',
  skull: 'M12 1.8C6.6 1.8 3 5.4 3 10.2C3 13 4.2 15 6.2 16.2V19.4A1.4 1.4 0 0 0 7.6 20.8H8.8V18.6H10.4V20.8H13.6V18.6H15.2V20.8H16.4A1.4 1.4 0 0 0 17.8 19.4V16.2C19.8 15 21 13 21 10.2C21 5.4 17.4 1.8 12 1.8ZM8.4 8.6A2.3 2.3 0 1 1 8.4 13.2A2.3 2.3 0 1 1 8.4 8.6ZM15.6 8.6A2.3 2.3 0 1 1 15.6 13.2A2.3 2.3 0 1 1 15.6 8.6Z',
  drop: 'M12 1.6C15.6 7 19 10.6 19 15A7 7 0 0 1 5 15C5 10.6 8.4 7 12 1.6Z',
  wind: 'M2 8.6H13.4A3 3 0 1 0 10.6 4.8M2 12.6H18.4A3.2 3.2 0 1 1 15.4 16.8M2 16.6H10.4A2.6 2.6 0 1 1 8 20|',
  rush: 'M2.4 3.4L14.4 12L2.4 20.6L6.2 12ZM17 2.6H21.4V21.4H17Z',
  bell: 'M12 1.8A2 2 0 0 1 14 3.8C17.2 4.8 18.8 7.4 18.8 10.8C18.8 14.6 19.8 16 21.4 17.8H2.6C4.2 16 5.2 14.6 5.2 10.8C5.2 7.4 6.8 4.8 10 3.8A2 2 0 0 1 12 1.8ZM9 19.6H15A3 3 0 0 1 9 19.6Z',
  back: 'M10 4L3 10.4L10 16.8V12.8C15.6 12.4 18.6 14.4 20.8 19.6C21.4 12.2 17.4 8 10 8Z',
  melt: 'M12 1.6L20.4 10L16.8 13.6V18A1.6 1.6 0 0 1 13.6 18V16.6L12 18.2V21A1.4 1.4 0 0 1 9.2 21V15.8L3.6 10Z',
  up: 'M12 2L21 12H15.6V22H8.4V12H3Z',
  broken: 'M11 1.4C6 2 2.4 5.8 2.4 10.6V22.4H8.6L11 16.8L6.8 12.8L11.2 7.6ZM14.8 1.9C19 3.2 21.6 6.6 21.6 10.8V22.4H12.6L15.4 16L11 12.2L15.2 7.2Z',
  splinters: 'M8.6 2.4C4.4 2.4 1.4 5.2 1.4 9C1.4 11.2 2.4 12.8 4 13.8V16.4A1.1 1.1 0 0 0 5.1 17.5H6V15.8H7.4V17.5H9.8V15.8H11.2V17.5H12.1A1.1 1.1 0 0 0 13.2 16.4V13.8C14.8 12.8 15.8 11.2 15.8 9C15.8 5.2 12.8 2.4 8.6 2.4ZM5.8 7.6A1.9 1.9 0 1 1 5.8 11.4A1.9 1.9 0 1 1 5.8 7.6ZM11.4 7.6A1.9 1.9 0 1 1 11.4 11.4A1.9 1.9 0 1 1 11.4 7.6ZM18 1L20.4 4.2L23.6 2.6L22 6L18.6 6.4ZM18.6 9.8L23.4 11.4L19.4 14.4ZM16.4 16.6L22.6 18L19 19.4L19.6 23.4L16.4 20.4ZM8 19.6L13 19.4L11 23.2Z',
  charge: 'M4 3.4L14.4 12L4 20.6L7.4 12ZM11.6 3.4L22 12L11.6 20.6L15 12Z',
} as const;
export type Sign = keyof typeof PATHS;

/** A part after `|` is filled, the part before it only drawn in line; a sign without `|` is filled. */
export function Mark({ sign, className = '' }: { sign: Sign; className?: string }) {
  const parts = PATHS[sign].split('|');
  return (
    <svg className={`hs-mark ${className}`} viewBox="0 0 24 24" aria-hidden>
      {parts.length === 2 && <path d={parts[0]} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}
      <path d={parts[parts.length - 1]} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

export interface Effect {
  sign: Sign;
  n?: string;
}
const COUNT: Record<string, string> = { a: '1', an: '1', one: '1', two: '2', three: '3', four: '4', 'all four': '4' };
const count = (w: string) => COUNT[w.toLowerCase()] ?? w;
/** What a card's words do, in signs, as far as signs can say it. The numbers are those of the words. */
const READS: [RegExp, (m: RegExpExecArray) => Effect][] = [
  [/Deal (\d+) damage to (?:all|every)/, (m) => ({ sign: 'all', n: m[1] })],
  [/[Dd]eal (\d+) damage/, (m) => ({ sign: 'spark', n: m[1] })],
  [/deal (\d+) more damage/, (m) => ({ sign: 'spark', n: `+${m[1]}` })],
  [/[Dd]eal (?:damage equal|as much damage)/, () => ({ sign: 'spark' })],
  [/[Dd]estroy all the others/, () => ({ sign: 'splinters' })],
  [/[Dd]estroy (?!all the others)/, () => ({ sign: 'skull' })],
  [/\b[Ss]ummon (?!a copy)(a|one|two|three|all four)\b/, // of whom, is chosen only as it is played (Call Them Back)
    (m) => ({ sign: 'body', n: count(m[1]) })],
  [/[Gg]ive .*?(\+\d+\/\+\d+)/, (m) => ({ sign: 'up', n: m[1] })],
  [/(\+\d+) Attack/, (m) => ({ sign: 'sword', n: m[1] })],
  [/[Rr]estore (\d+) Health/, (m) => ({ sign: 'heart', n: m[1] })],
  [/[Gg]ain (\d+) Armor/, (m) => ({ sign: 'shield', n: m[1] })],
  [/Freeze /, () => ({ sign: 'snow' })],
  [/[Tt]ake .*?back/, () => ({ sign: 'back' })],
  [/\b[Mm]elt /, () => ({ sign: 'melt' })],
  [/[Dd]raw (a|\d+) cards?/, (m) => ({ sign: 'card', n: count(m[1]) })],
];
export function effects(text: string, most = 2): Effect[] {
  const out: (Effect & { at: number })[] = [];
  for (const [read, make] of READS) {
    const m = read.exec(text);
    if (m && !(m[0].includes('eal') && out.some((e) => e.at === m.index))) out.push({ ...make(m), at: m.index });
  }
  return out.sort((a, b) => a.at - b.at).slice(0, most);
}
/** How wide the widest of them is drawn on one line, in em: a plate that has little room is set as small as that asks for. */
export const widest = (text: string, now?: number | string): number => Math.max(1, ...effects(text).map((e) => {
  const n = e.n ?? (e.sign === 'spark' && now !== undefined ? `${now}` : '');
  return n ? 1.16 + 0.56 * n.length : 1;
}));
/** "+2/+2" may go on two lines, and nowhere else. */
const broken = (n: string): ReactNode => n.split('/').flatMap((part, i) => (i ? ['/', <wbr key={i} />, part] : [part]));
/** `now`: what the rules make of the number it counts, or of the one that depends on something. It is the first that has a number, or would have one if it were known. */
export function Effects({ text, most, now }: { text: string; most?: number; now?: number | string }): ReactNode {
  const all = effects(text, most), counts = all.findIndex((e) => e.n !== undefined || e.sign === 'spark');
  return all.map((e, i) => {
    const n = i !== counts || now === undefined ? e.n : String(now);
    return <span key={i} className="hs-effect"><Mark sign={e.sign} />{n && <b>{broken(n)}</b>}</span>;
  });
}

/** The keywords that have no body of their own on a pane (Taunt is iron, Shield a second glass, Stealth a curtain). */
export const JEWELS: Record<string, Sign> = { Lifesteal: 'drop', Poison: 'skull', Windfury: 'wind', Charge: 'charge', Rush: 'rush' };

const PLAIN = /^(Taunt|Rush|Charge|Shield|Lifesteal|Poison|Stealth|Windfury|Beast|When played: .*|Costs .*|Gets .*|Choose one: .*)$/;
/** Whether a minion does something while it stands there, or when it falls. */
export function lasting(card: Card): 'bell' | 'dies' | null {
  if (/When this dies/.test(card.in_play)) return 'dies';
  const left = card.in_play.replace(/When played: [^.]*\.( It costs[^.]*\.| Summon[^.]*\.| Deal[^.]*\.| They[^.]*\.)*/g, '').split(/\.\s*/).filter((s) => s && !PLAIN.test(s.trim()));
  return left.length ? 'bell' : null;
}
