// Written from delve-deals 7 in its critic's changed form (2026-12-22): the shield deck, given a way to win that grows with
// the walls it keeps up. The rules are mechanics/course/deals.ts ("Stop Hitting Yourself"): `harmless`, what a card says and
// does with no hit, and `sendBack`, a blow sent back; the number to turn is how often it goes back.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import { kindId } from "../mechanics/course/kinds.ts";

export const STOP_HITTING_YOURSELF: DealFile = {
  name: "Stop Hitting Yourself",
  face: "Nothing you lay hurts a foe. Whatever your Guard and walls stop goes back at the foe that dealt it, and once more for each wall standing.",
  sets: {
    "firstChoice.cards": (["fold", "rampart", "lightroom", "spit"] as const).map(kindId),
    // The Fold's walls gain and strike nobody here, so what is said of its partners is said again.
    [`firstChoice.partners.${kindId("fold")}.0.says`]: "This wall stands up again, so there is always one to send a blow back.",
    [`firstChoice.partners.${kindId("fold")}.2.says`]: "Every wall gains health at once, and each stops more to send back.",
  },
  leaves: [
    // Their whole job is a hit.
    ...(["sledge", "drive", "topple", "burst", "lode", "landslide", "buttress", "rebuild", "behindwall", "hatchet", "hammer", "crowbar", "heirloom", "ineyes", "noon", "ambush", "paydirt", "shake", "hail", "getbehind", "weakspot", "runaway", "luckyfind", "clear", "counterweight", "breakguard", "cairnhammer", "grease"] as const).map(kindId),
    // They only make a hit more, or give a card one more way to hit.
    ...(["temper", "anvil", "mark", "drawedge", "edgeonedge", "cast"] as const).map(kindId),
    // Cracks hurt a foe with no hit at all.
    ...(["wedgecairn", "featherplug", "wedge", "drill", "bar", "brittle", "split", "shatter", "runcrack", "holdsplit", "faultline", "scoring", "drillline", "freezethaw", "spalling", "shalewall", "flaws", "kit"] as const).map(kindId),
    // A foe that does not swing is a turn lost.
    ...(["dazzle", "pail", "hurdle", "penin", "moonstone", "mallet", "cavein", "bridge", "bone"] as const).map(kindId),
    // Keepsakes that serve an edge, Cracks or Blinded, and two that pay for a foe felled on her own turn.
    ...(["apron", "stamp", "bellows", "heavyhammer", "wedgebag", "splitting", "frostwedge", "glowglass", "colours", "tooth", "supper"] as const).map(keepsakeId),
  ],
};
