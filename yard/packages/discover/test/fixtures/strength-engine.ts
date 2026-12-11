// One game whose rules change while its content stays (strength-cache.test.ts): the scaffold with a module that, as each
// turn ends, strikes the front foe for the number in STRENGTH_TEST_BURN. The env stands in for an edit to a game's
// module: the content, and so the content hash, is the same either way.

import type { EncSim, Game, Mechanic } from "@yard/core";
import { dealHit } from "@yard/core";
import { caseModule } from "../../../mechanics/src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const burn = {
  id: "burn",
  role: "risk",
  secondWay: false,
  writes: ["burn"],
  tuning: {},
  rules: [{ id: "burn.end", text: "As your turn ends, the front foe is struck." }],
  check: () => [],
  hooks: {
    turnEnd: (es: EncSim) => {
      const front = es.enc.enemies[0];
      const n = Number(process.env["STRENGTH_TEST_BURN"] ?? 0);
      if (front !== undefined && es.enc.outcome === null && n > 0) dealHit(es, { src: "scene" }, null, { unit: "enemy", uid: front.uid }, n, false);
    },
  },
} as unknown as Mechanic;

export const burning: Game = { ...scaffold, rules: { ...scaffold.rules, mechanics: { defining: caseModule, risk: burn } } };
