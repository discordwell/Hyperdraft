// Where each thing stands in the water, from the board alone (measure.ts's places): the kin below their hunter by what
// each will do, those that defend before him, the fish by their orders, each strike's lane from its foe to Maren. The
// stage swims everyone there (scene.ts); a page with no stage, and the page's first frame, stand their numbers there.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { subjectOf } from "../../skin/cast.ts";
import { cornerRoom } from "../frame.ts";
import type { StrikeRef } from "../shape.tsx";
import type { Board, Fish, Hunter, Kin, Lane, Ghost } from "./board.ts";
import type { Measure, Pt, Tall, Way } from "./measure.ts";
import { TOP, along, clamp, inZone, lerp, letter, plateH, plateWide, ruleLetter, lifeBox, lifeLeft, reachX, stagesAt, swimway, wayThrough } from "./measure.ts";
import { pricesBox, slotsBox, slotsEnd } from "./ink/skin-arms.ts";
import { hangsAt } from "./parts.ts";
import { plateOf } from "./own.ts";
import { placeOn, small } from "./saddle.ts";
import type { Size } from "./size.ts";
import { RESTS, eyeAt, highOf, sizeOf } from "./size.ts";

/** Where the player let a fish go: in the attack zone (0 to 1 across and down), on a side of the food, and when (the newest keeps its place). */
export type Spot = { readonly x: number; readonly y: number; readonly side: 1 | -1; readonly at: number };
export type Spots = ReadonlyMap<number, Spot>;

export const fishSize = (f: Pick<Fish, "art">): Size => sizeOf(f.art, "fish");
/** What is carried is as big as the one that carries it can hold: the Sponge of the Carrier Crab. */
const GREAT = 1.42;
export function kinSize(k: Pick<Kin, "art">): Size {
  const size = sizeOf(k.art, "kin");
  return carried(k) ? { w: size.w * GREAT, h: size.h * GREAT } : size;
}
/** Kin that stand on the hunter's back while they hold nobody, and are held out on its arm where they do (skin-bottom.ts). */
export const carried = (k: Pick<Kin, "art">): boolean => animal(k.art) === "sponge";
/** Kin that wave their arms, and have them a size bigger with every wave (skin/pool/hunters_bottom.ts). */
export const waves = (k: Pick<Kin, "art">): boolean => animal(k.art) === "waver";
/** Its two of its last legs, turned up over it like hooks: what they hold lies on its back. */
export const backOf = (m: Measure): Pt => ({ x: m.hunter.x + 24, y: m.hunter.y - (m.phone ? 60 : ONBACK) });
const ONBACK = 68;

type Homed = Pick<Kin, "uid" | "does" | "tapped" | "art" | "then"> & Partial<Pick<Kin, "foe">> & { readonly view: Pick<Kin["view"], "growth"> & Partial<Pick<Kin["view"], "saves">> };
/**
 * Whether a phone has no room under its life for the hunter's rule in words: his kin stand there, or will, or it is a boss's
 * and says what comes later too. It is one row at
 * the top of the water then, of what is so now (kin and their numbers stood under the whole of it, the Hooded Seal's page, 2026-12-22).
 */
export const folds = (b: Pick<Board, "kin" | "comes" | "hunter">, m: Measure): boolean =>
  m.phone && b.hunter !== null && b.hunter.own !== null && !atTheTop(b.hunter) && (b.kin.length + b.comes.length > 0 || b.hunter.boss || b.hunter.own.word === "barrels");

/** Whether kin that rest stand in the lower water on a desk: the hunter's own rule is written over them, under its life. */
export const lowKin = (b: Pick<Board, "hunter">): boolean => b.hunter !== null && (b.hunter.own !== null || strongLine(b) > 0);
/** The line of what its strikes have grown by, under the turns of its hunt: a "+1" lay over the threads that rest there (a player, 2026-12-28). In lines of its letters. */
const strongLine = (b: Pick<Board, "hunter">): number => (b.hunter !== null && Math.max(b.hunter.grown.now, b.hunter.grown.then) > 0 ? 1.6 : 0);

/**
 * How far down the water what is written under a hunter's life comes on a desk, a rule of its own among it: its kin, and
 * those still to come, stand clear under that (Carmine's lay over the bodies of his own two, 2026-12-22). In the stage's units.
 */
export function ruleFoot(b: Pick<Board, "hunter">, m: Measure): number {
  const { own, boss, greets } = b.hunter ?? { own: null, boss: false, greets: false };
  const size = ruleLetter(m);
  // Balanced lines of capitals, as wide as his life.
  const across = Math.floor(lifeBox(m, { moves: false, doubt: false, marks: 0 }).w / (size * 0.79));
  const lines = (says: string | null): number => (says === null ? 0 : Math.ceil(says.length / across));
  const said = own === null || !boss ? null : plateOf(own);
  const rule = own === null ? 0
    : said !== null ? size * (1.2 * (lines(said.says) + lines(said.later) + (own.count === null || own.count.what === "health to go" ? 0 : 1)) + (own.later === null ? 0.9 : 1.6))
    : letter(m, 16, 11.5) * 1.7 + (greets ? 4 + size * (1.2 * lines(own.says) + 0.9) : 0);
  return (stagesAt(m).b + 6 + rule + strongLine(b) * letter(m, 16, 11.5) + (b.hunter?.view?.second == null ? 0 : size * 1.7)) / m.k;
}

/**
 * The kin's places below the hunter: strikers to the front, eaters by the seabed, the rest behind, the tired ones last. One that
 * would throw itself before the hunter is out at the front, where it does.
 * `more`: who else is to stand among them. Where a rule of the hunter's own is written under its life, the rest stand under that.
 */
export function homes(now: Pick<Board, "kin" | "hunter"> & Partial<Pick<Board, "comes" | "stood">>, m: Measure, more: readonly Homed[] = []): ReadonlyMap<number, Pt> {
  const b = now.stood ?? now;
  const kin: readonly Homed[] = [...b.kin, ...more];
  const under = !m.phone && lowKin(b);
  const at = new Map<number, Pt>();
  const { y, W } = m;
  for (const k of kin) if (carried(k)) at.set(k.uid, backOf(m));
  // The bodies of a hunter that is several each have their place, whatever they do and whoever is down.
  for (const k of kin) { const hangs = hangsAt(k, m); if (hangs !== null) at.set(k.uid, hangs); }
  const free = kin.filter((k) => !at.has(k.uid));
  const strikes = free.filter((k) => k.does === "strike" || k.does === "hidden");
  const eats = free.filter((k) => k.does === "eat");
  const rest = free.filter((k) => !strikes.includes(k) && !eats.includes(k)).sort((a, z) => Number(z.tapped) - Number(a.tapped));
  const n = strikes.length;
  const deep = n > 3;
  // Two that have grown tall stand as far apart as they are high, with the numbers of the upper one between them.
  const tall = Math.max(0, ...strikes.filter(waves).map((k) => kinSize(k).h * grown(k.view.growth) + 34));
  const pitch = n < 2 ? 0 : Math.min(Math.max(92, tall), 216 / (n - 1));
  // Where the hunter lies lower than the water would have him (measure.ts), those at the front do too, the last of them where it was.
  // On a phone a little less, so that their numbers and the marks beside them keep clear of who waits behind.
  // Never by so much that the numbers of a crowd of them come over one another.
  const lower = Math.min(m.low, 64);
  const low = (i: number): number => (m.phone ? 0.7 : 1) * (n < 2 ? lower / 2 : lower * (1 - i / (n - 1)));
  let last = -Infinity;
  strikes.forEach((k, i) => {
    // Two or three have the room to stay as far apart as their bodies are high.
    last = Math.max(y((n < 2 ? 436 : (m.phone ? 462 : 474) - ((n - 1) * pitch) / 2 + i * pitch) + (n === 2 ? -4 : 0)) + low(i), deep || m.phone ? -Infinity : last + 70);
    at.set(k.uid, { x: m.front + (deep && i % 2 === 1 ? (m.phone ? 146 : under ? 14 : 176) : deep && under ? -100 : 0), y: last });
  });
  // Eaters along the seabed, a second row over the first past three of them, its place under who strikes taken last.
  const eat = m.phone ? 208 : 178;
  eats.forEach((k, i) => at.set(k.uid, { x: m.front - 60 + (i < 3 ? i * eat : ((i + 1) % 3) * eat + 40), y: y(i < 3 ? 604 : 494) }));
  const feeding = Math.min(3, eats.length);
  // The dark the small sharks still to come wait in is behind those that rest: they stand before it.
  const dark = b.comes?.some((c) => c.kin.some(bites)) === true;
  const right = dark ? W - 336 : W - 62;
  const near = dark && n === 0 ? m.front - 300 : deep ? m.front + (m.phone ? 336 : under ? 150 : 300) : n > 0 ? m.front + 150 : m.front - 110;
  const high = { x: right, y: 412 + (m.phone ? (0.35 * m.low * 694) / m.H : 0), to: near };
  const deeper = { x: right, y: under ? Math.max(540, ((ruleFoot(b, m) + 58) * 694) / m.H) : deep ? 602 : 540, to: eats.length > 0 ? m.front - 60 + (feeding - 0.5) * eat : near };
  const rows = under ? [deeper, high] : [high, deeper];
  // No closer than their numbers are wide, which a small phone writes large beside them.
  const plate = (letter(m, 20, 13) * 3.1) / m.k;
  const put = (k: Homed, w: number, first: number): void => {
    const r = rows[first]!.x - w > rows[first]!.to - 34 ? rows[first]! : rows[1 - first]!;
    at.set(k.uid, { x: r.x - w / 2, y: y(r.y) });
    r.x -= w;
  };
  // One that grows says both what it is and what it will be.
  // And what lies on it beside that. Regression (a player, 2026-12-28): the numbers of two dazzled threads lay on each other.
  const says = (k: Homed): number => plate * ((k.then === null ? 1 : 2.05) + 0.55 * (k.foe === undefined ? 0 : statusesOn(k.foe)));
  const row = rows[deep && !under ? 1 : 0]!;
  for (const k of rest.filter((x) => x.view.saves === true)) {
    const w = Math.max(kinSize(k).w + 10, says(k));
    if (row.to + w > row.x) break;
    at.set(k.uid, { x: row.to + w / 2, y: y(row.y) });
    row.to += w;
  }
  rest.filter((k) => !at.has(k.uid)).forEach((k) => put(k, Math.max(kinSize(k).w + 10, says(k)), rows.indexOf(row)));
  return at;
}

/** Whether a kin that strikes says its numbers at its side, since another is right under it. */
export function atItsSide(b: Pick<Board, "kin" | "lanes">, k: Kin): boolean {
  return k.does === "strike" && b.lanes.length > 4;
}

/** Where each of hers that the plan has stand on the hunt's side comes to stand there, by its id: beside the kin there are, in nobody's way. */
export function landsAt(b: Pick<Board, "fish" | "kin" | "hunter">, m: Measure): ReadonlyMap<number, Pt> {
  const over = b.fish.filter((f) => f.goes === "over");
  const at = homes(b, m, over.map((f, i): Homed => ({ uid: -1 - i, does: "wait", tapped: false, art: f.art, then: null, view: { growth: 0 } })));
  return new Map(over.map((f, i) => [f.id, at.get(-1 - i)!]));
}

// ---- her six places behind Maren ------------------------------------------------------------------------------------------

/** Column and row of each place, in the order they are taken: there and back, so that each is beside the next. */
const SIX: readonly (readonly [0 | 1, 0 | 1 | 2])[] = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 2], [1, 2]];
/** The place she gives the follower of a card of her hand, from 0. */
type Seat = { readonly card: number; readonly place: number };
/** Whose each place is, which her signs close, which a hunter's ring has closed, and which she gives the card she holds, for one fight's water (`Spots` is made new, or emptied, with each). */
type Six = { readonly whose: Map<number, number>; signs: readonly number[]; readonly shut: number[]; soon: ReadonlyMap<number, number>; seat: Seat | null };
const kept = new WeakMap<Spots, Six>();
const sixOf = (spots: Spots): Six => {
  let six = kept.get(spots);
  if (six === undefined) kept.set(spots, (six = { whose: new Map(), signs: [], shut: [], soon: new Map(), seat: null }));
  return six;
};

/** She gives the card she holds this place, or none: then its follower takes the first that is free. The place stands once the card is played (`placesOfSix`). */
export const giveSeat = (spots: Spots, seat: Seat | null): void => void (sixOf(spots).seat = seat);

/**
 * Gives whoever has none the first place that is free, and keeps everyone else's: that of one who goes as another comes only
 * where there is no other, so that neither is on top of the other (2026-12-23: a Moray that had Bosun strike and die stood on
 * him, and nobody saw who died). One that was shown coming has the place it was shown in, if that is free (`soon`: a fry of a
 * Cannonball was seen on an empty place and came to that of the one it sank); those choose before the others. A place the
 * ring has closed is nobody's.
 */
function take(six: Map<number, number>, ids: readonly number[], shut: readonly number[], soon: ReadonlyMap<number, number> = new Map()): Map<number, number> {
  const left = new Set<number>();
  for (const [id, i] of [...six]) if (!ids.includes(id)) {
    six.delete(id);
    left.add(i);
  }
  for (const id of [...ids].sort((a, b) => Number(soon.has(b)) - Number(soon.has(a)))) if (!six.has(id)) {
    const taken = new Set([...six.values(), ...shut]);
    const open = SIX.flatMap((_, i) => (taken.has(i) ? [] : [i]));
    const shown = soon.get(id);
    const free = shown !== undefined && open.includes(shown) ? shown : open.find((i) => !left.has(i)) ?? open[0] ?? -1;
    if (free >= 0) six.set(id, free);
  }
  return six;
}

/** The place a ring closes next: the last that is free, or, with none free, that of whoever will sink for it. */
function closesNext({ whose, signs, shut, seat }: Six, fish: readonly Pick<Fish, "id" | "crowded">[]): number | null {
  const open = SIX.map((_, i) => SIX.length - 1 - i).filter((i) => !shut.includes(i) && !signs.includes(i));
  const out = fish.find((f) => f.crowded && whose.has(f.id));
  const taken = new Set([...fish.flatMap((f) => whose.get(f.id) ?? []), ...(seat === null ? [] : [seat.place])]);
  return open.find((i) => !taken.has(i)) ?? (out === undefined ? (open[0] ?? null) : whose.get(out.id)!);
}

/** The places of her six that a ring has closed, `n` of them less those her own signs close: each stays closed. With them, the one it takes as her next turn starts, or null. */
export function ringOf(b: Pick<Board, "fish" | "floor">, spots: Spots, n: number): { readonly shut: readonly number[]; readonly next: number | null } {
  const six = sixOf(spots);
  const { signs } = b.floor;
  six.signs = signs;
  // Whoever stands where a sign hangs moves to a free place: only a play that no hand made hangs one there.
  for (const [id, i] of [...six.whose]) if (signs.includes(i)) six.whose.delete(id);
  for (const i of signs) if (six.shut.includes(i)) six.shut.splice(six.shut.indexOf(i), 1);
  while (six.shut.length > Math.max(0, n - signs.length)) six.shut.pop();
  while (six.shut.length < n - signs.length) six.shut.push(closesNext(six, b.fish) ?? 0);
  placesOfSix(spots, b.fish);
  return { shut: six.shut, next: b.floor.next < b.floor.all - six.shut.length - signs.length ? closesNext(six, b.fish) : null };
}

/**
 * Which of the six places is whose: each keeps the one it came to for as long as it stands on her floor, wherever it is
 * sent, so nobody moves because another came, went or was sent out. One that joins takes the place its card was let go
 * on, or the first that is free.
 */
export function placesOfSix(spots: Spots, fish: readonly (Pick<Fish, "id"> & Partial<Pick<Fish, "view">>)[]): ReadonlyMap<number, number> {
  const six = sixOf(spots);
  const { whose, signs, shut, soon, seat } = six;
  const given = seat === null ? undefined : fish.find((f) => f.view?.card === seat.card);
  if (given !== undefined) six.seat = null;
  return take(whose, fish.map((f) => f.id), [...signs, ...shut], given === undefined ? soon : new Map([...soon, [given.id, seat!.place]]));
}

/** Her places nobody has and neither a sign nor a ring has closed, the one the next that joins takes before the others. `fish`: who stands there now; absent, who stood there last. */
export const openPlaces = (spots: Spots, fish?: readonly Pick<Fish, "id">[]): readonly number[] => {
  const { whose, signs, shut } = sixOf(spots);
  const taken = new Set([...(fish === undefined ? whose : placesOfSix(spots, fish)).values(), ...signs, ...shut]);
  return SIX.flatMap((_, i) => (taken.has(i) ? [] : [i]));
};
/** The card is back in her hand: what was shown of it stands no more. */
export const seatBack = (spots: Spots): void => void Object.assign(sixOf(spots), { seat: null, soon: new Map() });
/** The place the follower of this card has been given, from 0, or null. */
export const seatOf = (spots: Spots, card: number): number | null => { const { seat } = sixOf(spots); return seat?.card === card ? seat.place : null; };

/** How far the columns are pushed in, so that the longest body of the first is off the window's edge, and off the line. */
const IN = 8;
/** Where a place is. A seventh, which has none, is at the middle of them. The middle row's sign and the numbers under each have their room. */
export function berth(i: number | undefined, m: Measure): Pt {
  const at = i === undefined ? undefined : SIX[i];
  if (at === undefined) return { x: m.wait.x, y: m.wait.y };
  const [col, row] = at;
  const { top, high } = rowsOf(m);
  // A body and the numbers under it, in the middle of its share of the column.
  return { x: IN + m.left + m.col * (col + 0.5), y: top + row * high + (high - 118) / 2 + 46 };
}
/** Where the three rows of places begin, and how high each is: with the head of a guest under the water's top; under the MATH button on a desk. */
function rowsOf(m: Measure): { readonly top: number; readonly high: number } {
  const top = TOP + (m.phone ? 66 : 48);
  return { top, high: (m.H - 5 - top) / 3 };
}
/** The water of a place, from edge to edge. */
export function cellOf(i: number, m: Measure): Pt & { readonly rx: number; readonly ry: number } {
  const [col, row] = SIX[i]!;
  const { top, high } = rowsOf(m);
  return { x: IN + m.left + m.col * (col + 0.5), y: top + (row + 0.5) * high, rx: m.col / 2, ry: high / 2 };
}

/** Half as wide as the hollow of a place is seen: a small animal, and no wider than its column. */
export const hollowOf = (m: Measure): number => Math.min(62, m.col / 2 - 5);

/** Where one that makes room for a seventh goes down: beside the heap; several, by turns lower and higher, so that a fourth is not under the floor's lowest places. */
export const edgeAt = (m: Measure, i = 0): Pt => ({ x: m.food.x - 150 - i * 68, y: m.y(604) - (i % 2) * 44 });

/** Where a fish stands whose Act waits for what it names: over the button it was let go on. */
export function actsAt(m: Measure): Pt {
  const q = buttonAt(m, "act");
  return { x: q.x, y: q.y - 66 };
}

/**
 * Where each that would come with the card in the hand would stand, and each that would come and go with it: the places
 * that are free once those the card takes away have left theirs, in the order they join.
 */
export function ghostsAt(b: Pick<Board, "fish" | "ghosts">, spots: Spots, m: Measure): ReadonlyMap<number, Pt> {
  const six = new Map(placesOfSix(spots, b.fish));
  const stay = b.fish.filter((f) => f.dies !== "now" && !f.leaves).map((f) => f.id);
  const come = b.ghosts.filter((g) => !g.goes).map((g) => g.id);
  // The first to come has the place she gives it, whoever else dies of the card.
  b.fish.filter((f) => f.dies === "now" && f.room && six.has(f.id)).slice(0, come.length).forEach((f, i) => six.set(come[i]!, six.get(f.id)!));
  const { signs, shut, seat } = sixOf(spots);
  const own = seat === null ? undefined : b.ghosts.find((g) => !g.goes && g.card === seat.card);
  take(six, [...stay, ...come], [...signs, ...shut], own === undefined ? undefined : new Map([[own.id, seat!.place]]));
  if (come.length > 0) sixOf(spots).soon = new Map(come.flatMap((id) => (six.has(id) ? [[id, six.get(id)!] as const] : [])));
  // With all six taken, one that joins in the hunt's turn has the place of one that is sunk by then.
  const freed = b.fish.filter((f) => f.dies !== null && six.has(f.id)).map((f) => six.get(f.id)!);
  const going = new Set(b.fish.filter((f) => f.dies === "now" && !f.room).flatMap((f) => placesOfSix(spots, b.fish).get(f.id) ?? []));
  const over = new Set<number>();
  for (const g of b.ghosts) if (g.late && !six.has(g.id) && freed.length > 0) {
    six.set(g.id, freed.shift()!);
    over.add(g.id);
  }
  // That one is there yet: whose place it will be floats higher, and neither's numbers are on the other's.
  const lift = (g: Ghost, p: Pt): Pt => (over.has(g.id) ? { x: p.x, y: p.y - (letter(m, 20, 13) / m.k) * 1.9 } : p);
  let gone = b.fish.filter((f) => f.dies === "now" && f.room).length;
  // One whose place is that of one the card itself has die is not drawn: who dies is seen, and the card in the hand says who comes.
  return new Map(b.ghosts.flatMap((g) => (!g.late && !g.goes && going.has(six.get(g.id) ?? -1) ? [] : [[g.id, g.goes ? edgeAt(m, gone++) : lift(g, berth(six.get(g.id), m))] as const])));
}

/** Where a fish held over the hand hangs: at the water's foot, over the empty place there that waits for it. */
export const hangAt = (m: Measure): Pt => ({ x: m.slot ?? Math.min(m.food.x + 330, m.W - 60), y: m.H - 62 });

/** The seabed's two green buttons (the owner, 2026-12-21: "you see two green buttons"): where each stands when it is up. */
export const buttonAt = (m: Measure, which: "eat" | "act"): Pt & { readonly r: number } => {
  const r = Math.max(50, 30 / m.k);
  return { x: m.food.x + (which === "eat" ? -1 : 1) * (r + 66), y: Math.min(m.food.y - 28, m.H - r - 14), r };
};

/** How big a fish is drawn for what it has eaten and will eat now. */
export const grown = (n: number): number => 1 + 0.04 * Math.min(6, n);
/** Each round hole a Cookiecutter leaves takes some of its body for good, as it takes 1 power and 1 toughness. */
const worn = (holes: number): number => 1 - 0.07 * Math.min(5, holes);
/** One that came young is small until it is grown (the film of 2026-12-23: a young Wreckfish was as large as a grown one, and nothing was seen of its growing up). */
export const YOUNG = 0.64;
export const fishScale = (f: Pick<Fish, "view" | "ate">): number => (f.view.young === null ? 1 : YOUNG) * grown(f.view.growth) * worn(f.view.holes) * (f.ate > 0 ? 1 + 0.05 * Math.min(4, f.ate) : 1);
/** On a phone, whose numbers are written as large as ever, one that waits behind Maren fills its place, so it is more than its numbers. */
export const roomy = (f: Pick<Fish, "art" | "order" | "pulled">, m: Measure): number => (m.phone && f.order.kind === "w" && f.pulled === null ? Math.min(1.38, (m.col - 8) / fishSize(f).w) : 1);

/** How high over its own back the guests of one stand, in the stage's units. */
export function rises(f: Pick<Fish, "art" | "riders" | "view" | "ate">, m: Pick<Measure, "phone">): number {
  const size = fishSize(f);
  const s = fishScale(f);
  return Math.max(0, ...f.riders.map((g, i) => (fishSize(g).h * small(m) * s) / 2 - placeOn({ x: 0, y: 0, art: f.art, size, s, rot: 0, f: 1 }, fishSize(g), i, f.riders.length, m).y - (size.h * s) / 2));
}

/** From how many attackers on they stand in ranks: past this a free crowd's lines run through one another. */
export const CROWD = 4;

/** How much lower than the one before it each of a few stands, at the least, so that who strikes first is seen. */
const LOWER = 44;

/** What those that strike find in the water: the kin that holds each, how many places an ink has over her head, where the numbers of the hunter's strikes begin, and where the cards under his ink do. */
export type Room = { readonly by: ReadonlyMap<number, Kin>; readonly arms: number; readonly end: number; readonly cards?: number };
export const roomIn = (b: Pick<Board, "kin" | "maren" | "hunter" | "lanes">, m: Measure): Room =>
  ({ by: holders(b), arms: b.maren.arms, end: throwsFrom(m, hunterSize(b)) - hunterTag(b, m) - (letter(m, 20, 13) * 1.2 + 6) / m.k, cards: inkedFrom(b, m) });

/** The kin that holds each fish, by the fish. */
const holders = (b: Pick<Board, "kin">): ReadonlyMap<number, Kin> => new Map(b.kin.flatMap((k) => (k.holds === null ? [] : [[k.holds.fish, k] as const])));

/** How wide a creature's numbers stand at the most, "10/10", in the stage's units. */
const plateW = (m: Measure): number => (letter(m, 20, 13) * 3.2) / m.k;
/** The room between a fish and the kin that has come right up to it, for the arm round it. */
const ARM = 26;
/** How small a crowd is drawn at the least, where each holds a kin of its own and there is no room for them as they are. */
const SMALL = 0.6;
/** How small to keep a crowd inside the attack's own place. */
const CLOSE = 0.76;

/**
 * Where one that strikes stands. In a crowd also: how big it is drawn there, where the kin that holds it stands, and from
 * where on the water before its rank is open, which is where its own current begins to be seen.
 */
export type Stand = Pt & { readonly s: number; readonly kin: Pt | null; readonly open: number | null };

/**
 * How much wider a follower's numbers are for what stands beside them on their sign: what is added to its strike, that it strikes
 * twice, and what it has yet to eat. Regression (a player by finger, 2026-12-28): of four in a row "2/3 +6 ×2" lay under its
 * neighbours' numbers, and in the lower rank under the price of her ink.
 */
const besideIt = (px: number, f: Pick<Fish, "adds" | "view" | "order" | "times" | "parts">): number =>
  (f.adds > 0 ? px * 2.4 : 0) + (f.times > 1 && f.order.kind === "s" ? px * (f.parts.some((x) => x.by === "first") ? 2.4 : 1.9) + 4 : 0) + (f.view.young === null ? 0 : f.view.young * (px * 0.46 + 2) + 5) + (f.view.both ? px * 1.6 + 7 : 0);

/**
 * A crowd: two ranks of three, read as a page is, from the top left, in the order they were sent (the lead, 2026-12-23, on
 * four that stood on Maren's head and over her ink's places). All of it lies past those places and before the hunter's
 * kin, each one's numbers under it. The kin that holds one comes right up to it, with an arm between them as long as a
 * hand: so each pair is one thing to look at (Pelagic's screen, 2026-12-22: six attackers against four defenders were a
 * knot of long lines, and nobody could say who held whom). Where so many are held that they do not fit, the ranks are
 * parted elsewhere, and then all are drawn smaller.
 */
function ranks(list: readonly Fish[], m: Measure, { by, end, arms, cards = Infinity }: Room): ReadonlyMap<number, Stand> {
  const px = letter(m, 20, 13);
  // Past the ink's places, the lower rank past its prices too, and before the hunter; the lower rank before the numbers of his strikes too.
  const first = slotsEnd(m) + (m.phone ? 16 : 36);
  const left = [first, arms === 0 ? first : Math.max(first, pricesBox(arms, m).r + 8)];
  const wall = [Math.min(m.hunter.x - 246, cards), Math.min(m.hunter.x - 246, end, cards)];
  /** On a phone the attack's own place, where it is room enough: past it lies the MATH switch, and a boss's bodies hang so near that no current was seen (by hand, 2026-12-27). */
  let right = m.phone ? wall.map((x) => Math.min(x, m.zone.r)) : wall;
  const [near, far] = [m.phone ? 12 : 24, 62];
  const plate = (x: Fish | Kin): number => (plateWide(px, x.plate, x.then) + ("adds" in x ? besideIt(px, x) : 0)) / m.k + 6;
  const wide = (f: Fish, s: number): number => Math.max(fishSize(f).w * fishScale(f) * s, plate(f));
  const kinWide = (k: Kin, s: number): number => Math.max(kinSize(k).w * s, plate(k));
  /** How much is left over of the room there is for a rank, `s` as big as they are. */
  const spare = (rank: readonly Fish[], r: number, s: number): number =>
    right[r]! - left[r]! - near * (rank.length - 1) - rank.reduce((n, f) => n + wide(f, s) + (by.has(f.id) ? ARM + kinWide(by.get(f.id)!, s) : 0), 0);
  // Three above when they fit, so who stands already stays put as the next one comes; else as many as leave them biggest.
  const parted = [3, 2, 4].filter((n) => n < list.length).map((n) => [list.slice(0, n), list.slice(n)]);
  const fits = (s: number): (readonly Fish[])[] | undefined => parted.find((two) => two.every((rank, r) => spare(rank, r, s) >= 0));
  /** How big all of them are drawn for the room there is, no smaller than `least`. */
  const sized = (least: number): number => {
    let s = 1;
    while (s > least && fits(s) === undefined) s = Math.max(least, s - 0.04);
    return s;
  };
  let s = sized(CLOSE);
  if (fits(s) === undefined) (right = wall, s = sized(SMALL));
  const two = fits(s) ?? parted[0]!;
  const gap = near + clamp(Math.min(...two.map((rank, r) => (rank.length < 2 ? far : spare(rank, r, s) / (rank.length - 1)))), 0, far - near);
  const rows = two.map((rank, r) => {
    // Six that are all held have no room on a phone however small: they begin over the ink's last place.
    let x = left[r]! + Math.min(0, spare(rank, r, s));
    const row = rank.map((f, i) => {
      const k = by.get(f.id) ?? null;
      const at = x + wide(f, s) / 2;
      const kin = k === null ? null : x + wide(f, s) + ARM + kinWide(k, s) / 2;
      const w = wide(f, s) + (k === null ? 0 : ARM + kinWide(k, s));
      const half = (Math.max(fishSize(f).h * fishScale(f), k === null ? 0 : kinSize(k).h) * s) / 2;
      x += w + gap;
      // Each a little lower than the one before it in its rank, so that their currents are told apart.
      return { f, at, kin, l: x - gap - w, r: x - gap, half, up: half + rises(f, m) * s, step: (i - (rank.length - 1) / 2) * 12 };
    });
    return { row, open: x - gap + 10 };
  });
  const [over, under] = rows as [(typeof rows)[number], (typeof rows)[number]];
  const top = Math.max(m.zone.t + 58, ...over.row.map((a) => a.up + 6 - a.step));
  // Each of the lower rank clears the numbers of whoever is over it.
  const next = Math.max(m.zone.b - 72, ...under.row.flatMap((z) => over.row.map((a) => (a.l < z.r + 8 && z.l < a.r + 8 ? top + a.step + a.half + plateH(m) + z.up - z.step : 0))));
  return new Map(rows.flatMap(({ row, open }, r) => row.map(({ f, at, kin, step }): [number, Stand] => {
    const y = (r === 0 ? top : next) + step;
    return [f.id, { x: at, y, s, kin: kin === null ? null : { x: kin, y: y + 2 }, open }];
  })));
}

/**
 * Where the attackers stand (the owner, 2026-12-21: "Move the attacker around in the attack zone and the interception line
 * stays"). A few stand where they were let go, each lower than those sent before it: from the top they stand as they will
 * strike, and who stands already stays put (the first stranger's five guesses at that order, 2026-12-23). A crowd
 * falls into ranks (`ranks`). A few stand clear of the places over her head that a card for the ink
 * is let go on (a stranger's play, 2026-12-23: a Herring Ball lay on them, or its numbers did).
 */
export function attackers(pack: readonly Fish[], spots: Spots, m: Measure, held: number | null, room: Room): ReadonlyMap<number, Stand> {
  const spot = (f: Fish, i: number): Spot => spots.get(f.id) ?? { x: 0.34 + 0.4 * ((i * 0.618) % 1), y: (i + 0.5) / pack.length, side: 1, at: 0 };
  const free = pack.filter((f) => f.id !== held).sort((a, b) => a.nth - b.nth);
  if (free.length >= CROWD) return ranks(free, m, room);
  // Each as it is drawn, what it ate and all, with its guests over it and its numbers under it.
  const px = letter(m, 20, 13);
  const under = (px / m.k) * 1.5;
  const at = free.map((f, i) => {
    const half = (fishSize(f).h * fishScale(f)) / 2;
    const rise = rises(f, m);
    const p = inZone(m, spot(f, i));
    // Whoever strikes after it finds room under it.
    const says = (plateWide(px, f.plate, f.then) + besideIt(px, f)) / m.k + 6;
    return { f, w: Math.max(fishSize(f).w * fishScale(f) + 12, says), up: half + rise, down: half + under, x: p.x, y: Math.max(Math.min(p.y, m.zone.b - 40 - (free.length - 1 - i) * LOWER), half + rise + 4) };
  });
  type Body = (typeof at)[number];
  const kept = (q: Body, x: number, y: number): Pt => ({ x: clamp(x, m.zone.l + 74, m.zone.r - 60), y: clamp(y, Math.max(m.zone.t + 42, q.up + 4), m.zone.b - 40) });
  /** How far apart, up and down, two stand that only touch: `q` over `p` (-1) or under it. */
  const apart = (p: Body, q: Body, side: number): number => (side < 0 ? p.up + q.down : p.down + q.up);
  // How much of one lies over the other, and level with it, where the current of the one behind runs under the one before.
  const over = (p: Body, q: Body, c: Pt): number => Math.max(0, (p.w + q.w) / 2 - Math.abs(c.x - p.x)) * Math.max(0, apart(p, q, c.y - p.y) - Math.abs(c.y - p.y)) + 1.2 * Math.max(0, 40 - Math.abs(c.y - p.y));
  const ink = room.arms === 0 ? null : slotsBox(room.arms, m), price = room.arms === 0 ? null : pricesBox(room.arms, m);
  const lies = (r: ReturnType<typeof slotsBox> | null, q: Body, c: Pt): number => (r === null ? 0 : Math.max(0, Math.min(r.r, c.x + q.w / 2) - Math.max(r.l, c.x - q.w / 2)) * Math.max(0, Math.min(r.b, c.y + q.down) - Math.max(r.t, c.y - q.up)));
  /** How much of the ink's places and of its prices it would cover, its numbers and all. */
  const inks = (q: Body, c: Pt): number => lies(ink, q, c) + lies(price, q, c);
  /** How much too high it would be to be seen to strike after all of these. */
  const early = (set: readonly Body[], c: Pt): number => set.reduce((n, p) => n + Math.max(0, p.y + LOWER - 2 - c.y), 0);
  // Each in turn takes the nearest place lower than those sent before it, clear of them and of the ink's.
  for (let i = 0; i < at.length; i++) {
    const q = at[i]!;
    const set = at.slice(0, i);
    const bad = (c: Pt): number => set.reduce((n, p) => n + over(p, q, c), 0) + inks(q, c) + 60 * early(set, c);
    if (inks(q, q) < 60 && early(set, q) === 0 && set.every((p) => over(p, q, q) < 60)) continue;
    const beyond = ink === null ? [] : [q.y, ...set.flatMap((p) => [-1, 1].map((s) => p.y + s * apart(p, q, s)))].map((y) => kept(q, Math.max(ink.r, price!.r) + q.w / 2, y)).concat(kept(q, q.x, ink.t - q.down));
    const tries = beyond.concat(set.flatMap((p) => [-1, 1].flatMap((s) => [kept(q, p.x + (s * (p.w + q.w)) / 2, q.y), kept(q, q.x, p.y + s * apart(p, q, s)), kept(q, q.x, p.y + LOWER), ...set.map((o) => kept(q, p.x + (s * (p.w + q.w)) / 2, o.y)), ...[-1, 1].flatMap((t) => [42, apart(p, q, t)].map((up) => kept(q, p.x + (s * (p.w + q.w)) / 2, p.y + t * up)))])));
    const best = tries.map((c) => ({ c, d: bad(c) * 3 + Math.hypot(c.x - q.x, c.y - q.y) })).sort((a, b) => a.d - b.d)[0]!;
    Object.assign(q, best.c);
  }
  return new Map(at.map((p) => [p.f.id, { x: p.x, y: p.y, s: 1, kin: null, open: null }]));
}

/**
 * Where the defenders stand, in the order their catches lie from the top (`rows`, each catch's height): a wall before the
 * hunter, each about level with what it holds, so a line runs nearly straight and crosses no other. In a crowd each comes
 * right up to its catch (`ranks`), and only the one whose catch is in the hand stands here.
 */
export function stations(rows: readonly number[], m: Measure): readonly Pt[] {
  const n = rows.length;
  const mid = (n - 1) / 2;
  const gap = m.y(82);
  const ys = rows.map((y, i) => lerp(m.y(138 + (i - mid) * 86), y, 0.8));
  // Room for each one's numbers: pushed apart about their middle, and never out of the attackers' water.
  for (let i = 1; i < n; i++) ys[i] = Math.max(ys[i]!, ys[i - 1]! + gap);
  const over = Math.max(0, (ys[n - 1] ?? 0) - (m.zone.b - 18));
  const drift = n < 2 ? 0 : (ys.reduce((a, y) => a + y, 0) - rows.reduce((a, y) => a + y, 0)) / n / 2;
  const up = Math.max(over, Math.min(drift, (ys[0] ?? 0) - m.zone.t - 40));
  return ys.map((y, i) => ({ x: m.meet + 20 * (i - mid) ** 2, y: Math.max(m.zone.t + 26 + i * gap * 0.9, y - Math.max(0, up)) }));
}

/** Whether each defender comes right up to its catch: the attackers stand in ranks (`attackers`). */
/**
 * How one that is tired hangs: lower by so much of its height, its nose down by so much. It lay turned by a quarter, as the
 * cards of another game do, whose word "tapped" was here too (the lead, 2026-12-23, of a stranger's play: "the word is tired, and a tired one looks it").
 */
export const TIRED = { low: 0.16, nose: 0.26 } as const;
/** Whether a kin hangs tired in its own place: it cannot block. */
export const tires = (k: Pick<Kin, "tapped" | "holds" | "part">): boolean => k.tapped && k.holds === null && !k.part;

// ---- the hunter's own place -------------------------------------------------------------------------------------------------

/**
 * Where a hunter lies whose place is not the open water under its own name: at the top of it, with the sky over it; on the
 * turns it dives, under the foot of it; or further on, with the way it came behind it.
 */
type Lies = "top" | "dives" | "ahead";
const LIES: Readonly<Record<string, Lies>> = { gannets: "top", snake_mackerel: "dives", blackfish: "ahead" };
/** Whose drawing it is, on whichever side it stands. */
export const animal = (art: string): string => subjectOf(art)?.id ?? art;
const liesOf = (h: Pick<Hunter, "art"> | null): Lies | undefined => (h === null ? undefined : LIES[animal(h.art)]);
export const atTheTop = (h: Pick<Hunter, "art"> | null): boolean => liesOf(h) === "top";
/** One that dives, on any turn: its blow comes straight up from under it. */
export const dives = (h: Pick<Hunter, "art"> | null): boolean => liesOf(h) === "dives";
export const isUnder = (h: Pick<Hunter, "art" | "rests"> | null): boolean => h?.rests === true && dives(h);
/** One whose head or belly, hanging under it, is what tells its rule: a sleeper's eye, what a Swallower holds, the jelly in Mother Holdfast's arms. */
export const hangs = (h: Pick<Hunter, "own"> | null): boolean => (h?.own?.word === "sleeps" && h.own.until !== null) || h?.own?.word === "holds" || h?.own?.word === "clasp";
/** One that comes in a line, and is seen to by the trail it leaves (skin-own.ts). */
export const trails = (h: Pick<Hunter, "art"> | null): boolean => liesOf(h) === "ahead";
/** How far on such a one lies. */
const AHEAD = 128;
/** Kin that are only the light of their bellies while they are far off (skin-pale.ts), and leave a round hole in whatever they strike. */
export const bites = (k: { readonly art: string }): boolean => animal(k.art) === "cookiecutter";
/** One that lies under the mud: no strike finds it, and it comes out of there only to strike. */
export const buried = (h: Pick<Hunter, "art"> | null): boolean => h !== null && animal(h.art) === "mud_lizardfish";
/** Its kin that fall from up there, each down a line of its own, and go back up it. */
export const falls = (k: { readonly art: string }): boolean => animal(k.art) === "gannet";

/** One whose sword is the longest thing in the water: he lies back, so that all of it is seen, and it points along the strike it makes. */
export const levels = (h: Pick<Hunter, "art"> | null): boolean => h !== null && animal(h.art) === "broadbill";
/** How far back he lies, and how much his sword dips toward Maren. */
const LEVELLED = { back: 78, low: 20, rot: -0.27 } as const;
/** Those that lie further in than where a hunter's middle is: a long one, or one with others hanging under it, to be seen whole. */
const IN_BY: Readonly<Record<string, number>> = { war_sail: 96, fire_body: 96, flasher: 24 };
/** Where the point of his sword is as he lies there, and how it is turned. */
export function swordAt(b: Pick<Board, "hunter">, m: Measure): Pt & { readonly rot: number } {
  const lair = den(b, m);
  const { rot } = LEVELLED;
  const half = hunterSize(b).w * 0.49;
  return { x: lair.x - half * Math.cos(rot), y: lair.y - half * Math.sin(rot), rot };
}

/** How far in from where a hunter's middle is this one's lies, and how it is turned there. */
const liesIn = (h: Pick<Hunter, "art">): { readonly by: number; readonly rot: number } => (levels(h) ? { by: LEVELLED.back, rot: LEVELLED.rot } : { by: trails(h) ? AHEAD : (IN_BY[animal(h.art)] ?? 0), rot: RESTS });
/** Those that hold their head up have no eye that their drawing knows of: all of the head is their face. */
const HEADS_UP: readonly string[] = ["sea_lion", "hooded_seal"];
/** How high one may come on a phone before it is behind the signs in the corner; the Thresher's tail is its rule, and all of it is seen (by hand, 2026-12-27). */
const PHONE_TALL = { most: 80, boss: 92, tail: 122 } as const;
/** How high whoever hunts here comes over where it lies, for the signs over it (measure.ts): with what it carries on its back. */
export function tallOf(h: Pick<Hunter, "art" | "boss"> | null | undefined): Tall | undefined {
  if (h === null || h === undefined) return undefined;
  const size = sizeOf(h.art, h.boss ? "boss" : "hunter");
  const { by, rot } = liesIn(h);
  const back = animal(h.art) === "carrier_crab" ? ONBACK + highOf("sponge", kinSize({ art: "sponge" }).h, 0) : 0;
  const eye = eyeAt(h.art);
  const face = HEADS_UP.includes(animal(h.art)) ? highOf(h.art, size.h, rot) : eye === null ? 0 : eye.x * size.w * Math.sin(rot) + (2.2 * eye.r - eye.y * Math.cos(rot)) * size.h;
  const low = levels(h) ? LEVELLED.low : 0;
  return { top: (from) => Math.max(highOf(h.art, size.h, rot, from + by), back) - low, face: face - low, phone: h.boss ? PHONE_TALL.boss : animal(h.art) === "thresher" ? PHONE_TALL.tail : PHONE_TALL.most };
}

/** Where the hunter is this turn. */
export function den(b: Pick<Board, "hunter">, m: Measure): Pt {
  const h = b.hunter;
  if (atTheTop(h)) return { x: m.hunter.x, y: m.phone ? m.roof.y + hunterSize(b).h * 0.5 - 4 : m.hunter.y };
  // Only its back is seen there, dark along the foot of the water.
  if (isUnder(h)) return { x: m.hunter.x, y: m.H - hunterSize(b).h * 0.62 };
  return h === null ? m.hunter : { x: m.hunter.x - liesIn(h).by, y: m.hunter.y + (levels(h) ? LEVELLED.low : 0) };
}

/** What the water still shows of one that has dived, its back along the foot of it: its middle, and how large that is. */
export function seenOf(b: Pick<Board, "hunter">, m: Measure): Pt & Size {
  const { w, h } = hunterSize(b);
  return { x: den(b, m).x - w * 0.32, y: m.H - h * 0.16, w: w * 1.36, h: h * 0.32 };
}

/** Where her strikes come to the hunter: his jaws, or the back of one that lies under the foot of the water. */
export function struckAt(b: Pick<Board, "hunter">, m: Measure, w: number): Pt {
  const lair = den(b, m);
  // Into the mud before the one that lies in it, and no further.
  if (buried(b.hunter)) return { x: lair.x - w * 1.58, y: lair.y + 34 };
  // Of one with a sword it is his head she strikes at, not the point of that.
  if (levels(b.hunter)) return { x: lair.x - 74, y: lair.y - 6 };
  return isUnder(b.hunter) ? { x: lair.x - 190, y: m.H - 30 } : { x: lair.x - w, y: lair.y + 14 };
}

/** How far a strike that is meant for one of hers keeps from Maren's body on its way behind her, and how far apart two of them pass her. */
const PASSES = { clear: 36, apart: 12 } as const;
/**
 * The way of a strike that leaves Maren alone, from its foe to whom it bites. It turns off its lane at `stop`. One behind Maren
 * it comes to round her, in one bend: over her head to those above, and under her and her life to those below; so it is
 * never drawn through her, and it ends at the side of that one, which is seen whole.
 */
export function roundHer({ way, row, rows }: Pick<LaneWay, "way" | "row" | "rows">, stop: number, prey: Pt & Size, m: Measure): Way {
  const { x, y } = m.maren;
  const [rx, ry] = [MAREN().w / 2, MAREN().h / 2];
  const side = (p: Pt): Pt => {
    const d = Math.hypot(p.x - prey.x, p.y - prey.y) || 1;
    return { x: prey.x + ((p.x - prey.x) / d) * prey.w * 0.46, y: prey.y + ((p.y - prey.y) / d) * prey.h * 0.5 };
  };
  const over = prey.y < y + 40;
  const life = lifeBox(m, { moves: true, doubt: false, marks: 0 });
  // Those that pass her on one side lie beside each other there, in the order of their lanes.
  const beside = Math.min(PASSES.apart, 48 / rows) * (over ? rows - 1 - row : row);
  const at = over
    ? { x, y: y - ry - PASSES.clear - beside }
    : { x: Math.max(x, lifeLeft(m, m.marenBar.x, life, true) / m.k + life.w / m.k + 24), y: Math.min(m.H - 16, Math.max(y + ry + PASSES.clear, m.marenBar.y + life.h / 2 / m.k + 24) + beside) };
  const behind = prey.x < x - rx * 0.5;
  // It turns off early enough to be clear of her as it gets to her.
  const from = along(way, behind ? Math.min(stop, reachX(way, at.x + Math.max(150, rx + Math.abs(along(way, stop).y - at.y)))) : stop);
  const lane = way.pts.filter((p) => p.s < from.s - 4);
  if (!behind) {
    const to = side(from);
    return wayThrough([...lane, ...swimway(from, { x: from.x + from.dx * 70, y: from.y + from.dy * 70 }, { x: lerp(from.x, to.x, 0.55), y: to.y }, to).pts]);
  }
  const to = side({ x: x - rx, y: at.y });
  const [near, far] = [(from.x - at.x) * 0.5, (at.x - to.x) * 0.5];
  return wayThrough([
    ...lane,
    ...swimway(from, { x: from.x + from.dx * near, y: from.y + from.dy * near }, { x: at.x + near, y: at.y }, at).pts,
    ...swimway(at, { x: at.x - far, y: at.y }, { x: lerp(to.x, at.x, 0.3), y: lerp(to.y, at.y, 0.45) }, to).pts.slice(1),
  ]);
}

/** A strike's lane: its way from the foe to Maren, its width and where a guard first stands in it. */
export type LaneWay = { readonly lane: Lane; readonly way: Way; readonly wide: number; readonly gx: number; readonly row: number; readonly rows: number };

/** How wide a strike runs, by what is left of it: a bigger one is plainly bigger. */
export const width = (n: number, rows: number): number => Math.min(18 + n * 4.6, rows > 4 ? 40 : 58);

/** Whether a strike is the hunter's: its first of the round, or one after it. */
export const byHunter = (ref: StrikeRef): boolean => typeof ref === "string";

export function laneWays(b: Pick<Board, "lanes" | "hunter">, at: ReadonlyMap<number, Pt>, m: Measure): ReadonlyMap<StrikeRef, LaneWay> {
  const { lanes } = b;
  const hunter = hunterSize(b);
  // Out of the flock itself, which has the sky over it and nothing under it.
  const over = atTheTop(b.hunter) ? den(b, m).y - m.hunter.y - 34 : 0;
  // A squeeze comes down no lane: the arms that make it are round her already, and nobody can stand in it (skin-holdfast.ts).
  // Up to four of his stand a step apart, and on a desk five in the room of four (Auntie Glim's as her light goes out): the
  // last one's number lay on a kin's (2026-12-23).
  const many = lanes.filter((l) => byHunter(l.ref)).length;
  const step = m.phone ? 54 : 44 * Math.min(1, 3 / Math.max(1, many - 1));
  const list = lanes
    .filter((lane) => !lane.flags.includes("squeeze"))
    .map((lane) => {
      const p = byHunter(lane.ref) ? null : at.get(lane.foe);
      // On a phone a little higher: its number is written as large there, and stands clear of his life.
      const S: Pt = lane.flags.includes("sword") ? swordAt(b, m) : p === undefined || p === null ? { x: throwsFrom(m, hunter), y: m.hunter.y + over + (m.phone ? 66 : 92) + step * (Number(String(lane.ref).slice(1) || 1) - 1) } : { x: p.x - 74, y: p.y + (lane.tapped ? 26 : 0) };
      return { lane, S };
    })
    .sort((a, b) => a.S.y - b.S.y);
  const rows = list.length;
  const gap = rows < 2 ? 0 : Math.min(62, 208 / (rows - 1));
  return new Map(
    list.map(({ lane, S }, row): [StrikeRef, LaneWay] => {
      const ey = m.maren.y + (m.phone ? -14 : 8) + (row - (rows - 1) / 2) * gap;
      const E = { x: m.maren.x + 130 - ((ey - m.maren.y) / 100) ** 2 * 26, y: ey };
      const d = S.x - E.x;
      const falls = byHunter(lane.ref) ? 74 : 0;
      const way = swimway(S, { x: S.x - d * 0.34, y: S.y + falls }, { x: E.x + d * 0.42, y: E.y }, E);
      return [lane.ref, { lane, way, wide: width(lane.hidden ? 5 : lane.lands > 0 ? lane.lands : lane.amount, rows), gx: lerp(E.x, m.front - 74, 0.5) + (rows < 2 ? 10 : m.phone ? (row % 2 === 1 ? 92 : -72) : row % 2 === 1 ? 58 : -34), row, rows }];
    }),
  );
}

/**
 * Whether the next turn's strikes stand in the water: while she looks at them (live.ts `glance`), and all through a turn that has none of
 * its own, so that she sees what she sets up for (a stranger, 2026-12-24, took the first turn for a quiet hunt and was hit by the next).
 */
export const nextSeen = (b: Pick<Board, "lanes" | "playing">, looked: boolean): boolean => b.lanes.length === 0 || (looked && !b.playing);

/** Where the next turn's strikes will come from: whoever throws one stands where it stands now, and one still to come is at the edge it comes in by. */
export function nextWays(b: Pick<Board, "next" | "hunter">, at: ReadonlyMap<number, Pt>, m: Measure): ReadonlyMap<StrikeRef, LaneWay> {
  const late = [...new Set(b.next.filter((l) => !byHunter(l.ref) && !at.has(l.foe)).map((l) => l.foe))];
  return laneWays({ lanes: b.next, hunter: b.hunter }, new Map([...at, ...late.map((foe, i): [number, Pt] => [foe, { x: m.W + 20, y: m.y(420 + 84 * i) }])]), m);
}

/** How far along its lane the hunter's strike says what it is: clear of his life, which a small screen writes wider toward it. */
export function hunterTag(b: Pick<Board, "hunter" | "lanes">, m: Measure, of: Pick<Lane, "flags"> | null = null): number {
  // One that starts from the point of a sword, out before all of him, says it there.
  if (of?.flags.includes("sword") === true) return ((letter(m, 20, 13) * (m.phone ? 2.4 : 1.16 * (2 + of.flags.length))) / 2 + 6) / m.k;
  const first = m.phone ? 104 : 46;
  if (b.hunter === null) return first;
  const box = lifeBox(m, { moves: b.hunter.after !== b.hunter.hp, doubt: false, marks: Math.max(1, statusesOn(unlit(b))) });
  const left = lifeLeft(m, m.hunterBar.x, box, false);
  const wide = first + (m.hunterBar.x * m.k - (box.w - box.more) / 2 - left) / m.k;
  // A narrow hunter throws from over its own life, and one that strikes twice from level with it: all its numbers stand
  // side by side with it, none on its heart (Pelagic's screen, 2026-12-22: the second strike's number stood on it).
  // What the arms round Maren add is written there too, about as wide as two marks.
  const sleeve = !m.phone && b.hunter.fate?.word === "clasp" && b.hunter.fate.harder > 0 ? 2 : 0;
  const his = b.lanes.filter((l) => byHunter(l.ref));
  const marks = Math.max(0, ...his.map((l) => l.flags.length)) + (his.some((l) => l.lit) ? 1 : 0) + sleeve;
  const half = (letter(m, 20, 13) * 1.16 * (2 + (m.phone ? 0 : marks))) / 2;
  // A big one throws from so far out before its life that nothing more is needed.
  const big = m.phone && hunterSize(b).w * 0.48 >= THROWS;
  return Math.max(big ? 0 : wide, throwsFrom(m, hunterSize(b)) + (half + 8 - left) / m.k);
}

/**
 * How far along its lane the number of a strike stands: at `from`, or as far on as it takes to lie on none of these kin nor on its
 * numbers. Regression (a player, 2026-12-28): the hunter's 2 lay on a crab's "2/5", and which was health and which a strike took a second look.
 */
export function clearOn(b: Pick<Board, "hunter" | "lanes">, m: Measure, { lane, way }: LaneWay, from: number, all: readonly Kin[]): number {
  // The bodies a hunter has beside its own hang on long stalks: a number may stand over those.
  const kin = all.filter((k) => !k.part);
  if (kin.length === 0) return from;
  const px = letter(m, 20, 13), size = px / m.k, at = homes({ kin, hunter: b.hunter }, m);
  const bodies = kin.map((k) => {
    const p = at.get(k.uid)!, s = kinSize(k), side = atItsSide({ kin, lanes: b.lanes }, k);
    const [x, y, w] = [p.x + (side ? s.w / 2 + size * 1.15 : 6), p.y + (side ? 0 : s.h / 2 + size * 0.42), plateWide(px, k.plate, k.then) / m.k];
    return { l: Math.min(p.x - s.w / 2, x - w / 2), r: Math.max(p.x + s.w / 2, x + w / 2), t: Math.min(p.y - s.h * 0.36, y - plateH(m) / 2), b: y + plateH(m) / 2 };
  });
  const [half, high] = [(size * 1.16 * (2 + lane.flags.length + (lane.lit ? 1 : 0))) / 2 + 4, plateH(m) * 0.58];
  const free = (s: number): boolean => { const q = along(way, s); return bodies.every((o) => q.x + half < o.l || q.x - half > o.r || q.y + high < o.t || q.y - high > o.b); };
  for (let s = from; s < way.len * 0.8; s += 6) if (free(s)) return s;
  return from;
}
/** Where a strike of the hunter's says what it is: before each of the kin that strike too. */
export const saysAt = (b: Pick<Board, "hunter" | "lanes"> & Partial<Pick<Board, "kin">>, m: Measure, w: LaneWay): number => clearOn(b, m, w, hunterTag(b, m, w.lane), (b.kin ?? []).filter((k) => k.does === "strike"));

/** Where the hunter's strikes leave it, across the water: no further out before the middle of it than this. */
const THROWS = 176;
const throwsFrom = (m: Measure, hunter: Size): number => m.hunter.x - Math.min(THROWS, hunter.w * 0.48);

/** The hunter's statuses but for the Dazzles that lie on strikes of its: each is seen there, and is not said twice. */
export function unlit(b: Pick<Board, "hunter" | "lanes">): { readonly statuses: Readonly<Record<string, number>> } {
  const statuses = b.hunter!.foe.statuses as Readonly<Record<string, number>>;
  return { statuses: { ...statuses, dazzled: Math.max(0, (statuses["dazzled"] ?? 0) - b.lanes.filter((l) => l.lit).length) } };
}
/** How many statuses stand on a foe's life: its Sting hangs off the end of it instead (water.tsx `StungMark`). */
export const statusesOn = (e: { readonly statuses: object }): number => Object.entries(e.statuses).filter(([id, n]) => id !== "stung" && id !== "grown" && typeof n === "number" && n > 0).length;

/** Where the `j`th of `n` guards stands in a lane, the first to be met nearest the foe. */
export function guardSpot(l: LaneWay, j: number, n: number, m: Measure): Pt & { readonly s: number; readonly rot: number } {
  const first = Math.min(l.gx + (n - 1) * 64, l.way.pts[0]!.x - 150);
  const step = n < 2 ? 0 : Math.min(174, (first - m.maren.x - (m.phone ? 230 : 160)) / (n - 1));
  let s = reachX(l.way, first - j * step);
  let q = along(l.way, s);
  // On a phone the lowest of them stands clear of her life, which is written as large there as ever.
  if (m.phone && Math.abs(q.y - m.marenBar.y) < 64) {
    const box = lifeBox(m, { moves: true, doubt: true, marks: 2 });
    s = Math.min(s, reachX(l.way, Math.max(q.x, (lifeLeft(m, m.marenBar.x, box, true) + box.w) / m.k + plateW(m) + 52 + (n - 1 - j) * 90)));
    q = along(l.way, s);
  }
  // A long row of them stands in two ranks, so each one's numbers are its own.
  const rank = n > 3 ? m.y(j % 2 === 1 ? 34 : -34) : 0;
  return { x: q.x, y: q.y + rank, s, rot: Math.atan2(-q.dy, -q.dx) };
}

/** Where one more would stand before this strike beside those that do already: the place that is lit for it. */
export function openSpot(fish: readonly Fish[], l: LaneWay, m: Measure, who: number | null = null): ReturnType<typeof guardSpot> {
  const n = fish.filter((f) => f.id !== who && (f.pulled ?? f.order.guards ?? null) === l.lane.ref).length;
  return guardSpot(l, n, n + 1, m);
}

/**
 * Those that eat, round the heap: each on the side it was dropped, the first nearest. One that carries goes to the far
 * side of it while there is room: on the near side her life stands over its back, and its guests are not seen.
 */
export function atTable(fish: readonly Fish[], spots: Spots, m: Measure): ReadonlyMap<number, Pt & { readonly side: 1 | -1 }> {
  const sides: Record<"1" | "-1", Fish[]> = { "-1": [], 1: [] };
  const list = fish.filter((f) => f.order.kind === "e").sort((a, b) => (spots.get(a.id)?.at ?? 0) - (spots.get(b.id)?.at ?? 0));
  for (const f of list) {
    let side: 1 | -1 = f.riders.length > 0 ? 1 : (spots.get(f.id)?.side ?? 1);
    if (sides[`${side}`].length >= (m.phone ? (side < 0 ? 2 : 4) : 3)) side = side === 1 ? -1 : 1;
    sides[`${side}`].push(f);
  }
  const at = new Map<number, Pt & { side: 1 | -1 }>();
  // Clear of the heap's own number, which a phone writes larger beside it.
  const first = m.phone ? 162 : 122;
  const step = m.phone ? Math.max(124, 58 / m.k) : 124;
  for (const side of [-1, 1] as const) sides[`${side}`].forEach((f, i) => at.set(f.id, { x: m.food.x + side * (first + i * step), y: m.food.y - 46, side }));
  return at;
}

/** Everyone's place with nothing in the hand and nothing moving. */
export type Rest = {
  readonly figures: ReadonlyMap<FigureId, Pt & Size>;
  readonly homes: ReadonlyMap<number, Pt>;
  readonly ways: ReadonlyMap<StrikeRef, LaneWay>;
  readonly packed: ReadonlyMap<number, Stand>;
  readonly table: ReadonlyMap<number, Pt & { readonly side: 1 | -1 }>;
};

export const hunterSize = (b: Pick<Board, "hunter">): Size => (b.hunter === null ? { w: 300, h: 180 } : sizeOf(b.hunter.art, b.hunter.boss ? "boss" : "hunter"));

/** A card under his ink, in px, and how far apart the two stand from middle to middle. */
export const INKED = { desk: { w: 132, h: 184, apart: 144 }, phone: { w: 68, h: 80, apart: 73 } } as const;
/**
 * Where the `i`th card under his ink has its middle: out before him over the whale's side of the water, the next to be
 * drawn nearest to her. Clear of the number of his first strike, which a phone has right under them.
 */
export function inkedAt(b: Pick<Board, "hunter">, m: Measure, i: number): Pt {
  const [his, { h, apart }] = [hunterSize(b), INKED[m.phone ? "phone" : "desk"]];
  const y = m.phone ? (cornerRoom(true).foot - 10 + h / 2) / m.k : m.hunter.y - his.h * 0.11;
  return { x: m.hunter.x - his.w * 0.98 + ((i - 0.5) * apart) / m.k, y: y + 8 * i };
}
/** The side of the first of them that is nearest to her: nobody of hers stands past it to strike. */
const inkedFrom = (b: Pick<Board, "hunter">, m: Measure): number => (b.hunter?.fate?.word === "inks" ? inkedAt(b, m, 0).x - INKED[m.phone ? "phone" : "desk"].w / 2 / m.k - 8 : Infinity);
export const MAREN = (): Size => sizeOf("maren", "maren");

export function restOf(b: Board, m: Measure, spots: Spots, held: number | null = null): Rest {
  const hs = homes(b, m);
  const ways = laneWays(b, hs, m);
  const pack = b.fish.filter((f) => f.order.kind === "s");
  // The foes stand where they stood without a card that is held over one of them.
  const stood = b.stood ?? b;
  const packed = attackers(pack, spots, m, held, roomIn(stood, m));
  const table = atTable(b.fish, spots, m);
  const figures = new Map<FigureId, Pt & Size>();
  figures.set("hero", { ...m.maren, ...MAREN() });
  if (b.hunter !== null) figures.set(b.hunter.fig, { ...den(b, m), ...hunterSize(b) });
  ringOf(b, spots, b.floor.all - b.floor.now);
  const six = placesOfSix(spots, b.fish);
  let gone = 0;
  for (const f of b.fish) {
    const wide = roomy(f, m);
    const s = f.order.kind === "s" ? (packed.get(f.id)?.s ?? 1) : 1;
    const size = { w: fishSize(f).w * wide * s, h: fishSize(f).h * wide * s };
    let p: Pt = m.wait;
    if (f.dies === "now" && f.room) p = edgeAt(m, gone++);
    else if (b.acting === f.id) p = actsAt(m);
    else if (f.order.kind === "w") p = f.pulled === null ? berth(six.get(f.id), m) : guarding(b, ways, f.id, m) ?? m.wait;
    else if (f.order.kind === "s") p = packed.get(f.id) ?? { x: m.zone.cx, y: m.zone.cy };
    else if (f.order.kind === "g") p = guarding(b, ways, f.id, m) ?? m.wait;
    else p = table.get(f.id) ?? m.food;
    figures.set(f.fig, { x: p.x, y: p.y + (f.tapped ? TIRED.low * size.h : 0), ...size });
  }
  const line = stood.kin.filter((k) => k.holds !== null).sort((a, z) => (figures.get(`f${a.holds!.fish}`)?.y ?? 0) - (figures.get(`f${z.holds!.fish}`)?.y ?? 0));
  const at = stations(line.map((k) => figures.get(`f${k.holds!.fish}`)?.y ?? m.zone.cy), m);
  for (const k of stood.kin) {
    const i = line.indexOf(k);
    const to = k.holds === null ? undefined : packed.get(k.holds.fish);
    const p = i < 0 ? hs.get(k.uid)! : (to?.kin ?? at[i]!);
    const s = to?.s ?? 1;
    figures.set(k.fig, { x: p.x, y: p.y + (tires(k) ? TIRED.low * kinSize(k).h : 0), w: kinSize(k).w * s, h: kinSize(k).h * s });
  }
  return { figures, homes: hs, ways, packed, table };
}

/** Which of how many before a strike one that guards it is, those it never reaches after those it does. */
export function placeIn(b: Pick<Board, "fish" | "lanes">, f: Fish, ref: StrikeRef): { readonly j: number; readonly n: number } {
  const met = b.lanes.find((l) => l.ref === ref)?.guards.map((g) => g.follower) ?? [];
  const rest = b.fish.filter((x) => (x.pulled ?? x.order.guards ?? null) === ref && !met.includes(x.id)).sort((a, z) => a.nth - z.nth);
  const list = [...met, ...rest.map((x) => x.id)];
  return { j: Math.max(0, list.indexOf(f.id)), n: Math.max(1, list.length) };
}

/** The strike a fish stands in and its place there, or null. `struck`: one that strikes or eats and guards besides has done the first, and is there now; until then its shield is (shield.ts). */
export function postOf(b: Board, f: Fish, struck = false): { readonly ref: StrikeRef; readonly j: number; readonly n: number } | null {
  const ref = f.pulled ?? (f.order.kind === "g" || struck ? (f.order.guards ?? null) : null);
  return ref === null ? null : { ref, ...placeIn(b, f, ref) };
}

/** Where Maren's end of a lane says what gets past its guards. */
export const pastAt = (way: Way): ReturnType<typeof along> => along(way, way.len - 46);

/**
 * Where one of hers that guards stands. On a phone its numbers, which stand on Maren's side of it, end before what gets past
 * it is said: the "−10" lay on half of a "4/4" (the lead's play, 2026-12-25).
 */
export function guardAt(b: Pick<Board, "hunter" | "lanes">, f: Fish, post: { readonly j: number; readonly n: number }, l: LaneWay, m: Measure): ReturnType<typeof guardSpot> {
  const spot = guardSpot(l, post.j, post.n, m);
  if (!m.phone) return spot;
  const px = letter(m, 20, 13);
  const half = (fishSize(f).w * fishScale(f)) / 2;
  const past = pastAt(l.way).x + (letter(m, 16, 11.5) * 1.5 + 4) / m.k;
  const numbers = (plateWide(px, f.plate, f.then) + (f.view.both ? px * 1.6 + 7 : 0)) / m.k;
  const from = byHunter(l.lane.ref) ? along(l.way, saysAt(b, m, l)).x - (px * 1.2) / m.k : l.way.pts[0]!.x;
  // Of several in a lane the nearest to her, and each before it as far on.
  const x = Math.min(past + numbers / 2 + (px * 1.15) / m.k + half + (post.n - 1 - post.j) * 90, from - half - 24);
  if (x <= spot.x) return spot;
  const s = reachX(l.way, x);
  const q = along(l.way, s);
  return { x: q.x, y: q.y + spot.y - along(l.way, spot.s).y, s, rot: Math.atan2(-q.dy, -q.dx) };
}

function guarding(b: Board, ways: ReadonlyMap<StrikeRef, LaneWay>, id: number, m: Measure): Pt | null {
  const f = b.fish.find((x) => x.id === id);
  const post = f === undefined ? null : postOf(b, f);
  const way = post === null ? undefined : ways.get(post.ref);
  return f === undefined || way === undefined || post === null ? null : guardAt(b, f, post, way, m);
}
