// A searchlight of Viviston, on its own small platform: every district that still fights keeps one burning (an uprising, and no mirrors: asked for so by the owner, 2026-12-27). Off, its slats are shut; on, its glass is yellow, and no beam stands in the air.
import { inked } from '../dress.ts';
import type { Spot } from '../../client/fight/arms-types.ts';
import { soft } from '../../client/signals/scene.ts';
import type { Art, G } from './call.ts';

/** How many dots its painting has, on or off, and how bright either is. */
const PAINTED = { w: 760, h: 484, on: 'searchlight-on', off: { picture: 'searchlight-off', bright: 0.8 } } as const;
export const SEARCHLIGHT: readonly string[] = [PAINTED.on, PAINTED.off.picture];

/** `wide`: all of its platform; `lean`: how it is turned; `on`: how far it is switched on, and `lit`: how much of its light comes this way, 0 to 1. */
export function searchlight(g: G, art: Art, { x, y }: Spot, wide: number, lean: number, on: number, lit: number, seen = 1): void {
  const k = wide / PAINTED.w, draws = (name: string, much: number, bright: number): void => { if (much <= 0) return; g.globalAlpha = seen * much; g.filter = inked ? 'none' : `brightness(${bright.toFixed(2)})`; g.drawImage(art(name), -PAINTED.w / 2, -PAINTED.h / 2); };
  g.save(); g.translate(x, y); g.rotate(lean); g.scale(k, k);
  // All but the glass is the same in both.
  draws(PAINTED.off.picture, 1 - soft(0.5, 1, on), PAINTED.off.bright); draws(PAINTED.on, soft(0, 0.6, on), 0.86 + 0.3 * lit); g.filter = 'none'; g.globalAlpha = seen;
  if (lit > 0.02 && !inked) {
    g.globalCompositeOperation = 'lighter'; const far = 0.62 * PAINTED.w, glow = g.createRadialGradient(0, 0, 0, 0, 0, far); glow.addColorStop(0, `rgba(255,250,236,${(0.62 * lit).toFixed(3)})`); glow.addColorStop(0.34, `rgba(255,232,196,${(0.2 * lit).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = glow; g.fillRect(-far, -far, 2 * far, 2 * far);
    g.rotate(-lean); for (const [dx, dy] of [[0.95, 0], [0, 0.7]] as const) { const [rx, ry] = [dx * PAINTED.w, dy * PAINTED.w], ray = g.createLinearGradient(-rx, -ry, rx, ry); ray.addColorStop(0, 'rgba(255,248,232,0)'); ray.addColorStop(0.5, `rgba(255,252,244,${(0.9 * lit).toFixed(3)})`); ray.addColorStop(1, 'rgba(255,248,232,0)'); g.strokeStyle = ray; g.lineWidth = Math.max(1 / k, 0.018 * PAINTED.w); g.beginPath(); g.moveTo(-rx, -ry); g.lineTo(rx, ry); g.stroke(); }
  }
  g.restore();
}
