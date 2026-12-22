// Cuffed to the Witness (fights.md 23): Sid Pomeroy is on the other end of the cuffs, so the hand comes along with him.
// The card you play drags the next one after it onto the case, until you find where the bailiff threw the key.

import { caseId, flagId, leadId, personId } from "@yard/core";
import { says, setFlag, step, symbols, together, wave } from "../../dsl.ts";
import { GOON, MUGGER } from "../enemies.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const SID = personId("sid_pomeroy");
const CASE = caseId("cuffed_to_the_witness");
const KEY = "where_he_threw_the_key";

/** What Sid signs at the bottom of the stairs: an exhibit. */
export const SIDS_TESTIMONY = flagId("sids_testimony");

export const cuffed: Fight = {
  enemies: [],
  people: [{ id: SID, name: "Sid Pomeroy" }],
  flags: [{ id: SIDS_TESTIMONY, name: "Sid's testimony", meaning: "Sid Pomeroy signed what he knows." }],
  case: {
    id: CASE, name: "Cuffed to the Witness", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says("You're cuffed. Play a card, and the card on its right is pitched with it. You can't pitch any other way.", "Each card you play pitches the next", { rule: { id: "cuffed", until: KEY } }),
    place: { plate: "bg/case/cuffed_to_the_witness", mirror: false, ways: [] },
    opening: { who: { by: "person", person: SID }, says: "I bruise easy, Mr. Sloane." },
    people: [{ who: SID, at: 0.1 }],
    enemies: [slot(GOON), slot(GOON)],
    waves: [wave([slot(MUGGER)], 3)],
    scene: { name: "The Back Stairs of the County Jail", pattern: null },
    beats: [
      together(
        step("down_the_back_stairs", "Down the back stairs", [symbols(4, "boot", "key")], { at: 0.3, pose: "boot", onFill: [setFlag(SIDS_TESTIMONY)] }),
        step(KEY, "Where he threw the key", [symbols(3, "lens", "lips")], { at: 0.24, pose: "lens" }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  lead: {
    id: leadId("a1_cuffed_to_the_witness"), act: 1, kind: "pool", title: "Cuffed to the Witness",
    lifespan: 3, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "Sid Pomeroy keeps the Ragman's books, and he'll talk. The county wants him walked out the back tonight.", by: "bust/desk_sergeant" },
  where: { district: "flats", spot: [0.28, 0.66] },
  close: {
    speaker: "bust/desk_sergeant", knows: ["precinct", "street"],
    cracked: ["He signed it on your back, I hear. Every page."],
    passed: ["You got him down in one piece. He says he'll write to you."],
    hands: {},
  },
  comes: { channel: "phone", circles: ["precinct", "street"] },
};
