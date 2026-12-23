// What is on its way in her hands: the arm, the thumb behind the box, the box, the fingers before it. It lies between what stands in her and her own frame, so that whoever reaches into a bay is behind its uprights and its rim (asked for so, 2026-12-23).
import type { Reach, Spot } from '../client/fight/arms-types.ts';
import { clamp, layer, picture } from './art.ts';
import { elbowOf } from './crane.ts';
import { STRIP } from './cuff.ts';
import { armsOn } from './high-arms.ts';
import { type End, lasts, lift, type Posed, type Way } from './lift.ts';
import { box, type Stowed } from './stow.ts';

/** `root`: where the arm grows out of her, and how high her back is there. All in the window's own pixels. */
export type Load = { readonly id: string; readonly way: Way; readonly root: Spot; /** in seconds */ readonly began: number; readonly quick: number; readonly look: Pick<Stowed, 'picture' | 'paint'>; readonly wide: number; /** a dot of her picture */ readonly k: number; /** how much of a bay's shade lies on it where it is taken and where it is set down */ readonly shade: readonly [number, number] };

/** The hand that lies over an upper edge (`hand-hold` in high-arms.ts), in its own dots: where its forearm comes in and where it is wholly there, with the middle and half the breadth of it; where the edge lies in it; half a palm. */
const HAND = { begins: [156, 104.5, 52.5], whole: [190, 110, 53.5], edge: [427, 236], palm: 126 } as const;
/** Half a palm for the width of a box; how far the hand leans down, in radians; and how far from upright its forearm comes down, near and at its furthest. */
const SIZE = 0.2, LEANS = 0.22, STEEP = [0.42, 0.95] as const;

export type Loads = { /** Draws them all as they are now, and answers what they are doing. */ step(now: number, all: readonly Load[]): readonly { readonly id: string; readonly is: Posed }[]; readonly sheets: readonly HTMLCanvasElement[] };
/** `before`: what lies over them. */
export async function loadsOn(host: HTMLElement, before: Element): Promise<Loads> {
  const [hand, thumb] = await Promise.all([picture('hand-hold'), picture('hold-thumb')]), arm = layer(host)[0], [front, g] = layer(host), behind = document.createElement('canvas'); for (const c of [arm, front]) before.before(c);
  const arms = await armsOn(behind, arm), strip = Object.assign(document.createElement('canvas'), { width: STRIP, height: hand.naturalHeight }); strip.getContext('2d')!.drawImage(hand, STRIP / 2 - HAND.whole[0], 0);
  let size = '', empty = true;
  const show = (is: boolean): void => { for (const c of [arm, front]) c.style.visibility = is ? '' : 'hidden'; }; show(false);
  return {
    sheets: [arm, front],
    step(now, all) {
      if (all.length === 0) { if (!empty) { empty = true; show(false); } return []; }
      const d = Math.min(2, Math.max(1, devicePixelRatio)), as = `${innerWidth} ${innerHeight} ${d}`; if (as !== size) { size = as; arms.size(innerWidth, innerHeight, d); front.width = Math.round(innerWidth * d); front.height = Math.round(innerHeight * d); }
      if (empty) { empty = false; show(true); } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, front.width, front.height); g.imageSmoothingQuality = 'high';
      const posed = all.map((q) => { const t = Math.max(0, (now - q.began) * q.quick), { all: whole } = lasts(q.way); return { q, is: lift(q.way, t), /* it comes out of the others, and goes back among them */ seen: clamp(Math.min(t, whole - t) / 0.12) }; });
      const reaches = posed.map(({ q, is, seen }): Reach & { readonly cuff: NonNullable<Reach['cuff']>; readonly turn: number; readonly dir: 1 | -1; readonly s: number } => {
        const dir = is.hand.x < q.root.x ? -1 : 1, half = SIZE * q.wide, s = half / HAND.palm, turn = is.box.turn + dir * LEANS * (1 - 0.6 * is.up), c = Math.cos(turn), z = Math.sin(turn);
        const on = (x: number, y: number): Spot => { const a = (x - HAND.edge[0]) * s * dir, b = (y - HAND.edge[1]) * s; return { x: is.hand.x + a * c - b * z, y: is.hand.y + a * z + b * c }; };
        const begins = on(HAND.begins[0], HAND.begins[1]), whole = on(HAND.whole[0], HAND.whole[1]), far = Math.abs(begins.x - q.root.x), steep = STEEP[0] + (STEEP[1] - STEEP[0]) * clamp(far / (6 * q.wide)), x = dir * Math.sin(steep), y = Math.cos(steep);
        const elbow = elbowOf({ root: q.root, wrist: begins, x, y, back: q.root.y, over: 1, k: q.wide / 150 });
        return { id: q.id, looks: 'plain', metal: false, root: q.root, palm: begins, on: null, size: half, shut: 1, tremble: 0, tired: 0, limp: 0, lit: 0, turn, dir, s, cuff: { begins, whole, half: [HAND.begins[2] * s, HAND.whole[2] * s], elbow, shade: { of: strip, x: STRIP / 2, mid: HAND.whole[1], half: HAND.whole[2] * dir }, past: false, dim: 1 - seen } };
      });
      arm.style.opacity = String(Math.max(...posed.map((p) => p.seen))); arms.draw(reaches, now, false);
      posed.forEach(({ q, is, seen }, i) => {
        const { turn, dir, s } = reaches[i]!, { k } = q, lay = (im: HTMLImageElement): void => { g.save(); g.setTransform(d, 0, 0, d, d * is.hand.x, d * is.hand.y); g.rotate(turn); g.scale(dir * s, s); g.globalAlpha = seen; g.drawImage(im, -HAND.edge[0], -HAND.edge[1]); g.restore(); };
        lay(thumb);
        g.save(); g.setTransform(d * k, 0, 0, d * k, d * is.box.x, d * is.box.y); g.rotate(is.box.turn); box(g, { at: { x: 0, y: 0, wide: q.wide / k, high: q.way.high / k, deck: false, out: { x: 0, y: 0 } }, ...q.look, lit: 0, shade: (is.stands ? q.shade[1] : q.shade[0]) * (1 - is.up) }); g.restore();
        lay(hand);
      });
      return posed.map(({ q, is }) => ({ id: q.id, is }));
    },
  };
}
export type { End };
