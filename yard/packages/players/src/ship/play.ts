// What a call does: commands in order until something new is to be seen, and what a run comes to.

import { inFight } from "./game.ts";
import type { Run, Ship } from "./game.ts";
import { cardName } from "./game.ts";
import { happened } from "./happened.ts";
import { hashOf, stepped } from "./store.ts";
import type { Kept, Line, Meta } from "./store.ts";
import { offersOn, readOn } from "./words.ts";

export type Played = {
  readonly lines: readonly Line[]; readonly kept: Kept;
  /** Why not all was done: a command that can't be, or something new to see. */
  readonly stop: { readonly refused: boolean; readonly command: string; readonly why: string } | null;
  readonly left: readonly string[];
};

/** Why nobody can go on without looking: what lies there now could not be known before. */
function news(was: Run, is: Run, key: string, drawn: boolean): string | null {
  if (is.place === "end") return "the run is over";
  const f = inFight(was), now = inFight(is);
  if (f !== null && now === null) return "the fight is over";
  if (key === "end") return "the turn ended";
  if (key === "sail") return now !== null ? "a fight begins" : "she has come to another stop";
  if (key === "look") return "something came up";
  if (f === null || now === null) return null;
  return drawn ? "a card came up" : null;
}

export function play(g: Ship, from: Kept, commands: readonly string[], first: number): Played {
  const lines: Line[] = [];
  let kept = from;
  for (const [i, command] of commands.entries()) {
    const offers = offersOn(g, kept), r = readOn(g, kept, offers, command, i === 0);
    if (!r.ok) return { lines, kept, stop: { refused: true, command, why: kept.run.place === "end" ? "the run is over" : r.why }, left: commands.slice(i + 1) };
    const { key, words } = r.offer, was = kept.run, done = stepped(g, kept, key);
    kept = done.kept;
    lines.push({ line: first + lines.length, key, words, happened: happened(g, was, kept.run, key, done.events, done.met, done.his), after: hashOf(kept.run) });
    const why = i + 1 < commands.length ? news(was, kept.run, key, done.events.some((e) => e.t === "draw")) : null;
    if (why !== null) return { lines, kept, stop: { refused: false, command, why }, left: commands.slice(i + 1) };
  }
  return { lines, kept, stop: null, left: [] };
}

export type Encounter = { readonly act: number; readonly day: number; readonly name: string; readonly tier: string; readonly hpStart: number; readonly hpLost: number; readonly turns: number; readonly result: "victory" | "loss" | "away" | "in progress" };
export type Summary = { readonly game: string; readonly difficulty: string; readonly knows: string; readonly result: "won" | "lost" | "in progress"; readonly act: number; readonly day: number; readonly hp: number; readonly maxHp: number; readonly steel: number; readonly deck: readonly string[]; readonly parts: readonly string[]; readonly lines: number; readonly rejected: number; readonly encounters: readonly Encounter[] };

/** How the run stands or ended, in the shape of session.ts's: a day is a stop of the map, hp her hull. */
export function summarize(g: Ship, meta: Meta, run: Run, lines: number, rejected: number): Summary {
  const name = (id: string): string => g.run.lineup(id)?.name ?? id, turns = (keys: readonly string[] | undefined): number => (keys ?? []).filter((k) => k === "end").length;
  const encounters: Encounter[] = run.log.filter((x) => x.id !== undefined).map((x) => ({ act: x.act + 1, day: x.at, name: name(x.id!), tier: x.kind, hpStart: x.before, hpLost: x.before - x.left, turns: turns(x.match?.keys), result: x.away ? "away" : x.left > 0 ? "victory" : "loss" }));
  const f = inFight(run), hp = f === null ? run.hull : g.fight.see(f).me.hull;
  if (f !== null) encounters.push({ act: run.act + 1, day: run.at, name: name(run.fighting!), tier: g.run.stopAt(run).kind, hpStart: run.hull, hpLost: run.hull - hp, turns: turns(run.match?.keys) + 1, result: "in progress" });
  return { game: meta.game, difficulty: meta.difficulty, knows: meta.knows, result: run.end ?? "in progress", act: run.act + 1, day: run.at, hp, maxHp: run.of, steel: run.steel, deck: run.deck.map((id) => cardName(g, id)), parts: run.parts.map((id) => g.words.parts[id]?.name ?? id), lines, rejected, encounters };
}
