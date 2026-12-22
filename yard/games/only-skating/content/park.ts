// Act 4's fight, the Last Park (T4 unit acts, round 4, 2026-12-20; mechanic synthesis 2.10, story 7.4): one fight in
// three parts, as the owner gave it (LN613, LN614, LN620 to LN622, LN633).
//
// - The park wears every spot's kind and the Ultimate bonus (LN616; content/act1.ts `spotOf`, `park: true`).
// - Velvet has so little health that a deck which got here takes her down in a turn (LN614), so the fight is about the
//   tricks. Her health stops at 1 (LN620; the line's `velvetFloor`, promise 30), and the hit that takes her there carries
//   nothing on. She stands in front (the session arm: a landing meets her first). Her own moves are offers and a small
//   hit (2.10): she hands Scuff the gods' Sign Here, as the Oathless do.
// - Two Bailiffs sit on the rails on every run, on Velvet's account (LN633; DEBT_TUNING.park): weak, and their hook
//   doubles each turn they stand (LN621: "kind of weak but they scale very quickly"). Their face is the park's first
//   hook; the debt doubles it as it does every Bailiff's (mechanics/debt/bailiff.ts `sizeHits`, the `dues` he wears), and
//   under the arm `own` sends them off. They collect no debt of Scuff's: hers come in through the debt as in any fight.
// - Hit again at 1, the Receiver stands up out of her shadow at full health (LN620, promise 31): the true last boss and
//   the hardest foe of the run (LN601). He is not in the room: the line brings him in (`receiver`).
// - *Skate with her* is the line's (`skate`, promise 32), and the secret ending the story's.
//
// Act 4 is one road (core `ActDef.road`): the pump room, a Rest, and then the park (LN613: "just a fire, and the final
// skate park"). Every number is a draft's (the session attempt's, attempts/session/rules.json `act4`).

import type { EnemyDef, NonEmpty } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { Foe } from "./act1.ts";
import { block, caseDefOf, debtWord, foeDefOf, hit, hits, leadOf, leadTo, move, rounds } from "./act1.ts";
import { castName } from "./act2.ts";
import { FOES3 } from "./act3.ts";
import type { ActPack, FoeKey } from "./keys.ts";
import { fight } from "./keys.ts";

/** The Last Park's page key (content/keys.ts `FIGHTS`); its scene is the bible's `a4-boss`. */
export const PARK = "a4-park";

/** Velvet's health (the session attempt's `velvet_health`; the codex arm's 12 is a fork's path). */
export const VELVET_HP = 60;

/** The Receiver's health: about eight times an Act 3 boss's, as the session attempt proposed (rules.json `foes.proposal`). */
export const RECEIVER_HP = 8 * FOES3.find((f) => f.key === "lord")!.hp;

/** Velvet: an offer with a small hit, and a shove. */
const VELVET: Foe = {
  name: castName("villain"),
  hp: VELVET_HP,
  traits: [{ id: "cannot_fall", name: "Cannot Fall", says: "Her health never falls below 1." }],
  cycle: [move("Make an Offer", "reach", hit(3), debtWord("sign")), move("Shove", "fist", hit(4))],
};

/** The Receiver (the session attempt's true last boss): a reach of 12 and 9 more each round, three hooks of 7, a hit of 10 behind 30 Block. */
const reach = (r: number) => move("Reach", "reach", hit(12 + 9 * (r - 1)));
const HOOKS = move("Hooks", "hook", hits(7, 3));
const HOLD_FAST = move("Hold Fast", "club", hit(10), block(30));
const RECEIVER: Foe = {
  name: castName("holder"),
  hp: RECEIVER_HP,
  ...rounds((r) => [reach(r), HOOKS, HOLD_FAST]),
  traits: [{ id: "reaching", name: "Reaching", says: "Its Reach hits 9 more each time." }],
};

/** A rails' Bailiff (LN633): the park's health and first hook; the debt doubles the hook each turn he stands. */
const RAILS: Foe = {
  name: "Bailiff on the Rails",
  hp: DEBT_TUNING.park.hp,
  cycle: [move("Hook", "hook", hit(DEBT_TUNING.park.hit))],
  traits: [{ id: "on_account", name: "On Velvet's Account", says: "His hook doubles each turn he stands." }],
};

/** The park's room: Velvet in front, then the rails' Bailiffs (DEBT_TUNING.park.rails of them). */
export const PARK_ROOM: NonEmpty<FoeKey> = ["velvet", ...Array.from({ length: DEBT_TUNING.park.rails }, (): FoeKey => "rails_bailiff")];

/** The Last Park's foes, in the order the room meets them. */
const FOES4: readonly EnemyDef[] = [foeDefOf("velvet", VELVET, { role: "velvet" }), foeDefOf("receiver", RECEIVER, { role: "receiver" }), foeDefOf("rails_bailiff", RAILS, { role: "rails", core: "regular" })];

/**
 * Act 4, as the story's act card names it: its one road is the pump room's Rest, then the park. The seam into it heals
 * all she is missing on Regular (content/map.ts `SEAM_HEAL`), so the Rest's live choices there are fixing the board and
 * the gods' last offer of two (LN614, LN634). Core's act still names a board's parts, which a run on a map reads none
 * of: each is the park.
 */
export function act4(): ActPack {
  const last = leadOf(PARK);
  return {
    foes: FOES4,
    fights: [caseDefOf(PARK, PARK_ROOM)],
    leads: [leadTo(PARK, "midpoint")],
    act: { act: 4, name: "Private Collection", road: ["rest"], coldOpens: [fight(PARK)], boss: { variants: [], fallback: fight(PARK) }, midpoint: last, elites: [last], pool: [], street: [last] },
  };
}
