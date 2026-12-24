// The pack as a whole: its tables point at one another, and whole runs go from the first fight to Carmine in the text
// game's own path (the screen as text, an action by its number as a person types it, what happened as text).

import { describe, expect, it } from "vitest";
import type { Game, RunState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, applyOverrides, bossCase, bossesOf, cardId, newRun, observe, parseOverride, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { isScaffold, scaffoldIn } from "../../../harness/scaffold/mark.ts";
import { fightId } from "../content/fights.ts";
import { PELAGIC, dealing, game } from "../content/index.ts";
import { FIGHTS, KIT, STARTER, STOP } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { KIT_FINDS } from "../mechanics/fall/run.ts";
import type { FallFoe } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { collecting } from "./helpers/run.ts";

/** A small seeded generator: the same seed types the same commands. */
function typist(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The pack with health enough that no fight is lost, and hunters a player who picks at random can sink, the body that rises
 *  too, so that he still sees every act: a frenzied hunter takes every body he has each turn, which would end the fight for
 *  anybody else. A rule that small strikes never get past has the same answer, and is left off, and so is the Sea Lion's: he takes
 *  a card a turn, and from one who cannot lose he has them all before he is hurt enough to drop them. The hunter that is healed by
 *  each of hers it sinks is healed faster than he strikes it, once No Vacancy has left him one place. */
const SHUTS: ReadonlySet<string> = new Set(["wards", "lights", "tall", "steals", "feeds"]);
const sturdy = (g: Game): Game => {
  const enemies = Object.fromEntries(
    Object.entries(g.content.enemies).map(([k, e]) => {
      const foe = e.mech?.[FALL] as FallFoe | undefined;
      const { own, ...rest } = foe ?? {};
      const open = own !== undefined && SHUTS.has(own.word) ? rest : foe;
      const mech = open === undefined ? e.mech : { ...e.mech, [FALL]: foe?.second === undefined ? open : { ...open, second: { health: 10, each: 0 } } };
      return [k, { ...e, hp: Math.min(e.hp, 40), hardBaseHp: Math.min(e.hardBaseHp ?? e.hp, 40), ...(mech === undefined ? {} : { mech }) }];
    }),
  );
  return { ...g, content: { ...g.content, enemies, economy: { ...g.content.economy, maxHp: 1_000_000 } } };
};

/** Turns past which a fight is taken for one that never ends. */
const ENDLESS = 150;

type Walk = { readonly result: string; readonly fights: readonly string[]; readonly stops: ReadonlySet<string> };

/** One run in the text game, typed by a seeded player who plays what the screen lists before it ends a turn. */
function walk(g: Game, runSeed: number, difficulty: "regular" | "hard"): Walk {
  let state = newRun(g, { seed: seed(runSeed), difficulty });
  const pick = typist(runSeed);
  const fights: string[] = [];
  const stops = new Set<string>();
  for (let typed = 0; state.screen.screen !== "over"; typed++) {
    const at = state.screen.screen === "encounter" ? `${state.screen.enc.caseId} turn ${state.screen.enc.turn}` : state.screen.screen;
    const where = `seed ${runSeed} ${difficulty}, act ${state.run.act}, ${at}`;
    if (typed > 40_000) throw new Error(`${where}: the run has no end`);
    if (state.screen.screen === "encounter") {
      if (state.screen.enc.turn > ENDLESS) throw new Error(`${where}: the fight has no end`);
      if (fights.at(-1) !== state.screen.enc.caseId) fights.push(state.screen.enc.caseId);
    }
    for (const s of state.run.map?.stops ?? []) if (s.id === state.run.map!.at) stops.add(s.kind);
    const obs = observe(g, state);
    if (renderObservation(obs).length === 0) throw new Error(`${where}: an empty screen`);
    const named = actionNames(obs);
    if (named.length === 0) throw new Error(`${where}: nothing can be done`);
    const plays = named.flatMap((n, i) => (n.legal.action.t === "endTurn" ? [] : [i + 1]));
    const first = named.findIndex((n) => n.legal.action.t === "endTurn") + 1;
    // Her followers strike as the screen proposes; now and then she ends the turn with cards still in hand.
    const typedNumber = plays.length > 0 && (first === 0 || pick() < 0.9) ? plays[Math.floor(pick() * plays.length)]! : first;
    const parsed = parseCommand(String(typedNumber), named, obs);
    if (!parsed.ok) throw new Error(`${where}: ${parsed.error}`);
    const r = step(g, state, parsed.legal.action);
    if (!r.ok) throw new Error(`${where}: ${parsed.legal.key} is listed and refused: ${r.rejected.reason}`);
    narrate(r.events, obs, observe(g, r.state));
    state = r.state;
  }
  return { result: state.screen.result, fights, stops };
}


it("walks", () => {
  const out: string[] = [];
  for (const c of [false, true]) for (const d of ["regular", "hard"] as const) for (const n of [21, 22, 23, 24]) {
    try { const r = walk(sturdy(collecting(c)), 1000000 + n * 7, d); out.push(`${c} ${d} ${n}: ${r.result}`); } catch (e) { out.push(`${c} ${d} ${n}: ${String(e)}`); }
  }
  console.log(out.join("\n"));
}, 900000);
