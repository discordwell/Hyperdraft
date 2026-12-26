// Her arms at work with the trial body: painted limbs and hands on two canvases, one behind everything for the part of a hand that lies behind what it holds, one before it. Nothing is drawn again while nothing has moved.
import type { Arms, Reach } from '../client/fight/arms-types.ts';
import { limb } from './limbs.js';
import type { Hand, Limb } from './limbs.js';
import { dots, draw, thePage } from './page.ts';
import { skin } from './skin.ts';

/** What is read off each painted hand: how far the middle of the palm is from the wrist and which way it lies from the line of the forearm, which way the fingers go from that line, and half the wrist, in dots of the picture. */
const HANDS: Readonly<Record<Hand, { readonly to: number; readonly palm: number; readonly fingers: number; readonly wrist: number }>> = { 'hand-open': { to: 98, palm: 0.35, fingers: 0.33, wrist: 45 }, 'hand-claw': { to: 92, palm: -0.40, fingers: 0.05, wrist: 40 }, 'hand-flat': { to: 88, palm: -0.80, fingers: -0.33, wrist: 56 }, 'hand-hang': { to: 130, palm: -0.63, fingers: -1.05, wrist: 46 } };
/** One dot of the painted arm for each pixel of a palm's half: the open hand is then as wide as the number on it asks. */
const SCALE = 1 / 82;

/** An arm as it is painted, from her skin to the wrist, and how much longer than that one may be drawn. */
const WHOLE = 712, LONGER = 1.75;
/** A claw as it is painted: from the palm to the knuckles, and from there to the finger tips. */
const KNUCKLES = 23, FINGERS = 119;

/** What an arm looks like now. */
function posed(r: Reach, now: number, calm: boolean): Limb {
  const on = r.on, holds = on !== null && on.is !== 'wound', hand: Hand = on === null ? (r.limp > 0.5 ? 'hand-hang' : 'hand-open') : holds ? 'hand-claw' : 'hand-flat', k = r.size * SCALE, shy = r.tremble * (calm ? 0 : 1) * 2.4;
  const palm = [r.palm.x + shy * Math.sin(now * 41), r.palm.y + shy * Math.sin(now * 53 + 1)] as const, dx = palm[0] - r.root.x, dy = palm[1] - r.root.y, side = dx < 0 ? -1 : 1;
  // At rest it hangs with its fingers down, on a wound it lies, and what it holds it takes in the middle.
  const away = Math.atan2(dy, dx), points = on === null ? (dy > 0 ? Math.PI / 2 - side * 0.12 : away) : holds ? Math.atan2(on.y - palm[1], on.x - palm[0]) : Math.PI / 2 - side * 0.5, over = side < 0 === (hand !== 'hand-open'), flip = over ? -1 : 1, { to, palm: lies, fingers, wrist } = HANDS[hand], aim = points - flip * fingers, middle = aim + flip * lies, plain = (k * 42) / wrist;
  // The number on the palm keeps off what is held; the fingers are as long as the way over it to its far edge, and turn in there.
  const thick = on === null ? 0 : /* on a hull of its own the finger tips stay this side of the far edge, so that the ship's outline is seen */ on.hull === 'under' ? -0.2 * on.r : on.hull === 'over' ? 0.35 * on.r : on.r * (on.is === 'ship' ? 0.40 : 0.52), far = on === null ? 0 : Math.hypot(on.x - palm[0], on.y - palm[1]) + thick, big = holds ? Math.min(1.3, Math.max(1, far / ((KNUCKLES + FINGERS) * plain))) : 1, s = plain * big, reach = holds ? Math.min(1.9, Math.max(0.8, (far * 1.08) / s / FINGERS - KNUCKLES / FINGERS)) : 1;
  const edge = [palm[0] + Math.cos(points) * far, palm[1] + Math.sin(points) * far, points - Math.PI / 2, 5 * s] as const;
  // One that goes up lies on her flank, and comes out of it there.
  const deep = k * (dy < 0 ? 118 : 24), root = [r.root.x - (r.out?.x ?? 0) * deep, r.root.y - (r.out?.y ?? 1) * deep] as const, pale = 0.35 * r.tired, lit = 1 + 0.13 * r.lit, black: readonly [number, number, number] = r.metal ? [0.60, 0.55, 0.64] : [1, 1, 1];
  // A hand on a small ship is small, and its arm still comes all the way from her: it is as thick as an arm of that length has to be, and grows thinner on its way.
  const end = [palm[0] - Math.cos(middle) * to * s, palm[1] - Math.sin(middle) * to * s] as const, arm = Math.max(k, Math.hypot(end[0] - root[0], end[1] - root[1]) / (WHOLE * LONGER));
  return {
    root, foot: skin.at(root[0], root[1]), wrist: end, k: arm, bend: side > 0 ? -1 : 1, hand, aim, over, light: 1, big: (big * k) / arm, reach, /* on the page of the wrecks all of the hand lies behind what it holds, and no finger turns in over it */ ...(holds && on.is !== undefined ? { under: edge } : {}),
    grip: on === null ? 0.1 + 0.15 * r.shut : 0.12 + 0.12 * r.shut, tint: [black[0] * lit, black[1] * lit, black[2] * lit], haze: [0.62, 0.56, 0.60, pale],
  };
}
const inHand = (r: Reach): boolean => r.on !== null && r.on.is !== 'wound', beneath = (r: Reach): boolean => r.on?.hull === 'under';

export async function armsOn(behind: HTMLCanvasElement, front: HTMLCanvasElement): Promise<Arms> {
  const page = await thePage(), back = behind.getContext('2d')!, fore = front.getContext('2d')!; let w = 0, h = 0, d = 1, was = '', held = false;
  return {
    draw(arms, now, calm) {
      const all = arms.map((r) => ({ r, o: posed(r, now, calm) })), key = JSON.stringify(all.map(({ o }) => [o.hand, o.part, ...[...o.root, ...o.wrist].map((v) => Math.round(v * 2)), Math.round(o.k * 200), Math.round((o.aim ?? 0) * 100), Math.round((o.grip ?? 0) * 50), Math.round(o.reach! * 40), Math.round(o.big! * 40), o.tint!.map((v) => Math.round(v * 40)), Math.round(o.haze![3] * 30)]));
      if (key === was || w === 0) return; was = key;
      const holders = all.filter(({ r }) => inHand(r)), clear = (g: CanvasRenderingContext2D): void => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); };
      if (held || holders.length > 0) { clear(back); held = holders.length > 0; if (held) draw(page, back, w, h, d, () => { for (const { r, o } of holders) limb(page, beneath(r) ? o : { ...o, part: 'behind' }); }); }
      clear(fore); if (all.length > 0) draw(page, fore, w, h, d, () => { for (const { r, o } of all) if (!beneath(r)) limb(page, inHand(r) ? { ...o, part: 'front' } : o); });
    },
    size(W, H, dpr) { w = W; h = H; d = dots(dpr); was = ''; for (const c of [behind, front]) { c.width = Math.round(w * d); c.height = Math.round(h * d); } },
    dispose() { was = ''; },
  };
}
