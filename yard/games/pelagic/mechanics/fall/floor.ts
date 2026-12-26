// What stands, read now: every number is read where it is used from the floor as it is, statics and keepsakes with it.
// Nothing here changes anything. A guest is part of its host: `topOf` gives the creature she sees, and a creature's
// numbers are its own and its guests' together. "Biggest" and "smallest" are by power and toughness together; of two the
// same, the biggest is the one that joined first, the smallest the one that joined last.

import type { CardUid, EncSim, EnemyState, EnemyUid } from "../../../../packages/core/src/index.ts";
import type { Cause, Colour, Face, FallState, Foe, Follower, KeywordName, Kept, Was, Who } from "../types.ts";
import { PLAIN_WORDS, foeOf, keepsakeWords, wordsOf, youngOf } from "./data.ts";
import type { Bearer, Body, Words } from "./lines.ts";
import { Ctx } from "./lines.ts";
import { ownHarder } from "./own.ts";
import { fallTuning } from "./tuning.ts";

export const isFollower = (x: unknown): x is Follower => typeof x === "object" && x !== null && "guests" in x;
export const isFoe = (x: unknown): x is EnemyState => typeof x === "object" && x !== null && "enemy" in x;

// ---- hers --------------------------------------------------------------------------------------------------------------

/** The words a follower has now: its card's at its tier; none for a body with no card, or one still young. */
export const wordsNow = (es: EncSim, f: Follower): Words => (f.young !== null ? PLAIN_WORDS : wordsOf(es.game, f.key, f.tier));
/** The words of a trick in one of Maren's arms. */
export const keptWords = (es: EncSim, k: Kept): Words => wordsOf(es.game, k.key, k.tier);

/** Every follower with its guests after it, in the order they joined. */
export function allMine(s: FallState): readonly Follower[] {
  for (const f of s.followers) if (f.guests.length > 0) return s.followers.flatMap((x) => (x.guests.length === 0 ? [x] : [x, ...x.guests]));
  return s.followers;
}
/** The follower or guest with this id, or null. */
export function byId(s: FallState, id: number): Follower | null {
  for (const f of s.followers) {
    if (f.id === id) return f;
    for (const g of f.guests) if (g.id === id) return g;
  }
  return null;
}
/** The host of a guest, or null for one that stands by itself (or stands no longer). */
export function hostOf(s: FallState, f: Follower): Follower | null {
  for (const h of s.followers) if (h !== f && h.guests.length > 0 && h.guests.includes(f)) return h;
  return null;
}
/** The creature this one is part of: its host, or itself. */
export const topOf = (s: FallState, f: Follower): Follower => hostOf(s, f) ?? f;
/** Whether it stands on her floor, aboard another or by itself. */
export const stands = (s: FallState, f: Follower): boolean => s.followers.includes(f) || hostOf(s, f) !== null;

/** The cause a body is of what it does. */
export const causeOf = (f: Follower): Cause => ({ by: "follower", key: f.key, id: f.id });

function valueOf(es: EncSim, s: FallState, w: Words, name: string, me: Bearer | null): number {
  const fn = w.statics?.[name];
  if (fn === undefined) return 0;
  const c = new Ctx(es, s, NO_CAUSE);
  c.me = me;
  return toNumber(fn(c));
}
const NO_CAUSE: Cause = { by: "rule", key: "static" };
/** A static's value as a number: `now` 1 and `fight` 2 for the one that says from when. */
const toNumber = (x: unknown): number => (typeof x === "number" ? x : x === true ? 1 : x === "now" ? 1 : x === "fight" ? 2 : 0);

/** A static of a card of hers on no floor, which reads nobody's body; 0 without. */
export function cardsOwn(es: EncSim, s: FallState, uid: number, name: string): number {
  const inst = es.run.deck[uid as CardUid];
  return inst === undefined ? 0 : valueOf(es, s, wordsOf(es.game, inst.card, inst.tier), name, null);
}
/** A static of one body alone, its guests left out; 0 without. */
export const ownStatic = (es: EncSim, s: FallState, f: Follower, name: string): number => valueOf(es, s, wordsNow(es, f), name, f);

/** A static of its card, which holds for a young one too. */
export const cardStatic = (es: EncSim, s: FallState, f: Follower, name: string): number => valueOf(es, s, wordsOf(es.game, f.key, f.tier), name, f);

/** How many a piece of food counts for as this creature eats it, whichever of its bodies says so, young or grown (Ocean Sunfish). */
export function foodCounts(es: EncSim, s: FallState, f: Follower): number {
  const top = topOf(s, f);
  return top.guests.reduce((n, g) => Math.max(n, cardStatic(es, s, g, "self_eat")), Math.max(1, cardStatic(es, s, top, "self_eat")));
}
/** The pieces of food a young one still has to eat; null of one that is grown. */
export const foodNeeded = (es: EncSim, s: FallState, f: Follower): number | null => (f.young === null ? null : Math.ceil(f.young / foodCounts(es, s, f)));
/** What a card cast young needs before it is grown: its Young, less what a keepsake takes off; and in food to eat. */
export const youngNeeds = (es: EncSim, s: FallState, face: Face): number => Math.max(1, youngOf(face) - keepsakeStatic(es, s, "young_less"));
export function foodToGrow(es: EncSim, s: FallState, key: string, tier: number): number {
  const w = wordsOf(es.game, key, tier);
  return w.face === null ? 0 : Math.ceil(youngNeeds(es, s, w.face) / Math.max(1, valueOf(es, s, w, "self_eat", null)));
}

/** A static of this creature by name, its guests' counted, and of one that is for a host those of the guests that serve it from another's back; 0 where none has it. */
export function staticOf(es: EncSim, s: FallState, f: Follower, name: string): number {
  const top = topOf(s, f);
  let n = ownStatic(es, s, top, name);
  for (const g of top.guests) n = Math.max(n, ownStatic(es, s, g, name));
  if (name.startsWith(FOR_HOST)) for (const g of lentTo(es, s, top)) n = Math.max(n, ownStatic(es, s, g, name));
  return n;
}
/** How the statics begin that a guest has for its host. */
const FOR_HOST = "host_";

/**
 * Whether the guests aboard this host do for all her followers what they do for it: a Manta's own, and, with a practised one
 * on her floor, everybody's. Their bodies stay their host's.
 */
export const shares = (es: EncSim, s: FallState, host: Follower): boolean => staticOf(es, s, host, "shares") > 0 || floorStatic(es, s, "shares") >= 2;
/** Whom a guest does its work for: its host, or all her followers. Nobody while it stands by itself. */
export function servedBy(es: EncSim, s: FallState, guest: Follower): readonly Follower[] {
  const host = hostOf(s, guest);
  return host === null ? [] : shares(es, s, host) ? s.followers : [host];
}
/** The guests on others' backs that do their work for this one too. */
export function lentTo(es: EncSim, s: FallState, f: Follower): readonly Follower[] {
  const top = topOf(s, f);
  const out: Follower[] = [];
  for (const h of s.followers) if (h !== top && h.guests.length > 0 && shares(es, s, h)) out.push(...h.guests);
  return out;
}
/** Whether it never eats: a ghost of the ink, and one whose card says so. */
export const eatsNothing = (es: EncSim, s: FallState, f: Follower): boolean => f.key === "ghost" || staticOf(es, s, f, "noeat") > 0;
/** A static of the tricks she holds, added up: two of the same both work. `of`: of these alone. */
export function keptStatic(es: EncSim, s: FallState, name: string, of?: (k: Kept) => boolean): number {
  let n = 0;
  for (const k of s.kept) {
    if (of?.(k) === false) continue;
    const fn = keptWords(es, k).armed?.[name];
    if (fn === undefined) continue;
    const c = new Ctx(es, s, NO_CAUSE);
    c.me = k;
    n += toNumber(fn(c));
  }
  return n;
}
/** The most any keepsake of hers gives this static; 0 where none has it. */
export function keepsakeStatic(es: EncSim, s: FallState, name: string): number {
  let n = 0;
  for (const w of keepsakeWords(es.game, es.run)) if (w.statics !== null) n = Math.max(n, valueOf(es, s, w, name, null));
  return n;
}
/** The keepsake that gives it most, to be named beside what it changed; undefined where none has it. */
export function keepsakeOf(es: EncSim, s: FallState, name: string, n?: number): { readonly key: string; readonly n?: number } | undefined {
  const most = keepsakeStatic(es, s, name);
  const key = most <= 0 ? undefined : keepsakeWords(es.game, es.run).find((w) => w.statics !== null && valueOf(es, s, w, name, null) === most)?.key;
  return key === undefined ? undefined : { key, ...(n === undefined ? {} : { n }) };
}
/** The most any follower of hers gives this static. */
export function floorStatic(es: EncSim, s: FallState, name: string): number {
  let n = 0;
  for (const f of s.followers) {
    if (wordsNow(es, f).statics !== null) n = Math.max(n, ownStatic(es, s, f, name));
    for (const g of f.guests) if (wordsNow(es, g).statics !== null) n = Math.max(n, ownStatic(es, s, g, name));
  }
  return n;
}
/** All her followers give of this static together: two that each say "one more" are two more. */
export function floorSum(es: EncSim, s: FallState, name: string): number {
  return allMine(s).reduce((n, f) => (wordsNow(es, f).statics === null ? n : n + ownStatic(es, s, f, name)), 0);
}
/** What each foe's Sting falls by as it is taken. A Lion's Mane has it grow by as much instead, the practised one from then on. */
export const stingWears = (es: EncSim, s: FallState): number => 1 - Math.max(floorStatic(es, s, "stingstays"), s.flags[STING_STAYS] ?? 0);
/** The flag of a fight in which Sting on foes stays, though the one it is from has gone (Lion's Mane, practised). */
export const STING_STAYS = "stingstays";
/** The most any follower, kept trick or keepsake of hers gives this static; 0 where none has it. */
export const anyStatic = (es: EncSim, s: FallState, name: string): number => Math.max(floorStatic(es, s, name), s.kept.length > 0 ? keptStatic(es, s, name) : 0, keepsakeStatic(es, s, name));

/** Whether one body borrows every keyword the others have (Siphonophore). */
const borrows = (es: EncSim, f: Follower): boolean => wordsNow(es, f).statics?.["keywords"] !== undefined;
/**
 * Whether it has this keyword by something else than its own words: a keepsake, a kept trick, another follower. What a keepsake
 * gives her biggest alone is not read here: who is biggest hangs on the size of one that borrows, and that on this.
 */
function given(es: EncSim, s: FallState, f: Follower, kw: KeywordName): boolean {
  if (kw === "quick") return f.quick;
  if (kw === "shoal") return floorStatic(es, s, "all_shoal") > 0;
  if (kw === "gulp") return keepsakeStatic(es, s, "all_gulp") > 0;
  return kw === "rise" && f.card !== null && (s.flags[`${PULLEY}${f.card}`] === 1 || (s.kept.length > 0 && keptStatic(es, s, "nightrise") > 0));
}
const GIVEN: readonly KeywordName[] = ["quick", "shoal", "gulp", "rise"];
/** The keywords a body that borrows them has of the others now, or of any that stood this fight. */
export function borrowed(es: EncSim, s: FallState, f: Follower): ReadonlySet<KeywordName> {
  const out = new Set<KeywordName>();
  for (const o of allMine(s)) {
    if (o === f || borrows(es, o)) continue;
    for (const k of wordsOf(es.game, o.key, o.tier).keywords) out.add(k);
    for (const k of GIVEN) if (given(es, s, o, k)) out.add(k);
  }
  if (ownStatic(es, s, f, "keywords") === 2) for (const k of Object.keys(s.flags)) if (k.startsWith(HAD)) out.add(k.slice(HAD.length) as KeywordName);
  return out;
}
/** The flag that says a follower with this keyword stood this fight. */
export const HAD = "had ";

/** What each of hers that borrows keywords has of them now, by its id. */
export function borrowing(es: EncSim, s: FallState): ReadonlyMap<number, string> {
  const out = new Map<number, string>();
  for (const f of allMine(s)) if (borrows(es, f)) out.set(f.id, [...borrowed(es, s, f)].sort().join(" "));
  return out;
}

/** What each keyword a body borrows adds to its power and its toughness. */
const EACH_KEYWORD = 2;

/** What its own words add to its power and its toughness ("+1/+1 for each other Bristlemouth"). */
function wordsSize(es: EncSim, s: FallState, f: Follower): number {
  const st = wordsNow(es, f).statics;
  if (st === null) return 0;
  return (st["size"] === undefined ? 0 : ownStatic(es, s, f, "size")) + (st["keywords"] === undefined ? 0 : EACH_KEYWORD * borrowed(es, s, f).size);
}

/** What one of hers adds to the power and the toughness of each creature on her floor, itself among them (The Loneliest Whale, practised). Of two the bigger counts. */
const allSize = (es: EncSim, s: FallState): number => floorStatic(es, s, "all_size");

export function powerOf(es: EncSim, s: FallState, f: Follower): number {
  const top = topOf(s, f);
  let n = Math.max(0, top.power - (top.holes ?? 0) + top.growth + top.pump.power + wordsSize(es, s, top));
  for (const g of top.guests) n += Math.max(0, g.power + g.growth + g.pump.power + wordsSize(es, s, g));
  n = Math.max(0, n + s.floorPump.power + allSize(es, s));
  return top.slimed === true ? Math.ceil(n / 2) : n;
}
/** Its whole toughness now, damage not taken off. */
export function toughnessOf(es: EncSim, s: FallState, f: Follower): number {
  const top = topOf(s, f);
  let n = top.toughness - (top.holes ?? 0) + top.growth + top.pump.toughness + wordsSize(es, s, top) + s.floorPump.toughness + allSize(es, s);
  if (top.guests.length > 0) {
    for (const g of top.guests) n += g.toughness + g.growth + g.pump.toughness + wordsSize(es, s, g);
    n += keepsakeStatic(es, s, "host_tough");
  }
  return n;
}
/** What is left of it this round. At 0 it sinks. */
export const leftOf = (es: EncSim, s: FallState, f: Follower): number => toughnessOf(es, s, f) - topOf(s, f).damage;
export const sizeOf = (es: EncSim, s: FallState, f: Follower): number => powerOf(es, s, f) + toughnessOf(es, s, f);
/** What it has grown, its guests' growth counted. */
export function growthOf(s: FallState, f: Follower): number {
  const top = topOf(s, f);
  return top.guests.reduce((n, g) => n + g.growth, top.growth);
}

/** `eats`: of those that can eat. */
export function biggest(es: EncSim, s: FallState, but?: Follower | null, eats = false): Follower | null {
  const no = but === undefined || but === null ? null : topOf(s, but);
  let best: Follower | null = null;
  let size = 0;
  for (const f of s.followers) {
    if (f === no || (eats && eatsNothing(es, s, f))) continue;
    const n = sizeOf(es, s, f);
    if (best === null || n > size || (n === size && f.joined < best.joined)) [best, size] = [f, n];
  }
  return best;
}
export function smallest(es: EncSim, s: FallState, but?: Follower | null): Follower | null {
  const no = but === undefined || but === null ? null : topOf(s, but);
  let best: Follower | null = null;
  let size = 0;
  for (const f of s.followers) {
    if (f === no) continue;
    const n = sizeOf(es, s, f);
    if (best === null || n < size || (n === size && f.joined > best.joined)) [best, size] = [f, n];
  }
  return best;
}

/** Her followers as `biggest` takes them, one after another: of two the same, the one that joined first. */
export const bySize = (es: EncSim, s: FallState): readonly Follower[] => [...s.followers].sort((a, b) => sizeOf(es, s, b) - sizeOf(es, s, a) || a.joined - b.joined);

/** Whether it has the keyword now, its guests' and what the floor gives it counted (Orange Roughy, Siphonophore). */
export function has(es: EncSim, s: FallState, f: Follower, kw: KeywordName): boolean {
  const top = topOf(s, f);
  // One with no card has no hand to go back to, whatever gives it Rise.
  if (kw === "rise" && top.card === null) return false;
  if (kw === "rise" && s.kept.length > 0 && keptStatic(es, s, "nightrise") > 0) return true;
  if (kw === "quick" && top.quick) return true;
  if (kw === "gulp") return gulpOf(es, s, top) > 0;
  if (wordsNow(es, top).keywords.has(kw) || (borrows(es, top) && borrowed(es, s, top).has(kw))) return true;
  for (const g of top.guests) if (wordsNow(es, g).keywords.has(kw) || (borrows(es, g) && borrowed(es, s, g).has(kw))) return true;
  if (kw === "rise") return allIn(top).some((x) => s.flags[`${PULLEY}${x.card}`] === 1);
  return kw === "shoal" && (floorStatic(es, s, "all_shoal") > 0 || bigGets(es, s, top, "big_shoal") > 0);
}
const allIn = (top: Follower): readonly Follower[] => [top, ...top.guests];
/** The flag of the follower card that has Rise for the fight (Brass Pulley), by its uid. */
export const PULLEY = "pulley ";
/** What a keepsake gives her biggest follower alone; 0 for any other. `eats`: the biggest of those that eat. */
const bigGets = (es: EncSim, s: FallState, top: Follower, name: string, eats = false): number => {
  const n = keepsakeStatic(es, s, name);
  return n > 0 && biggest(es, s, null, eats) === top ? n : 0;
};

/** Its Gulp now, 0 without: its own, a guest's, a keepsake's, whichever is said to be. */
export function gulpOf(es: EncSim, s: FallState, f: Follower): number {
  const top = topOf(s, f);
  // One that never eats has none, whoever would give it.
  if (eatsNothing(es, s, top)) return 0;
  let n = 0;
  let more = 0;
  const read = (x: Follower): void => {
    const w = wordsNow(es, x);
    n = Math.max(n, w.gulp);
    if (w.statics === null) return;
    n = Math.max(n, ownStatic(es, s, x, "gulp"));
    if (x !== top) more += ownStatic(es, s, x, "host_gulp");
    if (w.statics["keywords"] !== undefined) for (const o of allMine(s)) if (o !== x) n = Math.max(n, wordsOf(es.game, o.key, o.tier).gulp);
  };
  read(top);
  for (const g of top.guests) read(g);
  for (const g of lentTo(es, s, top)) more += ownStatic(es, s, g, "host_gulp");
  n = Math.max(n + more, keepsakeStatic(es, s, "all_gulp"), bigGets(es, s, top, "big_gulp", true));
  return n > 0 ? n + keepsakeStatic(es, s, "gulp_more") : 0;
}

/** How often it strikes this turn. Of two bodies in one place that both strike more than once, each adds its own. */
export function strikesOf(es: EncSim, s: FallState, f: Follower): number {
  const top = topOf(s, f);
  let n = 1;
  let said = false;
  const read = (x: Follower): void => {
    if (wordsNow(es, x).statics?.["strikes"] === undefined) return;
    const own = ownStatic(es, s, x, "strikes");
    n = said ? n + own - 1 : own;
    said = true;
  };
  read(top);
  for (const g of top.guests) read(g);
  n += top.guests.length >= 2 ? keepsakeStatic(es, s, "two_guests") : bigGets(es, s, top, "big_strikes");
  return Math.min(99, Math.max(0, n + top.more));
}

/** Whether it may strike, eat or Act now: not new unless Quick, and not tapped. */
export function ready(es: EncSim, s: FallState, f: Follower): boolean {
  const top = topOf(s, f);
  return !top.tapped && (!top.isNew || has(es, s, top, "quick"));
}

/** How many guests it can carry. */
export const guestsMost = (es: EncSim, s: FallState, f: Follower): number => Math.max(fallTuning(es.game).guests, ownStatic(es, s, topOf(s, f), "room"));

// ---- the hunt's side ---------------------------------------------------------------------------------------------------

const role = (es: EncSim, e: EnemyState): "hunter" | "kin" | null => foeOf(es.game, e.enemy)?.role ?? null;
/** The hunter as it stands, or null once it has fallen. */
export function hunterOf(es: EncSim): EnemyState | null {
  for (const e of es.enc.enemies) if (e.hp > 0 && role(es, e) === "hunter") return e;
  return null;
}
export const theHunter = (es: EncSim): EnemyUid | null => hunterOf(es)?.uid ?? null;
export const isKin = (es: EncSim, e: EnemyState): boolean => role(es, e) === "kin";
/** The kin standing, left to right. */
export const kinOf = (es: EncSim): readonly EnemyState[] => es.enc.enemies.filter((e) => e.hp > 0 && isKin(es, e));

const UNMARKED: Foe = { growth: 0, tapped: false, blocked: false, stung: 0, dazzled: 0 };
/** What the module keeps of a foe, to read. */
export const foeRead = (s: FallState, uid: EnemyUid): Readonly<Foe> => s.foes[String(uid)] ?? UNMARKED;
/** What the module keeps of a foe, to write. */
export const foeMark = (s: FallState, uid: EnemyUid): Foe => (s.foes[String(uid)] ??= { ...UNMARKED });

/** Its power now: printed, what it has grown, and what has fallen of the bodies it is one of. One that strikes nobody has none. */
export function kinPower(es: EncSim, s: FallState, e: EnemyState): number {
  const { growth, part } = foeRead(s, e.uid);
  const printed = foeOf(es.game, e.enemy)?.power ?? 0;
  return printed + growth + (part === true && printed > 0 ? ownHarder(es, s) : 0);
}
export const kinSize = (es: EncSim, s: FallState, e: EnemyState): number => kinPower(es, s, e) + e.hp;
/** The kin standing, biggest first; of two the same, the leftmost. */
export function kinBySize(es: EncSim, s: FallState): readonly EnemyState[] {
  const kin = kinOf(es);
  return kin.length < 2 ? kin : [...kin].sort((a, b) => kinSize(es, s, b) - kinSize(es, s, a));
}
/** Whether a kin may block a strike now: untapped, not Dazzled, it has not blocked this turn, and it is no part of the hunter. */
export function canBlock(s: FallState, e: EnemyState): boolean {
  const m = foeRead(s, e.uid);
  return e.hp > 0 && m.part !== true && !m.tapped && !m.blocked && m.dazzled === 0;
}

// ---- the rest ----------------------------------------------------------------------------------------------------------

/** Her sources with her stones, and how many give a colour. */
export function sourcesOf(s: FallState, colour?: Colour): number {
  if (colour === undefined) return s.sources.length + s.stones.n;
  const gives = (cs: readonly Colour[]): boolean => cs.includes(colour);
  return s.sources.filter((x) => gives(x.colours)).length + (s.stones.colours ?? []).filter((c) => c === colour).length;
}

/** Creatures gone from the floor, as they last stood: read by the lines that speak of one that has sunk or left. */
const gone = new WeakMap<object, Was>();
/** Keeps a creature as it stands, just before it goes. */
export function keepLast(es: EncSim, s: FallState, x: Body): Was {
  const was = asItStands(es, s, x);
  gone.set(x, was);
  return was;
}
/** A creature's numbers now, or as it last stood. */
export const lastOf = (es: EncSim, s: FallState, x: Body): Was => gone.get(x) ?? asItStands(es, s, x);

function asItStands(es: EncSim, s: FallState, x: Body): Was {
  if (isFoe(x)) return { key: x.enemy, side: "kin", power: kinPower(es, s, x), toughness: Math.max(0, x.hp), growth: foeRead(s, x.uid).growth, card: null };
  return { key: x.key, tier: x.tier, side: "mine", power: powerOf(es, s, x), toughness: toughnessOf(es, s, x), growth: growthOf(s, x), card: x.card };
}
/** A creature as it stands, kept for the lines that read one that has gone. */
export function wasOf(es: EncSim, s: FallState, who: Who): Was {
  const x = "f" in who ? byId(s, who.f) : "e" in who ? (es.enc.enemies.find((e) => (e.uid as number) === who.e) ?? null) : null;
  if (x === null) throw new Error(`${JSON.stringify(who)} is not on the floor`);
  return asItStands(es, s, x);
}

/** The module's `standing`: the cards of the exhausted pile that are on the board and not used up. */
export function fallStanding(_es: EncSim, s: FallState): readonly CardUid[] {
  const out: number[] = [];
  for (const f of [...allMine(s), ...(s.mouth ?? []).flatMap((x) => [x, ...x.guests])]) {
    if (f.card !== null) out.push(f.card);
    out.push(...f.held);
  }
  for (const x of s.sources) out.push(x.card);
  for (const k of s.kept) out.push(k.card);
  for (const a of s.aside) out.push(a.card);
  return out as CardUid[];
}
