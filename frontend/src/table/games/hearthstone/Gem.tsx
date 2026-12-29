/** Numbers. Six shapes, always the same: a diamond is mana, an amber point Attack, a red round Health, a shield Armor, a notched blade what a weapon has left,
 *  a burst the damage of a blow.
 *  The numerals are written with a broad nib. What a move will make of a number is a smaller gem over it, until the blow is there. */
import { useMaybePlay } from '../../here';
import { useLate } from './doing';
import { useSeen, valueAt, wayOf, type Change } from '../../kit';

/** Strokes on a box 60 wide and 100 high; `L` and `C` as in a path. */
const STROKES: Record<string, string> = {
  0: 'M30 11C9 11 9 89 30 89C51 89 51 11 30 11', 1: 'M15 25L33 12L33 89', 2: 'M12 29C14 5 49 5 48 31C47 51 26 66 13 87L51 87',
  3: 'M12 19C22 5 48 8 46 29C44 43 34 46 25 46C41 45 52 54 50 69C48 92 21 95 10 80', 4: 'M37 11L9 64L55 64M41 38L41 91',
  5: 'M48 13L20 13L16 45C31 36 52 43 50 66C48 92 21 95 10 81', 6: 'M45 13C22 20 9 45 11 67C13 95 50 95 49 67C48 45 19 44 12 64',
  7: 'M10 14L51 14C40 36 29 60 25 90', 8: 'M30 47C9 40 11 11 30 11C49 11 51 40 30 47C6 57 9 89 30 89C51 89 54 57 30 47',
  9: 'M15 87C38 80 51 55 49 33C47 5 10 5 11 33C12 55 41 56 48 36', '-': 'M10 52L46 52', '+': 'M8 52L50 52M29 31L29 73',
  '?': 'M14 27C18 5 50 8 47 31C45 46 30 46 29 64M28 84L30 89',
};
const WIDE: Record<string, number> = { 1: 46, '-': 54, '+': 54 };
const NIB = [6.6, -3.6];

const written = new Map<string, string>();
/** The outline a slanted nib leaves along a stroke. */
function glyph(ch: string): string {
  const had = written.get(ch);
  if (had !== undefined) return had;
  let out = '';
  for (const part of (STROKES[ch] ?? '').split('M').slice(1)) {
    const t = part.match(/[LC]|-?[\d.]+/g) ?? [], points: number[][] = [[Number(t[0]), Number(t[1])]];
    let cmd = 'L';
    for (let i = 2; i < t.length;) {
      if (/[LC]/.test(t[i])) cmd = t[i++];
      const [x, y] = points[points.length - 1], c = t.slice(i, i + (cmd === 'L' ? 2 : 6)).map(Number);
      i += c.length;
      if (cmd === 'L') points.push(c);
      else {
        for (let k = 1; k <= 8; k++) {
          const u = k / 8, v = 1 - u, at = (a: number, b: number, d: number, e: number) => v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * d + u ** 3 * e;
          points.push([at(x, c[0], c[2], c[4]), at(y, c[1], c[3], c[5])]);
        }
      }
    }
    for (let k = 1; k < points.length; k++) {
      const [a, b] = points[k - 1], [c, d] = points[k], [nx, ny] = NIB;
      const quad = [[a - nx, b - ny], [a + nx, b + ny], [c + nx, d + ny], [c - nx, d - ny]];
      if ((c - a) * ny - (d - b) * nx > 0) quad.reverse();
      out += `M${quad.map((p) => p.map((v) => +v.toFixed(1)).join(' ')).join('L')}Z`;
    }
  }
  written.set(ch, out);
  return out;
}

export function Numeral({ text, className = '' }: { text: string; className?: string }) {
  const widths = [...text].map((c) => WIDE[c] ?? 60), all = widths.reduce((a, b) => a + b, 0);
  let x = 0;
  return (
    <svg className={`hs-numeral ${className}`} viewBox={`-6 0 ${all + 12} 100`} aria-hidden>
      {[...text].map((c, i) => {
        const at = x - (c === '1' ? 4 : 0);
        x += widths[i];
        return <path key={i} d={glyph(c)} transform={`translate(${at} 0)`} />;
      })}
    </svg>
  );
}

export type GemKind = 'mana' | 'attack' | 'health' | 'armor' | 'uses' | 'blow';

export interface GemProps {
  kind: GemKind;
  /** The path of the number on the board, or a number that does not change. */
  of?: string;
  n?: number | string;
  /** The most it can be: health sinks in its glass. */
  most?: number;
  className?: string;
  label?: string;
  /** What pointing at it tells besides its label. */
  says?: string;
  /** Which way is good for the one whose number it is. */
  good?: 'up' | 'down';
  floats?: boolean;
  /** Not drawn at 0. */
  quiet?: boolean;
  /** What it was printed as: a small point says above or below that, and it is gold where that is good and red where it is not. */
  printed?: number;
  /** What is held against the printed number, where that is not the number itself: all of a hurt one's Health. */
  whole?: number;
  /** What it would be, where the board after the move does not say it: a minion that falls is a card with its printed numbers again. */
  falls?: boolean;
  /** What it would be before a move is weighed: what is taken up already says it. */
  would?: number | null;
}

export function Gem({ kind, of, n, most, className = '', label, says, good = 'up', floats = true, quiet, printed, whole, falls, would }: GemProps) {
  const play = useMaybePlay(), late = useLate(of), live = useSeen(of, late || undefined); // no match in a picture outside one, where nothing is `of` a board
  // Health and Armor are what they are with the blow, and swell: counted down, 24 stood at 22 for a blow of 4 (2026-12-29).
  const struck = live.came && (kind === 'health' || kind === 'armor') && play ? valueAt(play.board, of!) : undefined;
  const now = of ? struck ?? live.now : n, told = (to: number): Change => ({ from: now, to, by: to - Number(now), unsure: false });
  const will = falls ? (kind === 'health' ? told(0) : null) : live.then ?? (would == null || would === now ? null : told(would)), change = will ?? live.went;
  if ((now ?? null) === null && !change) return null;
  if (quiet && !now && !change) return null;
  const size = Number(now), low = kind === 'health' && most && size < most ? 1 - Math.max(0, size) / most : 0;
  const text = String(now ?? change?.to ?? ''), then = will ? String(will.to) : ''; // of one that is still to come, its number is the one it will have
  const than = printed === undefined || Number.isNaN(size) || (whole ?? size) === printed ? undefined : (whole ?? size) > printed ? 'more' : 'less';
  return (
    <span
      ref={of && floats ? play?.bind(`stat:${of}`) : undefined} className={`hs-gem ${className}`} data-gem={kind} data-late={late || undefined} data-good={good} data-change={wayOf(change, good)} data-came={live.came ? '' : undefined}
      data-than={than} data-worth={than && ((than === 'more') === (kind !== 'mana') ? 'good' : 'bad')}
      data-say={says} aria-label={label ? `${label} ${text}${will ? `, would be ${then}` : ''}` : undefined}
    >
      <i className="hs-gem-body" style={low ? { '--low': `${Math.round(low * 100)}%` } as React.CSSProperties : undefined} data-low={low ? '' : undefined} />
      <Numeral text={text} />
      {than && <i className="hs-than" />}
      {change && (now ?? null) !== null && <span className="hs-will" data-went={will ? undefined : ''} data-last={kind === 'health' && change.to === 0 ? '' : undefined}><i className="hs-gem-body" /><Numeral text={String(change.to)} /></span>}
    </span>
  );
}
