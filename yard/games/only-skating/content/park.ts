// Act 4's fight, the Last Park (mechanic synthesis 2.10, story 7.4): one fight in three parts, as the owner gave it
// (LN613, LN614, LN620 to LN622, LN633).
//
// - The park wears every spot's kind and the Ultimate bonus (LN616; content/act1.ts `spotOf`, `park: true`).
// - Velvet has so little health that a deck which got here takes her down in a turn (LN614), so the fight is about the
//   tricks. Her health stops at 1 (LN620; the line's `velvetFloor`, promise 30), and the hit that takes her there carries
//   nothing on. Her own moves are offers and a small hit (2.10): she hands Scuff the gods' Sign Here, as the Oathless do.
// - Two Bailiffs sit on the rails on every run, on Velvet's account (LN633; DEBT_TUNING.park): weak, and their hook
//   doubles each turn they stand (LN621: "kind of weak but they scale very quickly"). Their face is the park's first
//   hook; the debt doubles it as it does every Bailiff's (mechanics/debt/bailiff.ts `sizeHits`, the `dues` he wears), and
//   under the arm `own` sends them off. They collect no debt of Scuff's: hers come in through the debt as in any fight.
// - While Velvet hangs at 1 the Receiver's arm reaches out of her, and hits harder every turn; hit her again, and it
//   stands up out of her shadow at full health (LN620, promise 31): the true last boss and the hardest foe of the run
//   (LN601), one bar of health, and the fight is over when that is empty. The Bailiffs go as it comes out. It is a
//   collector: the Block she has left after its hit is its to wear, and its hits grow with interest
//   (mechanics/line/park.ts, which brings it in and counts it). Every second turn, from its first, it takes all her Block
//   before it hits, if her line rides (`strip`), so she lands by then or pays for the bigger line. Its reach takes a trick
//   off a line that rides, one the crowd didn't call while there is one (`pocket`).
// - A crowd is there, and asks what she came to do (mechanics/line/crowd.ts): each trick of the kind she calls pays more
//   than the one before it, all fight, which the Receiver's health is set against.
// - *Skate with her* is the line's (`skate`, promise 32), and the secret ending the story's.
//
// Act 4 is one road (core `ActDef.road`): the pump room, a Rest, and then the park (LN613: "just a fire, and the final
// skate park").
//
// Hard has every number whole and Regular less, as in the other acts (`bySetting`; content/level.ts).

import type { ActionDef, EnemyDef, NonEmpty } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { FoeHabit } from "../mechanics/types.ts";
import type { Foe } from "./act1.ts";
import { caseDefOf, debtWord, foeDefOf, hit, hits, leadOf, leadTo, line, move } from "./act1.ts";
import { castName } from "./act2.ts";
import { doubles } from "./gods.ts";
import type { ActPack, FoeKey } from "./keys.ts";
import { fight } from "./keys.ts";
import type { ParkLevel } from "./park-level.ts";
import { PARK_LEVEL } from "./park-level.ts";

/** The Last Park's page key (content/keys.ts `FIGHTS`); its scene is the bible's `a4-boss`. */
export const PARK = "a4-park";

export { PARK_LEVEL };
export type { ParkLevel };
/** The Receiver's odd rule beside the Block it takes: its hits are this much harder every turn, from its arm's first. */
export const INTEREST: FoeHabit = { does: "interest", n: PARK_LEVEL.regular.grows, hard: PARK_LEVEL.hard.grows };

/** Velvet: an offer with a small hit, and a shove; held up at 1, the arm that comes out of her. */
const velvet = (at: ParkLevel): Foe => ({
  name: castName("villain"),
  hp: at.velvet,
  traits: [{ id: "cannot_fall", name: "Cannot Fall", says: "She stops at 1 health. Then something reaches out of her, harder every turn, until you land on her again." }],
  cycle: [move("Make an Offer", "reach", hit(3), debtWord("sign")), move("Shove", "fist", hit(4))],
  other: [move("Reach Out of Her", "reach", hit(at.arm), line("collect"))],
});

/** The Receiver: a long reach and two hooks, after each of which it takes the Block she has left, and between them, every second turn, the blow before which it takes all of it from a line that rides. Its interest is on every one. */
const receiver = (at: ParkLevel): Foe => {
  const all = move("Take It All", "club", line("strip"), hit(at.all), line("collect"));
  return {
    name: castName("holder"),
    hp: at.hp,
    habit: INTEREST,
    takes: { regular: PARK_LEVEL.regular, hard: PARK_LEVEL.hard },
    traits: [{ id: "collects", name: "Collector", says: "It hits harder by half the Block it wears. Every second turn it takes all your Block before it hits, if you ride." }],
    cycle: [all, move("Reach", "reach", hit(at.reach), line("pocket", 1), line("collect")), all, move("Hooks", "hook", hits(at.hooks, 2), line("collect"))],
  };
};

/** One foe from the two settings': Regular's numbers on its face, Hard's beside them. */
function bySetting(make: (at: ParkLevel) => EnemyDef): EnemyDef {
  const [easy, whole] = [make(PARK_LEVEL.regular), make(PARK_LEVEL.hard)];
  const actions = easy.pattern.actions.map((a, i): ActionDef => {
    const { effect } = whole.pattern.actions[i]!;
    return JSON.stringify(a.effect) === JSON.stringify(effect) ? a : { ...a, hardEffect: effect };
  }) as unknown as NonEmpty<ActionDef>;
  const traits = easy.traits?.map((t, i) => (t.says === whole.traits![i]!.says ? t : { ...t, hardSays: whole.traits![i]!.says }));
  return { ...easy, ...(whole.hp === easy.hp ? {} : { hardBaseHp: whole.hp }), pattern: { ...easy.pattern, actions }, ...(traits === undefined ? {} : { traits }) };
}

/** A rails' Bailiff (LN633): the park's health and first hook; the debt doubles the hook each turn he stands. */
const RAILS: Foe = {
  name: "Bailiff on the Rails",
  hp: DEBT_TUNING.park.hp,
  cycle: [move("Hook", "hook", hit(DEBT_TUNING.park.hit))],
  traits: [{ id: "on_account", name: "On Velvet's Account", says: doubles(null) }],
};

/** The park's room: Velvet in front, then the rails' Bailiffs (DEBT_TUNING.park.rails of them). */
export const PARK_ROOM: NonEmpty<FoeKey> = ["velvet", ...Array.from({ length: DEBT_TUNING.park.rails }, (): FoeKey => "rails_bailiff")];

/** The Last Park's foes, in the order the room meets them, at the level as it stands (players/last-park.ts turns it). */
const foes4 = (): readonly EnemyDef[] => [bySetting((at) => foeDefOf("velvet", velvet(at), { role: "velvet" })), bySetting((at) => foeDefOf("receiver", receiver(at), { role: "receiver" })), foeDefOf("rails_bailiff", RAILS, { role: "rails", core: "regular" })];

/**
 * Act 4, as the story's act card names it: its one road is the pump room's Rest, then the park. The seam into it gives
 * back half of what she is missing, a quarter on Hard (content/map.ts `healsInto`), so a rest there is worth as much as a fix, and the
 * gods' last offer of two stands beside them (LN614, LN634). Core's act still names a board's parts, which a run on a map reads none
 * of: each is the park.
 */
export function act4(): ActPack {
  const last = leadOf(PARK);
  return {
    foes: foes4(),
    fights: [caseDefOf(PARK, PARK_ROOM)],
    leads: [leadTo(PARK, "midpoint")],
    act: { act: 4, name: "Private Collection", road: ["rest"], coldOpens: [fight(PARK)], boss: { variants: [], fallback: fight(PARK) }, midpoint: last, elites: [last], pool: [], street: [last] },
  };
}
