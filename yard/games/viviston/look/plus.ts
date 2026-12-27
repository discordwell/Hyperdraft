import { raw } from '../client/theme.ts';

/** The sign of a part that was made better (rules/plus.ts) where no name stands: as many crosses, each so high, in the middle of `x` and `y`. */
export function crossed(g: CanvasRenderingContext2D, { x, y, high, many }: { readonly x: number; readonly y: number; readonly high: number; readonly many: number }): void {
  g.save(); g.lineCap = 'butt'; const half = high / 2, thick = 0.24 * high, edge = 0.16 * high;
  g.beginPath(); for (let i = 0; i < many; i++) { const at = x + (i - (many - 1) / 2) * 1.12 * high; g.rect(at - half, y - thick / 2, high, thick); g.rect(at - thick / 2, y - half, thick, high); }
  g.lineJoin = 'round'; g.lineWidth = 2 * edge; g.strokeStyle = 'rgba(20,6,18,.9)'; g.stroke(); g.fillStyle = raw('plus'); g.fill(); g.restore();
}
