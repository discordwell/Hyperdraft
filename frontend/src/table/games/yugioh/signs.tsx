/** Every sign of the court, cut with straight edges like the numerals. Each fills a box of 24. */
import type { SVGProps } from 'react';
import type { Card } from './types';

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'butt', strokeLinejoin: 'miter' } as const;

const PATHS = {
  blade: <path d="M12 0 16.4 4.8 15 15.4H21.6L20.7 18.2H14.2L14.9 24H9.1L9.8 18.2H3.3L2.4 15.4H9L7.6 4.8Z" />,
  shield: <path d="M2 1.4H22C23 13.2 18.7 20.2 12 24 5.3 20.2 1 13.2 2 1.4Z" />,
  /** One comes down onto the field. */
  summon: <><path d="M12 14.6 5.4 7.6H9.6V0H14.4V7.6H18.6Z" /><path d="M1.5 16.5H22.5L20.6 23.4H3.4Z" /></>,
  /** The sun goes under. */
  end: <><path d="M4.6 15A7.6 7.6 0 0 1 19.4 15ZM12 .6 13.6 5H10.4ZM3 4.6 7 7 5 9ZM21 4.6 19 9 17 7Z" /><path d="M0 16.6H24V19.2H0ZM4 21H20V23.4H4Z" /></>,
  /** On top of another card. */
  chain: <path {...line} d="M10 14 14 10M8.4 9.2 5 12.6A4.6 4.6 0 0 0 11.4 19L14.8 15.6M15.6 14.8 19 11.4A4.6 4.6 0 0 0 12.6 5L9.2 8.4" />,
  spell: <path d="M12 0 14.6 9.4 24 12 14.6 14.6 12 24 9.4 14.6 0 12 9.4 9.4Z" />,
  trap: <path d="M2 2H22L15.4 9.4 22 14.4 12 24 2 14.4 8.6 9.4Z" />,
  stays: <path d="M5 1H19V4L16.4 5.4V11L20 14.4V16.4H13.4V24H10.6V16.4H4V14.4L7.6 11V5.4L5 4Z" />,
  /** The card itself is about to be hit. */
  hit: <path d="M12 0 14.2 6 19.6 2.6 18 8.6 24 10.6 18.6 13.4 22 19 15.8 17.6 14 24 11 18.4 6 22.2 6.6 16 0 15 5.6 11.4 1.6 6 8 7Z" />,
  /** Its owner's monsters are about to fall. */
  saves: <path fillRule="evenodd" d="M2 1.4H22C23 13.2 18.7 20.2 12 24 5.3 20.2 1 13.2 2 1.4ZM10.4 5.4V9.4H6.4V12.6H10.4V16.6H13.6V12.6H17.6V9.4H13.6V5.4Z" />,
  /** It let this go by. */
  by: <path d="M0 9.6H12.4V3.4L24 12 12.4 20.6V14.4H0Z" />,
  /** Neither the one nor the other: it says nothing. */
  neither: <path d="M0 8.6H6.6V15.4H0ZM8.7 8.6H15.3V15.4H8.7ZM17.4 8.6H24V15.4H17.4Z" />,
  /** No blade reaches the one behind it. */
  spared: <path fillRule="evenodd" d="M2 1.4H22C23 13.2 18.7 20.2 12 24 5.3 20.2 1 13.2 2 1.4ZM12 3.6 9.9 5.9 10.7 12.2H7.2V14.8H10.6L10.2 19.4H13.8L13.4 14.8H16.8V12.2H13.3L14.1 5.9Z" />,
  /** So many turns are left. */
  clock: <path fillRule="evenodd" d="M12 .4A11.6 11.6 0 1 1 11.99.4ZM10.6 4.4V13.2L16.8 17.4 18.4 15 13.4 11.6V4.4Z" />,
  /** No attack any more this turn. */
  ended: <path d="M15.2 14 15 15.4H21.6L20.7 18.2H14.2L14.9 24H9.1L9.7 18.8ZM12 0 16 4.4 8.4 11.1 7.6 4.8ZM2.7 22.9 23.5 4.5 21.3 1.9.5 20.3Z" />,
  waits: <path d="M3.4 0H20.6V3H18.6C18.6 7.6 16 10.2 13.8 12 16 13.8 18.6 16.4 18.6 21H20.6V24H3.4V21H5.4C5.4 16.4 8 13.8 10.2 12 8 10.2 5.4 7.6 5.4 3H3.4Z" />,
  asks: <path d="M5 7.6C5.4 2.8 8.4.2 12.4.2 16.8.2 19.6 3 19.6 6.8 19.6 11.8 13.8 12 13.8 16.6H10.2C10.2 10.8 15.2 11 15.2 7 15.2 5 14 3.8 12.2 3.8 10.4 3.8 9.4 5 9.2 7.6ZM9.8 19H14.4V23.8H9.8Z" />,
  up: <path d="M12 3 22 20H2Z" />,
  down: <path d="M12 21 2 4H22Z" />,
  give: <path fillRule="evenodd" d="M7 1H17L18.4 6H21.4V23H2.6V6H5.6ZM8.6 9.6V13H15.4V9.6Z" />,
  charge: <path d="M14.6 0 3.6 13.6H10.4L8.2 24 20.4 9.2H13.4Z" />,
  yes: <path d="M1.6 13 5 9.4 9.6 13.8 19.4 2.6 23 5.8 9.8 21Z" />,
  no: <path d="M4.6 1.4 12 8.8 19.4 1.4 22.6 4.6 15.2 12 22.6 19.4 19.4 22.6 12 15.2 4.6 22.6 1.4 19.4 8.8 12 1.4 4.6Z" />,
  grave: <path fillRule="evenodd" d="M4.6 19.6V8.6C4.6 3.4 7.6.6 12 .6S19.4 3.4 19.4 8.6V19.6ZM10.8 4.8V7.8H7.8V10.2H10.8V16H13.2V10.2H16.2V7.8H13.2V4.8ZM1.4 21H22.6V24H1.4Z" />,
  /** A card that is out of the match. */
  banished: <path fillRule="evenodd" d="M3 0H21V24H3ZM8 5.4 5.8 7.6 9.9 12 5.8 16.4 8 18.6 12 14.3 16 18.6 18.2 16.4 14.1 12 18.2 7.6 16 5.4 12 9.7Z" />,
  /** Those that wait outside the deck. */
  deck: <><path d="M3 5H15V23H3Z" /><path d="M8 1H21V19H17.2V2.8H8Z" /></>,
} as const;

export type SignName = keyof typeof PATHS;
export const isSign = (name: string): name is SignName => name in PATHS;

export function Sign({ name, className = '', ...rest }: { name: SignName } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  return <svg viewBox="0 0 24 24" className={`yg-sign ${className}`} fill="currentColor" aria-hidden {...rest}>{PATHS[name]}</svg>;
}

/** The moments a card answers, as signs; the two a guess can name come first. */
export const MOMENTS: Record<string, { sign: SignName; words: string }> = {
  attack: { sign: 'blade', words: 'an attack' },
  summon: { sign: 'summon', words: 'a summon' },
  end: { sign: 'end', words: 'the end of a turn' },
  chain: { sign: 'chain', words: 'another card being played' },
  spell: { sign: 'spell', words: 'a spell' },
  trap: { sign: 'trap', words: 'a trap' },
  stays: { sign: 'stays', words: 'a Continuous or Equip card' },
  hit: { sign: 'hit', words: 'a card that would remove it' },
  saves: { sign: 'saves', words: 'your monsters about to be destroyed' },
};
export const inOrder = (answers: readonly string[]) => Object.keys(MOMENTS).filter((m) => answers.includes(m));
export const wordsOf = (answers: readonly string[]) => {
  const said = inOrder(answers).map((m) => MOMENTS[m].words);
  return said.length < 2 ? said.join('') : `${said.slice(0, -1).join(', ')} or ${said[said.length - 1]}`;
};

/** What a guess names: "attack", "summon" or "neither". */
export const guessSign = (said: string | undefined): SignName => MOMENTS[said ?? '']?.sign ?? 'neither';

/** What a face-down card has let go by, the largest of each kind, and what a wrong guess has ruled out: only what a guess can name. */
export function passedBy(card: Card): { went: { kind: 'attack' | 'summon'; sizes: number[]; most: number }[]; out: string[] } {
  const seen = (card.let_pass ?? []).filter((p): p is [string, number] => Array.isArray(p)), out = (card.ruled_out ?? []).filter((k) => typeof k === 'string');
  const went = (['attack', 'summon'] as const).filter((kind) => !out.includes(kind) && seen.some((p) => p[0] === kind)).map((kind) => {
    const sizes = [...new Set(seen.flatMap((p) => (p[0] === kind && p[1] > 0 ? [p[1]] : [])))];
    return { kind, sizes, most: Math.max(0, ...sizes) };
  });
  return { went, out };
}

const turns = Array.from({ length: 121 }, (_, i) => {
  const a = (i / 120) * Math.PI * 6.2, r = 1.2 + (i / 120) * 42;
  return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join('L');
/** Cut into the back of every stone. */
export const SPIRAL = `M${turns}`;
export const Spiral = () => <svg viewBox="0 0 100 100" className="yg-spiral" aria-hidden><path d={SPIRAL} /></svg>;

// ---- cracks: three stones that break differently

const rough = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const CRACKS = [11, 29, 53].map((seed) => {
  const rnd = rough(seed), out: { d: string; w: number }[] = [];
  const walk = (x: number, y: number, a: number, w: number, deep: number) => {
    let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
    while (x > 0 && x < 100 && y > 0 && y < 100) {
      const s = 4 + rnd() * 9;
      x += Math.cos(a) * s;
      y += Math.sin(a) * s;
      a += (rnd() - 0.5) * 1.3;
      d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
      if (deep < 2 && rnd() < 0.24) walk(x, y, a + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.6), w * 0.6, deep + 1);
    }
    out.push({ d, w });
  };
  for (let i = 0; i < 5; i++) walk(47 + rnd() * 6, 54 + rnd() * 8, i * 1.26 + rnd() * 0.6, 2.1, 0);
  return out;
});

export function Crack({ id, open = false }: { id: string; open?: boolean }) {
  const own = CRACKS[[...id].reduce((s, c) => s + c.charCodeAt(0), 0) % CRACKS.length];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="yg-crack" data-open={open ? '' : undefined} aria-hidden>
      <g className="yg-crack-light">{own.map((c) => <path key={c.d} d={c.d} strokeWidth={c.w} />)}</g>
      <g>{own.map((c) => <path key={c.d} d={c.d} strokeWidth={c.w} />)}</g>
    </svg>
  );
}
