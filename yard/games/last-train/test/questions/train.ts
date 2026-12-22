// The proofs of the answers on the train's own pages (wiki/questions.ts): the flatcars, laying and coupling, the pass,
// activating, Heat, Drag, the highball, and the cards that count what the train does (test/helpers/proof.ts says how one
// is written).

import { trainTuning } from "../../mechanics/train/tuning.ts";
import { game } from "../../content/index.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import type { Proofs } from "../helpers/proof.ts";
import { DROVE, actOf, c, can, car, couples, end, events, fightOf, fires, healthOf, many, now, play, seen } from "../helpers/proof.ts";

const t = trainTuning(game);
const VALVE = KINDS.pressure_valve;
const HAMMER = actOf("steam_hammer", "coupled", "hit").n;

export const PROOFS: Proofs = {
  "lay-zero": {
    says: "yes",
    shows: `Pressure Valve costs ${VALVE.cost[0]} to play. With no energy left it can be played and can't be laid, and with 1 left it can be laid.`,
    plays: [
      {
        setup: fightOf("a3_drovers", DROVE, [c("Valve", "pressure_valve"), ...many("Head", "headbutt", 4), ...many("Spare", "brace", 5)]),
        script: [
          play("Head1", "Drovers"),
          play("Head2", "Drovers"),
          now({ check: "energy", is: t.layFloor }, can("{Valve}@1", true)),
          play("Head3", "Drovers"),
          now({ check: "energy", is: 0 }, { check: "canPlay", card: "Valve", is: true }, can("{Valve}@1", false)),
        ],
      },
    ],
  },
  "lay-order": {
    says: "fact",
    shows: "Two Headbutts laid with the rear one named first: both couple, then the one on flatcar 1 activates, then the one on 3.",
    plays: [
      {
        setup: fightOf("a3_drovers", DROVE, [c("Front", "headbutt"), c("Back", "headbutt"), ...many("Spare", "brace", 8)]),
        script: [
          end("{Back}@3,{Front}@1"),
          now(
            events(
              couples("Front", 1),
              couples("Back", 3),
              ...fires("Front", 1, [], actOf("headbutt", "coupled", "hit").n),
              ...fires("Back", 3, [], actOf("headbutt", "coupled", "hit").n),
              ...fires("Front", 1, [], actOf("headbutt", "coupled", "hit").n),
              ...fires("Back", 3, [], actOf("headbutt", "coupled", "hit").n),
              "run:2",
            ),
            car(1, "headbutt"),
            car(2, null),
            car(3, "headbutt"),
          ),
        ],
      },
    ],
  },
  "heat-same-pass": {
    says: "yes",
    shows: "Coal Shovel ahead of Steam Hammer, no Heat before: the Hammer hits as they couple and again in the pass. The other way round, it does nothing as they couple.",
    plays: [
      {
        setup: fightOf("a3_drovers", DROVE, [c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...many("Spare", "brace", 8)]),
        script: [now(seen("heat", 0)), end("{Shovel}@1,{Hammer}@2"), now({ check: "enemyHp", enemy: "Drovers", is: healthOf("drover") - 2 * HAMMER })],
      },
      {
        setup: fightOf("a3_drovers", DROVE, [c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...many("Spare", "brace", 8)]),
        script: [end("{Hammer}@1,{Shovel}@2"), now({ check: "enemyHp", enemy: "Drovers", is: healthOf("drover") - HAMMER })],
      },
    ],
  },
};
