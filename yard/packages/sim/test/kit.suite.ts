// R4's property (story v2 BUILD R4; Her Mark stage 4, wave c): rules 189 to 192 leave every kit at the last boss holding
// the book and 2 or 3 other pieces, and the boss is the Ashworth House for exactly those kinds (rule 193; the split's
// contract: `the_ashworth_house_<kinds>`, the kinds in rule 1's order). Over dev seeds, on Regular and Hard, with the
// expert's run choices, the deferrer's (deferrer.ts: each lead the rules force on its last day) and the
// every-elite policy's (every-elite.ts: each elite lead the day it can). It prints the kits' counts by kind, by size and
// how many the boss topped up, for the tuning wave (story v2 BUILD section 5, question 9).
//
// Two drivers, as R2's property has. `won`: every fight is won the moment it starts, every other choice the policy's,
// so every seed reaches the last boss and the kit meets every roll of Act 3's leads and elites. `fought`: each bot's own
// fights, on fewer seeds, since a run of them costs seconds and many end early.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { ActionKey, Difficulty, Game, GameState, KitPiece, Observation, PieceKind } from "@yard/core";
import { KIT_KINDS, cloneState, createLog, encSim, finishEndedEncounters, newRun, observe, seed, step } from "@yard/core";
import { DeferrerBot, EveryEliteBot, RUN_POLICY, SKILLS, deferredChoice, eliteChoice, makeBot, newStats, parseFlags, playMeasuredRun, runChoice, seedsOf, splitFlags } from "../src/index.ts";

const game: Game = noir;
/** The bosses a run can be dealt in place of an act's own. */
const otherBosses = new Set<string>(noir.content.acts.flatMap((a) => (a.others?.bosses ?? []).flatMap((b) => [b.fallback, ...b.variants.map((v) => v.case)])));

export type KitPolicy = "expert" | "deferrer" | "every-elite";

/** The kit as the last boss case started: its pieces, and the case played. Null for a run that never got there. */
export type KitSeen = { readonly tag: string; readonly kit: readonly KitPiece[]; readonly boss: string } | null;

/** Reads a run's states for the last act's boss case as it starts (the top-up has run, rule 192). */
function watcher(tag: string): { see: (s: GameState) => void; seen: () => KitSeen } {
  let seen: KitSeen = null;
  const last = game.content.acts[game.content.acts.length - 1]!.act;
  return {
    see: (s) => {
      if (seen !== null || s.run.act !== last || s.screen.screen !== "encounter" || s.screen.enc.tier !== "boss") return;
      seen = { tag, kit: [...(s.run.kit ?? [])], boss: s.screen.enc.caseId };
    },
    seen: () => seen,
  };
}

/** The policy's run choice on a screen that is not a fight. */
function chooser(policy: KitPolicy): (obs: Observation) => ActionKey {
  const own = (obs: Observation): ActionKey | null => (policy === "deferrer" ? deferredChoice(game, obs) : policy === "every-elite" ? eliteChoice(obs) : null);
  return (obs) => own(obs) ?? runChoice(game, obs, RUN_POLICY)[0]!.legal.key;
}

/** A run whose every fight is won as it starts, the rest chosen by the policy. */
export function wonRun(sd: number, difficulty: Difficulty, policy: KitPolicy): KitSeen {
  const w = watcher(`${policy} ${difficulty} ${sd}`);
  const choose = chooser(policy);
  let state = newRun(game, { seed: seed(sd), difficulty });
  for (let i = 0; i < 5_000 && state.screen.screen !== "over"; i++) {
    w.see(state);
    if (state.screen.screen === "encounter") {
      const sim = { game, state: cloneState(state), log: createLog(false) };
      encSim(sim).enc.outcome = "victory";
      finishEndedEncounters(sim);
      state = sim.state;
      continue;
    }
    const obs = observe(game, state);
    const key = choose(obs);
    const legal = obs.legal.find((l) => l.key === key)!;
    const r = step(game, state, legal.action);
    if (!r.ok) throw new Error(`refused ${key}`);
    state = r.state;
  }
  if (state.screen.screen !== "over") throw new Error(`${policy} ${difficulty} ${sd}: no end in 5,000 actions`);
  return w.seen();
}

/** A run of the bot's own fights: the expert's, the deferrer and every-elite over the expert. */
export function foughtRun(sd: number, difficulty: Difficulty, policy: KitPolicy): KitSeen {
  const w = watcher(`fought ${policy} ${difficulty} ${sd}`);
  const expert = makeBot(game, parseFlags(splitFlags(SKILLS.expert.flags)).spec);
  const bot = policy === "deferrer" ? new DeferrerBot(game, expert) : policy === "every-elite" ? new EveryEliteBot(expert) : expert;
  playMeasuredRun(game, sd, bot, newStats(), { difficulty, cap: 20_000, tier0: "off", onStep: (s) => w.see(s.after) });
  return w.seen();
}

/** The kinds besides the book, in rule 1's order (the house's id names them so). */
const kindsOf = (kit: readonly KitPiece[]): Exclude<PieceKind, "book">[] => KIT_KINDS.filter((k) => kit.some((p) => p.kind === k));

/** What the kits held, for the tuning wave: by size (pieces besides the book), by kind, and how many the boss topped up. */
export function kitCounts(seen: readonly NonNullable<KitSeen>[]): { readonly runs: number; readonly bySize: Record<string, number>; readonly byKind: Record<string, number>; readonly toppedUp: number; readonly byForm: Record<string, number> } {
  const bySize: Record<string, number> = {};
  const byKind: Record<string, number> = {};
  const byForm: Record<string, number> = {};
  let toppedUp = 0;
  for (const s of seen) {
    const kinds = kindsOf(s.kit);
    bySize[kinds.length] = (bySize[kinds.length] ?? 0) + 1;
    for (const k of kinds) byKind[k] = (byKind[k] ?? 0) + 1;
    byForm[kinds.join("+")] = (byForm[kinds.join("+")] ?? 0) + 1;
    if (s.kit.some((p) => p.from === "topUp")) toppedUp += 1;
  }
  return { runs: seen.length, bySize, byKind, toppedUp, byForm };
}

/** R4's checks over the runs `play` gives on `seeds`, on Regular and Hard, for each policy. */
export function kitSuite(title: string, seeds: readonly number[], play: typeof wonRun, policies: readonly KitPolicy[], everyReaches: boolean, timeout: number): void {
  describe(title, () => {
    for (const difficulty of ["regular", "hard"] as const) {
      for (const policy of policies) {
        it(`${difficulty}, ${policy}: every kit at the last boss holds the book, and at the house 2 or 3 other pieces, the house for exactly their kinds`, () => {
          const runs = seeds.map((sd) => play(sd, difficulty, policy));
          const reached = runs.filter((r): r is NonNullable<KitSeen> => r !== null);
          if (everyReaches) expect(reached).toHaveLength(seeds.length);
          expect(reached.filter((r) => !r.kit.some((p) => p.kind === "book")).map((r) => r.tag)).toEqual([]);
          // A run may be dealt another of the act's bosses in the house's place (content ActDef.others), and no such boss tops a
          // thin kit up (rule 192: only a boss with a top-up does).
          const house = reached.filter((r) => !otherBosses.has(r.boss));
          expect(house.length).toBeGreaterThan(0);
          expect(house.filter((r) => kindsOf(r.kit).length < 2 || kindsOf(r.kit).length > 3).map((r) => `${r.tag}: ${kindsOf(r.kit).join(", ")}`)).toEqual([]);
          // One piece of each kind (rule 189), and the form for exactly those kinds (rule 193).
          expect(reached.filter((r) => r.kit.length !== new Set(r.kit.map((p) => p.kind)).size).map((r) => r.tag)).toEqual([]);
          expect(house.filter((r) => r.boss !== `the_ashworth_house_${kindsOf(r.kit).join("_")}`).map((r) => `${r.tag}: ${r.boss}`)).toEqual([]);
          console.log(`R4 kits, ${title}, ${difficulty}, ${policy}: ${JSON.stringify(kitCounts(reached))}`);
        }, timeout);
      }
    }
  });
}

export const devSeeds = (n: number): number[] => seedsOf("dev", n);
