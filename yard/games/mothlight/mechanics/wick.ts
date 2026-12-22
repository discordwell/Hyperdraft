import type { Mechanic } from "../../../packages/core/src/index.ts";
import { applyStatus, drive, fireHook } from "../../../packages/core/src/index.ts";

export const wickRule = "End your turn with exactly 1 energy to gain 2 Grit (+2 damage per hit for this fight).";
const options = () => [""];

export const wick: Mechanic = {
  id: "wick", role: "defining", secondWay: false, writes: ["statuses"], tuning: {},
  rules: [{ id: "wick.spark", text: wickRule }], check: () => [],
  hooks: {
    turnEnd(sim) {
      // The wick lights before end-turn Habits read Grit and before the Jar carries energy.
      if (sim.enc.player.energy === 1) {
        applyStatus(sim, { unit: "player" }, "grit", 2, { source: { src: "case" }, target: null, subject: null, paired: false });
        drive(sim);
      }
      fireHook(sim, { on: "turnEnd" });
      drive(sim);
    },
  },
  endTurn: {
    none: () => "", menu: options, cards: () => [], search: { seeds: options },
    problem: (_, payload) => payload === "" ? null : "The wick lights automatically.",
    name: () => "end turn (keep exactly 1 energy for +2 Grit)",
  },
};
