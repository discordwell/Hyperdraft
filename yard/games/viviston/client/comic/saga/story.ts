// An act as a story: which of its fights it is about, who turned it, and in which pictures that is told. It says what is
// told and with which numbers; how each picture looks is `direct.ts`, and how they lie on a page `pages.ts`.
//
// The shapes: BY A THREAD, the fight that was nearly the end, told turn by turn to its lowest point, and how it was turned;
// KEPT THEIR KEEP, somebody or something that came aboard, and the fight that was theirs; THE SAME AGAIN, a kind of ship that
// had already cost her blood; A STROLL, an act in which nobody could touch her; and LOST, which is the first one without a
// turn. Two are woven into one where the run did so: whoever came aboard decided the fight that hung by a thread.

import { book } from "../../../content/game.ts";
import type { Observation } from "../../../rules/observe.ts";
import { ROOM_SEEN, type RoomId } from "../../../story/comic/saga.ts";
import { isUpright } from "../chapter/figures.ts";
import { gainOf, happenedIn } from "./events.ts";
import type { Foe, Fought, Log, Turn, Who } from "./log.ts";
import { type Note, boxesOn, cutsIn, foughtIn, restsIn } from "./log.ts";
import { CALM, type Earned, type Joined, THREAD, type Worth, busiest, doneBy, drama, earned, joinedIn, mostIn, ownIn, type Spared, sparedTurn, type Worst, worstIn, worstOf, worstTurn, worth } from "./reckon.ts";

/** One picture. `turn`: the state it is a picture of. */
export type Scene =
  /** `at`: the cubicles her containers stood in. `act`: whose sky it is under. */
  | { readonly s: "opens"; readonly act: number; readonly day: number; /** Null: nobody knows, and then nothing is said of them. */ readonly boxes: number | null; readonly at: readonly number[] }
  | { readonly s: "joins"; readonly act: number; readonly day: number; readonly who: Who; readonly from: string; readonly of?: string }
  /** The ship of a fight comes. */
  | { readonly s: "meets"; readonly day: number; readonly group: string; readonly foes: readonly Foe[]; readonly kind: string; readonly boxes: readonly number[]; /** The last battle of a run that was won begins. */ readonly crown?: true }
  | { readonly s: "before"; readonly day: number; readonly kind: string; readonly n: number }
  /** Another fight of the act that was close, in one picture: how it left her. */
  | { readonly s: "near"; readonly day: number; readonly kind: string; readonly foes: readonly string[]; readonly sole: boolean; readonly turn: Turn }
  /** The hardest blow of the whole act, where no other picture shows it. `only`: nothing else in the act cost anything; `most`: hardly anything; `box`: a container took part of it. `main`: it is the largest picture of an easy act. */
  | { readonly s: "worst"; readonly day: number; readonly by: readonly (readonly [kind: string, times: number])[]; readonly n: number; readonly only: boolean; readonly most?: boolean; readonly box?: boolean; readonly turn: Turn; readonly main?: boolean }
  | { readonly s: "holds"; readonly turn: Turn; readonly kind: string }
  /** One of up to three on the way down; `nth` 0 the first of them. */
  /** So much was to come, and nothing came: `by` whoever or whatever turned it. */
  | { readonly s: "spared"; readonly day: number; readonly group: string; readonly foes: readonly string[]; readonly kind: string; readonly due: number; readonly by: string | null; /** Whose hand broke how many of them, where that was it. */ readonly broke?: readonly [Who, number]; readonly turn: Turn; readonly main?: boolean }
  | { readonly s: "beat"; readonly turn: Turn; readonly kind: string; readonly nth: number; readonly of: number }
  | { readonly s: "lowest"; readonly turn: Turn; readonly kind: string }
  /** The one that turned it, at work. */
  | { readonly s: "earns"; readonly day: number; readonly who: Who; readonly kind: string; readonly turn: Turn | null; readonly act: number; /** It is told on the way to something greater. */ readonly small?: true; /** The ship comes in this same picture: nothing before it has shown the fight. */ readonly meets?: true; /** The hardest blow was in this fight, and by this ship. */ readonly took?: true; readonly main?: boolean; /** They dealt the last blow of it; and that hand had hold of a wreck in it. */ readonly last?: boolean; readonly wreck?: true; /** What they did was one thing: with the ship's own blows, or with what was thrown. */ readonly turned?: true; readonly threw?: string; /** The containers that were thrown at it, the last one last (`crateOf`). */ readonly crates?: readonly number[] }
  | { readonly s: "breaks"; readonly kind: string; readonly by: Who | null; readonly boxes: number; readonly crates?: readonly number[]; readonly many: boolean; readonly act: number; readonly wreck?: true; /** With it the run was won: so many quarters of the city were lit then. */ readonly crown?: { readonly lights: number; readonly boxes: readonly number[]; /** Whatever had hold of it as it broke, and the ships that were still there and ran. */ readonly held?: readonly string[]; /** What was in every hand of hers then. */ readonly hands?: readonly string[]; readonly fled?: readonly string[]; /** Its next blow would have been the end of her. */ readonly last?: true } }
  /** The last battle can be won without breaking the ship: while hands hold what would put them out the lights of the city come on, `lit` of them by then; and when all are lit it is over, and the ship is still there. */
  | { readonly s: "shone"; readonly lit: number; /** So many when it began. */ readonly from: number; readonly kind: string; readonly turn: Turn | null }
  /** What was chosen at a signal, talked over by those who were aboard. */
  | { readonly s: "event"; readonly day: number; readonly id: string; /** Whoever it is about, where they are aboard: with that they are told of. */ readonly who?: Who; readonly room: RoomId; readonly people: readonly string[]; readonly about?: Readonly<Record<string, string>> }
  /** The districts that have risen, so many by then, fire together at the ship over them; `times`: so often in all. */
  | { readonly s: "storm"; readonly lit: number; readonly times: number; readonly kind: string; readonly turn: Turn | null }
  | { readonly s: "allLit"; readonly from: number; readonly kind: string; readonly turn: Turn | null }
  | { readonly s: "cabin"; readonly how: "tossed" | "calm" }
  | { readonly s: "cell"; readonly who: Who; /** The ship, where the picture before is not of it. */ readonly in?: string }
  | { readonly s: "rests"; readonly day: number; readonly days: number }
  | { readonly s: "boss"; readonly day: number; readonly kind: string; readonly group: string; readonly cost: number; /** The hand that did most. */ readonly by: Who | null; /** A container dealt the last blow. */ readonly box: boolean; readonly boxes: number; readonly crates?: readonly number[]; readonly turn: Turn | null; readonly small?: true }
  | { readonly s: "easy"; readonly day: number; readonly foes: readonly string[]; /** The largest of them. */ readonly worst: string; readonly nth: number; readonly of: number; readonly boxes: readonly number[]; /** Which way this act tells it, and all the ships that lie behind her by then. */ readonly way: number; readonly trail: readonly string[]; /** Who had come aboard by then and stands on her back; whether they were let out of this very ship, and whether their rule was called in that fight. */ readonly with?: { readonly who: Who; readonly out: boolean; readonly did?: true } }
  | { readonly s: "sum"; readonly way: number; readonly people: readonly string[]; /** Who came aboard and is on no other picture, and by what way: this is the first that is seen of them. */ readonly guests?: readonly Who[]; readonly by?: readonly string[]; /** Somebody of this act who has been seen before: how life goes on with them. */ readonly seen?: Who; /** Where on her they are: one of her rooms; none: the captain's cabin, or the long passage. */ readonly room?: RoomId; /** Only that: who came aboard and is not told of elsewhere. */ readonly stays?: true }
  | { readonly s: "thrown"; readonly n: number; readonly left: number }
  /** The last ship is broken, and the wounds go on. */
  | { readonly s: "bleeds"; readonly turn: Turn; /** Whose pieces lie about her. */ readonly kind: string }
  /** `took`: in that same turn she had broken it, and it was the last of them that had struck her. */
  | { readonly s: "blow"; readonly turn: Turn; readonly kind: string; readonly took?: true; /** One of its kind she had just broken: this is another. */ readonly other?: true }
  | { readonly s: "waits"; readonly id: string; readonly slots: Readonly<Record<string, string>> };
export type Shape = "thread" | "keep" | "stroll" | "fair" | "lost";
/** What an act was told as: kept with the run, so that its pages are the same when they are read again. */
export type Told = { readonly act: number; /** What was told of this act after she had landed in the city: its last battle. */ readonly landed?: true; /** The day of the battle with which the run was won: it has a page of its own. */ readonly crown?: number; readonly shape: Shape; /** A number of this act's own, for all that may be one way or another. */ readonly seed: number; readonly day: number; readonly scenes: readonly Scene[];
  /** What else was so, for whoever finds the words (`voice.ts`). An act that an older build told has none, and the words that need nothing. */
  readonly facts?: Facts;
  /** The words, by picture, once they are found, and which lines those were: read again it is the same. */
  readonly words?: Readonly<Record<string, readonly string[]>>; readonly lines?: readonly string[] };
/** A fight, as far as words ask for it. `foes`: who was there as it began; `again`: that kind had been met before; `boxes`: containers aboard. */
export type Fact = { readonly day: number; readonly group: string; readonly foes: readonly string[]; readonly blood: number; readonly max: number; readonly low: number; readonly left: number; /** What she had before the last blow of a fight that was lost. */ readonly stood?: number; /** That blow fell in the last turn, or the wound that emptied her was torn in the one before: else she bled to death of what was open for longer. */ readonly struck?: boolean; /** She had a wound open before that last blow. */ readonly torn?: boolean; readonly broke: number; readonly again: boolean; readonly boxes: number | null; /** How many turns it took. */ readonly long?: number; /** Parts that hung together with another hand of hers; and those whose own act was used, on which kind of ship. */ readonly linked?: readonly string[]; readonly used?: readonly (readonly [part: string, on: string])[]; /** Whoever closed a wound in it, and whether there was one at all. */ readonly mended?: readonly Who[]; readonly cut?: true ; /** The ships that struck in it, by their kind, once for each time. */ readonly strikes?: readonly string[] };
/** `met`: the kinds of ship that the pages of the acts before this one have told of; `from`: how each of those who came aboard in this act did, and out of which ship. `start`: containers as the act began; `lights`: those of Viviston, by day; `people`: who came aboard, and when; `scarred`: the act before nearly killed them. */
export type Facts = { readonly start: number | null; readonly lights: readonly (readonly [day: number, lit: number])[]; readonly people: readonly (readonly [id: string, day: number])[]; readonly scarred: boolean; readonly fights: readonly Fact[]; readonly met?: readonly string[]; readonly from?: Readonly<Record<string, string>> };

/** Where containers stand in her, one after another, for a day of which only their number is known. */
const FILLS = [0, 4, 12, 16, 8, 1, 6, 13, 17, 10, 3, 7, 15, 19, 11, 2] as const;
const last = <T,>(all: readonly T[]): T | undefined => all.at(-1);
const threwBoxes = (f: Fought): number => f.threw.filter(([what]) => what === "box").length;
/** The containers that were thrown at this kind of ship, by their numbers, the last one last. */
const cratesAt = (f: Fought, kind: string): { readonly crates?: readonly number[] } => { const all = (f.crates ?? []).flatMap(([no, at]) => (at === kind ? [no] : [])); return all.length === 0 ? {} : { crates: all }; };
/** The state in which most of her hands were on this kind of ship, before the lowest point. */
function gripped(f: Fought, kind: string): Turn | null {
  const on = (t: Turn): number => { const ids = t.foes.filter((q) => q[1] === kind).map((q) => q[0]); return t.hands.filter(([, x]) => x !== null && ids.includes(x)).length; };
  const all = f.turns.slice(0, Math.max(1, f.turns.findIndex((t) => t.blood === f.low))), best = all.reduce<Turn | null>((a, t) => (a === null || on(t) > on(a) ? t : a), null);
  return best !== null && on(best) > 0 ? best : null;
}
/** A turn that cost less than this share of her blood is no step on the way down: "67. 65. 64." told nothing. */
const STEP = 0.07;
/** Up to three turns that led down to the lowest: those that cost most, in their order, each lower than the one before. */
function down(f: Fought, low: Turn): readonly Turn[] {
  const at = f.turns.indexOf(low), before = f.turns.slice(0, at).filter((t) => t.was - t.blood >= STEP * t.max), most = [...before].sort((a, b) => b.was - b.blood - (a.was - a.blood)).slice(0, 3), big = most[0], all = before.filter((t) => most.includes(t));
  // The one that cost most is always among them: the others give way to it.
  return big === undefined ? [] : all.filter((t) => t === big || t.n < big.n === t.blood > big.blood).filter((t, i, some) => t === big || some.slice(0, i).every((q) => q === big || q.blood > t.blood));
}
const lowestOf = (f: Fought): Turn | null => f.turns.reduce<Turn | null>((a, t) => (a === null || t.blood < a.blood ? t : a), null);
/** The kinds of ship that a picture is of. */
export const kindsIn = (x: Scene): readonly string[] => (x.s === "worst" ? x.by.map(([k]) => k) : x.s === "spared" ? [...x.foes, x.kind] : x.s === "easy" ? [x.worst] : "kind" in x ? [x.kind] : []);
/** The kind of ship that this hand had hold of most in a fight: of that one it is told what the hand did (a Wire Net "closed on the Conclave", and had held the Snatcher; one player, 2026-12-27). */
function heldBy(f: Fought, who: Who): string | null {
  const n = new Map<string, number>(); for (const t of f.turns) for (const [card, on] of t.hands) { const kind = `c:${card}` === who ? t.foes.find(([id]) => id === on)?.[1] : undefined; if (kind !== undefined) n.set(kind, (n.get(kind) ?? 0) + 1); }
  return [...n].toSorted((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
/** Whether that hand had hold of a wreck in one of these turns: a Wreck Driver was said to have been loaded with one, and had a container all fight (one player, 2026-12-27). `kind`: while this ship was still there. It is told what the hand did to that one, and was told of a wreck that the hand had only picked up out of what was left of it (another, 2026-12-28). */
export const heldWreck = (turns: readonly Turn[], who: Who | null, kind: string | null): boolean => turns.some((t) => (kind === null || t.foes.some((q) => q[1] === kind)) && t.hands.some(([card, on]) => `c:${card}` === who && on?.startsWith("k") === true));
/** What is told of one day, or of one fight. An act is these, by their days: whoever reads it never goes back in time, and a fight stands there once (main, 2026-12-26, after days had run 2, 6, 8, 6, 8, 11). */
type Block = { readonly day: number; readonly of: readonly Scene[] };
/** All of these had come aboard by then, and what happened later stands after them: Miss Lunt called from a pod at the first stop of an act, and stood behind its last fight, as if she had come after it (a player, 2026-12-28). */
const aboardBy = (who: readonly Joined[]): number => Math.max(...who.map((j) => j.day)) + 0.1;
const inOrder = (blocks: readonly Block[]): readonly Block[] => blocks.toSorted((a, b) => a.day - b.day);
/** A room of hers that the pages of this run have not been in; when they were in all of them, any. */
function roomFor(l: Log, seed: number, not?: RoomId): RoomId {
  const all = (Object.keys(ROOM_SEEN) as RoomId[]).filter((r) => r !== not), been = new Set(l.told.filter((t) => t.act < l.act).flatMap((t) => t.scenes.flatMap((x) => ("room" in x && x.room !== undefined ? [x.room] : [])))), left = all.filter((r) => !been.has(r)), from = left.length > 0 ? left : all; return from[seed % from.length]!;
}
/** Whoever comes aboard in this picture. */
const comesIn = (x: Scene): readonly Who[] => (x.s === "sum" ? (x.guests ?? []) : x.s === "cell" || x.s === "joins" ? [x.who] : x.s === "easy" && x.with?.out === true ? [x.with.who] : []);
/** Nobody stands in a room of hers before the picture that tells how they came aboard: seven of seventeen such pictures had somebody in them who "came aboard" further down on the page (found 2026-12-27). Two of the others, or nobody. */
function inOrderOfComing(scenes: readonly Scene[]): readonly Scene[] {
  return scenes.map((x, i) => { if (x.s !== "event") return x; const later = new Set(scenes.slice(i + 1).flatMap(comesIn)); return { ...x, people: x.people.filter((id) => x.who === `p:${id}` || !later.has(`p:${id}`)).slice(0, 2) }; });
}
/** What happened between the fights: one of it in an act, before the fight of its day, with two of those who were aboard; whoever it is about first, then whom the pages know, then whoever came last. */
function between(l: Log, joined: readonly Joined[], room: RoomId): readonly Block[] {
  const it = happenedIn(l.steps)[0]; if (it === undefined) return [];
  const aboard = joined.filter((j) => j.who.startsWith("p:") && j.day <= it.day).map((j) => j.who.slice(2)).toReversed(), who = [it.about?.["who"], gainOf(it.id)].find((id) => id !== undefined && aboard.includes(id)), met = new Set(l.told.flatMap((t) => t.scenes.flatMap((x) => ("who" in x && x.who !== undefined ? [x.who.slice(2)] : x.s === "easy" && x.with !== undefined ? [x.with.who.slice(2)] : [])))), /* those whom the reader has seen before */ people = [...new Set([...(who === undefined ? [] : [who]), ...aboard.filter((id) => met.has(id)), ...aboard])];
  // It stands before the fight of its day: half a day is only for the order.
  return [{ day: it.day - 0.5, of: [{ s: "event", day: it.day, id: it.id, ...(who === undefined ? {} : { who: `p:${who}` }), room, people, ...(it.about === undefined ? {} : { about: it.about }) }] }];
}
/** The ship a fight is told of: one that was there from the first, for the words that it comes stand under its picture. */
function kindOf(f: Fought): string {
  if (f.rank !== "fight") return f.group; const first = (f.turns[0]?.foes ?? []).toSorted((a, b) => b[3] - a[3]).map((q) => q[1]);
  return [f.last?.kind, worstIn(f)].find((k) => k != null && first.includes(k)) ?? first[0] ?? f.group;
}
/** One early, one in the middle, one late. */
const spread = <T,>(all: readonly T[], n: number): readonly T[] => (all.length <= n ? all : n <= 0 ? [] : n === 1 ? [all[0]!] : Array.from({ length: n }, (_, i) => all[Math.round((i * (all.length - 1)) / (n - 1))]!));

/** Whose doing a turn of it is told as: the ship that the fight is told of, where a quarter of it was that one's; only else another, which has to be let arrive first (30 of 62 such fights had one strike that never came; two readers, 2026-12-27). */
const struckBy = (t: Turn, kind: string): string => { const all = t.cost ?? [], sum = all.reduce((n, [, x]) => n + x, 0), own = all.find(([k]) => k === kind)?.[1] ?? 0; return own > 0 && own >= sum / 4 ? kind : (worstOf(t) ?? kind); };
/** The pictures of a fight that hung by a thread, or was lost: she meets it, holds it, goes down, and is at her lowest. */
function falling(f: Fought): readonly Scene[] {
  // Of a fight that was lost the ship is told of that ended it, where it was there from the first (one in ten named another in the last picture than had come in the first; found 2026-12-27).
  const low = lowestOf(f), first = f.turns[0], ended = f.end === "lost" && low !== null ? worstOf(low) : null, kind = (first?.foes.some((q) => q[1] === ended) === true ? ended : null) ?? worstIn(f) ?? first?.foes[0]?.[1], scenes: Scene[] = []; if (kind === undefined) return scenes;
  scenes.push({ s: "meets", day: f.day, group: f.group, foes: first?.foes ?? [], kind: first?.foes.some((q) => q[1] === kind) === true ? kind : kindOf(f), boxes: first?.boxes ?? [], });
  if (low === null) return scenes;
  const held = gripped(f, kind), steps = down(f, low);
  if (held !== null) scenes.push({ s: "holds", turn: held, kind });
  steps.forEach((turn, nth) => scenes.push({ s: "beat", turn, kind: struckBy(turn, kind), nth, of: steps.length }));
  // Where the last ship was broken by then, that comes first, and this after it (`bleeds`).
  if (f.end !== "lost") { if (low.after !== true) scenes.push({ s: "lowest", turn: low, kind }); }
  else {
    // What she broke with the last of her strength is told before what became of her (his ship was broken in that very turn, and the page had him strike, whole: "it hurt a little"; one player, 2026-12-27).
    const fell = [...(low.fell ?? [])], left = low.foes.map((q) => q[1]).filter((k) => { const i = fell.indexOf(k); if (i >= 0) fell.splice(i, 1); return i < 0; }), /* it may be gone before the turn is ended */ ships = f.turns.flatMap((t) => t.foes), size = (k: string): number => Math.max(0, ...ships.filter((q) => q[1] === k).map((q) => q[3])), large = [...(low.fell ?? [])].toSorted((a, b) => size(b) - size(a))[0], cost = low.cost ?? [], some = cost.reduce((n, [, x]) => n + x, 0) / 4,
      /* Whoever had most to do with it may be gone by then: its missiles were on their way, or it was an old wound. Then it is another that did its share and is still there, or its end is told first (a Lurker struck on the page after it was broken; found 2026-12-27). */ first_ = struckBy(low, kind), by = left.includes(first_) ? first_ : (cost.find(([k, x]) => left.includes(k) && x >= some)?.[0] ?? first_), gone = !left.includes(by),
      ended = f.ends ?? low.ends ?? [], fell_ = large !== undefined && size(large) >= 0.5 * Math.max(...ships.map((q) => q[3])) ? large : gone && ended.some(([k]) => k === by) ? by : undefined;
    if (fell_ !== undefined) scenes.push({ s: "breaks", kind: fell_, by: ended.findLast(([k]) => k === fell_)?.[1] ?? null, boxes: 0, many: (low.fell ?? []).length > 1, act: f.act });
    scenes.push({ s: "blow", turn: low, kind: fell_ !== undefined && gone ? fell_ : by, ...(fell_ === undefined ? {} : gone ? { took: true as const } : by === fell_ && by !== f.group ? { other: true as const } : {}) });
  }
  return scenes;
}

/** The act that this log has written, or as much of it as there is. `end`: how she stands. `waits`: the next act's boss, and what its picture names. `familiar`: the ids of those whom this player has read of in the last few runs (`voice.ts` `metIn`): of ten runs read in a row the same two stood in nine crew pictures, and the same prisoner came out of the same ship in four (main, 2026-12-27). */
export function storyOf(l: Log, end: Observation, starter: ReadonlySet<string>, waits: Extract<Scene, { s: "waits" }> | null, familiar: ReadonlySet<string> = new Set()): Told {
  const every = foughtIn(l.steps, l.act), crown = "at" in end.page && end.page.at === "end" && end.page.won && last(every)?.rank === "boss" ? last(every)! : null, /* the battle with which the run was won is told by itself, after all else */ fights = crown === null ? every : every.slice(0, -1), joined = joinedIn(end, cutsIn(l)), over = last(fights)?.end === "lost", boss = fights.findLast((f) => f.rank === "boss" && f.end === "won") ?? null, seed = (end.city * 31 + end.act * 7 + end.day) >>> 0;
  const main = over ? last(fights)! : fights.reduce<Fought | null>((a, f) => (a === null || drama(f) > drama(a) ? f : a), null), how = main === null ? 0 : drama(main), own = ownIn(end, starter), before = new Set([...l.told.filter((t) => t.act < l.act).flatMap((t) => t.scenes.flatMap((x) => (x.s === "earns" ? [x.who] : []))), /* her own first hands are the heroes of every first act: once in a while is enough */ ...[...familiar].flatMap((id) => (starter.has(id) ? [`c:${id}`] : []))]), /* nobody earned their keep in the fight that was lost */ first_ = earned(over ? fights.slice(0, -1) : fights, joined, starter, { own, told: before }),
    /* Where the same hand dealt the last blow of the fight that the act is about, the end of that ship is its picture, and there is one for somebody else. */ one = first_ !== null && first_.fight === main && !over && how >= CALM && breaksIn(main).by === first_.joined.who ? earned(fights.filter((f) => f !== main), joined, starter, { own, told: new Set([...before, first_.joined.who]) }) : first_;
  const opens = (day: number): readonly Scene[] => { const next = fights.find((x) => x.day >= day), then = next?.day === day ? next : undefined, boxes = then?.boxes ?? boxesOn(l, day); const it: Scene = { s: "opens", act: next?.act ?? l.act, day, boxes, at: then?.at ?? FILLS.slice(0, boxes ?? 0).map((rack, i) => rack + 100 * (i + 1)) }, lit = facts.lights.findLast(([d]) => d <= day)?.[1] ?? 40, low = (next?.blood ?? 1) < (next?.max ?? 1) / 3;
    // At the start, and later where it stands badly or well with her: else it is the same strip for the second time and the third.
    return l.act === 1 || boxes === null || boxes <= 2 || boxes >= 7 || (l.act === 3 && lit <= 8) || low || facts.scarred ? [it] : []; };
  const told = (shape: Shape, from: number, scenes: readonly Scene[]): Told => ({ act: l.act, shape, seed, day: end.day, scenes: [...opens(from), ...inOrderOfComing(scenes), ...(waits === null ? [] : [waits]), ...(crown === null ? [] : crowning(crown, l, end, joined, every))], facts, ...(crown === null ? {} : { crown: crown.day }) });
  const met = [...l.past, ...every], days = l.steps.flatMap((s) => s.notes ?? []).filter((x): x is Extract<Note, { n: "day" }> => x.n === "day"), facts: Facts = {
    start: l.act === 1 ? (days[0]?.boxes ?? null) : (l.days?.at(-1)?.[1] ?? null), lights: [...days.flatMap((d): (readonly [number, number])[] => (d.lights === undefined ? [] : [[d.day, d.lights]])), [end.day, end.lights]],
    people: joined.filter((j) => j.who.startsWith("p:")).map((j) => [j.id, j.day]), scarred: l.past.some((f) => f.act === l.act - 1 && f.low <= f.max / 6),
    met: [...new Set(l.told.flatMap((t) => (t.act < l.act ? t.scenes.flatMap(kindsIn) : [])))], from: Object.fromEntries(joined.filter((j) => j.act === l.act && j.who.startsWith("p:")).map((j) => [j.id, j.from])),
    fights: every.map((f) => ({ day: f.day, group: f.group, long: f.long, foes: f.turns[0]?.foes.map((q) => q[1]) ?? [], blood: f.blood, max: f.max, low: f.low, left: f.left, ...(f.end === "lost" ? { stood: f.turns.at(-1)?.was ?? 0, struck: (f.turns.at(-1)?.hits.length ?? 0) > 0 || f.turns.at(-2)?.hits.some(([, , , blunt]) => blunt === 0) === true, torn: ((f.turns.at(-1)?.hits.length ?? 0) > 0 ? f.turns.at(-1) : f.turns.at(-2))?.open.some((n) => n > 0) === true } : {}), ...(f.linked === undefined ? {} : { linked: f.linked }), ...(f.used === undefined ? {} : { used: f.used }), ...(f.strikes === undefined ? {} : { strikes: f.strikes }), ...((all) => (all.length === 0 ? {} : { mended: all }))(f.did.flatMap(([who, deed, n]) => (deed === "closed" && n > 0 ? [who] : []))), ...(f.turns.some((t) => t.open.some((n) => n > 0) || t.cut.some((n) => n > 0)) ? { cut: true as const } : {}), broke: f.broke.length, again: met.some((q) => q.day < f.day && q.turns[0]?.foes.some((z) => z[1] === kindOf(f)) === true), boxes: f.boxes })),
  };
  /** Whoever came aboard and is in no other picture of the act. */
  const crew = (left: readonly Joined[]): Scene => ({ s: "sum", way: 1, ...(left.length > 3 || (seed % 3 === 0 && left.every((j) => isUpright(j.who.slice(2)))) ? {} : { room: roomFor(l, seed, roomFor(l, seed + 3)) }), people: end.people.map((p) => p.id), guests: left.map((j) => j.who), by: left.map((j) => j.from), stays: true });
  // No fight but the last battle, which has its own page: what was chosen on the way, and who came aboard (it told nothing of such an act; found 2026-12-27).
  if (main === null) { const talk = between(l, joined, roomFor(l, seed + 3)).flatMap((b) => b.of), left = joined.filter((j) => j.act === l.act && j.who.startsWith("p:") && !familiar.has(j.id) && !talk.some((x) => x.s === "event" && x.who === j.who)); return told("fair", Math.min(end.day, ...talk.flatMap((x) => ("day" in x ? [x.day] : [])), ...left.map((j) => j.day)), [...talk, ...(left.length === 0 ? [] : [crew(left)])]); }

  // A stroll: no fight of the act was any trouble, and none took half her blood; nobody strolls who has hardly any. The second one of a run is told another way.
  const strolls = !over && fights.length >= 2 && how < THREAD && fights.every((f) => f.low > (how < CALM ? 0.25 : 0.5) * f.max);
  const worst = worstTurn(fights)!, people = joined.filter((j) => j.act === l.act && j.who.startsWith("p:")), freedFrom = (f: Fought): (typeof people)[number] | undefined => people.findLast((j) => j.day === f.day && (j.from === "hard" || j.from === "boss"));
  const joins = (e: Earned): readonly Block[] => (e.joined.act < l.act || (e.joined.who.startsWith("p:") && familiar.has(e.joined.id)) ? [] : [{ day: e.joined.day, of: [{ s: "joins", act: e.joined.act, day: e.joined.day, who: e.joined.who, from: e.joined.from, ...(e.joined.of === undefined ? {} : { of: e.joined.of }) }] }]);
  const kindFor = (e: Earned): string => (e.fight.rank === "fight" ? (heldBy(e.fight, e.joined.who) ?? kindOf(e.fight)) : kindOf(e.fight));
  // Where the turn that cost most was in the fight in which somebody earned their keep, that one picture says both.
  const earns = (e: Earned): Extract<Scene, { s: "earns" }> => ({ s: "earns", day: e.fight.day, who: e.joined.who, kind: kindFor(e), turn: e.fight.turns.findLast((t) => t.foes.length > 0) ?? null, act: e.fight.act, ...(e.fight.last?.who === e.joined.who ? { last: true } : {}), ...(heldWreck(e.fight.turns, e.joined.who, kindFor(e)) ? { wreck: true as const } : {}), ...(worst !== null && worst.fight === e.fight && !first(e) && (strolls || e.fight !== main) ? { took: true } : {}) });
  // What cost most, before the picture of who earned their keep in that same fight: where it was another ship's doing than the one they had to do with, it was said nowhere ("the hook came in", of a turn on which a Fuse took 21; found 2026-12-27).
  const blow = (more: { readonly main?: boolean } = {}): Scene => ({ s: "worst", day: worst.fight.day, by: worst.by, n: worst.n, only: worst.all === worst.n, ...(worst.most ? { most: true } : {}), ...(worst.box ? { box: true } : {}), turn: worst.turn, ...more }), first = (e: Earned): boolean => worst !== null && worst.fight === e.fight && !worst.by.some(([k]) => k === kindFor(e));
  const quick = (f: Fought): Extract<Scene, { s: "boss" }> => ({ s: "boss", day: f.day, kind: last(f.broke.filter((k) => k === f.group)) ?? worstIn(f) ?? f.group, group: f.group, cost: f.blood - f.left, by: busiest(f), box: f.last?.who === "box", boxes: threwBoxes(f), ...cratesAt(f, last(f.broke.filter((k) => k === f.group)) ?? worstIn(f) ?? f.group), turn: f.turns.at(-1) ?? null });
  const held = (near: Spared, more: { readonly main?: boolean } = {}): Scene => ({ s: "spared", day: near.fight.day, group: near.fight.group, foes: near.foes, kind: near.foes[0] ?? kindOf(near.fight), due: near.due, by: near.by, ...(near.by === "broke" ? brokenIn(near.turn, near.down, near.foes[0]) : {}), turn: near.turn, ...more });
  // Who sat in a ship that has its own picture stands in the open door of a cell right after it.
  const out = (f: Fought): readonly Scene[] => { const j = f.rank === "hard" ? freedFrom(f) : undefined; return j === undefined || familiar.has(j.id) || (who?.joined.who === j.who && who.joined.act === l.act) ? [] : [{ s: "cell", who: j.who, in: f.group }]; };

  // An easy act has one moment and one name in it all the same: what hit her hardest, and whoever did most, of whom it is told how they came aboard. Three first readers missed both (2026-12-26).
  const who = strolls ? (one ?? earned(fights, joined, starter, { easy: true, own, told: before })) : one;
  if (strolls) {
    const way = l.told.filter((t) => t.shape === "stroll").length, came = who !== null && who.joined.act === l.act ? who.joined.day : null, from = came === null ? undefined : fights.find((f) => f.day === came), blocks: Block[] = [];
    // The hardest blow, and the turn on which most was to come and nothing landed, stand beside each other, each at its day, and the rougher one is the larger picture. Of one fight both are told where that is what it was about.
    const else_ = sparedTurn(fights.filter((f) => f !== worst?.fight)), same = worst === null || worst.fight === who?.fight ? null : sparedTurn([{ ...worst.fight, turns: worst.fight.turns.filter((t) => t !== worst.turn) }]), both = same !== null && same.rough >= 1.5 * worst.rough && same.rough >= (else_?.rough ?? 0), near = both ? { ...same, fight: worst.fight } : else_;
    const greater = worst !== null && (near === null || worst.rough >= near.rough), says = near !== null && near.by !== null && who !== null && [near.by, near.by === "broke" ? brokenIn(near.turn, near.down, near.foes[0]).broke?.[0] : null].includes(who.joined.who);
    // Where the ship was broken before it could strike the fight was over, and whoever earned their keep in it did so before.
    const after = (f: Fought): boolean => near?.by === "broke" && who?.fight === f && !says;
    for (const f of new Set([worst?.fight, near?.fight, who?.fight, from])) {
      if (f === undefined) continue; const of: Scene[] = [];
      if (worst?.fight === f && !(who?.fight === f && !first(who))) of.push(blow({ main: greater }));
      if (near?.fight === f && !after(f)) of.splice(of.length > 0 && near.turn.n < worst!.turn.n ? 0 : of.length, 0, held(near, { main: !greater }));
      // Whoever turned that blow has their picture with it.
      if (who?.fight === f && !(says && near?.fight === f)) of.push({ ...earns(who), ...(of.length === 0 ? { meets: true as const } : {}), ...(worst?.fight === f && !first(who) ? { main: greater } : {}) });
      if (near?.fight === f && after(f)) of.push(held(near, { main: !greater }));
      blocks.push({ day: f.day, of: [...of, ...out(f)] });
    }
    if (who !== null) blocks.push(...joins(who));
    const shown = new Set<Fought | undefined>([worst?.fight, near?.fight, who?.fight, from]);
    if (boss !== null && !shown.has(boss)) { shown.add(boss); blocks.push({ day: boss.day, of: [quick(boss)] }); }
    const talk = between(l, joined, roomFor(l, seed + 3)); blocks.push(...talk);
    // The other fights are small pictures, each where its day is. Between how somebody came aboard and how they earned their keep stands only one that let somebody else out. In the others whoever came aboard since stands on her back as it drifts by.
    const others = people.filter((j) => j.who !== who?.joined.who), here = new Set<Who>([worst?.fight, near?.fight, who?.fight, from].flatMap((f) => (f === undefined ? [] : out(f))).concat(talk.flatMap((b) => b.of)).flatMap((x) => ((x.s === "cell" || x.s === "event") && x.who !== undefined ? [x.who] : []))), small = fights.filter((f) => !shown.has(f) && (came === null || f.day < came || f.day > who!.fight.day || freedFrom(f) !== undefined));
    const riders = new Map<Fought, { readonly who: Who; readonly out: boolean; readonly did?: true }>(), letOut = new Set(small.flatMap((f) => { const j = freedFrom(f); if (j !== undefined) riders.set(f, { who: j.who, out: true }); return j === undefined ? [] : [j.who]; }));
    // Whoever did something by their own rule is told where they did it: three readers said that people come aboard and do nothing after (2026-12-27).
    const helped = helpers(small.filter((f) => freedFrom(f) === undefined), joined, new Set(who === null ? [] : [who.joined.who]), l.act);
    for (const [f, j] of helped) if (way % 2 === 0) riders.set(f, { who: j, out: false, did: true });
    // Told the other way she flies on with her doors shut, and nobody stands there.
    if (way % 2 === 0) for (const f of small) { const j = riders.has(f) ? undefined : others.find((x) => !here.has(x.who) && !letOut.has(x.who) && x.day <= f.day && ![...riders.values()].some((q) => q.who === x.who)); if (j !== undefined) riders.set(f, { who: j.who, out: false }); }
    const told_ = [worst?.fight, near?.fight, who?.fight, boss].flatMap((f) => (f == null ? [] : [f])), prisoners = small.flatMap((f): Block[] => { const j = riders.get(f); return j === undefined || !j.out || familiar.has(j.who.slice(2)) ? [] : [{ day: f.day, of: [{ s: "cell", who: j.who }] }]; });
    withWork(blocks, atWork(l, [...new Set(told_)], joined, [...blocks, ...prisoners], l.act));
    // Three at the most, and fewer where there is more to tell; those with a name in them first.
    const news = (f: Fought): boolean => { const j = riders.get(f); return j !== undefined && (j.did === true || !familiar.has(j.who.slice(2))); }, fresh = spread(small.filter(news), 3), named = [...fresh, ...small.filter((f) => riders.has(f) && !news(f)).slice(0, Math.max(0, 1 - fresh.length))], large = blocks.reduce((n, b) => n + b.of.length, 0), rest = spread(small.filter((f) => !riders.has(f)), Math.max(0, 3 - large - named.length)), three = [...named, ...rest].toSorted((a, b) => a.day - b.day), trail: string[] = [];
    three.forEach((f, nth) => {
      const foes = f.broke.length > 0 ? f.broke : [f.group], j = riders.get(f); trail.push(f.rank === "fight" ? (worstIn(f) ?? foes[0]!) : f.group); if (j !== undefined) here.add(j.who);
      blocks.push({ day: f.day, of: [{ s: "easy", day: f.day, foes, worst: f.rank === "fight" ? (worstIn(f) ?? foes[0]!) : f.group, nth, of: three.length, boxes: f.turns[0]?.boxes ?? [], way, trail: trail.slice(-3), ...(j === undefined ? {} : { with: j }) }] });
    });
    const new_ = others.filter((j) => !here.has(j.who) && !familiar.has(j.id)), guests = new_.map((j) => j.who), known = people.filter((j) => here.has(j.who) || j.who === who?.joined.who).at(-1)?.who;
    const pages = inOrder(blocks).flatMap((b) => b.of), from_ = Math.min(fights[0]!.day, ...blocks.map(({ day }) => Math.ceil(day)));
    // One picture of life aboard is enough where nobody new is to be seen in the other; and one with nobody in it whom the page knows follows from nothing on it (ten runs read in a row, 2026-12-27).
    if (guests.length === 0 && (talk.length > 0 || (known === undefined && pages.length >= 3))) return told("stroll", from_, pages);
    const life: Scene = { s: "sum", /* the cabin has room for three */ way: guests.length > 3 ? 1 : way, ...(guests.length > 3 || (seed % 4 === 0 && way === 0 && [...guests, ...(known === undefined ? [] : [known])].every((g) => isUpright(g.slice(2)))) ? {} : { room: roomFor(l, seed, roomFor(l, seed + 3)) }), people: end.people.map((p) => p.id), ...(guests.length === 0 ? (known === undefined ? {} : { seen: known }) : { guests, by: new_.map((j) => j.from) }) }; return told("stroll", from_, guests.length === 0 ? [...pages, life] : inOrder([...blocks, { day: aboardBy(new_), of: [life] }]).flatMap((b) => b.of));
  }

  // The fight that the act is about, from its first picture to its last.
  const kind = worstIn(main), mine = one !== null && one.fight === main ? one : null, was = kind === null || main.rank === "boss" || mine !== null ? null : fights.findLast((f) => f.day < main.day && f.end === "won" && worstIn(f) === kind && f.blood - f.left >= 10) ?? null, freed = freedFrom(main), blocks: Block[] = [];
  const near = (f: Fought): readonly Scene[] => { const turn = lowestOf(f), kind = worstIn(f); return turn === null || kind === null ? [] : [{ s: "near", day: f.day, kind: f.rank === "fight" ? kind : f.group, foes: turn.foes.length === 0 ? [kind] : f.turns[0]!.foes.map((q) => q[1]), sole: f.rank !== "fight" || f.turns[0]!.foes.length === 1, turn }]; };
  const shown = new Set<Fought>([main]), tell = (f: Fought | null | undefined, of: (f: Fought) => readonly Scene[]): void => { if (f !== null && f !== undefined && !shown.has(f)) { shown.add(f); blocks.push({ day: f.day, of: of(f) }); } };
  // Each other fight has one picture, or the two in which somebody earned their keep: whichever of these says most of it.
  const landed = (it: Worst): Scene => ({ s: "worst", day: it.fight.day, by: it.by, n: it.n, only: false, ...(it.box ? { box: true } : {}), turn: it.turn });
  // A fight that was more than somebody's good day is told as that first: as a fall, or by its hardest blow, or as the close call that it was ("This kills you" stood there on two turns, and the page had only the hand that did most; one player, 2026-12-27). And then who earned their keep in it.
  if (one !== null && mine === null) tell(one.fight, (f) => {
    const kind = kindFor(one), fell = drama(f) >= 2.2 && !first(one) ? near(f) : [], call = sparedTurn([f]), hit = worstTurn([f]), calls = call !== null && call.rough >= 2 * CLOSE && /* with that the fight was over */ call.by !== "broke" && call.by !== one.joined.who;
    const comes: Scene = first(one) ? blow() : calls && call.rough >= (hit?.rough ?? 0) ? held(call) : hit !== null && hit.rough >= 2 * CLOSE ? landed(hit) : { s: "meets", day: f.day, group: f.group, foes: f.turns[0]?.foes ?? [], kind: f.turns[0]?.foes.some(([, k]) => k === kind) === true ? kind : kindOf(f), boxes: f.turns[0]?.boxes ?? [] };
    return [...(fell.length > 0 ? fell : [comes]), { ...earns(one), ...(f.day < main.day ? { small: true as const } : {}) }];
  });
  if (worst !== null) tell(worst.fight, (f) => [blow(), ...out(f)]);
  // Another fall of the act; and where the run ended, two of them: the fight that broke her may be the one before the last ("41 blood to 4 in eight turns", and the page went on five days later; found 2026-12-27).
  for (const f of fights.filter((f) => !shown.has(f) && f.rank !== "boss" && drama(f) >= 2.2).toSorted((a, b) => drama(b) - drama(a)).slice(0, over ? 2 : 1)) tell(f, near);
  // The act is about a long fall then, and of its other days the hardest blow and the closest call are told as well, where they were any: of one fight the rougher of the two.
  const blowIn = (all: readonly Fought[]): void => { const it = worst !== null && worst.fight === main ? worstTurn(all) : null; if (it !== null && it.rough >= CLOSE) tell(it.fight, (f) => [landed(it), ...out(f)]); };
  const callIn = (all: readonly Fought[]): void => { const it = blocks.length < 3 ? sparedTurn(all) : null; if (it !== null && it.rough >= CLOSE) tell(it.fight, (f) => [held(it), ...out(f)]); };
  const open = (): readonly Fought[] => fights.filter((f) => !shown.has(f)), more = (f: Fought): boolean => (sparedTurn([f])?.rough ?? 0) > (worstTurn([f])?.rough ?? 0);
  blowIn(open().filter((f) => !more(f))); callIn(open()); blowIn(open());
  if (kind !== null) tell(was, (f) => [{ s: "before", day: f.day, kind, n: f.blood - f.left }]);
  tell(boss, (f) => [quick(f)]);
  withWork(blocks, atWork(l, [...shown].filter((f) => f !== main), joined, blocks, l.act));
  blocks.push({ day: main.day, of: [...falling(main), ...(over ? [] : [...(mine === null ? [] : [earns(mine)]), breaksIn(main), ...bleeds(main), ...(main.low <= main.max / 6 ? [{ s: "cabin", how: "tossed" } as const] : []), ...(freed === undefined || familiar.has(freed.id) || freed.who === one?.joined.who ? [] : [{ s: "cell", who: freed.who, ...(lowestOf(main)?.after === true || main.low <= 0.25 * main.max ? { in: main.group } : {}) } as const])])] });
  if (one !== null) blocks.push(...joins(one));
  const rest = restsIn(l.steps).find((r) => r.day > main.day); if (rest !== undefined && how >= THREAD) blocks.push({ day: rest.day, of: [{ s: "rests", day: rest.day, days: rest.days }] });
  // Whoever else came aboard is seen once at least, at a door of the long passage; at a lost run's end they are all in the pods.
  if (!over && blocks.reduce((n, b) => n + b.of.length, 0) < 11) blocks.push(...between(l, joined, roomFor(l, seed + 3)));
  const told_ = blocks.flatMap((b) => b.of), left = over ? [] : people.filter((j) => !told_.some((x) => (x.s === "joins" || x.s === "cell" || x.s === "earns" || x.s === "event") && x.who === j.who) && !familiar.has(j.id)); if (left.length > 0) blocks.push({ day: aboardBy(left), of: [crew(left)] });
  const all = inOrder(blocks); return told(over ? "lost" : mine !== null ? "keep" : how >= THREAD ? "thread" : "fair", Math.ceil(all[0]!.day), all.flatMap((b) => b.of));
}
/**
 * Somebody whom a picture has shown as they came aboard, at work in one of the fights that are told: "We rescued Ulla Brandt", and then that she earned her keep (the owner,
 * 2026-12-26). It stands beside the picture of that fight, and is what the next one follows from: read in a row, of all pictures not half had to do with one before them (2026-12-27).
 */
function atWork(l: Log, fights: readonly Fought[], joined: readonly Joined[], blocks: readonly Block[], act: number): Block | null {
  const there = blocks.flatMap((b) => b.of.map((x) => ({ x, day: b.day }))), whose = (x: Scene): readonly (Who | undefined)[] => (x.s === "easy" ? [x.with?.who] : x.s === "sum" ? (x.guests ?? []) : "who" in x ? [x.who] : []), has = new Set(there.flatMap(({ x }) => (x.s === "earns" ? [x.who] : x.s === "spared" && x.by !== null ? [x.by] : [])));
  const before = new Set(l.told.filter((t) => t.act < act).flatMap((t) => t.scenes.flatMap(whose))), came = (who: Who, day: number): boolean => before.has(who) || there.some((q) => q.day < day && whose(q.x).includes(who));
  // Whoever has not had their turn in this run goes first.
  const worked = new Set(l.told.filter((t) => t.act < act).flatMap((t) => t.scenes.flatMap((x) => (x.s === "earns" ? [x.who] : [])))), /* the picture before has not told the end of it: "we pulled until it gave", and then Tam stopped its engine (found 2026-12-27) */ goes = fights.filter((f) => !there.some(({ x }) => (x.s === "boss" || (x.s === "spared" && x.by === "broke")) && x.day === f.day)), fits = joined.filter((j) => j.who.startsWith("p:") && !has.has(j.who)).flatMap((j) => goes.filter((f) => f.day > j.day && doneBy(f.did, j.who) > 0 && came(j.who, f.day)).map((f) => [f, j.who, doneBy(f.did, j.who)] as const));
  const at = fits.toSorted((a, b) => Number(worked.has(a[1])) - Number(worked.has(b[1])) || b[2] - a[2])[0]; if (at === undefined) return null;
  const [f, who] = at; return { day: f.day, of: [{ s: "earns", day: f.day, who, kind: kindOf(f), turn: f.turns.findLast((t) => t.foes.length > 0) ?? null, act: f.act, small: true }] };
}
/** That picture goes in with those of its fight, before the cell that was opened after it: "All our hands were busy, and it was still coming" stood beside Colin's cell, and neither ship nor day was named any more (a player, 2026-12-28). */
function withWork(blocks: Block[], work: Block | null): void {
  if (work === null) return;
  const i = blocks.findIndex((b) => b.day === work.day && b.of.some((x) => x.s !== "joins")), of = blocks[i]?.of ?? [], cell = of.findIndex((x) => x.s === "cell"), at = cell < 0 ? of.length : cell; if (i < 0) blocks.push(work); else blocks[i] = { day: work.day, of: [...of.slice(0, at), ...work.of, ...of.slice(at)] };
}
/** From here on (`roughOf`) a blow or a close call is told beside a fight that was worse: 10 blood of a full 70 that it cost, or 40 that never came. */
const CLOSE = 0.02;
/** Who of those aboard did most by their own rule, for up to three of these fights: those first who came aboard in this act, and each of them once. */
function helpers(fights: readonly Fought[], joined: readonly Joined[], not: ReadonlySet<Who>, act: number): ReadonlyMap<Fought, Who> {
  const all = fights.flatMap((f) => {
    return joined.filter((j) => j.who.startsWith("p:") && !not.has(j.who) && j.day < f.day).map((j) => ({ f, j, much: doneBy(f.did, j.who) }));
  }).filter((x) => x.much > 0).toSorted((a, b) => Number(b.j.act === act) - Number(a.j.act === act) || b.much - a.much), out = new Map<Fought, Who>();
  for (const { f, j } of all) if (out.size < 3 && !out.has(f) && ![...out.values()].includes(j.who)) out.set(f, j.who);
  return out;
}
/**
 * The battle with which the run was won, which is always the main scene of its act (ruled on 2026-12-27: it had one picture, and how it was won was told nowhere):
 * how the ship came; the worst of it, and the closest call where that was one as well; whoever did most in it, at work; and how it ended, as it was won: the
 * ship broken, or all forty quarters of the city lit and the ship still there. A calm one is told as calm.
 */
function crowning(f: Fought, l: Log, end: Observation, joined: readonly Joined[], every: readonly Fought[]): readonly Scene[] {
  const first = f.turns[0], turn = last(f.turns) ?? null, force = f.broke.includes(f.group), low = lowestOf(f), hit = worstTurn([f]), call = sparedTurn([f]), act = worstTurn(every);
  const comes: Scene = { s: "meets", day: f.day, group: f.group, foes: first?.foes ?? [], kind: f.group, boxes: first?.boxes ?? [], crown: true }, storms = f.turns.filter((t) => t.storm !== undefined), /* it fired before her first turn, for the lights she had landed with */ opened = f.stormed ?? 0;
  // She fell far, or was nearly gone: then that is told, and how low she was.
  const fell = low !== null && low.after !== true && (f.low <= f.max / 6 || (f.low <= 0.3 * f.max && f.blood - f.low >= 0.25 * f.max));
  const landed = hit === null || hit.n < 3 ? null : { at: hit.turn.n, rough: hit.rough, scene: { s: "worst", day: f.day, by: hit.by, n: hit.n, only: act !== null && act.turn === hit.turn && act.all === hit.n, ...(act !== null && act.turn === hit.turn && act.most ? { most: true } : {}), ...(hit.box ? { box: true } : {}), turn: hit.turn } as Scene };
  const near = call === null || call.by === null ? null : { at: call.turn.n, rough: call.rough, scene: { s: "spared", day: f.day, group: f.group, foes: call.foes, kind: call.foes[0] ?? f.group, due: call.due, by: call.by, ...(call.by === "broke" ? brokenIn(call.turn, call.down, call.foes[0]) : {}), turn: call.turn } as Scene };
  const all = [landed, near].flatMap((x) => (x === null ? [] : [x])).toSorted((a, b) => b.rough - a.rough), worst = (fell ? all.filter((x) => x === landed && hit!.turn !== low) : all.slice(0, force && storms.length + opened === 0 ? 2 : 1)).toSorted((a, b) => a.at - b.at).map((x) => x.scene);
  // Five pictures at the most.
  // Where her wounds took her to her lowest after the ship had broken, that is the worst of it.
  const told = bleeds(f).length > 0 && force ? [] : force || !fell ? worst : [];
  const spoken = told.flatMap((x) => (x.s === "spared" ? [x.by, x.broke?.[0]] : [])).flatMap((x) => (x === null || x === undefined ? [] : [x]));
  // Who had the last hold of it: of Appeal it is whoever broke the last ship that it let out.
  // Of the whole battle, and not of its last turn: what broke after it had the page in the place of the one that did it (one player, 2026-12-27).
  const ends = f.ends ?? turn?.ends ?? [], at = ends.findLastIndex(([k]) => k === f.group), by = at < 0 ? (f.last?.kind === f.group ? f.last.who : null) : ((f.group === "appeal" ? ends[at - 1]?.[1] : undefined) ?? ends[at]![1]), /* a hand that never had hold of it did nothing to it, however much it did to the others (one player, 2026-12-27) */ touched = (who: Who): boolean => f.group === "appeal" || f.held?.some((c) => `c:${c}` === who) === true || (f.feats ?? []).some((x) => x.who === who && (x.on === f.group || /* it threw that very ship at others, and so had hold of it: two broke by it, and nobody told of it (2026-12-28) */ x.threw === f.group)) || f.turns.some((t) => t.hands.some(([card, on]) => `c:${card}` === who && t.foes.some(([id, kind]) => id === on && kind === f.group))),
    far = f.did.flatMap(([who]) => (who.startsWith("c:") && !touched(who) ? [who] : [])), top = mostIn(f, end.deck, [...spoken, ...far]) ?? mostIn(f, end.deck, far), /* whoever ends it has that picture; this one is somebody else's, where anybody did nearly as much */ next = force && top?.who === by ? mostIn(f, end.deck, [...spoken, ...far, by]) : null, much = next !== null && next.how >= 0.5 * top!.how ? next : top,
    /* The greatest single thing that was done to it goes before whoever did most in all: his own blade turned on him, a wreck, a container, one blow. "It was the thing I was proudest of", and it was not in it (one player, 2026-12-27). */
    whole = Math.max(1, ...f.turns.flatMap((t) => t.foes.flatMap(([, kind, , max]) => (kind === f.group ? [max] : [])))), feat = (f.feats ?? []).filter((x) => (x.on === f.group || f.group === "appeal") && x.n >= whole / 6 && !spoken.includes(x.who) && (x.who !== by || x.turned === true || x.threw !== undefined)).toSorted((a, b) => b.n - a.n)[0], most = feat ?? much;
  const did: readonly Scene[] = most === null ? [] : [{ s: "earns", day: f.day, who: most.who, kind: /* of what Appeal lets out it is that ship */ feat?.on ?? f.group, turn: f.turns.findLast((t) => t.foes.length > 0) ?? null, act: f.act, ...(by === most.who ? { last: true } : {}), ...(feat?.turned === true ? { turned: true as const } : {}), ...(feat?.threw === undefined ? {} : { threw: feat.threw, ...cratesAt(f, feat.on) }), ...(heldWreck(f.turns, most.who, feat?.on ?? f.group) ? { wreck: true as const } : {}) }];
  const lit = f.turns.map((t) => t.lights).filter((n) => n !== undefined), mid = lit[Math.floor((lit.length - 1) * 0.65)] ?? 30, from = l.came?.lights.after ?? lit[0] ?? 20;
  const fires: Scene | null = storms.length === 0 ? null : { s: "storm", lit: storms.at(-1)!.storm!, times: storms.length + Math.round(opened / 10), kind: f.group, turn: storms.at(-1)! };
  // What it only did as the battle began stands there.
  const greets: readonly Scene[] = fires !== null || opened === 0 ? [] : [{ s: "storm", lit: Math.max(opened, from), times: 1, kind: f.group, turn: first ?? null }];
  const over: readonly Scene[] = force ? [/* where the city ended it, the picture of that end has it firing */ ...(fires === null || by === "storm" ? [] : [fires]), { s: "breaks", kind: f.group, by, boxes: threwBoxes(f), ...cratesAt(f, f.group), many: f.broke.length > 1, act: f.act, ...(heldWreck(f.turns, by, f.group) ? { wreck: true as const } : {}), crown: { lights: end.lights, boxes: turn?.boxes ?? [], /* and whoever threw it at others had hold of it until then */ ...((all) => (all.length === 0 ? {} : { held: all }))([...(f.held ?? []), ...(f.feats ?? []).flatMap((x) => (x.threw === f.group && x.who.startsWith("c:") ? [x.who.slice(2)] : []))]), ...(f.hands === undefined ? {} : { hands: f.hands }), ...(f.fled === undefined ? {} : { fled: f.fled }), ...((f.loomed ?? turn?.loomed?.[0] ?? 0) >= (f.loomed === undefined ? (turn?.was ?? f.left) : f.left) ? { last: true as const } : {}) } }, ...bleeds(f)] : [...(fires !== null ? [fires] : greets.length > 0 && (told.length > 0 || fell) ? [] : [{ s: "shone", lit: Math.max(8, Math.min(36, mid)), from, kind: f.group, turn } as const]), { s: "allLit", from, kind: f.group, turn }];
  // Where the city fired too, and she fell far, her lowest says how bad it was: the hardest blow beside it would be a sixth picture (found 2026-12-27).
  const all_: readonly Scene[] = [comes, ...greets, ...(fell && greets.length + told.length + did.length + over.length > 3 ? [] : told), ...(fell ? [{ s: "lowest", turn: low, kind: struckBy(low, f.group) } as const] : []), ...did, ...over];
  // Whoever else did something by their own rule has a picture of their own, where there is room for one: two thoughts in one picture take from each other.
  const helped = helpers([f], joined, new Set([...(most === null ? [] : [most.who]), ...spoken]), l.act).get(f), at_ = all_.findIndex((x) => x.s === "earns") + 1;
  return helped === undefined || at_ === 0 || all_.length > 4 ? all_ : [...all_.slice(0, at_), { s: "earns", day: f.day, who: helped, kind: f.group, turn: turn, act: f.act }, ...all_.slice(at_)];
}
/** An act as it is read with the landing in the city between its pages: what came before that day, and the last battle. */
export function atLanding(told: Told, day: number): readonly [Told | null, Told] {
  const at = told.scenes.findIndex((x) => "day" in x && x.s !== "opens" && (x.day >= day || (x.s === "meets" && x.crown === true))); if (at < 0) return [told, { ...told, landed: true, scenes: [] }];
  const before = told.scenes.slice(0, at), met = new Set(before.flatMap((x): readonly (Who | undefined)[] => ("who" in x ? [x.who] : x.s === "easy" ? [x.with?.who] : [])));
  const facts = told.facts === undefined ? {} : { facts: { ...told.facts, met: [...new Set([...(told.facts.met ?? []), ...before.flatMap(kindsIn)])], from: Object.fromEntries(Object.entries(told.facts.from ?? {}).filter(([id]) => !met.has(`p:${id}`))) } };
  const { crown: _, ...act } = told; return [before.some((x) => x.s !== "opens") ? { ...act, shape: "fair", scenes: before } : null, { ...told, ...facts, landed: true, shape: told.shape === "lost" ? "lost" : "fair", day, scenes: told.scenes.slice(at) }];
}
/** Her lowest, where that was after the last ship had broken. */
const bleeds = (f: Fought): readonly Scene[] => { const low = lowestOf(f); return low === null || low.after !== true ? [] : [{ s: "bleeds", turn: low, kind: last(f.broke) ?? worstIn(f) ?? f.group }]; };
/** The end of the ship that the fight was told of, where it broke at her lowest or later; else of the last one. Who did it is only said where that is known. */
function breaksIn(f: Fought): Extract<Scene, { s: "breaks" }> {
  const low = f.turns.indexOf(lowestOf(f)!), told = falling(f).flatMap((x) => (x.s === "holds" || x.s === "lowest" ? [x.kind] : []))[0], turn = f.last?.kind === told ? undefined : f.turns.findLast((t, i) => i >= low && t.fell?.includes(told ?? "") === true), did = (turn?.did ?? []).filter(([, deed]) => deed === "broke"), ended = turn?.ends?.findLast(([k]) => k === told);
  const it = turn === undefined ? { kind: f.last?.kind ?? last(f.broke) ?? f.group, by: f.last?.who ?? null } : { kind: told!, by: ended !== undefined ? ended[1] : did.length === 1 ? did[0]![0] : null };
  return { s: "breaks", ...it, boxes: threwBoxes(f), ...cratesAt(f, it.kind), many: f.broke.length > 1, act: f.act, ...(heldWreck(f.turns, it.by, it.kind) ? { wreck: true as const } : {}) };
}
/** Whose hand broke the ship that this is told of, or at which ship it was thrown, and how many broke of those that would have struck. In a run that an older build wrote down, whoever broke most. */
function brokenIn(t: Turn, down: number, kind?: string): { readonly broke?: readonly [Who, number] } {
  const who = t.ends !== undefined ? (t.ends.findLast(([k]) => k === kind) ?? t.ends.at(-1))?.[1] : (t.did ?? []).filter(([, deed]) => deed === "broke").toSorted((x, y) => y[2] - x[2])[0]?.[0]; return who == null || who === "box" || who === "ship" || who === "storm" ? {} : { broke: [who, down] };
}

/** Whom the next act ends with, and what she is known by there: to one of them those ships come back that cost her most, and not every ship does (rules/reckon.ts `comesBack`). */
export function waitsFor(end: Observation): Extract<Scene, { s: "waits" }> | null {
  const id = end.bosses[end.act] ?? null, worst = Object.entries(Object.entries(end.cost).reduce<Record<string, number>>((all, [kind, n]) => { const as = book.foes[kind as keyof typeof book.foes]?.back; return as === undefined ? all : { ...all, [as]: (all[as] ?? 0) + n }; }, {})).sort((a, b) => b[1] - a[1])[0], mine = end.deck.findLast((c) => c.from !== "start");
  return id === null ? null : { s: "waits", id, slots: { ...(worst === undefined ? {} : { foe: worst[0] }), ...(mine === undefined ? {} : { a: mine.id }) } };
}
