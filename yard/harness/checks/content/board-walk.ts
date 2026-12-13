// The run's own board, read through the engine with no page (ask delve T7-pay-order: `screen.harder-way` read the board's
// ways first at T7, where no lane could mend them). Whole runs are walked from a new run to their end on both
// difficulties: on the board, by a player who puts off the act's midpoint and its harder fights while another way is
// open, so the days that force them come; in a fight and anywhere else, by the sim's greedy play, every foe at 1 health
// and the hero's health topped up after every step, as delve's T7 r10 premise probe walked its runs (the board's days
// read neither, and a run that dies or stalls in its first fights reads no board).
// Every board the walk meets is read for:
//
// - **One way and nothing else**: its legal actions are a single way on (a lead's route, a walk into a street case, a
//   stop of a map) and nothing more: a page with one choice (WORDS.md rule 8), with the rule that forced the day.
// - **A harder way beside a plain one**: a way to a fight of the elite tier (its lead's kind, its case's tier, its map
//   stop's kind) offered with a plain way on the same board, so a player chooses the harder fight.
//
// A run on a map is read from its acts' maps, made as a run makes them, with no walk (`readMaps`).

import type { Action, Game, GameState, LegalAction, MapStop } from "../../../packages/core/src/index.ts";
import { harderKinds, initialRun, legalActions, makeMap, mustFollow, newRun, seed, step } from "../../../packages/core/src/index.ts";

/** A board with one way on and nothing else, where the walk met it. */
export type LoneWay = {
  readonly seed: number;
  readonly difficulty: "regular" | "hard";
  readonly act: number;
  readonly day: number;
  /** The way's name: its lead's title, "a street case", or the stop's kind word. */
  readonly way: string;
  /** Why the day held one way: the rule that forced it (120, 132), or none. */
  readonly rule: 120 | 132 | null;
};

export type BoardRead = {
  readonly runs: number;
  readonly boards: number;
  readonly lone: readonly LoneWay[];
  /** Boards that offer a harder way beside a plain one. */
  readonly harderBeside: number;
  /** Boards that offer a harder way at all. */
  readonly harderOffered: number;
};

const isWay = (a: Action): boolean => a.t === "follow" || a.t === "walkBeat" || a.t === "travel";

/** Whether a way leads to a fight of the elite tier: its lead's kind or its case's tier, or its stop's kind on a map. */
export function wayIsHarder(game: Game, state: GameState, a: Action): boolean {
  if (a.t === "follow") {
    const lead = game.content.leads[a.lead];
    if (lead === undefined) return false;
    const target = lead.target.kind === "case" ? [lead.target.case] : lead.target.routes.map((r) => r.case);
    return lead.kind === "elite" || target.some((c) => game.content.cases[c]?.tier === "elite");
  }
  if (a.t === "travel") {
    const map = game.content.map;
    const stop = state.run.map?.stops.find((s) => s.id === a.stop);
    return map !== undefined && stop !== undefined && harderKinds(map).includes(stop.kind);
  }
  return false;
}

function wayName(game: Game, state: GameState, a: Action): string {
  if (a.t === "follow") return game.content.leads[a.lead]?.title ?? a.lead;
  if (a.t === "travel") {
    const stop = state.run.map?.stops.find((s) => s.id === a.stop);
    return stop === undefined ? a.stop : (game.content.map?.kinds[stop.kind]?.word ?? stop.kind);
  }
  return "a street case";
}

type Pick = (legal: readonly LegalAction[], state: GameState, game: Game) => LegalAction;

/** On the board: a plain way that is not the act's midpoint, else a day off, else the first; `fight` anywhere else. */
function putOff(game: Game, fight: Pick): Pick {
  return (legal, state) => {
    if (state.screen.screen !== "board") return fight(legal, state, game);
    const act = game.content.acts.find((a) => a.act === state.run.act);
    const plain = legal.find((l) => isWay(l.action) && !wayIsHarder(game, state, l.action) && !(l.action.t === "follow" && l.action.lead === act?.midpoint));
    return plain ?? legal.find((l) => l.action.t === "offDuty") ?? legal.find((l) => isWay(l.action)) ?? legal[0]!;
  };
}

/** The game with every foe at 1 health: its fights end in a few plays, and its board is the game's own. */
function feeble(game: Game): Game {
  const enemies = Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, { ...e, hp: 1 }]));
  return { ...game, content: { ...game.content, enemies: enemies as Game["content"]["enemies"] } };
}

/**
 * A run on a map: its boards are its acts' maps, read whole without a walk (core run/map.ts `makeMap`, as
 * `content.map-made` makes them): each stop's ways on, and the first row's from the start. The map goes on by itself
 * from a stop with one way on and nothing else to do (days.ts `startDay`), so it shows no such page.
 */
function readMaps(game: Game, seeds: number): BoardRead {
  const harder = new Set(harderKinds(game.content.map!));
  let boards = 0;
  let harderBeside = 0;
  let harderOffered = 0;
  for (let n = 1; n <= seeds; n++) {
    const run = initialRun(game, { seed: seed(70_000 + n), difficulty: "regular" });
    for (const act of game.content.acts) {
      const map = makeMap(game, { ...run, act: act.act }, act.act);
      const byId = new Map(map.stops.map((x) => [x.id, x]));
      const choices = [map.stops.filter((x) => x.row === 0), ...map.stops.map((x) => x.to.map((t) => byId.get(t)).filter((y): y is MapStop => y !== undefined))];
      for (const ways of choices.filter((w) => w.length > 0)) {
        boards++;
        const h = ways.filter((w) => harder.has(w.kind)).length;
        if (h > 0) harderOffered++;
        if (h > 0 && h < ways.length) harderBeside++;
      }
    }
  }
  return { runs: seeds, boards, lone: [], harderBeside, harderOffered };
}

/** Walks `seeds` runs on each difficulty and reads every board met. `fight` plays every screen but the board. */
export function readBoards(played: Game, seeds: number, fight: Pick, steps = 3000): BoardRead {
  if (played.content.map !== undefined) return readMaps(played, seeds);
  const game = feeble(played);
  const pick = putOff(game, fight);
  const lone: LoneWay[] = [];
  let boards = 0;
  let harderBeside = 0;
  let harderOffered = 0;
  for (let n = 1; n <= seeds; n++) {
    for (const difficulty of ["regular", "hard"] as const) {
      let s = newRun(game, { seed: seed(70_000 + n), difficulty });
      for (let i = 0; i < steps && s.screen.screen !== "over"; i++) {
        const legal = legalActions(game, s);
        if (legal.length === 0) break;
        if (s.screen.screen === "board") {
          boards++;
          const ways = legal.filter((l) => isWay(l.action));
          const harder = ways.filter((l) => wayIsHarder(game, s, l.action));
          if (harder.length > 0) harderOffered++;
          if (harder.length > 0 && harder.length < ways.length) harderBeside++;
          if (legal.length === 1 && ways.length === 1) {
            const forced = game.content.map === undefined ? mustFollow(game, s) : null;
            lone.push({ seed: n, difficulty, act: s.run.act, day: s.run.day, way: wayName(game, s, ways[0]!.action), rule: forced?.rule ?? null });
          }
        }
        const r = step(game, s, pick(legal, s, game).action, { events: false });
        if (!r.ok) break;
        s = { ...r.state, run: { ...r.state.run, hp: Math.max(r.state.run.hp, r.state.run.maxHp) } };
      }
    }
  }
  return { runs: seeds * 2, boards, lone, harderBeside, harderOffered };
}
