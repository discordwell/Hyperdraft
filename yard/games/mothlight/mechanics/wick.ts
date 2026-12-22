import type { EncSim, EnemyUid, Game, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { applyStatus, drive, emitMech, fireHook } from "../../../packages/core/src/index.ts";
import type { Road, Waiting } from "./road.ts";
import { carriedWords, closeFight, drawBy, energyBy, hub, openFight, sees, waitingIn } from "./road.ts";

/**
 * `spark`: Flame for ending a turn on exactly one energy. `carry`: Flame the next fight starts with for each fight in a
 * row won on exactly one; 0 switches the carried flame off, to measure what it is worth.
 */
export const WICK_TUNING = { spark: 2, carry: 2 };
export const wickRule = "End your turn with exactly 1 energy to gain 2 Flame: +2 damage per hit for this fight.";
export const carryRule = "Win a fight with exactly 1 energy left and your lantern stays lit: start the next one with 2 Flame, and 2 more for each win like it in a row. Miss once and it goes out.";
const options = () => [""];

/** What the run keeps: how many fights in a row were won with one energy left, what the last fight did to it, and the road (mechanics/road.ts). */
export type Lantern = { readonly lit: number; readonly last: "lit" | "out" | "dark" | null; readonly road?: Road };
/** What a fight keeps: the fights in a row it began with, what the road left waiting in it, and the energy the last turn ended on. */
export type Carried = { readonly lit: number; readonly waiting: readonly Waiting[]; ended?: number };

const tuned = (game: Game): typeof WICK_TUNING => (game.content.tuning as { readonly mech?: { readonly wick?: typeof WICK_TUNING } }).mech?.wick ?? WICK_TUNING;

/** The Flame a fight begins with after `lit` such wins in a row. */
export const flameOf = (lit: number, game?: Game): number => (game === undefined ? WICK_TUNING : tuned(game)).carry * lit;

export const lanternOf = (run: { readonly mech?: Readonly<Record<string, Json>> }): Lantern => (run.mech?.["wick"] as Lantern | undefined) ?? { lit: 0, last: null };

const kindle = (sim: EncSim, stacks: number) => {
  applyStatus(sim, { unit: "player" }, "grit", stacks, { source: { src: "case" }, target: null as EnemyUid | null, subject: null, paired: false });
  drive(sim);
};

/**
 * The energy a win now is read by. A foe can fall after the turn has ended, to Bleeding or to a blow set for next turn:
 * the unused energy is gone by then, or the next turn's has come, so until the next play it is what the turn ended on.
 */
function energyAtWin(sim: EncSim, fight: Carried | null): number {
  const { phase, player, turnState, piles } = sim.enc;
  const playing = phase === "player" && (turnState.played > 0 || piles.resolving !== null);
  return playing ? player.energy : fight?.ended ?? player.energy;
}

/** What the next fight's opening Flame is worth, in health, to a player who could keep it. */
const worth = (lit: number): number => 6 + 2 * Math.min(8, lit);

const mechanic: Mechanic<Carried, Lantern> = {
  id: "wick", role: "defining", secondWay: false, writes: ["statuses"], tuning: {},
  rules: [{ id: "wick.spark", text: wickRule }, { id: "wick.carry", text: carryRule }], check: () => [],
  init: (sim, run) => ({ lit: run?.lit ?? 0, waiting: waitingIn(sim, run) }),
  hub, sees,
  draw: (sim, fight, chassis) => (sim.enc.turn === 1 ? Math.max(0, chassis + drawBy(fight.waiting)) : chassis),
  run: {
    init: () => ({ lit: 0, last: null }),
    close: (sim, fight, run) => {
      const lit = fight?.lit ?? 0;
      const won = energyAtWin(sim, fight) === 1;
      const road = closeFight(sim, run, won ? lit + 1 : 0);
      return won ? { lit: lit + 1, last: "lit", road } : { lit: 0, last: lit > 0 ? "out" : "dark", road };
    },
    carried: (game, run) => [...(run.lit === 0 ? [] : [`lantern lit: next fight starts with ${flameOf(run.lit, game)} Flame`]), ...carriedWords(run)].join("; ") || null,
  },
  value: (sim, fight) => (sim.enc.outcome === "victory" && energyAtWin(sim, fight) === 1 && tuned(sim.game).carry > 0 ? worth(fight.lit) : 0),
  observe: (es, fight) => ({ lit: fight.lit, next: flameOf(fight.lit + 1, es.game), played: es.enc.turnState.played }),
  hooks: {
    turnStart(sim, fight) {
      if (sim.enc.turn === 1) openFight(sim, fight.waiting);
      const flame = flameOf(fight.lit, sim.game);
      if (sim.enc.turn !== 1 || flame === 0) return;
      emitMech(sim, "wick", "carried", flame, () => `Your lantern is still lit. ${flame} Flame.`);
      kindle(sim, flame);
    },
    afterDraw(sim, fight) {
      if (sim.enc.turn === 1) sim.enc.player.energy += energyBy(fight.waiting);
    },
    turnEnd(sim, fight) {
      fight.ended = sim.enc.player.energy;
      // The wick lights before end-turn Habits read Flame and before the Jar carries energy.
      if (sim.enc.player.energy === 1) kindle(sim, tuned(sim.game).spark);
      fireHook(sim, { on: "turnEnd" });
      drive(sim);
    },
  },
  endTurn: {
    none: () => "", menu: options, cards: () => [], search: { seeds: options },
    problem: (_, payload) => (payload === "" ? null : "The wick lights automatically."),
    name: () => "end turn (keep exactly 1 energy for +2 Flame)",
  },
};
export const wick = mechanic as unknown as Mechanic;
