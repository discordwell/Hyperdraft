// What is on its way in her hands: the arm, the thumb behind the box, the box, the fingers before it. All of it is before her: a box comes out of its bay towards us, over the rim, and goes in again the same way, whether that bay is closed above or not (asked for so, 2026-12-23).
import type { Painting } from './softly.ts';
import type { Reach, Spot } from '../client/fight/arms-types.ts';
import { clamp, layer, picture } from './art.ts';
import { elbowOf } from './crane.ts';
import { type Crane, cranes, LOOSE, stance } from './cranes.ts';
import { STRIP } from './cuff.ts';
import { armsOn } from './high-arms.ts';
import type { Lying } from './pieces.ts';
import { type End, lasts, lift, type Posed, type Way } from './lift.ts';
import { from as inPainting, type Lies, wristOf } from './standing.ts';
import { box, type Stowed } from './stow.ts';

/** A container, and how large it is at both ends of its way. Or something that joins her or leaves her: its picture and how high that is at both ends, one going over into the other on the way (asked for so, 2026-12-23); `fades`: at its end it goes into her and nothing of it stays. */
export type Look = Pick<Stowed, 'picture' | 'paint'> & { readonly sizes: readonly [Size, Size] } | { readonly ends: readonly [Shown, Shown]; readonly fades: boolean };
type Size = { readonly wide: number; readonly high: number };
export type Shown = Pick<Lying, 'picture'> & Partial<Lying> & { readonly high: number; /** It is turned by so much about its middle, and then `high`; by itself it is so tall. */ readonly turn?: number; readonly tall?: number };
/** `root`: where the arm grows out of her, and how high her back is there. All in the window's own pixels. */
export type Load = { readonly id: string; readonly way: Way; readonly root: Spot; /** in seconds */ readonly began: number; readonly quick: number; readonly look: Look; /** its arm is this crane on her open back, and lies so in the window; null: it comes from behind her */ readonly crane: { readonly n: number; readonly lies: Lies } | null; /** half of its palm, as it is at rest, and how much its wrist gives there */ readonly palm: number; readonly close: number; /** a dot of her picture */ readonly k: number; /** how much of a bay's shade lies on it where it is taken and where it is set down */ readonly shade: readonly [number, number]; /** She has it again and draws it herself: only the hand is still to be seen */ readonly hers: () => boolean };

/** The hand that takes it from straight above, its fingers before it (`hand-grip` in high-arms.ts), in its own dots: where its forearm comes in and where it is wholly there, with the middle and half the breadth of it; where the upper edge of a box lies in it; half a palm. */
const HAND = { begins: [127, 187.5, 71.5], whole: [165, 196, 75.5], edge: [505, 215], palm: 126 } as const;
/** How far from upright its forearm comes down, near its root and far from it, in radians, and what is far; and how high its elbow stands over her back, both in halves of a palm: over the hands that rest there, and over the hand itself. */
const STEEP = [0.05, 0.6] as const, FAR = 30, OVER = 8, RISES = 6;
/** So far down in something that is no container the hand has it, for its height; from where to where on its way it goes over into its other picture. */
const GRIP = 0.22, TURNS = [0.42, 0.72] as const;
/** So much larger is what has come out towards us, at least and at most: a small box is lost in a hand, and one a third wider than those that stand in her is the largest (asked for so, 2026-12-23). `WIDE`: how wide it would be, in halves of a palm. */
const NEAR = [0.12, 0.33] as const, WIDE = 4;
/** Before it has the thing and after it has let go of it the hand is open, its finger tips so far from its palm, in halves of that; and so near to its place of rest it rests (asked for so, 2026-12-23). */
const TIPS = 1.7, RESTS = 0.08;

export type Loads = { /** Draws them all as they are now, and answers what they are doing. */ step(now: number, all: readonly Load[]): readonly { readonly id: string; readonly is: Posed }[]; readonly sheets: readonly HTMLCanvasElement[] };
/** `before`: what lies over them, on her. */
export async function loadsOn(host: HTMLElement, before: Element): Promise<Loads> {
  const [hand, thumb, stood] = await Promise.all([picture('hand-grip'), picture('thumb'), cranes()]), behind = layer(host)[0], arm = layer(host)[0], [front, g] = layer(host); for (const c of [behind, arm, front]) before.before(c);
  const arms = await armsOn(behind, arm), strip = Object.assign(document.createElement('canvas'), { width: STRIP, height: hand.height }); strip.getContext('2d')!.drawImage(hand, STRIP / 2 - HAND.whole[0], 0);
  let size = '', empty = true;
  /** What the hand has, where it is by now. Something that is no container is seen where it is, and not here, before the hand has it and after. `out`: so much of it comes towards us as it leaves its bay. */
  const thing = (q: Load, is: Posed, high: number, held: boolean, out: number): void => {
    const { look, k } = q, d = Math.min(2, Math.max(1, devicePixelRatio)); if (is.stands && q.hers()) return; g.save();
    if ('ends' in look) {
      if (!held) return g.restore();
      // It hangs from the hand by its upper edge, and is as high as it is by now.
      const [from, to] = look.ends, over = clamp((is.on - TURNS[0]) / (TURNS[1] - TURNS[0])), gone = look.fades ? clamp((is.on - 0.86) / 0.14) : 0;
      g.setTransform(d, 0, 0, d, d * is.hand.x, d * is.hand.y); g.rotate(is.box.turn); for (const [{ picture: im, lies, high: h, tall: own, turn: turned }, on] of [[from, 1 - over ** 2], [to, 1 - (1 - over) ** 2]] as const) if (on > 0) { const tall = high * ((own ?? h) / h), w = (im.width / im.height) * tall; g.save(); g.globalAlpha = on * (1 - gone); if (turned !== undefined) { g.translate(0, high / 2); g.rotate(turned); g.translate(0, tall / 2); } else g.translate(0, high); if (lies !== undefined) { g.rotate(lies.turn); g.scale(lies.way * lies.size, lies.size); } g.drawImage(im, -w / 2, -tall, w, tall); g.restore(); }
    } else {
      const [from, to] = look.sizes, wide = from.wide + (to.wide - from.wide) * is.on, tall = from.high + (to.high - from.high) * is.on, more = 1 + out * Math.max(NEAR[0], Math.min(NEAR[1], (WIDE * q.palm) / wide - 1)) * is.up, m = d * k;
      /* it grows from the edge that the hand has */ g.setTransform(m, 0, 0, m, d * is.box.x, d * (is.box.y + (tall * more - q.way.high) / 2)); g.rotate(is.box.turn); box(g, { at: { x: 0, y: 0, wide: (wide * more) / k, high: (tall * more) / k, deck: false }, picture: look.picture, paint: look.paint, lit: 0, shade: (is.stands ? q.shade[1] : q.shade[0]) * (1 - is.up) });
    }
    g.restore();
  };
  const show = (is: boolean): void => { for (const c of [behind, arm, front]) c.style.visibility = is ? '' : 'hidden'; }; show(false);
  return {
    sheets: [behind, arm, front],
    step(now, all) {
      if (all.length === 0) { if (!empty) { empty = true; show(false); /* its foot lies on a sheet of its own behind her: a stump of it stood on her back all through the fight (asked for so, 2026-12-23) */ arms.draw([], now, false); } return []; }
      const d = Math.min(2, Math.max(1, devicePixelRatio)), as = `${innerWidth} ${innerHeight} ${d}`; if (as !== size) { size = as; arms.size(innerWidth, innerHeight, d); front.width = Math.round(innerWidth * d); front.height = Math.round(innerHeight * d); }
      if (empty) { empty = false; show(true); } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, front.width, front.height); g.imageSmoothingQuality = 'high';
      const posed = all.map((q) => { const is = lift(q.way, Math.max(0, (now - q.began) * q.quick)), high = 'ends' in q.look ? q.look.ends[0].high + (q.look.ends[1].high - q.look.ends[0].high) * is.on : 0; return { q, is, high, hand: { x: is.hand.x, y: is.hand.y + GRIP * high * is.near } }; }), others = posed.filter((p) => p.q.crane === null);
      const reaches = others.map(({ q, is, hand }): Reach & { /** How the hand is turned that has it; null: it has nothing now. */ readonly has: { readonly turn: number; readonly dir: 1 | -1; readonly s: number } | null } => {
        const plain = { id: q.id, looks: 'plain', metal: false, root: q.root, out: { x: 0, y: -1 }, size: q.palm, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0, has: null } as const;
        // Its arm is the arm that rested there, all the way: nothing of it fades.
        if (is.near < 1) { const palm = { x: hand.x, y: hand.y - TIPS * q.palm * is.near }; return is.near < RESTS ? { ...plain, palm, on: null, close: q.close } : { ...plain, palm, on: { x: is.box.x, y: Math.max(is.box.y, palm.y + q.palm), r: q.way.high / 2, is: 'thing' }, loose: true }; }
        const dir = hand.x < q.root.x ? -1 : 1, half = q.palm * (1 + NEAR[0] * is.up), s = half / HAND.palm, far = Math.abs(hand.x - q.root.x) / q.palm, top = Math.min(q.root.y - OVER * q.palm, hand.y - RISES * q.palm), steep = Math.min(STEEP[0] + (STEEP[1] - STEEP[0]) * clamp(far / FAR), Math.atan2(Math.max(0, far - 1), Math.max(1, (hand.y - top) / q.palm))), turn = is.box.turn + dir * (Math.PI / 2 - steep), c = Math.cos(turn), z = Math.sin(turn);
        const on = (x: number, y: number): Spot => { const a = (x - HAND.edge[0]) * s * dir, b = (y - HAND.edge[1]) * s; return { x: hand.x + a * c - b * z, y: hand.y + a * z + b * c }; };
        const begins = on(HAND.begins[0], HAND.begins[1]), whole = on(HAND.whole[0], HAND.whole[1]), x = dir * Math.sin(steep), y = Math.cos(steep);
        const elbow = elbowOf({ root: q.root, wrist: begins, x, y, back: top + 125 * (q.palm / 30), over: 1, rise: 125 * (q.palm / 30) });
        return { id: q.id, looks: 'plain', metal: false, root: q.root, palm: begins, on: null, size: half, shut: 1, tremble: 0, tired: 0, limp: 0, lit: 0, has: { turn, dir, s }, cuff: { begins, whole, half: [HAND.begins[2] * s, HAND.whole[2] * s], elbow, shade: { of: strip, x: STRIP / 2, mid: HAND.whole[1], half: HAND.whole[2] * dir }, past: false, dim: 0, lit: dir } };
      });
      arms.draw(reaches, now, false);
      others.forEach(({ q, is, high, hand: at }, i) => {
        const { has } = reaches[i]!, lay = (im: Painting): void => { if (has === null) return; const { turn, dir, s } = has; g.save(); g.setTransform(d, 0, 0, d, d * at.x, d * at.y); g.rotate(turn); g.scale(dir * s, s); g.drawImage(im, -HAND.edge[0], -HAND.edge[1]); g.restore(); };
        lay(thumb);
        thing(q, is, high, has !== null, 1);
        lay(hand);
      });
      // On her open back her cranes do it: the bow and what hangs from it, what that has, and the hand over the edge of it (asked for so, 2026-12-23).
      const lies = posed.find((p) => p.q.crane !== null)?.q.crane?.lies; if (lies !== undefined) {
        g.setTransform(d * lies.k, 0, 0, d * lies.k, d * lies.x, d * lies.y);
        stood.draw(g, posed.flatMap(({ q, is, high, hand: at }): readonly Crane[] => {
          if (q.crane === null) return []; const { n } = q.crane, has = is.near === 1, swings = has ? is.box.turn : 0, wrist = wristOf(inPainting(lies, at), swings);
          return [{ ...stance(n, wrist), end: has ? 'grips' : is.near < RESTS ? LOOSE[n]! : 'open', swings, has: () => { thing(q, is, high, has, 0); } }];
        }));
      }
      return posed.map(({ q, is }) => ({ id: q.id, is }));
    },
  };
}
export type { End };
