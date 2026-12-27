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
import { boxesOn, cutsIn, foughtIn, restsIn } from "./log.ts";
import { CALM, type Earned, THREAD, type Worth, busiest, drama, earned, joinedIn, sparedTurn, worstIn, worstOf, worstTurn, worth } from "./reckon.ts";

/** One picture. `turn`: the state it is a picture of. */
export type Scene =
  /** `at`: the cubicles her containers stood in. `act`: whose sky it is under. */
  | { readonly s: "opens"; readonly act: number; readonly day: number; /** Null: nobody knows, and then nothing is said of them. */ readonly boxes: number | null; readonly at: readonly number[]; /** So many days before the one on which it is told: "DAY 4" on day 12 was taken for a mistake (2026-12-26). */ readonly ago?: number }
  | { readonly s: "joins"; readonly act: number; readonly day: number; readonly who: Who; readonly from: string; readonly of?: string }
  /** The ship of a fight comes. `keeps`: whoever will earn their keep in it; `since`: days since the picture before. `again`: the kind she knew. */
  | { readonly s: "meets"; readonly day: number; readonly group: string; readonly foes: readonly Foe[]; readonly kind: string; readonly boxes: readonly number[]; readonly since?: number; readonly keeps?: Who; /** They came aboard so many days ago, in an act that is told already. */ readonly old?: number; readonly again?: true }
  | { readonly s: "before"; readonly day: number; readonly kind: string; readonly n: number }
  /** Another fight of the act that was close, in one picture: how it left her. */
  | { readonly s: "near"; readonly day: number; readonly kind: string; readonly foes: readonly string[]; readonly sole: boolean; readonly turn: Turn }
  /** The turn that cost most in the whole act, where no other picture shows it. `only`: nothing else in the act cost anything. */
  | { readonly s: "worst"; readonly day: number; readonly by: readonly (readonly [kind: string, times: number])[]; readonly n: number; readonly only: boolean; readonly turn: Turn; /** In a story of something else, and not in a walk. */ readonly amid?: true; /** What she had left, where that was little. */ readonly left?: number }
  | { readonly s: "holds"; readonly turn: Turn; readonly kind: string }
  /** One of up to three on the way down; `nth` 0 the first of them. */
  /** So much was to come, and nothing came: `hands`, all that she had, where they were full; `by` whoever or whatever turned it. */
  | { readonly s: "spared"; readonly day: number; readonly group: string; readonly foes: readonly string[]; readonly kind: string; readonly due: number; readonly hands?: number; /** They had hold of others than those that would have struck. */ readonly others?: true; /** That fight cost blood on another turn. */ readonly paid?: true; readonly by: string | null; /** Whose hand broke how many of them, where that was it. */ readonly broke?: readonly [Who, number]; readonly turn: Turn }
  | { readonly s: "beat"; readonly turn: Turn; readonly kind: string; readonly nth: number; readonly of: number }
  | { readonly s: "lowest"; readonly turn: Turn; readonly kind: string }
  /** The one that turned it, at work. */
  | { readonly s: "earns"; readonly day: number; readonly who: Who; readonly did: Worth; readonly kind: string; readonly turn: Turn | null; readonly act: number; /** It is told on the way to something greater. */ readonly small?: true; /** The ship is named here, and how many days after they came aboard: nothing before it did. */ readonly meets?: { readonly group: string; readonly foes: readonly string[]; readonly since?: number; readonly old?: number }; /** The turn that cost most was in this fight. */ readonly took?: { readonly n: number; readonly only: boolean; readonly by: readonly (readonly [kind: string, times: number])[] } }
  | { readonly s: "breaks"; readonly kind: string; readonly by: Who | null; readonly boxes: number; readonly many: boolean; readonly act: number; readonly said?: true }
  | { readonly s: "cabin"; readonly how: "tossed" | "calm" }
  | { readonly s: "cell"; readonly who: Who; /** The ship, where the picture before is not of it. */ readonly in?: string }
  | { readonly s: "rests"; readonly day: number; readonly days: number }
  | { readonly s: "boss"; readonly day: number; readonly kind: string; readonly group: string; readonly long: number; readonly cost: number; /** The hand that did most. */ readonly by: Who | null; /** It is told who that was, for nobody else in the act is named. */ readonly did?: number; /** A container dealt the last blow. */ readonly box: boolean; readonly boxes: number; readonly turn: Turn | null; readonly small?: true }
  | { readonly s: "easy"; readonly day: number; readonly foes: readonly string[]; /** The largest of them. */ readonly worst: string; readonly nth: number; readonly of: number; readonly boxes: readonly number[]; /** Which way this act tells it, and all the ships that lie behind her by then. */ readonly way: number; readonly trail: readonly string[]; /** Who had come aboard by then and stands on her back; and whether they were let out of this very ship. */ readonly with?: { readonly who: Who; readonly out: boolean } }
  | { readonly s: "sum"; readonly cost: number; readonly way: number; readonly people: readonly string[]; /** Who came aboard and is on no other picture. */ readonly guests?: readonly Who[]; /** One turn cost all of it, and its picture has said so. */ readonly said?: true }
  | { readonly s: "thrown"; readonly n: number; readonly left: number }
  /** The last ship is broken, and the wounds go on. */
  | { readonly s: "bleeds"; readonly turn: Turn; /** Whose pieces lie about her. */ readonly kind: string; readonly had: number; /** The pictures before it have said how much she had. */ readonly said?: true }
  | { readonly s: "blow"; readonly turn: Turn; readonly kind: string; readonly had: number; readonly n: number; /** The picture before it has said how much she had left. */ readonly said?: true }
  | { readonly s: "waits"; readonly id: string; readonly slots: Readonly<Record<string, string>> };
export type Shape = "thread" | "keep" | "stroll" | "fair" | "lost";
/** What an act was told as: kept with the run, so that its pages are the same when they are read again. */
export type Told = { readonly act: number; readonly shape: Shape; /** A number of this act's own, for all that may be one way or another. */ readonly seed: number; readonly day: number; readonly scenes: readonly Scene[] };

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
/** "Two days later" counts from the picture before. Whoever earned their keep did so that long after they came aboard: where another day was told in between, the day and their name are said. */
function counted(scenes: readonly Scene[]): readonly Scene[] {
  let before: Extract<Scene, { day: number }> | undefined;
  const later = (day: number, who: Who | undefined): { since?: number } => (before === undefined || (who !== undefined && !(before.s === "joins" && before.who === who)) ? {} : { since: day - before.day });
  return scenes.map((x) => { const y: Scene = x.s === "meets" ? { ...x, ...later(x.day, x.keeps) } : x.s === "earns" && x.meets !== undefined ? { ...x, meets: { ...x.meets, ...later(x.day, x.who) } } : x; if ("day" in y) before = y; return y; });
}
/** What is told of one day, or of one fight. An act is these, by their days: whoever reads it never goes back in time, and a fight stands there once (main, 2026-12-26, after days had run 2, 6, 8, 6, 8, 11). */
type Block = { readonly day: number; readonly of: readonly Scene[] };
const inOrder = (blocks: readonly Block[]): readonly Block[] => blocks.toSorted((a, b) => a.day - b.day);
/** One early, one in the middle, one late. */
const spread = <T,>(all: readonly T[], n: number): readonly T[] => (all.length <= n ? all : n <= 0 ? [] : n === 1 ? [all[0]!] : Array.from({ length: n }, (_, i) => all[Math.round((i * (all.length - 1)) / (n - 1))]!));

/** The pictures of a fight that hung by a thread, or was lost: she meets it, holds it, goes down, and is at her lowest. `again`: the kind she knew. */
function falling(f: Fought, keeps: Earned | null, again: boolean): readonly Scene[] {
  const low = lowestOf(f), kind = worstIn(f) ?? f.turns[0]?.foes[0]?.[1], first = f.turns[0], scenes: Scene[] = []; if (kind === undefined) return scenes;
  scenes.push({ s: "meets", day: f.day, group: f.group, foes: first?.foes ?? [], kind, boxes: first?.boxes ?? [], ...(keeps === null || keeps.fight !== f ? {} : { keeps: keeps.joined.who, ...oldOf(keeps) }), ...(again ? { again: true } : {}) });
  if (low === null) return scenes;
  const held = gripped(f, kind), steps = down(f, low);
  if (held !== null) scenes.push({ s: "holds", turn: held, kind });
  steps.forEach((turn, nth) => scenes.push({ s: "beat", turn, kind: worstOf(turn) ?? kind, nth, of: steps.length }));
  // Where the last ship was broken by then, that comes first, and this after it (`bleeds`).
  if (f.end !== "lost") { if (low.after !== true) scenes.push({ s: "lowest", turn: low, kind }); }
  else { const had = low.was, n = low.cost === undefined ? low.hits.reduce((sum, [, , x]) => sum + x, 0) : low.cost.reduce((sum, [, x]) => sum + x, 0); scenes.push({ s: "blow", turn: low, kind: worstOf(low) ?? kind, had, n, ...(last(steps)?.blood === had ? { said: true } : {}) }); }
  return scenes;
}
/** Whoever came aboard in an act that is told already has no picture of that in this one: it is said how long ago it was. */
const oldOf = (e: Earned): { old?: number } => (e.joined.act < e.fight.act ? { old: e.fight.day - e.joined.day } : {});

/** The act that this log has written, or as much of it as there is. `end`: how she stands. `waits`: the next act's boss, and what its picture names. */
export function storyOf(l: Log, end: Observation, starter: ReadonlySet<string>, waits: Extract<Scene, { s: "waits" }> | null): Told {
  const fights = foughtIn(l.steps, l.act), joined = joinedIn(end, cutsIn(l)), over = last(fights)?.end === "lost", boss = fights.findLast((f) => f.rank === "boss" && f.end === "won") ?? null, seed = (end.city * 31 + end.act * 7 + end.day) >>> 0;
  const main = over ? last(fights)! : fights.reduce<Fought | null>((a, f) => (a === null || drama(f) > drama(a) ? f : a), null), how = main === null ? 0 : drama(main), /* nobody earned their keep in the fight that was lost */ one = earned(over ? fights.slice(0, -1) : fights, joined, starter);
  const opens = (day: number): Scene => { const next = fights.find((x) => x.day >= day), then = next?.day === day ? next : undefined, boxes = then?.boxes ?? boxesOn(l, day); return { s: "opens", act: next?.act ?? l.act, day, boxes, at: then?.at ?? FILLS.slice(0, boxes ?? 0).map((rack, i) => rack + 100 * (i + 1)), ...(day < end.day ? { ago: end.day - day } : {}) }; };
  const told = (shape: Shape, from: number, scenes: readonly Scene[]): Told => ({ act: l.act, shape, seed, day: end.day, scenes: counted([opens(from), ...scenes, ...(waits === null ? [] : [waits])]) });
  if (main === null) return told("fair", end.day, []);

  // A stroll: no fight of the act was any trouble, and none took half her blood. The second one of a run is told another way.
  const strolls = !over && fights.length >= 2 && (how < CALM || (how < THREAD && fights.every((f) => f.low > 0.5 * f.max)));
  const worst = worstTurn(fights)!, people = joined.filter((j) => j.act === l.act && j.who.startsWith("p:")), freedFrom = (f: Fought): (typeof people)[number] | undefined => people.findLast((j) => j.day === f.day && (j.from === "hard" || j.from === "boss"));
  const kindOf = (f: Fought): string => (f.rank === "fight" ? (f.last?.kind ?? worstIn(f) ?? f.group) : f.group);
  const joins = (e: Earned): readonly Block[] => (e.joined.act < l.act ? [] : [{ day: e.joined.day, of: [{ s: "joins", act: e.joined.act, day: e.joined.day, who: e.joined.who, from: e.joined.from, ...(e.joined.of === undefined ? {} : { of: e.joined.of }) }] }]);
  // Where the turn that cost most was in the fight in which somebody earned their keep, that one picture says both.
  const earns = (e: Earned): Extract<Scene, { s: "earns" }> => ({ s: "earns", day: e.fight.day, who: e.joined.who, did: e.did, kind: kindOf(e.fight), turn: e.fight.turns.findLast((t) => t.foes.length > 0) ?? null, act: e.fight.act, ...(worst !== null && worst.fight === e.fight && (strolls || e.fight !== main) ? { took: { n: worst.n, only: worst.all === worst.n, by: worst.by } } : {}) });
  const quick = (f: Fought): Extract<Scene, { s: "boss" }> => ({ s: "boss", day: f.day, kind: last(f.broke.filter((k) => k === f.group)) ?? worstIn(f) ?? f.group, group: f.group, long: f.long, cost: f.blood - f.left, by: busiest(f), box: f.last?.who === "box", boxes: threwBoxes(f), turn: f.turns.at(-1) ?? null });
  const hit = (amid: boolean): Block => ({ day: worst.fight.day, of: [{ s: "worst", day: worst.fight.day, by: worst.by, n: worst.n, only: worst.all === worst.n, turn: worst.turn, ...(amid ? { amid: true } : {}), ...(worst.turn.blood <= 0.3 * worst.turn.max ? { left: worst.turn.blood } : {}) }, ...out(worst.fight)] });
  // Who sat in a ship that has its own picture stands in the open door of a cell right after it.
  const out = (f: Fought): readonly Scene[] => { const j = f.rank === "hard" ? freedFrom(f) : undefined; return j === undefined || (who?.joined.who === j.who && who.joined.act === l.act) ? [] : [{ s: "cell", who: j.who, in: f.group }]; };

  // An easy act has one moment and one name in it all the same: what hit her hardest, and whoever did most, of whom it is told how they came aboard. Three first readers missed both (2026-12-26).
  const who = strolls ? (one ?? earned(fights, joined, starter, true)) : one;
  if (strolls) {
    const way = l.told.filter((t) => t.shape === "stroll").length, near = sparedTurn(fights.filter((f) => f !== worst?.fight && f !== who?.fight)), came = who !== null && who.joined.act === l.act ? who.joined.day : null, from = came === null ? undefined : fights.find((f) => f.day === came), blocks: Block[] = [];
    if (worst !== null && worst.fight !== who?.fight) blocks.push(hit(false));
    if (near !== null) blocks.push({ day: near.fight.day, of: [{ s: "spared", day: near.fight.day, group: near.fight.group, foes: near.foes, kind: near.foes[0] ?? kindOf(near.fight), due: near.due, ...(near.full ? { hands: near.turn.loomed![2], ...(near.turn.loomed![4]?.every((kind) => near.foes.includes(kind)) === false ? { others: true } : {}) } : {}), by: near.by, ...(near.by === "broke" ? brokenIn(near.turn, near.down) : {}), ...(near.paid ? { paid: true } : {}), turn: near.turn }, ...out(near.fight)] });
    if (who !== null) blocks.push(...joins(who), { day: who.fight.day, of: [{ ...earns(who), meets: { group: who.fight.group, foes: who.fight.turns[0]?.foes.map((q) => q[1]) ?? [], ...oldOf(who) } }] });
    const shown = new Set<Fought | undefined>([worst?.fight, near?.fight, who?.fight, from]);
    if (boss !== null && !shown.has(boss)) { const it = quick(boss), top = it.by, sum = top === null || who !== null ? null : worth(boss, top); shown.add(boss); blocks.push({ day: boss.day, of: [{ ...it, ...(sum !== null && sum.hull >= 10 && sum.ofHull >= 0.25 ? { did: Math.round(sum.hull) } : {}) }] }); }
    // The other fights are small pictures, each where its day is. Between how somebody came aboard and how they earned their keep stands only one that let somebody else out. In the others whoever came aboard since stands on her back as it drifts by.
    const others = people.filter((j) => j.who !== who?.joined.who), here = new Set<Who>([worst?.fight, near?.fight].flatMap((f) => (f === undefined ? [] : out(f))).flatMap((x) => (x.s === "cell" ? [x.who] : []))), small = fights.filter((f) => !shown.has(f) && (came === null || f.day < came || f.day > who!.fight.day || freedFrom(f) !== undefined));
    const riders = new Map<Fought, { readonly who: Who; readonly out: boolean }>(), letOut = new Set(small.flatMap((f) => { const j = freedFrom(f); if (j !== undefined) riders.set(f, { who: j.who, out: true }); return j === undefined ? [] : [j.who]; }));
    for (const f of small) { const j = riders.has(f) ? undefined : others.find((x) => !here.has(x.who) && !letOut.has(x.who) && x.day <= f.day && ![...riders.values()].some((q) => q.who === x.who)); if (j !== undefined) riders.set(f, { who: j.who, out: false }); }
    // Three at the most, and fewer where there is more to tell; those with a name in them first.
    const named = spread(small.filter((f) => riders.has(f)), 3), large = blocks.reduce((n, b) => n + b.of.length, 0), rest = spread(small.filter((f) => !riders.has(f)), Math.max(0, Math.min(3 - named.length, 5 - large - named.length))), three = [...named, ...rest].toSorted((a, b) => a.day - b.day), trail: string[] = [];
    three.forEach((f, nth) => {
      const foes = f.broke.length > 0 ? f.broke : [f.group], j = riders.get(f); trail.push(f.rank === "fight" ? (worstIn(f) ?? foes[0]!) : f.group); if (j !== undefined) here.add(j.who);
      blocks.push({ day: f.day, of: [{ s: "easy", day: f.day, foes, worst: f.rank === "fight" ? (worstIn(f) ?? foes[0]!) : f.group, nth, of: three.length, boxes: f.turns[0]?.boxes ?? [], way, trail: trail.slice(-3), ...(j === undefined ? {} : { with: j }) }] });
    });
    const guests = others.filter((j) => !here.has(j.who)).slice(-2).map((j) => j.who);
    return told("stroll", Math.min(fights[0]!.day, ...blocks.map((b) => b.day)), [...inOrder(blocks).flatMap((b) => b.of), { s: "sum", cost: worst?.all ?? 0, way, people: end.people.map((p) => p.id), ...(worst !== null && worst.all === worst.n ? { said: true } : {}), ...(guests.length === 0 ? {} : { guests }) }]);
  }

  // The fight that the act is about, from its first picture to its last.
  const kind = worstIn(main), mine = one !== null && one.fight === main ? one : null, was = kind === null || main.rank === "boss" || mine !== null ? null : fights.findLast((f) => f.day < main.day && f.end === "won" && worstIn(f) === kind && f.blood - f.left >= 10) ?? null, freed = freedFrom(main), blocks: Block[] = [];
  const near = (f: Fought): readonly Scene[] => { const turn = lowestOf(f), kind = worstIn(f); return turn === null || kind === null ? [] : [{ s: "near", day: f.day, kind: f.rank === "fight" ? kind : f.group, foes: turn.foes.length === 0 ? [kind] : f.turns[0]!.foes.map((q) => q[1]), sole: f.rank !== "fight" || f.turns[0]!.foes.length === 1, turn }]; };
  const shown = new Set<Fought>([main]), tell = (f: Fought | null | undefined, of: (f: Fought) => readonly Scene[]): void => { if (f !== null && f !== undefined && !shown.has(f)) { shown.add(f); blocks.push({ day: f.day, of: of(f) }); } };
  // Each other fight has one picture, or the two in which somebody earned their keep: whichever of these says most of it.
  if (one !== null && mine === null) tell(one.fight, (f) => [{ s: "meets", day: f.day, group: f.group, foes: f.turns[0]?.foes ?? [], kind: kindOf(f), boxes: f.turns[0]?.boxes ?? [], keeps: one.joined.who, ...oldOf(one) }, { ...earns(one), ...(f.day < main.day ? { small: true } : {}) }]);
  if (worst !== null) tell(worst.fight, () => hit(true).of);
  tell(fights.filter((f) => f !== one?.fight && f.rank !== "boss" && drama(f) >= 2.2).sort((a, b) => drama(b) - drama(a)).find((f) => f !== main), near);
  if (kind !== null) tell(was, (f) => [{ s: "before", day: f.day, kind, n: f.blood - f.left }]);
  tell(boss, (f) => [quick(f)]);
  const ahead = inOrder(blocks).filter((b) => b.day < main.day).at(-1);
  blocks.push({ day: main.day, of: [...falling(main, mine, was !== null && ahead?.day === was.day), ...(over ? [] : [...(mine === null ? [] : [earns(mine)]), breaksIn(main, mine !== null), ...bleeds(main), ...(main.low <= 0.25 * main.max ? [{ s: "cabin", how: "tossed" } as const] : []), ...(freed === undefined || freed.who === one?.joined.who ? [] : [{ s: "cell", who: freed.who, ...(lowestOf(main)?.after === true || main.low <= 0.25 * main.max ? { in: main.group } : {}) } as const])])] });
  if (one !== null) blocks.push(...joins(one));
  const rest = restsIn(l.steps).find((r) => r.day > main.day); if (rest !== undefined && how >= THREAD) blocks.push({ day: rest.day, of: [{ s: "rests", day: rest.day, days: rest.days }] });
  const all = inOrder(blocks); return told(over ? "lost" : mine !== null ? "keep" : how >= THREAD ? "thread" : "fair", all[0]!.day, all.flatMap((b) => b.of));
}
/** Her lowest, where that was after the last ship had broken. */
const bleeds = (f: Fought): readonly Scene[] => { const low = lowestOf(f), before = low === null ? undefined : last(down(f, low)); return low === null || low.after !== true ? [] : [{ s: "bleeds", turn: low, kind: last(f.broke) ?? worstIn(f) ?? f.group, had: low.was, ...(before?.blood === low.was ? { said: true } : {}) }]; };
const breaksIn = (f: Fought, said: boolean): Scene => ({ s: "breaks", kind: f.last?.kind ?? last(f.broke) ?? f.group, by: f.last?.who ?? null, boxes: threwBoxes(f), many: f.broke.length > 1, act: f.act, ...(said ? { said: true } : {}) });
/** Whose hand broke most in a turn, and how many broke of those that would have struck. */
function brokenIn(t: Turn, down: number): { readonly broke?: readonly [Who, number] } {
  const all = (t.did ?? []).filter(([who, deed]) => deed === "broke" && who !== "box" && who !== "ship").toSorted((x, y) => y[2] - x[2]); return all.length === 0 ? {} : { broke: [all[0]![0], down] };
}

/** Whom the next act ends with, and what she is known by there: to one of them those ships come back that cost her most, and not every ship does (rules/reckon.ts `comesBack`). */
export function waitsFor(end: Observation): Extract<Scene, { s: "waits" }> | null {
  const id = end.bosses[end.act] ?? null, worst = Object.entries(Object.entries(end.cost).reduce<Record<string, number>>((all, [kind, n]) => { const as = book.foes[kind as keyof typeof book.foes]?.back; return as === undefined ? all : { ...all, [as]: (all[as] ?? 0) + n }; }, {})).sort((a, b) => b[1] - a[1])[0], mine = end.deck.findLast((c) => c.from !== "start");
  return id === null ? null : { s: "waits", id, slots: { ...(worst === undefined ? {} : { foe: worst[0] }), ...(mine === undefined ? {} : { a: mine.id }) } };
}
