// What a call does: commands in order until something new is to be seen, and what a run comes to.

import { inFight } from "./game.ts";
import type { Hold, RunState } from "./game.ts";
import { happened } from "./happened.ts";
import { groupName } from "./screen.ts";
import { hashOf, replayed } from "./store.ts";
import type { Line, Meta } from "./store.ts";
import { offersOn, read, whyNot } from "./words.ts";

export type Played = {
  readonly lines: readonly Line[]; readonly state: RunState;
  /** Why not all was done: a command that can't be, or something new to see. */
  readonly stop: { readonly refused: boolean; readonly command: string; readonly why: string } | null;
  readonly left: readonly string[];
};

export const splitCommands = (typed: string): string[] => typed.split(/[;\n]/).map((c) => c.trim()).filter((c) => c !== "");

/** Questions that a command itself brings up, and that show nothing the page before did not have: whoever knew the answer may say it in the same call. */
const OWN: ReadonlySet<string> = new Set(["further", "home", "room"]);

/** What a page is: with several wrecks, or a question of its own in front, it is still the same one. */
function pageIs(s: RunState): string {
  const ask = s.asks.find((a) => !OWN.has(a.ask));
  if (ask !== undefined) return ask.ask === "wrecks" ? ask.ask : JSON.stringify(ask);
  return `${s.place.at} ${s.place.group ?? s.place.id ?? s.at}`;
}

export function play(h: Hold, from: RunState, commands: readonly string[], first: number): Played {
  const lines: Line[] = [];
  let state = from;
  for (let i = 0; i < commands.length; ) {
    const offers = offersOn(h, state), one = commands[i]!, next = commands[i + 1];
    // Some choices of a signal have a semicolon in them.
    const both = next === undefined ? null : read(offers, `${one}; ${next}`, false), r = both?.ok === true ? both : read(offers, one, i === 0), command = both?.ok === true ? `${one}; ${next}` : one;
    const done = i + (both?.ok === true ? 2 : 1), stepped = r.ok ? h.run.step(state, r.offer.key) : null;
    if (!r.ok || stepped === null || !stepped.ok) return { lines, state, stop: { refused: true, command, why: r.ok ? (stepped as { readonly why: string }).why : whyNot(h, state, command, r.why) }, left: commands.slice(done) };
    const { key, words } = r.offer, was = state;
    state = stepped.state;
    lines.push({ line: first + lines.length, key, words, happened: happened(h, was, state, stepped.events, key), after: hashOf(state) });
    i = done;
    if (i >= commands.length) break;
    const own = OWN.has(state.asks[0]?.ask ?? "") && !stepped.reveals;
    const why = h.run.ended(state) !== null ? "the run is over" : !own && pageIs(was) !== pageIs(state) ? "another page came" : key === "f:end" ? "the turn ended" : stepped.reveals ? "something new came up" : null;
    if (why !== null) return { lines, state, stop: { refused: false, command, why }, left: commands.slice(i) };
  }
  return { lines, state, stop: null, left: [] };
}

export type Fought = { readonly act: number; readonly day: number; readonly rank: string; readonly group: string; readonly result: "won" | "lost" | "in progress"; readonly bloodLost: number; readonly turns: number };
export type Summary = { readonly game: string; readonly difficulty: string; readonly knows: string; readonly result: "won" | "lost" | "in progress"; readonly act: number; readonly day: number; readonly blood: number; readonly bloodMax: number; readonly lights: number; readonly containers: number; readonly keys: number; readonly rejected: number; readonly fights: readonly Fought[] };

export function summarize(h: Hold, meta: Meta, lines: readonly Line[], rejected: number): Summary {
  const fights: Fought[] = [];
  const of = (s: RunState): Pick<Fought, "act" | "day" | "rank" | "group"> => ({ act: s.act, day: s.day, rank: s.place.rank!, group: groupName(h, s.place.group!, s.difficulty) });
  const end = replayed(h, meta, lines, (was, is) => {
    // The last ship's fight goes over into the next one's in one step: the turns that are counted then say that one is done.
    if (inFight(was) !== null && is.tally.turns !== was.tally.turns) fights.push({ ...of(was), result: h.run.ended(is) === "lost" ? "lost" : "won", bloodLost: is.tally.bloodLost - was.tally.bloodLost, turns: is.tally.turns - was.tally.turns });
  });
  const now = inFight(end), blood = now?.blood ?? end.blood;
  if (now !== null) fights.push({ ...of(end), result: "in progress", bloodLost: Math.max(0, end.blood - now.blood), turns: now.turn });
  return { game: meta.game, difficulty: meta.difficulty, knows: meta.knows, result: h.run.ended(end) ?? "in progress", act: end.act, day: end.day, blood, bloodMax: end.bloodMax, lights: now?.lights ?? end.lights, containers: end.containers, keys: lines.length, rejected, fights };
}
