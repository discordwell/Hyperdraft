// The two tools a player may be given: the look ahead in a fight, and the weighing of a page's answers between two fights. Both are
// @yard/sim's (ahead.ts, weigh.ts); here is what they need of PUT IT DOWN.

import type { Hands, Line, Outlook, Search } from "../../../sim/src/ahead.ts";
import { findLinesBy, lookAheadBy, tellLook } from "../../../sim/src/ahead.ts";
import type { Fight as Dealt } from "../../../sim/src/doors/put-it-down.ts";
import type { FightDoor } from "../../../sim/src/fight-door.ts";
import type { Tried, Weighed } from "../../../sim/src/weigh.ts";
import { WEIGHING, apartIn, tellWeighed, weighBy } from "../../../sim/src/weigh.ts";
import { splitCommands } from "../hold/play.ts";
import { list } from "../hold/say.ts";
import { withThreads } from "../threads.ts";
import type { Work } from "../threads.ts";
import { doorOf, openKit } from "./fights.ts";
import type { Did, Heard, Job, Kit, Order } from "./fights.ts";
import type { Fight, Pid, RunState } from "./game.ts";
import { inFight } from "./game.ts";
import type { Knows, Way } from "./store.ts";
import { stateOf } from "./store.ts";
import { offersOn, readOf, whyNot } from "./words.ts";

/** What a run that has the tools may go by. */
type Tools = Exclude<Knows, "none">;

/** A line that can't be played, in words for whoever typed it. */
export class CannotError extends Error {}

// ---------------------------------------------------------------------------
// What this run has met.

type Rank = "fight" | "hard" | "boss";
/** `floor`: from 0, through both acts. `first`: the fight as it began. `who`: everybody who was there or behind the doors, by kind. */
type Met = { readonly group: string; readonly rank: Rank; readonly act: number; readonly floor: number; readonly first: Fight; readonly who: Set<string> };
function metIn(p: Pid, way: Way): Met[] {
  const met: Met[] = [];
  for (const s of [way.start, ...way.steps.map((x) => x.done.state)]) {
    if (s.place.at !== "fight" || s.place.fight === null) continue;
    const floor = p.says.floorOf(s.act, s.path.length - 1) - 1, { group, rank } = s.place, fight = s.place.fight as Fight;
    if (met.at(-1)?.floor !== floor) met.push({ group, rank, act: s.act, floor, first: fight, who: new Set() });
    for (const { id } of [...fight.who, ...fight.waits]) if (p.foes.KINDS[id]!.thing !== true) met.at(-1)!.who.add(id);
  }
  return met;
}
/** What the one more of them wants who is there since noon, as if it were written on him: as the last fight that had one showed it. Null where this run has had none. */
function noonIn({ rules, groups }: Kit, met: readonly Met[]): number | null {
  const { KINDS } = rules.foes;
  for (const { group, first } of [...met].reverse()) {
    // He is the last of them to be put on the lid, and what comes after him are crates.
    const [other, ...rest] = first.who.filter((w) => KINDS[w.id]!.thing !== true), one = rest[groups[group]!.foes.filter((id) => KINDS[id]!.way !== "lift").length - 1];
    if (one !== undefined) return (one.want * KINDS[other!.id]!.want) / other!.want;
  }
  return null;
}
const heardIn = (met: readonly Met[], knows: Tools): Heard => (knows === "all" ? null : [...new Set(met.flatMap((x) => [...x.who]))].sort());

const threads = <T>(what: string, atATime: number, use: (work: Work<Job, Did>) => Promise<T>): Promise<T> => withThreads<Job, Did, T>({ worker: new URL("./worker.ts", import.meta.url), what, atATime }, use);

// ---------------------------------------------------------------------------
// The look.

/** Ways to begin that are played on: many, for his own reckoning of them is poor, and a fight takes him a tenth of a second. By the lift it takes him up to half a second: fewer ways on fewer deals there, or a look takes minutes. */
export const waysAt = (door: FightDoor<Dealt>, f: Dealt): Partial<Search> => ({ ...(f.lift === null ? { few: 24, first: 8, deals: 32 } : { few: 16, first: 4, more: 32 }), sure: draws(door, f) });
/** The keys that draw: after one of those not the same can be done on every deal. */
function draws(door: FightDoor<Dealt>, f: Dealt): Line[] {
  const deals = [1, 2, 3].map((n) => door.might(f, n));
  return door.likely!(deals[0]!).filter((key) => key.startsWith("play:") && new Set(deals.map((s) => door.play(s, key)).map((s) => (door.over(s) === null ? door.legal(s).join() : ""))).size > 1).map((key) => [key]);
}
/** @yard/sim's words for a fight, in this game's: health is rungs, and nobody here is struck down. The heading of a line is what is typed back, and stays. */
const inRungs = (line: string): string => (/^[A-Z] {2}/.test(line) ? line : (/^ {3}(as this turn ends|a turn later|\d+ turns later):/.test(line) ? line.replaceAll(/\bdown\b/g, "gone home") : line).replaceAll("the foes have less left where it is lost", "where it is lost, less was left to do").replaceAll("health", "rungs").replaceAll(/\b1 rungs\b/g, "1 rung"));

type Looked = { readonly door: FightDoor<Dealt>; readonly at: Dealt; readonly looks: readonly Outlook[]; /** The run with the fight as it stands on some deal. */ readonly here: (f: Dealt) => Way };
/** How these lines go, or the best few with none. */
export async function looksAt(p: Pid, way: Way, typed: readonly string[], knows: Tools): Promise<Looked> {
  const state = stateOf(way), fight = inFight(p, state);
  if (fight === null || state.place.at !== "fight") throw new CannotError("look needs a fight on the screen");
  const kit = await openKit(p), heard = heardIn(metIn(p, way), knows), door = doorOf(kit, heard), at = state.place.fight as unknown as Dealt, { place } = state;
  // Nothing that was done before this look can be taken back in it.
  const here = (f: Dealt): Way => ({ difficulty: way.difficulty, start: { ...state, place: { ...place, fight: f } }, steps: [] });
  const keysOf = (line: string): Line => {
    let now = door.might(at, 0);
    return splitCommands(line).map((c, i, all) => {
      // The page asks twice where the turn's end loses the run. Here nothing is lost by it.
      const r = /^(end (the |your )?turn|f:end)$/i.test(c) ? null : readOf(offersOn(p, here(now)), c, false);
      if (r?.ok === false) throw new CannotError(`"${c}" in "${line}": ${whyNot(p, here(now), c, r.why)}`);
      const key = r === null ? "end" : r.offer.key.slice(2);
      if (door.ends(key) && i < all.length - 1) throw new CannotError(`"${line}": a line is one turn, and it ends with "${c}"`);
      now = door.play(now, key);
      return key;
    });
  };
  const lines = typed.map(keysOf);
  const looks = await threads("put it down look", 2, (work) => {
    const hands: Hands = async (pieces, how) => (await work(pieces.map((piece): Job => ({ look: { at, heard, piece, how } })))) as Awaited<ReturnType<Hands>>;
    return lines.length === 0 ? findLinesBy(door, at, hands, waysAt(door, at)) : lookAheadBy(door, at, lines, hands);
  });
  return { door, at, looks, here };
}
export async function look(p: Pid, way: Way, typed: readonly string[], knows: Tools): Promise<string[]> {
  const { door, at, looks, here } = await looksAt(p, way, typed, knows);
  return tellLook(door, at, looks, (now, key) => offersOn(p, here(now)).find((o) => o.key === `f:${key}`)?.words ?? door.says(now, key)).map(inRungs);
}

// ---------------------------------------------------------------------------
// The answers on a page.

/** An answer: the keys that make it, what they are called, and the run once they are pressed. */
type Answer = { readonly key: string; readonly words: string; readonly state: RunState };
/** What they fight with. Rungs and minutes are no part of it: they come out of the fights. */
const stand = (s: RunState): string => JSON.stringify([s.deck.map((c) => `${c.id} ${c.level}`).sort(), s.artifacts.map((a) => a.id).sort(), s.healthMax]);
/** Verbs that only lead away, or on to a page nobody has seen. */
const NOT = new Set(["go", "leave", "back", "pass", "decline", "on", "fight"]);

/** `dark`: answers of which nobody knows before what they bring. */
export function answersOn(p: Pid, way: Way): { readonly answers: readonly Answer[]; readonly dark: readonly string[] } {
  const from = stateOf(way), by = new Map<string, Answer>(), dark: string[] = [], was = stand(from);
  const walk = (s: RunState, path: readonly { readonly key: string; readonly words: string }[]): void => {
    const does = new Map(p.run.legal(s).map((a) => [a.key, a.do] as const));
    for (const o of offersOn(p, { difficulty: way.difficulty, start: s, steps: [] })) {
      const verb = does.get(o.key);
      if (!o.listed || verb === undefined || NOT.has(verb)) continue;
      const r = p.run.step(s, o.key), now = [...path, o];
      if (!r.ok) continue;
      if (verb === "choose" && r.reveals) { dark.push(o.words); continue; }
      const is = stand(r.state);
      // One of several to be picked is an answer by itself: what they would do together is no more than that.
      if (is !== was) { if (!by.has(is)) by.set(is, { key: now.map((x) => x.key).join(" "), words: now.length === 1 ? o.words : `"${now.map((x) => x.words).join("; ")}"`, state: r.state }); }
      else if (r.state.asks[0]?.ask === "pick" && path.length === 0) walk(r.state, now);
    }
  };
  walk(from, []);
  return { answers: [...by.values()], dark };
}
/** Whether one may go on from here with what one has. */
const refusable = (p: Pid, s: RunState): boolean => p.run.legal(s).some((a) => a.do === "pass" || a.do === "decline" || a.do === "leave" || a.do === "back");

// ---------------------------------------------------------------------------
// The fights they are tried in.

type Role = "plain" | "hard" | "boss";
/** One place in a round: who may stand there, another one each round. */
type Spot = { readonly role: Role; readonly of: readonly Pick<Order, "group" | "floor" | "times">[] };
/** How often a round has each kind: what can end a run is asked most. */
const TIMES: Readonly<Record<Role, number>> = { plain: 4, hard: 2, boss: 4 };
/** The row of an act's last fight. */
const LAST = 12;
/** Which act the next fight is in: with its last one won, the act after it. */
const actAhead = (s: RunState): number => (s.chart.stops.find((x) => x.id === s.path.at(-1))?.kind === "boss" ? s.act + 1 : s.act);
const floorFrom0 = (p: Pid, act: number, row: number): number => p.says.floorOf(act, row) - 1;
/** Fights an answer has before half of them go: of four alone the luck was worth 37 hundredths of the rungs. */
const LEAST = 8;
/** Where only the lift is left the most is less: such a fight takes ten times as long as one on a floor below. */
const MOST = { all: WEIGHING.most, lift: 48 } as const;
/**
 * For what has not been met yet, so many times what those want who have: for each floor further up, on a whole floor, and at the lift. A guess at what stands ahead
 * by somebody who has seen a few floors, and the answer says so. By the game's own rule four floors more are half as much again to twice as much.
 */
const BIGGER = { floor: 1.15, hard: 1.3, boss: 1.5 } as const;

/** The floors ahead in this act that can still be come to and have one of these, by the map. Of an act whose map is not there yet: where the last one had them. */
function floorsAhead(p: Pid, s: RunState, kind: "fight" | "hard"): number[] {
  const { stops } = s.chart, on = stops.find((x) => x.id === s.path.at(-1)), seen = new Set<string>(), walk = (ids: readonly string[]): void => { for (const id of ids) if (!seen.has(id)) { seen.add(id); walk(stops.find((x) => x.id === id)!.next); } };
  walk(on === undefined || on.kind === "boss" ? stops.filter((x) => x.row === 0).map((x) => x.id) : on.next);
  return [...new Set(stops.filter((x) => seen.has(x.id) && x.kind === kind).map((x) => floorFrom0(p, actAhead(s), x.row)))].sort((a, b) => a - b);
}
/** So many of these, from the first to the last. */
const spread = <T>(of: readonly T[], n: number): T[] => (of.length <= n ? [...of] : Array.from({ length: n }, (_, i) => of[Math.round((i * (of.length - 1)) / (n - 1))]!));
const turned = <T>(of: readonly T[], by: number): T[] => of.map((_, k) => of[(k + by) % of.length]!);

/** By the map and the wiki: who can still come on those floors, and the act's last fight, the lift by each of its ways. */
function byAll({ p, groups, stands }: Kit, s: RunState): Spot[] {
  const act = actAhead(s), last = floorFrom0(p, act, LAST);
  const inRank = (rank: Rank, floor: number): string[] => { const all = Object.keys(groups).filter((id) => groups[id]!.act === act && groups[id]!.rank === rank && groups[id]!.soft !== true && stands(id, floor)), fresh = all.filter((id) => !s.shown.groups.includes(id)); return fresh.length > 0 ? fresh : all; };
  const on = (role: "plain" | "hard", rank: "fight" | "hard"): Spot[] => spread(floorsAhead(p, s, rank), TIMES[role]).map((floor, i) => ({ role, of: turned(inRank(rank, floor), i).map((group) => ({ group, floor, times: 1 })) }));
  return [...on("plain", "fight"), ...on("hard", "hard"), ...Array.from({ length: TIMES.boss }, (_, i): Spot => ({ role: "boss", of: turned(inRank("boss", last), i).map((group) => ({ group, floor: last, times: 1 })) }))];
}
/** By the map and what this run has met: those people again, made bigger for the floors that they were not on. */
function byMet(p: Pid, s: RunState, all: readonly Met[]): Spot[] {
  if (all.length === 0) return [];
  // Up there it begins anew: whoever has been met in this act stands for it, and before that those of the last one, from its first floor on.
  const act = actAhead(s), here = all.filter((x) => x.act === act), met = here.length > 0 ? here : all, from = floorFrom0(p, act, 0), last = floorFrom0(p, act, LAST);
  const plain = met.filter((x) => x.rank === "fight"), hard = met.filter((x) => x.rank === "hard"), base = (plain.length > 0 ? plain : met).slice(-TIMES.plain);
  const as = (of: readonly Met[], floor: number, more: number) => of.map((x) => ({ group: x.group, floor: x.floor, times: BIGGER.floor ** Math.max(0, floor - Math.max(from, x.floor)) * more }));
  return [
    ...spread(floorsAhead(p, s, "fight"), TIMES.plain).map((floor, i): Spot => ({ role: "plain", of: turned(as(base, floor, 1), i) })),
    ...spread(floorsAhead(p, s, "hard"), TIMES.hard).map((floor, i): Spot => ({ role: "hard", of: turned(hard.length > 0 ? as(hard, floor, 1) : as(base, floor, BIGGER.hard), i) })),
    ...Array.from({ length: TIMES.boss }, (_, i): Spot => ({ role: "boss", of: turned(as(base, last, BIGGER.boss), i) })),
  ];
}

/** Who the answers were tried against, in words. */
function foughtBy(p: Pid, knows: Tools, round: readonly Spot[], act: number): string {
  const lift = act === 1, last = lift ? "the lift" : "the corner";
  const floors = (role: Role): string => list([...new Set(round.filter((x) => x.role === role).flatMap((x) => x.of.map((o) => o.floor)))].sort((a, b) => a - b).map((n) => String(p.says.floorOf(1, n))));
  const n = (role: Role): number => round.filter((x) => x.role === role).length, some = (role: Role, words: string): string[] => (n(role) === 0 ? [] : [words]);
  if (knows === "all" && n("boss") === round.length) return `Only ${last} is still ahead: they are fights there${lift ? ", by each of its two ways as often" : ""}`;
  if (knows === "all") return `They are fights that can still come, by the map and the wiki: ${list([...some("plain", `ordinary ones (floor ${floors("plain")})`), ...some("hard", `whole floors (${floors("hard")})`), `${last}${lift ? " by each of its two ways" : ""}, ${n("boss")} times in ${round.length}`])}`;
  const names = [...new Set(round.flatMap((x) => x.of.map((o) => p.words.GROUP_NAMES[o.group] ?? o.group)))];
  return `They are a guess at what is ahead, made of people you have met (${list(names)}): for each floor higher up they want it ${Math.round(100 * (BIGGER.floor - 1))} percent more, ${n("hard") === 0 ? "" : `on a whole floor you have not seen the like of ${BIGGER.hard} times that, `}and in the place of ${last}, whose people you have not met, ${BIGGER.boss} times that. How ${last} itself is won is not in it`;
}
/** @yard/sim's words for a fight, in this game's. */
const HERE = [["in plain fights", "in ordinary fights"], ["in hard fights", "on whole floors"], ["of 100 health", "hundredths of the rungs"]] as const;
const said = (line: string, act: number): string => HERE.reduce((l, [theirs, ours]) => l.replaceAll(theirs, ours), line.replaceAll("against the boss", act === 1 ? "at the lift" : "at the corner"));

export type Weighing = { readonly lines: readonly string[]; readonly fights: number };
export async function weigh(p: Pid, way: Way, knows: Tools): Promise<Weighing> {
  const state = stateOf(way);
  if (inFight(p, state) !== null || p.run.ended(state) !== null) throw new CannotError("weigh needs a page between two fights; in a fight there is look");
  const { answers, dark } = answersOn(p, way), nobody = dark.length === 0 ? [] : [`Not tried, for nobody knows before what it brings: ${list(dark)}.`], none = (line: string): Weighing => ({ lines: [line, ...nobody], fights: 0 });
  if (answers.length === 0) return none("Nothing on this page changes what you fight with, as far as it can be known before.");
  const met = metIn(p, way), heard = heardIn(met, knows), kit = await openKit(p), round = knows === "all" ? byAll(kit, state) : byMet(p, state, met), act = actAhead(state);
  if (round.length === 0) return none("This run has met nobody yet, so there is nothing to try the answers in.");
  // Where a page lets nobody by without an answer, as it is now is none.
  const all = [...(refusable(p, state) ? [{ key: null, words: "as it is now", state }] : []), ...answers];
  if (all.length < 2) return none("There is one answer here, so nothing to weigh it against.");
  const scores: number[][] = all.map(() => []), at = (n: number): Spot => round[n % round.length]!;
  const roles = [...new Set(round.map((x) => x.role))];
  // As the page's bar has it: they are at home once the minutes are gone.
  const noon = act === state.act && state.gold === 0 ? { wants: noonIn(kit, met) } : null;
  let fights = 0;
  const its = await threads<readonly Weighed[]>("put it down weigh", 4, (work) => weighBy(all.length, async (asked) => {
    const orders = asked.flatMap(({ which, from, to }) => Array.from({ length: to - from }, (_, i): Job => {
      const n = from + i, { of } = at(n), { deck, artifacts, healthMax } = all[which]!.state;
      return { fight: { deck, artifacts, healthMax, difficulty: way.difficulty, noon, ...of[Math.floor(n / round.length) % of.length]!, seed: 1000 + n, heard } };
    }));
    const got = (await work(orders)) as readonly number[];
    fights += orders.length;
    let i = 0;
    return asked.map(({ which, from, to }) => { const its = got.slice(i, (i += to - from)); scores[which]!.push(...its); return its; });
  }, { least: round.length * Math.ceil(LEAST / round.length), most: round.length * Math.ceil((roles.length === 1 ? MOST.lift : MOST.all) / round.length) }, round.length));
  const apart = apartIn(its, scores, roles.length === 1 ? [] : roles, (n) => at(n).role), called = new Map(answers.map((a) => [a.key, a.words]));
  const tried = its.map((x, i): Tried => ({ key: all[i]!.key, also: [], ...x, apart: apart[i]!, played: null }));
  return { fights, lines: [
    `Nothing has changed. Each answer fought the same fights with the same luck, from whole rungs, played by a quick, plain player: what rungs, minutes or anything else outside a fight is worth is not in it, nor what two answers would do together. ${foughtBy(p, knows, round, act)}${noon === null ? "" : `. It is past ${p.says.hourOf(state.act)}, so each has one more of them, not always the same one${noon.wants === null ? ", and how much he wants it is a guess" : ""}`}:`,
    ...tellWeighed(tried, (key) => called.get(key) ?? key).map((l) => `  ${said(l, act)}`), ...nobody,
  ] };
}
