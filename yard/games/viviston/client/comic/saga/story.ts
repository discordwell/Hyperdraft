// An act as a story: which of its fights it is about, who turned it, and in which pictures that is told. It says what is
// told and with which numbers; how each picture looks is `direct.ts`, and how they lie on a page `pages.ts`.
//
// The shapes: BY A THREAD, the fight that was nearly the end, told turn by turn to its lowest point, and how it was turned;
// KEPT THEIR KEEP, somebody or something that came aboard, and the fight that was theirs; THE SAME AGAIN, a kind of ship that
// had already cost her blood; A STROLL, an act in which nobody could touch her; and LOST, which is the first one without a
// turn. Two are woven into one where the run did so: whoever came aboard decided the fight that hung by a thread.

import type { Observation } from "../../../rules/observe.ts";
import type { Foe, Fought, Log, Turn, Who } from "./log.ts";
import { cutsIn, foughtIn, restsIn } from "./log.ts";
import { CALM, type Earned, THREAD, type Worth, drama, earned, joinedIn, worstIn, worstOf } from "./reckon.ts";

/** One picture. `turn`: the state it is a picture of. */
export type Scene =
  | { readonly s: "opens"; readonly day: number; readonly boxes: number }
  | { readonly s: "joins"; readonly day: number; readonly who: Who; readonly from: string; readonly of?: string }
  /** The ship of a fight comes. `keeps`: whoever will earn their keep in it; `since`: days since the picture before. `again`: the kind she knew. */
  | { readonly s: "meets"; readonly day: number; readonly group: string; readonly foes: readonly Foe[]; readonly kind: string; readonly boxes: readonly number[]; readonly since?: number; readonly keeps?: Who; readonly again?: true }
  | { readonly s: "before"; readonly day: number; readonly kind: string; readonly n: number }
  | { readonly s: "holds"; readonly turn: Turn; readonly kind: string }
  /** One of up to three on the way down; `nth` 0 the first of them. */
  | { readonly s: "beat"; readonly turn: Turn; readonly kind: string; readonly nth: number; readonly of: number }
  | { readonly s: "lowest"; readonly turn: Turn; readonly kind: string }
  /** The one that turned it, at work. */
  | { readonly s: "earns"; readonly who: Who; readonly did: Worth; readonly kind: string; readonly turn: Turn | null; readonly act: number }
  | { readonly s: "breaks"; readonly kind: string; readonly by: Who | null; readonly boxes: number; readonly many: boolean; readonly act: number; readonly said?: true }
  | { readonly s: "cabin"; readonly how: "tossed" | "calm" }
  | { readonly s: "cell"; readonly who: Who }
  | { readonly s: "rests"; readonly day: number; readonly days: number }
  | { readonly s: "boss"; readonly day: number; readonly kind: string; readonly group: string; readonly long: number; readonly cost: number; readonly by: Who | null; readonly boxes: number; readonly turn: Turn | null }
  | { readonly s: "easy"; readonly day: number; readonly foes: readonly string[]; readonly nth: number; readonly of: number; readonly boxes: readonly number[] }
  | { readonly s: "sum"; readonly cost: number }
  | { readonly s: "thrown"; readonly n: number; readonly left: number }
  | { readonly s: "blow"; readonly turn: Turn; readonly kind: string; readonly had: number; readonly n: number }
  | { readonly s: "waits"; readonly id: string; readonly slots: Readonly<Record<string, string>> };
export type Shape = "thread" | "keep" | "stroll" | "fair" | "lost";
/** What an act was told as: kept with the run, so that its pages are the same when they are read again. */
export type Told = { readonly act: number; readonly shape: Shape; /** A number of this act's own, for all that may be one way or another. */ readonly seed: number; readonly day: number; readonly scenes: readonly Scene[] };

const last = <T,>(all: readonly T[]): T | undefined => all.at(-1);
const threwBoxes = (f: Fought): number => f.threw.filter(([what]) => what === "box").length;
/** The state in which most of her hands were on this kind of ship, before the lowest point. */
function gripped(f: Fought, kind: string): Turn | null {
  const on = (t: Turn): number => { const ids = t.foes.filter((q) => q[1] === kind).map((q) => q[0]); return t.hands.filter(([, x]) => x !== null && ids.includes(x)).length; };
  const all = f.turns.slice(0, Math.max(1, f.turns.findIndex((t) => t.blood === f.low))), best = all.reduce<Turn | null>((a, t) => (a === null || on(t) > on(a) ? t : a), null);
  return best !== null && on(best) > 0 ? best : null;
}
/** Up to three turns that led down to the lowest: those that cost most, in their order, each lower than the one before. */
function down(f: Fought, low: Turn): readonly Turn[] {
  const at = f.turns.indexOf(low), before = f.turns.slice(0, at).filter((t) => t.blood < t.was), most = [...before].sort((a, b) => b.was - b.blood - (a.was - a.blood)).slice(0, 3), all = before.filter((t) => most.includes(t)), falls = all.filter((t, i) => i === 0 || t.blood < all[i - 1]!.blood);
  return falls;
}
const lowestOf = (f: Fought): Turn | null => f.turns.reduce<Turn | null>((a, t) => (a === null || t.blood < a.blood ? t : a), null);
const sinceDay = (scenes: readonly Scene[], day: number): number | undefined => { const d = scenes.findLast((x): x is Extract<Scene, { day: number }> => "day" in x)?.day; return d === undefined ? undefined : day - d; };

/** The pictures of a fight that hung by a thread, or was lost: she meets it, holds it, goes down, and is at her lowest. */
function falling(f: Fought, scenes: Scene[], keeps: Earned | null, again: Fought | null): void {
  const low = lowestOf(f), kind = worstIn(f) ?? f.turns[0]?.foes[0]?.[1]; if (kind === undefined) return;
  const since = sinceDay(scenes, f.day), first = f.turns[0];
  scenes.push({ s: "meets", day: f.day, group: f.group, foes: first?.foes ?? [], kind, boxes: first?.boxes ?? [], ...(since === undefined ? {} : { since }), ...(keeps === null || keeps.fight !== f ? {} : { keeps: keeps.joined.who }), ...(again === null ? {} : { again: true }) });
  if (low === null) return;
  const held = gripped(f, kind), steps = down(f, low);
  if (held !== null) scenes.push({ s: "holds", turn: held, kind });
  steps.forEach((turn, nth) => scenes.push({ s: "beat", turn, kind: worstOf(turn) ?? kind, nth, of: steps.length }));
  if (f.end !== "lost") scenes.push({ s: "lowest", turn: low, kind });
  else { const had = low.was, n = low.hits.reduce((sum, [, , x]) => sum + x, 0); scenes.push({ s: "blow", turn: low, kind: worstOf(low) ?? kind, had, n }); }
}

/** The act that this log has written, or as much of it as there is. `end`: how she stands. `waits`: the next act's boss, and what its picture names. */
export function storyOf(l: Log, end: Observation, starter: ReadonlySet<string>, waits: Extract<Scene, { s: "waits" }> | null): Told {
  const fights = foughtIn(l.steps, l.act), joined = joinedIn(end, cutsIn(l)), over = last(fights)?.end === "lost", boss = fights.findLast((f) => f.rank === "boss" && f.end === "won") ?? null, scenes: Scene[] = [], seed = (end.city * 31 + end.act * 7 + end.day) >>> 0;
  const main = over ? last(fights)! : fights.reduce<Fought | null>((a, f) => (a === null || drama(f) > drama(a) ? f : a), null), how = main === null ? 0 : drama(main), one = earned(fights, joined, starter);
  const told = (shape: Shape): Told => ({ act: l.act, shape, seed, day: end.day, scenes: waits === null ? scenes : [...scenes, waits] });
  const joins = (e: Earned): Scene => ({ s: "joins", day: e.joined.day, who: e.joined.who, from: e.joined.from, ...(e.joined.of === undefined ? {} : { of: e.joined.of }) });
  const earns = (e: Earned): Scene => ({ s: "earns", who: e.joined.who, did: e.did, kind: e.fight.last?.kind ?? worstIn(e.fight) ?? e.fight.group, turn: e.fight.turns.findLast((t) => t.foes.length > 0) ?? null, act: e.fight.act });
  const meetsWith = (e: Earned): Scene => ({ s: "meets", day: e.fight.day, group: e.fight.group, foes: e.fight.turns[0]?.foes ?? [], kind: e.fight.last?.kind ?? worstIn(e.fight) ?? e.fight.group, boxes: e.fight.turns[0]?.boxes ?? [], since: e.fight.day - e.joined.day, keeps: e.joined.who });
  const breaks = (f: Fought, said = false): Scene => ({ s: "breaks", kind: f.last?.kind ?? last(f.broke) ?? f.group, by: f.last?.who ?? null, boxes: threwBoxes(f), many: f.broke.length > 1, act: f.act, ...(said ? { said: true } : {}) });
  const quick = (f: Fought): Scene => ({ s: "boss", day: f.day, kind: last(f.broke.filter((k) => k === f.group)) ?? worstIn(f) ?? f.group, group: f.group, long: f.long, cost: f.blood - f.left, by: f.last?.who ?? null, boxes: threwBoxes(f), turn: f.turns.at(-1) ?? null });
  if (main === null) { scenes.push({ s: "opens", day: end.day, boxes: end.containers }); return told("fair"); }

  // A stroll: no fight of the act was any trouble.
  if (!over && how < CALM && fights.length >= 2) {
    const all = fights.filter((f) => f.rank !== "boss").slice(-3); scenes.push({ s: "opens", day: all[0]?.day ?? end.day, boxes: all[0]?.boxes ?? end.containers });
    all.forEach((f, nth) => scenes.push({ s: "easy", day: f.day, foes: f.broke.length > 0 ? f.broke : [f.group], nth, of: all.length, boxes: f.turns[0]?.boxes ?? [] }));
    if (boss !== null) scenes.push(quick(boss));
    scenes.push({ s: "sum", cost: Math.max(0, fights.reduce((n, f) => n + f.blood - f.left, 0)) });
    return told("stroll");
  }

  // The same kind of ship has cost her blood in a fight before this one: that goes first.
  const kind = worstIn(main), was = kind === null || main.rank === "boss" ? null : [...l.past, ...fights].filter((f) => f.day < main.day && f.end === "won" && worstIn(f) === kind && f.blood - f.left >= 10).at(-1) ?? null, mine = one !== null && one.fight === main ? one : null;
  const begins = [mine === null ? null : mine.joined.day, was?.day ?? null, main.day].filter((d): d is number => d !== null).reduce((a, b) => Math.min(a, b));
  // In a run that is lost, whoever earned their keep did it on the way there, and that is told first.
  const before = over && one !== null && mine === null && one.fight.day < main.day && drama(one.fight) >= CALM ? one : null, from = before === null ? begins : before.joined.day;
  const early = fights.find((f) => f.day >= from) ?? main; scenes.push({ s: "opens", day: from, boxes: early.boxes });
  if (before !== null) scenes.push(joins(before), meetsWith(before), earns(before));
  if (mine !== null) scenes.push(joins(mine));
  else if (was !== null && kind !== null) scenes.push({ s: "before", day: was.day, kind, n: was.blood - was.left });
  falling(main, scenes, mine, mine === null ? was : null);
  if (over) return told("lost");
  if (mine !== null) scenes.push(earns(mine));
  scenes.push(breaks(main, mine !== null));
  if (main.low <= 0.25 * main.max) scenes.push({ s: "cabin", how: "tossed" });

  // What came after it, by its day.
  const after: { readonly day: number; readonly of: readonly Scene[] }[] = [], freed = joined.findLast((j) => j.who.startsWith("p:") && j.day === main.day && (j.from === "hard" || j.from === "boss") && j.who !== one?.joined.who);
  if (freed !== undefined) scenes.push({ s: "cell", who: freed.who });
  const rest = restsIn(l.steps).find((r) => r.day > main.day); if (rest !== undefined && how >= THREAD) after.push({ day: rest.day, of: [{ s: "rests", day: rest.day, days: rest.days }] });
  if (one !== null && mine === null && one.fight.day !== main.day) after.push({ day: one.fight.day, of: [joins(one), meetsWith(one), earns(one)] });
  if (boss !== null && boss !== main && boss !== one?.fight) after.push({ day: boss.day, of: [quick(boss)] });
  scenes.push(...after.toSorted((a, b) => a.day - b.day).flatMap((x) => x.of));
  return told(mine !== null ? "keep" : how >= THREAD ? "thread" : "fair");
}

/** Whom the next act ends with, and what she is known by there. */
export function waitsFor(end: Observation): Extract<Scene, { s: "waits" }> | null {
  const id = end.bosses[end.act] ?? null, worst = Object.entries(end.cost).sort((a, b) => b[1] - a[1])[0], mine = end.deck.findLast((c) => c.from !== "start");
  return id === null ? null : { s: "waits", id, slots: { ...(worst === undefined ? {} : { foe: worst[0] }), ...(mine === undefined ? {} : { a: mine.id }) } };
}
