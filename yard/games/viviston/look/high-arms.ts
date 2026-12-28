// Her arms wherever she has her own body: slender ones, all of one make (`jib.ts`), each with a painted hand of one size at its end. An arm comes up from behind the line of her back, or down from behind that of her belly, so its foot is never seen: its lowest part lies on a sheet behind her (asked for so, 2026-12-23).
import { type Painting, whenSharp } from './softly.ts';
import type { Arms, Cuff, Reach, Spot } from '../client/fight/arms-types.ts';
import { inSlices } from '../ship/slices.ts';
import { under } from '../client/her-layer.tsx';
import { washed } from '../client/ink/marks.ts';
import { inked, newBody, styleA } from './dress.ts';
import { backOf, clamp, picture } from './art.ts';
import { TONES } from './flank.ts';
import { gripIn, gripOf, grownOf, type Held, type Hung, type Own, ownIn, ownOf, sharper } from './grips.ts';
import { type Colour, inSkin } from './hide.ts';
import { fileOf, HANDS, handNames, THUMBS } from './plain-hands.ts';
import { boom, coloursAt, DARK, type Drawn, jib, KNUCKLES, plumb, slender, THICK } from './jib.ts';

/** Where the upper edge of a thing lies in `hand-hold`. */
const WEB = newBody ? [214, 270] as const : [427, 236] as const;
export type Grip = { readonly wrist: readonly [number, number, number]; readonly whole: readonly [number, number, number]; readonly palm: readonly [number, number]; readonly wide: number; readonly hand: number; /** It is drawn in ink, and stays as it is. */ readonly ink?: true; /** Its part, and what that does to a hull. */ readonly keeps?: Held; /** It is a part itself, one of those she grows. */ readonly own?: true; readonly hung?: Hung; /** The place of that which is at the edge of a ship it holds. */ readonly over?: readonly [number, number]; };

/** How far a hand hangs from the level that has a part and nothing to do, how far from straight down one that is on her wound, how much one that holds something up leans to the side its arm comes from, and how one lies on her back. In radians. */
const KEEPS = 0.72, ASLANT = 0.3, UPHOLDS = 0.1, LIES = 0.26, /** How far down a hand hangs from its wrist that would be let go of here. */ FAILS = 0.85;
/** On a page 1440 wide: how deep behind her line an arm begins, for close behind it are her bays, and they may stand open; how high over it its bend is where it comes back down before her; how long its last length is where its hand has nothing to do over her back, where that lies, lifts or holds up, and at least and at most where it reaches. */
const HIDDEN = /* between her doors one sees farther up */ newBody ? 38 : 8, OVER = 46, LAST = { free: 42, lies: 46, lifts: 34, short: 14, least: 28, most: 120 } as const;
/** So much one leans where it leaves a post between two leaves that stand open. */
const STANDS = 0.08;
/** How far from its foot a hand is at most that has nothing to do, in halves of a palm. */
const NEAR = 7;
/** One that hangs under her sways so far to each side, in radians, and so often in a second, each a little otherwise. Its part hangs at its end, and the hand gives at the wrist only as much as that must so that it is no farther under her than this, in halves of a palm, and never off the page; and at most so far, in radians (asked for so, 2026-12-23). */
const SWAYS = { far: 0.026, often: 0.11 } as const, DEEP = 9.6, GIVEN = 0.8, /** and the page ends here for it, in heights of that */ FOOT = 0.98;
/** Where the number of one that hangs stands, from the middle of its palm, in halves of that: to its left, or as much farther as its part reaches there, and a little lower. */
const BESIDE = { off: 1.75, down: 0.44 } as const;
/** What goes into a hull and is not seen from there on, and how many dots of it are before that. */
const PIERCES = new Set(['long-lance', 'wreck-lance', 'second-lance', 'breakers-saw']), PIERCED = 16;
/** The point of the hook, that goes behind a hull: right of and above this place of its picture. */
const POINT = [322, 64] as const;

/** On which side of its picture an empty hand has its thumb: 1 above. The one that goes on from another keeps its thumb where it was, and one that has to turn over turns over, in so many seconds: it was another hand from one picture to the next (asked for so, 2026-12-23). */
const THUMB_AT: Readonly<Record<string, 1 | -1 | undefined>> = { 'bare-open': 1, 'hand-burnt': 1, 'hand-rest': 1, 'hand-lies': 1, 'bare-grip': -1, 'bare-fist': -1 }, TURNS_OVER = 0.12;

type Pose = { readonly hand: string; readonly root: Spot; readonly under: boolean; readonly free: boolean; /** 1 or -1, its picture turned over; between them while it turns over. */ readonly flip: number; readonly aim: number; readonly s: number; readonly palm: Spot; readonly line: readonly Spot[]; readonly bend: number; /** The first of its places that is outside of her, and the first that is before her again. */ readonly from: number; readonly back: number; readonly lit: number; readonly spent: number; readonly unit: number; readonly seen: number; /** On its way: how far it has turned, 0 as it hangs to 1 with its fingers up. */ readonly led: number | null; /** It has no strength left, and hangs over her back. */ readonly limp: boolean };
type Was = { /** The place of its picture that it lies by, from the middle of its palm. */ readonly lay: readonly [number, number]; readonly anew: number | undefined; readonly hand: string; readonly rolls: number; readonly aim: number; readonly flip: 1 | -1; readonly t: number; readonly under: boolean; readonly at: Spot; /** To which side it turns as it goes past her. */ readonly turns: 1 | -1; };
const smooth = (t: number): number => { const k = clamp(t); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** From a place to the line between two others. */
const between = (q: Spot, a: Spot, b: Spot): number => { const x = b.x - a.x, y = b.y - a.y, t = clamp(((q.x - a.x) * x + (q.y - a.y) * y) / (x * x + y * y || 1)); return Math.hypot(q.x - a.x - t * x, q.y - a.y - t * y); };
/** Where a picture is not empty, every few dots of it, and how far a place in it is from the next of them at most. */
const DOTS = 4;
function dotsOf(c: HTMLCanvasElement): readonly (readonly [number, number])[] { const { data } = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height), all: [number, number][] = []; for (let y = 2; y < c.height; y += 5) for (let x = 2; x < c.width; x += 5) if (data[(y * c.width + x) * 4 + 3]! > 110) all.push([x, y]); return all; }
/** So much brighter is one that is pointed at or picked up. */
const bright = (lit: number): number => 1 + 0.16 * Math.min(1, 2 * lit);
const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);
export { TONES };

/** All that an arm of hers is painted with, asked for at once. */
export const brings = (): Promise<unknown> => Promise.all(handNames().map(picture));
/** The hands with their forearms made slender: each is made once, and not on every page. */
type Shaped = { readonly c: Painting; readonly tones: readonly Colour[]; readonly dots: readonly (readonly [number, number])[] };
const made = new Map<Painting, Shaped>();
/** Half as wide as an arm ends, in dots of a hand that is so wide over its knuckles. */
const half = (wide: number): number => (0.5 * THICK.wrist * wide) / KNUCKLES;
const asIs = (im: Painting): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d', { willReadFrequently: true })!.drawImage(im, 0, 0); return c; };
const shaped = (im: Painting, grip: Grip): Shaped => { let it = made.get(im); if (it === undefined) { const c = grip.ink === true || grip.keeps?.ink === true ? asIs(im) : slender(inSkin(im, TONES.pale, grip.own), grip.wrist, grip.whole, half(grip.wide), grip.hand, grip.keeps?.set); made.set(im, (it = { c, tones: coloursAt(c, grip.whole, half(grip.wide)), dots: dotsOf(c) })); whenSharp(im, () => made.delete(im)); } return it; };
/** Her empty hands made slender ahead, one after the other: all at once they held up the first page that needs them. */
export async function shapes(): Promise<void> {
  const all = await Promise.all((Object.keys(HANDS) as (keyof typeof HANDS)[]).map(async (n) => [await picture(fileOf(n)), HANDS[n]] as const));
  await inSlices((function* () { for (const [im, grip] of all) { shaped(im, grip); yield; } })());
}
const withPart = (g: Held): Grip => ({ wrist: g.wrist, whole: g.whole, palm: g.heel, wide: 2 / g.s, hand: Math.max(g.whole[0] + 30, g.heel[0]), keeps: g });
/** How far over its wrist the place is by which a hand she grew hangs, the same for all, so that every row of them begins on one line; and so far it reaches at most down from its wrist, and across, before it is drawn smaller: Sweeping Lash and Handover lay on their neighbours (asked for so, 2026-12-24). In breadths of a hand over its knuckles. */
const FROM_WRIST = 1.1, /** and that by which one lies on a ship */ OF_PALM = 0.75, /** and on her back: nearer the wrist, or its forearm stuck out over its own elbow */ OF_BACK = 0.3, LONGEST = 3.4, BROADEST = 3.2, SMALLEST = 0.5;
/** Those that hold a ship change places among themselves, so that the highest number is drawn last and lies in front; every other one stays where it is in the row (asked for so, 2026-12-24). */
export function byNumber<T extends { readonly r: Pick<Reach, 'weighs'> }>(all: readonly T[]): readonly T[] { const held = all.filter((q) => q.r.weighs !== undefined).sort((a, b) => a.r.weighs! - b.r.weighs!); let i = 0; return all.map((q) => (q.r.weighs === undefined ? q : held[i++]!)); }
/** A hand that is a part itself (`grips.ts`), as large as the others or a little smaller. */
function itself(c: Painting, g: Own): Grip { let it = grown.get(c); if (it === undefined) grown.set(c, (it = measured(c, g))); return it; }
/** Each is measured once, and not in every fight and on every page looked at. */
const grown = new WeakMap<Painting, Grip>();
function measured(im: Painting, g: Own): Grip {
  /* in ink each is painted as large as all the others, and hangs by the same place as a plain one */ if (g.ink === true) return { ...HANDS['hand-rest'], own: true, ink: true };
  const c = im as HTMLCanvasElement;
  const dots = dotsOf(c).filter(([x]) => x > g.whole[0]), ys = dots.map(([, y]) => y), far = Math.max(...dots.map(([x]) => x)) - g.whole[0], across = Math.max(...ys) - Math.min(...ys), less = Math.max(SMALLEST, Math.min(1, (LONGEST * g.knuckles) / far, (BROADEST * g.knuckles) / across)), wide = g.knuckles / less;
  return { wrist: g.wrist, whole: g.whole, palm: [g.whole[0] + FROM_WRIST * wide, g.whole[1]], wide, hand: Math.max(g.whole[0] + 30, g.heel[0]), own: true, ...(g.hung === undefined ? {} : { hung: g.hung }), over: g.over ?? [g.whole[0] + OF_PALM * wide, g.whole[1]] };
}
/** In halves of a palm: so far beyond its middle a hand of a chain has its fingers (`HALF` in client/fight/chain-lay.ts). */
const HOLDS_AT = 1.7;
/** The hand an arm of hers ends in, with this part, or the one she has grown, shown for what it is, or, where neither is painted, empty: for a page that draws her arms itself (`limbs.ts`). */
export type Ends = Shaped & { readonly grip: Grip };
export async function handWith(part: string | null, bare: 'hand-rest' | 'bare-open'): Promise<Ends> {
  if (part === null || (gripOf(part) === null && grownOf(part) === null)) return { ...shaped(await picture(fileOf(bare)), HANDS[bare]), grip: HANDS[bare] };
  const { picture: im, held } = await gripIn(part), grip = withPart(held); return { ...shaped(im, grip), grip };
}
/** The open hand after a blast (asked for so, 2026-12-24): painted over it, so nothing of it moves as the one goes over into the other, with 60 dots more over it for the thumb. It comes when it is first wanted. */
const BURNT = { wrist: [41, 313, 56], whole: [89, 317.5, 53.5], palm: [270, 320], wide: 187, hand: 150 } as const;
export async function armsOn(behind: HTMLCanvasElement, front: HTMLCanvasElement): Promise<Arms> {
  /** Of her that they grow from. */ const herBack = backOf(behind);
  await brings();
  /* behind herself */ const deep = behind.cloneNode() as HTMLCanvasElement; under().hold.append(deep);
  const names = Object.keys(HANDS) as (keyof typeof HANDS)[], painted = await Promise.all(names.map((n) => picture(fileOf(n)))), grips: Record<string, Grip> = { ...HANDS }, hands: Record<string, Painting> = {}, colours: Record<string, readonly Colour[]> = {};
  const dots = new Map<string, readonly (readonly [number, number])[]>(), spans = new Map<string, { readonly left: number; readonly right: number; readonly number: number }>();
  /** Where the picture of a hand has its working end: how far out, and how far aside. */ const ends = new Map<string, readonly [number, number]>(); /** And how deep in it what it holds is hidden. */ const covers = new Map<string, number>();
  const takes = (name: string, im: Painting, grip: Grip): void => { const it = shaped(im, grip); hands[name] = it.c; grips[name] = grip; colours[name] = it.tones; dots.set(name, it.dots); spans.clear(); ends.delete(name); covers.delete(name); };
  names.forEach((n, i) => { const im = painted[i]!; takes(n, im, HANDS[n]); whenSharp(im, () => { takes(n, im, HANDS[n]); drawn = ''; }); });
  const /* on a hull her whole hand is seen, thumb and all; what she holds goes between the thumb and the fingers (asked for so, 2026-12-23) */ thumbs: Readonly<Record<string, Painting | undefined>> = Object.fromEntries(await Promise.all(Object.entries(THUMBS).map(async ([hand, thumb]) => [hand, await picture(newBody ? `grip-${thumb}` : thumb)] as const)));
  const back = behind.getContext('2d')!, fore = front.getContext('2d')!, hid = deep.getContext('2d')!, was = new Map<string, Was>(), webs = new Map<string, Spot & { readonly turn: number }>(), figures = new Map<string, Spot>(), signs = new Map<string, Spot>(), reach = new Map<string, NonNullable<ReturnType<NonNullable<Arms['ends']>>>>(), lines = new Map<string, readonly Spot[]>(), poses = new Map<string, Pose>();
  let w = 0, h = 0, d = 1, drawn = '', held = false;
  // A hand with a part comes when it is first drawn; until then it is empty.
  const asked = new Set<string>(), wants = (part: string, name: string): void => { if (asked.has(name)) return; asked.add(name); (name === ownOf(part) ? ownIn(part).then(({ picture: im, held: g }) => ({ im, grip: itself(im, g) })) : gripIn(part).then(({ picture: im, held: g }) => ({ im, grip: withPart(g) }))).then(({ im, grip }) => { takes(name, im, grip); drawn = ''; void sharper(part)?.then(() => { asked.delete(name); drawn = ''; }); }, (e: unknown) => console.warn('her part did not come', e)); };

  const burnt = (): boolean => { if (!asked.has('hand-burnt')) { asked.add('hand-burnt'); picture('hand-burnt').then((im) => { takes('hand-burnt', im, BURNT); drawn = ''; }, (e: unknown) => console.warn('her burned hand did not come', e)); } return grips['hand-burnt'] !== undefined; };

  /** A dot of the picture of a hand, on the screen. */
  const onHand = (p: Pick<Pose, 'hand' | 'aim' | 's' | 'palm' | 'flip'>, x: number, y: number): Spot => { const H = grips[p.hand]!, c = Math.cos(p.aim) * p.s, z = Math.sin(p.aim) * p.s, a = x - H.palm[0], b = (y - H.palm[1]) * p.flip; return { x: p.palm.x + c * a - z * b, y: p.palm.y + z * a + c * b }; };
  /** The line of her that hides a foot. */
  const hers = (x: number, low: boolean): number | null => (low ? herBack.belly(x) : herBack.at(x)), edge = (x: number, y: number, low: boolean): number => hers(x, low) ?? y, /** Whether an arm can leave her there. */ stands = (x: number, low: boolean): boolean => hers(x, low) !== null && (low || x >= herBack.from());
  function lineTo(root: Spot, low: boolean, end: Spot, goes: Spot, unit: number, last: number | null = null): Pick<Pose, 'line' | 'bend' | 'from' | 'back'> {
    const way = low ? 1 : -1, y = edge(root.x, root.y, low), gap = away({ x: root.x, y }, end), dir = Math.sign(end.x - root.x) || 1, /* a hand that is before her has its arm before her, however it turns just then: for a moment it was a hand without an arm (asked for so, 2026-12-23) */ deep = (edge(end.x, y, low) - end.y) * way, /* the farther it is before her, the straighter it stands: its elbow would swing out far to the side of its hand (asked for so, 2026-12-24) */ most = Math.min(0.8, (56 * unit) / (Math.max(0, deep) + OVER * unit)), side = clamp((goes.y * way > -0.6 ? 0.8 * (Math.sign(goes.x) || dir) : goes.x) / most / 2 + 0.5) * 2 * most - most, into = deep > 0 ? { x: side, y: -way * Math.sqrt(1 - side * side) } : goes, returns = into.y * way;
    // Where it comes back before her its bend is over her line; else it is so far from the hand that both lengths are seen.
    const wants = last !== null ? /* its bend is always over her line */ Math.min(last * unit, Math.max(8 * unit, 0.45 * (end.y - edge(end.x, y, low)) * way)) : Math.max(LAST.least * unit, Math.min(LAST.most * unit, 0.36 * gap)), long = returns < -0.25 ? Math.max(wants, ((edge(end.x, root.y, low) + way * OVER * unit - end.y) * way) / -returns) : wants;
    // A hand close over her line that points away from her stands on one straight length right behind it: there is no room for an elbow (asked for so, 2026-12-23).
    const high = (end.y - edge(end.x, y, low)) * way, post = !low && herBack.post(root.x), behind = high / returns, straight = /* a post stays where it is, and beside her and over her engines there is nothing it could stand on (2026-12-24) */ !post && returns > 0.3 && high > 0 && stands(end.x - into.x * behind, low) ? behind : Infinity, close = 1 - smooth((straight - 44 * unit) / (60 * unit)), at = close > 0 ? mix(root.x, end.x - into.x * straight, close) : root.x, foot = at === root.x ? y : edge(at, root.y, low), /* a crane's joint stands well over her back, so that its boom never lies along it */ steep = newBody && !low && into.y < -0.05 ? Math.max(24 * unit, (foot - end.y - Math.max(34 * unit, 0.5 * Math.abs(end.x - into.x * long - at))) / -into.y) : Infinity, upto = Math.min(long, 0.62 * straight, steep);
    const slants = (post ? STANDS : 0.32) * dir * Math.min(1, Math.abs(end.x - into.x * upto - at) / (30 * unit)), lean = mix(slants, clamp((into.x + 0.7) / 1.4) * 1.4 - 0.7, close), it = boom({ x: at - lean * HIDDEN * unit, y: foot - way * HIDDEN * unit }, { x: lean, y: way * Math.sqrt(1 - lean * lean) }, end, into, upto, unit), { line } = it, n = line.length - 1, bend = mix(it.bend, Math.min(0.9 * n, Math.max(it.bend, ((DARK + HIDDEN) * unit) / (away(line[0]!, line[1]!) || 1))), close);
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
    const its = gripOf(part) ?? ownOf(part), name = its !== null && grips[its] !== undefined ? its : 'hand-rest', H = grips[name]!, all = dots.get(name); if (its !== null) wants(part, its); if (all === undefined) return null;
    const key = `${name} ${[size, down, room].map((v) => Math.round(v)).join(' ')}`, had = spans.get(key); if (had !== undefined) return had;
    const { keeps } = H, flip = H.own === true || (keeps !== undefined && keeps.lean > 0) ? -1 : 1, p = { hand: name, aim: Math.PI / 2 - givesOf(keeps, size, down, room), s: (2 * size) / H.wide, palm: { x: 0, y: 0 }, flip } as const; let left = 0, right = 0, by = 0;
    for (const [x, y] of all) { const q = onHand(p, x, y); left = Math.min(left, q.x); right = Math.max(right, q.x); if (Math.abs(q.y - BESIDE.down * size) < 0.7 * size) by = Math.min(by, q.x); }
    const it = { left: -left, right, number: Math.max(BESIDE.off * size, -by + 0.78 * size) }; spans.set(key, it); return it;
  }
  const endOf = (hand: string): readonly [number, number] => { let it = ends.get(hand); if (it === undefined) { const all = dots.get(hand) ?? [], far = Math.max(1, ...all.map(([x]) => x)), ys = all.filter(([x]) => x > far - 60).map(([, y]) => y); it = [far, ys.length === 0 ? grips[hand]!.palm[1] : (Math.min(...ys) + Math.max(...ys)) / 2]; ends.set(hand, it); } return it; };
  /** From its working end so deep in a hand what it holds is wholly hidden behind it: between two fists or in a ring one saw the forearm end. In dots of its picture. */
  const coverOf = (hand: string): number => {
    const had = covers.get(hand); if (had !== undefined) return had; const [far, aside] = endOf(hand), on = (dots.get(hand) ?? []).filter(([, y]) => Math.abs(y - aside) < 26).map(([x]) => x); let run = 0, x = far;
    for (; x > far - 330 && run < 8; x -= 10) run = on.some((q) => Math.abs(q - x) < 6) ? run + 1 : 0; const it = far - x; covers.set(hand, it); return it;
  };
  /** The forearm of a hand that the next one of its chain has hold of: from under those fingers to its own wrist, and no joint is in it. */
  function forearm(held: NonNullable<Reach['held']>, whole: Spot, into: Spot, unit: number): Pick<Pose, 'line' | 'bend' | 'from' | 'back'> {
    const name = gripOf(held.by) ?? ownOf(held.by), hand = name !== null && grips[name] !== undefined ? name : 'bare-grip', deep = (coverOf(hand) * 2 * held.size) / grips[hand]!.wide, till = { x: held.at.x + Math.cos(held.way) * deep, y: held.at.y + Math.sin(held.way) * deep }, long = away(held.at, whole), c = { x: whole.x - into.x * 0.45 * long, y: whole.y - into.y * 0.45 * long }, n = 14, line: Spot[] = [{ x: till.x - 60 * unit, y: till.y }, { x: till.x - 40 * unit, y: till.y }, till];
    for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; line.push({ x: u * u * held.at.x + 2 * u * t * c.x + t * t * whole.x, y: u * u * held.at.y + 2 * u * t * c.y + t * t * whole.y }); } return { line, bend: 1, from: 2, back: line.length };
  }
  /** A hand of a chain: its fingers are round the wrist of the one before it, whatever it is and whatever it has (asked for so, 2026-12-27). */
  function linked(r: Reach & { readonly link: NonNullable<Reach['link']> }, now: number, calm: boolean): Pose {
    const its = gripOf(r.part), name = its ?? ownOf(r.part); if (name !== null) wants(r.part!, name);
    const hand = name !== null && grips[name] !== undefined ? name : 'bare-grip', H = grips[hand]!, s = (2 * r.size) / H.wide, unit = (2 * r.size) / KNUCKLES, had = was.get(r.id), old = had?.anew === r.anew ? had : undefined, shy = r.tremble * (calm ? 0 : 1) * 2.2, at = { x: r.palm.x + shy * Math.sin(now * 41), y: r.palm.y + shy * Math.sin(now * 53 + 1) };
    const [far, aside] = endOf(hand), way = Math.atan2(r.link.to.y - at.y, r.link.to.x - at.x), flip: 1 | -1 = old !== undefined && old.hand === hand && Math.abs(Math.sin(way) - Math.cos(way)) < 0.5 ? old.flip : Math.sin(way) > Math.cos(way) ? -1 : 1, want = way - flip * Math.atan2(aside - H.wrist[1], far - H.wrist[0]);
    const step = old === undefined || calm ? 1 : clamp((now - old.t) * 14), aim = /* one that is turned over is there at once: a bent one swept right round */ old === undefined || old.hand !== hand || old.flip !== flip ? want : old.aim + Math.atan2(Math.sin(want - old.aim), Math.cos(want - old.aim)) * step, reach_ = Math.min(HOLDS_AT * r.size, away(at, r.link.to) + 0.4 * r.size), tip = { x: at.x + Math.cos(way) * reach_, y: at.y + Math.sin(way) * reach_ }, off = onHand({ hand, aim, s, flip, palm: { x: 0, y: 0 } }, far, aside), palm = { x: tip.x - off.x, y: tip.y - off.y };
    const it = { hand, aim, s, palm, flip }, begins = onHand(it, H.wrist[0], H.wrist[1]), whole = onHand(it, H.whole[0], H.whole[1]), long = away(begins, whole) || 1, into = { x: (whole.x - begins.x) / long, y: (whole.y - begins.y) / long }, low = r.out !== undefined && r.out.y > 0;
    was.set(r.id, { anew: r.anew, hand, lay: [0, 0], rolls: flip, aim, flip, t: now, under: low, at, turns: 1 });
    return { ...it, root: r.root, under: low, free: false, ...(r.held !== undefined ? forearm(r.held, whole, into, unit) : lineTo(r.root, low, whole, into, unit)), lit: r.lit, spent: r.shutIn === true ? 1 : 0.6 * r.tired, limp: r.shutIn === true, unit, seen: r.seen ?? 1, led: null };
  }
  function posed(r: Reach, now: number, calm: boolean): Pose {
    if (r.link !== undefined) return linked({ ...r, link: r.link }, now, calm);
    const { root, on } = r, low = r.out !== undefined && r.out.y > 0, its = gripOf(r.part), grew = ownOf(r.part); if ((its ?? grew) !== null) wants(r.part!, (its ?? grew)!);
    const lifts = on?.hull === 'edge', upholds = on?.hull === 'up', hangs = on?.hull === 'box', holds = on !== null && on.is !== 'wound', palm0 = r.palm, free = on === null && r.pushes !== true && away(r.palm, root) < NEAR * r.size && r.lit < 0.95 && (low || r.passes === undefined) && /* one that comes home past her hangs there only when it is under her: on her edge it was a hand without an arm (2026-12-24) */ (r.passes ?? 0) < 0.25, { size } = r, led = r.passes != null && !free && r.pushes !== true;
    // On a wound and with a container her hand is bare.
    const keeps = its !== null && (on === null || (holds && !hangs && !lifts && !upholds)) ? grips[its]?.keeps : undefined, /* folded along her back */ lying = free && !low && root.y - palm0.y < 1.5 * r.size, /* one that is a part itself is seen as that where one looks for it: where it hangs free or lies tired on her back, on its way, and over a ship */ lies = holds && !lifts && !upholds && !hangs && r.round !== true, /* and one that lifts a container to throw it: a Sling was an ordinary hand on the way there (a player, 2026-12-27) */ boxed = (hangs || upholds || lifts) && newBody, own = grew !== null && grips[grew] !== undefined && (free || boxed || ((led || lies) && r.fist !== true)) ? grew : null, /* it has no strength left and hangs over her back, or hangs under her and can do nothing now: that one was as pink as those that can (asked for so, 2026-12-24) */ limp = free && (r.limp > 0.5 || (!low && r.tired > 0.95)), /* and one that is led where it would be let go of, and be done for the turn, hangs from its wrist as grey as that (reported 2026-12-24: nothing said so before) */ fails = on === null && !free && r.limp > 0.5, hand = keeps !== undefined || (boxed && its !== null && grips[its] !== undefined) ? its! : own !== null ? own : r.fist === true ? 'bare-fist' : (lifts || upholds) && !newBody ? 'bare-grip' : lifts || upholds || hangs ? 'hand-hold' : /* it lets go as this turn ends, and is half open */ holds && r.loose === true ? 'bare-open' : holds ? /* round a spar her fingers close */ (r.round === true ? 'bare-fist' : 'bare-grip') : free ? (limp && !low ? 'hand-tired' : lying ? 'hand-lies' : 'hand-rest')  : led || fails ? 'hand-rest' : r.burnt === true && burnt() ? 'hand-burnt' : on === null && r.lit > 0.5 ? 'bare-open' : 'hand-lies', H = grips[hand]!, s = (2 * r.size) / H.wide;
    /* it hangs straight down from her and sways a little, arm and hand in one */ const plumbs = free && low, line = edge(r.palm.x, root.y, true), sways = plumbs && !calm ? SWAYS.far * Math.sin(2 * Math.PI * SWAYS.often * (1 + 0.5 * (r.close ?? 0)) * now + 0.021 * root.x) : 0, shy = r.tremble * (calm ? 0 : 1) * 2.2, palm = { x: r.palm.x - (r.palm.y - line) * Math.sin(sways) + shy * Math.sin(now * 41), y: line + (r.palm.y - line) * Math.cos(sways) + shy * Math.sin(now * 53 + 1) }, dx = palm.x - root.x, dy = palm.y - root.y, dir = plumbs ? 1 : dx < 0 ? -1 : 1, side = (down: number): number => (dir > 0 ? down : Math.PI - down);
    const slack = keeps !== undefined && r.loose === true, gives = plumbs ? givesOf(keeps, size, r.palm.y - line, FOOT * h - line) : 0;
    /* as it goes past her it turns, from its fingers down to its fingers up, and with its part */ const had = was.get(r.id), old = had?.anew === r.anew ? had : undefined, foot = edge(palm.x, root.y, true), goes = led ? r.passes! : 0, turns: 1 | -1 = old !== undefined && goes > 0.02 && goes < 1 ? old.turns : palm.x < (old?.at.x ?? palm.x) ? -1 : 1, gave = led ? givesOf(keeps, size, 0, FOOT * h - foot) : 0;
    const plain = plumbs ? Math.PI / 2 + sways - (keeps === undefined ? 0.2 * ((r.close ?? 0) - 0.2) : gives) : lifts ? Math.PI / 2 : hangs ? (newBody ? /* like the hook of a crane */ Math.PI / 2 : side(0)) : upholds ? -Math.PI / 2 + dir * UPHOLDS : free ? (keeps !== undefined ? side(KEEPS + (keeps.hangs ?? 0)) : limp ? side(0.36) : lying ? side(LIES) : /* each hangs a little otherwise than the next */ Math.PI / 2 - dir * 0.35 * ((r.close ?? 0) - 0.2)) : on === null ? (fails && root.y > r.palm.y ? side(FAILS) : led ? Math.PI / 2 - (1 - goes) * gave - goes * (turns * Math.PI - Math.max(-0.6, Math.min(0.6, dx / Math.max(3.6 * size, -dy)))) : dy > 0 ? Math.PI / 2 - dir * 0.35 : Math.atan2(dy, dx)) : holds ? Math.atan2(on.y - palm.y, on.x - palm.x) : Math.PI / 2 + dir * ASLANT;
    // A part lies level when it rests, and on a hull its working end goes where the hand points. Near to upright a hand is not turned over.
    const turned = keeps === undefined ? 0 : led && old !== undefined ? old.flip : plumbs ? (keeps.lean > 0 ? -1 : 1) : Math.abs(Math.cos(plain)) < 0.25 && old !== undefined ? old.flip : Math.cos(plain) < 0 ? 1 : -1, want = keeps === undefined || plumbs ? plain  : free ? side(KEEPS + (keeps.hangs ?? 0) + keeps.lean) : plain - (led ? goes : 1) * turned * Math.atan2(keeps.tip[1] - keeps.heel[1], keeps.tip[0] - keeps.heel[0]), aslant = slack ? want + 0.34 * turned : want;
    const before = THUMB_AT[old?.hand ?? ''], here = THUMB_AT[hand], /* 1 where its thumb was on the same side of the picture before */ same = before === undefined || here === undefined ? 1 : before * here, goesOn = old !== undefined && (old.hand === hand || (before !== undefined && here !== undefined));
    const /* right over what it takes, whichever way it points there is chance: it turned round as it came down on a ship (asked for so, 2026-12-23) */ sure = holds && !hangs && !lifts && !upholds ? Math.max(0.06, clamp(away(palm, on) / (1.1 * size)) ** 2) : 1, step = old === undefined || calm ? 1 : clamp((now - old.t) * (led ? 20 : 9) * sure), turn = old === undefined ? 0 : Math.atan2(Math.sin(aslant - old.aim), Math.cos(aslant - old.aim)), aim = old === undefined ? aslant : old.aim + turn * step, left = Math.cos(aim) < 0, flip: 1 | -1 = turned !== 0 && (!free || plumbs) ? (turned as 1 | -1) : /* its lit side is to the upper left, whichever way it points; close to between the two it stays as it is */ own !== null ? (led ? /* on its way past her it does that at once, to have done it when it comes out over her back */ (goes > (old?.flip === 1 ? 0.05 : 0.2) ? 1 : -1) : old?.hand === own && Math.abs(Math.sin(aim) - Math.cos(aim)) < 0.5 ? old.flip : Math.sin(aim) > Math.cos(aim) ? -1 : 1) : /* its thumb is behind what it holds */ upholds ? 1 : lifts ? dir : hand === 'hand-rest' ? (led || dir > 0 === (low || !free) ? 1 : -1) : lying ? (dir > 0 ? -1 : 1) : /* nor is an empty one that has hold of something: it turned over as it came down on a ship, and with every sway of it (asked for so, 2026-12-23) */ holds && !hangs && goesOn ? ((old.flip * same) as 1 | -1) : left === (hangs || free) ? -1 : 1;
    const began = calm || !goesOn ? flip : old.rolls * same, far_ = old === undefined ? 0 : (2 * (now - old.t)) / TURNS_OVER, rolls = began + Math.max(-far_, Math.min(far_, flip - began)), thin = /* a hand is no leaf, and is never seen from its edge (asked for so, 2026-12-24) */ 0.5, rolled = Math.abs(rolls) < thin ? thin * Math.sign(flip) : rolls;
    const unit = (2 * r.size) / KNUCKLES, at = { hand, aim, s, palm, flip: rolled }, /* on a ship and on her back it lies by another place of it than it hangs by, and goes over to that as it comes */ rests: readonly [number, number] = own === null ? [0, 0] : lies && H.over !== undefined ? [H.over[0] - H.palm[0], H.over[1] - H.palm[1]] : free && !low ? [(OF_BACK - FROM_WRIST) * H.wide, 0] : [0, 0], eases = old === undefined || calm || old.hand !== hand ? 1 : clamp(9 * (now - old.t)), lay_ = old === undefined ? rests : ([0, 1] as const).map((i) => old.lay[i] + eases * (rests[i] - old.lay[i])) as unknown as readonly [number, number], by = onHand(at, H.palm[0] + lay_[0], H.palm[1] + lay_[1]), it = { ...at, palm: { x: 2 * palm.x - by.x, y: 2 * palm.y - by.y } }, begins = onHand(it, H.wrist[0], H.wrist[1]), whole = onHand(it, H.whole[0], H.whole[1]), long = away(begins, whole) || 1, into = { x: (whole.x - begins.x) / long, y: (whole.y - begins.y) / long };
    const line_ = r.held !== undefined && !free ? forearm(r.held, whole, into, unit) : plumbs ? straight(root, whole, sways, unit) : lineTo(root, low, whole, into, unit, free ? (lying ? LAST.lies : LAST.free) : lifts || upholds ? (r.short === true ? LAST.short : LAST.lifts) : null), /* its hide turns to skin where that of one that hangs does */ way = led && low ? { ...line_, bend: Math.min(0.9, (DARK * unit) / (away(line_.line[0]!, whole) || 1)) * (line_.line.length - 1) } : line_;
    was.set(r.id, { anew: r.anew, hand, lay: lay_, rolls, aim, flip, t: now, under: low, at: palm, turns });
    return { ...it, root, under: low, free, ...way, lit: r.lit, spent: limp || fails || r.shutIn === true ? 1 : 0.6 * r.tired, limp: limp || fails || r.shutIn === true, unit, seen: r.seen ?? 1, led: led ? goes : null };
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
  const armOf = (p: Pose): Drawn => { const its = colours[p.hand]!; return { line: p.line, bend: p.bend, from: p.from, unit: p.unit, post: !p.under && herBack.post(p.root.x), her: (x) => edge(x, p.line[p.from]!.y, p.under), tones: TONES, hand: p.flip > 0 ? its : its.toReversed(), light: bright(p.lit) * p.seen, spent: p.limp ? 0.5 : p.spent }; };

  /** What her hand goes round: its fingers are before it and its thumb is behind. */
  const rounds = (on: Reach['on']): boolean => on?.hull === 'up' || on?.hull === 'edge';
  /** Where the part of a hand works on the hull it is at, when it is there. */
  const keeps = (p: Pose, on: Reach['on']): { readonly at: Spot; readonly how: Held['how'] } | null => { const k = grips[p.hand]!.keeps; if (k === undefined || on === null || on.hull !== 'over') return null; const far = away(p.palm, on), at = onHand(p, k.tip[0], k.tip[1]); return away(at, on) > 2.6 * on.r || far < 1 ? null : { at, how: k.how }; };
  /** What it does to the plates: they give under it, darker close by, and a few are bent up round it (asked for so, 2026-12-23). */
  function dent(g: CanvasRenderingContext2D, p: Pose, { at, how }: { readonly at: Spot; readonly how: Held['how'] }): void {
    const k = grips[p.hand]!.keeps!, half = (how === 'point' ? 34 : how === 'flat' ? 0.26 * k.long : 0) * p.s; if (half === 0) return;
    const inward = how === 'point' ? -(k.into - PIERCED) * p.s : 0, way = p.aim + k.lean * p.flip * (how === 'flat' ? 1 : 0), c = Math.cos(way), z = Math.sin(way), x = at.x + Math.cos(p.aim) * inward, y = at.y + Math.sin(p.aim) * inward;
    g.save(); g.setTransform(d * c, d * z, -d * z, d * c, d * x, d * y); g.scale(how === 'flat' ? 0.34 : 0.7, 1); if (styleA) { /* a flat shade with a sure edge */ g.fillStyle = 'rgba(24,21,29,.42)'; g.beginPath(); g.arc(0, 0, 1.12 * half, 0, 7); g.fill(); g.restore(); return; } const dark = g.createRadialGradient(0, 0, half * 0.2, 0, 0, half * 1.5); dark.addColorStop(0, 'rgba(8,4,10,.85)'); dark.addColorStop(0.55, 'rgba(8,4,10,.5)'); dark.addColorStop(1, 'rgba(8,4,10,0)'); g.fillStyle = dark; g.fillRect(-half * 1.5, -half * 1.5, half * 3, half * 3); g.restore();
  }
  const toned = (g: CanvasRenderingContext2D, p: Pose): void => { if (inked && p.seen < 0.99) g.filter = `saturate(${(1 - 0.4 * p.spent).toFixed(2)})${washed(p.seen)}`; else if (p.lit > 0.02 || p.spent > 0.02 || p.seen < 0.99) g.filter = `brightness(${(p.seen * bright(p.lit) * (1 - 0.24 * p.spent)).toFixed(2)}) saturate(${(/* the plain one is painted grey */ p.limp && p.hand !== 'hand-tired' ? 0.3 : 1 - 0.4 * p.spent).toFixed(2)})`; };
  const lay = (g: CanvasRenderingContext2D, p: Pose, what: Painting, how: Held['how'] | null = null): void => {
    const c = Math.cos(p.aim) * p.s * d, z = Math.sin(p.aim) * p.s * d, H = grips[p.hand]!; g.save(); g.setTransform(c, z, -z * p.flip, c * p.flip, d * p.palm.x, d * p.palm.y); toned(g, p);
    const k = how === null ? undefined : H.keeps, x = -H.palm[0], y = -H.palm[1]; if (k === undefined) { g.drawImage(what, x, y); return g.restore(); }
    // Before a hull: the point of a hook is behind it, and what pierces it is seen as far as it is outside.
    g.beginPath(); const W = what.width, T = what.height; if (how === 'round') { g.rect(x, y, W, T); g.rect(x + POINT[0], y, W - POINT[0], POINT[1]); } else g.rect(x, y, how === 'point' && PIERCES.has(p.hand) ? k.tip[0] - k.into + PIERCED : W, T); g.clip('evenodd'); g.drawImage(what, x, y); g.restore();
  };
  /** What hangs from a hand always hangs down, whichever way its arm lies (asked for so, 2026-12-24): all of it behind the hand, or what is on this side of its palm. */
  function hung(g: CanvasRenderingContext2D, p: Pose, before: boolean): void {
    const it = grips[p.hand]!.hung; if (it === undefined) return;
    const { x, y } = onHand(p, ...it.from), { at, before: [[x0, y0], [x1, y1]] } = it, side = -Math.sin(p.aim) * p.flip, /* seen from its edge it is narrow */ wide = (side < 0 ? -1 : 1) * Math.max(0.45, Math.abs(side)), low = it.picture.height;
    g.save(); g.setTransform(d * p.s * wide, 0, 0, d * p.s, d * x, d * y); g.translate(-at[0], -at[1]); toned(g, p);
    if (before) { g.beginPath(); g.moveTo(0, 0); g.lineTo(x0, 0); g.lineTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x1, low); g.lineTo(0, low); g.closePath(); g.clip(); }
    g.drawImage(it.picture, 0, 0); g.restore();
  }
  /** All of the window that is over her back or under her belly, for this picture: laid anew for each arm it was the dearest thing of a fight on a phone (2026-12-24). */
  let round: Path2D | null = null;
  function roundHer(): Path2D {
    const path = new Path2D();
    for (const [low, far, into] of [[false, 0, 3], [true, h, -3]] as const) { path.moveTo(0, far); for (let x = 0; x <= w + 8; x += 8) { const y = low ? herBack.belly(x) : herBack.at(x); path.lineTo(x, y === null ? h / 2 : y + into); } path.lineTo(w + 8, far); path.closePath(); }
    return path;
  }
  /** What of her bays is open shows what is behind her: in a fight no arm is seen there. */
  function outside(g: CanvasRenderingContext2D, draws: () => void): void {
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.clip(round ??= roundHer()); draws(); g.restore();
  }
  /** An arm: it stands behind her, and only what comes back down before her is on the sheet before her. At every moment a hand has one, whole and up to the hand: none draws back or grows by itself, for that is a stick that ends in nothing (asked for so, 2026-12-24). */
  function arm(r: Reach, p: Pose): void {
    const it = armOf(p), n = p.line.length - 1, top = p.back > n ? n : /* where its bend is told for its colours only, that may lie before her: a piece was missing. And it goes over from sheet to sheet clear of her edge, or there is a notch in it (2026-12-24) */ Math.min(Math.round(p.bend), Math.max(p.from, p.back - Math.ceil((1.5 * THICK.wrist * p.unit) / (away(p.line[0]!, p.line[1]!) || 1)))), behind_ = (): void => jib(hid, d, it, 0, Math.min(n, top + 1)); if (r.passes === undefined) behind_(); else outside(hid, behind_); if (top < n) jib(back, d, it, top, n);
  }
  /** An arm before a wall is before all but her own back: it is cut at that line, followed both ways from where it leaves her. Where the line jumps up to her flukes it goes on level, and the arm passes before them. */
  function offBack(g: CanvasRenderingContext2D, from: Spot, draws: () => void): void {
    const STEP = 4, JUMPS = 8, side = (way: 1 | -1): Spot[] => { const out: Spot[] = []; let y = edge(from.x, from.y, false), jumped = false; for (let x = from.x; x > -STEP && x < w + STEP; x += way * STEP) { const next = hers(x, false); jumped ||= next === null || Math.abs(next - y) > JUMPS; if (!jumped) y = next!; out.push({ x, y: y + 1 }); } return out; };
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.beginPath(); g.moveTo(-STEP, 0); for (const q of [...side(-1).toReversed(), ...side(1)]) g.lineTo(q.x, q.y); g.lineTo(w + STEP, 0); g.closePath(); g.clip(); draws(); g.restore();
  }
  /** The arm close behind its hand, that lies on what the hand has; before a high wall all of it, or its wrist ended in a cut on the glass (asked for so, 2026-12-24). */
  const wrist = (g: CanvasRenderingContext2D, p: Pose, all = false, /** Its forearm is all there is of it. */ held = false): void => { const it = armOf(p), n = p.line.length - 1, step = away(p.line[n - 1]!, p.line[n]!) || 1; if (held) return jib(g, d, it, p.from, n); if (all && !p.under) { const top = Math.round(p.bend); offBack(g, p.line[p.from]!, () => jib(g, d, it, 0, Math.min(n, top + 1))); return /* past its bend it may come down before her */ jib(g, d, it, top, n); } jib(g, d, it, Math.max(/* not over her armour with its side */ p.from + Math.ceil((8 * p.unit) / step), all ? 0 : n - Math.ceil((1.1 * KNUCKLES * p.unit) / step)), n); };
  function hand(g: CanvasRenderingContext2D, r: Reach, p: Pose): void { if (r.bare === true) return; const at = keeps(p, r.on), thumb = p.hand === 'bare-grip' && !rounds(r.on) ? thumbs[p.hand] : undefined; if (thumb !== undefined) lay(g, p, thumb); if (at === null) { hung(g, p, false); lay(g, p, hands[p.hand]!); hung(g, p, true); } else { dent(g, p, at); lay(g, p, hands[p.hand]!, at.how); } }
  /** Where the number of a hand is written: beside its wrist, on the black, and never on the hand (asked for so, 2026-12-23). */
  function figure(r: Reach, p: Pose): Spot {
    const u = p.unit, H = grips[p.hand]!, at = onHand(p, H.whole[0], H.whole[1]), { root } = r;
    /* in a chain all of them stand on one side of it, clear of the hands */ if (r.link !== undefined) { const x = r.link.to.x - r.palm.x, y = r.link.to.y - r.palm.y, long = Math.hypot(x, y) || 1, off = 1.25 * r.size + 11; return { x: r.palm.x + (r.link.side * y * off) / long, y: r.palm.y - (r.link.side * x * off) / long }; }
    const dir = p.free && p.under ? 1 : p.palm.x < root.x ? -1 : 1;
    // One that has nothing to do has it beside its knuckles, for the hand is what one takes hold of: under her always before it, over her back always behind it, clear of its own arm. Every other one has it beside its wrist, on the side that its arm does not come from (asked for so, 2026-12-23).
    /* on its way it stays there, so that it never hops */ if ((p.led !== null || (p.free && p.under)) && r.part !== undefined) { const line = edge(r.palm.x, root.y, true), its = spanOf(r.part, r.size, p.led === null ? r.palm.y - line : 0, FOOT * h - line)?.number ?? (p.led === null ? null : BESIDE.off * r.size);
      /* a hand with a part, or one that is a part itself, has it beside its wrist, where every one of them is narrow: beside its broadest place it lay on the hand next to it (2026-12-26) */
      if (its !== null) { const wrist = onHand(p, H.wrist[0], H.wrist[1]), on = p.led ?? 0; return { x: mix(wrist.x - H.wrist[2] * p.s - 13 * u, p.palm.x - BESIDE.off * r.size, on), y: mix(/* not on the edge of her bays */ Math.max(wrist.y + 4 * u, line + 15 * u), p.palm.y + BESIDE.down * r.size, on) }; } }
    if (p.free && !p.under && H.own === true) { /* over it, for it is as long as its part is, and another lies beside it */ const mid = r.palm.x + 0.8 * r.size; return { x: mid, y: Math.min(r.palm.y, ...(dots.get(p.hand) ?? []).map(([x, y]) => onHand(p, x, y)).filter((q) => Math.abs(q.x - mid) < 14 * u).map((q) => q.y)) - 15 * u }; }
    if (p.free) return p.hand === 'hand-lies' ? { x: p.palm.x, y: p.palm.y - 26 * u } : H.keeps !== undefined && !p.under ? { x: p.palm.x - dir * 22 * u, y: p.palm.y + 20 * u } : { x: p.palm.x + (p.under ? -1 : 1) * dir * 28 * u, y: p.palm.y + 7 * u };
    const top = p.line[Math.round(p.bend)]!, long = away(at, top) || 1, x = (at.y - top.y) / long, y = -(at.x - top.x) / long, side = (root.x - at.x) * x + (Math.min(root.y, at.y + 1) - at.y) * y > 0 ? -1 : 1; return { x: at.x + side * x * 21 * u, y: at.y + side * y * 21 * u };
  }

  /** Beside the wrist on the other side of it than its number: there stands the sign of one that was made better, so that nobody reads "7+" (asked for so, 2026-12-24). */
  function across(p: Pose, number: Spot): Spot {
    const [x0, y0, half] = grips[p.hand]!.whole, at = onHand(p, x0, y0), x = -Math.sin(p.aim), y = Math.cos(p.aim), far = ((number.x - at.x) * x + (number.y - at.y) * y > 0 ? -1 : 1) * (half * p.s + 11 * p.unit); return { x: at.x + x * far, y: at.y + y * far };
  }

  /** The middle of an arm so many pixels above its wrist. */
  function along(id: string, far: number): Spot | null { const line = lines.get(id); if (line === undefined) return null; let i = line.length - 1, on = 0; while (i > 0 && on < far) { on += away(line[i]!, line[i - 1]!); i--; } return line[i] ?? null; }

  /** How far this is from a hand, from its arm and from the middle of its palm. */
  function off(id: string, at: Spot): { readonly hand: number; readonly arm: number; readonly palm: number } | null {
    const p = poses.get(id), all = p === undefined ? undefined : dots.get(p.hand); if (p === undefined || all === undefined) return null;
    // Asked in the picture of the hand itself, where its dots are.
    const H = grips[p.hand]!, c = Math.cos(p.aim) / p.s, z = Math.sin(p.aim) / p.s, x = at.x - p.palm.x, y = at.y - p.palm.y, a = H.palm[0] + c * x + z * y, b = H.palm[1] + (c * y - z * x) / p.flip;
    let hand = Infinity, arm = Infinity; for (const [q, r] of all) hand = Math.min(hand, Math.hypot(q - a, (r - b) * p.flip));
    for (let i = Math.max(1, p.from); i < p.line.length; i++) arm = Math.min(arm, between(at, p.line[i - 1]!, p.line[i]!));
    return { hand: Math.max(0, (hand - DOTS) * p.s), arm: Math.max(0, arm - 0.5 * THICK.wrist * p.unit), palm: Math.hypot(x, y) };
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
      const given = arms.flatMap((r) => (r.cuff === undefined ? [] : [{ r, cuff: r.cuff }])), posing = arms.filter((r) => r.cuff === undefined).map((r) => ({ r, p: sunk(r, posed(r, now, calm)) })), /* one under what lies on her is not seen at all */ all = posing.filter(({ r }) => r.seen !== 0);
      const key = [...given.map(({ r, cuff: q }) => [q.past, q.dim.toFixed(2), place(r.root), place(q.begins), place(q.whole), q.half[1].toFixed(1)].join()), ...posing.map(({ r, p }) => [p.hand, r.on?.hull ?? r.on?.is, place(p.line[0]!), place(p.palm), p.s.toFixed(3), p.aim.toFixed(2), p.flip.toFixed(2), p.lit.toFixed(1), p.spent.toFixed(1), p.seen.toFixed(2), (r.comes ?? 1).toFixed(3), r.bare].join())].join(';'); if (key === drawn) return; drawn = key; round = null;
      reach.clear(); figures.clear(); signs.clear(); webs.clear(); lines.clear(); poses.clear();
      for (const { r, p } of posing) { reach.set(r.id, { foot: { x: r.root.x, y: r.root.y }, elbow: p.line[Math.round(p.bend)]!, hand: p.palm }); const its = figure(r, p); figures.set(r.id, its); signs.set(r.id, across(p, its)); lines.set(r.id, p.line); if (r.seen !== 0 && r.bare !== true) poses.set(r.id, p); if (p.hand === 'hand-hold') webs.set(r.id, { ...onHand(p, WEB[0], WEB[1]), turn: newBody ? /* it hangs straight down from her wrist, or stands straight up on it */ p.aim - Math.sign(p.aim) * (Math.PI / 2) : Math.abs(p.aim) > Math.PI / 2 ? p.aim - Math.sign(p.aim) * Math.PI : p.aim }); }
      if (held || all.length + given.length > 0) { clear(back); clear(hid); clear(fore); } held = all.length + given.length > 0;
      // What has nothing to do lies behind all that is held; a hand lies on the arm of the next, so that each is seen whole.
      const armOn = (r: Reach, p: Pose): void => veiled(hid, r, p, () => veiled(back, r, p, () => arm(r, p))); for (const { r, p } of all) if (!p.free && p.led === null && r.held === undefined) armOn(r, p); const free = all.filter(({ p }) => p.free); for (const { r, p } of free) armOn(r, p); /* one that is led past the others has all of its arm before theirs: they cut a piece out of its bend (2026-12-24) */ for (const { r, p } of all) if (p.led !== null) armOn(r, p); for (const { r, p } of free.toSorted((a, b) => b.p.palm.x - a.p.palm.x)) veiled(back, r, p, () => hand(back, r, p));
      for (const { r, p } of all) if (r.link === undefined) veiled(back, r, p, () => { if (r.bare === true) return; if (keeps(p, r.on)?.how === 'round') lay(back, p, hands[p.hand]!); const behindIt = p.free || (p.hand === 'bare-grip' && !rounds(r.on)) ? undefined : thumbs[p.hand]; if (behindIt !== undefined) lay(back, p, behindIt); });
      for (const { r, p } of byNumber(all)) if (!p.free && r.link === undefined && r.on?.tall === true && r.held === undefined) veiled(fore, r, p, () => wrist(fore, p, true));
      for (const { r, cuff } of given) sleeve(r, cuff); for (const { r, p } of byNumber(all)) if (!p.free && r.link === undefined) { /* one known by its outline is never behind the hull: with an 8 it was seen by half behind one with a 3 */ const g = r.on?.hull === 'pinned' || (r.on?.hull === 'under' && grips[p.hand]!.own !== true) ? back : fore; veiled(g, r, p, () => { if (r.held !== undefined) wrist(g, p, false, true); else if (g === fore && r.on?.tall !== true) wrist(g, p); hand(g, r, p); }); }
      // A chain, from the hand on the ship on: each lies over the wrist that it holds.
      for (const { r, p } of all.filter(({ r }) => r.link !== undefined).sort((a, b) => a.r.link!.nth - b.r.link!.nth)) veiled(fore, r, p, () => { wrist(fore, p, /* before a wall all of the last one's arm */ r.on?.tall === true, r.held !== undefined); hand(fore, r, p); });
    },
    heel: (id) => figures.get(id) ?? null,
    plus: (id, far = 0) => { const at = signs.get(id), end = lines.get(id)?.at(-1), on = far === 0 ? end : along(id, far); return at === undefined || end === undefined || on == null ? null : { x: at.x + on.x - end.x, y: at.y + on.y - end.y }; },
    web: (id) => webs.get(id) ?? null,
    ends: (id) => reach.get(id) ?? null,
    off,
    spans: (part, size, down, line) => spanOf(part, size, down, FOOT * h - line),
    along,
    size(W, H, dpr) { w = W; h = H; d = Math.min(2, Math.max(1, dpr)); drawn = ''; for (const c of [behind, front, deep]) { c.width = Math.round(w * d); c.height = Math.round(h * d); } },
    feet: () => deep,
    dispose() { was.clear(); deep.remove(); },
  };
}
