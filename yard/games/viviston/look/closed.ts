// The cubicles that are not open yet: her own hide has grown over them, with a pale scar down its middle, and there it parts when a find opens one (asked for so, 2026-12-23). `body/closed.py` cuts it out of her painted hide. In dots of her picture.

/** Of each its number (`rules/cubicles.ts`), where it is on the sheet, where that lies on her, as left, top, how wide and how high, and where along her its scar is. */
export type Closed = { /** a file of `art/` */ readonly picture: string; readonly all: readonly { readonly n: number; readonly cut: readonly [number, number, number, number]; readonly at: readonly [number, number, number, number]; readonly seam: number }[] };
/** So long it takes to part, in seconds (asked for so, 2026-12-23). */
export const PARTS = 0.5;
/** So much of its edge lies on the hide round it, and so high is each strip in which it is drawn as it parts. */
const ON_HER = 9, ROW = 1.5;

/** `gone`: how far it has parted, 0 to 1: first in the middle of its scar, then to both ends, and each half draws back to its own side. `hide`: the picture of this one alone. */
export function hideOver(g: CanvasRenderingContext2D, hide: HTMLCanvasElement, { at: [left, top, wide, high], seam }: Closed['all'][number], gone: number): void {
  if (gone >= 1) return; if (gone <= 0) return void g.drawImage(hide, left, top, wide, high);
  const fine = hide.width / wide, tall = hide.height / high, how = 1 - (1 - gone) ** 1.8, lips: [number[][], number[][]] = [[], []];
  for (let y = 0; y < high; y += ROW) {
    const v = Math.abs((2 * (y + ROW / 2)) / high - 1), by = Math.max(0, Math.min(1, how * 1.7 - 0.7 * v * v)), h = Math.min(ROW, high - y);
    for (const [i, from, to] of [[0, left, seam], [1, left + wide, seam]] as const) {
      const edge = from + Math.sign(to - from) * ON_HER, lip = to + (edge - to) * by, x = Math.min(from, lip), w = Math.abs(lip - from); if (by >= 1) continue;
      g.drawImage(hide, (Math.min(from, to) - left) * fine, y * tall, Math.abs(to - from) * fine, h * tall, x, top + y, w, h + 0.2); if (by > 0) lips[i]!.push([lip, top + y]);
    }
  }
  // Each edge is the scar, pale, and dark on the side of the opening.
  for (const [i, line] of lips.entries()) for (const [css, thick, off] of [['rgba(20,5,16,.55)', 2.6, 1.6], ['#c98a97', 1.7, 0]] as const) { g.strokeStyle = css; g.lineWidth = thick; g.lineJoin = 'round'; g.beginPath(); for (const [x, y] of line) g.lineTo(x! + (i === 0 ? off : -off), y!); g.stroke(); }
}
