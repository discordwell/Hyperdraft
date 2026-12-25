// What a call does: commands in order until something new is to be seen, and what a run comes to.

import { read } from "../hold/words.ts";
import { GAME, floorIn, inFight } from "./game.ts";
import type { Fight, Pid, RunState, Shown } from "./game.ts";
import { happened } from "./happened.ts";
import { UNDO, hashOf, stateOf, stepOn, undoOn } from "./store.ts";
import type { Line, Way } from "./store.ts";
import { offersOn, whyNot } from "./words.ts";

export type Played = {
  readonly lines: readonly Line[]; readonly way: Way;
  /** Why not all was done: a command that can't be, or something new to see. */
  readonly stop: { readonly refused: boolean; readonly command: string; readonly why: string } | null;
  readonly left: readonly string[];
};

/** What a page is. A question which key of the deck it shall be shows nothing new, so whoever knew the answer may say it in the same call. */
const pageIs = (s: RunState): string => ((ask) => (ask === undefined ? `${s.place.at} ${"group" in s.place ? s.place.group : "id" in s.place ? s.place.id : s.path.length}` : JSON.stringify(ask)))(s.asks.find((a) => a.ask !== "pick"));

/** The doors ahead have been on the map since the run began. */
const atMap = (s: RunState): boolean => s.place.at === "chart" && s.asks.every((a) => a.ask === "pick");

export function play(p: Pid, from: Way, commands: readonly string[], first: number): Played {
  const lines: Line[] = [];
  let way = from;
  for (let i = 0; i < commands.length; i++) {
    const command = commands[i]!, r = read(offersOn(p, way), command, i === 0), refuse = (why: string): Played => ({ lines, way, stop: { refused: true, command, why }, left: commands.slice(i + 1) });
    if (!r.ok) return refuse(whyNot(p, way, command, r.why));
    const { key, words } = r.offer, was = stateOf(way), log = (said: string, what: readonly string[]): void => void lines.push({ line: first + lines.length, key, words: said, happened: what, after: hashOf(stateOf(way)) });
    if (key === UNDO) {
      const { to, named } = undoOn(p, way)!;
      way = { ...way, steps: way.steps.slice(0, to) };
      log(words, [`Taken back: ${named.words}`]);
      continue;
    }
    const next = stepOn(p, way, key, words);
    if ("why" in next) return refuse(next.why);
    way = next;
    const { state, reveals } = way.steps.at(-1)!.done;
    log(words, happened(p, p.client.engine.observe(was), way.steps.at(-1)!.done, p.client.engine.observe(state), key));
    if (i + 1 >= commands.length) break;
    const why = p.run.ended(state) !== null ? "the run is over" : pageIs(was) !== pageIs(state) && !atMap(state) ? "another page came" : key === "f:end" ? "the turn ended" : reveals ? "something new came up" : null;
    if (why !== null) return { lines, way, stop: { refused: false, command, why }, left: commands.slice(i + 1) };
  }
  return { lines, way, stop: null, left: [] };
}

/** One fight. `day` is the floor, `tier` fight, hard or boss, `hpLost` the rungs that broke in it: what is mended after it is not taken off. */
export type Fought = { readonly act: number; readonly day: number; readonly name: string; readonly tier: string; readonly hpStart: number; readonly hpLost: number; readonly turns: number; readonly result: "won" | "lost" | "in progress" };
export type Summary = {
  readonly game: string; readonly difficulty: string; readonly result: "won" | "lost" | "in progress"; readonly act: number; readonly day: number; readonly hp: number; readonly maxHp: number; readonly minutes: number;
  readonly deck: readonly string[]; readonly relics: readonly string[]; readonly lines: number; readonly rejected: number; readonly encounters: readonly Fought[];
};

export function summarize(p: Pid, way: Way, lines: number, rejected: number): Summary {
  const encounters: Fought[] = [], end = stateOf(way), result = p.run.ended(end) ?? "in progress", now = inFight(p, end);
  let hpStart = 0;
  const fought = (s: RunState, last: Fight, how: Fought["result"]): void => {
    if (s.place.at === "fight") encounters.push({ act: s.act, day: floorIn(p, s), name: p.words.GROUP_NAMES[s.place.group] ?? s.place.group, tier: s.place.rank, hpStart, hpLost: hpStart - p.beam.health(last), turns: last.turn, result: how });
  };
  for (const { before, done } of way.steps) {
    const { state, events } = done, was = before.place.at === "fight", is = state.place.at === "fight";
    if (!was && is) hpStart = before.health;
    if (was && !is) fought(before, events.flatMap((e) => (e.e === "fight" ? [(e.event as Shown).fight] : [])).at(-1)!, p.run.ended(state) === "lost" ? "lost" : "won");
  }
  if (now !== null) fought(end, now, "in progress");
  return {
    game: GAME, difficulty: way.difficulty, result, act: end.act, day: floorIn(p, end), hp: now === null ? end.health : p.beam.health(now), maxHp: end.healthMax, minutes: end.gold,
    deck: end.deck.map((c) => p.client.cardName(c.id, c.level)), relics: end.artifacts.map((a) => p.words.words.name(a.id)), lines, rejected, encounters,
  };
}
