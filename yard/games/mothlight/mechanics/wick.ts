import type { Mechanic } from "../../../packages/core/src/index.ts";
import { changeStacks } from "../../../packages/core/src/index.ts";

export const wickRule = "End your turn with exactly 1 energy to gain 2 Grit (+2 damage per hit for this fight).";
const options = () => [""];

export const wick: Mechanic = {
  id: "wick", role: "defining", secondWay: false, writes: ["statuses"], tuning: {},
  rules: [{ id: "wick.spark", text: wickRule }], check: () => [],
  hooks: {
    turnEnd(sim) {
      if (sim.enc.player.energy === 1) changeStacks(sim, { unit: "player" }, "grit", 2);
    },
  },
  endTurn: {
    none: () => "", menu: options, cards: () => [], search: { seeds: options },
    problem: (_, payload) => payload === "" ? null : "The wick lights automatically.",
    name: () => "end turn (keep exactly 1 energy for +2 Grit)",
  },
};
