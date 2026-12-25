// Act three, the Yard (A4, the acts rough, the act-three author, 2026-12-19): every encounter of the act, written from
// the story's Act 3 (bible/story.ts 7.3; docs/yard/beast/story/synthesis.md 7.3, 6.2 and 8) in act one's shape
// (content/act1/index.ts `ACT_ONE`), so the pack's shared files join the three acts the same way: `ACT_THREE.cases`,
// `.enemies` (act3/things.ts), `.people`, `.act` and `.leads`, `.flags` and `.passed` (its Hard rooms walked past), and
// `.scenes`, `.caseRows`, `.follows` and `.kinds` for the plan (content/map.ts `PLAN`). `ACT_THREE_ROOMS` gives each case
// the bible's scene it plays (the fight's captions, client/dress.tsx), `ACT_THREE_CAST` the art plan's list, and
// act3/steps.ts the rooms' optional steps as data for the cage to judge.
//
// The front gate (A4 r3, the act-three author, 2026-12-21; LN696, LN697, LN699, LN711; mechanics/cage/gate.ts). The
// Doorman, in the Porter's place, is the act's boss and the first fight is him alone. Shut in, he unlocks his own cell
// and changes: his second form lets in what the run walked past, then two things of the yard (the queue: every
// Hard room of the run walked past, in all three acts, sends its thing ahead to the gate, each act's `passed` flag;
// `mech.cage.queue`). Shut him in again and it is over for good. Then he is asked (2026-12-25, as asked, BRIEF 5.168 and
// 5.169): take the win, a whole ending, or go on with Ruth, to two more fights, each a case of its own (`SCP_3125_FIGHTS`) that
// core starts as the one before it leads on to it: SCP-3125, and SCP-3125 again, the owner's
// script (Ruth at the terminal, the gap, five limbs of it, the close). The act's ending reads the script's flag
// (`WON`) and whether a limb is in a cell (`KEPT`). Who comes in with his second form is what the run
// walked past; what that costs, mechanics/cage/index.ts `queueAt`.
//
// Staging. A fight has no steps: it is won by caging the last thing (promise 11), so its stages are its waves. The Beast
// stands at the left facing right, the open cage before him; the things stand at his right facing him, the first listed
// nearest. "Together": every thing is on the board from the first turn. "In order": the next wave comes in by the way
// named once the room is clear, never on a turn's number (promise 25). Ruth stands behind him in every room (she walks
// with him again: story 7.3, she reads the gate's page and the room's sign). Each picture is the case's own plate
// (`bg/case/<id>`), a part of the yard at night.
//
// Rooms. Act 3 holds four to six things a room (synthesis 12.5) with three on the board at once (ask G2-gate-row), the
// rest coming in order; a cold open and an Unknown room hold fewer, as Act 1's do. Every number is a draft's; A6 tunes.
//
// Words. What is said in a room stands in content/room-lines.ts. One page stands before the middle room (`a3-roof`); what the book's page
// says of the room by the gatehouse is a reason in the bible, and nobody reads it out.

import type { ActDef, CaseDef, CaseId, CaseTier, Condition, EndingSlot, EnemyDef, EnemyId, EnemySlot, FlagDef, FlagId, LeadDef, LeadKind, Line, NonEmpty, Person, PersonDef, PersonId, RowScene, Speaker, Way } from "../../../../packages/core/src/index.ts";
import { HERO, caseId, caseSlots, flagId, leadId, personId, wayId } from "../../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../../packages/lint/src/story/types.ts";
import { story } from "../../bible/story.ts";
import { pagesOf, rowScene } from "../pages.ts";
import type { CaseData, GateData, GateWay, RoomSize } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { PREFIX, thingId } from "../keys.ts";
import type { ActThreeThingKey } from "./things.ts";
import { ACT_THREE_ENEMIES, ACT_THREE_THINGS, FIELD_TAKES, LIMB_NERVES, actThreeFirst, actThreeOpens, actThreeThingId } from "./things.ts";
import { ACT_ONE_THINGS } from "../act1/things.ts";
import { THINGS } from "../things.ts";
import * as actOne from "../act1/index.ts";
import { ROOMS_BLOCK } from "../../mechanics/cage/room-words.ts";
import { cageStep } from "../act1/steps.ts";
import { ACT_THREE_STEPS } from "./steps.ts";
import { WAYS, wentPast } from "./ways.ts";
import { atTheDoor, hardBlowOf, hardWaveOf, risenBlowOf } from "../hard.ts";
import type { OneHandRoom } from "../one-hand.ts";
import { oneHandData } from "../one-hand.ts";
import { sizeOf, sizesOf, slotSize } from "../sizes.ts";
import { windUpIds, waitIds } from "../things.ts";
import { ACT_TWO_THINGS, actTwoThingId } from "../act2/things.ts";

// ---- the things and the people ---------------------------------------------------------------------------------------

/**
 * A thing of the act: one of its own kinds (act3/things.ts), or since 2026-12-25 one of the two acts before at this act's size
 * (content/sizes.ts): small numbers of theirs, and who got out of their Hard rooms.
 */
export type Foe = ActThreeThingKey | ActOneFoe | ActTwoFoe;
const ACT_ONES = ["scp_173", "scp_096", "scp_1048", "bear", "lizard", "hut", "gorilla", "squonk", "guard"] as const;
type ActOneFoe = (typeof ACT_ONES)[number];
const ACT_TWOS = ["scp_914", "copy", "scp_049", "patient", "scp_106", "balloons"] as const;
type ActTwoFoe = (typeof ACT_TWOS)[number];
const isActOnes = (k: Foe): k is ActOneFoe => (ACT_ONES as readonly string[]).includes(k);
const isActTwos = (k: Foe): k is ActTwoFoe => (ACT_TWOS as readonly string[]).includes(k);
export const foeId = (k: Foe): EnemyId => (isActOnes(k) ? actOne.foeId(k) : isActTwos(k) ? actTwoThingId(k) : actThreeThingId(k));
const thingOf = (k: Foe): { readonly name: string; readonly nerve: number } => (isActOnes(k) ? (k === "guard" ? THINGS[k] : ACT_ONE_THINGS[k]) : isActTwos(k) ? ACT_TWO_THINGS[k] : ACT_THREE_THINGS[k]);
export const foeName = (k: Foe): string => thingOf(k).name;
/** How one of the acts before opens where its room has it wait a turn, as it does in its own. */
function waitsFirst(k: ActOneFoe | ActTwoFoe): Pick<EnemySlot, "opensWith"> {
  const { winds, waits } = isActTwos(k) ? { winds: undefined, waits: ACT_TWO_THINGS[k].waits } : k === "guard" ? THINGS[k] : ACT_ONE_THINGS[k];
  if (winds === undefined && waits === undefined) throw new Error(`content/act3: ${k} has no turn it waits`);
  return { opensWith: isActTwos(k) ? waitIds(`a2_${k}`) : winds === undefined ? waitIds(k) : windUpIds(k) };
}

/** A person of the bible's cast as the content names them: `beast_<role>` (content/map.ts's keys, kept). */
const personOf = (role: string): PersonId => personId(`${PREFIX}${role.replace(/-/g, "_")}`);

const RUTH = personOf("keeper");

/**
 * The bible's speakers that are things of the fight: SCP-3125, SCP-2662 (Act 3 cages it), SCP-035 and
 * the thing up the flagpole that answer him, and the Grey Man through his cell door at home (Act 1's thing). The Doorman
 * stays a person where he speaks in a scene: on the board he is the thing `gate_one`, then `gate_two`.
 */
const SPEAKING_THINGS: Readonly<Record<string, EnemyId>> = {
  "boss-3": foeId("scp_3125"),
  runner: foeId("runner"),
  // 2026-12-21, LN703: Act 3's Hard room after the middle, SCP-035, speaks as the mask it is.
  "dread-5": foeId("scp_035"),
  "dread-6": foeId("pole"),
  "boss-1": thingId("grey"),
};

/** The bible's speaker as the content's: the Beast is the hero; a thing of the pack speaks as itself; the rest are people. */
function speakerOf(by: StoryLine["by"]): Speaker {
  if (by === "player") return HERO;
  if (by === "narrator") throw new Error("content/act3: no line of Act 3 is the narrator's (story 5.3)");
  const thing = SPEAKING_THINGS[by];
  return thing === undefined ? { by: "person", person: personOf(by) } : { by: "enemy", enemy: thing };
}

const lineOf = (l: StoryLine): Line => ({ who: speakerOf(l.by), says: l.text });

// ---- the pieces ------------------------------------------------------------------------------------------------------

/**
 * A piece's kind on the plan (content/map.ts `PLAN.kinds`): a cold open, a Fight, an Unknown room, a Hard fight, the
 * middle room, the last guard post, or the act's boss (the plan's last stop).
 */
export type PieceKind = "open" | "fight" | "odd" | "hard" | "middle" | "post" | "boss" | "out";

export type Piece = {
  /** The case's key after the pack's prefix: `a3_` and the bible's scene. */
  readonly key: string;
  /** The bible's scene it plays. */
  readonly scene: string;
  readonly kind: PieceKind;
  /** For an `out` piece, the key of the Hard room it got out of, as act one's. */
  readonly of?: string;
  /** How big somebody is in this room alone (content/sizes.ts). */
  readonly sizes?: Partial<Readonly<Record<Foe, RoomSize>>>;
  /** Its calls bring one in each time they are made, or never (`CaseData.again`). */
  readonly again?: true;
  /** The first wave, front first: on the board from the first turn. */
  readonly things: NonEmpty<Foe>;
  /**
   * Only so many of them, from the front, hit on turn one: each other waits that turn, its next hit over its head, and then
   * goes its own way (things.ts `actThreeOpens`). 2026-12-22: the act's two first rooms opened on 15 and 21, two of its Hard
   * rooms on 20 and Over the Fence on 18, which no hand could stop.
   */
  readonly hitFirst?: 1 | 2;
  /**
   * How many turns each of them waits so before its own order, front first, where they do not all begin on turn two. */
  readonly waits?: readonly (0 | 1 | 2)[];
  /**
   * For two of a kind: the first makes its first move twice, and the second starts a move ahead in its order (core
   * `EnemySlot.skip`), so one hits on turn one and both on turn two.
   */
  readonly twoOnTwo?: true;
  /** The waves after it, "in order": each comes in by its way once the room is clear. `hitFirst`: as the first wave's, on the turn it comes in. */
  readonly then?: readonly { readonly things: NonEmpty<Foe>; readonly via: Way; readonly hitFirst?: 1 }[];
  /** The things that hide in it beside any that hide by their own data (synthesis 10). */
  readonly hides?: readonly Foe[];
  /** On Hard one more stands at its door from turn one, or the ones named, and comes in on turn two (content/hard.ts). */
  readonly hardDoor?: true | NonEmpty<Foe>;
  /** The room is one hand long, and which of them it is (content/one-hand.ts). */
  readonly oneHand?: OneHandRoom;
  /** At the Front Gate, the way he fights as he comes back (content/act3/ways.ts). */
  readonly comes?: GateWay;
  /** Who stands in the picture and is never in the fight. */
  readonly people?: readonly Person[];
  /** The things its boss or elite calls in, each once a fight (mechanics/types.ts `CaseData.calls`). */
  readonly calls?: readonly Foe[];
};

/** Ruth, behind him at the picture's left: she walks with him through the yard (story 7.3). */
const RUTH_BEHIND: Person = { who: RUTH, at: 0.07 };

/** The way the last in the Queue comes in by: the gate itself. */
const QUEUE: Way = { id: wayId("queue"), at: 0.95 };

/**
 * Act 3's pieces, in the bible's order. 2026-12-22, with a question on every common thing (mechanics/cage/foes): the
 * drains, the rooms of the middle row and those of the last guard post have company chosen for what the things ask
 * together. A piece's own row is the bible's day less one (`ACT_THREE.caseRows`).
 *
 * LIGHTER, 2026-12-22: what a room costs is to come from its rule and not from its company. On Hard this act's plain
 * fights took 14 health each where they had taken 8, the Queue 27. Each room below that names this lost one thing or one
 * wave. The same decks and shuffles, 60 health at the door, a cheap search, health lost before and after: the Queue 43 and
 * 25, Over the Fence 37 and 15, the Floodlights 36 and 18, the Kennels 30 and 14, the Gatehouse 29 and 8, First One Out 25
 * and 17, the Flagpole 25 and 21, the Extra Dog 23 and 12 (5 to 11 fights each).
 */
// 2026-12-24, THE NUMBERS: asked for so, three of four one meets here are SCPs, and what soldiers there are is one task force, the
// three of Nine-Tailed Fox he has met before. Each room kept its key and its place; the soldiers and dogs that stood in them are
// in no room any more. What a room is to cost is what stood there cost: tried in whole runs and room by room, on Hard, before
// it was dealt.
//
// Who comes to a room's door on Hard (`hardDoor`), 2026-12-23: with twelve trophies and more in every deck, the strongest
// test player paid 6.6 health for an ordinary room of the Yard, and 0.1 for The Extra Dog. In both first rooms it is the Fox Shield
// (2026-12-24), and in most others a Goat Skull, for he has just built something.
export const ACT_THREE_PIECES: readonly Piece[] = [
  // The cold opens, one a run: the yard at night, the first fight. Together.
  // Loose Dogs, how often to aim: the two others bring each scare back bigger, and are harder to hold for it.
  { key: "a3_dogs", scene: "a3-first-dogs", kind: "open", things: ["corgi", "corgi", "corgi"], hardDoor: ["hands", "scrap"], hitFirst: 1, people: [RUTH_BEHIND] },
  // The Loading Dock, just enough bars: three doors stand there with nothing behind them, and with bars to spare each leaves in his.
  { key: "a3_dock", scene: "a3-first-dock", kind: "open", things: ["squid", "squid", "squid"], hardDoor: ["hands", "scrap"], hitFirst: 1, people: [RUTH_BEHIND] },

  // Row 2. Two walkers on the wire. 2026-12-22 (`LIGHTER`): nobody under it and no third walker after them. Both in the
  // cage push 20, past the lowest wall that holds one, so the wall is asked of a walker shut in alone.
  // 2026-12-22, later: the second waited on turn one, and they hit for 9, 9 and 14, one at a time. That cost the
  // strongest test player 4 health, too little for this act. Now the second opens with a leg up while the first steps over twice:
  // 9, then 23, the 14 of it seen from turn one, then 9, then 14. On Hard one comes after them that wants no bar too many.
  { key: "a3_fence", scene: "a3-fence", kind: "fight", things: ["fence_walker", "fence_walker"], hardDoor: ["squid"], twoOnTwo: true, people: [RUTH_BEHIND] },
  // Row 2 (2026-12-24, the small fry): Spare Parts, whether to put them all away before he builds. While one of them flies every
  // card of bars is worth half.
  { key: "a3_parts", scene: "a3-parts", kind: "fight", things: ["scrap", "scrap", "scrap"], hardDoor: ["goat"], hitFirst: 1, people: [RUTH_BEHIND] },
  // Row 2: the Radio Room (an Unknown room), together or apart: the officer at the set pushes harder for company, and with bars to
  // spare what stands there as the room's door is out again.
  { key: "a3_radio", scene: "a3-radio", kind: "odd", things: ["captain", "squid"], hides: ["squid"], hardDoor: ["corgi", "scrap"], people: [RUTH_BEHIND] },
  // Row 2, one hand long (content/one-hand.ts): four asleep by the kennels' bowls.
  { key: "a3_bowls", scene: "a3-bowls", kind: "odd", oneHand: "feeding", things: ["squid", "corgi", "gator", "fence_walker"], people: [RUTH_BEHIND] },
  // Row 2, one hand long: three asleep on what the gate took off people.
  { key: "a3_kept", scene: "a3-kept", kind: "odd", oneHand: "lost", things: ["squid", "corgi", "gator"], sizes: { gator: { nerve: 23, hard: 35, push: 10 } }, people: [RUTH_BEHIND] },

  // Row 3. The Floodlights, which to put away first: two of the lamps are a truck's, which leans on every bar, and what flies round them
  // takes half of each.
  { key: "a3_floodlights", scene: "a3-floodlights", kind: "fight", things: ["truck", "scrap", "scrap"], hitFirst: 1, hardDoor: ["squid", "goat"], people: [RUTH_BEHIND] },
  // Some Assembly Required (2026-12-24, the small fry), when to build: the statue wants the bars up before anyone runs in, and
  // the two over its head take half of them while they fly.
  { key: "a3_assembly", scene: "a3-assembly", kind: "fight", things: ["goat", "scrap", "scrap"], hitFirst: 1, people: [RUTH_BEHIND] },
  // The Kennels, all three at once or a ram: he rams for every door without him, and each card aimed makes the dogs heavier.
  { key: "a3_kennels", scene: "a3-kennels", kind: "fight", things: ["corgi", "third_chair", "corgi"], waits: [0, 1, 0], hardDoor: ["corgi", "squid"], people: [RUTH_BEHIND] },
  // One hand long (content/one-more.ts): three in the van's open cage already, two asleep against its wheels.
  { key: "a3_more", scene: "a3-more", kind: "odd", oneHand: "more", things: ["corgi", "squid", "third_chair", "squid", "gator"], people: [RUTH_BEHIND] },
  // The Storm Drains, bars for all of them at once: one card lands on all three, so all three break together.
  // They come up one after another (2026-12-25): with a fourth at the door, on Hard, all of them bit on turn two for 68, which ended a run at full health.
  { key: "a3_storm_drains", scene: "a3-storm-drains", kind: "fight", things: ["gator", "gator", "gator"], waits: [0, 1, 2], people: [RUTH_BEHIND] },

  // 2026-12-25: four more, of whom there are several, for a run meets each of the others once (content/canon.ts), and two of them for
  // the Unknown rooms, of which there were four and a run may come to more.
  // Visitor Parking, all the bars before a scare: the statue smashes what he adds once anything is in, and the house eats what is up.
  { key: "a3_parking", scene: "a3-parking", kind: "odd", things: ["hut", "goat"], hitFirst: 1, hardDoor: ["hut"], people: [RUTH_BEHIND] },
  // The Marquee, whom to aim at: each heap that pops frightens the rest, and the dog fetches every card that is not for it.
  { key: "a3_marquee", scene: "a3-marquee", kind: "fight", things: ["balloons", "corgi", "balloons"], hitFirst: 1, hardDoor: ["corgi", "scrap"], people: [RUTH_BEHIND] },
  // The Cash Machine, what flies first or the lizards: they get heavier every turn, and it takes half of the bars for them.
  { key: "a3_cash", scene: "a3-cash", kind: "fight", things: ["lizard", "lizard", "scrap"], hitFirst: 1, hardDoor: ["scrap"], people: [RUTH_BEHIND] },
  // It's Been Raining, two doors in two turns: the alligators break together, and the puddle runs in with tomorrow's first card.
  { key: "a3_raining", scene: "a3-raining", kind: "odd", things: ["gator", "squonk", "gator"], hitFirst: 1, people: [RUTH_BEHIND] },
  // Who got out (2026-12-25), as act one's. SCP-173, the same in every act, has one more to look away for at its door on Hard; nobody is at the others'.
  // Not Where I Left It, whom to look at: what flies takes half of his bars, and it moves while he sees to that.
  { key: "a3_out_173", scene: "a3-out-173", kind: "out", of: "room_173", things: ["scrap", "scp_173", "scrap"], waits: [0, 0, 1], hardDoor: ["scrap"], people: [RUTH_BEHIND] },
  // No Photographs, the shield first and quietly: it can't run in before he does, and whatever frightens it too soon is extra push.
  { key: "a3_out_096", scene: "a3-out-096", kind: "out", of: "room_096", things: ["hands", "scp_096"], people: [RUTH_BEHIND] },
  // Jumble Sale, the family at once, and the house that eats the bars for it last.
  { key: "a3_out_1048", scene: "a3-out-1048", kind: "out", of: "room_1048", things: ["hut", "scp_1048"], calls: ["bear", "bear"], people: [RUTH_BEHIND] },
  // Part Exchange, which card goes in: the dog fetches it on the way, and gets heavier for it.
  { key: "a3_out_914", scene: "a3-out-914", kind: "out", of: "a2_clockworks", things: ["scp_914", "corgi"], calls: ["copy"], again: true, waits: [0, 1], people: [RUTH_BEHIND] },
  // House Call, in what order, when each card he aims at the doctor makes the dog heavier.
  { key: "a3_out_049", scene: "a3-out-049", kind: "out", of: "a2_surgery", things: ["scp_049", "corgi"], calls: ["patient"], waits: [0, 1], people: [RUTH_BEHIND] },
  // Underpass Closed, bars that are up already: he rots them, and the statue smashes the new ones.
  { key: "a3_out_106", scene: "a3-out-106", kind: "out", of: "a2_rot", things: ["scp_106", "goat"], waits: [0, 1], people: [RUTH_BEHIND] },
  // Low Battery, how many cards: every fourth is worth three to it, and in the cage each costs a bar for a house.
  { key: "a3_out_079", scene: "a3-out-079", kind: "out", of: "a3_machine_room", things: ["hut", "scp_079", "hut"], waits: [0, 0, 1], people: [RUTH_BEHIND] },
  // Dress Rehearsal, one of them a turn: it falls off whoever runs in, and each of them shuts the door behind him.
  { key: "a3_out_035", scene: "a3-out-035", kind: "out", of: "a3_mask", things: ["guard", "scp_035", "guard"], waits: [0, 0, 1], people: [RUTH_BEHIND] },
  // Walkies, not too much at once: the dogs add to every card he aims at it, and past so much in a turn it grows back.
  { key: "a3_out_682", scene: "a3-out-682", kind: "out", of: "a3_reptile", things: ["corgi", "scp_682", "corgi"], waits: [0, 0, 1], people: [RUTH_BEHIND] },

  // Row 4. Hard, the one before the middle room (A4 r3, LN703, LN729, LN730: the bible's row 4, one row before the middle's 5):
  // SCP-079 in the gatehouse cupboard. It has opened every door there is, and two of them walked in.
  { key: "a3_machine_room", scene: "a3-machine-room", kind: "hard", things: ["scp_079", "squid", "squid"], hitFirst: 2, people: [RUTH_BEHIND] },

  // Row 6, on the road outside the gate: the middle room, one of three a run (2026-12-23): it was First One Out in every run.
  // From the same starts, on Hard, each costs what that does. What each asks:
  // First One Out, whom noise can reach: the big one lies across the road, so whatever he aims lands on it, and only what
  // scares the whole road gets to the truck behind it, which leans on the bars all that while.
  { key: "a3_first_out", scene: "a3-mid", kind: "middle", things: ["runner", "truck"], hardDoor: ["scrap", "squid", "squid"], people: [RUTH_BEHIND] },
  // The Flagpole, many small cards and no big one: SCP-076-2 takes only so much of each. And the shield goes in before he can.
  { key: "a3_pole", scene: "a3-pole", kind: "middle", things: ["hands", "pole"], hitFirst: 1, hardDoor: ["goat"], people: [RUTH_BEHIND] },
  // The Old Watchtower, the crab first or both in one turn: it takes the last one back out, and the door at the tower's foot stays
  // for no bar too many.
  { key: "a3_watchtower", scene: "a3-watchtower", kind: "middle", things: ["crab", "squid"], waits: [1, 0], hardDoor: ["goat"], people: [RUTH_BEHIND] },

  // Row 7. Hard, after the middle (A4 r3, LN703): SCP-035 on the gatehouse desk; its opener puts it on somebody very tall without a
  // face, then on another, and on a third since 2026-12-22, each called in once.
  { key: "a3_mask", scene: "a3-mask", kind: "hard", things: ["scp_035"], calls: ["fence_walker", "fence_walker", "fence_walker"], people: [RUTH_BEHIND] },

  // Row 8. Hard, the last (A4 r3, LN703: SCP-682 late, never in Act 1): SCP-682 out by the kennels. It came through two doors, and
  // they have got up and followed it.
  { key: "a3_reptile", scene: "a3-reptile", kind: "hard", things: ["scp_682", "squid", "squid"], hitFirst: 2, people: [RUTH_BEHIND] },

  // Row 10, at the gate: the last guard post, one of three a run (2026-12-23): it was the Queue in every run. What each asks:
  // The Queue, bars first and a tall wall of them: the statue wants his bars up before a scare, and the walker steps over a low
  // wall. Then one that wants no bar too many. 2026-12-22 (`LIGHTER`): three things and two waves in place of six and three.
  { key: "a3_queue", scene: "a3-late", kind: "post", things: ["goat", "fence_walker"], then: [{ things: ["squid"], via: QUEUE }], hardDoor: ["corgi"], people: [RUTH_BEHIND] },
  // The Gatehouse, all he learned of them: Nine-Tailed Fox at once, the shield first, a ram for every door without the Breacher, and the
  // officer dearest in company. Nobody is at its door on Hard.
  { key: "a3_gatehouse", scene: "a3-gatehouse", kind: "post", things: ["hands", "third_chair", "captain"], waits: [0, 1, 1], people: [RUTH_BEHIND] },
  // The Extra Dog, whom to leave loose: it sits while it has company and gets up when it is alone. One that wants to play with it
  // stands there too (2026-12-22, `LIGHTER`: two before). It followed the Kennels until 2026-12-23.
  { key: "a3_extra_dog", scene: "a3-extra-dog", kind: "post", things: ["extra_dog", "corgi"], hardDoor: ["goat", "scrap"], people: [RUTH_BEHIND] },

  // Row 12: the front gate. The Doorman alone (LN696); his second form lets the queue through, the Fox Captain and a walker of
  // the yard at its end; then the door of SCP-3125's room (`GATE_CHAIN`; mechanics/cage/gate.ts).
  { key: "a3_gate", scene: "a3-boss", kind: "boss", comes: "queue", things: ["gate_one"], calls: ["captain", "fence_walker"], people: [RUTH_BEHIND] },
  // The other two ways he fights, one of the three a run (2026-12-24, asked for so): the same gate, the same first form and
  // the same door behind him. What he opens his own to in his second form is ways.ts's.
  { key: "a3_gate_chains", scene: "a3-boss", kind: "boss", comes: "chains", things: ["gate_one"], people: [RUTH_BEHIND] },
  { key: "a3_gate_fire", scene: "a3-boss", kind: "boss", comes: "fire", things: ["gate_one"], people: [RUTH_BEHIND] },
];

const TIER: Readonly<Record<PieceKind, CaseTier>> = { open: "normal", fight: "normal", odd: "normal", middle: "normal", post: "normal", hard: "elite", boss: "boss", out: "normal" };

/** The bible's Act 3 scene of a key; a key the bible lacks fails as the pack loads. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key && x.act === 3);
  if (s === undefined) throw new Error(`content/act3: the bible has no Act 3 scene ${key}`);
  return s;
}

export const pieceCaseId = (p: Pick<Piece, "key">): CaseId => caseId(`${PREFIX}${p.key}`);

/** A list the content's types want never empty. */
function nonEmpty<T>(xs: readonly T[], what: string): NonEmpty<T> {
  const [first, ...rest] = xs;
  if (first === undefined) throw new Error(`content/act3: ${what} is empty`);
  return [first, ...rest];
}

// ---- the front gate ---------------------------------------------------------------------------------------------------

/** The script's flags (mechanics/cage/gate.ts): it was survived; a limb of SCP-3125 is in a cell as it ends (LN715). */
const WON = flagId(`${PREFIX}a3_script_won`);
const KEPT = flagId(`${PREFIX}a3_spider_kept`);
/** The Doorman is shut in for good, and an SCP the run walked past was not shut in with him (gate.ts `afterDoors`). */
const OUT = flagId(`${PREFIX}a3_still_out`);

/**
 * Three quarters of its nerve is gone from each thing the run walked past, as the Doorman lets it in (the coordinator,
 * 2026-12-22; mechanics/types.ts `CaseData.waited`). At half, SCP-035 and SCP-682 came in at 125 or more and were not
 * shut in: the plain player won 22% of 18 arrivals on Hard, 39% with nothing walked past. At three quarters, 28% of 40
 * against 38%, and a thing at 63 is worth shutting in for what it takes off the Doorman.
 */
const WAITED = 75;

/** His second form, for each way he comes (ways.ts). */
export const RISEN: Readonly<Record<GateWay, EnemyId>> = { queue: foeId("gate_two"), chains: foeId("gate_chains"), fire: foeId("gate_fire") };
/** What he opens his door to as he comes back. */
const COMES_WITH: Partial<Readonly<Record<GateWay, EnemyId>>> = { chains: foeId("scp_2317") };
/** Only the first way's lets in who waits at the gate, so in no other does anybody wait there. */
const letsIn = (way: GateWay): boolean => way === "queue";

/** The Front Gate's own case, whose picture all three ways stand before. */
const GATE = caseId(`${PREFIX}a3_gate`);

/** What comes in at the gate beyond its first wave, for the art plan's rooms (`ACT_THREE_CAST`). */
const gateChainKinds = (way: GateWay): readonly EnemyId[] => [RISEN[way], ...(COMES_WITH[way] === undefined ? [] : [COMES_WITH[way]!])];

/** SCP-3125's two fights, behind the Doorman's (2026-12-25, as asked: "two separate fights so your deck & properties are reset after each one"). */
const LAST = { first: caseId(`${PREFIX}a3_last`), again: caseId(`${PREFIX}a3_last_again`) } as const;

// ---- the cases ----------------------------------------------------------------------------------------------------------

/** What a Hard room's stop shows on the plan before it is chosen: the thing in it, by name (ask T5-walked-hard). */
function marksOf(p: Piece): readonly string[] | null {
  return p.kind === "hard" ? [foeName(p.things[0])] : null;
}

function caseOf(p: Piece): CaseDef {
  const s = sceneOf(p.scene);
  const id = pieceCaseId(p);
  const slot = (k: Foe): EnemySlot => ({ enemy: foeId(k), cast: null, ownStep: null, ...slotSize(sizeOf(3, p, k, foeId(k))) });
  const waits = (k: Foe, turns: number): Partial<EnemySlot> => (turns === 0 ? {} : isActOnes(k) || isActTwos(k) ? waitsFirst(k) : actThreeOpens(k, turns));
  const behind = (first: number | undefined, i: number): number => (i >= (first ?? Infinity) ? 1 : 0);
  const opens = (k: Foe, i: number): Partial<EnemySlot> => {
    const turns = isActOnes(k) && k !== "guard" && ACT_ONE_THINGS[k].late === true ? 1 : (p.waits?.[i] ?? behind(p.hitFirst, i));
    if (turns > 0) return waits(k, turns);
    if (p.twoOnTwo !== true) return {};
    return i === 0 ? { opensWith: actThreeFirst(k) } : { skip: 1 };
  };
  // A4 r1 (the fixer; ask A1-optional-steps): the room's optional step, for the cage to judge, show and pay.
  const step = ACT_THREE_STEPS.find((x) => x.piece === p.key);
  const atDoor = atTheDoor<Foe>(p, "goat", (k) => thingOf(k).nerve);
  const own: CaseData = {
    ...(p.oneHand === undefined ? {} : oneHandData(p.oneHand, p.things.map(foeId), 3)),
    ...hardBlowOf(3, p),
    ...(p.hides === undefined ? {} : { hides: p.hides.map(foeId) }),
    ...(p.calls === undefined || (p.comes !== undefined && !letsIn(p.comes)) ? {} : { calls: p.calls.map(foeId) }),
    ...(p.again === undefined ? {} : { again: p.again }),
    ...(p.kind === "out" && p.things.includes("scp_1048") ? { slips: [foeId("scp_1048")] } : {}),
    ...sizesOf(3, p, [...p.things, ...(p.then ?? []).flatMap((w) => w.things), ...(p.calls ?? []), ...atDoor].map((k) => [k, foeId(k)])),
    ...(step === undefined ? {} : { step: cageStep(step, foeId) }),
    ...(p.comes === undefined ? {} : { ...(letsIn(p.comes) ? { queue: true as const, waited: WAITED } : {}), gate: { fight: "doorman" as const, comes: p.comes, risen: RISEN[p.comes], out: OUT, ...(COMES_WITH[p.comes] === undefined ? {} : { with: COMES_WITH[p.comes]! }), ...risenBlowOf(p.comes) } }),
  };
  const data: CaseData | null = Object.keys(own).length === 0 ? null : own;
  const marks = marksOf(p);
  const hard = hardWaveOf(atDoor.map(foeId), (enemy) => slotSize(sizeOf(3, p, enemy, enemy)));
  const waves = (p.then ?? []).map((w) => ({ enemies: nonEmpty(w.things.map((k, i) => ({ ...slot(k), ...waits(k, behind(w.hitFirst, i)) })), `${p.key}'s wave`), turn: null, via: w.via.id }));
  const way = p.comes === undefined ? null : WAYS[p.comes].room;
  return {
    id,
    name: way === null ? s.title : `${s.title}: ${way}`,
    ...(data === null ? {} : { mech: { [CAGE]: data } }),
    act: 3,
    tier: TIER[p.kind],
    street: false,
    place: { plate: `bg/case/${p.comes === undefined ? id : GATE}`, mirror: false, ways: [...new Map((p.then ?? []).map((w) => [w.via.id, w.via])).values(), ...hard.ways] },
    opening: null,
    people: p.people ?? [],
    enemies: p.things.map((k, i): EnemySlot => ({ ...slot(k), ...opens(k, i) })),
    waves,
    ...hard.waves,
    scene: { name: s.title, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    ...(marks === null ? {} : { marks }),
    ...(p.comes === undefined ? {} : { leadsOn: LAST.first }),
  };
}

/** One of SCP-3125's two fights: its case, what stands in the room as it begins, and its rules. Nobody is with him as either begins. */
const lastFight = (id: CaseId, name: string, stands: ActThreeThingKey, gate: GateData, leadsOn?: CaseId): CaseDef => ({
  id,
  name,
  mech: { [CAGE]: { gate } satisfies CaseData },
  act: 3,
  tier: "boss",
  street: false,
  place: { plate: `bg/case/${GATE}`, mirror: false, ways: [] },
  opening: null,
  people: [],
  enemies: [{ enemy: foeId(stands), cast: null, ownStep: null }],
  waves: [],
  scene: { name, pattern: null },
  beats: [],
  optional: null,
  rival: null,
  onClose: [],
  followUps: [],
  ...(leadsOn === undefined ? {} : { leadsOn }),
});

/** The run's last two fights, which no plan deals: the first begins once he has said that he goes on, and the second as that one is won (core `CaseDef.leadsOn`). */
export const SCP_3125_FIGHTS: readonly [CaseDef, CaseDef] = [
  lastFight(LAST.first, "SCP-3125", "scp_3125", { fight: "part", part: foeId("scp_3125") }, LAST.again),
  lastFight(LAST.again, "SCP-3125 Again", "portal", { fight: "whole", nerves: LIMB_NERVES, terminal: foeId("terminal"), portal: foeId("portal"), limb: foeId("spider"), takes: FIELD_TAKES, block: ROOMS_BLOCK, won: WON, kept: KEPT }),
];

export const ACT_THREE_CASES: readonly CaseDef[] = [...ACT_THREE_PIECES.map(caseOf), ...SCP_3125_FIGHTS];

export const actThreeCasesOf = (kind: PieceKind): CaseId[] => ACT_THREE_PIECES.filter((p) => p.kind === kind).map(pieceCaseId);

/** The Front Gate's case for each way the Doorman fights there (ways.ts). */
export const GATES = Object.fromEntries(ACT_THREE_PIECES.flatMap((p) => (p.comes === undefined ? [] : [[p.comes, pieceCaseId(p)]]))) as Readonly<Record<GateWay, CaseId>>;

/** Each case of the act with the bible's scene it plays and its kind: the fight's captions read the room's lines by it. */
export const ACT_THREE_ROOMS: readonly { readonly case: CaseId; readonly scene: string; readonly kind: PieceKind }[] = [
  ...ACT_THREE_PIECES.map((p) => ({ case: pieceCaseId(p), scene: p.scene, kind: p.kind })),
  ...SCP_3125_FIGHTS.map((c) => ({ case: c.id, scene: "a3-boss", kind: "boss" as const })),
];

// ---- the flags -------------------------------------------------------------------------------------------------------

const HARD: readonly CaseId[] = actThreeCasesOf("hard");

/** Each Hard room's flag, set when it is walked past (content/map.ts `PLAN.passed`): its thing waits at the gate (story 6.2). */
const LOOSE: Readonly<Record<CaseId, FlagId>> = Object.fromEntries(HARD.map((c) => [c, flagId(`${c}_loose`)]));

/**
 * The flags' words: the player reads `meaning` and `name`, so each names the thing his plan showed on the stop (`marks`)
 * and says where it went, which the gate's queue then shows (ask T5-walked-hard).
 */
const FLAGS: readonly FlagDef[] = [
  ...ACT_THREE_PIECES.filter((p) => p.kind === "hard").map((p) => {
    const what = foeName(p.things[0]);
    return { id: LOOSE[pieceCaseId(p)]!, name: `${what}, loose ahead`, meaning: wentPast(what) };
  }),
  // 2026-12-22, a reader of the wiki: these two stand on its open page of what a run remembers, under Act 1, since no case
  // of an act sets them (the kit's flags page), and they told the whole of what waits behind the Doorman. So their words say
  // only that the ending reads them.
  { id: WON, name: "How the run ended", meaning: "the run ended another way than most, and its ending says how." },
  { id: OUT, name: "Who is still out there", meaning: "somebody who was walked past was never shut in, and the morning after says so." },
  { id: KEPT, name: "Who was in a cell at the end", meaning: "somebody was still in a cell as the run ended, and its ending says who." },
];

// ---- the plan's rows -------------------------------------------------------------------------------------------------

const POOL: readonly PieceKind[] = ["fight", "odd", "hard"];

/** Each pool piece's own row, counted from 0 as the core counts: the bible's day less one. */
const CASE_ROWS: Readonly<Record<CaseId, number>> = Object.fromEntries(ACT_THREE_PIECES.filter((p) => POOL.includes(p.kind)).map((p) => [pieceCaseId(p), Math.ceil(sceneOf(p.scene).day) - 1]));

/** A follow-up and the case it follows, from the bible's `follows`: none in this act since 2026-12-23. */
const FOLLOWS: Readonly<Record<CaseId, CaseId>> = Object.fromEntries(
  ACT_THREE_PIECES.flatMap((p) => {
    const first = sceneOf(p.scene).follows;
    if (first === undefined) return [];
    const of = ACT_THREE_PIECES.find((x) => x.scene === first);
    if (of === undefined) throw new Error(`content/act3: ${p.scene} follows ${first}, which is no piece`);
    return [[pieceCaseId(p), pieceCaseId(of)] as const];
  }),
);

// ---- the scenes ---------------------------------------------------------------------------------------------------------

const linesOf = (key: string): readonly Line[] => (sceneOf(key).lines ?? []).map(lineOf);

/** On the way to the middle room, the two of them on the roof. */
const SCENES: readonly RowScene[] = [rowScene(3, sceneOf("a3-roof"), linesOf("a3-roof"))];

/** The act's opening (`a3-open`): the yard at night, the gate held open; after the act's card. */
const OPENING: readonly EndingSlot[] = pagesOf(sceneOf("a3-open"), linesOf("a3-open"));

/** The page before each of SCP-3125's two fights, as it begins (client/slice.tsx, seam.ts): he is stuck in its hatch; and once one hand of it is in the cage, all of it. */
export const BEFORE_LAST: Readonly<Record<CaseId, readonly EndingSlot[]>> = {
  [LAST.first]: pagesOf(sceneOf("a3-hatch"), linesOf("a3-hatch")),
  [LAST.again]: pagesOf(sceneOf("a3-all-of-it"), linesOf("a3-all-of-it")),
};

/**
 * The game's ending, as the run's flags choose its pages (core `EndingSlot`). After SCP-3125 (`WON`), it is famous: in its
 * cage where a limb of it was shut in (`KEPT`), else the cage stands open and empty; and that limb gives him a high five.
 * After "Take the W", the hatch behind them. Then every run's night and morning, what he walked past and never shut in (`OUT`),
 * Ruth's last word on his file, and "Day one!" in the middle of his block with everybody this run shut in (client/back_in.tsx).
 */
const is = (flag: FlagId, set = true): Condition => ({ cond: "flag", flag, set });
const page = (key: string, when: readonly Condition[] = [], painting?: string): EndingSlot[] => pagesOf(sceneOf(key), linesOf(key), when, painting);
const ENDING: readonly EndingSlot[] = [
  ...page("a3-end", [is(WON), is(KEPT)]),
  ...page("a3-end", [is(WON), is(KEPT, false)], "scene/a3-end-loose"),
  ...page("a3-end-kept", [is(KEPT)]),
  ...page("a3-end-w", [is(WON, false)]),
  ...page("a3-end-inside"),
  ...page("a3-end-grass"),
  ...page("a3-end-one-out", [is(OUT)], "scene/a3-end-morning"),
  ...page("a3-end-morning"),
  ...page("a3-end-page"),
  ...page("a3-day-one", [], "panel/end_card"),
];

// ---- who the act shows ----------------------------------------------------------------------------------------------

/** The people the act's rooms and scenes show or give a line, by the bible's role: Ruth, the Doorman and Gus. */
const PEOPLE: readonly PersonDef[] = (() => {
  const roles = new Set<string>(["keeper", "villain"]);
  for (const x of story.scenes) if (x.act === 3 && (x.slot === "cutscene" || x.slot === "office" || x.slot === "ending")) for (const l of x.lines ?? []) roles.add(l.by);
  return [...roles]
    .filter((r) => r !== "player" && r !== "narrator" && SPEAKING_THINGS[r] === undefined)
    .map((role) => {
      const who = story.cast.find((c) => c.id === role);
      if (who === undefined) throw new Error(`content/act3: the bible's cast has no ${role}`);
      return { id: personOf(role), name: who.name };
    });
})();

// ---- the act -----------------------------------------------------------------------------------------------------------

/** The lead board's three leads an act must name (core `ActDef`); a run on the plan reads none of them (ask T4-map-act-leads). */
function boardLead(key: string, kind: LeadKind, target: CaseId): LeadDef {
  return { id: leadId(`${PREFIX}a3_lead_${key}`), act: 3, kind, title: key, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: target }, reads: [] };
}

const COLD_OPENS = nonEmpty(actThreeCasesOf("open"), "Act 3's cold opens");
const [, ...OTHER_GATES] = actThreeCasesOf("boss");

const LEADS: readonly [LeadDef, LeadDef, LeadDef] = [
  boardLead("middle", "midpoint", nonEmpty(actThreeCasesOf("middle"), "Act 3's middle room")[0]),
  boardLead("hard", "elite", nonEmpty(HARD, "Act 3's Hard rooms")[0]),
  boardLead("street", "street", COLD_OPENS[0]),
];

/** Act 3 (story 7.3): its cold opens, the front gate, its opening, and the game's ending (the last act has no closing). */
const ACT: ActDef = {
  act: 3,
  name: sceneOf("a3-open").title,
  coldOpens: COLD_OPENS,
  boss: { variants: [], fallback: GATE },
  // A run saved before 2026-12-24 was dealt none of them and goes on with the one above (core run/deal.ts `dealtAct`).
  others: { bosses: OTHER_GATES.map((fallback) => ({ variants: [], fallback })) },
  midpoint: LEADS[0].id,
  elites: [LEADS[1].id],
  pool: [],
  street: [LEADS[2].id],
  opening: OPENING,
  ending: ENDING,
};

// ---- the act, as the pack's shared files join it ----------------------------------------------------------------------

/**
 * Each map kind's pool of Act 3's cases (content/map.ts `PLAN.kinds`): the plain Fight kind takes the rest of the act's
 * plain cases. `hard` is all three Hard rooms, each dealt from its own row (`caseRows`: the bible's day less one), so
 * SCP-079's stands before the middle room and the other two after it (LN729, LN730; content/map.ts `counts.hard.before`).
 */
const KINDS: Readonly<Record<"open" | "odd" | "hard" | "middle" | "post", readonly CaseId[]>> = {
  open: COLD_OPENS,
  odd: actThreeCasesOf("odd"),
  hard: HARD,
  middle: actThreeCasesOf("middle"),
  post: actThreeCasesOf("post"),
};

export const ACT_THREE: {
  readonly act: ActDef;
  readonly leads: readonly LeadDef[];
  readonly cases: readonly CaseDef[];
  readonly enemies: readonly EnemyDef[];
  readonly people: readonly PersonDef[];
  readonly flags: readonly FlagDef[];
  readonly passed: Readonly<Record<CaseId, FlagId>>;
  readonly scenes: readonly RowScene[];
  readonly caseRows: Readonly<Record<CaseId, number>>;
  readonly follows: Readonly<Record<CaseId, CaseId>>;
  readonly kinds: typeof KINDS;
  readonly pieces: readonly Piece[];
  /** What the ending reads: SCP-3125 beaten, a limb of it in a cell, and somebody walked past who was never shut in. */
  readonly endingFlags: { readonly won: FlagId; readonly kept: FlagId; readonly out: FlagId };
} = {
  act: ACT,
  leads: LEADS,
  cases: ACT_THREE_CASES,
  enemies: ACT_THREE_ENEMIES,
  people: PEOPLE,
  flags: FLAGS,
  passed: LOOSE,
  scenes: SCENES,
  caseRows: CASE_ROWS,
  follows: FOLLOWS,
  kinds: KINDS,
  pieces: ACT_THREE_PIECES,
  endingFlags: { won: WON, kept: KEPT, out: OUT },
};

/** The things a case brings in beyond its waves: its calls (`mech.cage.calls`), at the gate his second form, and in SCP-3125's second fight Ruth's terminal and its limbs. */
function roomCalls(c: CaseDef): readonly EnemyId[] {
  if (c.id === LAST.again) return [foeId("terminal"), foeId("spider")];
  const piece = ACT_THREE_PIECES.find((p) => pieceCaseId(p) === c.id);
  return [...(piece?.calls ?? []).map(foeId), ...(piece?.comes === undefined ? [] : gateChainKinds(piece.comes))];
}

/** For the art plan: every thing and person the act shows, with the rooms it is in (`ACT_THREE.enemies` are all new kinds). */
export const ACT_THREE_CAST: readonly { readonly id: string; readonly name: string; readonly kind: "thing" | "person"; readonly rooms: readonly string[] }[] = [
  ...ACT_THREE_ENEMIES.map((e) => ({
    id: e.id as string,
    name: e.name,
    kind: "thing" as const,
    // A thing a room's boss or elite calls in, or the gate's chain brings, is in that room too.
    rooms: ACT_THREE_CASES.filter((c) => caseSlots(c).some((s) => s.enemy === e.id) || roomCalls(c).includes(e.id)).map((c) => c.name),
  })),
  ...PEOPLE.map((p) => ({ id: p.id as string, name: p.name, kind: "person" as const, rooms: ACT_THREE_CASES.filter((c) => c.people.some((x) => x.who === p.id)).map((c) => c.name) })),
];
