/** The vast stand behind the table, and their paintings end somewhere under its edge: nobody sees where, whatever they do. */
import { expect, it } from 'vitest';
import { force, givesWay, strikes, strikesAgain, thrown, type Deep } from './acts';
import { BLOWS, PLAIN, type Motion } from './blows';
import { beside, measure } from './figures';
import measures from './figures/figures.json';

const MOTIONS = [...new Set([...Object.values(BLOWS).map(([m]) => m), PLAIN[0]])] as Motion[];
const NUMBER = '(-?[\\d.]+)';
/** How far the higher one of its two lower corners is lifted, in px. */
function lifted(transform: string, w: number): number {
  const [, , y, turn, wide] = transform.match(new RegExp(`translate\\(${NUMBER}px, ${NUMBER}px\\) rotate\\(${NUMBER}deg\\) scale\\(${NUMBER}`))!.map(Number);
  return -y + Math.sin((Math.abs(turn) * Math.PI) / 180) * (w / 2) * Math.abs(wide);
}

it.each([[1728, 560], [390, 226]])('lifts nobody who stands behind the table so far that the end of the picture is seen (%i)', (room, h) => {
  for (const r of [0.6, 0.9, 1.2, 1.5]) {
    const behind: Deep = { w: h * r, deep: h * 0.1 }, held = Math.min(h, (room / 1728) * 360 * 1.5);
    for (const d of [1, -1]) {
      for (const f of [0, force(4), 1]) {
        const all = [thrown(d, held, f, behind), ...[true, false].flatMap((stays) => givesWay(d, held, f, stays, behind).frames.map((k) => k.transform as string))];
        for (const m of MOTIONS) all.push(...[strikes(m, d * room * 0.28, 20, held, d, 312, f, behind), strikesAgain(m, d * room * 0.28, 20, held, d, 260, f, behind)].flatMap((s) => s.frames.map((k) => k.transform as string)));
        for (const t of all) expect(lifted(t, behind.w), t).toBeLessThanOrEqual(behind.deep);
      }
    }
  }
});

it('says what a blow took beside the face of whom it struck, on that side, and not over it', () => {
  for (const form of Object.keys(measures)) {
    const { r, face } = measure(form);
    if (!face) continue;
    for (const [h, size] of [[270, 125], [350, 125], [560, 170], [122, 60]]) {
      for (const mirror of [false, true]) {
        for (const side of [1, -1]) {
          const at = { x: 0, y: 0, w: h * r, h }, spot = beside(at, form, mirror, side, 0.06 * Math.min(h, 360), size);
          const fx = (mirror ? 1 - face[0] : face[0]) * at.w, fy = face[1] * h;
          expect(Math.hypot(spot.x - fx, spot.y - fy), `${form} ${h}`).toBeGreaterThan(Math.min(face[2] * h * 0.75, at.w * 0.3));
          expect(spot.x, `${form} ${h}`).toBeGreaterThanOrEqual(0);
          expect(spot.x, `${form} ${h}`).toBeLessThanOrEqual(at.w);
        }
      }
    }
  }
});
