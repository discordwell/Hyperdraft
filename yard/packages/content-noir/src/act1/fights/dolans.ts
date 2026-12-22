// The Dolan Brothers (fights.md 6): twin butchers. Hit one and not the other, and the other gets mad. Tell
// one what his brother said, and he swings at his brother, as hard as you have made him.

import type { ActionDef, Condition, EnemyId, Sym } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { action, also, attack, cycle, damage, defeat, says, step, symbols, together } from "../../dsl.ts";
import { GETS_READY, eliteTake } from "../cases.ts";
import type { Fight } from "./fight.ts";
import { slot } from "./fight.ts";

const RAY = enemyId("ray_dolan"), ROY = enemyId("roy_dolan");
const CASE = caseId("the_dolan_brothers");

const SWING = 9;
/** The Grit one gets for his brother's sake. */
const MAD = 3;

const stands = (who: EnemyId): Condition => ({ cond: "compare", of: { count: "enemiesNamed", enemy: who }, atLeast: 1 });
/** One swing while his brother stands, and two once he is alone. */
const alone = (brother: EnemyId, then: ActionDef["effect"]): ActionDef["effect"] => [{ op: "if", cond: stands(brother), then, else: [attack(SWING, 2)] }];

/** One of the two: his swing, and what he does with it once he has been told what his brother said. */
const dolan = (id: EnemyId, name: string, brother: EnemyId, what: string) => {
  const swing = action(`${id}_swings`, what, alone(brother, [attack(SWING)]), "club");
  const atHim = action(`${id}_turns`, "That's for What You Said", alone(brother, [damage(SWING, { target: { sel: "named", enemy: brother } })]), "club");
  return {
    def: { id, name, named: true, acts: [1], role: "elite", hp: 46, triggers: [], pattern: also(cycle([], [swing]), atHim) },
    told: { op: "swapAction", actor: { actor: "enemy", enemy: id }, from: swing.id, to: atHim.id },
  } as const;
};
const ray = dolan(RAY, "Ray", ROY, "Flat of the Cleaver"), roy = dolan(ROY, "Roy", RAY, "The Mallet");

/** Each of the two is told, or beaten. */
const tell = (key: string, name: string, who: EnemyId, takes: readonly [Sym, Sym], told: typeof ray.told | typeof roy.told, at: number) =>
  step(key, name, [symbols(6, ...takes), defeat(who)], { at, pose: "lips", names: who, onFill: [told] });

export const dolans: Fight = {
  enemies: [ray.def, roy.def],
  case: {
    id: CASE, name: "The Dolan Brothers", act: 1, tier: "elite", street: false,
    grows: GETS_READY,
    mech: says(`Hit one and not the other, and the other gets mad: ${MAD} Grit. The last one standing swings twice.`, "Hit both, or one gets mad", { rule: { id: "brothers", grit: MAD } }),
    place: { plate: "bg/case/the_dolan_brothers", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: RAY }, says: "That's my brother." },
    people: [],
    enemies: [slot(RAY), slot(ROY)],
    waves: [],
    scene: { name: "The Cutting Floor", pattern: null },
    beats: [
      together(
        tell("tell_ray", "Tell Ray what Roy said", RAY, ["lips", "book"], ray.told, 0.3),
        tell("tell_roy", "Tell Roy what Ray did", ROY, ["lips", "lens"], roy.told, 0.36),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake], followUps: [],
  },
  lead: {
    id: leadId("a1_the_dolan_brothers"), act: 1, kind: "elite", title: "The Dolan Brothers",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "The Dolans cut meat for the Ragman, and not only meat. Hit one and you've got the other to talk to.", by: "bust/cobbler" },
  where: { district: "narrows", spot: [0.38, 0.62] },
  close: {
    speaker: "bust/cobbler", head: "bust/ray_dolan", knows: ["docks", "street"],
    cracked: ["They're still at it down there. Thirty-one years, and it turns out neither one could stand the other."],
    hands: {},
  },
  comes: { channel: "paper" },
};
