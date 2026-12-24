// A mirror of Viviston as one sees it from far off: a round of living skin, silvered, held taut in a ring of bone, that turns its light on somebody.
import type { Spot } from '../../client/fight/arms-types.ts';
import type { G } from './call.ts';

/** `r`: half as wide as the ring is; `turned`: how far it has turned its face to us, 0 to 1; `lit`: how much of its light comes this way, 0 to 1. */
export function mirror(g: G, { x, y }: Spot, r: number, turned: number, lit: number): void {
  const wide = r * (0.3 + 0.62 * turned), lean = -0.32; g.save(); g.translate(x, y); g.rotate(lean);
  const skin = g.createLinearGradient(-wide, -r, wide, r), tone = (dark: number, bright: number): string => { const v = Math.round(dark + (bright - dark) * Math.max(0.25 * turned, lit)); return `rgb(${v},${Math.min(255, v + 6)},${Math.min(255, v + 16)})`; };
  skin.addColorStop(0, tone(70, 255)); skin.addColorStop(0.46, tone(44, 214)); skin.addColorStop(0.5, tone(86, 255)); skin.addColorStop(1, tone(34, 188)); g.fillStyle = skin; g.beginPath(); g.ellipse(0, 0, wide, r, 0, 0, 7); g.fill();
  // The ring is thick, and the light comes from above.
  g.lineWidth = Math.max(1.6, 0.17 * r); g.strokeStyle = '#8d7d74'; g.beginPath(); g.ellipse(0, 0, wide, r, 0, 0, 7); g.stroke(); g.lineWidth = Math.max(1, 0.09 * r); g.strokeStyle = '#eaddca'; g.beginPath(); g.ellipse(-0.02 * r, -0.03 * r, wide, r, 0, 2.4, 5.9); g.stroke();
  if (lit > 0.02) {
    g.rotate(-lean); g.globalCompositeOperation = 'lighter'; const far = 3.4 * r, glow = g.createRadialGradient(0, 0, 0, 0, 0, far); glow.addColorStop(0, `rgba(255,250,236,${(0.55 * lit).toFixed(3)})`); glow.addColorStop(0.3, `rgba(255,232,196,${(0.16 * lit).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = glow; g.fillRect(-far, -far, 2 * far, 2 * far);
    for (const [dx, dy] of [[3.6, 0], [0, 2.6]] as const) { const ray = g.createLinearGradient(-dx * r, -dy * r, dx * r, dy * r); ray.addColorStop(0, 'rgba(255,248,232,0)'); ray.addColorStop(0.5, `rgba(255,252,244,${(0.9 * lit).toFixed(3)})`); ray.addColorStop(1, 'rgba(255,248,232,0)'); g.strokeStyle = ray; g.lineWidth = Math.max(1, 0.07 * r); g.beginPath(); g.moveTo(-dx * r, -dy * r); g.lineTo(dx * r, dy * r); g.stroke(); }
  }
  g.restore();
}
