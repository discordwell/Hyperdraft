// Many of her hands at once: more than six do not stand side by side with their words over them. They stand in two rows, the hands of the one between those of the other, each with only its name,
// and one place over them all has the words of the one that is pointed at. Reckoned from the page's size alone, as `row.ts` is (asked for so, 2026-12-23).
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';
import type { Sized } from './row.ts';

/** One hand: where it stands, where its name ends, all that is pressed for it, and whether it is in the row behind. */
export type InMany = { readonly thing: Sized; readonly name: number; readonly all: Sized; readonly arm: number; readonly far: boolean };
export type Many = { readonly stand: Stand; readonly told: { readonly top: number; readonly h: number }; readonly at: readonly InMany[] };

/** So many stand with all their words over them on a desk. A phone has not the height for that: there each has only its name. */
export const FEW = 6;
/** For a desk and a phone: how large she is and how low, where the words of one begin and how high they may be, how high a name is, how many stand in one row, and how wide each may be. */
const SIZES = { desk: { w: 0.62, y: 0.66, top: 66, h: 128, name: 28, row: 7, col: 230, gap: 14 }, phone: { w: 0.6, y: 0.7, top: 42, h: 60, name: 14, row: 5, col: 190, gap: 6 } } as const;
/** How much of its height a hand has over its middle, and down to where it is only an arm. */
const OVER = 0.42, UNDER = 0.86;

/** `waits`: the first of them is not one of the others: it stands apart at the far left (asked for so, 2026-12-23). */
export function manyOf(box: Pick<DesignBox, 'size' | 'form'>, all: number, waits = false): Many {
  if (!waits) return rowsOf(box, all, 0);
  const apart = box.size.w * (box.form === 'phone' ? 0.135 : 0.125), of = rowsOf(box, all - 1, apart), top = of.at.reduce((a, b) => (b.name < a.name ? b : a)), x = apart * 0.56, at = { ...top, thing: { ...top.thing, x, w: Math.min(apart, top.thing.w) }, all: { ...top.all, x, w: apart }, arm: 0, far: false };
  return { ...of, at: [at, ...of.at.map((a) => ({ ...a, arm: a.arm + 1 }))] };
}
/** `from`: how much of the page is not theirs, at the left. */
function rowsOf({ size: { w: page, h }, form }: Pick<DesignBox, 'size' | 'form'>, n: number, from: number): Many {
  const w = page - from, z = SIZES[form === 'phone' ? 'phone' : 'desk'], stand = { x: page * 0.5, y: h * z.y, w: page * z.w }, back = stand.y - 0.026 * stand.w, rows = n > z.row ? 2 : 1, behind = rows === 1 ? 0 : Math.ceil(n / 2), cols = Math.max(behind, n - behind);
  const first = z.top + z.h, room = back - first - rows * z.name, half = rows === 2 && n % 2 === 0 ? 0.5 : 0, col = Math.min(z.col, (w - 2 * z.gap - z.gap * (cols - 1)) / (cols + half)), high = Math.min(room / (rows === 1 ? OVER + UNDER : OVER * 2 + UNDER + 0.62), col * 0.95), pitch = (OVER + 0.62) * high + z.name;
  // What is over is over them all: the hands stand on her back.
  const base = back - UNDER * high, step = col + z.gap;
  const at = Array.from({ length: n }, (_, i): Omit<InMany, 'arm'> => {
    const far = i < behind, k = far ? i : i - behind, of = far ? behind : n - behind, x = from + w * 0.5 + (k - (of - 1) / 2) * step + (half === 0 ? 0 : far ? -step / 4 : step / 4), y = far ? base - pitch : base, name = y - OVER * high, top = name - z.name, foot = far ? base - OVER * high - z.name : back;
    return { thing: { x, y, w: Math.min(col, high * 1.35), h: high }, name, all: { x, y: (top + foot) / 2, w: col, h: foot - top }, far };
  });
  const order = at.map((_, i) => i).sort((a, b) => at[a]!.thing.x - at[b]!.thing.x);
  return { stand, told: { top: z.top, h: z.h }, at: at.map((a, i) => ({ ...a, arm: order.indexOf(i) })) };
}
