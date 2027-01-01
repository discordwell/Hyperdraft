// Act 4's fight, the Last Park (mechanic synthesis 2.10, story 7.4): one fight in three parts, as the owner gave it
// (LN613, LN614, LN620 to LN622, LN633).
//
// - The park wears every spot's kind and the Ultimate bonus (LN616; content/act1.ts `spotOf`, `park: true`).
// - Velvet has so little health that a deck which got here takes her down in a turn (LN614), so the fight is about the
//   tricks. Her health stops at 1 (LN620; the line's `velvetFloor`, promise 30), and the hit that takes her there carries
//   nothing on. Her own moves are offers and a small hit (2.10): she hands Scuff the gods' Sign Here, as the Oathless do.
// - While Velvet hangs at 1 an arm reaches out of her, and hits harder every turn; hit her again, and Her Highness steps out of
//   her at full health (LN620, promise 31): the true last boss and the hardest foe of the run (LN601), one bar of health, and
//   the fight is over when that is empty. Whoever came for a debt goes as she comes out. The Block Scuff has left after her
//   move is hers to stand on, and every move on her line makes the next one harder (mechanics/line/park.ts, which brings her
//   in and counts it). Every second turn, from her first, she takes all Scuff's Block before she hits, if the line rides
//   (`strip`), so Scuff lands by then or pays for the bigger line. Her arabesque takes a trick off a line that rides, one the
//   crowd didn't call while there is one (`pocket`).
//   2026-12-31, the owner's own, kept: "daemon princess (they are very strong and everyone loves them and they never mess up
//   their ballet moves)", and "IDK daemon princess just seems kinda funny as a final enemy". She is that one: very strong,
//   loved by everybody in the park, and never a wrong step, not even when she is hit or when she dies.
// - A crowd is there, and asks what she came to do (mechanics/line/crowd.ts): each trick of the kind she calls pays more
//   than the one before it, all fight, which her health is set against.
// - *Skate with her* is the line's (`skate`, promise 32), and the secret ending the story's.
//
// Act 4 is one road (core `ActDef.road`): the pump room, a Rest, and then the park (LN613: "just a fire, and the final
// skate park").
//
// Hard has every number whole and Regular less, as in the other acts (`bySetting`; content/level.ts).

import type { ActionDef, EnemyDef, NonEmpty } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import type { FoeHabit } from "../mechanics/types.ts";
import type { Foe } from "./act1.ts";
import { caseDefOf, debtWord, foeDefOf, hit, hits, leadOf, leadTo, line, move } from "./act1.ts";
import { castName } from "./act2.ts";
import type { ActPack, FoeKey } from "./keys.ts";
import { fight } from "./keys.ts";
import type { ParkLevel } from "./park-level.ts";
import { PARK_LEVEL } from "./park-level.ts";

/** The Last Park's page key (content/keys.ts `FIGHTS`); its scene is the bible's `a4-boss`. */
export const PARK = "a4-park";

export { PARK_LEVEL };
export type { ParkLevel };
/** Her Highness's odd rule beside the Block she takes: her hits are this much harder with every move on her line, from her arm's first. */
export const INTEREST: FoeHabit = { does: "interest", n: PARK_LEVEL.regular.grows, hard: PARK_LEVEL.hard.grows };

/** Velvet: an offer with a small hit, and a shove; held up at 1, the arm that comes out of her. */
const velvet = (at: ParkLevel): Foe => ({
  name: castName("villain"),
  hp: at.velvet,
  traits: [{ id: "cannot_fall", name: "Cannot Fall", says: "She stops at 1 health. Then an arm comes out of her and hits harder every turn, until you land on her again." }],
  cycle: [move("Make an Offer", "reach", hit(3), debtWord("sign")), move("Shove", "fist", hit(4))],
  other: [move("One Arm", "reach", hit(at.arm), line("collect"))],
});

/** Her Highness: an arabesque and a pirouette, after each of which she takes the Block Scuff has left, and between them, every second turn, the great leap, before which she takes all of it from a line that rides. What her line has grown to is on every one. */
const receiver = (at: ParkLevel): Foe => {
  const all = move("Grand Jeté", "club", line("strip"), hit(at.all), line("collect"));
  return {
    name: castName("holder"),
    hp: at.hp,
    habit: INTEREST,
    takes: { regular: PARK_LEVEL.regular, hard: PARK_LEVEL.hard },
    traits: [{ id: "collects", name: "Everybody Loves Her", says: "Even your Block. She stands on what you have left, and kicks harder by half of it." }],
    cycle: [all, move("Arabesque", "reach", hit(at.reach), line("pocket", 1), line("collect")), all, move("Pirouette", "hook", hits(at.hooks, 2), line("collect"))],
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

/** The park's room: Velvet, alone. */
export const PARK_ROOM: NonEmpty<FoeKey> = ["velvet"];

/** The Last Park's foes, in the order the room meets them, at the level as it stands (players/last-park.ts turns it). */
const foes4 = (): readonly EnemyDef[] => [bySetting((at) => foeDefOf("velvet", velvet(at), { role: "velvet" })), bySetting((at) => foeDefOf("receiver", receiver(at), { role: "receiver" }))];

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
