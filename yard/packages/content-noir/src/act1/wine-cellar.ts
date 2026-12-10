// Bible part 1 section 7: Down in the Wine Cellar, the owner's encounter and
// the first executable example, staged by hand under encounter v2 6.1
// (2026-12-04). Unit: noir content (U6).
//
// The owner, 2026-12-02 (BRIEF 1.4): "Example: a terrified maid in a wine
// cellar. First talk to her, to learn she was sent to fetch a particular
// bottle. Then two Investigation or Knowledge (either works) to find the
// wine. Upstairs the door is locked, so two keys to get out. Then a boot to
// drag the girl, or another talk to get her to follow. Three hostile rats at
// the start, and 1 to 2 more arrive every turn."

import type { CaseDef, EnemySlot, Mark, Person, Place } from "@yard/core";
import { actionId, caseId, leadId, wayId } from "@yard/core";
import { LAST_WAVE_TURN, action, inOrder, later, pick, step, summon, symbols, wave } from "../dsl.ts";
import { RAGMAN_PAYING, WORD_OUT } from "../flags.ts";
import { BRIDGET } from "../people.ts";
import { GOON, SEWER_RAT } from "./enemies.ts";

export const WINE_CELLAR = caseId("wine_cellar");
export const ONE_RAT = actionId("one_rat");
export const TWO_RATS = actionId("two_rats");

const rat: EnemySlot = { enemy: SEWER_RAT, cast: null, ownStep: null };
const bridget = (at: Mark): Person => ({ who: BRIDGET, at });

/** The drain under the wine press at the right, where the rats come up. */
const DRAIN = wayId("drain");
const drain: Mark = 0.9;
const cellar: Place = { plate: "bg/case/wine_cellar", mirror: false, ways: [{ id: DRAIN, at: drain }] };
/** The green door at the top of the stairs, where the last two steps are worked. */
const theDoor: Mark = { x: 0.53, lift: 0.34 };

// The owner's "1 to 2 more arrive every turn", up to 4 rats (rule 55). tune-summons (2026-12-06; the owner, BRIEF 5.13:
// "It just feels like the numbers are getting out of hand"): 4, was 6 (the judges' cap, not the owner's). At 6 the cellar
// was the one room whose head count climbed every turn: on the expert's Hard route a mean of 3.6 people as turn 1 starts
// and 5.7 by turns 4 and 5, P90 7, 9 at most, rats at their cap in more than a tenth of fights (Spire's largest Act 1
// room holds 5). The owner's two-rat roll stays: a room, not one man calling two.
const oneRat = action(ONE_RAT, "Rats", [summon(SEWER_RAT, 1, 4)]);
const twoRats = action(TWO_RATS, "Rats", [summon(SEWER_RAT, 2, 4)]);

export const wineCellar: CaseDef = {
  id: WINE_CELLAR,
  name: "Down in the Wine Cellar",
  act: 1,
  tier: "normal",
  street: false,
  place: cellar,
  // The door swings shut and locks behind him, which is why the owner's door needs keys (encounter v2 6.1).
  opening: { who: { by: "person", person: BRIDGET }, says: "I dropped the bottle in the dark when the rats came, and now the door won't open!" },
  // The owner, 2026-12-04 (BRIEF 5.4): "If someone's mentioned in the background, like the maid or the landlady, they
  // should have slight animation ... while still being clear that they're not interactable with." Bridget among the barrels.
  people: [bridget(0.07)],
  // Rule 185 (tune-attrition, 2026-12-05): the owner's three rats and the drain's 1 or 2 a turn stay as BRIEF 1.4 has
  // them; from day 5 one of Haller's two friends (Bridget owes Haller, the next lead's man) has followed her down to lean
  // on her about the money, and from day 9 the other is with him; as the drain backs up, as many more of Haller's men come
  // down the stairs (ruling 25: the last wave at least the first). They stand in the first wave and the drain's backup
  // so that stays the case's one later wave, as part 1 section 7's replay states it.
  enemies: [rat, rat, rat, later(WORD_OUT, GOON), later(RAGMAN_PAYING, GOON)],
  // The drain backs up: three rats at once, in the room on turn 4 or 5 (rule 178) or at once when the room is cleared
  // (rule 180), up to the drain's 4 (tune-summons, 2026-12-06). The owner, 2026-12-04: "Maybe around turn 5, more or
  // harder enemies show up."
  waves: [wave([rat, rat, rat, later(WORD_OUT, GOON), later(RAGMAN_PAYING, GOON)], LAST_WAVE_TURN.normal, 4, { via: DRAIN })],
  // The room acts at the drain: its chips stand there and its rats come up out of it (screen T0, 2026-12-04).
  scene: { name: "The Wine Cellar", pattern: pick([], [{ action: oneRat, weight: 1, notTwice: false }, { action: twoRats, weight: 1, notTwice: false }]), at: drain },
  // In order, as the owner wrote it: she has to be calm enough to say which bottle, and the door is at the top of the
  // stairs. The picture holds; only the people move, because they are leaving the room.
  beats: [
    ...inOrder(
      // Faces left, to Bridget among the barrels at his left (screen look 2, defect 5).
      step("calm_her", "Calm her", [symbols(1, "lips")], { at: 0.15, pose: "lips", faces: "left", subject: { person: BRIDGET } }),
      // The maintainer's ruling 3 (2026-12-04) asks 3, not the owner's 2. The owner, 2026-12-02 (BRIEF 1.4): "Then two
      // Investigation or Knowledge (either works) to find the wine."; and of that example, 2026-12-04 (BRIEF 5.2): "it's
      // way too easy to just blitz through resolving fights, like if you just resolve it in a couple turns". Measured
      // (encounter v2 6.1): at 2 the expert closes in a median of 2 turns and 11% in one; at 3, a median of 3 and 4%.
      step("find_the_bottle", "Find the bottle", [symbols(3, "lens", "book")], { at: 0.28, pose: "lens" }),
    ),
    // Bridget follows him to the stair foot, then up the stairs behind him.
    { steps: [step("the_locked_door", "The locked door", [symbols(2, "key")], { at: theDoor, pose: "key" })], people: [bridget({ x: 0.42, lift: 0.04 })] },
    // His hand out to her (the lips pose), whether a boot or a talk fills it.
    // His hand out to her on the stairs below him, at his left.
    { steps: [step("get_her_out", "Get her out", [symbols(1, "boot", "lips")], { at: theDoor, pose: "lips", faces: "left", subject: { person: BRIDGET } })], people: [bridget({ x: 0.48, lift: 0.22 })] },
  ],
  optional: null,
  rival: null,
  onClose: [],
  // Rule 147: the split lead "Her Employer's Letter" (story A1-2), docks and house routes.
  followUps: [leadId("a1_2_employers_letter")],
};
