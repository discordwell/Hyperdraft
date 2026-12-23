// Her arms as they stand in a fight on a desk: like the cranes of a harbour. One painted arm, her own hide down to the wrist, drawn along a line that bends at the elbow, and a painted hand at the end of it; tired it sinks, spent it lies folded. Every other page still draws `arms.ts` (asked for so, 2026-12-23).
import type { Arms, Cuff, Reach, Spot } from '../client/fight/arms-types.ts';
import { under } from '../client/her-layer.tsx';
import { clamp, herBack, picture, type Root } from './art.ts';
import { lowerOf } from './bays.ts';
import { FLANK } from './flank.ts';
import { inHide } from './hide.ts';
import { gripIn, gripOf, type Held, HOLDS } from './grips.ts';
import { type Here, limbsOn, type Shade, wayOf } from './limb.ts';

/** The arm as it is painted, drawn out straight from her back to the wrist: its size, the middle of its wrist, where the elbow is, half its wrist. It is her own hide down to there, massive where it leaves her, and only from the wrist on is it a hand (asked for so, 2026-12-23). Its lit side is above, the hollow at its elbow below. */
const ARM = { w: 780, h: 280, mid: 149, elbow: 372, wrist: 62 };
/** The hands, their forearm coming from the left. `wrist` is where the picture begins, `whole` where it is wholly there: at both the column, the middle and half the width of the forearm, for the arm goes over into it there, outline and shade. Then the middle of the palm, and half the palm. */
const HANDS = {
  'hand-grip': { wrist: [127, 187.5, 71.5], whole: [165, 196, 75.5], palm: [300, 230], wide: 126 }, /* it hangs over a thing from above, the fingers before it */ 'hand-hold': { wrist: [156, 104.5, 52.5], whole: [190, 110, 53.5], palm: [351, 139], wide: 126 },
  /* it strikes */ 'hand-fist': { wrist: [74, 159.5, 72.5], whole: [108, 165.4, 74], palm: [286, 204], wide: 126 }, 'hand-open': { wrist: [41, 253, 56], whole: [89, 257.5, 53.5], palm: [270, 260], wide: 92 }, 'hand-flat': { wrist: [105, 167, 53], whole: [153, 159.5, 58.5], palm: [240, 170], wide: 84 },
  /* at rest it hangs from the wrist of an arm that stands */ 'hand-hang': { wrist: [6, 75.5, 57], whole: [50, 73.5, 53.5], palm: [222, 138], wide: 112 }, /* the same with its thumb in a picture of its own, for that goes behind what it lifts (`cranes/lift.py`) */ 'hand-lift': { wrist: [6, 75.5, 57], whole: [50, 73.5, 53.5], palm: [222, 138], wide: 112 }, /* and with no strength left, grey already */ 'hand-tired': { wrist: [6, 75.5, 58.5], whole: [50, 76.5, 60.5], palm: [250, 130], wide: 112 },
} as const;
/** The arm that is spent, whole: folded, its forearm on its upper arm (asked for so, 2026-12-23). `foot`: the middle of what lies on her back; `hand`: of its hand; `s`: how large a dot is, for half a palm. `under`: the line under its forearm and its hand; what is below that is its upper arm and as dark as its root, and the forearm grows pale from the first to the second of `pales`. */
const FOLDED = { foot: [300, 252], hand: [540, 130], s: 0.0126, under: [[0, 0], [110, 60], [180, 96], [270, 112], [420, 128], [480, 152], [545, 197], [612, 208], [640, 180]], pales: [150, 400] } as const;
/** How long an arm is that stands, in halves of a palm, and how far a hand hangs from the level: ready, and with no strength left. It hangs straight down over the bay beside its rib (asked for so, 2026-12-23). */
const STANDS = 5.1, HANGS = [1.3, 1.5] as const, /** and a hand with a part */ KEEPS = 0.9;
/** How far down from the level a hand points that lifts a thing by its upper edge. */
export const LIFTS = 0.5;
/** How much smaller the open hand is on a hull: its fingers are long. */
const OPENS = 0.70;
/** Where the number of a hand on a ship stands in its picture: before its wrist. With a part it is the heel. */
const WRISTS: Readonly<Record<string, readonly [number, number]>> = { 'hand-grip': [186, 196], 'hand-open': [120, 262] };
/** Where the upper edge of a thing lies in `hand-hold`. */
const WEB = [427, 236] as const;
type Bare = keyof typeof HANDS;
/** One of the bare hands, or the name of a hand that keeps its part (`grips.ts`). */
type Hand = string;
type Grip = { readonly wrist: readonly [number, number, number]; readonly whole: readonly [number, number, number]; readonly palm: readonly [number, number]; readonly wide: number; /** Its part, and what that does to a hull. */ readonly keeps?: Held };
type Pose = { readonly hand: Hand; /** 0 it stands, 1 it is folded and spent. */ readonly fold: number; /** Where it grows out of her; null: that is not known on this page. */ readonly foot: Foot | null; /** It hangs from under her. */ readonly below: boolean; /** How far it goes over her back and down before her, 0 to 1. */ readonly over: number; readonly flip: number; readonly root: Spot; readonly elbow: Spot; readonly wrist: Spot; readonly aim: number; readonly s: number; readonly arm: number; readonly thin: number; readonly long: number; readonly side: number; readonly palm: Spot; readonly lit: number; readonly pale: number };
/** The root it grows out of, and the middle of its own foot there: two may share one. */
type Foot = Spot & Pick<Root, 'wide' | 'out'>;
/** An arm from her back to where a hand begins, however that hand is drawn. `half`: half as wide as the hand is there, and where it is whole. `up`: on which side its light lies. */
type Stretch = Pick<Pose, 'root' | 'elbow' | 'wrist' | 'arm' | 'thin' | 'pale'> & { readonly bright: number; /** Only so much of it as is higher than the hands that rest: 1 all of that is left out, 0 nothing. */ readonly above?: number; /** And of one that reaches far only this much before its hand, or it lay over the hands it passes and took their numbers (asked for so, 2026-12-23). */ readonly last?: number; /** Half a palm. */ readonly size: number; readonly begins: Spot; readonly ends: Spot; readonly half: readonly [number, number]; readonly up: number; readonly hand: HTMLImageElement | HTMLCanvasElement; readonly shade: Shade; readonly foot: Foot | null; readonly past: boolean; readonly round: number };
/** How far a wrist bends, in radians: a hand that reaches or holds, one that works on a hull with its part, one on a wound, one at rest. And how far behind the wrist the arm begins to turn into the line of the hand, in halves of a wrist. */
const BENDS = { reaches: 0.7, works: 1.3, wound: 1.0, rests: 1.9 }, ROUND = 1.8;
/** The least way from her back to the palm of a hand that holds, in halves of a wrist. */
const LEAST = 11, /** and of one among many on the same ship */ CROWDED = 7;
/** How near her back and the wrist come to one another, for the length of the arm between them: an arm that folds tighter than at rest tears. */
const FOLDS = 0.34;
/** How round the middle of an elbow is, in halves of a wrist. */
const ELBOW = 1.0;
/** The same for an arm that comes over her back and down with what it holds: it is bent far more, and has no corner on its inner side (asked for so, 2026-12-23). */
const CREST = 2.3;
/** How much thicker than its wrist an arm that reaches far is where it leaves her, at most: at its whole length it was a trunk (asked for so, 2026-12-23). */
const THICK = 1.35;
/** How high over her back an arm that reaches out is clear of the hands of those that rest, in halves of a palm: up to there it is behind them (asked for so, 2026-12-23). */
const OVER = 4.6;
/** How far it goes straight out of her before it turns to where it reaches, in halves of its wrist, at most; and over how much of its foot's breadth that grows narrow. Two that share a root stand so far apart, for its breadth. */
const RISES = 5.6, FLARES = 0.95, SHARED = 0.1;
/** Behind its elbow the dark hide goes over into her pale skin, over the length of about one hand, in halves of a palm (asked for so, 2026-12-23). */
const PALES = 4.4;
/** An arm whose hand is lower than her back goes up out of its root, over, and down before her, whole at every place; and one from under her goes straight down, and comes up before her like a crane under a deck (asked for so, 2026-12-23): how far off the root its bend is and how far beside it at least, in halves of a palm. */
const ARCHES = { high: 3.6, beside: 2.4 } as const;
/** What goes into a hull and is not seen from there on, and how many dots of it are before that. */
const PIERCES = new Set(['long-lance', 'wreck-lance', 'second-lance', 'breakers-saw']), PIERCED = 16;
/** The point of the hook, that goes behind a hull: right of and above this place of its picture. */
const POINT = [322, 64] as const;
/** The less an elbow bends, the longer the bend is: nearly straight, an arm had a corner in it (asked for so, 2026-12-23). */
const roundly = (a: Spot, e: Spot, b: Spot): number => { const x1 = e.x - a.x, y1 = e.y - a.y, x2 = b.x - e.x, y2 = b.y - e.y, turn = Math.abs(Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2)); return Math.min(12, Math.max(1, Math.tan(Math.max(0.05, turn) / 2) ** -1.6)); };
const smooth = (t: number): number => { const k = clamp(t); return k * k * (3 - 2 * k); };
const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

/** All that an arm of hers is painted with, asked for at once: one after the other they took ten ways to the server. */
export const brings = (): Promise<unknown> => Promise.all(['crane', 'crane-folded', 'thumb', 'hold-thumb', 'lift-thumb', ...Object.keys(HANDS)].map(picture));
/** The jib as it lies, in her colours: made once. */
let lying: HTMLImageElement | HTMLCanvasElement | null = null;
export async function armsOn(behind: HTMLCanvasElement, front: HTMLCanvasElement): Promise<Arms> {
  await brings();
  /* And behind herself, for an arm from under her that reaches over her back. */ const deep = FLANK.bays === undefined || lowerOf(FLANK.bays.roots).length === 0 ? undefined : (behind.cloneNode() as HTMLCanvasElement); if (deep !== undefined) under().hold.append(deep);
  const arm = await picture('crane'), lies = await picture('crane-folded'), folded = (lying ??= FLANK.tones === undefined ? lies : inHide(lies, FLANK.tones, (x, y) => { const i = Math.max(1, FOLDED.under.findIndex(([q]) => q >= x)), [x0, y0] = FOLDED.under[i - 1]!, [x1, y1] = FOLDED.under[i]!, [a, b] = FOLDED.pales, below = smooth((y - (y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)) + 2) / 8); return Math.max(below, 1 - smooth((x - a) / (b - a))); })), hands: Record<Hand, HTMLImageElement | HTMLCanvasElement> = { 'hand-grip': await picture('hand-grip'), 'hand-hold': await picture('hand-hold'), 'hand-open': await picture('hand-open'), 'hand-fist': await picture('hand-fist'), 'hand-flat': await picture('hand-flat'), 'hand-hang': await picture('hand-hang'), 'hand-tired': await picture('hand-tired'), 'hand-lift': await picture('hand-lift') };
  const /* on a hull her whole hand is seen, thumb and all; round a container the thumb goes behind it (asked for so, 2026-12-23) */ before: Readonly<Record<Hand, HTMLImageElement | undefined>> = { 'hand-grip': await picture('thumb') }, thumbs: Readonly<Record<Hand, HTMLImageElement | undefined>> = { 'hand-hold': await picture('hold-thumb'), 'hand-lift': await picture('lift-thumb') }, limbs = limbsOn(arm, { mid: ARM.mid, half: ARM.wrist }), back = behind.getContext('2d')!, fore = front.getContext('2d')!, far = deep?.getContext('2d') ?? null, was = new Map<string, { side: number; aim: number; t: number; flip: number }>(), webs = new Map<string, Spot & { readonly turn: number }>(), heels = new Map<string, Spot>(), reach = new Map<string, NonNullable<ReturnType<NonNullable<Arms['ends']>>>>(); let w = 0, h = 0, d = 1, drawn = '', held = false;
  const grips: Record<Hand, Grip> = { ...HANDS };
  // A hand with a part comes when it is first drawn; until then it is empty.
  const asked = new Set<string>(), wants = (part: string, name: string): void => { if (asked.has(name)) return; asked.add(name); gripIn(part).then(({ picture, held: g }) => { hands[name] = picture; grips[name] = { wrist: g.wrist, whole: g.whole, palm: g.heel, wide: 1 / g.s, keeps: g }; drawn = ''; }, (e: unknown) => console.warn('her part did not come', e)); };

  /** The root an arm grows out of, and where on it. */
  const footOf = (q: Spot, far = Infinity): Foot | null => { const root = herBack.root(q.x, q.y); return root === null || Math.abs(q.y - root.y) > far ? null : { x: root.x + clamp(q.x - root.x, -SHARED * root.wide, SHARED * root.wide), y: root.y, wide: root.wide, out: root.out }; };
  function posed(r: Reach, now: number, calm: boolean): Pose {
    const foot = footOf(r.root), root: Spot = foot ?? r.root, below = foot !== null && foot.out.y > 0;
    const its = gripOf(r.part); if (its !== null) wants(r.part!, its);
    const on = r.on, holds = on !== null && on.is !== 'wound', lifts = on?.hull === 'edge', hangs = on?.hull === 'box' || lifts, /* it stands on her back, high or low, or reaches up into her from below */ rests = on === null && r.pushes !== true && Math.abs(r.palm.y - root.y) < (below ? 3 : 6) * r.size && (below || r.palm.y < root.y), kept = its, /* on a wound and on a container her hand is bare */ keeps = kept !== null && (on === null || (holds && !hangs)) ? grips[kept]?.keeps : undefined, hand: Hand = keeps !== undefined ? kept! : r.fist === true ? 'hand-fist' : lifts ? 'hand-lift' : hangs ? 'hand-hold' : /* it lets go as this turn ends, and is half open */ holds && r.loose === true ? 'hand-open' : holds ? /* round a spar her fingers close */ (r.round === true ? 'hand-fist' : 'hand-grip') : on === null && r.lit > 0.5 ? 'hand-open' : rests ? (r.tired > 0.95 ? 'hand-tired' : 'hand-hang') : 'hand-flat', H = grips[hand]!, half = H.wrist[2], slope = Math.atan2(H.whole[1] - H.wrist[1], H.whole[0] - H.wrist[0]), shy = r.tremble * (calm ? 0 : 1) * 2.2, slack = keeps !== undefined && r.loose === true, s = ((r.size * (holds ? HOLDS : 1)) / H.wide) * (hand === 'hand-open' && holds ? OPENS : 1);
    const palm = { x: r.palm.x + shy * Math.sin(now * 41), y: r.palm.y + shy * Math.sin(now * 53 + 1) }, dx = palm.x - root.x, dy = palm.y - root.y, dir = dx < 0 ? -1 : 1, over = below ? 0 : smooth((dy + 1.2 * r.size) / (3 * r.size));
    // On her back it lies along it, on a wound it lies aslant, and what it holds it takes in the middle.
    const near = r.close ?? 0, droops = HANGS[0] + (HANGS[1] - HANGS[0]) * r.tired - 0.34 * near, steep = KEEPS + (keeps?.hangs ?? 0) + 0.34 * near, plain = hangs ? (dir > 0 ? (lifts ? LIFTS : 0) : Math.PI - (lifts ? LIFTS : 0)) : rests ? /* straight down over the bay, or straight up into it: only a little on from its arm (asked for so, 2026-12-23) */ (below ? -1 : 1) * (dir > 0 ? droops : Math.PI - droops) : on === null ? (dy > 0 ? Math.PI / 2 - dir * 0.35 : Math.atan2(dy, dx)) : holds ? Math.atan2(on.y - palm.y, on.x - palm.x) : Math.PI / 2 + dir * 0.6;
    // A part lies level along her back, and on a hull its working end goes where the hand points. Near to upright a hand is not turned over.
    const old = was.get(r.id), turned = keeps === undefined ? 0 : Math.abs(Math.cos(plain)) < 0.25 && old !== undefined ? old.flip : Math.cos(plain) < 0 ? 1 : -1, want = keeps === undefined ? plain : rests ? (dir > 0 ? steep + keeps.lean : Math.PI - steep - keeps.lean) : plain - turned * Math.atan2(keeps.tip[1] - keeps.heel[1], keeps.tip[0] - keeps.heel[0]), aslant = slack ? want + 0.34 * turned : want, step = old === undefined || calm ? 1 : clamp((now - old.t) * 9), turn = old === undefined ? 0 : Math.atan2(Math.sin(aslant - old.aim), Math.cos(aslant - old.aim)), aim = old === undefined ? aslant : old.aim + turn * step;
    const flip = turned !== 0 && !rests ? turned : (Math.cos(aim) < 0) === (hangs || rests) !== (rests && below) ? -1 : 1, thin = (s * half) / ARM.wrist;
    const reaches = on?.is !== 'wound' && !rests, least = reaches ? (r.crowd === true ? CROWDED : LEAST) * half * s : 0;
    // A part stays with its end where it works, also when the wrist cannot bend as far as it would have to.
    const tip = keeps === undefined || on === null || rests ? null : { x: (keeps.tip[0] - H.palm[0]) * s, y: (keeps.tip[1] - H.palm[1]) * s * flip }, stands = (way: number): Spot => { if (tip === null) return palm; const c = Math.cos(aim) - Math.cos(way), z = Math.sin(aim) - Math.sin(way); return { x: palm.x + c * tip.x - z * tip.y, y: palm.y + z * tip.x + c * tip.y }; };
    /** Everything between her back and the palm, for a hand that points this way. */
    const solved = (way: number, last: number): { side: number; palm: Spot; wrist: Spot; elbow: Spot; k: number; long: number } => {
      const palm = stands(way), c = Math.cos(way), z = Math.sin(way), ax = (H.wrist[0] - H.palm[0] - ROUND * half * Math.cos(slope)) * s, ay = (H.wrist[1] - H.palm[1] - ROUND * half * Math.sin(slope)) * s * flip, wrist = { x: palm.x + c * ax - z * ay, y: palm.y + z * ax + c * ay }, gap = away(root, wrist), k = Math.max(thin, Math.min(thin * THICK, gap / (ARM.w * 1.5))), long = Math.min(gap / FOLDS, Math.max(reaches ? least : rests ? STANDS * r.size : 0, gap * (reaches ? 1.045 : rests ? 1.02 : 1.06)));
      // The elbow is out, away from her, on the line from her to the wrist; reaching far it is nearly straight.
      const up = old !== undefined && Math.abs(wrist.x - root.x) < 0.4 * r.size && last !== 0 ? Math.sign(last) : (wrist.x >= root.x ? -1 : 1) * (below ? -1 : 1), side = old === undefined || calm ? up : last + clamp(up - last, -(now - old.t) * 7, (now - old.t) * 7), l1 = long * (ARM.elbow / ARM.w), l2 = long - l1, a = clamp((gap * gap + l1 * l1 - l2 * l2) / (2 * Math.max(1, gap)), -l1, l1), b = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * side, ux = (wrist.x - root.x) / Math.max(1, gap), uy = (wrist.y - root.y) / Math.max(1, gap);
      // One that hangs from her and comes up again before her flank has its elbow under her.
      const much = below ? smooth((root.y - wrist.y) / (2 * r.size)) : over, free = { x: root.x + ux * a - uy * b, y: root.y + uy * a + ux * b }, out = side * (below ? 1 : -1) * Math.max(0.5 * Math.abs(wrist.x - root.x), ARCHES.beside * r.size), far = ARCHES.high * r.size, bent = { x: root.x + out, y: below ? Math.max(root.y, wrist.y) + far : Math.min(root.y, wrist.y) - far };
      return { side, palm, wrist, elbow: { x: free.x + (bent.x - free.x) * much, y: free.y + (bent.y - free.y) * much }, k, long };
    };
    // A wrist bends only so far: beyond that the hand turns with its arm.
    const most = rests || hangs ? BENDS.rests : keeps !== undefined ? BENDS.works : reaches ? BENDS.reaches : BENDS.wound; let way = aim, it = solved(aim, old?.side ?? 0); for (let n = 0; n < 24; n++) { const fore = Math.atan2(it.wrist.y - it.elbow.y, it.wrist.x - it.elbow.x), own = way + slope * flip, off = Math.atan2(Math.sin(own - fore), Math.cos(own - fore)); if (Math.abs(off) <= most) break; way -= (off - Math.sign(off) * most * 0.96) * 0.5; it = solved(way, old?.side ?? 0); }
    const { side, wrist, elbow, k, long } = it;
    was.set(r.id, { side, aim, t: now, flip });
    return { hand, fold: rests && keeps === undefined && !below && r.lit < 0.5 ? r.limp : 0, foot, below, over, flip, root, elbow, wrist, aim: way, s, arm: k, thin, long, side, palm: it.palm, lit: r.lit, pale: r.tired };
  }

  /** A dot of the picture of its hand, on the screen. */
  const onHand = (p: Pose, x: number, y: number): Spot => { const H = grips[p.hand]!, c = Math.cos(p.aim) * p.s, z = Math.sin(p.aim) * p.s, a = x - H.palm[0], b = (y - H.palm[1]) * p.flip; return { x: p.palm.x + c * a - z * b, y: p.palm.y + z * a + c * b }; };
  /** Where the shade of an arm is taken from in the picture of its hand; what a net hangs over has none to give. */
  const shadeOf = (H: Grip, side: number): Shade => ({ x: H.whole[0], mid: H.whole[1], half: H.whole[2] * side });
  /** Where the part of a hand works on the hull it is at, when it is there. */
  const keeps = (p: Pose, on: Reach['on']): { readonly at: Spot; readonly how: Held['how'] } | null => { const k = grips[p.hand]!.keeps; if (k === undefined || on === null || on.hull !== 'over') return null; const far = away(p.palm, on), at = onHand(p, k.tip[0], k.tip[1]); return away(at, on) > 2.6 * on.r || far < 1 ? null : { at, how: k.how }; };
  /** What it does to the plates: they give under it, darker close by, and a few are bent up round it (asked for so, 2026-12-23). */
  function dent(g: CanvasRenderingContext2D, p: Pose, { at, how }: { readonly at: Spot; readonly how: Held['how'] }): void {
    const k = grips[p.hand]!.keeps!, half = (how === 'point' ? 34 : how === 'flat' ? 0.26 * k.long : 0) * p.s; if (half === 0) return;
    const inward = how === 'point' ? -(k.into - PIERCED) * p.s : 0, way = p.aim + (k.lean) * p.flip * (how === 'flat' ? 1 : 0), c = Math.cos(way), z = Math.sin(way), x = at.x + Math.cos(p.aim) * inward, y = at.y + Math.sin(p.aim) * inward;
    g.save(); g.setTransform(d * c, d * z, -d * z, d * c, d * x, d * y); g.scale(how === 'flat' ? 0.34 : 0.7, 1); const dark = g.createRadialGradient(0, 0, half * 0.2, 0, 0, half * 1.5); dark.addColorStop(0, 'rgba(8,4,10,.85)'); dark.addColorStop(0.55, 'rgba(8,4,10,.5)'); dark.addColorStop(1, 'rgba(8,4,10,0)'); g.fillStyle = dark; g.fillRect(-half * 1.5, -half * 1.5, half * 3, half * 3); g.restore();
  }
  /** `parts`: the arm alone, or its hand alone, where something goes between them; or both of them from where the arm is higher than the hands that rest. */
  function limb(g: CanvasRenderingContext2D, p: Pose, parts: 'both' | 'arm' | 'hand' | 'fore' = 'both', on: Reach['on'] = null): void {
    const H = grips[p.hand]!, /* its lit side is the outer one of its elbow, the hollow is on the inner */ up = p.side < 0 === p.below ? -1 : 1;
    if (p.fold > 0.5) { if (parts !== 'hand') { const s = FOLDED.s * p.s * H.wide, m = p.flip; g.setTransform(d * s * m, 0, 0, d * s, d * p.root.x, d * p.root.y); shine(g, 1, 0.75); g.drawImage(folded, -FOLDED.foot[0], -FOLDED.foot[1]); g.filter = 'none'; } return; }
    if (parts !== 'hand') stretch(g, { ...p, bright: 1 + 0.12 * p.lit, begins: onHand(p, H.wrist[0], H.wrist[1]), ends: onHand(p, H.whole[0], H.whole[1]), half: [H.wrist[2] * p.s, H.whole[2] * p.s], up, hand: hands[p.hand === 'net' ? 'hand-flat' : p.hand]!, shade: shadeOf(p.hand === 'net' ? HANDS['hand-flat'] : H, up * p.flip), past: false, round: ELBOW + (CREST - ELBOW) * (p.below ? 1 : p.over), above: parts === 'fore' ? (on === null ? 1 - p.over : 1) : 0, ...(on === null ? {} : { last: 2 * on.r + 3 * H.wide * p.s }), size: H.wide * p.s });
    shine(g, 1 + 0.12 * p.lit, p.hand === 'hand-tired' ? 0 : p.pale);
    if (parts !== 'arm') { const at = keeps(p, on), first = before[p.hand]; if (first !== undefined) lay(g, p, first); if (at === null) lay(g, p, hands[p.hand]!); else { dent(g, p, at); lay(g, p, hands[p.hand]!, at.how); } }
    g.filter = 'none';
  }
  /** An arm whose hand the page lays over the end of it. */
  function sleeve(g: CanvasRenderingContext2D, r: Reach, { begins, whole, half, elbow, shade, past, dim, lit: outer }: Cuff): void {
    const long = Math.max(1, away(begins, whole)), x = (whole.x - begins.x) / long, y = (whole.y - begins.y) / long, wrist = { x: begins.x - x * ROUND * half[0], y: begins.y - y * ROUND * half[0] }, thin = half[0] / ARM.wrist, root = r.root;
    // The light comes from the upper left, whichever way it goes: it changes its side only when that is plain.
    const lit = 0.8 * x - 0.6 * y, up = outer ?? (Math.abs(lit) < 0.25 ? (sides.get(r.id) ?? 1) : lit < 0 ? -1 : 1); sides.set(r.id, up);
    stretch(g, { root, elbow, wrist, arm: Math.max(thin, away(root, wrist) / (ARM.w * 1.5)), thin, bright: 1 - 0.4 * dim, pale: 0.6 * dim, begins, ends: whole, half, up, hand: shade.of, shade: { ...shade, half: shade.half * up }, foot: /* one that comes up from deep behind her has none */ footOf(r.root, 12), past, round: CREST, size: r.size }); g.filter = 'none';
  }
  const sides = new Map<string, number>();
  /** Spent, it is still her skin, and in shadow; it was grey stone (asked for so, 2026-12-23). */
  const lightOf = (bright: number, pale: number): readonly [number, number] => [bright * (1 - 0.24 * pale), 1 - 0.06 * pale];
  const shine = (g: CanvasRenderingContext2D, bright: number, pale: number): void => { const [light, colour] = lightOf(bright, pale); g.filter = Math.abs(light - 1) > 0.002 || pale > 0.02 ? `brightness(${light.toFixed(2)}) saturate(${colour.toFixed(2)})` : 'none'; };
  function stretch(g: CanvasRenderingContext2D, p: Stretch): void {
    // It goes straight out of her, before it turns to where it reaches; round at the elbow, round into the hand, and there as wide as the hand is and shaded as it is.
    const { elbow: e, wrist: b, begins, ends, half, foot } = p, dot = p.arm * ARM.wrist, rise = foot === null ? 0 : Math.max(0, Math.min(RISES * dot, 0.4 * ((e.x - foot.x) * foot.out.x + (e.y - foot.y) * foot.out.y))), sunk = foot === null ? 0 : 6, out = (far: number): Spot => (foot === null ? p.root : { x: foot.x + foot.out.x * far, y: foot.y + foot.out.y * far }), a = out(rise), l1 = away(a, e), l2 = away(e, b), into = Math.min(ROUND * half[0], l2 * 0.5);
    const way = wayOf(out(-sunk), [...(rise > 1 ? [{ at: a, round: 1e4, room: Math.min((rise + sunk) * 0.95, l1 * 0.35) }] : []), { at: e, round: dot * Math.max(p.round, ELBOW * roundly(a, e, b)), room: Math.min(l1 * 0.62, l2 - into) }, { at: b, round: 1e4, room: into }], ends), long = way.long - sunk, wrist = long - away(begins, ends), elbow = way.pieces.findIndex((q, i) => 'round' in q && way.begins[i]! > sunk + rise + l1 * 0.3), U = ARM.elbow / ARM.w, mid = elbow < 0 ? long * U : way.begins[elbow]! - sunk + way.pieces[elbow]!.long / 2;
    const soon = Math.min(0.2 * long, 3.2 * dot), last = 3.2 * half[0], broad = foot === null ? 0 : 0.46 * foot.wide, flares = Math.max(1, Math.min(2 * FLARES * broad, 0.7 * mid)), turns = mid + (elbow < 0 ? 0 : 0.5 * way.pieces[elbow]!.long), /* from where it comes down lower than her back it is before her in any case */ dips = foot === null || b.y <= foot.y - 1.2 * dot || e.y >= foot.y - 1.2 * dot ? Infinity : wrist - l2 * (1 - (foot.y - 1.2 * dot - e.y) / (b.y - e.y)), pales = Math.max(1, Math.min(PALES * p.size, wrist - turns));
    /* It is as broad as its root where it leaves her, and as thin as the wrist it ends in, however far it reaches. */ const here = (along: number): Here => {
      const far = Math.max(0, along - sunk), u = far < mid ? (U * far) / mid : U + ((1 - U) * (far - mid)) / Math.max(1, long - mid), own = p.arm + (p.thin - p.arm) * smooth((u - 0.5) / 0.42), near = foot === null ? 0 : Math.max(0, 1 - far / flares) ** 2.4, at = clamp((far - wrist) / Math.max(1, long - wrist));
      return { u, dot: far < wrist ? own + (near === 0 ? 0 : (broad / limbs.half(u) - own) * near) : (0.985 * (half[0] + (half[1] - half[0]) * at)) / ARM.wrist, hers: 0, seen: p.past ? (far < mid ? 0 : 1) : p.above !== undefined && p.above > 0 ? smooth((far - p.above * Math.max(Math.min(mid, OVER * p.size), p.last === undefined ? 0 : Math.min(dips, wrist - p.last)) + dot) / (2 * dot)) : foot === null ? smooth(far / soon) : 1, hand: smooth((far - wrist + last) / last), dark: 1 - smooth((far - turns) / pales) };
    };
    g.filter = 'none';
    limbs.draw(g, way, here, p.up, p.hand, p.shade, FLANK.skin, d, undefined, lightOf(p.bright, p.pale), { at: foot ?? p.root, out: foot?.out ?? { x: 0, y: -1 }, until: foot === null ? 0 : sunk + rise + 0.5 * l1, tones: FLANK.tones ?? null });
  }
  const lay = (g: CanvasRenderingContext2D, p: Pose, what: HTMLImageElement | HTMLCanvasElement, how: Held['how'] | null = null): void => { const c = Math.cos(p.aim) * p.s * d, z = Math.sin(p.aim) * p.s * d, H = grips[p.hand]!; g.globalAlpha = 1; g.setTransform(c, z, -z * p.flip, c * p.flip, d * p.palm.x, d * p.palm.y); 
    const k = how === null ? undefined : H.keeps; if (k === undefined) { g.drawImage(what, -H.palm[0], -H.palm[1]); return; }
    // Before a hull: the point of a hook is behind it, and what pierces it is seen as far as it is outside.
    g.save(); g.beginPath(); const x = -H.palm[0], y = -H.palm[1], W = what.width, T = what.height; if (how === 'round') { g.rect(x, y, W, T); g.rect(x + POINT[0], y, W - POINT[0], POINT[1]); } else g.rect(x, y, how === 'point' && PIERCES.has(p.hand) ? k.tip[0] - k.into + PIERCED : W, T); g.clip('evenodd'); g.drawImage(what, x, y); g.restore();
  };
  const thumb = (p: Pose): void => { const im = thumbs[p.hand]; if (im !== undefined) lay(back, p, im); };
  const clear = (g: CanvasRenderingContext2D): void => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.imageSmoothingQuality = 'high'; };
  return {
    draw(arms, now, calm) {
      if (w === 0) return; for (const id of was.keys()) if (!arms.some((r) => r.id === id)) was.delete(id);
      const given = arms.flatMap((r) => (r.cuff === undefined ? [] : [{ r, cuff: r.cuff }])), all = arms.filter((r) => r.cuff === undefined).map((r) => ({ r, p: posed(r, now, calm) })), key = JSON.stringify([...given.map(({ r, cuff: { begins, whole, half, elbow, past, dim } }) => [past, Math.round(dim * 40), ...[r.root, elbow, begins, whole].flatMap((q) => [Math.round(q.x * 2), Math.round(q.y * 2)]), Math.round(half[0] * 4)]), ...all.map(({ r, p }) => [p.hand, r.on === null, r.on?.hull, ...[p.root, p.elbow, p.wrist, p.palm].flatMap((q) => [Math.round(q.x * 2), Math.round(q.y * 2)]), Math.round(p.s * 400), Math.round(p.aim * 200), Math.round(p.lit * 20), Math.round(p.pale * 20)])]); if (key === drawn) return; drawn = key;
      reach.clear(); for (const { r, p } of all) reach.set(r.id, { foot: { x: p.root.x, y: p.root.y }, elbow: p.elbow, hand: { x: p.palm.x, y: p.palm.y } }); for (const { r, cuff } of given) reach.set(r.id, { foot: footOf(r.root) ?? r.root, elbow: cuff.elbow, hand: cuff.whole });
      heels.clear(); for (const { r, p } of all) { const H = grips[p.hand]!, at = H.keeps !== undefined ? H.palm : WRISTS[p.hand]; if (r.on?.is === 'ship' && at !== undefined) heels.set(r.id, onHand(p, at[0], at[1])); }
      webs.clear(); for (const { r, p } of all) if (p.hand === 'hand-hold') webs.set(r.id, { ...onHand(p, WEB[0], WEB[1]), turn: Math.abs(p.aim) > Math.PI / 2 ? p.aim - Math.sign(p.aim) * Math.PI : p.aim });
      /* A free hand on her back lies behind all that is held before her. */ const beneath = ({ r, p }: { readonly r: Reach; readonly p: Pose }): boolean => p.over > 0.3 ? false : r.on === null ? r.lit < 0.4 && r.pushes !== true : r.on.hull === 'under', /* one that works close over her back comes from behind those that rest there */ low = all.filter(({ r, p }) => p.over < 0.3 && r.on !== null && (r.on.hull === 'box' || r.on.hull === 'edge' || r.on.is === 'wound')), under = all.filter(beneath), holds = all.filter((q) => !beneath(q) && thumbs[q.p.hand] !== undefined);
      const lies = all.length > 0; if (held || lies) { clear(back); held = lies; /* and so does the lower part of every other that reaches out: it lay over a hand that rests */ if (far !== null) clear(far); for (const q of all) if (!beneath(q)) limb(/* one from under her goes up to a ship behind her, and is before nothing that stands in her bays (asked for so, 2026-12-23) */ far !== null && q.p.below && q.p.palm.y < (herBack.at(q.p.palm.x) ?? q.p.root.y - 9 * q.r.size) ? far : back, q.p, 'arm'); for (const { p } of under) limb(back, p, 'arm'); /* each hand lies on the arm of the next, so that a part is seen whole (asked for so, 2026-12-23) */ for (const { p } of under.toSorted((a, b) => b.p.palm.x - a.p.palm.x)) { limb(back, p, 'hand'); thumb(p); } for (const { r, p } of all) if (keeps(p, r.on)?.how === 'round') lay(back, p, hands[p.hand]!); /* what is held goes between the thumb and the fingers */ for (const { p } of holds) thumb(p); }
      clear(fore); for (const { r, cuff } of given) sleeve(fore, r, cuff); for (const q of all) if (!beneath(q)) limb(fore, q.p, low.includes(q) ? 'hand' : 'fore', q.r.on);
    },
    heel: (id) => heels.get(id) ?? null,
    web: (id) => webs.get(id) ?? null,
    ends: (id) => reach.get(id) ?? null,
    size(W, H, dpr) { w = W; h = H; d = Math.min(2, Math.max(1, dpr)); drawn = ''; for (const c of [behind, front, ...(deep === undefined ? [] : [deep])]) { c.width = Math.round(w * d); c.height = Math.round(h * d); } },
    dispose() { was.clear(); deep?.remove(); },
  };
}
