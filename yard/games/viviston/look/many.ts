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
type Sizes = { readonly w: number; readonly x: number; readonly y: number; readonly top: number; readonly h: number; readonly name: number; readonly row: number; readonly col: number; readonly gap: number };
const SIZES: Readonly<Record<'desk' | 'phone', Sizes>> = { desk: { w: 0.62, x: 0.5, y: 0.69, top: 66, h: 128, name: 28, row: 7, col: 230, gap: 14 }, phone: { w: 0.6, x: 0.5, y: 0.715, top: 42, h: 60, name: 14, row: 5, col: 190, gap: 6 } };
/** On her own page there is no bar and nothing is asked: she is as large as the page has room for, and so far from its middle that there is as much room behind her as before her. */
export const HERS: typeof SIZES = { desk: { ...SIZES.desk, w: 0.75, x: 0.47, y: 0.665, top: 24, col: 300 }, phone: { ...SIZES.phone, w: 0.66, x: 0.47, y: 0.69, top: 12, h: 66 } };
/** How much of its height a hand has over its middle, down to where it is only an arm, and down to where the names of the row before it may begin. The hands of that row are nearer, and larger. */
const OVER = 0.42, UNDER = 0.86, FREE = 0.52, NEARER = 1.3;

/** Under a name stands in small letters which way it has grown: so much higher every name is then. */
const WAY = { desk: 14, phone: 9 } as const;
/** `waits`: the first of them is not one of the others: it stands apart at the far left (asked for so, 2026-12-23). `ways`: one of them has grown one of its ways. */
export function manyOf(box: Pick<DesignBox, 'size' | 'form'>, all: number, { waits = false, ways = false, of: given = SIZES }: { readonly waits?: boolean; readonly ways?: boolean; readonly of?: typeof SIZES } = {}): Many {
  const higher = (k: 'desk' | 'phone'): Sizes => ({ ...given[k], name: given[k].name + (ways ? WAY[k] : 0) }), sizes = { desk: higher('desk'), phone: higher('phone') };
  if (!waits) return rowsOf(box, all, 0, sizes);
  const apart = box.size.w * (box.form === 'phone' ? 0.135 : 0.125), of = rowsOf(box, all - 1, apart, sizes), top = of.at.reduce((a, b) => (b.name < a.name ? b : a)), x = apart * 0.56, at = { ...top, thing: { ...top.thing, x, w: Math.min(apart, top.thing.w) }, all: { ...top.all, x, w: apart }, arm: 0, far: false };
  return { ...of, at: [at, ...of.at.map((a) => ({ ...a, arm: a.arm + 1 }))] };
}
/** `from`: how much of the page is not theirs, at the left. */
function rowsOf({ size: { w: page, h }, form }: Pick<DesignBox, 'size' | 'form'>, n: number, from: number, sizes: typeof SIZES): Many {
  const w = page - from, z = sizes[form === 'phone' ? 'phone' : 'desk'], stand = { x: page * z.x, y: h * z.y, w: page * z.w }, back = stand.y - 0.026 * stand.w, rows = n > z.row ? 2 : 1, behind = rows === 1 ? 0 : Math.ceil(n / 2), cols = Math.max(behind, n - behind);
  const first = z.top + z.h, room = back - first - rows * z.name, half = rows === 2 && n % 2 === 0 ? 0.5 : 0, col = Math.min(z.col, (w - 2 * z.gap - z.gap * (cols - 1)) / (cols + half)), far = Math.min(room / (rows === 1 ? OVER + UNDER : OVER + FREE + NEARER * (OVER + UNDER)), col * 0.95), near = rows === 1 ? far : Math.min(NEARER * far, col * 1.05);
  // What is over is over them all: the hands stand on her back.
  const base = back - UNDER * near, step = col + z.gap;
  const at = Array.from({ length: n }, (_, i): Omit<InMany, 'arm'> => {
    const behindThem = i < behind, high = behindThem ? far : near, k = behindThem ? i : i - behind, of = behindThem ? behind : n - behind, x = from + w * 0.5 + (k - (of - 1) / 2) * step + (half === 0 ? 0 : behindThem ? -step / 4 : step / 4), foot = behindThem ? base - OVER * near - z.name : back, y = behindThem ? foot - FREE * far : base, name = y - OVER * high, top = name - z.name;
    return { thing: { x, y, w: Math.min(col, high * 1.35), h: high }, name, all: { x, y: (top + foot) / 2, w: col, h: foot - top }, far: behindThem };
  });
  const order = at.map((_, i) => i).sort((a, b) => at[a]!.thing.x - at[b]!.thing.x);
  return { stand, told: { top: z.top, h: z.h }, at: at.map((a, i) => ({ ...a, arm: order.indexOf(i) })) };
}
