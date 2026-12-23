/** Numbers. Four shapes, always the same: a diamond is mana, an amber point Attack, a red round Health, a shield Armor.
 *  The numerals are written with a broad nib. A gem shows what a move being weighed would make of its number. */
import { useMaybePlay } from '../../here';
import { useLate, useSettled } from './doing';
import { valueAt } from '../../kit';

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

export type GemKind = 'mana' | 'attack' | 'health' | 'armor';

export interface GemProps {
  kind: GemKind;
  /** The path of the number on the board, or a number that does not change. */
  of?: string;
  n?: number;
  /** The most it can be: health sinks in its glass. */
  most?: number;
  className?: string;
  label?: string;
  /** Which way is good for the one whose number it is. */
  good?: 'up' | 'down';
  floats?: boolean;
  /** Not drawn at 0. */
  quiet?: boolean;
  /** What it was printed as: more shines, less is dull. */
  printed?: number;
  /** What it would be, where the board after the move does not say it: a minion that falls is a card with its printed numbers again. */
  falls?: boolean;
  /** What a blow takes, where that is more than there is left. */
  by?: number;
}

export function Gem({ kind, of, n, most, className = '', label, good = 'up', floats = true, quiet, printed, falls, by }: GemProps) {
  const play = useMaybePlay(); // none in a picture outside a match, where nothing is `of` a board
  const now = of ? play && valueAt(play.board, of) : n, late = useLate(of), seen = useSettled(now, late), will = (of && play?.preview?.change(of)) || null;
  const change = !falls ? will && (by !== undefined && will.by ? { ...will, by } : will) : kind === 'health' ? { to: 0, by: -Number(now) } : null;
  if ((now ?? null) === null && !change) return null;
  if (quiet && !now && !change) return null;
  const shown = change ? change.to : seen, size = Number(shown);
  const way = !change ? undefined : change.by === null ? 'unsure' : (change.by > 0) === (good === 'up') ? 'good' : 'bad';
  const low = kind === 'health' && most && size < most ? 1 - Math.max(0, size) / most : 0;
  const text = shown === null || shown === undefined ? '' : String(shown);
  return (
    <span
      ref={of && floats ? play?.bind(`stat:${of}`) : undefined} className={`hs-gem ${className}`} data-gem={kind} data-late={late || undefined} data-good={good} data-change={way}
      data-more={printed !== undefined && size !== printed ? (size > printed ? 'more' : 'less') : undefined}
      aria-label={label ? `${label} ${now ?? ''}${change ? `, would be ${text}` : ''}` : undefined}
    >
      <i className="hs-gem-body" style={low ? { '--low': `${Math.round(low * 100)}%` } as React.CSSProperties : undefined} data-low={low ? '' : undefined} />
      <Numeral text={text} />
      {change?.by ? <Numeral className="hs-delta" text={`${change.by > 0 ? '+' : '-'}${Math.abs(change.by)}`} /> : null}
    </span>
  );
}
