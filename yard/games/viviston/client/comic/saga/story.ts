// An act as a story: which of its fights it is about, who turned it, and in which pictures that is told. It says what is
// told and with which numbers; how each picture looks is `direct.ts`, and how they lie on a page `pages.ts`.
//
// The shapes: BY A THREAD, the fight that was nearly the end, told turn by turn to its lowest point, and how it was turned;
// KEPT THEIR KEEP, somebody or something that came aboard, and the fight that was theirs; THE SAME AGAIN, a kind of ship that
// had already cost her blood; A STROLL, an act in which nobody could touch her; and LOST, which is the first one without a
// turn. Two are woven into one where the run did so: whoever came aboard decided the fight that hung by a thread.

import { book } from "../../../content/game.ts";
import type { Observation } from "../../../rules/observe.ts";
import type { Foe, Fought, Log, Turn, Who } from "./log.ts";
import { type Note, boxesOn, cutsIn, foughtIn, restsIn } from "./log.ts";
import { CALM, type Earned, THREAD, type Worth, busiest, drama, earned, joinedIn, sparedTurn, worstIn, worstOf, worstTurn, worth } from "./reckon.ts";

/** One picture. `turn`: the state it is a picture of. */
export type Scene =
  /** `at`: the cubicles her containers stood in. `act`: whose sky it is under. */
  | { readonly s: "opens"; readonly act: number; readonly day: number; /** Null: nobody knows, and then nothing is said of them. */ readonly boxes: number | null; readonly at: readonly number[] }
  | { readonly s: "joins"; readonly act: number; readonly day: number; readonly who: Who; readonly from: string; readonly of?: string }
  /** The ship of a fight comes. */
  | { readonly s: "meets"; readonly day: number; readonly group: string; readonly foes: readonly Foe[]; readonly kind: string; readonly boxes: readonly number[] }
  | { readonly s: "before"; readonly day: number; readonly kind: string; readonly n: number }
  /** Another fight of the act that was close, in one picture: how it left her. */
  | { readonly s: "near"; readonly day: number; readonly kind: string; readonly foes: readonly string[]; readonly sole: boolean; readonly turn: Turn }
  /** The turn that cost most in the whole act, where no other picture shows it. `only`: nothing else in the act cost anything. */
  | { readonly s: "worst"; readonly day: number; readonly by: readonly (readonly [kind: string, times: number])[]; readonly n: number; readonly only: boolean; readonly turn: Turn }
  | { readonly s: "holds"; readonly turn: Turn; readonly kind: string }
  /** One of up to three on the way down; `nth` 0 the first of them. */
  /** So much was to come, and nothing came: `by` whoever or whatever turned it. */
  | { readonly s: "spared"; readonly day: number; readonly group: string; readonly foes: readonly string[]; readonly kind: string; readonly due: number; readonly by: string | null; /** Whose hand broke how many of them, where that was it. */ readonly broke?: readonly [Who, number]; readonly turn: Turn }
  | { readonly s: "beat"; readonly turn: Turn; readonly kind: string; readonly nth: number; readonly of: number }
  | { readonly s: "lowest"; readonly turn: Turn; readonly kind: string }
  /** The one that turned it, at work. */
  | { readonly s: "earns"; readonly day: number; readonly who: Who; readonly kind: string; readonly turn: Turn | null; readonly act: number; /** It is told on the way to something greater. */ readonly small?: true; /** The ship comes in this same picture: nothing before it has shown the fight. */ readonly meets?: true; /** The turn that cost most was in this fight. */ readonly took?: true }
  | { readonly s: "breaks"; readonly kind: string; readonly by: Who | null; readonly boxes: number; readonly many: boolean; readonly act: number }
  | { readonly s: "cabin"; readonly how: "tossed" | "calm" }
  | { readonly s: "cell"; readonly who: Who; /** The ship, where the picture before is not of it. */ readonly in?: string }
  | { readonly s: "rests"; readonly day: number; readonly days: number }
  | { readonly s: "boss"; readonly day: number; readonly kind: string; readonly group: string; readonly cost: number; /** The hand that did most. */ readonly by: Who | null; /** A container dealt the last blow. */ readonly box: boolean; readonly boxes: number; readonly turn: Turn | null; readonly small?: true }
  | { readonly s: "easy"; readonly day: number; readonly foes: readonly string[]; /** The largest of them. */ readonly worst: string; readonly nth: number; readonly of: number; readonly boxes: readonly number[]; /** Which way this act tells it, and all the ships that lie behind her by then. */ readonly way: number; readonly trail: readonly string[]; /** Who had come aboard by then and stands on her back; and whether they were let out of this very ship. */ readonly with?: { readonly who: Who; readonly out: boolean } }
  | { readonly s: "sum"; readonly way: number; readonly people: readonly string[]; /** Who came aboard and is on no other picture, and by what way: this is the first that is seen of them. */ readonly guests?: readonly Who[]; readonly by?: readonly string[]; /** Somebody of this act who has been seen before: how life goes on with them. */ readonly seen?: Who; /** Only that: who came aboard and is not told of elsewhere. */ readonly stays?: true }
  | { readonly s: "thrown"; readonly n: number; readonly left: number }
  /** The last ship is broken, and the wounds go on. */
  | { readonly s: "bleeds"; readonly turn: Turn; /** Whose pieces lie about her. */ readonly kind: string }
  | { readonly s: "blow"; readonly turn: Turn; readonly kind: string }
  | { readonly s: "waits"; readonly id: string; readonly slots: Readonly<Record<string, string>> };
export type Shape = "thread" | "keep" | "stroll" | "fair" | "lost";
/** What an act was told as: kept with the run, so that its pages are the same when they are read again. */
export type Told = { readonly act: number; readonly shape: Shape; /** A number of this act's own, for all that may be one way or another. */ readonly seed: number; readonly day: number; readonly scenes: readonly Scene[];
  /** What else was so, for whoever finds the words (`voice.ts`). An act that an older build told has none, and the words that need nothing. */
  readonly facts?: Facts;
  /** The words, by picture, once they are found, and which lines those were: read again it is the same. */
  readonly words?: Readonly<Record<string, readonly string[]>>; readonly lines?: readonly string[] };
/** A fight, as far as words ask for it. `foes`: who was there as it began; `again`: that kind had been met before; `boxes`: containers aboard. */
export type Fact = { readonly day: number; readonly group: string; readonly foes: readonly string[]; readonly blood: number; readonly max: number; readonly low: number; readonly left: number; /** What she had before the last blow of a fight that was lost. */ readonly stood?: number; /** That blow fell in the last turn, or the wound that emptied her was torn in the one before: else she bled to death of what was open for longer. */ readonly struck?: boolean; /** She had a wound open before that last blow. */ readonly torn?: boolean; readonly broke: number; readonly again: boolean; readonly boxes: number | null };
/** `start`: containers as the act began; `lights`: those of Viviston, by day; `people`: who came aboard, and when; `scarred`: the act before nearly killed them. */
export type Facts = { readonly start: number | null; readonly lights: readonly (readonly [day: number, lit: number])[]; readonly people: readonly (readonly [id: string, day: number])[]; readonly scarred: boolean; readonly fights: readonly Fact[] };

/** Where containers stand in her, one after another, for a day of which only their number is known. */
const FILLS = [0, 4, 12, 16, 8, 1, 6, 13, 17, 10, 3, 7, 15, 19, 11, 2] as const;
const last = <T,>(all: readonly T[]): T | undefined => all.at(-1);
const threwBoxes = (f: Fought): number => f.threw.filter(([what]) => what === "box").length;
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
/** What is told of one day, or of one fight. An act is these, by their days: whoever reads it never goes back in time, and a fight stands there once (main, 2026-12-26, after days had run 2, 6, 8, 6, 8, 11). */
type Block = { readonly day: number; readonly of: readonly Scene[] };
const inOrder = (blocks: readonly Block[]): readonly Block[] => blocks.toSorted((a, b) => a.day - b.day);
/** The ship a fight is told of: one that was there from the first, for the words that it comes stand under its picture. */
function kindOf(f: Fought): string {
  if (f.rank !== "fight") return f.group; const first = (f.turns[0]?.foes ?? []).toSorted((a, b) => b[3] - a[3]).map((q) => q[1]);
  return [f.last?.kind, worstIn(f)].find((k) => k != null && first.includes(k)) ?? first[0] ?? f.group;
}
/** One early, one in the middle, one late. */
const spread = <T,>(all: readonly T[], n: number): readonly T[] => (all.length <= n ? all : n <= 0 ? [] : n === 1 ? [all[0]!] : Array.from({ length: n }, (_, i) => all[Math.round((i * (all.length - 1)) / (n - 1))]!));

/** The pictures of a fight that hung by a thread, or was lost: she meets it, holds it, goes down, and is at her lowest. */
function falling(f: Fought): readonly Scene[] {
  // Of a fight that was lost the ship is told of that ended it, where it was there from the first (one in ten named another in the last picture than had come in the first; found 2026-12-27).
  const low = lowestOf(f), first = f.turns[0], ended = f.end === "lost" && low !== null ? worstOf(low) : null, kind = (first?.foes.some((q) => q[1] === ended) === true ? ended : null) ?? worstIn(f) ?? first?.foes[0]?.[1], scenes: Scene[] = []; if (kind === undefined) return scenes;
  scenes.push({ s: "meets", day: f.day, group: f.group, foes: first?.foes ?? [], kind: first?.foes.some((q) => q[1] === kind) === true ? kind : kindOf(f), boxes: first?.boxes ?? [], });
  if (low === null) return scenes;
  const held = gripped(f, kind), steps = down(f, low);
  if (held !== null) scenes.push({ s: "holds", turn: held, kind });
  steps.forEach((turn, nth) => scenes.push({ s: "beat", turn, kind: worstOf(turn) ?? kind, nth, of: steps.length }));
  // Where the last ship was broken by then, that comes first, and this after it (`bleeds`).
  if (f.end !== "lost") { if (low.after !== true) scenes.push({ s: "lowest", turn: low, kind }); }
  else scenes.push({ s: "blow", turn: low, kind: worstOf(low) ?? kind });
  return scenes;
}

/** The act that this log has written, or as much of it as there is. `end`: how she stands. `waits`: the next act's boss, and what its picture names. */
export function storyOf(l: Log, end: Observation, starter: ReadonlySet<string>, waits: Extract<Scene, { s: "waits" }> | null): Told {
  const fights = foughtIn(l.steps, l.act), joined = joinedIn(end, cutsIn(l)), over = last(fights)?.end === "lost", boss = fights.findLast((f) => f.rank === "boss" && f.end === "won") ?? null, seed = (end.city * 31 + end.act * 7 + end.day) >>> 0;
  const main = over ? last(fights)! : fights.reduce<Fought | null>((a, f) => (a === null || drama(f) > drama(a) ? f : a), null), how = main === null ? 0 : drama(main), /* nobody earned their keep in the fight that was lost */ one = earned(over ? fights.slice(0, -1) : fights, joined, starter);
  const opens = (day: number): Scene => { const next = fights.find((x) => x.day >= day), then = next?.day === day ? next : undefined, boxes = then?.boxes ?? boxesOn(l, day); return { s: "opens", act: next?.act ?? l.act, day, boxes, at: then?.at ?? FILLS.slice(0, boxes ?? 0).map((rack, i) => rack + 100 * (i + 1)) }; };
  const told = (shape: Shape, from: number, scenes: readonly Scene[]): Told => ({ act: l.act, shape, seed, day: end.day, scenes: [opens(from), ...scenes, ...(waits === null ? [] : [waits])], facts });
  const met = [...l.past, ...fights], days = l.steps.flatMap((s) => s.notes ?? []).filter((x): x is Extract<Note, { n: "day" }> => x.n === "day"), facts: Facts = {
    start: l.act === 1 ? (days[0]?.boxes ?? null) : (l.days?.at(-1)?.[1] ?? null), lights: [...days.flatMap((d): (readonly [number, number])[] => (d.lights === undefined ? [] : [[d.day, d.lights]])), [end.day, end.lights]],
    people: joined.filter((j) => j.who.startsWith("p:")).map((j) => [j.id, j.day]), scarred: l.past.some((f) => f.act === l.act - 1 && f.low <= f.max / 6),
    fights: fights.map((f) => ({ day: f.day, group: f.group, foes: f.turns[0]?.foes.map((q) => q[1]) ?? [], blood: f.blood, max: f.max, low: f.low, left: f.left, ...(f.end === "lost" ? { stood: f.turns.at(-1)?.was ?? 0, struck: (f.turns.at(-1)?.hits.length ?? 0) > 0 || f.turns.at(-2)?.hits.some(([, , , blunt]) => blunt === 0) === true, torn: ((f.turns.at(-1)?.hits.length ?? 0) > 0 ? f.turns.at(-1) : f.turns.at(-2))?.open.some((n) => n > 0) === true } : {}), broke: f.broke.length, again: met.some((q) => q.day < f.day && q.turns[0]?.foes.some((z) => z[1] === kindOf(f)) === true), boxes: f.boxes })),
  };
  if (main === null) return told("fair", end.day, []);

  // A stroll: no fight of the act was any trouble, and none took half her blood. The second one of a run is told another way.
  const strolls = !over && fights.length >= 2 && (how < CALM || (how < THREAD && fights.every((f) => f.low > 0.5 * f.max)));
  const worst = worstTurn(fights)!, people = joined.filter((j) => j.act === l.act && j.who.startsWith("p:")), freedFrom = (f: Fought): (typeof people)[number] | undefined => people.findLast((j) => j.day === f.day && (j.from === "hard" || j.from === "boss"));
  const joins = (e: Earned): readonly Block[] => (e.joined.act < l.act ? [] : [{ day: e.joined.day, of: [{ s: "joins", act: e.joined.act, day: e.joined.day, who: e.joined.who, from: e.joined.from, ...(e.joined.of === undefined ? {} : { of: e.joined.of }) }] }]);
  // Where the turn that cost most was in the fight in which somebody earned their keep, that one picture says both.
  const earns = (e: Earned): Extract<Scene, { s: "earns" }> => ({ s: "earns", day: e.fight.day, who: e.joined.who, kind: kindOf(e.fight), turn: e.fight.turns.findLast((t) => t.foes.length > 0) ?? null, act: e.fight.act, ...(worst !== null && worst.fight === e.fight && !first(e) && (strolls || e.fight !== main) ? { took: true } : {}) });
  // What cost most, before the picture of who earned their keep in that same fight: where it was another ship's doing than the one they had to do with, it was said nowhere ("the hook came in", of a turn on which a Fuse took 21; found 2026-12-27).
  const blow = (): Scene => ({ s: "worst", day: worst.fight.day, by: worst.by, n: worst.n, only: worst.all === worst.n, turn: worst.turn }), first = (e: Earned): boolean => worst !== null && worst.fight === e.fight && !worst.by.some(([k]) => k === kindOf(e.fight));
  const quick = (f: Fought): Extract<Scene, { s: "boss" }> => ({ s: "boss", day: f.day, kind: last(f.broke.filter((k) => k === f.group)) ?? worstIn(f) ?? f.group, group: f.group, cost: f.blood - f.left, by: busiest(f), box: f.last?.who === "box", boxes: threwBoxes(f), turn: f.turns.at(-1) ?? null });
  const hit = (): Block => ({ day: worst.fight.day, of: [blow(), ...out(worst.fight)] });
  // Who sat in a ship that has its own picture stands in the open door of a cell right after it.
  const out = (f: Fought): readonly Scene[] => { const j = f.rank === "hard" ? freedFrom(f) : undefined; return j === undefined || (who?.joined.who === j.who && who.joined.act === l.act) ? [] : [{ s: "cell", who: j.who, in: f.group }]; };

  // An easy act has one moment and one name in it all the same: what hit her hardest, and whoever did most, of whom it is told how they came aboard. Three first readers missed both (2026-12-26).
  const who = strolls ? (one ?? earned(fights, joined, starter, true)) : one;
  if (strolls) {
    const way = l.told.filter((t) => t.shape === "stroll").length, near = sparedTurn(fights.filter((f) => f !== worst?.fight && f !== who?.fight)), came = who !== null && who.joined.act === l.act ? who.joined.day : null, from = came === null ? undefined : fights.find((f) => f.day === came), blocks: Block[] = [];
    if (worst !== null && worst.fight !== who?.fight) blocks.push(hit());
    if (near !== null) blocks.push({ day: near.fight.day, of: [{ s: "spared", day: near.fight.day, group: near.fight.group, foes: near.foes, kind: near.foes[0] ?? kindOf(near.fight), due: near.due, by: near.by, ...(near.by === "broke" ? brokenIn(near.turn, near.down) : {}), turn: near.turn }, ...out(near.fight)] });
    if (who !== null) blocks.push(...joins(who), { day: who.fight.day, of: [...(first(who) ? [blow(), earns(who)] : [{ ...earns(who), meets: true as const }]), ...(who.fight === from ? [] : out(who.fight))] });
    if (from !== undefined && ![worst?.fight, near?.fight].includes(from)) blocks.push({ day: from.day, of: out(from) });
    const shown = new Set<Fought | undefined>([worst?.fight, near?.fight, who?.fight, from]);
    if (boss !== null && !shown.has(boss)) { shown.add(boss); blocks.push({ day: boss.day, of: [quick(boss)] }); }
    // The other fights are small pictures, each where its day is. Between how somebody came aboard and how they earned their keep stands only one that let somebody else out. In the others whoever came aboard since stands on her back as it drifts by.
    const others = people.filter((j) => j.who !== who?.joined.who), here = new Set<Who>([worst?.fight, near?.fight, who?.fight, from].flatMap((f) => (f === undefined ? [] : out(f))).flatMap((x) => (x.s === "cell" ? [x.who] : []))), small = fights.filter((f) => !shown.has(f) && (came === null || f.day < came || f.day > who!.fight.day || freedFrom(f) !== undefined));
    const riders = new Map<Fought, { readonly who: Who; readonly out: boolean }>(), letOut = new Set(small.flatMap((f) => { const j = freedFrom(f); if (j !== undefined) riders.set(f, { who: j.who, out: true }); return j === undefined ? [] : [j.who]; }));
    // Told the other way she flies on with her doors shut, and nobody stands there.
    if (way % 2 === 0) for (const f of small) { const j = riders.has(f) ? undefined : others.find((x) => !here.has(x.who) && !letOut.has(x.who) && x.day <= f.day && ![...riders.values()].some((q) => q.who === x.who)); if (j !== undefined) riders.set(f, { who: j.who, out: false }); }
    // Three at the most, and fewer where there is more to tell; those with a name in them first.
    const named = spread(small.filter((f) => riders.has(f)), 3), large = blocks.reduce((n, b) => n + b.of.length, 0), rest = spread(small.filter((f) => !riders.has(f)), Math.max(0, Math.min(3 - named.length, 5 - large - named.length))), three = [...named, ...rest].toSorted((a, b) => a.day - b.day), trail: string[] = [];
    three.forEach((f, nth) => {
      const foes = f.broke.length > 0 ? f.broke : [f.group], j = riders.get(f); trail.push(f.rank === "fight" ? (worstIn(f) ?? foes[0]!) : f.group); if (j !== undefined) here.add(j.who);
      blocks.push({ day: f.day, of: [{ s: "easy", day: f.day, foes, worst: f.rank === "fight" ? (worstIn(f) ?? foes[0]!) : f.group, nth, of: three.length, boxes: f.turns[0]?.boxes ?? [], way, trail: trail.slice(-3), ...(j === undefined ? {} : { with: j }) }] });
    });
    const new_ = others.filter((j) => !here.has(j.who)), guests = new_.map((j) => j.who), known = people.filter((j) => here.has(j.who) || j.who === who?.joined.who).at(-1)?.who;
    return told("stroll", Math.min(fights[0]!.day, ...blocks.map((b) => b.day)), [...inOrder(blocks).flatMap((b) => b.of), { s: "sum", /* the cabin has room for three */ way: guests.length > 3 ? 1 : way, people: end.people.map((p) => p.id), ...(guests.length === 0 ? (known === undefined ? {} : { seen: known }) : { guests, by: new_.map((j) => j.from) }) }]);
  }

  // The fight that the act is about, from its first picture to its last.
  const kind = worstIn(main), mine = one !== null && one.fight === main ? one : null, was = kind === null || main.rank === "boss" || mine !== null ? null : fights.findLast((f) => f.day < main.day && f.end === "won" && worstIn(f) === kind && f.blood - f.left >= 10) ?? null, freed = freedFrom(main), blocks: Block[] = [];
  const near = (f: Fought): readonly Scene[] => { const turn = lowestOf(f), kind = worstIn(f); return turn === null || kind === null ? [] : [{ s: "near", day: f.day, kind: f.rank === "fight" ? kind : f.group, foes: turn.foes.length === 0 ? [kind] : f.turns[0]!.foes.map((q) => q[1]), sole: f.rank !== "fight" || f.turns[0]!.foes.length === 1, turn }]; };
  const shown = new Set<Fought>([main]), tell = (f: Fought | null | undefined, of: (f: Fought) => readonly Scene[]): void => { if (f !== null && f !== undefined && !shown.has(f)) { shown.add(f); blocks.push({ day: f.day, of: of(f) }); } };
  // Each other fight has one picture, or the two in which somebody earned their keep: whichever of these says most of it.
  if (one !== null && mine === null) tell(one.fight, (f) => [first(one) ? blow() : { s: "meets", day: f.day, group: f.group, foes: f.turns[0]?.foes ?? [], kind: kindOf(f), boxes: f.turns[0]?.boxes ?? [] }, { ...earns(one), ...(f.day < main.day ? { small: true } : {}) }]);
  if (worst !== null) tell(worst.fight, () => hit().of);
  tell(fights.filter((f) => f !== one?.fight && f.rank !== "boss" && drama(f) >= 2.2).sort((a, b) => drama(b) - drama(a)).find((f) => f !== main), near);
  if (kind !== null) tell(was, (f) => [{ s: "before", day: f.day, kind, n: f.blood - f.left }]);
  tell(boss, (f) => [quick(f)]);
  blocks.push({ day: main.day, of: [...falling(main), ...(over ? [] : [...(mine === null ? [] : [earns(mine)]), breaksIn(main), ...bleeds(main), ...(main.low <= 0.25 * main.max ? [{ s: "cabin", how: "tossed" } as const] : []), ...(freed === undefined || freed.who === one?.joined.who ? [] : [{ s: "cell", who: freed.who, ...(lowestOf(main)?.after === true || main.low <= 0.25 * main.max ? { in: main.group } : {}) } as const])])] });
  if (one !== null) blocks.push(...joins(one));
  const rest = restsIn(l.steps).find((r) => r.day > main.day); if (rest !== undefined && how >= THREAD) blocks.push({ day: rest.day, of: [{ s: "rests", day: rest.day, days: rest.days }] });
  // Whoever else came aboard is seen once at least, at a door of the long passage; at a lost run's end they are all in the pods.
  const told_ = blocks.flatMap((b) => b.of), left = over ? [] : people.filter((j) => !told_.some((x) => (x.s === "joins" || x.s === "cell" || x.s === "earns") && x.who === j.who)); if (left.length > 0) blocks.push({ day: end.day + 1, of: [{ s: "sum", way: 1, people: end.people.map((p) => p.id), guests: left.map((j) => j.who), by: left.map((j) => j.from), stays: true }] });
  const all = inOrder(blocks); return told(over ? "lost" : mine !== null ? "keep" : how >= THREAD ? "thread" : "fair", all[0]!.day, all.flatMap((b) => b.of));
}
/** Her lowest, where that was after the last ship had broken. */
const bleeds = (f: Fought): readonly Scene[] => { const low = lowestOf(f); return low === null || low.after !== true ? [] : [{ s: "bleeds", turn: low, kind: last(f.broke) ?? worstIn(f) ?? f.group }]; };
const breaksIn = (f: Fought): Scene => ({ s: "breaks", kind: f.last?.kind ?? last(f.broke) ?? f.group, by: f.last?.who ?? null, boxes: threwBoxes(f), many: f.broke.length > 1, act: f.act });
/** Whose hand broke most in a turn, and how many broke of those that would have struck. */
function brokenIn(t: Turn, down: number): { readonly broke?: readonly [Who, number] } {
  const all = (t.did ?? []).filter(([who, deed]) => deed === "broke" && who !== "box" && who !== "ship").toSorted((x, y) => y[2] - x[2]); return all.length === 0 ? {} : { broke: [all[0]![0], down] };
}

/** Whom the next act ends with, and what she is known by there: to one of them those ships come back that cost her most, and not every ship does (rules/reckon.ts `comesBack`). */
export function waitsFor(end: Observation): Extract<Scene, { s: "waits" }> | null {
  const id = end.bosses[end.act] ?? null, worst = Object.entries(Object.entries(end.cost).reduce<Record<string, number>>((all, [kind, n]) => { const as = book.foes[kind as keyof typeof book.foes]?.back; return as === undefined ? all : { ...all, [as]: (all[as] ?? 0) + n }; }, {})).sort((a, b) => b[1] - a[1])[0], mine = end.deck.findLast((c) => c.from !== "start");
  return id === null ? null : { s: "waits", id, slots: { ...(worst === undefined ? {} : { foe: worst[0] }), ...(mine === undefined ? {} : { a: mine.id }) } };
}
