// The Roxy (docs/yard/four-dollars/fights.md, 49): the late show, and four men in the aisles who can't find you while the
// reel runs. The reel is your draw pile: with it out, the lights come up and they all can.

import type { ActionDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { action, attack, says, step, symbols, together, until, untilRuled } from "../../dsl.ts";
import type { Fight } from "../fight.ts";

const THE_ROXY = caseId("the_roxy");
const DICK = enemyId("roxy_dick");
const GUNMAN = enemyId("roxy_torpedo");

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
/** He walks the aisle with a flashlight until you hit him, or until the lights are up (the room rule `reel`). */
const looksFor = (id: EnemyId, name: string, finds: ActionDef): EnemyDef =>
  ({ id, name, acts: [2], role: "gunner", hp: 30, triggers: [], pattern: untilRuled(until("hit", finds, action("looks_for_you", "Looks for You", [])), finds) });
const flashlight = action("flashlight", "Flashlight", [attack(10)], "club");
const shoots = action("shoots", "Shoots", [attack(5, 2)], "gun");

export const theRoxy: Fight = {
  kase: {
    id: THE_ROXY, name: "The Roxy", act: 2, tier: "normal", street: false,
    mech: says("While you have a draw pile, nobody can see you. Hit a man, and he can. When it runs out, the lights come up.", "Dark while you have a draw pile", {
      rule: { id: "reel", finds: { [DICK]: flashlight.id, [GUNMAN]: shoots.id } },
    }),
    // Until the picture house is painted: the hall's rows of seats, from the other side.
    place: { plate: "bg/case/union_hall_thursday_night", mirror: true, ways: [] },
    opening: { who: { by: "enemy", enemy: DICK }, says: "He's in here. Try the cheap seats." },
    people: [],
    enemies: [slot(DICK), slot(GUNMAN), slot(DICK), slot(GUNMAN)],
    waves: [],
    scene: { name: "The Late Show", pattern: null },
    beats: [
      together(
        step("which_row", "Which row", [symbols(4, "lens", "lips")], { at: 0.3, pose: "look" }),
        step("whats_under_his_coat", "What he's got under his coat", [symbols(3, "key", "boot")], { at: 0.36, pose: "key" }),
      ),
      together(step("the_fire_door", "The fire door", [symbols(2, "boot", "book")], { at: 0.14, pose: "boot", faces: "left", subject: { thing: "the fire door", at: 0.05 } })),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: [looksFor(DICK, "Precinct Dick", flashlight), looksFor(GUNMAN, "Torpedo", shoots)],
  leads: [
    {
      def: { id: leadId("a2_49_the_roxy"), act: 2, kind: "pool", title: "The Roxy", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: THE_ROXY }, reads: [] },
      says: "He's got the papers in his coat, and he's been in the Roxy since noon. So have some other fellows. Go while the picture's on.",
      by: "bust/nightbird",
      story: { channel: "phone", circles: ["lantern", "street"] },
    },
  ],
  spot: { district: "lantern_row", spot: [0.45, 0.35] },
  story: {
    speaker: "bust/nightbird", knows: ["lantern", "street"],
    cracked: ["You missed the ending. They kiss. They always kiss."],
    hands: {},
  },
};
