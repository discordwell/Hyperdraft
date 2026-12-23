// The ladder: the harness's players, rung by rung, each by the sim flags it plays with, and the measuring player, the
// strongest of them, that the players' readings play by.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { flagsTakenUp } from "../../packages/sim/src/strongest.ts";
import { LIMITS } from "../targets.ts";
import { fittedPolicy } from "./common.ts";

/** A part of the ladder a game cannot be played by yet, and the tool it lacks. */
export type Lack = { readonly part: string; readonly tool: string };

/** One rung: what it is, its sim flags, and the thread-seconds a whole run of it is estimated at. */
export type Rung = { readonly id: string; readonly what: string; readonly flags: readonly string[]; readonly runSeconds: number };

/**
 * The rungs, lowest first: random, greedy, the one-turn search on the prior run policy, the search with the game's own
 * leaf and its fitted drafter (the reference), and that with rollouts. The top two need the game's fitted run policy;
 * a game without one has them refused by name. The estimates are guesses.
 */
export function rungsOf(m: Manifest): { readonly rungs: readonly Rung[]; readonly lacks: readonly Lack[] } {
  const low: Rung[] = [
    { id: "random", what: "random play", flags: ["--bot", "random"], runSeconds: 1 },
    { id: "greedy", what: "greedy play: one card at a time by the leaf", flags: ["--bot", "greedy"], runSeconds: 3 },
    { id: "search", what: "the one-turn search on the prior run policy", flags: ["--bot", "t2", "--policy", "prior"], runSeconds: 20 },
  ];
  const p = fittedPolicy(m);
  if ("lacks" in p) return { rungs: low, lacks: [{ part: "the reference's rungs: the search with this game's leaf and its fitted drafter, and that with rollouts", tool: p.lacks }] };
  return {
    rungs: [
      ...low,
      { id: "reference", what: "the search with this game's leaf and its fitted drafter: the reference", flags: ["--bot", "t2", ...p.flag], runSeconds: 20 },
      { id: "rollouts", what: "the reference with rollouts in its fights (C3)", flags: ["--bot", "c3", ...p.flag], runSeconds: 120 },
    ],
    lacks: [],
  };
}

/**
 * The run search over a module's acts between fights (P4's `hub` kind: each act listed is taken on two resampled
 * futures, the act's boss played on from each) and the turn search's two probes where the module grows its rows (the
 * kill probe, the loss plateau's ranking): the measuring player. Its beam keeps one line of each outcome
 * (`--distinct 1`; ask beast T5-search-order): with the same cards in other orders kept apart, a beam of 10 held one to
 * four different lines, and a search five times as wide beat it on 5.1% of the third game's turns, 0.5% with it. One
 * decision's work is bounded in engine steps (`--max-steps`, LIMITS `search.decision-steps`): a
 * live game's measure stood on decisions of up to 624 s.
 */
export const RUN_SEARCH = ["--la-kinds", "hub", "--la-beam", "4", "--la-samples", "2", "--la-horizon", "0", "--probes", "1", "--distinct", "1", "--max-steps", String(LIMITS["search.decision-steps"].value)] as const;

/** Where a game states the beam its measuring player searches at: `{ "beam": N }`, read by `measuringRung`. */
export const searchFile = (id: string): string => join("games", id, "players", "search.json");

/** The beam the game states for its measuring player (`searchFile`), or null where it states none. */
export function searchBeam(m: Manifest): number | null {
  const shown = `yard/${searchFile(m.id)}`;
  const file = join(m.root, "yard", searchFile(m.id));
  if (!existsSync(file)) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`${shown} is not JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
  const beam = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>)["beam"] : undefined;
  if (typeof beam !== "number" || !Number.isInteger(beam) || beam < 1) throw new Error(`${shown} must be { "beam": N } with N a whole number of at least 1: the narrowest beam at which \`pnpm sim:cause\` reads the measuring player trusted`);
  return beam;
}

/**
 * The measuring player: the strongest player the growth measure, the boss reading, the player-cause
 * reading and the fight-ends reading play by (packages/discover/bin/players.ts). It is
 * the reference rung, else the search rung, choosing a module's act between fights by the run search and searching its
 * turns with the two probes (RUN_SEARCH). On the second game's T4 r4 build it wins 95 of 200 bare Hard runs where the
 * lane's driver wins 91 and the search rung at beam 60 wins 18 (HT-a). Where no module lists an act between fights and
 * none grows its rows, it plays every decision as its rung does. It searches at the beam the game states, else the
 * search's own. The flags a game was measured to be won more by go after that (packages/sim/players/strongest.json);
 * `measured` false leaves them out.
 */
export function measuringRung(m: Manifest, rungs: readonly Rung[] = rungsOf(m).rungs, measured = true): Rung | null {
  const r = rungs.find((x) => x.id === "reference") ?? rungs.find((x) => x.id === "search");
  if (r === undefined) return null;
  const beam = searchBeam(m);
  const bot = r.flags.indexOf("--bot");
  const taken = measured ? flagsTakenUp(join(m.root, "yard"), m.id) : [];
  const flags = [...r.flags.map((f, i) => (i === bot + 1 && bot >= 0 ? "p4" : f)), ...(bot < 0 ? ["--bot", "p4"] : []), ...RUN_SEARCH, ...(beam === null ? [] : ["--beam", String(beam)]), ...taken];
  return { id: r.id, what: `${r.what}, a module's act between fights chosen by rollouts${beam === null ? "" : `, at beam ${beam}`}${taken.length === 0 ? "" : ", and what the game was won more by"} (${flags.join(" ")})`, flags, runSeconds: r.runSeconds * 10 };
}
