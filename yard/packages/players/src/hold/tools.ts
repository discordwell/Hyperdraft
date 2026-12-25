// The two tools a player may be given: the look ahead in a fight, and the weighing of a page's answers between two fights. Both are
// @yard/sim's (ahead.ts, weigh.ts); here is what they need of HOLD FAST.

import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import { lease } from "../../../lock/src/index.ts";
import { findLines, lookAhead, tellLook } from "../../../sim/src/ahead.ts";
import { openDoor } from "../../../sim/src/doors/hold.ts";
import type { Tried } from "../../../sim/src/weigh.ts";
import { apartIn, tellWeighed, WEIGHING, weighBy } from "../../../sim/src/weigh.ts";
import { inFight, pageOf } from "./game.ts";
import type { Hold, Meeting, Rank, RunState } from "./game.ts";
import type { Knows } from "./store.ts";
import { groupName } from "./screen.ts";
import { splitCommands } from "./play.ts";
import { offersOn, read, whyNot } from "./words.ts";
import type { Fought, Order } from "./worker.ts";

/** What a run that has the tools may go by. */
type Tools = Exclude<Knows, "none">;

/** A line that can't be played, in words for whoever typed it. */
export class CannotError extends Error {}

export async function look(h: Hold, state: RunState, typed: readonly string[]): Promise<string[]> {
  const fight = inFight(state);
  if (fight === null) throw new CannotError("look needs a fight on the screen");
  const { door: bare } = await openDoor(), at = fight as unknown as Parameters<typeof bare.play>[0];
  // Two lines with the same blood at their end may differ in what they bring home, and that is what a fight is for.
  const leaves = (f: typeof at): string => { const { containers, wrecks } = h.book.door.result(f as unknown as typeof fight), ships = wrecks.map((w) => h.tongue.name(w.foe)).sort(); return `${ships.length === 0 ? "no wreck" : `${ships.length} ${ships.length === 1 ? "wreck" : "wrecks"} (${ships.join(", ")})`}, ${containers} ${containers === 1 ? "container" : "containers"}`; };
  const door = { ...bare, leaves };
  // Nothing that was done before this look can be taken back in it.
  const { since: _, ...place } = state.place, run = (f: typeof at): RunState => ({ ...state, place: { ...place, fight: f as unknown as typeof fight } });
  const keysOf = (line: string): string[] => {
    let now = door.might(at, 0);
    return splitCommands(line).map((c) => {
      const here = run(now), r = read(offersOn(h, here), c, false);
      if (!r.ok) throw new CannotError(`"${c}" in "${line}": ${whyNot(h, here, c, r.why)}`);
      const key = r.offer.key.slice(2);
      now = door.play(now, key);
      return key;
    });
  };
  const looks = typed.length === 0 ? findLines(door, at) : lookAhead(door, at, typed.map(keysOf));
  return tellLook(door, at, looks, (now, key) => offersOn(h, run(now)).find((o) => o.key === `f:${key}`)?.words ?? door.says(now, key)).map(said);
}

// ---------------------------------------------------------------------------
// The answers on a page.

/** An answer: the keys that make it, what they are called, and the run once they are pressed. */
type Answer = { readonly key: string; readonly words: string; readonly state: RunState };
/** What she fights with. Her blood, containers and days are no part of it: they come out of the fights. */
const stand = (s: RunState): string => JSON.stringify([s.deck.map((c) => `${c.id} ${c.way} ${c.both}`).sort(), [...s.arms].sort(), s.people.map((p) => p.id).sort(), s.bloodMax]);
/** Keys that show what nobody knows yet, or that only lead away. */
const NOT = new Set(["go", "grow", "feed", "heal", "leave", "on", "back"]);
/** Steps an answer may take: a deal, its part and its way; or three finds and the end of it. */
const DEEP = 5;

export function answersOn(h: Hold, from: RunState): readonly Answer[] {
  const by = new Map<string, Answer>(), was = stand(from);
  const walk = (s: RunState, path: readonly { readonly key: string; readonly words: string }[]): void => {
    const page = pageOf(h.run.observe(s)), lifting = page.kind === "graveyard" ? page.things : null;
    for (const o of offersOn(h, s)) {
      const [verb = "", i = ""] = o.key.split(":");
      // Another part may still be picked where a way is asked for: that is an answer of its own.
      if (!o.listed || NOT.has(verb) || (verb === "pick" && path.at(-1)?.key.startsWith("pick:") === true)) continue;
      // Finds one after the other, each set of them once.
      if (lifting !== null && (verb === "down" || (verb === "lift" && (lifting[Number(i)]!.card === null || lifting.some((t, k) => t.lifted && k > Number(i)))))) continue;
      const r = h.run.step(s, o.key);
      // What a signal's dice will bring nobody knows before the press.
      if (!r.ok || (verb === "choose" && r.reveals)) continue;
      const now = [...path, o], ask = r.state.asks[0]?.ask, mine = r.state.asks.length > 0 && r.state.asks[0] !== s.asks[0];
      const goesOn = verb === "lift" || (mine && (((verb === "deal" || verb === "yes") && ask === "further") || (verb === "further" && ask === "further") || (verb === "pick") || (verb === "home" && i === "") || (ask === "room" && s.asks[0]?.ask !== "room")));
      if (goesOn && now.length < DEEP) {
        // For a part that needs a cubicle a container goes, if there is one: which part might go instead is that page's own question.
        const loose = ask === "room" && r.state.containers > 0 ? h.run.step(r.state, "over:container") : null;
        if (loose !== null && loose.ok) keep(loose.state, [...now, { key: "over:container", words: "Cut a container loose" }]);
        else walk(r.state, now);
      } else keep(r.state, now);
    }
  };
  const keep = (state: RunState, path: readonly { readonly key: string; readonly words: string }[]): void => {
    const is = stand(state);
    if (is !== was && !by.has(is)) by.set(is, { key: path.map((x) => x.key).join(" "), words: path.map((x) => x.words).join("; "), state });
  };
  if (inFight(from) === null) walk(from, []);
  return [...by.values()];
}

// ---------------------------------------------------------------------------
// The fights they are tried in.

type Role = "plain" | "hard" | "boss" | "ready";
/** One place in a round: who may stand there, another one each round. `hull`, `blows`: times what the rules say, where nothing of that size has been met. */
type Spot = { readonly role: Role; readonly of: readonly { readonly group: string; readonly rank: Rank; readonly act: number; readonly lights: number; readonly hull: number; readonly blows: number }[] };
type One = Spot["of"][number];

/** For what has not been met yet: so many times the hull and the blows of what has (the lead's numbers, 2026-12-25). */
const BIGGER = { hard: { hull: 1.3, blows: 1.2 }, boss: { hull: 3, blows: 1.2 }, act: { hull: 2.2, blows: 1.5 } } as const;
/** How often a round has each kind: what can end a run is asked most. */
const TIMES: Readonly<Record<Rank, number>> = { fight: 1, hard: 2, boss: 4 };
const ROLE: Readonly<Record<Rank, Role>> = { fight: "plain", hard: "hard", boss: "boss" };
/** Plain fights in a round, where more could come. */
const PLAIN = 4;
/** Lights that a run which goes well has left at the last fight, before its containers light more (`CITY` in the game's wiki). */
const LAST_LIGHTS = 12;
/** Rounds at the most, more where a round is short (up to the fights that @yard/sim gives an answer): a page is answered by so many fights, however fast the machine is. */
const ROUNDS = 4;

const spots = (role: Role, times: number, of: readonly One[]): Spot[] => (of.length === 0 ? [] : Array.from({ length: times }, (_, i) => ({ role, of: of.map((_, k) => of[(i + k) % of.length]!) })));
const lastLights = (h: Hold, s: RunState): number => Math.min(s.lights, LAST_LIGHTS) + s.containers * h.book.numbers.relights;

/** By the chart ahead and the wiki: who can still come in this act, and the last ship. The act behind her done, the next one's. */
function byAll(h: Hold, s: RunState): Spot[] {
  const over = s.place.at === "seam" || (s.chart.stops.find((x) => x.id === s.at)?.kind === "boss" && s.place.at !== "fight"), acts = 3, plain = { hull: 1, blows: 1 };
  const inAct = (act: number, rank: Rank): One[] => Object.entries(h.book.groups).filter(([, g]) => g.act === act && g.rank === rank).map(([group]) => ({ group, rank, act, lights: act === acts && rank === "boss" ? lastLights(h, s) : s.lights, ...plain }));
  // Which of the last ships waits in this run the page does not say before the last act, so each of them comes in turn.
  const last = (but?: string): Spot[] => spots("ready", 1, inAct(acts, "boss").filter((x) => x.group !== but));
  if (over) { const act = s.act + 1; return [...spots("plain", PLAIN, inAct(act, "fight")), ...spots("hard", TIMES.hard, inAct(act, "hard")), ...spots("boss", TIMES.boss, inAct(act, "boss")), ...(act === acts ? [] : last())]; }
  const ahead = h.run.observe(s).chart.stops.filter((x) => !x.been && x.group !== null).map((x): One => ({ group: x.group!, rank: x.kind as Rank, act: s.act, lights: x.after.lights, ...plain }));
  return [...ahead.flatMap((x) => spots(ROLE[x.rank], TIMES[x.rank], [x])), ...last(ahead.find((x) => x.rank === "boss" && s.act === acts)?.group)];
}

/** By what this run has met: those of this act as they were, and for what has not been met the same made bigger. */
function byMet(s: RunState): Spot[] {
  const over = s.place.at === "seam", act = over ? s.act + 1 : s.act, met = (s.road ?? []).filter((x) => x.group !== null && x.kind in TIMES).map((x) => ({ group: x.group!, rank: x.kind as Rank, was: x.act }));
  const as = (x: (typeof met)[number], more: { readonly hull: number; readonly blows: number }): One => { const later = x.was < act ? BIGGER.act : { hull: 1, blows: 1 }; return { group: x.group, rank: x.rank, act: x.was, lights: s.lights, hull: later.hull * more.hull, blows: later.blows * more.blows }; };
  const of = (rank: Rank): typeof met => met.filter((x) => x.rank === rank && x.was === act), some = of("fight").length > 0 ? of("fight") : met.filter((x) => x.rank === "fight"), base = some.length > 0 ? some : met, one = { hull: 1, blows: 1 };
  if (base.length === 0) return [];
  const ranked = (rank: "hard" | "boss"): Spot[] => spots(rank, TIMES[rank], of(rank).length > 0 ? of(rank).map((x) => as(x, one)) : base.map((x) => as(x, BIGGER[rank])));
  return [...spots("plain", Math.min(PLAIN, base.length), base.map((x) => as(x, one))), ...ranked("hard"), ...ranked("boss"), ...(act === 3 ? [] : spots("ready", 1, base.map((x) => as(x, BIGGER.act))))];
}

/** She as an answer leaves her, at full blood, before this fight: begun as the run begins one (rules/reckon.ts `meetingOf`). */
function meeting(h: Hold, s: RunState, x: One): Meeting {
  const { second: _, ...rest } = s, m = h.meetingOf(h.book, { ...rest, act: x.act, begins: [] }, x.rank, x.group, { blood: s.bloodMax, lights: x.lights, day: s.day });
  return { ...m, begins: [], rules: { ...m.rules, foeHull: m.rules["foeHull"]! * x.hull, foeHits: m.rules["foeHits"]! * x.blows } };
}

// ---------------------------------------------------------------------------
// Threads.

/** Fights a thread is given at a time: few, for one may last as long as ten others. */
const AT_A_TIME = 4;
/**
 * Threads that fight for as long as `use` runs: one at once, for somebody waits for this page and a long job may hold every slot of the
 * machine (it did for two minutes and more, 2026-12-25), and the others as slots come free.
 */
async function withThreads<T>(use: (fight: (orders: readonly Order[]) => Promise<readonly number[]>) => Promise<T>): Promise<T> {
  const threads: Worker[] = [];
  let put: (w: Worker) => void = () => {}, over = false;
  const more = (n: number): void => { for (let i = 0; i < n && !over; i++) { const w = new Worker(new URL("./worker.ts", import.meta.url)); threads.push(w); put(w); } };
  more(1);
  const slots = lease(Math.min(8, availableParallelism()) - 1, { what: "hold weigh", onGrant: more, onWait: () => {} });
  try {
    return await use((orders) => new Promise((done, failed) => {
      const scores: number[] = Array.from({ length: orders.length }, () => 0);
      let next = 0, out = orders.length;
      const feed = (w: Worker): void => { if (next < orders.length) { const from = next; next += AT_A_TIME; w.postMessage({ from, orders: orders.slice(from, next) }); } };
      put = (w) => {
        w.removeAllListeners();
        w.on("error", failed);
        w.on("message", ({ from, scores: got }: Fought) => { got.forEach((x, i) => (scores[from + i] = x)); out -= got.length; if (out === 0) done(scores); else feed(w); });
        feed(w);
      };
      for (const w of threads) put(w);
      if (out === 0) done(scores);
    }));
  } finally {
    over = true;
    slots.release();
    await Promise.all(threads.map((w) => w.terminate()));
  }
}

/** Who the answers were tried against, in words. */
function foughtBy(h: Hold, s: RunState, knows: Tools, round: readonly Spot[]): string {
  if (knows === "all") return "They are the fights that can still come in this act, by the chart and the wiki: a plain one once a round, a prison ship twice, the ship across the way out four times, and one of the last ships";
  const its = round.flatMap((x) => x.of.map((one) => ({ ...one, role: x.role }))), named = (of: typeof its): string => [...new Set(of.map((x) => groupName(h, x.group, s.difficulty)))].join("; ");
  const as = its.filter((x) => x.hull === 1 && x.blows === 1), n = (x: number): string => String(Math.round(10 * x) / 10), KINDS: Readonly<Record<Role, string>> = { plain: "a plain fight", hard: "a prison ship", boss: "the way out", ready: "the next act" };
  const more = [...new Set(its.filter((x) => !as.includes(x)).map((x) => `${n(x.hull)} times the hull and ${n(x.blows)} times the blows for ${KINDS[x.role]}`))];
  return `They are ${[...(as.length === 0 ? [] : [`fights you have met (${named(as)})`]), ...(more.length === 0 ? [] : [`a guess at what you have not met, made of ${as.length === 0 ? named(its) : "them"}: ${more.join(", ")}`])].join(", and ")}`;
}
/** @yard/sim's words for a fight, in this game's. */
const HERE = [["against the boss", "at the way out"], ["in hard fights", "at prison ships"], ["health", "blood"]] as const;
const said = (line: string): string => HERE.reduce((l, [theirs, ours]) => l.replaceAll(theirs, ours), line);

export type Weighing = { readonly lines: readonly string[]; readonly fights: number };
export async function weigh(h: Hold, state: RunState, knows: Tools): Promise<Weighing> {
  if (inFight(state) !== null || h.run.ended(state) !== null) throw new CannotError("weigh needs a page between two fights; in a fight there is look");
  const answers = answersOn(h, state);
  if (answers.length === 0) return { lines: ["Nothing on this page changes what you fight with, as far as it can be known before."], fights: 0 };
  const round = knows === "all" ? byAll(h, state) : byMet(state);
  if (round.length === 0) return { lines: ["This run has met no ship yet, so there is nothing to try the answers in."], fights: 0 };
  // Where a page lets nobody by without an answer, as it is now is none.
  const now = answers.length > 0 && refusable(h, state), all = [...(now ? [{ key: null, words: "as it is now", state }] : []), ...answers];
  if (all.length < 2) return { lines: ["There is one answer here, so nothing to weigh it against."], fights: 0 };
  const scores: number[][] = all.map(() => []), at = (n: number): Spot => round[n % round.length]!;
  let fights = 0;
  const its = await withThreads((fight) => weighBy(all.length, async (asked) => {
    const orders = asked.flatMap(({ which, from, to }) => Array.from({ length: to - from }, (_, i): Order => { const n = from + i, r = Math.floor(n / round.length), { of } = at(n); return { meeting: meeting(h, all[which]!.state, of[r % of.length]!), seed: 1000 + n }; }));
    const got = await fight(orders);
    fights += orders.length;
    let i = 0;
    return asked.map(({ which, from, to }) => { const its = got.slice(i, (i += to - from)); scores[which]!.push(...its); return its; });
  }, { least: round.length, most: round.length * Math.max(ROUNDS, Math.ceil(WEIGHING.most / round.length)) }, round.length));
  const roles = [...new Set(round.map((x) => x.role))], apart = apartIn(its, scores, roles, (n) => at(n).role), called = new Map(answers.map((a) => [a.key, a.words]));
  const tried = its.map((x, i): Tried => ({ key: all[i]!.key, also: [], ...x, apart: apart[i]!, played: null }));
  return { fights, lines: [
    `Nothing has changed. Each answer fought the same fights with the same luck, from full blood, played by a quick, plain player: what a rest, containers or anything else outside a fight is worth is not in it, nor what two answers would do together. ${foughtBy(h, state, knows, round)}:`,
    ...tellWeighed(tried, (key) => called.get(key) ?? key).map((l) => `  ${said(l)}`),
  ] };
}
/** Whether one may go on from here with what one has. */
const refusable = (h: Hold, s: RunState): boolean => h.run.legal(s).some(({ key }) => { const r = h.run.step(s, key); return r.ok && stand(r.state) === stand(s) && !key.startsWith("lift:"); });
