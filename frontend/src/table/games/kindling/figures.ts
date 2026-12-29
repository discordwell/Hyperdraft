/** The cut paper: every creature with its shadow and its smoke, baked by `scripts/kindling/figures.py` from the paintings. */
import measures from './figures/figures.json';

interface Measure {
  /** Width by height, with its rim; `pad` is that rim as a share of the height. */
  r: number;
  pad: number;
  ghost: number;
  /** The shadow's width by height, and where the figure lies inside it. */
  shadow?: { x: number; y: number; w: number; h: number; r: number };
  /** Its face, in shares of the figure: across, down, and how wide by its height. */
  face?: number[];
  looks?: string;
  /** From its crown down where it is, in hundredths of its width: from, to, and again after a gap (`scripts/kindling/edges.py`). */
  edge?: number[][];
}

const files = import.meta.glob('./figures/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const all = measures as unknown as Record<string, Measure>;

export const measure = (form: string): Measure => all[form] ?? { r: 1, pad: 0, ghost: 1 };
export const paper = (form: string) => files[`./figures/${form}.webp`];
export const shadow = (form: string) => files[`./figures/${form}.shadow.webp`];
export const smoke = (form: string) => files[`./figures/${form}.ghost.webp`];
/** Turned round, when it does not look the way its side does. */
export const turned = (form: string, faces: 1 | -1) => (measure(form).looks === 'left' ? 1 : measure(form).looks === 'right' ? -1 : 0) === faces;

/** Where a figure that is so `tall` is, as a path to clip by, gaps left open; below it, all goes on as its foot does. Of the shadow it casts: `cast`, `tall` as
 * that is, and that is whole from side to side. `core`: only so much of its width, about its middle. `stands`: from so far down it has only so much of it. `foot`: so much of
 * it, from the feet to the lower end of the box. */
export function outline(form: string, mirror: boolean, tall: (share: number) => string, cast = false, { core = 1, stands, foot }: { core?: number; stands?: { from: number; wide: number }; foot?: number } = {}): string | undefined {
  const m = measure(form), s = (cast && m.shadow) || { x: 0, y: 0, w: 1, h: 1 }, rows = m.edge;
  if (!rows) return undefined;
  const down = (i: number) => (i < rows.length ? tall(s.y + (s.h * i) / rows.length) : '100%');
  const boxes = rows.flatMap((row, i) => {
    const wide = Math.min(core, stands && (i + 1) / rows.length > stands.from ? stands.wide : 1), [lo, hi] = [50 - wide * 50, 50 + wide * 50];
    const pieces = cast ? [[row[0], row[row.length - 1]]] : Array.from({ length: row.length / 2 }, (_, k) => [row[2 * k], row[2 * k + 1]]);
    return pieces.map(([a, b]) => (mirror ? [100 - b, 100 - a] : [a, b])).map(([a, b]) => [Math.max(a, lo), Math.min(b, hi)]).filter(([a, b]) => b > a).map(([a, b]) => ({ a, b, i }));
  });
  if (foot) boxes.push({ a: 50 - Math.min(1, foot) * 50, b: 50 + Math.min(1, foot) * 50, i: rows.length - 1 });
  const x = (v: number) => `${+((mirror ? 1 - s.x - s.w : s.x) * 100 + v * s.w).toFixed(1)}%`;
  // One path round all the pieces: from the corner to each and back again, and the way there counts twice, which is not at all.
  return `polygon(evenodd, ${['0% 0%', ...boxes.flatMap(({ a, b, i }) => [`${x(a)} ${down(i)}`, `${x(b)} ${down(i)}`, `${x(b)} ${down(i + 1)}`, `${x(a)} ${down(i + 1)}`, `${x(a)} ${down(i)}`, '0% 0%'])].join(', ')})`;
}

/** How wide and how tall a form's shadow is where there is so much room: one with wide wings is not so tall. */
export function shade(form: string, height: number, widest: number): { wide: number; tall: number } {
  const m = measure(form), r = m.shadow?.r ?? m.r, wide = Math.min(height * r, widest);
  return { wide, tall: wide / r };
}

/** A free spot at a figure for a number `size` wide: on the side it is struck from (`side`), clear of its face. In the figure's own box. */
export function beside(at: { x: number; y: number; w: number; h: number }, form: string, mirror: boolean, side: number, y: number, size: number): { x: number; y: number } {
  const [across, down, wide] = measure(form).face ?? [0.5, 0.4, 0.2]; // a small one is mostly face
  const face = { x: at.x + (mirror ? -1 : 1) * (across - 0.5) * at.w, y: at.y + (down - 0.5) * at.h, r: wide * at.h };
  const clear = face.r * 0.75 + size * 0.45, dy = y - face.y, way = side || (face.x > at.x ? -1 : 1);
  const x = at.x + way * at.w * (side ? 0.2 : 0.05);
  const need = Math.abs(dy) < clear ? Math.sqrt(clear * clear - dy * dy) : 0;
  const out = way * Math.max(way * (x - at.x), Math.min(at.w * 0.5, way * (face.x - at.x) + need));
  return { x: out + at.w / 2, y: y - at.y + at.h / 2 };
}
