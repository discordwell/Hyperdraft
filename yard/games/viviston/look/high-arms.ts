// Her arms wherever she has her own body: slender ones, all of one make (`jib.ts`), each with a painted hand of one size at its end. An arm comes up from behind the line of her back, or down from behind that of her belly, so its foot is never seen: its lowest part lies on a sheet behind her (asked for so, 2026-12-23).
import type { Arms, Cuff, Reach, Spot } from '../client/fight/arms-types.ts';
import { under } from '../client/her-layer.tsx';
import { clamp, herBack, picture } from './art.ts';
import { FLANK } from './flank.ts';
import { gripIn, gripOf, type Held } from './grips.ts';
import { type Colour, inSkin, type Tones } from './hide.ts';
import { boom, coloursAt, type Drawn, jib, KNUCKLES, plumb, slender, THICK } from './jib.ts';

/** The bare hands, their forearm coming from the left. `wrist` is where the picture begins, `whole` where it is wholly there: at both the column, the middle and half the width of the forearm. `palm`: the middle of the palm. `wide`: how wide it is over the knuckles as seen straight on them; all of them are drawn so that this is the same (asked for so, 2026-12-23). `hand`: from this column on it is a hand; before that its forearm is drawn in, to be as slender as the arm. */
const HANDS = {
  /* without the veins of the painted ones, for at this size they are noise (`body/calm.py`). Round a hull */ 'bare-grip': { wrist: [127, 187.5, 71.5], whole: [165, 196, 75.5], palm: [300, 230], wide: 225, hand: 240 },
  /* it hangs over a thing from above, the fingers before it */ 'hand-hold': { wrist: [156, 104.5, 52.5], whole: [190, 110, 53.5], palm: [351, 139], wide: 194, hand: 300 },
  /* straight on from its arm, open and at ease: it hangs */ 'hand-rest': { wrist: [26, 224, 57], whole: [74, 227.5, 54.5], palm: [300, 236], wide: 205, hand: 150 },
  /* it strikes */ 'bare-fist': { wrist: [74, 159.5, 72.5], whole: [108, 165.4, 74], palm: [286, 204], wide: 235, hand: 240 }, 'bare-open': { wrist: [41, 253, 56], whole: [89, 257.5, 53.5], palm: [270, 260], wide: 187, hand: 150 }, 'hand-lies': { wrist: [105, 167, 53], whole: [153, 159.5, 58.5], palm: [240, 170], wide: 185, hand: 175 },
  /* it has nothing to do */ 'hand-hang': { wrist: [6, 75.5, 57], whole: [50, 73.5, 53.5], palm: [222, 138], wide: 163, hand: 135 }, /* and with no strength left, grey already */ 'hand-tired': { wrist: [6, 75.5, 58.5], whole: [50, 76.5, 60.5], palm: [250, 130], wide: 163, hand: 135 },
} as const;
/** Where the upper edge of a thing lies in `hand-hold`. */
const WEB = [427, 236] as const;
export type Grip = { readonly wrist: readonly [number, number, number]; readonly whole: readonly [number, number, number]; readonly palm: readonly [number, number]; readonly wide: number; readonly hand: number; /** Its part, and what that does to a hull. */ readonly keeps?: Held };

/** How far a hand hangs from the level that has a part and nothing to do, how far from straight down one that is on her wound, how much one that holds something up leans to the side its arm comes from, and how one lies on her back. In radians. */
const KEEPS = 0.72, ASLANT = 0.3, UPHOLDS = 0.1, LIES = 0.26;
/** On a page 1440 wide: how deep behind her line an arm begins, for close behind it are her bays, and they may stand open; how high over it its bend is where it comes back down before her; how long its last length is where its hand has nothing to do over her back, where that lies, lifts or holds up, and at least and at most where it reaches. */
const HIDDEN = 8, OVER = 46, LAST = { free: 42, lies: 46, lifts: 34, least: 28, most: 120 } as const;
/** So much one leans where it leaves a post between two leaves that stand open. */
const STANDS = 0.08;
/** How far from its foot a hand is at most that has nothing to do, in halves of a palm. */
const NEAR = 7;
/** One that hangs under her sways so far to each side, in radians, and so often in a second, each a little otherwise. Its part hangs at its end, and the hand gives at the wrist only as much as that must so that it is no farther under her than this, in halves of a palm, and never off the page; and at most so far, in radians (asked for so, 2026-12-23). */
const SWAYS = { far: 0.026, often: 0.11 } as const, DEEP = 9.6, GIVEN = 0.8, /** and the page ends here for it, in heights of that */ FOOT = 0.98;
/** How far under her belly a hand that is led up begins to turn, and is turned up, in halves of a palm. */
const RISES = [4.4, 1.6] as const;
/** Where the number of one that hangs stands, from the middle of its palm, in halves of that: to its left, or as much farther as its part reaches there, and a little lower. */
const BESIDE = { off: 1.75, down: 0.44 } as const;
/** What goes into a hull and is not seen from there on, and how many dots of it are before that. */
const PIERCES = new Set(['long-lance', 'wreck-lance', 'second-lance', 'breakers-saw']), PIERCED = 16;
/** The point of the hook, that goes behind a hull: right of and above this place of its picture. */
const POINT = [322, 64] as const;
/** So long, in seconds, an arm takes that is to come from the other side of her: the one goes back and the other comes. */
const TURNS = 0.14;

type Pose = { readonly hand: string; readonly root: Spot; readonly under: boolean; readonly free: boolean; readonly flip: 1 | -1; readonly aim: number; readonly s: number; readonly palm: Spot; readonly line: readonly Spot[]; readonly bend: number; /** The first of its places that is outside of her, and the first that is before her again. */ readonly from: number; readonly back: number; readonly lit: number; readonly spent: number; readonly unit: number; readonly seen: number };
const smooth = (t: number): number => { const k = clamp(t); return k * k * (3 - 2 * k); };
/** Where a picture is not empty, every few dots of it. */
function dotsOf(c: HTMLCanvasElement): readonly (readonly [number, number])[] { const { data } = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height), all: [number, number][] = []; for (let y = 2; y < c.height; y += 5) for (let x = 2; x < c.width; x += 5) if (data[(y * c.width + x) * 4 + 3]! > 110) all.push([x, y]); return all; }
/** So much brighter is one that is pointed at or picked up. */
const bright = (lit: number): number => 1 + 0.16 * Math.min(1, 2 * lit);
const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);
export const TONES: Tones = FLANK.tones ?? { dark: [0.37, 0.21, 0.33], pale: [0.93, 0.57, 0.62] };

/** All that an arm of hers is painted with, asked for at once. */
export const brings = (): Promise<unknown> => Promise.all([...Object.keys(HANDS), ...Object.values(THUMBS)].map(picture));
/** The hands whose thumb is a picture of its own, and that. */
const THUMBS = { 'bare-grip': 'bare-thumb', 'hand-hold': 'hold-thumb' } as const;
/** The hands with their forearms made slender: each is made once, and not on every page. */
type Shaped = { readonly c: HTMLImageElement | HTMLCanvasElement; readonly tones: readonly Colour[]; readonly dots: readonly (readonly [number, number])[] };
const made = new Map<HTMLImageElement | HTMLCanvasElement, Shaped>();
/** Half as wide as an arm ends, in dots of a hand that is so wide over its knuckles. */
const half = (wide: number): number => (0.5 * THICK.wrist * wide) / KNUCKLES;
const shaped = (im: HTMLImageElement | HTMLCanvasElement, grip: Grip): Shaped => { let it = made.get(im); if (it === undefined) { const c = slender(inSkin(im, TONES.pale), grip.wrist, grip.whole, half(grip.wide), grip.hand); made.set(im, (it = { c, tones: coloursAt(c, grip.whole, half(grip.wide)), dots: dotsOf(c) })); } return it; };
const withPart = (g: Held): Grip => ({ wrist: g.wrist, whole: g.whole, palm: g.heel, wide: 2 / g.s, hand: Math.max(g.whole[0] + 30, g.heel[0]), keeps: g });
/** The hand an arm of hers ends in, with this part or, where no hand is painted with it, empty: for a page that draws her arms itself (`limbs.ts`). */
export type Ends = Shaped & { readonly grip: Grip };
export async function handWith(part: string | null, bare: 'hand-rest' | 'bare-open'): Promise<Ends> {
  if (part === null || gripOf(part) === null) return { ...shaped(await picture(bare), HANDS[bare]), grip: HANDS[bare] };
  const { picture: im, held } = await gripIn(part), grip = withPart(held); return { ...shaped(im, grip), grip };
}
export async function armsOn(behind: HTMLCanvasElement, front: HTMLCanvasElement): Promise<Arms> {
  await brings();
  /* behind herself */ const deep = behind.cloneNode() as HTMLCanvasElement; under().hold.append(deep);
  const names = Object.keys(HANDS) as (keyof typeof HANDS)[], painted = await Promise.all(names.map((n) => picture(n))), grips: Record<string, Grip> = { ...HANDS }, hands: Record<string, HTMLImageElement | HTMLCanvasElement> = {}, colours: Record<string, readonly Colour[]> = {};
  const dots = new Map<string, readonly (readonly [number, number])[]>(), spans = new Map<string, { readonly left: number; readonly right: number; readonly number: number }>();
  const takes = (name: string, im: HTMLImageElement | HTMLCanvasElement, grip: Grip): void => { const it = shaped(im, grip); hands[name] = it.c; grips[name] = grip; colours[name] = it.tones; dots.set(name, it.dots); spans.clear(); };
  names.forEach((n, i) => takes(n, painted[i]!, HANDS[n]));
  const /* on a hull her whole hand is seen, thumb and all; what she holds goes between the thumb and the fingers (asked for so, 2026-12-23) */ thumbs: Readonly<Record<string, HTMLImageElement | undefined>> = Object.fromEntries(await Promise.all(Object.entries(THUMBS).map(async ([hand, thumb]) => [hand, await picture(thumb)] as const)));
  const back = behind.getContext('2d')!, fore = front.getContext('2d')!, hid = deep.getContext('2d')!, was = new Map<string, { aim: number; flip: 1 | -1; t: number; under: boolean; /** The other foot, and since when it is no longer there. */ left: { root: Spot; since: number } | null; root: Spot }>(), webs = new Map<string, Spot & { readonly turn: number }>(), figures = new Map<string, Spot>(), reach = new Map<string, NonNullable<ReturnType<NonNullable<Arms['ends']>>>>(), lines = new Map<string, readonly Spot[]>();
  let w = 0, h = 0, d = 1, drawn = '', held = false;
  // A hand with a part comes when it is first drawn; until then it is empty.
  const asked = new Set<string>(), wants = (part: string, name: string): void => { if (asked.has(name)) return; asked.add(name); gripIn(part).then(({ picture: im, held: g }) => { takes(name, im, withPart(g)); drawn = ''; }, (e: unknown) => console.warn('her part did not come', e)); };

  /** A dot of the picture of a hand, on the screen. */
  const onHand = (p: Pick<Pose, 'hand' | 'aim' | 's' | 'palm' | 'flip'>, x: number, y: number): Spot => { const H = grips[p.hand]!, c = Math.cos(p.aim) * p.s, z = Math.sin(p.aim) * p.s, a = x - H.palm[0], b = (y - H.palm[1]) * p.flip; return { x: p.palm.x + c * a - z * b, y: p.palm.y + z * a + c * b }; };
  /** The line of her that hides a foot. */
  const edge = (x: number, y: number, low: boolean): number => (low ? herBack.belly(x) : herBack.at(x)) ?? y;
  function lineTo(root: Spot, low: boolean, end: Spot, goes: Spot, unit: number, last: number | null = null): Pick<Pose, 'line' | 'bend' | 'from' | 'back'> {
    const way = low ? 1 : -1, y = edge(root.x, root.y, low), gap = away({ x: root.x, y }, end), dir = Math.sign(end.x - root.x) || 1, /* a hand that is before her has its arm before her, however it turns just then: for a moment it was a hand without an arm (asked for so, 2026-12-23) */ into = (end.y - edge(end.x, y, low)) * way < 0 && goes.y * way > -0.6 ? { x: 0.8 * (Math.sign(goes.x) || dir), y: -0.6 * way } : goes, returns = into.y * way;
    // Where it comes back before her its bend is over her line; else it is so far from the hand that both lengths are seen.
    const wants = last !== null ? /* its bend is always over her line */ Math.min(last * unit, Math.max(8 * unit, 0.45 * (end.y - edge(end.x, y, low)) * way)) : Math.max(LAST.least * unit, Math.min(LAST.most * unit, 0.36 * gap)), long = returns < -0.25 ? Math.max(wants, ((edge(end.x, root.y, low) + way * OVER * unit - end.y) * way) / -returns) : wants;
    const lean = (!low && herBack.post(root.x) ? STANDS : 0.32) * dir * Math.min(1, Math.abs(end.x - into.x * long - root.x) / (30 * unit)), { line, bend } = boom({ x: root.x - lean * HIDDEN * unit, y: y - way * HIDDEN * unit }, { x: lean, y: way * Math.sqrt(1 - lean * lean) }, end, into, long, unit);
    const outside = (q: Spot): boolean => (q.y - edge(q.x, root.y, low)) * way > 0, from = Math.max(0, line.findIndex(outside)), back = /* one that holds something up never comes back before her */ returns > 0 ? -1 : line.findIndex((q, i) => i > bend && !outside(q)); return { line, bend, from, back: back < 0 ? line.length : back };
  }
  /** One that hangs: straight down to its hand from behind the line of her belly. */
  function straight(root: Spot, end: Spot, sways: number, unit: number): Pick<Pose, 'line' | 'bend' | 'from' | 'back'> {
    const y = edge(end.x, root.y, true), foot = { x: end.x + (end.y - y) * Math.tan(sways), y: y - HIDDEN * unit }, { line, bend } = plumb(foot, end, unit); return { line, bend, from: Math.max(0, line.findIndex((q) => q.y > edge(q.x, root.y, true))), back: line.length };
  }
  /** How much the hand of one that hangs gives at the wrist, so that its part ends over the end of the page: `size`, half a palm; `down`, how far that is under her; `room`, how far under her the page ends. */
  const givesOf = (keeps: Held | undefined, size: number, down: number, room: number): number => keeps === undefined ? 0 : clamp((Math.PI / 2 - Math.abs(keeps.lean) - Math.asin(clamp((Math.min(DEEP * size, room) - down) / (keeps.long * keeps.s * size)))) / GIVEN) * GIVEN;
  /** How far a hand with this part reaches to each side as it hangs, and where its number stands, clear of it. */
  function spanOf(part: string, size: number, down: number, room: number): { readonly left: number; readonly right: number; readonly number: number } | null {
    const its = gripOf(part), name = its !== null && grips[its] !== undefined ? its : 'hand-rest', H = grips[name]!, all = dots.get(name); if (its !== null) wants(part, its); if (all === undefined) return null;
    const key = `${name} ${[size, down, room].map((v) => Math.round(v)).join(' ')}`, had = spans.get(key); if (had !== undefined) return had;
    const { keeps } = H, flip = keeps !== undefined && keeps.lean > 0 ? -1 : 1, p = { hand: name, aim: Math.PI / 2 - givesOf(keeps, size, down, room), s: (2 * size) / H.wide, palm: { x: 0, y: 0 }, flip } as const; let left = 0, right = 0, by = 0;
    for (const [x, y] of all) { const q = onHand(p, x, y); left = Math.min(left, q.x); right = Math.max(right, q.x); if (Math.abs(q.y - BESIDE.down * size) < 0.7 * size) by = Math.min(by, q.x); }
    const it = { left: -left, right, number: Math.max(BESIDE.off * size, -by + 0.78 * size) }; spans.set(key, it); return it;
  }
  function posed(r: Reach, now: number, calm: boolean): Pose {
    const { root, on } = r, low = r.out !== undefined && r.out.y > 0, its = gripOf(r.part); if (its !== null) wants(r.part!, its);
    const lifts = on?.hull === 'edge', upholds = on?.hull === 'up', hangs = on?.hull === 'box', holds = on !== null && on.is !== 'wound', palm0 = r.palm, free = on === null && r.pushes !== true && away(r.palm, root) < NEAR * r.size && r.lit < 0.95, { size } = r;
    // On a wound and with a container her hand is bare.
    const keeps = its !== null && (on === null || (holds && !hangs && !lifts && !upholds)) ? grips[its]?.keeps : undefined, /* folded along her back */ lying = free && !low && root.y - palm0.y < 1.5 * r.size, hand = keeps !== undefined ? its! : r.fist === true ? 'bare-fist' : lifts || upholds ? 'bare-grip' : hangs ? 'hand-hold' : /* it lets go as this turn ends, and is half open */ holds && r.loose === true ? 'bare-open' : holds ? /* round a spar her fingers close */ (r.round === true ? 'bare-fist' : 'bare-grip') : free ? (r.tired > 0.95 && !low ? 'hand-tired' : lying ? 'hand-lies' : 'hand-rest') : on === null && r.lit > 0.5 ? 'bare-open' : 'hand-lies', H = grips[hand]!, s = (2 * r.size) / H.wide;
    /* it hangs straight down from her and sways a little, arm and hand in one */ const plumbs = free && low, line = edge(r.palm.x, root.y, true), sways = plumbs && !calm ? SWAYS.far * Math.sin(2 * Math.PI * SWAYS.often * (1 + 0.5 * (r.close ?? 0)) * now + 0.021 * root.x) : 0, shy = r.tremble * (calm ? 0 : 1) * 2.2, palm = { x: r.palm.x - (r.palm.y - line) * Math.sin(sways) + shy * Math.sin(now * 41), y: line + (r.palm.y - line) * Math.cos(sways) + shy * Math.sin(now * 53 + 1) }, dx = palm.x - root.x, dy = palm.y - root.y, dir = plumbs ? 1 : dx < 0 ? -1 : 1, side = (down: number): number => (dir > 0 ? down : Math.PI - down);
    const slack = keeps !== undefined && r.loose === true, gives = plumbs ? givesOf(keeps, size, r.palm.y - line, FOOT * h - line) : 0;
    const plain = plumbs ? Math.PI / 2 + sways - (keeps === undefined ? 0.2 * ((r.close ?? 0) - 0.2) : gives) : lifts ? Math.PI / 2 : hangs ? side(0) : upholds ? -Math.PI / 2 + dir * UPHOLDS : free ? (keeps !== undefined ? side(KEEPS + (keeps.hangs ?? 0)) : hand === 'hand-tired' ? side(0.36) : lying ? side(LIES) : /* each hangs a little otherwise than the next */ Math.PI / 2 - dir * 0.35 * ((r.close ?? 0) - 0.2)) : on === null ? (low ? /* it is led up from under her: it turns up as it comes to her belly, and then its arm is before her from there on (asked for so, 2026-12-23) */ Math.PI / 2 - dir * (0.35 + (Math.PI - 0.7) * smooth((RISES[0] * size - (palm.y - edge(root.x, root.y, true))) / ((RISES[0] - RISES[1]) * size))) : dy > 0 ? Math.PI / 2 - dir * 0.35 : Math.atan2(dy, dx)) : holds ? Math.atan2(on.y - palm.y, on.x - palm.x) : Math.PI / 2 + dir * ASLANT;
    // A part lies level when it rests, and on a hull its working end goes where the hand points. Near to upright a hand is not turned over.
    const old = was.get(r.id), turned = keeps === undefined ? 0 : plumbs ? (keeps.lean > 0 ? -1 : 1) : Math.abs(Math.cos(plain)) < 0.25 && old !== undefined ? old.flip : Math.cos(plain) < 0 ? 1 : -1, want = keeps === undefined || plumbs ? plain : free ? side(KEEPS + (keeps.hangs ?? 0) + keeps.lean) : plain - turned * Math.atan2(keeps.tip[1] - keeps.heel[1], keeps.tip[0] - keeps.heel[0]), aslant = slack ? want + 0.34 * turned : want;
    const step = old === undefined || calm ? 1 : clamp((now - old.t) * 9), turn = old === undefined ? 0 : Math.atan2(Math.sin(aslant - old.aim), Math.cos(aslant - old.aim)), aim = old === undefined ? aslant : old.aim + turn * step, left = Math.cos(aim) < 0, flip: 1 | -1 = turned !== 0 && (!free || plumbs) ? (turned as 1 | -1) : /* its thumb is behind what it holds */ upholds ? 1 : lifts ? dir : hand === 'hand-rest' ? (dir > 0 === (low || !free) ? 1 : -1) : lying ? (dir > 0 ? -1 : 1) : left === (hangs || free) ? -1 : 1;
    const unit = (2 * r.size) / KNUCKLES, it = { hand, aim, s, palm, flip }, begins = onHand(it, H.wrist[0], H.wrist[1]), whole = onHand(it, H.whole[0], H.whole[1]), long = away(begins, whole) || 1, into = { x: (whole.x - begins.x) / long, y: (whole.y - begins.y) / long };
    const gone = old === undefined ? null : old.under !== low && !calm ? { root: old.root, since: now } : old.left !== null && now - old.left.since < TURNS ? old.left : null; was.set(r.id, { aim, flip, t: now, under: low, left: gone, root });
    return { ...it, root, under: low, free, ...(plumbs ? straight(root, whole, sways, unit) : lineTo(root, low, whole, into, unit, free ? (lying ? LAST.lies : LAST.free) : lifts || upholds ? LAST.lifts : null)), lit: r.lit, spent: r.tired > 0.95 && hand === 'hand-tired' ? 1 : 0.6 * r.tired, unit, seen: r.seen ?? 1 };
  }
  /** One that is on its way out of her, or back: the whole of it, with its arm, is so far behind her line. */
  function sunk(r: Reach, p: Pose): Pose {
    const how = r.comes ?? 1; if (how >= 1) return p;
    const line = edge(p.palm.x, r.root.y, p.under), way = p.under ? 1 : -1, far = Math.max(0, ...(dots.get(p.hand) ?? []).map(([x, y]) => (onHand(p, x, y).y - line) * way), ...p.line.map((q) => (q.y - line) * way)) + 12 * p.unit, by = -way * (1 - how) * far;
    return { ...p, palm: { x: p.palm.x, y: p.palm.y + by }, line: p.line.map((q) => ({ x: q.x, y: q.y + by })) };
  }
  /** And what of it is behind her is not seen, not in her open bays either. */
  function veiled(g: CanvasRenderingContext2D, r: Reach, p: Pose, draws: () => void): void {
    if ((r.comes ?? 1) >= 1) return draws();
    const far = p.under ? h : 0; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.beginPath(); g.moveTo(0, far); for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, edge(x, r.root.y, p.under)); g.lineTo(w + 12, far); g.closePath(); g.clip(); draws(); g.restore();
  }
  const armOf = (p: Pose): Drawn => { const its = colours[p.hand]!; return { line: p.line, bend: p.bend, from: p.from, unit: p.unit, post: !p.under && herBack.post(p.root.x), her: (x) => edge(x, p.line[p.from]!.y, p.under), tones: TONES, hand: p.flip > 0 ? its : its.toReversed(), light: bright(p.lit), spent: p.hand === 'hand-tired' ? 0.5 : p.spent }; };

  /** What her hand goes round: its fingers are before it and its thumb is behind. */
  const rounds = (on: Reach['on']): boolean => on?.hull === 'up' || on?.hull === 'edge';
  /** Where the part of a hand works on the hull it is at, when it is there. */
  const keeps = (p: Pose, on: Reach['on']): { readonly at: Spot; readonly how: Held['how'] } | null => { const k = grips[p.hand]!.keeps; if (k === undefined || on === null || on.hull !== 'over') return null; const far = away(p.palm, on), at = onHand(p, k.tip[0], k.tip[1]); return away(at, on) > 2.6 * on.r || far < 1 ? null : { at, how: k.how }; };
  /** What it does to the plates: they give under it, darker close by, and a few are bent up round it (asked for so, 2026-12-23). */
  function dent(g: CanvasRenderingContext2D, p: Pose, { at, how }: { readonly at: Spot; readonly how: Held['how'] }): void {
    const k = grips[p.hand]!.keeps!, half = (how === 'point' ? 34 : how === 'flat' ? 0.26 * k.long : 0) * p.s; if (half === 0) return;
    const inward = how === 'point' ? -(k.into - PIERCED) * p.s : 0, way = p.aim + k.lean * p.flip * (how === 'flat' ? 1 : 0), c = Math.cos(way), z = Math.sin(way), x = at.x + Math.cos(p.aim) * inward, y = at.y + Math.sin(p.aim) * inward;
    g.save(); g.setTransform(d * c, d * z, -d * z, d * c, d * x, d * y); g.scale(how === 'flat' ? 0.34 : 0.7, 1); const dark = g.createRadialGradient(0, 0, half * 0.2, 0, 0, half * 1.5); dark.addColorStop(0, 'rgba(8,4,10,.85)'); dark.addColorStop(0.55, 'rgba(8,4,10,.5)'); dark.addColorStop(1, 'rgba(8,4,10,0)'); g.fillStyle = dark; g.fillRect(-half * 1.5, -half * 1.5, half * 3, half * 3); g.restore();
  }
  const lay = (g: CanvasRenderingContext2D, p: Pose, what: HTMLImageElement | HTMLCanvasElement, how: Held['how'] | null = null): void => {
    const c = Math.cos(p.aim) * p.s * d, z = Math.sin(p.aim) * p.s * d, H = grips[p.hand]!; g.save(); g.globalAlpha = p.seen; g.setTransform(c, z, -z * p.flip, c * p.flip, d * p.palm.x, d * p.palm.y); if (p.lit > 0.02 || p.spent > 0.02) g.filter = `brightness(${(bright(p.lit) * (1 - 0.24 * p.spent)).toFixed(2)}) saturate(${(1 - 0.4 * p.spent).toFixed(2)})`;
    const k = how === null ? undefined : H.keeps, x = -H.palm[0], y = -H.palm[1]; if (k === undefined) { g.drawImage(what, x, y); return g.restore(); }
    // Before a hull: the point of a hook is behind it, and what pierces it is seen as far as it is outside.
    g.beginPath(); const W = what.width, T = what.height; if (how === 'round') { g.rect(x, y, W, T); g.rect(x + POINT[0], y, W - POINT[0], POINT[1]); } else g.rect(x, y, how === 'point' && PIERCES.has(p.hand) ? k.tip[0] - k.into + PIERCED : W, T); g.clip('evenodd'); g.drawImage(what, x, y); g.restore();
  };
  /** An arm: it stands behind her, and only what comes back down before her is on the sheet before her. One that comes from the other side of her now goes over from the one foot to the other. */
  function arm(r: Reach, p: Pose, now: number): void {
    const it = armOf(p), { left } = was.get(r.id)!, comes = left === null ? 1 : clamp((now - left.since) / TURNS), both = (q: Drawn, back_: number, seen: number): void => { const n = q.line.length - 1, top = back_ > n ? n : Math.round(q.bend); hid.globalAlpha = back.globalAlpha = seen * p.seen; jib(hid, d, q, 0, Math.min(n, top + 1)); if (top < n) jib(back, d, q, top, n); hid.globalAlpha = back.globalAlpha = 1; };
    if (left !== null) { const H = grips[p.hand]!, begins = onHand(p, H.wrist[0], H.wrist[1]), end = p.line.at(-1)!, long = away(begins, end) || 1, old = lineTo(left.root, !p.under, end, { x: (end.x - begins.x) / long, y: (end.y - begins.y) / long }, p.unit); both({ ...it, ...old }, old.back, 1 - comes); }
    both(it, p.back, comes);
  }
  /** The arm close behind its hand, that lies on what the hand has. */
  const wrist = (g: CanvasRenderingContext2D, p: Pose): void => { const it = armOf(p), n = p.line.length - 1, step = away(p.line[n - 1]!, p.line[n]!) || 1; g.globalAlpha = p.seen; jib(g, d, it, Math.max(p.from, n - Math.ceil((1.1 * KNUCKLES * p.unit) / step)), n); g.globalAlpha = 1; };
  function hand(g: CanvasRenderingContext2D, r: Reach, p: Pose): void { const at = keeps(p, r.on), thumb = p.hand === 'bare-grip' && !rounds(r.on) ? thumbs[p.hand] : undefined; if (thumb !== undefined) lay(g, p, thumb); if (at === null) lay(g, p, hands[p.hand]!); else { dent(g, p, at); lay(g, p, hands[p.hand]!, at.how); } }
  /** Where the number of a hand is written: beside its wrist, on the black, and never on the hand (asked for so, 2026-12-23). */
  function figure(r: Reach, p: Pose): Spot {
    const u = p.unit, H = grips[p.hand]!, at = onHand(p, H.whole[0], H.whole[1]), { root } = r, dir = p.free && p.under ? 1 : p.palm.x < root.x ? -1 : 1;
    // One that has nothing to do has it beside its knuckles, for the hand is what one takes hold of: under her always before it, over her back always behind it, clear of its own arm. Every other one has it beside its wrist, on the side that its arm does not come from (asked for so, 2026-12-23).
    if (p.free && p.under && r.part !== undefined) { const line = edge(r.palm.x, root.y, true), its = spanOf(r.part, r.size, r.palm.y - line, FOOT * h - line); if (its !== null) return { x: p.palm.x - its.number, y: p.palm.y + BESIDE.down * r.size }; }
    if (p.free) return p.hand === 'hand-lies' ? { x: p.palm.x, y: p.palm.y - 26 * u } : H.keeps !== undefined && !p.under ? { x: p.palm.x - dir * 22 * u, y: p.palm.y + 20 * u } : { x: p.palm.x + (p.under ? -1 : 1) * dir * 28 * u, y: p.palm.y + 7 * u };
    const top = p.line[Math.round(p.bend)]!, long = away(at, top) || 1, x = (at.y - top.y) / long, y = -(at.x - top.x) / long, side = (root.x - at.x) * x + (Math.min(root.y, at.y + 1) - at.y) * y > 0 ? -1 : 1; return { x: at.x + side * x * 21 * u, y: at.y + side * y * 21 * u };
  }

  /** An arm whose hand the page lays over the end of it. */
  const sleeve = (r: Reach, { begins, whole, half: ends, past, dim }: Cuff): void => {
    const long = away(begins, whole) || 1, unit = (2 * ends[1]) / THICK.wrist, low = r.out !== undefined && r.out.y > 0, into = { x: (whole.x - begins.x) / long, y: (whole.y - begins.y) / long }, { line, bend, from } = low && into.y > 0.8 && Math.abs(whole.x - r.root.x) < 60 * unit ? straight(r.root, whole, 0, unit) : lineTo(r.root, low, whole, into, unit), it: Drawn = { line, bend, from, unit, post: !low && herBack.post(r.root.x), her: (x) => edge(x, line[from]!.y, low), tones: TONES, hand: null, light: 1 - 0.4 * dim, spent: 0 }, n = line.length - 1, top = Math.round(bend);
    jib(hid, d, it, 0, Math.min(n, (past ? top : from) + 1)); jib(fore, d, it, past ? top : from, n); reach.set(r.id, { foot: line[0]!, elbow: line[top]!, hand: whole });
  };
  const clear = (g: CanvasRenderingContext2D): void => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.imageSmoothingQuality = 'high'; };
  const place = (q: Spot): string => `${Math.round(q.x * 2)} ${Math.round(q.y * 2)}`;
  return {
    draw(arms, now, calm) {
      if (w === 0) return; for (const id of was.keys()) if (!arms.some((r) => r.id === id)) was.delete(id);
      const given = arms.flatMap((r) => (r.cuff === undefined ? [] : [{ r, cuff: r.cuff }])), all = arms.filter((r) => r.cuff === undefined).map((r) => ({ r, p: sunk(r, posed(r, now, calm)) }));
      const key = [...given.map(({ r, cuff: q }) => [q.past, q.dim.toFixed(2), place(r.root), place(q.begins), place(q.whole), q.half[1].toFixed(1)].join()), ...all.map(({ r, p }) => [p.hand, r.on?.hull ?? r.on?.is, place(p.line[0]!), place(p.palm), p.s.toFixed(3), p.aim.toFixed(2), p.lit.toFixed(1), p.spent.toFixed(1), p.seen.toFixed(2), (r.comes ?? 1).toFixed(3), was.get(r.id)!.left === null ? '' : now].join())].join(';'); if (key === drawn) return; drawn = key;
      reach.clear(); figures.clear(); webs.clear(); lines.clear();
      for (const { r, p } of all) { reach.set(r.id, { foot: { x: r.root.x, y: r.root.y }, elbow: p.line[Math.round(p.bend)]!, hand: p.palm }); figures.set(r.id, figure(r, p)); lines.set(r.id, p.line); if (p.hand === 'hand-hold') webs.set(r.id, { ...onHand(p, WEB[0], WEB[1]), turn: Math.abs(p.aim) > Math.PI / 2 ? p.aim - Math.sign(p.aim) * Math.PI : p.aim }); }
      if (held || all.length + given.length > 0) { clear(back); clear(hid); clear(fore); } held = all.length + given.length > 0;
      // What has nothing to do lies behind all that is held; a hand lies on the arm of the next, so that each is seen whole.
      const armOn = (r: Reach, p: Pose): void => veiled(hid, r, p, () => veiled(back, r, p, () => arm(r, p, now))); for (const { r, p } of all) if (!p.free) armOn(r, p); const free = all.filter(({ p }) => p.free); for (const { r, p } of free) armOn(r, p); for (const { r, p } of free.toSorted((a, b) => b.p.palm.x - a.p.palm.x)) veiled(back, r, p, () => hand(back, r, p));
      for (const { r, p } of all) veiled(back, r, p, () => { if (keeps(p, r.on)?.how === 'round') lay(back, p, hands[p.hand]!); const behindIt = p.free || (p.hand === 'bare-grip' && !rounds(r.on)) ? undefined : thumbs[p.hand]; if (behindIt !== undefined) lay(back, p, behindIt); });
      for (const { r, cuff } of given) sleeve(r, cuff); for (const { r, p } of all) if (!p.free) { const g = r.on?.hull === 'under' ? back : fore; veiled(g, r, p, () => { if (g === fore) wrist(g, p); hand(g, r, p); }); }
    },
    heel: (id) => figures.get(id) ?? null,
    web: (id) => webs.get(id) ?? null,
    ends: (id) => reach.get(id) ?? null,
    spans: (part, size, down, line) => spanOf(part, size, down, FOOT * h - line),
    along(id, far) { const line = lines.get(id); if (line === undefined) return null; let i = line.length - 1, on = 0; while (i > 0 && on < far) { on += away(line[i]!, line[i - 1]!); i--; } return line[i] ?? null; },
    size(W, H, dpr) { w = W; h = H; d = Math.min(2, Math.max(1, dpr)); drawn = ''; for (const c of [behind, front, deep]) { c.width = Math.round(w * d); c.height = Math.round(h * d); } },
    dispose() { was.clear(); deep.remove(); },
  };
}
