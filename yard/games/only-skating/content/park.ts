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
// The map does not deal the park until core holds a fourth act (ask T2-fourth-act): the case stands as Act 3's in core
// and is fought directly (test/park.test.ts). Every number is a draft's (the session attempt's, attempts/session/
// rules.json `act4`); T5 levels the act on the reference player (LN640).

import type { CaseDef, EnemyDef, NonEmpty } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { Foe } from "./act1.ts";
import { block, caseDefOf, debtWord, foeDefOf, hit, hits, move, rounds } from "./act1.ts";
import { castName } from "./act2.ts";
import { FOES3 } from "./act3.ts";
import type { FoeKey } from "./keys.ts";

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

/** The Last Park's foes and its fight; the pack adds both. */
export function park(): { readonly foes: readonly EnemyDef[]; readonly fights: readonly CaseDef[] } {
  return {
    foes: [foeDefOf("velvet", VELVET, { role: "velvet" }), foeDefOf("receiver", RECEIVER, { role: "receiver" }), foeDefOf("rails_bailiff", RAILS, { role: "rails", core: "regular" })],
    fights: [caseDefOf(PARK, PARK_ROOM)],
  };
}

/**
 * LN634, for when the map deals the park: the seam into Act 4 as the bible asks it (`seams`, Act 3 to Act 4). Its heal
 * is all she is missing on Regular, so the pump room's Rest heals nothing there, and its live choices are fixing the
 * board and the gods' last offer of two (LN614). Read from the bible, so a change there reaches it.
 */
export const PARK_SEAM: { readonly heal: { readonly regular: number; readonly hard: number }; readonly rest: string } = (() => {
  const seam = story.seams.find((s) => s.from === 3 && s.to === 4);
  const heal = seam?.steps.find((s) => s.kind === "heal");
  const rest = story.scenes.find((s) => s.act === 4 && s.slot === "office");
  if (heal === undefined || heal.kind !== "heal" || rest === undefined) throw new Error("content/park.ts: the bible's seam into Act 4 asks no heal, or Act 4 has no Rest");
  return { heal: { regular: heal.regular, hard: heal.hard }, rest: rest.key };
})();
