// Her arms as they stand in a fight on a desk: like the cranes of a harbour. One painted arm, her own hide down to the wrist, drawn along a line that bends at the elbow, and a painted hand at the end of it; tired it sinks, spent it lies folded. Every other page still draws `arms.ts` (asked for so, 2026-12-23).
import type { Arms, Cuff, Reach, Spot } from '../client/fight/arms-types.ts';
import { skin } from '../painted/page.ts';
import { clamp, herBack, picture } from './art.ts';
import { gripIn, gripOf, type Held, HOLDS } from './grips.ts';
import { type Here, limbsOn, type Shade, wayOf } from './limb.ts';

/** The arm as it is painted, drawn out straight from her back to the wrist: its size, the middle of its wrist, where the elbow is, half its wrist. It is her own hide down to there, massive where it leaves her, and only from the wrist on is it a hand (asked for so, 2026-12-23). Its lit side is above, the hollow at its elbow below. */
const ARM = { w: 780, h: 280, mid: 149, elbow: 372, wrist: 62 };
/** The hands, their forearm coming from the left. `wrist` is where the picture begins, `whole` where it is wholly there: at both the column, the middle and half the width of the forearm, for the arm goes over into it there, outline and shade. Then the middle of the palm, and half the palm. */
const HANDS = {
  'hand-grip': { wrist: [127, 187.5, 71.5], whole: [165, 196, 75.5], palm: [300, 230], wide: 126 }, /* it hangs over a thing from above, the fingers before it */ 'hand-hold': { wrist: [156, 104.5, 52.5], whole: [190, 110, 53.5], palm: [351, 139], wide: 126 },
  /* it strikes */ 'hand-fist': { wrist: [74, 159.5, 72.5], whole: [108, 165.4, 74], palm: [286, 204], wide: 126 }, 'hand-open': { wrist: [41, 253, 56], whole: [89, 257.5, 53.5], palm: [270, 260], wide: 92 }, 'hand-flat': { wrist: [105, 167, 53], whole: [153, 159.5, 58.5], palm: [240, 170], wide: 84 },
  /* at rest it hangs from the wrist of an arm that stands */ 'hand-hang': { wrist: [12, 84.5, 58.5], whole: [50, 89.5, 67.5], palm: [170, 140], wide: 122 }, /* what stands before a rib lies in it from below */ 'hand-cup': { wrist: [5, 197, 115], whole: [70, 189, 134], palm: [184, 196], wide: 150 },
} as const;
/** The arm that is spent, whole: folded, its forearm on its upper arm (asked for so, 2026-12-23). `foot`: the middle of its root, on her back; `hand`: of its hand; `s`: how large a dot is, for half a palm. */
const FOLDED = { foot: [128, 300], hand: [590, 140], s: 0.0126 } as const;
/** How long an arm is that stands, in halves of a palm, and how far a hand hangs from the level: ready, and with no strength left. */
const STANDS = 5.1, HANGS = [0.12, 0.62] as const, /** and a hand with a part */ KEEPS = 0.62;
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
type Pose = { readonly hand: Hand; /** 0 it stands, 1 it is folded and spent. */ readonly fold: number; /** It comes from under her. */ readonly below: boolean; readonly flip: number; readonly root: Spot; readonly elbow: Spot; readonly wrist: Spot; readonly aim: number; readonly s: number; readonly arm: number; readonly thin: number; readonly long: number; readonly side: number; readonly palm: Spot; readonly lit: number; readonly pale: number };
/** An arm from her back to where a hand begins, however that hand is drawn. `half`: half as wide as the hand is there, and where it is whole. `up`: on which side its light lies. */
type Stretch = Pick<Pose, 'root' | 'elbow' | 'wrist' | 'arm' | 'thin' | 'pale'> & { readonly bright: number; /** Only so much of it as is higher than the hands that rest. */ readonly over?: boolean; /** Half a palm. */ readonly size: number; readonly begins: Spot; readonly ends: Spot; readonly half: readonly [number, number]; readonly up: number; readonly hand: HTMLImageElement | HTMLCanvasElement; readonly shade: Shade; /** Where her back is above its root, where she is known to be. */ readonly grows: number | null; readonly past: boolean; readonly round: number };
/** How far a wrist bends, in radians: a hand that reaches or holds, one that works on a hull with its part, one on a wound, one at rest. And how far behind the wrist the arm begins to turn into the line of the hand, in halves of a wrist. */
const BENDS = { reaches: 0.7, works: 1.3, wound: 1.0, rests: 1.9 }, ROUND = 1.8;
/** The least way from her back to the palm of a hand that holds, in halves of a wrist. */
const LEAST = 11, /** and of one among many on the same ship */ CROWDED = 7;
/** How near her back and the wrist come to one another, for the length of the arm between them: an arm that folds tighter than at rest tears. */
const FOLDS = 0.34;
/** How round the middle of an elbow is, in halves of a wrist, and how much of its length an arm goes over into her skin where it grows out of her. */
const ELBOW = 1.0, FOOT = 0.20;
/** The same for an arm that comes over her back and down with what it holds: it is bent far more, and has no corner on its inner side (asked for so, 2026-12-23). */
const CREST = 2.3;
/** How much thicker than its wrist an arm that reaches far is where it leaves her, at most: at its whole length it was a trunk (asked for so, 2026-12-23). */
const THICK = 1.35;
/** How high over her back an arm that reaches out is clear of the hands of those that rest, in halves of a palm: up to there it is behind them (asked for so, 2026-12-23). */
const OVER = 4.6;
/** Half as broad as it is where it leaves her, in halves of its wrist: massive, one thing with her (asked for so, 2026-12-23). */
const ROOT = 2.6;
/** How steeply it goes into her back, 1 straight down. */
const SHOULDER = 0.7;
/** What goes into a hull and is not seen from there on, and how many dots of it are before that. */
const PIERCES = new Set(['long-lance', 'stoop', 'second-lance', 'breakers-saw']), PIERCED = 16;
/** The point of the hook, that goes behind a hull: right of and above this place of its picture. */
const POINT = [322, 64] as const;
/** The less an elbow bends, the longer the bend is: nearly straight, an arm had a corner in it (asked for so, 2026-12-23). */
const roundly = (a: Spot, e: Spot, b: Spot): number => { const x1 = e.x - a.x, y1 = e.y - a.y, x2 = b.x - e.x, y2 = b.y - e.y, turn = Math.abs(Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2)); return Math.min(12, Math.max(1, Math.tan(Math.max(0.05, turn) / 2) ** -1.6)); };
const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

export async function armsOn(behind: HTMLCanvasElement, front: HTMLCanvasElement): Promise<Arms> {
  const arm = await picture('crane'), folded = await picture('crane-folded'), hands: Record<Hand, HTMLImageElement | HTMLCanvasElement> = { 'hand-grip': await picture('hand-grip'), 'hand-hold': await picture('hand-hold'), 'hand-open': await picture('hand-open'), 'hand-fist': await picture('hand-fist'), 'hand-flat': await picture('hand-flat'), 'hand-hang': await picture('hand-hang'), 'hand-cup': await picture('hand-cup') };
  const /* on a hull her whole hand is seen, thumb and all; round a container the thumb goes behind it (asked for so, 2026-12-23) */ before: Readonly<Record<Hand, HTMLImageElement | undefined>> = { 'hand-grip': await picture('thumb') }, thumbs: Readonly<Record<Hand, HTMLImageElement | undefined>> = { 'hand-hold': await picture('hold-thumb') }, limbs = limbsOn(arm, { mid: ARM.mid, half: ARM.wrist }), back = behind.getContext('2d')!, fore = front.getContext('2d')!, was = new Map<string, { side: number; aim: number; t: number; slid: number; flip: number }>(), webs = new Map<string, Spot & { readonly turn: number }>(), heels = new Map<string, Spot>(); let w = 0, h = 0, d = 1, drawn = '', held = false;
  const grips: Record<Hand, Grip> = { ...HANDS };
  // A hand with a part comes when it is first drawn; until then it is empty.
  const asked = new Set<string>(), wants = (part: string, name: string): void => { if (asked.has(name)) return; asked.add(name); gripIn(part).then(({ picture, held: g }) => { hands[name] = picture; grips[name] = { wrist: g.wrist, whole: g.whole, palm: g.heel, wide: 1 / g.s, keeps: g }; drawn = ''; }, (e: unknown) => console.warn('her part did not come', e)); };

  function posed(r: Reach, now: number, calm: boolean): Pose {
    const its = gripOf(r.part); if (its !== null) wants(r.part!, its);
    const on = r.on, holds = on !== null && on.is !== 'wound', guards = r.below === true && holds, /* a hand on a wound that comes from under her lies along her flank */ tends = r.below === true && on?.is === 'wound', hangs = on?.hull === 'box' && !guards, /* it stands on her back, high or low */ rests = on === null && r.pushes !== true && Math.abs(r.palm.y - r.root.y) < 6 * r.size, kept = its, /* on a wound and on a container her hand is bare */ keeps = kept !== null && (on === null || (holds && !hangs && !guards)) ? grips[kept]?.keeps : undefined, hand: Hand = keeps !== undefined ? kept! : r.fist === true ? 'hand-fist' : guards ? 'hand-cup' : hangs ? 'hand-hold' : /* it lets go as this turn ends, and is half open */ holds && r.loose === true ? 'hand-open' : holds ? /* round a spar her fingers close */ (r.round === true ? 'hand-fist' : 'hand-grip') : on === null && r.lit > 0.5 ? 'hand-open' : rests ? 'hand-hang' : 'hand-flat', H = grips[hand]!, half = H.wrist[2], slope = Math.atan2(H.whole[1] - H.wrist[1], H.whole[0] - H.wrist[0]), shy = r.tremble * (calm ? 0 : 1) * 2.2, slack = keeps !== undefined && r.loose === true, s = ((r.size * (holds ? HOLDS : 1)) / H.wide) * (hand === 'hand-open' && holds ? OPENS : 1);
    const palm = { x: r.palm.x + shy * Math.sin(now * 41), y: r.palm.y + shy * Math.sin(now * 53 + 1) }, dx = palm.x - r.root.x, dy = palm.y - r.root.y, dir = dx < 0 ? -1 : 1;
    // On her back it lies along it, on a wound it lies aslant, and what it holds it takes in the middle.
    const near = r.close ?? 0, droops = HANGS[0] + (HANGS[1] - HANGS[0]) * r.tired + 0.42 * near, steep = KEEPS + (keeps?.hangs ?? 0) + 0.62 * near, plain = hangs || guards ? (dir > 0 ? 0 : Math.PI) : rests ? (dir > 0 ? droops : Math.PI - droops) : tends ? (dir > 0 ? -0.12 : Math.PI + 0.12) : on === null ? (dy > 0 ? Math.PI / 2 - dir * 0.35 : Math.atan2(dy, dx)) : holds ? Math.atan2(on.y - palm.y, on.x - palm.x) : Math.PI / 2 + dir * 0.6;
    // A part lies level along her back, and on a hull its working end goes where the hand points. Near to upright a hand is not turned over.
    const old = was.get(r.id), turned = keeps === undefined ? 0 : Math.abs(Math.cos(plain)) < 0.25 && old !== undefined ? old.flip : Math.cos(plain) < 0 ? 1 : -1, want = keeps === undefined ? plain : rests ? (dir > 0 ? steep + keeps.lean : Math.PI - steep - keeps.lean) : plain - turned * Math.atan2(keeps.tip[1] - keeps.heel[1], keeps.tip[0] - keeps.heel[0]), aslant = slack ? want + 0.34 * turned : want, step = old === undefined || calm ? 1 : clamp((now - old.t) * 9), turn = old === undefined ? 0 : Math.atan2(Math.sin(aslant - old.aim), Math.cos(aslant - old.aim)), aim = old === undefined ? aslant : old.aim + turn * step;
    const flip = turned !== 0 && !rests ? turned : (Math.cos(aim) < 0) === (hangs || guards || hand === 'hand-hang') ? -1 : 1, deep = (34 / 42) * r.size, thin = (s * half) / ARM.wrist, from = guards || tends ? { x: r.root.x, y: Math.min(r.root.y, (herBack.belly(r.root.x) ?? Infinity) - 0.6 * r.size) } : { x: r.root.x - (r.out?.x ?? 0) * deep, y: r.root.y - (r.out?.y ?? -1) * deep };
    // Close over her back there is no room for an arm: it grows out of her further along, and slides there while the hand reaches.
    const reaches = on?.is !== 'wound' && !rests && !guards, least = reaches ? (r.crowd === true ? CROWDED : LEAST) * half * s : 0, wide = from.x - palm.x, high = from.y - palm.y, off = Math.hypot(wide, high) >= least || /* one that stands on an upright bends its elbow higher instead */ herBack.stands === true ? 0 : (wide < 0 ? -1 : 1) * Math.sqrt(least * least - high * high) - wide, slid = old === undefined || calm ? off : old.slid + clamp(off - old.slid, -(now - old.t) * 700, (now - old.t) * 700), root = { x: Math.max(herBack.from(), from.x + slid), y: from.y };
    // A part stays with its end where it works, also when the wrist cannot bend as far as it would have to.
    const tip = keeps === undefined || on === null || rests ? null : { x: (keeps.tip[0] - H.palm[0]) * s, y: (keeps.tip[1] - H.palm[1]) * s * flip }, stands = (way: number): Spot => { if (tip === null) return palm; const c = Math.cos(aim) - Math.cos(way), z = Math.sin(aim) - Math.sin(way); return { x: palm.x + c * tip.x - z * tip.y, y: palm.y + z * tip.x + c * tip.y }; };
    /** Everything between her back and the palm, for a hand that points this way. */
    const solved = (way: number, last: number): { side: number; palm: Spot; wrist: Spot; elbow: Spot; k: number; long: number } => {
      const palm = stands(way), c = Math.cos(way), z = Math.sin(way), ax = (H.wrist[0] - H.palm[0] - ROUND * half * Math.cos(slope)) * s, ay = (H.wrist[1] - H.palm[1] - ROUND * half * Math.sin(slope)) * s * flip, wrist = { x: palm.x + c * ax - z * ay, y: palm.y + z * ax + c * ay }, gap = away(root, wrist), k = Math.max(thin, Math.min(thin * THICK, gap / (ARM.w * 1.5))), long = Math.min(gap / FOLDS, Math.max(reaches ? (herBack.stands === true ? least : ARM.w * thin * 0.2) : rests ? STANDS * r.size : 0, gap * (reaches ? 1.045 : rests ? 1.02 : 1.06)));
      // The elbow is up, over the line from her back to the wrist; reaching far it is nearly straight.
      const up = wrist.x >= root.x ? -1 : 1, side = old === undefined || calm ? up : last + clamp(up - last, -(now - old.t) * 7, (now - old.t) * 7), l1 = long * (ARM.elbow / ARM.w), l2 = long - l1, a = clamp((gap * gap + l1 * l1 - l2 * l2) / (2 * Math.max(1, gap)), -l1, l1), b = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * side, ux = (wrist.x - root.x) / Math.max(1, gap), uy = (wrist.y - root.y) / Math.max(1, gap);
      return { side, palm, wrist, elbow: { x: root.x + ux * a - uy * b, y: root.y + uy * a + ux * b }, k, long };
    };
    // A wrist bends only so far: beyond that the hand turns with its arm.
    const most = rests || hangs || guards ? BENDS.rests : keeps !== undefined ? BENDS.works : reaches ? BENDS.reaches : BENDS.wound; let way = aim, it = solved(aim, old?.side ?? 0); for (let n = 0; n < 24; n++) { const fore = Math.atan2(it.wrist.y - it.elbow.y, it.wrist.x - it.elbow.x), own = way + slope * flip, off = Math.atan2(Math.sin(own - fore), Math.cos(own - fore)); if (Math.abs(off) <= most) break; way -= (off - Math.sign(off) * most * 0.96) * 0.5; it = solved(way, old?.side ?? 0); }
    const { side, wrist, elbow, k, long } = it;
    was.set(r.id, { side, aim, t: now, slid, flip });
    return { hand, fold: rests && keeps === undefined ? r.limp : 0, below: guards || tends, flip, root, elbow, wrist, aim: way, s, arm: k, thin, long, side, palm: it.palm, lit: r.lit, pale: r.tired };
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
    const H = grips[p.hand]!, /* its lit side is the outer one of its elbow, the hollow is on the inner */ up = p.side < 0 ? 1 : -1;
    if (p.fold > 0.5) { if (parts !== 'hand') { const s = FOLDED.s * p.s * H.wide, m = p.flip; g.setTransform(d * s * m, 0, 0, d * s, d * p.root.x, d * (herBack.at(p.root.x) ?? p.root.y)); shine(g, 1, 0.75); g.drawImage(folded, -FOLDED.foot[0], -FOLDED.foot[1]); g.filter = 'none'; } return; }
    if (parts !== 'hand') stretch(g, { ...p, bright: 1 + 0.12 * p.lit, begins: onHand(p, H.wrist[0], H.wrist[1]), ends: onHand(p, H.whole[0], H.whole[1]), half: [H.wrist[2] * p.s, H.whole[2] * p.s], up, hand: hands[p.hand === 'net' ? 'hand-flat' : p.hand]!, shade: shadeOf(p.hand === 'net' ? HANDS['hand-flat'] : H, up * p.flip), grows: p.below ? null : herBack.at(p.root.x), past: false, round: ELBOW, over: parts === 'fore', size: H.wide * p.s });
    shine(g, 1 + 0.12 * p.lit, p.pale);
    if (parts !== 'arm') { const at = keeps(p, on), first = before[p.hand]; if (first !== undefined) lay(g, p, first); if (at === null) lay(g, p, hands[p.hand]!); else { dent(g, p, at); lay(g, p, hands[p.hand]!, at.how); } }
    g.filter = 'none';
  }
  /** An arm whose hand the page lays over the end of it. */
  function sleeve(g: CanvasRenderingContext2D, r: Reach, { begins, whole, half, elbow, shade, past, dim }: Cuff): void {
    const long = Math.max(1, away(begins, whole)), x = (whole.x - begins.x) / long, y = (whole.y - begins.y) / long, wrist = { x: begins.x - x * ROUND * half[0], y: begins.y - y * ROUND * half[0] }, thin = half[0] / ARM.wrist, deep = (34 / 42) * r.size * 0.6, root = { x: r.root.x - (r.out?.x ?? 0) * deep, y: r.root.y - (r.out?.y ?? -1) * deep };
    // The light comes from the upper left, whichever way it goes: it changes its side only when that is plain.
    const lit = 0.8 * x - 0.6 * y, up = Math.abs(lit) < 0.25 ? (sides.get(r.id) ?? 1) : lit < 0 ? -1 : 1; sides.set(r.id, up);
    stretch(g, { root, elbow, wrist, arm: Math.max(thin, away(root, wrist) / (ARM.w * 1.5)), thin, bright: 1 - 0.4 * dim, pale: 0.6 * dim, begins, ends: whole, half, up, hand: shade.of, shade: { ...shade, half: shade.half * up }, grows: null, past, round: CREST, size: r.size }); g.filter = 'none';
  }
  /** How much deeper an arm begins, so that both ends of its beginning are under her outline: where her back falls away it ended in a corner over it (asked for so, 2026-12-23). `x`, `y`: from its middle to one of the ends. */
  function deeper(at: (far: number) => Spot, y: number, x: number, soft: number): number { const under = (q: Spot): boolean => { const back = herBack.at(q.x); return back !== null && q.y > back + soft; }; let far = 0; while (far < 90 && ![1, -1].every((k) => { const q = at(far); return under({ x: q.x - k * x, y: q.y + k * y }); })) far += 6; return far < 90 ? far : 0; }
  const sides = new Map<string, number>();
  /** Spent, it is still her skin, and in shadow; it was grey stone (asked for so, 2026-12-23). */
  const lightOf = (bright: number, pale: number): readonly [number, number] => [bright * (1 - 0.24 * pale), 1 - 0.06 * pale];
  const shine = (g: CanvasRenderingContext2D, bright: number, pale: number): void => { const [light, colour] = lightOf(bright, pale); g.filter = Math.abs(light - 1) > 0.002 || pale > 0.02 ? `brightness(${light.toFixed(2)}) saturate(${colour.toFixed(2)})` : 'none'; };
  function stretch(g: CanvasRenderingContext2D, p: Stretch): void {
    // Out of an upright it goes on straight up, before it turns to where it reaches.
    const { elbow: e, wrist: b, begins, ends, half, grows } = p, dot = p.arm * ARM.wrist, stands = herBack.stands === true && grows !== null, a = stands ? { x: p.root.x, y: grows - Math.max(0, Math.min(2.2 * ROOT * dot, 0.3 * (grows - e.y))) } : p.root, l1 = away(a, e), l2 = away(e, b), into = Math.min(ROUND * half[0], l2 * 0.5);
    // Round at the elbow, round into the hand, and there as wide as the hand is and shaded as it is.
    // It has a shoulder: however flat it leaves her, it turns down into her there, and begins so deep under her back that nothing of its beginning is seen.
    const thick = (stands ? 1.3 : ROOT) * dot, /* how wide the hollow is where it joins her */ soft = 1.3 * dot, dive = stands ? 1 : Math.max(SHOULDER, Math.abs(a.y - e.y) / Math.max(1, l1)), level = Math.sqrt(Math.max(0, 1 - dive * dive)), least = grows === null ? 0 : Math.max(0, (thick * level + 1.3 * soft - (a.y - grows)) / dive), sunk = grows === null ? 0 : stands ? grows - a.y + 1.6 * thick : least + deeper((far) => ({ x: a.x + Math.sign(a.x - e.x) * level * (least + far), y: a.y + dive * (least + far) }), level * thick * 1.4, dive * thick * 1.4 * Math.sign(a.x - e.x), 0.4 * soft), start = { x: a.x + Math.sign(a.x - e.x) * level * sunk, y: a.y + dive * sunk };
    const way = wayOf(start, [...(sunk > 0 ? [{ at: a, round: 1.5 * thick, room: Math.min(sunk * 0.9, l1 * 0.3) }] : []), { at: e, round: dot * Math.max(p.round, ELBOW * roundly(a, e, b)), room: Math.min(l1 * 0.65, l2 - into) }, { at: b, round: 1e4, room: into }], ends), long = way.long - sunk, wrist = long - away(begins, ends), elbow = way.pieces.findIndex((q, i) => 'round' in q && way.begins[i]! > sunk + l1 * 0.3), mid = elbow < 0 ? long * (ARM.elbow / ARM.w) : way.begins[elbow]! - sunk + way.pieces[elbow]!.long / 2, U = ARM.elbow / ARM.w, smooth = (t: number): number => { const k = clamp(t); return k * k * (3 - 2 * k); };
    const /* where her back is not known it grows out of a point */ flat = grows !== null ? 0 : clamp(1 - Math.abs(e.y - a.y) / Math.max(1, l1) / 0.6), skinned = /* and a short one no less softly than the others: it began in a cut end (asked for so, 2026-12-23) */ Math.max(FOOT * long, Math.min(0.42 * long, 3.4 * dot)), soon = Math.min(skinned * 0.95, 0.55 * ARM.h * p.arm), last = 3.2 * half[0];
    /* It is broad where it leaves her, and as thin as the wrist it ends in, however far it reaches. */ const here = (along: number): Here => {
      const far = Math.max(0, along - sunk), u = far < mid ? (U * far) / mid : U + ((1 - U) * (far - mid)) / Math.max(1, long - mid), near = Math.max(0, 1 - u / 0.24), own = (p.arm + (p.thin - p.arm) * smooth((u - 0.5) / 0.42)) * (stands ? 1 - 0.24 * Math.max(0, 1 - u / 0.34) : 1 + 0.55 * (1 - flat) * Math.max(0, 1 - u / 0.34) ** 2 - 0.92 * flat * near * near), at = clamp((far - wrist) / Math.max(1, long - wrist)), hers = 1 - far / skinned;
      return { u, dot: far < wrist ? own : (0.985 * (half[0] + (half[1] - half[0]) * at)) / ARM.wrist, hers: hers <= 0 ? 0 : (stands ? 0.8 : 0.95) * Math.min(1, hers / 0.55), seen: stands && p.over !== true ? 1 : p.past ? (far < mid ? 0 : 1) : p.over === true ? smooth((far - Math.min(mid, (OVER * p.size) / dive) + dot) / (2 * dot)) : smooth(far / soon), hand: smooth((far - wrist + last) / last) };
    };
    g.filter = 'none';
    // Its foot is behind the top of its upright.
    if (stands) { g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.beginPath(); g.rect(0, -9999, w, 9999 + grows + 2); g.clip(); }
    limbs.draw(g, way, here, p.up, p.hand, p.shade, skin.at(a.x, /* halfway from her outline to where the arm is lost, for there it is seen */ grows === null ? a.y : (a.y + grows) / 2), d, grows === null || stands || p.over === true ? undefined : { at: herBack.at, soft }, lightOf(p.bright, p.pale));
    if (stands) g.restore();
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
      heels.clear(); for (const { r, p } of all) { const H = grips[p.hand]!, at = H.keeps !== undefined ? H.palm : WRISTS[p.hand]; if (r.on?.is === 'ship' && at !== undefined) heels.set(r.id, onHand(p, at[0], at[1])); }
      webs.clear(); for (const { r, p } of all) if (p.hand === 'hand-hold') webs.set(r.id, { ...onHand(p, WEB[0], WEB[1]), turn: Math.abs(p.aim) > Math.PI / 2 ? p.aim - Math.sign(p.aim) * Math.PI : p.aim });
      /* A free hand on her back lies behind all that is held before her. */ const beneath = (r: Reach): boolean => r.on === null ? r.lit < 0.4 && r.pushes !== true : r.on.hull === 'under', /* one that works close over her back comes from behind those that rest there */ low = all.filter(({ r }) => r.on !== null && (r.on.hull === 'box' || r.on.is === 'wound')), under = all.filter(({ r }) => beneath(r)), holds = all.filter(({ r, p }) => !beneath(r) && thumbs[p.hand] !== undefined);
      const lies = all.length > 0; if (held || lies) { clear(back); held = lies; /* and so does the lower part of every other that reaches out: it lay over a hand that rests */ for (const { r, p } of all) if (!beneath(r)) limb(back, p, 'arm'); for (const { p } of under) limb(back, p, 'arm'); /* each hand lies on the arm of the next, so that a part is seen whole (asked for so, 2026-12-23) */ for (const { p } of under.toSorted((a, b) => b.p.palm.x - a.p.palm.x)) { limb(back, p, 'hand'); thumb(p); } for (const { r, p } of all) if (keeps(p, r.on)?.how === 'round') lay(back, p, hands[p.hand]!); /* what is held goes between the thumb and the fingers */ for (const { p } of holds) thumb(p); }
      clear(fore); for (const { r, cuff } of given) sleeve(fore, r, cuff); for (const q of all) if (!beneath(q.r)) limb(fore, q.p, low.includes(q) ? 'hand' : 'fore', q.r.on);
    },
    heel: (id) => heels.get(id) ?? null,
    web: (id) => webs.get(id) ?? null,
    size(W, H, dpr) { w = W; h = H; d = Math.min(2, Math.max(1, dpr)); drawn = ''; for (const c of [behind, front]) { c.width = Math.round(w * d); c.height = Math.round(h * d); } },
    dispose() { was.clear(); },
  };
}
