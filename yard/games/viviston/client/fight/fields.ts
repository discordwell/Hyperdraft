// What a drag means. While something is up the whole window is divided into fields, and every field means one thing: up is them, the strip
// in between is cover, down is us. (The owner, 2026-12-27: "there are too many things you can do that all have their own circles nearby".)
//
// `TABLE` says which fields there are for what is up, `fieldAt` in which of them a point lies. What is drawn, what the words say, what
// letting go does and the maps for a page ask this one question, so that none of them can say something else than the others.
// All of it is by what stood where as it was taken up (`Ground`): no field moves while something is over it.

import type { Spot } from "./arms-types.ts";
import { actIn, type Move } from "./seam.ts";

/** A ship of theirs. `off`: how far a point is from what is seen of it, not above nought on it. */
export type Ship = { readonly id: string; readonly at: Spot; off(at: Spot): number; /** Where it begins and ends from left to right: half way between two of them the sky of the one ends, in a straight line. */ readonly from: number; readonly to: number; /** The bay it stands before. */ readonly bay: number | null; /** How far behind the others it is where they lie on one another: 0 a ship, more a great one, a wall, a rope that ends in the middle of its ship. */ readonly depth: number; /** Only where it is seen it is had, and no sky is its own: a rope, a shutter in a wall. */ readonly bare: boolean };
/** An arm of hers, from her to its fingers. `on`: what it holds; null: it hangs under her. */
export type Arm = { readonly id: string; readonly on: string | null; readonly line: readonly Spot[]; /** The middle of its hand, as it is drawn. */ readonly palm: Spot };
/** A container, a wreck or a missile. `bay`: the one it stands before. `aboard`: it stands in a cubicle. */
export type Lying = { readonly id: string; readonly at: Spot; readonly wide: number; readonly high: number; /** Where its number is read. */ readonly told: readonly (Spot & { readonly r: number })[]; readonly bay: number | null; readonly aboard: boolean };
/** What is only a sign: a blow that can be taken, a face, a pile, a place. `bay`: where a blow lands. */
export type Sign = { readonly to: string; readonly at: Spot; readonly r: number; readonly bay: number | null };
export type Ground = {
  readonly w: number; readonly h: number;
  /** No field is less wide or high than this where it can be helped: 90 on a desk, 56 under a finger. */
  readonly least: number;
  /** So far round what is seen of a thing it is still that thing: 14 under a mouse, 26 under a finger. */
  readonly skin: number;
  /** Where the strip of cover begins. */
  readonly top: number;
  /** The upper edge of the places before her bays: from there down it is the bay's, whatever hangs down into it. */
  readonly frames: number;
  /** The line of her back, where it ends. */
  roof(x: number): number;
  /** Her belly: below it hang the hands that are free. */
  readonly belly: number;
  /** So far round her it is still she: what is brought there is brought in, and beside that it is let go of (the owner, 2026-12-27: "it'll put it in, but not take up everything"). */
  readonly round: number;
  /** The middle of each bay, and how far it is from one to the next. */
  /** Where the sign of the wound in each bay is. */
  readonly wounds?: readonly Spot[];
  readonly bays: readonly number[]; readonly pitch: number;
  readonly ships: readonly Ship[]; readonly arms: readonly Arm[]; readonly things: readonly Lying[]; readonly signs: readonly Sign[];
  /** The cubicles that are free, by the name a move has for them. */
  readonly free: readonly { readonly to: string; readonly at: Spot }[];
};
/** `load`: a wreck, a container, a missile, a ship. `aboard`: a container out of its cubicle, that a hand has to take. `loose`: the same with what drifts. `hand`: a hand. `gift`: one whose gift is for a hand. `swarm`: the Swarmers. */
export type What = "load" | "aboard" | "loose" | "hand" | "gift" | "swarm";
export type Up = {
  readonly what: What; readonly id: string;
  /** What this hand has hold of, or what else stays where it is while this is up. */
  readonly own: string | null;
  readonly moves: readonly Move[];
  /** Hands it orders about, though its gift is not for a hand. */
  readonly orders: ReadonlySet<string>;
  /** Where it hangs by itself, for a hand: there it is at home, and not at the one beside it. */
  readonly seat: Spot | null;
  /** The things in the hand of another that this one takes over. All others that it can have it holds as well: where two hands on one are worth something by the rules. */
  readonly over: ReadonlySet<string>;
  /** Its gift is to take over: wherever something is in the hand of another, it takes that over from the nearest that has it (a player had a Handover Reflex and could not, 2026-12-27). */
  readonly relieves: boolean;
  /** What can be done besides comes out beside the thing itself (`popout.ts`), and takes no part of its field. */
  readonly pops: boolean;
  /** It drags along her bays what it has hold of, once that is caught: until then it is told so there. */
  readonly hauls: boolean;
  /** What letting go of it at home comes to. */
  readonly home: Move | null;
  /** A hand that has a container or a wreck, and no cubicle takes it: brought to her it stays in the hand, and that is said. It was let go of, and drifted off (a reader lost a container so, 2026-12-27). */
  readonly full: boolean;
};
/** `on`: what is meant, also where nothing comes of it (`move` null): that says why. `of`: in how many parts the ship is, and which of them this is. */
export type Field = { readonly key: string; readonly on: string | null; readonly move: Move | null; readonly of?: readonly [number, number] };

type Q = { readonly g: Ground; readonly up: Up; readonly at: Spot; readonly bay: number };
type Rule = (q: Q) => Field | null;

const TAKES: readonly string[] = ["grab", "move"], THROWN: readonly string[] = ["throw"];
/** How far from an arm it is still that arm, and how far a hand that is for a hand looks for one: in parts of the least a field is wide. */
const SLEEVE = 1 / 3, SEEKS = 2.2;
/** So far off its ship a hand still stays on it, in the same parts. */
const STAYS = 0.3;
/** So much of the strip, over her roof, is the arms' in any case, in the same parts, whatever hangs down into it. */
const SILL = 0.45;
const between = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
const far = (p: Spot, a: Spot, b: Spot): number => { const x = b.x - a.x, y = b.y - a.y, t = between(((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1), 0, 1); return Math.hypot(p.x - a.x - t * x, p.y - a.y - t * y); };
const offArm = ({ line }: Arm, at: Spot): number => line.reduce((least, p, i) => Math.min(least, i === 0 ? Math.hypot(at.x - p.x, at.y - p.y) : far(at, line[i - 1]!, p)), Infinity);
const least = <T>(all: readonly T[], by: (it: T) => number, within = Infinity): T | null => { let best: T | null = null, top = within; for (const it of all) { const d = by(it); if (d < top) { top = d; best = it; } } return best; };
const offBox = (q: Lying, at: Spot): number => Math.hypot(Math.max(0, Math.abs(at.x - q.at.x) - q.wide / 2), Math.max(0, Math.abs(at.y - q.at.y) - q.high / 2));
const to = (q: Q, id: string, verbs: readonly string[]): Move | undefined => q.up.moves.find((m) => m.to === id && verbs.includes(m.verb));

/** Taking this over from the nearest of the hands that have it, for one whose gift that is. */
const relief = (q: Q, id: string): Move | undefined => (!q.up.relieves ? undefined : least(q.up.moves.flatMap((m) => { const a = m.verb !== "pass" || actIn(m.key).split(":")[2] !== id ? undefined : q.g.arms.find((b) => b.id === m.to); return a === undefined ? [] : [{ m, a }]; }), ({ a }) => offArm(a, q.at))?.m);
/** The same field by the hand it is taken from: that one lights up. */
const from = (f: Field, q: Q): Field => (q.up.relieves && f.move?.verb === "pass" && f.move.to !== null ? { ...f, key: `${f.key}<${f.move.to}`, on: f.move.to } : f);
/** All that can be done to this, one of each kind: to hold it comes first. Taking over from the hand that has it is no choice beside holding it: the rules say which of the two there is. */
function doable(q: Q, id: string): readonly Move[] {
  const all = q.up.moves.filter((m) => m.to === id), hold = relief(q, id) ?? (q.up.over.has(id) ? overFrom(q, id) : undefined) ?? all.find((m) => TAKES.includes(m.verb)) ?? all.find((m) => m.verb === "pass");
  // One that is for a hand, and does something to a ship from there, is brought to that ship for this: the Chain Flail let go of its chain to hold the ship as a plain hand (2026-12-27).
  const rest = all.filter((m) => m !== hold && m.verb !== "pass" && !TAKES.includes(m.verb)), first = q.up.what === "gift" && rest.some((m) => m.verb === "use");
  return [...(first ? rest : []), ...(hold === undefined ? [] : [hold]), ...(first ? [] : rest)];
}
/** What a hand comes to that holds the same: a thing in the hand of another is taken over from that hand, by the name of either. */
const overFrom = (q: Q, id: string): Move | undefined => { const held = q.g.arms.filter((a) => a.on === id); return q.up.moves.find((m) => m.verb === "pass" && held.some((a) => a.id === m.to)); };

/** A ship: its hull, and all the sky round it, to where another is nearer. Of two that lie on one another it is the one that has a use for this. With two things to do to it it is in two halves, the hand's hold at the left. */
const ship: Rule = (q) => {
  const { g, at, up } = q, /* the sky of a ship that is itself up is its place, and there it is put back: thrown is it only where another is nearer (two readers let go of it beside its outline, and threw it, 2026-12-27) */ all = g.ships.map((s) => ({ s, off: s.off(at), can: s.id === up.id ? [] : doable(q, s.id), own: s.id === up.own || (s.id === up.id && s.bay === null) })).filter((x) => x.s.id !== up.id || x.own), use = (x: (typeof all)[number]): boolean => x.can.length > 0 || x.own;
  // The front one of those that are seen here, in the order they are drawn in.
  const on = all.filter((x) => x.off <= 0).toReversed().toSorted((a, b) => a.s.depth - b.s.depth), sky = all.filter((x) => use(x) && !x.s.bare), beside = ({ s, off }: { readonly s: Ship; readonly off: number }): number => Math.max(0, s.from - at.x, at.x - s.to) + 0.001 * off, it = on.find(use) ?? on[0] ?? least(sky.filter((x) => x.s.depth === 0), beside) ?? least(sky, beside) ?? least(all.filter(use), (x) => x.off) ?? least(all, (x) => x.off, g.least);
  if (it === null) return null;
  if (it.s.id === up.id) return { key: "back", on: null, move: null };
  // Pulled off its ship, and nowhere nearer to another, a hand lets go, as the lesson says it: a stranger "found no way" to (2026-12-24).
  if (it.own && it.off > STAYS * g.least && up.home !== null) return home(q);
  const { s, can, own } = it, /* where they come out as areas of their own, the ship is one field, and what is usual is done there */ does: readonly (Move | null)[] = own ? [null, ...(up.pops ? [] : can.filter((m) => !TAKES.includes(m.verb)))] : up.pops ? can.slice(0, 1) : can, n = Math.max(1, does.length), half = Math.max(g.least / 2, 0.6 * g.pitch), i = n === 1 ? 0 : between(Math.floor(((at.x - s.at.x) / (2 * half) + 0.5) * n), 0, n - 1);
  return { key: `${s.id}/${i}`, on: s.id, move: does[i] ?? null, ...(n === 1 ? {} : { of: [i, n] as const }) };
};
/** Where a thing or a ship was that is itself up: there it is only put back. */
const back: Rule = ({ g, up, at }) => { const s = g.ships.find((x) => x.id === up.id), x = s === undefined ? g.things.find((q) => q.id === up.id && !q.aboard) : undefined; return (s !== undefined && s.off(at) <= 0) || (x !== undefined && offBox(x, at) <= 0) ? { key: "back", on: null, move: null } : null; };
/** What is seen of a ship where it hangs down into the strip. A container brought right on to one is meant for it: on a phone it went to the bay under it (2026-12-26). */
const hangsLow: Rule = (q) => (q.g.ships.some((s) => s.id !== q.up.id && s.bay === null && doable(q, s.id).length > 0 && (s.bare ? /* the place before a bay lies on a shutter on a phone, and all of it but its upper edge meant the bay: none could be thrown at. Its upper half is the shutter, and the other of the two comes out beside it (a player, 2026-12-28) */ q.at.y < Math.max(q.g.frames, s.at.y + 0.08 * q.g.least) && s.off(q.at) <= 0 : s.depth === 0 && q.at.y < q.g.frames && s.off(q.at) <= /* and the number of a hand on it, just under it: let go of there nothing came of it (2026-12-24) */ 0.16 * q.g.least)) ? ship(q) : null);
/** To stand it before the bay under this point: beside a ship that hangs down there it comes out as a circle of its own. */
export const coversHere = (g: Ground, up: Up, at: Spot): Move | undefined => (zoneAt(g, at) === "cover" ? up.moves.find((m) => m.verb === "put" && m.to === `r${bayOf(g, at.x)}`) : undefined);
/** What this hand has hold of is large, or hangs low: on all of it, it stays there. */
const stays: Rule = ({ g, up, at }) => (up.own !== null && (g.ships.find((s) => s.id === up.own)?.off(at) ?? 1) <= 0 ? { key: `${up.own}/0`, on: up.own, move: null } : null);
/** The ship that stands before this bay: what is brought there is brought to it. A container brought on to it changed places with it, and nothing was thrown (2026-12-26). */
const guards: Rule = (q) => { const s = q.g.ships.find((x) => x.bay === q.bay && x.id !== q.up.id), can = s === undefined ? [] : doable(q, s.id); return s === undefined ? null : { key: `${s.id}/0`, on: s.id, move: can[0] ?? null }; };
/** The strip over a bay: there it stands before it. */
const cover: Rule = (q) => { const on = `r${q.bay}`; return { key: on, on, move: to(q, on, ["put"]) ?? null }; };
/** The same for a hand that takes along what it has, where nothing else is to be had. */
const along: Rule = (q) => { const f = cover(q); return f?.move == null && !q.up.hauls ? null : f; };
/** The nearest cubicle that is free, wherever it is let go of. None: it says so. */
const stow: Rule = (q) => {
  const all = q.up.moves.filter((m) => m.verb === "stow"), it = least(q.g.free.flatMap((f) => { const m = all.find((x) => x.to === f.to); return m === undefined ? [] : [{ m, at: f.at }]; }), (f) => Math.hypot(f.at.x - q.at.x, f.at.y - q.at.y));
  return { key: "stow", on: it === null ? "n" : it.m.to, move: it?.m ?? null };
};
const stowed: Rule = (q) => { const f = stow(q); return f?.move == null ? null : f; };
/** Whether this is on her, from her engines to her nose, her open lids with her, or just beside her. */
function onHer({ g, at: { x, y } }: Q): boolean {
  const [from, to] = [Math.min(...g.bays), Math.max(...g.bays)], open = x > from - 0.6 * g.pitch && x < to + 0.6 * g.pitch;
  return x > from - 2.55 * g.pitch - g.round && x < to + 3.25 * g.pitch + g.round && y < g.belly + (open ? 0.17 * g.pitch : -0.1 * g.pitch) + g.round;
}
const onlyOnHer = (rule: Rule): Rule => (q) => (onHer(q) ? rule(q) : null);
/** On a container in a bay that bleeds or just beside it, and nearer its middle than the wound's, it is the container: it was only to be had by the area beside it, and of the pulls at one none took it at once (counted 2026-12-27). */
const inWounded: Rule = (q) => { const r = q.g.wounds?.[q.bay]; if (r === undefined || q.at.y > q.g.belly || q.up.relieves || /* nor does it let one go to take another out */ q.up.full) return null; const it = least(q.g.things.filter((x) => x.aboard && offBox(x, q.at) <= 0.27 * q.g.least && Math.hypot(x.at.x - q.at.x, x.at.y - q.at.y) < Math.hypot(r.x - q.at.x, r.y - q.at.y) && to(q, x.id, TAKES) !== undefined), (x) => Math.hypot(x.at.x - q.at.x, x.at.y - q.at.y)); return it === null ? null : { key: it.id, on: it.id, move: to(q, it.id, TAKES)! }; };
/** All the rest of its bay is a wound's. */
const wound = (verbs: readonly string[]): Rule => (q) => { const on = `w${q.bay}`; if (q.up.own === on && q.at.y <= q.g.belly) return { key: "back", on, move: null }; const over = q.at.y > q.g.belly || Math.abs(q.at.x - q.g.bays[q.bay]!) > q.g.pitch ? undefined : relief(q, on); if (over !== undefined) return { key: on, on, move: over }; const m = q.at.y > q.g.belly || q.at.x < q.g.bays.reduce((a, b) => Math.min(a, b)) - q.g.pitch || q.at.x > q.g.bays.reduce((a, b) => Math.max(a, b)) + q.g.pitch ? undefined : to(q, on, verbs); return m === undefined ? null : { key: on, on, move: m }; };
/** A container in its cubicle: the nearest in its bay that a hand can take out. */
const container: Rule = (q) => {
  if (q.at.y > q.g.belly) return null;
  const it = least(q.g.things.filter((x) => x.aboard && Math.abs(x.at.x - q.g.bays[q.bay]!) < q.g.pitch / 2 && to(q, x.id, TAKES) !== undefined), (x) => offBox(x, q.at), q.g.least / 2); return it === null ? null : { key: it.id, on: it.id, move: to(q, it.id, TAKES)! };
};
/** A hand that takes hold of a bay itself. */
const itself: Rule = (q) => { const on = `r${q.bay}`, m = q.at.y > q.g.belly ? undefined : to(q, on, TAKES); return m === undefined ? null : { key: on, on, move: m }; };
/** What drifts or stands somewhere: all of it, and as much round it as makes it large enough. `bay`: all of the strip over the bay it stands before. */
const thing = (bay: boolean): Rule => (q) => {
  const all = q.g.things.filter((x) => !x.aboard && x.id !== q.up.id), it = bay ? all.find((x) => x.bay === q.bay) : least(all.filter((x) => x.bay === null), (x) => offBox({ ...x, wide: Math.max(x.wide, q.g.least), high: Math.max(x.high, 0.7 * q.g.least) }, q.at), 0.01);
  if (it == null) return null;
  const m = doable(q, it.id)[0] ?? overFrom(q, it.id) ?? null; return m === null && it.id !== q.up.own && !bay ? null : { key: it.id, on: it.id, move: m };
};
/** A little further round it as well, where no ship is seen: beside a wreck the whole sky was the ship's, and of the pulls that ended up to 60 px beside one every fifth held the ship (counted 2026-12-27). */
const about: Rule = (q) => {
  if (q.g.ships.some((s) => s.off(q.at) <= 0)) return null;
  const it = least(q.g.things.filter((x) => !x.aboard && x.bay === null && x.id !== q.up.id && x.id !== q.up.own), (x) => offBox(x, q.at), 0.55 * q.g.least), m = it === null ? undefined : (doable(q, it.id)[0] ?? overFrom(q, it.id)); return it === null || m === undefined ? null : { key: it.id, on: it.id, move: m };
};
/** On her, where nothing is to be had: the nearest wound or container in the next bay, if it is near. A hard edge lay in the middle between two bays, and beside it nothing at all was meant (2026-12-27). */
const nearby: Rule = (q) => {
  if (q.at.y > q.g.belly || q.at.y < q.g.roof(q.at.x) - 0.4 * q.g.least || !onHer(q) || /* and just over her roof, but where a ship is seen */ (q.at.y < q.g.roof(q.at.x) && q.g.ships.some((s) => s.off(q.at) <= 0))) return null;
  const all = [...q.g.bays.flatMap((b, i) => { const id = `w${i}`, m = relief(q, id) ?? to(q, id, TAKES); return m === undefined ? [] : [{ id, m, off: Math.abs(q.at.x - b) - q.g.pitch / 2 }]; }), ...q.g.things.flatMap((x) => { const m = x.aboard ? to(q, x.id, TAKES) : undefined; return m === undefined ? [] : [{ id: x.id, m, off: offBox(x, q.at) }]; })];
  const it = least(all, (x) => x.off, 0.6 * q.g.least); return it === null ? null : { key: it.id, on: it.id, move: it.m };
};
/** What lies right under a point and can be had, and where its own middle is. `off`: how far that is. `move`: what a hand does with it. */
export type Under = { readonly id: string; readonly at: Spot; readonly off: number; readonly move: Move | null };
/**
 * What a hand is let go of on decides: of all that is seen right there, a ship, a thing, a wound, a container in its cubicle, a blow or another hand, the one whose own middle is nearest.
 * Three players in one afternoon had a hand go to something beside what they let go of it on: whatever could be taken came before the ship behind it, and the wound before the container over it (2026-12-27).
 * Before that seven of eight newcomers wanted to catch a missile over a bay, and none did at the first try, for the sky behind it was meant.
 */
export function rightOn(g: Ground, up: Up, at: Spot): Under | null {
  const q: Q = { g, up, at, bay: bayOf(g, at.x) }, d = (p: Spot): number => Math.hypot(p.x - at.x, p.y - at.y); let best: Under | null = null;
  const has = (id: string, mid: Spot, move: Move | null | undefined): void => { const off = d(mid); if (move !== undefined && (best === null || off < best.off)) best = { id, at: mid, off, move }; };
  // Where another ship is seen beside it that has a use for this, it has less round it: on a phone a container hid the shutter behind it whole (found 2026-12-27).
  const skin = g.ships.some((s) => s.id !== up.id && s.id !== up.own && s.depth === 0 && s.off(at) <= 0 && doable(q, s.id).length > 0) ? 0.25 * g.skin : g.skin;
  for (const x of g.things) if (x.id !== up.id && x.id !== up.own && (offBox(x, at) <= (x.aboard ? 0 : skin) || x.told.some((n) => d(n) <= n.r + skin))) has(x.id, x.at, x.aboard ? (at.y > g.belly || up.full ? undefined : to(q, x.id, TAKES)) : (doable(q, x.id)[0] ?? overFrom(q, x.id)));
  g.wounds?.forEach((p, i) => { if (up.own !== `w${i}` && d(p) <= 0.36 * g.least) has(`w${i}`, p, relief(q, `w${i}`) ?? to(q, `w${i}`, [...TAKES, "use"])); });
  for (const s of g.signs) if (s.to[0] === "x" && d(s.at) <= 0.26 * g.least + g.skin) has(s.to, s.at, to(q, s.to, TAKES));
  for (const s of g.ships) if (s.id !== up.id && s.off(at) <= 0) has(s.id, s.at, s.id === up.own ? null : doable(q, s.id)[0]);
  for (const a of g.arms) if (a.id !== up.id) { const { palm } = a; if (d(palm) <= (a.on === null ? 0.42 : 0.29) * g.least) has(a.id, palm, to(q, a.id, a.on === null && up.own !== null ? TAKES : [...TAKES, "pass"])); }
  return best;
}
const seen: Rule = (q) => {
  const it = rightOn(q.g, q.up, q.at); if (it === null) return null; const s = q.g.ships.find((x) => x.id === it.id); if (s !== undefined) { const f = ship(q); return f !== null && (f.on === s.id || f.key === "home" || f.key === "drop") ? f : it.move === null ? null : { key: `${s.id}/0`, on: s.id, move: it.move }; }
  // What another hand offers comes out beside it (`popout.ts`); the field there is that of what it holds.
  return it.id[0] === "a" && q.up.what === "hand" && q.g.arms.find((a) => a.id === it.id)?.on !== null ? null : { key: it.id, on: it.id, move: it.move };
};
/** The same, wherever over the bay it comes to. */
const blow: Rule = (q) => { const it = least(q.g.signs.filter((s) => s.bay === q.bay && to(q, s.to, TAKES) !== undefined), (s) => Math.abs(s.at.x - q.at.x)); return it === null ? null : { key: it.to, on: it.to, move: to(q, it.to, TAKES)! }; };
/** A face, a pile, a place. */
const sign: Rule = (q) => { const it = least(q.g.signs.filter((s) => s.bay === null && q.up.moves.some((m) => m.to === s.to)), (s) => Math.hypot(s.at.x - q.at.x, s.at.y - q.at.y) / Math.max(s.r, q.g.least / 2), 1); return it === null ? null : { key: it.to, on: it.to, move: q.up.moves.find((m) => m.to === it.to)! }; };
/** A hand that hangs under her: it and all round it, to the middle between it and the next. */
const hanging: Rule = (q) => {
  if (q.at.y <= q.g.belly) return null;
  // One that comes home from what it holds lets go there, also where it passes another; only on that one's own palm it is meant for it.
  const comes = q.up.own !== null, can = (id: string): Move | undefined => (comes ? to(q, id, TAKES) : to(q, id, [...TAKES, "pass"])), own = q.up.seat === null ? Infinity : Math.abs(q.up.seat.x - q.at.x);
  const it = least(q.g.arms.filter((a) => a.on === null && a.id !== q.up.id && can(a.id) !== undefined), (a) => offArm(a, q.at), Math.min(own, (comes ? 0.25 : 0.5) * q.g.least)); return it === null ? null : { key: it.id, on: it.id, move: can(it.id)! };
};
/** For one whose gift is for a hand: every hand that may have it, from its shoulder to its fingers, and all round it. Of a chain it is the last hand that reaches furthest, for there the next one goes. */
const anyHand: Rule = (q) => {
  const last = (a: Arm): boolean => q.g.arms.some((b) => b.id === a.on) && !q.g.arms.some((b) => b.on === a.id), low = zoneAt(q.g, q.at) === "us";
  const it = least(q.g.arms.filter((a) => a.id !== q.up.id && (!low || a.on === null || a.on[0] === "w" || a.line.at(-1)!.y > q.g.roof(a.line.at(-1)!.x) - SILL * q.g.least) && to(q, a.id, TAKES) !== undefined), (a) => offArm(a, q.at) * (last(a) ? 0.6 : 1), (low || /* and right on a ship it is that ship, but for a hand that is close: brought to the middle of another ship it went to a hand 200 px away (counted 2026-12-27) */ q.g.ships.some((s) => s.off(q.at) <= 0 && s.id !== q.up.own && doable(q, s.id).length > 0) ? 0.6 : SEEKS) * q.g.least); return it === null ? null : { key: it.id, on: it.id, move: to(q, it.id, TAKES)! }; };
/** On what this hand has hold of, and nearer the middle of that than its palm: there that is meant, and not the hand. */
const onWhatItHas = (q: Q, a: Arm): boolean => { const x = q.g.things.find((t) => t.id === a.on), palm = a.line.at(-1)!; return x !== undefined && !x.aboard && offBox(x, q.at) <= 0 && Math.hypot(x.at.x - q.at.x, x.at.y - q.at.y) < Math.hypot(palm.x - q.at.x, palm.y - q.at.y); };
/** The same for the hands that this one orders about, though it holds ships as well: only on them. */
const ordered: Rule = (q) => { const it = q.up.orders.size === 0 ? null : least(q.g.arms.filter((a) => q.up.orders.has(a.id) && to(q, a.id, TAKES) !== undefined && !onWhatItHas(q, a)), (a) => offArm(a, q.at), SLEEVE * q.g.least); return it === null ? null : { key: it.id, on: it.id, move: to(q, it.id, TAKES)! }; };
/** All of her that is not a wound, and all that is under her: two of 70 blood were left when the Swarmers were let go of on her bow and on the number of her blood, and nothing came of it (reported 2026-12-27). */
const herself: Rule = (q) => ({ key: "her", on: "her", move: to(q, "her", ["swarm"]) ?? null });
/** On her with something no cubicle takes. */
const noRoom: Rule = (q) => (q.up.full && onHer(q) ? { key: "stow", on: "n", move: null } : null);
/** Everywhere else: it is let go of, and what is held drifts. */
const home: Rule = ({ up }) => ({ key: up.home === null ? "home" : "drop", on: null, move: up.home });

type Zone = "them" | "cover" | "us";
/** The one table: what a point means, by what is up and by where it is. The first that has an answer is it. */
const TABLE: Readonly<Record<What, Readonly<Record<Zone, readonly Rule[]>>>> = {
  load: { them: [back, ship], cover: [guards, hangsLow, cover], us: [wound(THROWN), sign, onlyOnHer(stow), home] },
  aboard: { them: [ship], cover: [guards, hangsLow, cover], us: [hanging, home] },
  loose: { them: [back, ship], cover: [guards, hangsLow, cover], us: [hanging, onlyOnHer(stow), home] },
  hand: { them: [seen, ordered, thing(false), about, ship], cover: [seen, ordered, stays, guards, thing(true), blow, thing(false), along, itself, nearby, ship], us: [seen, ordered, stays, thing(false), hanging, sign, inWounded, wound([...TAKES, "use"]), onlyOnHer(stowed), noRoom, container, itself, nearby, home] },
  gift: { them: [seen, anyHand, thing(false), about, ship], cover: [seen, anyHand, guards, thing(true), blow, thing(false), ship], us: [seen, anyHand, thing(false), sign, inWounded, wound([...TAKES, "use"]), noRoom, container, itself, nearby, home] },
  swarm: { them: [ship], cover: [guards, ship], us: [wound(["swarm"]), herself] },
};

const bayOf = (g: Ground, x: number): number => g.bays.reduce((best, b, i) => (Math.abs(b - x) < Math.abs(g.bays[best]! - x) ? i : best), 0);
/** Which of the three it is. */
export const zoneAt = (g: Ground, at: Spot): Zone => (at.y < g.top ? "them" : at.y >= g.roof(at.x) ? "us" : /* it ends half a bay beyond the last of them, and beside that is the sky */ at.x > Math.min(...g.bays) - g.pitch && at.x < Math.max(...g.bays) + g.pitch ? "cover" : "them");
/** The field this point is in; null: there is nothing. */
export function fieldAt(g: Ground, up: Up, at: Spot): Field | null {
  const q: Q = { g, up, at, bay: bayOf(g, at.x) };
  const its = zoneAt(g, at);
  const meant = (z: Zone): Field | null => { for (const rule of TABLE[up.what][z]) { const f = rule(q); if (f !== null) return from(f, q); } return null; }, f = meant(its);
  // Nothing can be done here, and a ship is seen that has a use for it: a great one before a bay hangs over the next bay, and there it was that bay (counted 2026-12-27).
  if (f !== null && f.move === null && f.key !== "back" && f.on !== "n" && f.on !== up.own && g.ships.some((s) => s.id !== up.id && s.id !== up.own && s.off(at) <= 0 && doable(q, s.id).length > 0)) { const s = ship(q); if (s?.move != null) return from(s, q); }
  // Just over the strip, where the sky has no use for it: it is still brought before the bay.
  if (its === "them" && (f === null || (f.move === null && f.key !== "back")) && at.y > g.top - 0.55 * g.least && !g.ships.some((s) => s.id !== up.id && s.off(at) <= 0.3 * g.least) && up.moves.some((m) => m.verb === "put") && zoneAt({ ...g, top: g.top - 0.55 * g.least }, at) === "cover") { const under = meant("cover"); if (under?.move?.verb === "put") return under; }
  return f;
}

/** What is seen of a field: its edges, and where in it there is most room for a word. */
export type Area = { readonly field: Field; readonly edges: readonly (readonly Spot[])[]; readonly word: Spot; /** How far it is from there to its edge. */ readonly room: number };
/** So many cells are asked for by the one in their middle, each way, before their edges are looked for. */
const BLOCK = 3;
/** All fields, to `step` px: so what is drawn is what is meant. Inside one, where the blocks round it all say the same, only every ninth cell is asked for: all of them were, and the page stood still as a hand was lifted (reported 2026-12-27). */
export function areas(g: Ground, up: Up, from: number, step: number): readonly Area[] {
  const cols = Math.ceil(g.w / step), rows = Math.ceil((g.h - from) / step), wide = cols + 2, names: string[] = [""], fields = new Map<string, Field>(), grid = new Uint16Array(wide * (rows + 2));
  const ask = (i: number, j: number): number => {
    const f = fieldAt(g, up, { x: (i + 0.5) * step, y: from + (j + 0.5) * step }); if (f === null || f.key === "home" || f.key === "back") return 0;
    let n = names.indexOf(f.key); if (n < 0) { n = names.push(f.key) - 1; fields.set(f.key, f); } return n;
  };
  const over = Math.ceil(cols / BLOCK), down = Math.ceil(rows / BLOCK), mid = (b: number, of: number): number => Math.min(of - 1, b * BLOCK + 1), says = Array.from({ length: down }, (_, b) => Array.from({ length: over }, (_, a) => ask(mid(a, cols), mid(b, rows))));
  says.forEach((row, b) => row.forEach((n, a) => {
    const plain = [-1, 0, 1].every((y) => [-1, 0, 1].every((x) => (says[b + y]?.[a + x] ?? n) === n));
    for (let j = b * BLOCK; j < Math.min(rows, (b + 1) * BLOCK); j++) for (let i = a * BLOCK; i < Math.min(cols, (a + 1) * BLOCK); i++) grid[(j + 1) * wide + i + 1] = plain ? n : ask(i, j);
  }));
  return names.slice(1).map((key, k) => {
    const n = k + 1, is = (i: number, j: number): boolean => grid[j * wide + i] === n, next = new Map<number, number[]>(), at = (i: number, j: number): number => j * (wide + 1) + i, put = (a: number, b: number): void => { const had = next.get(a); if (had === undefined) next.set(a, [b]); else had.push(b); };
    // Every cell's sides that no other cell of it shares, each with the field at its right hand.
    for (let j = 1; j <= rows; j++) for (let i = 1; i <= cols; i++) if (is(i, j)) { if (!is(i, j - 1)) put(at(i, j), at(i + 1, j)); if (!is(i + 1, j)) put(at(i + 1, j), at(i + 1, j + 1)); if (!is(i, j + 1)) put(at(i + 1, j + 1), at(i, j + 1)); if (!is(i - 1, j)) put(at(i, j + 1), at(i, j)); }
    const edges: Spot[][] = [], spot = (q: number): Spot => ({ x: ((q % (wide + 1)) - 1) * step, y: from + (Math.floor(q / (wide + 1)) - 1) * step });
    for (const [first] of next) for (let q = first, line: Spot[] = []; ; ) { const to = next.get(q)?.pop(); if (to === undefined) { if (line.length > 3) edges.push(plain(line, 1.1 * step)); break; } line.push(spot(q)); q = to; }
    // How far each cell is from the edge, by its rows and columns: there and back once.
    const deep = new Float32Array(grid.length); for (let j = 1; j <= rows; j++) for (let i = 1; i <= cols; i++) if (is(i, j)) deep[j * wide + i] = 1 + Math.min(deep[(j - 1) * wide + i]!, deep[j * wide + i - 1]!, deep[(j - 1) * wide + i - 1]!);
    let top = 0, word: Spot = { x: 0, y: 0 }; for (let j = rows; j >= 1; j--) for (let i = cols; i >= 1; i--) if (is(i, j)) { const d = Math.min(deep[j * wide + i]!, 1 + Math.min(deep[(j + 1) * wide + i]!, deep[j * wide + i + 1]!)); deep[j * wide + i] = d; if (d > top) { top = d; word = { x: (i - 0.5) * step, y: from + (j - 0.5) * step }; } }
    return { field: fields.get(key)!, edges, word, room: top * step };
  });
}
/** The same line with fewer corners, nowhere further off than this: a step for every cell is not a line. */
function plain(line: readonly Spot[], by: number): Spot[] {
  const half = Math.floor(line.length / 2), cut = (a: number, b: number): Spot[] => { let most = by, at = -1; for (let i = a + 1; i < b; i++) { const d = far(line[i]!, line[a]!, line[b % line.length]!); if (d > most) { most = d; at = i; } } return at < 0 ? [line[a]!] : [...cut(a, at), ...cut(at, b)]; };
  return [...cut(0, half), ...cut(half, line.length)];
}
/** Whether a point is inside this line. */
export const within = (line: readonly Spot[], { x, y }: Spot): boolean => line.reduce((is, a, i) => { const b = line[(i + 1) % line.length]!; return a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x ? !is : is; }, false);
