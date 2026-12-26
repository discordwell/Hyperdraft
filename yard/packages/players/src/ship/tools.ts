// The two tools a player may be given: the look ahead in a fight, and the weighing of a stop's answers between two fights. Both are
// @yard/sim's (ahead.ts, weigh.ts); here is what they need of PONDEROUS.

import type { LookDid, LookFor, Outlook } from "../../../sim/src/ahead.ts";
import { findLinesBy, lookAheadBy, tellLook } from "../../../sim/src/ahead.ts";
import type { Fight, Her } from "../../../sim/src/doors/broadside.ts";
import { ponderous } from "../../../sim/src/doors/broadside.ts";
import type { Tried, Weighed } from "../../../sim/src/weigh.ts";
import { apartIn, tellWeighed, weighBy } from "../../../sim/src/weigh.ts";
import { splitCommands } from "../hold/play.ts";
import type { Knows } from "../hold/store.ts";
import { withThreads } from "../threads.ts";
import { inFight } from "./game.ts";
import type { Run, Ship } from "./game.ts";
import { begun } from "./store.ts";
import { offersOn, readOn } from "./words.ts";
import { doorOf } from "./worker.ts";
import type { Did, Foe, Order, Trial } from "./worker.ts";

/** What can't be looked at or weighed, in words for whoever asked. */
export class CannotError extends Error {}

const THREADS = { worker: new URL("./worker.ts", import.meta.url), what: "broadside look and weigh", atATime: 1 };
/** @yard/sim's words, in this game's. */
const HERE = [["health", "hull"], ["in plain fights", "in short fights"], ["in hard fights", "against captains"], ["against the boss", "at the end of the act"], ["in what comes after this act", "against who comes after this act"]] as const;
const said = (line: string): string => HERE.reduce((l, [theirs, ours]) => l.replaceAll(theirs, ours), line);

/** A long fight against the last captains takes the quick player a second, and 64 deals of three lines took half a minute by themselves: so few deals, and more of them only where somebody may die or two lines lie close. */
const ASK = { deals: 8, more: 32, most: 600, few: 6, close: true };
/**
 * Seconds after which no more of it is begun, so that a look is over within a minute however busy the machine is: one took 67 where another job held
 * the threads (2026-12-25). More deals for two lines that lie close are worth less of a wait than those that show how likely a death is.
 */
const UNTIL: Readonly<Record<LookFor["what"], number>> = { begin: 10, glance: 16, round: 26, close: 18, danger: 36 };

/** `since`: from when somebody has waited for it (performance.now()), and it keeps to UNTIL; null: it takes the time it takes. */
export async function look(g: Ship, run: Run, typed: readonly string[], since: number | null = performance.now()): Promise<string[]> {
  if (inFight(run) === null) throw new CannotError("look needs a fight on the screen");
  const at = run.fight as unknown as Fight, door = doorOf(g, await ponderous(), run);
  // Nothing that was done before this look can be taken back in it, so no Undo is offered.
  const on = (fight: Fight) => begun({ ...run, fight: fight as unknown as Run["fight"] });
  const keysOf = (line: string): string[] => {
    let now = door.might(at, 0);
    return splitCommands(line).map((c, i, all) => {
      const kept = on(now), r = readOn(g, kept, offersOn(g, kept), c, i === 0);
      if (!r.ok) throw new CannotError(`"${c}" in "${line}": ${r.why}`);
      if (door.ends(r.offer.key) && i < all.length - 1) throw new CannotError(`"${line}": a line is one turn, and it ends with "${c}"`);
      now = door.play(now, r.offer.key);
      return r.offer.key;
    });
  };
  const lines = typed.map(keysOf);
  let cut = false;
  const looks = await withThreads<Order, Did, Outlook[]>({ ...THREADS, urgent: true }, (_, within) => {
    const hands: Parameters<typeof findLinesBy>[2] = async (pieces, goes, { what, least }) => {
      const did = (await within(pieces.map((piece) => ({ run, piece, goes })), since === null ? Infinity : since + 1000 * UNTIL[what], least)) as readonly (LookDid | undefined)[];
      cut ||= what === "begin" && did.includes(undefined);
      return did;
    };
    return lines.length === 0 ? findLinesBy(door, at, hands, ASK) : lookAheadBy(door, at, lines, hands, ASK);
  });
  return [
    ...(cut || looks[0]!.deals < ASK.deals ? [`The machine is busy, so there was not the time for all that a look does: these are ${looks[0]!.deals} deals. Asked again later it may say more.`] : []),
    ...tellLook(door, at, looks, (now, key) => offersOn(g, on(now)).find((o) => o.key === key)?.words ?? door.says(now, key)).map(said),
  ];
}

// ---------------------------------------------------------------------------
// The answers at a stop.

/** An answer: what is typed for it, what it costs or brings besides, and the run once she has sailed with it. */
type Answer = { readonly key: string; readonly words: string; readonly then: Run };
/** What she fights with. Her hull and her steel are no part of it: they are told beside it. */
const stand = (s: Run): string => JSON.stringify([[...s.deck].sort(), s.sits, s.of]);
/** Orders that leave the stop, or pay for what nobody can see before. */
const LEAVES = new Set(["sail", "look"]);
/** What a signal or a part asks once it is chosen, and which orders answer it. The course and the card are questions of their own. */
const ASKED: Readonly<Record<string, string>> = { refit: "refit", strike: "strike", place: "place" };

/** Every order of this stop that changes what she fights with, each by itself on top of what is chosen here by now. */
export function answersOn(g: Ship, from: Run): readonly Answer[] {
  const now = g.run.see(from), was = stand(now.then), by = new Map<string, Answer>();
  const walk = (s: Run, path: readonly { readonly key: string; readonly words: string }[], asks: string | null): void => {
    for (const { key, words, listed } of offersOn(g, begun(s))) {
      const [verb = ""] = key.split(":");
      if (!listed || LEAVES.has(verb) || (asks !== null && verb !== ASKED[asks])) continue;
      const next = g.run.step(s, key).state, r = g.run.see(next), said = [...path, { key, words }];
      if (asks === null && r.asks !== null && r.asks in ASKED && r.asks !== now.asks) { walk(next, said, r.asks); continue; }
      const is = stand(r.then), steel = r.then.steel - now.then.steel, hull = r.then.hull - now.then.hull;
      if (is === was || by.has(is)) continue;
      const costs = [[steel, "steel"], [hull, "hull"]].flatMap(([n, of]) => (n === 0 ? [] : [`${Number(n) > 0 ? "+" : ""}${n} ${of}`])).join(", ");
      by.set(is, { key: said.map((x) => x.key).join(" "), words: `${said.map((x) => x.words).join("; ")}${costs === "" ? "" : ` (${costs})`}`, then: r.then });
    }
  };
  if (from.place === "stop") walk(from, [], null);
  return [...by.values()];
}

// ---------------------------------------------------------------------------
// The fights they are tried in.

type Role = "plain" | "hard" | "boss" | "ready";
/** One place in a round, and who may stand there: another one each round. */
type Spot = { readonly role: Role; readonly of: readonly Foe[] };
/** How often a round has each kind: about as often as a way through an act has it, and what can end the run more often. In the last act the end is all that comes after. */
const TIMES = { plain: 1, hard: 5, boss: 4, ready: 1 } as const;
/** Rounds at the most. */
const ROUNDS = 15;
/** After so many rounds it looks who is out, and the better half goes on. With more than MANY answers it looks sooner: a foundry with six full bays has thirty. */
const LOOKS = 3, SOON = 2, MANY = 12;

/** Who can still be met in this act, by the ways that lead on from here. */
function ahead(g: Ship, s: Run): { readonly captains: string[]; readonly fights: string[] } {
  const met = new Set<string>(), captains = new Set<string>();
  let lanes = new Set(g.run.see(s).course.nexts);
  for (let row = s.at; row < s.chart.rows.length; row++) {
    for (const l of lanes) { const q = s.chart.rows[row]![l]!; if (q.id !== undefined) (q.kind === "captain" ? captains : met).add(q.id); }
    lanes = new Set(row + 1 < s.chart.rows.length ? [...lanes].flatMap((l) => [...g.on(s.chart, row, l)]) : []);
  }
  return { captains: [...captains].sort(), fights: [...met].sort() };
}
/** Who may hold the last act: the map tells his name before that, and three go by one name. */
function lastOnes(g: Ship, s: Run): readonly string[] {
  const { acts, harder, heirs } = g.fight.ROAD, name = (id: string): string => g.run.captain(id, s.left, s.lost).name, told = name(g.run.holds(s, acts.length - 1));
  return acts.at(-1)!.end.filter((id) => s.lost !== undefined || !heirs.includes(id)).map((id) => (s.hard === "hard" ? harder[id] : undefined) ?? id).filter((id) => name(id) === told);
}
/**
 * A round of fights. `all`: who waits on the ways ahead, as he is in the game, and the last captain of the run. `page`: the same captains by
 * what the map says of them, the short fights she has had in this run, and for what comes after this act its end made bigger.
 */
function roundOf(g: Ship, s: Run, knows: Exclude<Knows, "none">): readonly Spot[] {
  const last = g.table.ACTS.length - 1, { captains, fights } = ahead(g, s), as = knows === "all" ? "is" : "told", had = [...new Set(s.log.filter((x) => x.kind === "fight" && x.id !== undefined).map((x) => x.id!))].sort();
  const short = knows === "all" ? fights : had, times = { ...TIMES, ...(s.act === last && { boss: TIMES.boss + TIMES.ready, ready: 0 }) }, foe = (id: string, how: Foe["as"] = as): Foe => ({ id, as: how });
  const spots = (role: Role, of: readonly Foe[]): Spot[] => (of.length === 0 ? [] : Array.from({ length: times[role] }, (_, i) => ({ role, of: of.map((_, k) => of[(i + k * times[role]) % of.length]!) })));
  return [...spots("boss", [foe(s.chart.end)]), ...spots("hard", captains.map((id) => foe(id))), ...spots("plain", short.map((id) => foe(id, "is"))), ...spots("ready", knows === "all" ? lastOnes(g, s).map((id) => foe(id)) : [foe(s.chart.end, "bigger")])];
}
function foughtBy(g: Ship, s: Run, knows: Exclude<Knows, "none">, round: readonly Spot[]): string {
  const has = (role: Role): boolean => round.some((x) => x.role === role), name = (id: string): string => g.run.captain(id, s.left, s.lost).name, end = `${name(s.chart.end)} at the end of the act`;
  const who = [...(has("hard") ? ["the captains on the ways ahead"] : []), `${end}, most often`, ...(has("plain") ? [knows === "all" ? "the short fights on those ways" : "the short fights you have had"] : []), ...(has("ready") ? [knows === "all" ? `${name(lastOnes(g, s)[0]!)}, the last captain` : `for what comes after this act ${name(s.chart.end)} again, with a third more hull and every card refitted, which is a guess`] : [])];
  return `The fights were against ${who.slice(0, -1).join(", ")}${who.length > 1 ? ", and " : ""}${who.at(-1)}${knows === "page" ? ". Where a captain lies as it begins the map does not say, so that was another place each time" : ""}`;
}

export type Weighing = { readonly lines: readonly string[]; readonly fights: number };
/** Fights all of these and says what each came to, as `scoreOf` does. */
type Fighters = (trials: readonly Trial[]) => Promise<readonly number[]>;
const byThreads = <T>(use: (fight: Fighters) => Promise<T>): Promise<T> => withThreads<Order, Did, T>({ ...THREADS, atATime: 4 }, (work) => use(async (trials) => (await work(trials.map((trial) => ({ trial })))) as readonly number[]));
/** `by`: who has fighters for as long as the weighing lasts. */
export async function weigh(g: Ship, run: Run, knows: Exclude<Knows, "none">, by: typeof byThreads = byThreads): Promise<Weighing> {
  if (run.place !== "stop") throw new CannotError("weigh needs a stop between two fights; in a fight there is look");
  const answers = answersOn(g, run);
  if (answers.length === 0) return { lines: ["Nothing here changes what she fights with, as far as it can be known before."], fights: 0 };
  const all = [{ key: null, then: g.run.see(run).then }, ...answers], round = roundOf(g, run, knows), at = (n: number): Spot => round[n % round.length]!, scores: number[][] = all.map(() => []);
  const step = round.length * (all.length > MANY ? SOON : LOOKS);
  let fights = 0;
  const its: readonly Weighed[] = await by((fight) => weighBy(all.length, async (asked) => {
    const got = await fight(asked.flatMap(({ which, from, to }) => Array.from({ length: to - from }, (_, i): Trial => {
      const n = from + i, { deck, parts, sits, of } = all[which]!.then, { of: foes } = at(n);
      // Every fight at full hull, by a seed of its own: this run's says nothing here.
      const her: Her = { deck, parts, sits, lights: of, of, left: run.left, ...(run.lost !== undefined && { lost: run.lost }) };
      return { foe: foes[Math.floor(n / round.length) % foes.length]!, her, hard: run.hard, seed: 1000 + n };
    })));
    fights += got.length;
    let i = 0;
    return asked.map(({ which, from, to }) => { const its = got.slice(i, (i += to - from)); scores[which]!.push(...its); return its; });
  }, { least: step, most: round.length * ROUNDS }, step));
  const roles = [...new Set(round.map((x) => x.role))], apart = apartIn(its, scores, roles, (n) => at(n).role), called = new Map(answers.map((a) => [a.key, a.words]));
  // An answer may have gone out against one that was ahead then. Against the one that is ahead now its few fights may leave it open.
  const tried = its.map((x, i): Tried => ({ key: all[i]!.key, also: [], ...x, verdict: x.verdict === "less" && x.behind < 2 * x.sure ? "open" : x.verdict, apart: apart[i]!, played: null }));
  // Whether to do anything at all is the first question, so the run as it is has its line however far behind it lies.
  const names = (key: string): string => called.get(key) ?? key, tell = (of: readonly Tried[]): string[] => tellWeighed(of, names), first8 = tell(tried), [now, ...others] = tried;
  const lines = first8.some((l) => l.startsWith("as it is now")) ? first8 : [...tell(others), tell([tried.find((x) => x.verdict === "best")!, now!])[1]!];
  // Nine of its differences, played again by a player who thinks ten times as long: half as large on the whole, and of six it was sure of four held (2026-12-25).
  return { fights, lines: [
    `Nothing has changed. Each answer fought the same fights with the same luck, from full hull. The same plain player fought on both sides, who thinks no further than the turn: one who plans finds about half of these differences, and now and then none. What hull, steel or anything else outside a fight is worth is not in it, nor what two answers would do together. ${foughtBy(g, run, knows, round)}:`,
    ...lines.map((l) => `  ${said(l)}`),
  ] };
}
