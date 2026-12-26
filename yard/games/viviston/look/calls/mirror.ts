// A mirror of Viviston: a flat frame of bone with six sides and a sheet of silver in it, held at each corner by a strap to a block of bone. Slack it hangs dark; taut it turns its light on somebody.
import { inked } from '../dress.ts';
import type { Spot } from '../../client/fight/arms-types.ts';
import { soft } from '../../client/signals/scene.ts';
import type { Art, G } from './call.ts';

/** How many dots its painting has, slack or taut, and how bright either is. */
const PAINTED = { w: 760, h: 484, taut: 'mirror-taut', slack: { picture: 'mirror-slack', bright: 0.8 } } as const;
export const MIRROR: readonly string[] = [...new Set([PAINTED.taut, PAINTED.slack.picture])];

/** `wide`: from block to block; `lean`: how it is turned; `taut`: how far it is drawn taut, and `lit`: how much of its light comes this way, 0 to 1. */
export function mirror(g: G, art: Art, { x, y }: Spot, wide: number, lean: number, taut: number, lit: number, seen = 1): void {
  const k = wide / PAINTED.w, draws = (name: string, much: number, bright: number): void => { if (much <= 0) return; g.globalAlpha = seen * much; g.filter = inked ? 'none' : `brightness(${bright.toFixed(2)})`; g.drawImage(art(name), -PAINTED.w / 2, -PAINTED.h / 2); };
  g.save(); g.translate(x, y); g.rotate(lean); g.scale(k, k);
  // The frame is the same in both: the sheet goes up as the straps draw.
  draws(PAINTED.slack.picture, 1 - soft(0.5, 1, taut), PAINTED.slack.bright); draws(PAINTED.taut, soft(0, 0.6, taut), 0.86 + 0.3 * lit); g.filter = 'none'; g.globalAlpha = seen;
  if (lit > 0.02 && !inked) {
    g.globalCompositeOperation = 'lighter'; const far = 0.62 * PAINTED.w, glow = g.createRadialGradient(0, 0, 0, 0, 0, far); glow.addColorStop(0, `rgba(255,250,236,${(0.62 * lit).toFixed(3)})`); glow.addColorStop(0.34, `rgba(255,232,196,${(0.2 * lit).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = glow; g.fillRect(-far, -far, 2 * far, 2 * far);
    g.rotate(-lean); for (const [dx, dy] of [[0.95, 0], [0, 0.7]] as const) { const [rx, ry] = [dx * PAINTED.w, dy * PAINTED.w], ray = g.createLinearGradient(-rx, -ry, rx, ry); ray.addColorStop(0, 'rgba(255,248,232,0)'); ray.addColorStop(0.5, `rgba(255,252,244,${(0.9 * lit).toFixed(3)})`); ray.addColorStop(1, 'rgba(255,248,232,0)'); g.strokeStyle = ray; g.lineWidth = Math.max(1 / k, 0.018 * PAINTED.w); g.beginPath(); g.moveTo(-rx, -ry); g.lineTo(rx, ry); g.stroke(); }
  }
  g.restore();
}
