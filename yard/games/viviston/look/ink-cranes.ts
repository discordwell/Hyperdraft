// Her five cranes on her open back in the ink dress, on a page where she stands (`cranes.ts` says how they stand and what they do): on the turrets of
// her new body, straight up to one joint and from there down to the hand, drawn as in a fight (`ink-jib.ts`). Her hands are those of a fight, small (`body/hands.py`).
import { BODY } from './body/comic.ts';
import type { Arm, Crane, Cranes } from './cranes.ts';
import { TONES } from './flank.ts';
import { inkJib } from './ink-jib.ts';
import { boom, THICK } from './jib.ts';
import type { Painting } from './softly.ts';

/** Where each of them stands, from her tail on, in dots of the painting that `her` lays on her. */
export const postsIn = (her: { readonly k: number; readonly x: number; readonly y: number }): readonly { readonly x: number; readonly y: number }[] => BODY.roots.above.map(({ x, y }) => ({ x: (x - her.x) / her.k, y: (y - her.y) / her.k }));
/** Its line begins so far under the top of its turret, and is cut off level so near over that, in dots: it stands in it, and not before it. */
const UNDER = 16, LEVEL = 1;
type Hand = { readonly im: HTMLCanvasElement; readonly high: number };
/** `hands`: her open ones and those that grip, by the crane's number. `eye`: where the wrist is in each, and `wide`: how wide it is laid. */
export function inkCranes(hands: { readonly open: readonly Painting[]; readonly grips: readonly Painting[] }, { eye, wide }: { readonly eye: { readonly x: number; readonly y: number }; readonly wide: number }): Cranes {
  const skinned = (im: Painting): Hand => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d')!.drawImage(im, 0, 0); return { im: c, high: (wide * im.height) / im.width }; }, open = hands.open.map(skinned), grips = hands.grips.map(skinned);
  const arm = (g: CanvasRenderingContext2D, line: readonly { readonly x: number; readonly y: number }[], bend: number, unit: number, light = 1, spent = 0): void => {
    const { a, e, f } = g.getTransform(), on = line.map((p) => ({ x: p.x * a + e, y: p.y * a + f }));
    g.save(); inkJib(g, 1, { line: on, bend, from: 0, unit: unit * a, her: () => 0, tones: TONES, hand: null, light, spent }); g.restore();
  };
  const stands = (g: CanvasRenderingContext2D, { line, bend, wrist }: Crane): void => {
    const foot = { x: line[0]!.x, y: line[0]!.y + UNDER }, unit = 14.6 / THICK.wrist, it = boom(foot, { x: 0, y: -1 }, wrist, { x: 0, y: 1 }, Math.max(10, wrist.y - bend.y), unit);
    g.save(); g.beginPath(); g.rect(foot.x - 4000, foot.y - UNDER + LEVEL - 8000, 8000, 8000); g.clip(); arm(g, it.line, it.bend, unit); g.restore();
  };
  return {
    draw(g, all, between) {
      g.save(); g.imageSmoothingQuality = 'high'; for (const c of all) stands(g, c); for (const { has } of all) has?.(g); between?.();
      for (const { i, end, wrist, swings = 0 } of all) { g.save(); g.translate(wrist.x, wrist.y); g.rotate(swings); if (typeof end === 'function') end(g); else { const { im, high } = (end === 'open' ? open : grips)[i]!; g.drawImage(im, -eye.x, -eye.y, wide, high); } g.restore(); }
      g.restore();
    },
    along(g, { line, bend, wrist, light, spent }: Arm) { arm(g, line, bend, wrist / THICK.wrist, light, spent); },
  };
}
