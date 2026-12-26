// An act as a story: which of its fights it is about, who turned it, and in which pictures that is told. It says what is
// told and with which numbers; how each picture looks is `direct.ts`, and how they lie on a page `pages.ts`.
//
// The shapes: BY A THREAD, the fight that was nearly the end, told turn by turn to its lowest point, and how it was turned;
// KEPT THEIR KEEP, somebody or something that came aboard, and the fight that was theirs; THE SAME AGAIN, a kind of ship that
// had already cost her blood; A STROLL, an act in which nobody could touch her; and LOST, which is the first one without a
// turn. Two are woven into one where the run did so: whoever came aboard decided the fight that hung by a thread.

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
  | { readonly s: "meets"; readonly day: number; readonly group: string; readonly foes: readonly Foe[]; readonly kind: string; readonly boxes: readonly number[]; readonly since?: number; readonly keeps?: Who; readonly again?: true }
  | { readonly s: "before"; readonly day: number; readonly kind: string; readonly n: number }
  /** Another fight of the act that was close, in one picture: how it left her. */
  | { readonly s: "near"; readonly day: number; readonly kind: string; readonly foes: readonly string[]; readonly sole: boolean; readonly turn: Turn }
  /** The turn that cost most in the whole act, where no other picture shows it. `only`: nothing else in the act cost anything. */
  | { readonly s: "worst"; readonly day: number; readonly by: readonly (readonly [kind: string, times: number])[]; readonly n: number; readonly only: boolean; readonly turn: Turn; /** In a story of something else, and not in a walk. */ readonly amid?: true }
  | { readonly s: "holds"; readonly turn: Turn; readonly kind: string }
  /** One of up to three on the way down; `nth` 0 the first of them. */
  /** So much was to come, and nothing came: `hands`, all that she had, where they were full; `by` whoever or whatever turned it. */
  | { readonly s: "spared"; readonly day: number; readonly group: string; readonly foes: readonly string[]; readonly kind: string; readonly due: number; readonly hands?: number; readonly by: string | null; /** Whose hand broke how many of them, where that was it. */ readonly broke?: readonly [Who, number]; readonly turn: Turn }
  | { readonly s: "beat"; readonly turn: Turn; readonly kind: string; readonly nth: number; readonly of: number }
  | { readonly s: "lowest"; readonly turn: Turn; readonly kind: string }
  /** The one that turned it, at work. */
  | { readonly s: "earns"; readonly who: Who; readonly did: Worth; readonly kind: string; readonly turn: Turn | null; readonly act: number; /** It is told on the way to something greater. */ readonly small?: true; /** The ship is named here, and how many days after they came aboard: nothing before it did. */ readonly meets?: { readonly group: string; readonly foes: readonly string[]; readonly day: number; readonly since?: number } }
  | { readonly s: "breaks"; readonly kind: string; readonly by: Who | null; readonly boxes: number; readonly many: boolean; readonly act: number; readonly said?: true }
  | { readonly s: "cabin"; readonly how: "tossed" | "calm" }
  | { readonly s: "cell"; readonly who: Who }
  | { readonly s: "rests"; readonly day: number; readonly days: number }
  | { readonly s: "boss"; readonly day: number; readonly kind: string; readonly group: string; readonly long: number; readonly cost: number; /** The hand that did most. */ readonly by: Who | null; /** It is told who that was, for nobody else in the act is named. */ readonly did?: number; /** A container dealt the last blow. */ readonly box: boolean; readonly boxes: number; readonly turn: Turn | null; readonly small?: true }
  | { readonly s: "easy"; readonly day: number; readonly foes: readonly string[]; /** The largest of them. */ readonly worst: string; readonly nth: number; readonly of: number; readonly boxes: readonly number[]; /** Which way this act tells it, and all the ships that lie behind her by then. */ readonly way: number; readonly trail: readonly string[]; /** Who had come aboard by then and stands on her back; and whether they were let out of this very ship. */ readonly with?: { readonly who: Who; readonly out: boolean } }
  | { readonly s: "sum"; readonly cost: number; readonly way: number; readonly people: readonly string[]; /** Who came aboard and is on no other picture. */ readonly guests?: readonly Who[] }
  | { readonly s: "thrown"; readonly n: number; readonly left: number }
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
  const at = f.turns.indexOf(low), before = f.turns.slice(0, at).filter((t) => t.was - t.blood >= STEP * t.max), most = [...before].sort((a, b) => b.was - b.blood - (a.was - a.blood)).slice(0, 3), all = before.filter((t) => most.includes(t)), falls = all.filter((t, i) => i === 0 || t.blood < all[i - 1]!.blood);
  return falls;
}
const lowestOf = (f: Fought): Turn | null => f.turns.reduce<Turn | null>((a, t) => (a === null || t.blood < a.blood ? t : a), null);
/** "Two days later" counts from the picture before. Whoever earned their keep did so that long after they came aboard: where another day was told in between, the day itself is said. */
function counted(scenes: readonly Scene[]): readonly Scene[] {
  let before: Extract<Scene, { day: number }> | undefined;
  const later = (day: number, who: Who | undefined): { since?: number } => (before === undefined || (who !== undefined && !(before.s === "joins" && before.who === who)) ? {} : { since: day - before.day });
  return scenes.map((x) => { const y: Scene = x.s === "meets" ? { ...x, ...later(x.day, x.keeps) } : x.s === "earns" && x.meets !== undefined ? { ...x, meets: { ...x.meets, ...later(x.meets.day, x.who) } } : x; if ("day" in y) before = y; return y; });
}

/** The pictures of a fight that hung by a thread, or was lost: she meets it, holds it, goes down, and is at her lowest. */
function falling(f: Fought, scenes: Scene[], keeps: Earned | null, again: Fought | null): void {
  const low = lowestOf(f), kind = worstIn(f) ?? f.turns[0]?.foes[0]?.[1]; if (kind === undefined) return;
  const first = f.turns[0];
  scenes.push({ s: "meets", day: f.day, group: f.group, foes: first?.foes ?? [], kind, boxes: first?.boxes ?? [], ...(keeps === null || keeps.fight !== f ? {} : { keeps: keeps.joined.who }), ...(again === null ? {} : { again: true }) });
  if (low === null) return;
  const held = gripped(f, kind), steps = down(f, low);
  if (held !== null) scenes.push({ s: "holds", turn: held, kind });
  steps.forEach((turn, nth) => scenes.push({ s: "beat", turn, kind: worstOf(turn) ?? kind, nth, of: steps.length }));
  if (f.end !== "lost") scenes.push({ s: "lowest", turn: low, kind });
  else { const had = low.was, n = low.hits.reduce((sum, [, , x]) => sum + x, 0); scenes.push({ s: "blow", turn: low, kind: worstOf(low) ?? kind, had, n, ...(last(steps)?.blood === had ? { said: true } : {}) }); }
}

/** The act that this log has written, or as much of it as there is. `end`: how she stands. `waits`: the next act's boss, and what its picture names. */
export function storyOf(l: Log, end: Observation, starter: ReadonlySet<string>, waits: Extract<Scene, { s: "waits" }> | null): Told {
  const fights = foughtIn(l.steps, l.act), joined = joinedIn(end, cutsIn(l)), over = last(fights)?.end === "lost", boss = fights.findLast((f) => f.rank === "boss" && f.end === "won") ?? null, scenes: Scene[] = [], seed = (end.city * 31 + end.act * 7 + end.day) >>> 0;
  const main = over ? last(fights)! : fights.reduce<Fought | null>((a, f) => (a === null || drama(f) > drama(a) ? f : a), null), how = main === null ? 0 : drama(main), /* Whoever earned their keep before the fight the act is about is told only where that was a close one too: else the day would run back. */ one = ((e) => (e === null || main === null || e.fight.day >= main.day || drama(e.fight) >= 1.5 ? e : earned(fights.filter((f) => f.day >= main.day), joined, starter)))(earned(fights, joined, starter));
  const told = (shape: Shape): Told => ({ act: l.act, shape, seed, day: end.day, scenes: counted(waits === null ? scenes : [...scenes, waits]) });
  const all = [...l.past, ...fights], opens = (day: number): Scene => { const next = all.find((x) => x.day >= day), then = next?.day === day ? next : undefined, boxes = then?.boxes ?? boxesOn(l, day), stood = then?.turns.find((t) => t.n === 1)?.boxes; return { s: "opens", act: next?.act ?? l.act, day, boxes, at: stood ?? FILLS.slice(0, boxes ?? 0), ...(day < end.day ? { ago: end.day - day } : {}) }; };
  const worst = worstTurn(fights), worstTold = (): Scene | null => (worst === null || scenes.some((x) => "turn" in x && x.turn === worst.turn && ["beat", "lowest", "blow", "near"].includes(x.s)) ? null : { s: "worst", day: worst.fight.day, by: worst.by, n: worst.n, only: worst.all === worst.n, turn: worst.turn });
  const joins = (e: Earned): Scene => ({ s: "joins", act: e.joined.act, day: e.joined.day, who: e.joined.who, from: e.joined.from, ...(e.joined.of === undefined ? {} : { of: e.joined.of }) });
  const earns = (e: Earned): Scene => ({ s: "earns", who: e.joined.who, did: e.did, kind: e.fight.rank === "fight" ? (e.fight.last?.kind ?? worstIn(e.fight) ?? e.fight.group) : e.fight.group, turn: e.fight.turns.findLast((t) => t.foes.length > 0) ?? null, act: e.fight.act });
  const meetsWith = (e: Earned): Scene => ({ s: "meets", day: e.fight.day, group: e.fight.group, foes: e.fight.turns[0]?.foes ?? [], kind: e.fight.rank === "fight" ? (e.fight.last?.kind ?? worstIn(e.fight) ?? e.fight.group) : e.fight.group, boxes: e.fight.turns[0]?.boxes ?? [], keeps: e.joined.who });
  const breaks = (f: Fought, said = false): Scene => ({ s: "breaks", kind: f.last?.kind ?? last(f.broke) ?? f.group, by: f.last?.who ?? null, boxes: threwBoxes(f), many: f.broke.length > 1, act: f.act, ...(said ? { said: true } : {}) });
  const quick = (f: Fought): Scene => ({ s: "boss", day: f.day, kind: last(f.broke.filter((k) => k === f.group)) ?? worstIn(f) ?? f.group, group: f.group, long: f.long, cost: f.blood - f.left, by: busiest(f), box: f.last?.who === "box", boxes: threwBoxes(f), turn: f.turns.at(-1) ?? null });
  if (main === null) { scenes.push(opens(end.day)); return told("fair"); }

  // A stroll: no fight of the act was any trouble, and none took half her blood. The second one of a run is told another way.
  if (!over && fights.length >= 2 && (how < CALM || (how < THREAD && fights.every((f) => f.low > 0.5 * f.max)))) {
    // An easy act has one moment and one name in it all the same: what hit her hardest, and whoever did most, of whom it is told how they came aboard. Three first readers missed both (2026-12-26).
    const who = one ?? earned(fights, joined, starter, true), hit = worstTold(), way = l.told.filter((t) => t.shape === "stroll").length, dayOf = (x: Scene): number => ("day" in x ? x.day : 0), near = sparedTurn(fights.filter((f) => f !== worst?.fight));
    const spared: Scene | null = near === null ? null : { s: "spared", day: near.fight.day, group: near.fight.group, foes: near.fight.turns[0]?.foes.map((q) => q[1]) ?? [], kind: near.fight.rank === "fight" ? (worstOf({ ...near.turn, cost: [], hits: [] }) ?? near.fight.group) : near.fight.group, due: near.due, ...(near.full ? { hands: near.turn.loomed![2] } : {}), by: near.by, ...((all) => (all.length === 0 ? {} : { broke: [all[0]![0], all.reduce((n, [, , x]) => n + x, 0)] as const }))((near.turn.did ?? []).filter(([who, deed]) => deed === "broke" && who !== "box" && who !== "ship").toSorted((x, y) => y[2] - x[2])), turn: near.turn };
    // Three that drifted by, an early one, a later one and the last, of those that no other picture shows; the boss among them where there is no room for a picture of its own.
    const both = hit !== null && spared !== null, small = fights.filter((f) => f.rank !== "boss" || (both && f !== who?.fight && f !== near!.fight && f !== worst!.fight)), other = small.filter((f) => f !== who?.fight && f !== worst?.fight && f !== near?.fight && !(who?.joined.from === "hard" && who.joined.day === f.day)), some = other.length >= 3 ? other : small, three = some.length <= 3 ? some : [some[0]!, some[Math.floor(some.length / 2)]!, some.at(-1)!];
    // Whoever else came aboard stands on her back as the next one drifts by; and who came after the last of them, or out of the boss, is with the captain.
    const others = joined.filter((j) => j.act === l.act && j.who.startsWith("p:") && j.who !== who?.joined.who), here = new Set<Who>();
    scenes.push(opens(fights[0]!.day));
    const trail: string[] = [];
    three.forEach((f, nth) => {
      const foes = f.broke.length > 0 ? f.broke : [f.group], j = others.find((x) => !here.has(x.who) && x.day <= f.day); trail.push(...foes); if (j !== undefined) here.add(j.who);
      scenes.push({ s: "easy", day: f.day, foes, worst: f.rank === "fight" ? (worstIn(f) ?? foes[0]!) : f.group, nth, of: three.length, boxes: f.turns[0]?.boxes ?? [], way, trail: trail.slice(-5), ...(j === undefined ? {} : { with: { who: j.who, out: j.day === f.day && (j.from === "hard" || j.from === "boss") } }) });
    });
    const came = who === null ? [] : [joins(who)], did = who === null ? null : { ...earns(who), meets: { group: who.fight.group, foes: who.fight.turns[0]?.foes.map((q) => q[1]) ?? [], day: who.fight.day } } as Extract<Scene, { s: "earns" }>, ends = boss === null || boss === who?.fight || three.includes(boss) || (hit !== null && boss === worst!.fight) || (both && boss === near!.fight) ? null : quick(boss) as Extract<Scene, { s: "boss" }>;
    // Side by side, by their days: what hit her hardest, what nearly did, and how they came aboard; then the fight that was theirs, and the boss beside it where that is another one.
    const moments = [hit, spared].filter((x): x is Scene => x !== null), pairs = both ? [...moments.toSorted((x, y) => dayOf(x) - dayOf(y)), ...came] : [...moments, ...came].toSorted((x, y) => dayOf(x) - dayOf(y));
    scenes.push(...pairs);
    if (did !== null) scenes.push(pairs.length % 2 === 1 || ends !== null ? { ...did, small: true } : did);
    if (ends !== null) { const top = ends.by, sum = top === null || did !== null ? null : worth(boss!, top); scenes.push({ ...ends, ...(did !== null || moments.length === 1 ? { small: true } : {}), ...(sum !== null && sum.hull >= 10 && sum.ofHull >= 0.25 ? { did: Math.round(sum.hull) } : {}) }); }
    const guests = others.filter((j) => !here.has(j.who)).slice(-2).map((j) => j.who);
    scenes.push({ s: "sum", cost: worst?.all ?? 0, way, people: end.people.map((p) => p.id), ...(guests.length === 0 ? {} : { guests }) });
    return told("stroll");
  }

  // The same kind of ship has cost her blood in a fight before this one: that goes first.
  const kind = worstIn(main), was = kind === null || main.rank === "boss" ? null : all.filter((f) => f.day < main.day && f.end === "won" && worstIn(f) === kind && f.blood - f.left >= 10).at(-1) ?? null, mine = one !== null && one.fight === main ? one : null;
  const begins = [mine === null ? null : mine.joined.day, was?.day ?? null, main.day].filter((d): d is number => d !== null).reduce((a, b) => Math.min(a, b));
  // Whoever earned their keep on the way there is told first.
  const before = one !== null && mine === null && one.fight.day < main.day ? one : null, close = over ? fights.filter((f) => f !== main && f !== one?.fight && f.day < main.day && drama(f) >= 2.2).map((f) => f.day) : [], from = Math.min(before === null ? begins : before.joined.day, ...close);
  scenes.push(opens(from));
  if (before !== null) scenes.push(joins(before), meetsWith(before), { ...earns(before), small: true } as Scene);
  const near = (f: Fought): Scene[] => { const turn = lowestOf(f), kind = worstIn(f); return turn === null || kind === null ? [] : [{ s: "near", day: f.day, kind: f.rank === "fight" ? kind : f.group, foes: turn.foes.length === 0 ? [kind] : f.turns[0]!.foes.map((q) => q[1]), sole: f.rank !== "fight" || f.turns[0]!.foes.length === 1, turn }]; };
  const second = fights.filter((f) => f !== main && f !== one?.fight && f.rank !== "boss" && drama(f) >= 2.2).sort((a, b) => drama(b) - drama(a))[0];
  if (second !== undefined && second.day < main.day && second.day >= from) scenes.push(...near(second));
  if (mine !== null) scenes.push(joins(mine));
  else if (was !== null && kind !== null) scenes.push({ s: "before", day: was.day, kind, n: was.blood - was.left });
  falling(main, scenes, mine, mine === null ? was : null);
  // What hit her hardest was in another fight, before this one: it is told by its day, and the story begins with it at the latest.
  const hard = worstTold(), hit = hard === null ? null : { ...hard, amid: true } as Scene, ahead = hit !== null && worst!.fight.day < main.day;
  if (ahead) { const at = scenes.findIndex((x) => "day" in x && x.s !== "opens" && x.day > worst!.fight.day); scenes.splice(at < 0 ? scenes.length : at, 0, hit); if (worst!.fight.day < from) scenes[0] = opens(worst!.fight.day); }
  if (over) return told("lost");
  if (mine !== null) scenes.push(earns(mine));
  scenes.push(breaks(main, mine !== null));
  if (main.low <= 0.25 * main.max) scenes.push({ s: "cabin", how: "tossed" });

  // What came after it, by its day.
  const after: { readonly day: number; readonly of: readonly Scene[] }[] = [], freed = joined.findLast((j) => j.who.startsWith("p:") && j.day === main.day && (j.from === "hard" || j.from === "boss") && j.who !== one?.joined.who);
  if (freed !== undefined) scenes.push({ s: "cell", who: freed.who });
  const rest = restsIn(l.steps).find((r) => r.day > main.day); if (rest !== undefined && how >= THREAD) after.push({ day: rest.day, of: [{ s: "rests", day: rest.day, days: rest.days }] });
  if (one !== null && mine === null && before === null) after.push({ day: one.fight.day, of: [joins(one), meetsWith(one), earns(one)] });
  if (second !== undefined && second.day > main.day) after.push({ day: second.day, of: near(second) });
  if (boss !== null && boss !== main && boss !== one?.fight && (hit === null || boss !== worst!.fight)) after.push({ day: boss.day, of: [quick(boss)] });
  if (hit !== null && !ahead) after.push({ day: worst!.fight.day, of: [hit] });
  scenes.push(...after.toSorted((a, b) => a.day - b.day).flatMap((x) => x.of));
  return told(mine !== null ? "keep" : how >= THREAD ? "thread" : "fair");
}

/** Whom the next act ends with, and what she is known by there. */
export function waitsFor(end: Observation): Extract<Scene, { s: "waits" }> | null {
  const id = end.bosses[end.act] ?? null, worst = Object.entries(end.cost).sort((a, b) => b[1] - a[1])[0], mine = end.deck.findLast((c) => c.from !== "start");
  return id === null ? null : { s: "waits", id, slots: { ...(worst === undefined ? {} : { foe: worst[0] }), ...(mine === undefined ? {} : { a: mine.id }) } };
}
