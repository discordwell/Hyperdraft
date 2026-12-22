// Act 1's spine (story part 2 section 5, "The Pruitt Girl"): the three cold
// opens, the midpoint and the Ragman's three boss cases, chosen by flags.
// Ids are the story names in snake case.

import type { BossDef, CaseDef, CaseStepDef, EnemySlot, NonEmpty, Place } from "@yard/core";
import { caseId, stepKey, wayId } from "@yard/core";
import { DESK_SERGEANT, JUNE, LANDLADY, TUESDAY } from "./people.ts";
import { DOT } from "../act2/people.ts";
import { FIRE_UNANSWERED, RAGMAN_PAYING, RAGMAN_WARNED, SORKIN_TICKETS, TUESDAY_TAUGHT, WORD_OUT } from "./flags.ts";
import { LAST_WAVE_TURN, action, apply, call, cycle, defeat, fleeAll, later, says, setFlag, inOrder, step, together, symbols, wave } from "../dsl.ts";
import { GOON, JUNGLE_BUZZARD, MACK, MUGGER, NIGHTBIRD, PICKPOCKET, RAGPICKER, SEWER_RAT, YARD_BULL } from "./enemies.ts";
import { DEBTOR, NIGHT_COURT, RAGMAN, READ_THE_DEBTS } from "./boss.ts";

export { NIGHT_COURT };
export const SOMEBODYS_BEEN_IN_HER_ROOM = caseId("somebodys_been_in_her_room");
export const FULTON_STREET_AT_DAWN = caseId("fulton_street_at_dawn");
export const THE_JUNGLE_UNDER_THE_VIADUCT = caseId("the_jungle_under_the_viaduct");
export const SORKINS_VAULT = caseId("sorkins_vault");
export const THE_ROOFS = caseId("the_roofs");
export const THE_LEDGER_CAGE = caseId("the_ledger_cage");

const slot = (enemy: EnemySlot["enemy"]): EnemySlot => ({ enemy, cast: null, ownStep: null });

// ---------------------------------------------------------------------------
// Cold opens (day 1), rule 150 picks one, unseen first.

/** Dot's window onto the fire escape, at the right: the Ragman's people came in by it, and more come up it. */
const WINDOW = wayId("window");
const dotsRoom: Place = { plate: "bg/case/somebodys_been_in_her_room", mirror: false, ways: [{ id: WINDOW, at: { x: 0.9, lift: 0.45 } }] };

/**
 * Encounter v2 6.2, staged by hand (2026-12-04). The owner, 2026-12-04 (BRIEF
 * 5.4): "Like with the first scenario, where you have it where they initially
 * talk to the landlady, it might make sense to simply start the confrontation
 * afterwards so you don't have to. You go to the landlady and you're in a
 * fight and you have to sweet-talk her." So her step leaves the track and
 * becomes the opening line, and she stands in the doorway at the left edge
 * (the maintainer's ruling 2) until Augie goes for the stairs.
 *
 * One Ragpicker is at the bed. The second climbs in at the window on turn 2
 * (wave 2, its figure dark in the glass until then), so their Hooks alternate:
 * turns 1 to 3 are 5, 5, 5; two from the start hook together for 10 on turn
 * 1, over the band's top of 8. The last wave is a picker and the Ragman's
 * yard man up the fire escape, on turn 4 or 5 (rule 178). The way through by
 * fighting is all four (68 HP), each kill bringing the next at once.
 */
export const somebodysBeenInHerRoom: CaseDef = {
  id: SOMEBODYS_BEEN_IN_HER_ROOM, name: "Somebody's Been in Her Room", act: 1, tier: "normal", street: false,
  place: dotsRoom,
  opening: { who: { by: "person", person: LANDLADY }, says: "Two fellas went up an hour ago. Said they were her cousins." },
  // The owner, 2026-12-04 (BRIEF 5.4): "If someone's mentioned in the background, like the maid or the landlady, they
  // should have slight animation ... while still being clear that they're not interactable with."
  people: [{ who: LANDLADY, at: 0.04 }],
  enemies: [slot(RAGPICKER)],
  waves: [
    wave([slot(RAGPICKER)], 2, undefined, { waits: { x: 0.9, lift: 0.3 }, via: WINDOW }),
    wave([slot(RAGPICKER), { enemy: MUGGER, cast: { cast: "fixed", name: "the Ragman's man" }, ownStep: null }], LAST_WAVE_TURN.normal, undefined, { via: WINDOW }),
  ],
  scene: { name: "Dot's Room", pattern: null },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." Together: questioning the picker and prying up the board do not
  // depend on each other and happen in one room. Then the stairs, which is the leaving; the landlady goes down ahead.
  beats: [
    together(
      // 0.38: facing the picker, and clear of the four the room can hold by Augie's width (lint 20).
      step("who_sent_you", "Ask who sent them", [symbols(1, "boot", "lips")], { at: 0.38, pose: "lips" }),
      step("the_loose_floorboard", "The loose floorboard", [symbols(2, "lens", "book")], { at: 0.36, pose: "lens" }),
    ),
    // Out the door at the room's left edge and down: facing left, stepping out (boot). The plate paints no doorway yet
    // (screen-art-asks item 4), and every pose is painted facing right, so until the left-facing boot is painted he
    // stands at the room's edge in the boot pose, not shouldering the bed in the force pose (screen fix 2, defect 5).
    { steps: [step("down_the_stairs", "Down the stairs", [symbols(3, "boot", "key")], { at: 0.12, pose: "boot", faces: "left", subject: { thing: "the door", at: 0 } })], people: [] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/** The courtroom: the bench and its empty chair at the centre, a rail across the room, shuttered windows at the right. */
const courtroom: Place = { plate: "bg/case/night_court", mirror: false, ways: [] };

/**
 * Encounter v2 6.6, staged by hand (batch B2, 2026-12-04): a cold open at the
 * starter's numbers. The desk sergeant's step is the opening line, a voice with
 * no figure: the owner, 2026-12-04 (BRIEF 5.4): "it might make sense to simply
 * start the confrontation afterwards". June Lacey sits behind the rail, out of
 * the fight (rule 184). A Nightbird and a Pickpocket have come for her; the
 * Nightbird's whistle brings Leon Hatch, and she whistles again on her third
 * action (enemies.ts), so silencing the caller first is this case's question.
 * The Ragman's lawyer, whom the opening line sends for, arrives with his men as
 * the last wave on turn 4 or 5: a Mugger shown as the lawyer's man and a
 * Pickpocket (a Goon beside a Pickpocket reaches 13 after a Grab, over lint 8's
 * 12 for a wave alone). The way through by fighting is everyone, the lawyer's
 * men included.
 */
export const nightCourt: CaseDef = {
  id: NIGHT_COURT, name: "Night Court", act: 1, tier: "normal", street: false,
  place: courtroom,
  // The maintainer's ruling (2026-12-09, Her Mark stage 4, wave a): June Lacey is held, so she is in the dock, not on the bench.
  opening: { who: { by: "person", person: DESK_SERGEANT }, says: "Better be quick, Sloane. This girl says she saw Dot Pruitt run, and the Ragman's lawyer is on his way." },
  // The desk sergeant stands at the left, so his line comes from someone in the picture (VOICE.md rule 1; the words
  // build's screen look, 2026-12-09: it came from a bubble in the corner).
  people: [{ who: DESK_SERGEANT, at: 0.05 }, { who: JUNE, at: 0.34 }],
  enemies: [slot(NIGHTBIRD), slot(PICKPOCKET)],
  waves: [wave([{ enemy: MUGGER, cast: { cast: "fixed", name: "the lawyer's man" }, ownStep: null }, slot(PICKPOCKET)], LAST_WAVE_TURN.normal)],
  mech: says("The desk sergeant is watching. You can't lay a hand on the Nightbird until June has told her story.", "Hands off the Nightbird until June's story", { rule: { id: "under_his_eye", who: NIGHTBIRD, until: stepKey("junes_story") } }),
  scene: { name: "Night Court", pattern: null },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." In order: June tells what she saw before she goes anywhere with
  // him, and the leaving comes last.
  beats: [
    // In the room: Augie leans on the rail and gets June talking while the Nightbird's people go for him.
    // tune-attrition (2026-12-05): 4 (was 3): the cold open cost the starting deck 0.9 HP a fight.
    together(step("junes_story", "June's story", [symbols(4, "lens", "lips")], { at: 0.26, pose: "lips", subject: { person: JUNE } })),
    // In the room: June has slipped out by the side door, and Augie squares up to the Nightbird's people between him and
    // it before the lawyer comes. Screen look 3, defect 7 (2026-12-05): the force pose at the left edge shouldered empty
    // air toward the Pickpocket, since the courtroom's rail is painted with no gate in it.
    { steps: [step("out_before_the_lawyer", "Out before the lawyer", [symbols(3, "boot", "book")], { at: 0.24, pose: "boot" })], people: [] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/**
 * Encounter v2 6.6, staged by hand (batch B2, 2026-12-04): a cold open at the
 * starter's numbers on the shuttered street at sunrise, no one drawn but the
 * fight. Spotting the crew happened before the scuffle, so it is Augie's
 * opening line. Dot's old crew is a Pickpocket, a Mugger who comes back down
 * the street on turn 2, and another Mugger and Pickpocket as the last wave on
 * turn 4 or 5, larger than the first. The way through by fighting is all four.
 */
export const fultonStreetAtDawn: CaseDef = {
  id: FULTON_STREET_AT_DAWN, name: "Fulton Street at Dawn", act: 1, tier: "normal", street: false,
  place: { plate: "bg/case/fulton_street_at_dawn", mirror: false, ways: [] },
  // BUILD-WORDS W2 (2026-12-09): Dot's old crew says it from the stoop, never Augie.
  opening: { who: { by: "enemy", enemy: PICKPOCKET }, says: "Dot ain't here, mister, and we don't know nothing." },
  people: [],
  // tune-attrition (2026-12-05): a cold open met by the starting deck. The Mugger now swings from his first turn and grows
  // (enemies.ts), so he comes back down the street on turn 2, shown a turn ahead, and the rest of the crew are another
  // Mugger and a Pickpocket, who both hit as they come.
  enemies: [slot(PICKPOCKET)],
  waves: [wave([slot(MUGGER)], 2), wave([slot(MUGGER), slot(PICKPOCKET)], LAST_WAVE_TURN.normal)],
  scene: { name: "Fulton Street", pattern: null },
  // In order: you cannot corner the one who has it until you know which one it is, nor ask what Dot took until he is
  // cornered (encounter v2 6.6).
  beats: inOrder(
    // In the room: Augie watches the two of them to see whose coat sags (screen A4, 2026-12-05: `look`, art top-up 3).
    step("which_one_has_it", "Which one has her scarf", [symbols(2, "lens", "lips")], { at: 0.22, pose: "look" }),
    // In the room: Augie pins that one against the shutters, his mate swinging at him.
    // tune-attrition (2026-12-05): 2 (was 3): with the Mugger growing, four turns cost the starting deck 4.5 HP a fight.
    step("corner_him", "Corner him", [symbols(2, "boot", "key")], { at: 0.36, pose: "boot" }),
    // In the room: with him pinned, Augie makes him say what Dot took and who has it now.
    step("what_dot_took", "What Dot took", [symbols(2, "lips", "book")], { at: 0.3, pose: "lips" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The midpoint (day 4).

/** The jungle under the Kessler Viaduct: bedrolls at the left, the pier at the centre, lean-tos at the right, and the far arch the yard bulls come through. */
const ARCH = wayId("arch");
const jungle: Place = { plate: "bg/case/the_jungle_under_the_viaduct", mirror: false, ways: [{ id: ARCH, at: { x: 0.8, lift: 0.35 } }] };

/**
 * Encounter v2 6.6, staged by hand (batch B2, 2026-12-04): the act's midpoint and
 * its set piece (act1-rulings item 8: "a threat the case cannot be closed before,
 * inside the incoming bands"). Old Tuesday stands at his oil-drum fire, out of
 * the fight, and his line opens it. A Jungle Buzzard and a road kid (a
 * Pickpocket) square up to the stranger who smells of the precinct; the kid's
 * Jostle is the first wave's act on enemy turn 1 (lint 16: the Buzzard opens
 * with Swig, the bottle he passes you). Not a bull sends them both off, which
 * clears the room, and the yard bulls come through at dark at once (rule 180);
 * killing the two brings the bulls too, and a slow hand meets them on turn 4 or
 * 5. Every line meets the bulls. The two bulls come one at a time, the first
 * when the room clears and the second, the last wave, on turn 4 or 5: two bulls
 * together club for 22, over lint 8's 18 for a wave alone. fire_unanswered
 * "adds a Goon to the Act 1 midpoint": a wave of its own between the bulls,
 * since beside a bull or in the first wave he puts a turn over the band. The way
 * through by fighting is the Buzzard, the kid and both bulls (and the Goon).
 */
export const theJungleUnderTheViaduct: CaseDef = {
  id: THE_JUNGLE_UNDER_THE_VIADUCT, name: "The Jungle Under the Viaduct", act: 1, tier: "normal", street: false,
  place: jungle,
  opening: { who: { by: "person", person: TUESDAY }, says: "They can tell a cop by his shoes, Sloane." },
  // The owner, 2026-12-04 (BRIEF 5.4): "If someone's mentioned in the background ... they should have slight
  // animation ... while still being clear that they're not interactable with."
  people: [{ who: TUESDAY, at: 0.06 }],
  // Rule 185 (tune-attrition, 2026-12-05): from day 5 another road kid squares up too (Not a bull sends him off with the
  // rest) and the second bull comes through with the last wave; from day 9 a razor man the Ragman pays comes on turn 2,
  // shown a turn ahead, and Not a bull does not send him off. The last wave is a bull and his stoolie (ruling 25: more
  // than the first); two bulls together club for 22, over lint 8's ceiling of 18 for a wave alone before day 5.
  enemies: [slot(JUNGLE_BUZZARD), { enemy: PICKPOCKET, cast: { cast: "fixed", name: "the road kid" }, ownStep: null }, later(WORD_OUT, PICKPOCKET)],
  waves: [
    wave([later(RAGMAN_PAYING, MACK)], 2),
    wave([slot(YARD_BULL)], null, undefined, { via: ARCH }),
    wave([{ ...slot(GOON), ifFlag: FIRE_UNANSWERED }], null),
    wave([slot(YARD_BULL), slot(PICKPOCKET), later(WORD_OUT, YARD_BULL)], LAST_WAVE_TURN.normal, undefined, { via: ARCH }),
  ],
  scene: { name: "The Jungle", pattern: null },
  beats: [
    // In the room: the jungle squares up to a man who smells of the precinct, and Augie talks his way in.
    together(step("not_a_bull", "Not a bull", [symbols(2, "lips")], { at: 0.3, pose: "lips", onFill: [fleeAll(JUNGLE_BUZZARD), fleeAll(PICKPOCKET)] })),
    // In the room: the jungle has scattered, a yard bull's lantern comes through the arch, and Tuesday points out Dot's
    // roll. Together: searching the roll and getting past the bulls are two jobs in one place, done in either order.
    {
      steps: [
        step("dots_bedroll", "Dot's bedroll", [symbols(2, "lens", "book")], { at: 0.18, pose: "lens" }),
        // tune-attrition (2026-12-05): 5 (was 3): the expert closed the midpoint in two turns in 30% of its fights, and
        // the set piece cost it 4.2 HP with a P90 of 9 at 4: at 5 the bulls are met (5.2, P90 10).
        step("out_past_the_bulls", "Out past the bulls", [symbols(5, "lips", "key")], { at: 0.36, pose: "lips" }),
      ],
      line: { who: { by: "person", person: TUESDAY }, says: "Hers is the third bedroll from the fire." },
    },
  ],
  // 2026-12-06, BRIEF 5.14 (the owner: "the fact that they have no impact AND that you say they have no impact is truly,
  // worst of all possible worlds ... I'd like it if you had a small benefit from all of them"): every optional step pays
  // something small now, its story flag kept beside it.
  optional: { key: stepKey("learn_the_marks"), name: "Learn the chalk marks", goal: symbols(1, "book"), reward: [{ op: "reward", grant: { grant: "card", tier: "normal" } }, setFlag(TUESDAY_TAUGHT)] },
  rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The boss (day 12): the Ragman's Loft, three cases chosen by flags.

/** The Ragman hides behind a Debtor wearing a face this run met; his Open the Ledger brings the second. */
const debtor: EnemySlot = { enemy: DEBTOR, cast: null, ownStep: null };
const ragmanEnemies: readonly EnemySlot[] = [debtor, slot(RAGMAN)];
/**
 * The loft's ledger charges interest. teeth (2026-12-06, BRIEF 5.10: "games are meant to feel like you're breaking the
 * game a little bit", and the owner's "you need to both allow for bolder play and plan for bolder play"): a deck that
 * outlasts him for ever is the conservative play winning, so the longer he stands the more he hits. The room counts down
 * five turns from the case's first ("Interest due in 5" to "1", shown by name, rule 49), then gives him 2 Grit every
 * enemy turn (extra loose's, the one tuning since 2026-12-08: loose gave 1; his decks kill him in 4.6 to 8 turns, so his
 * growth, once it starts, comes faster). It is the room's, so Bluff and Everybody Freeze buy a turn of his swing and none of his
 * growth; a deck that kills him by his sixth turn pays none of it. Measured in notes/teeth.notes.md.
 */
const interestDue = [5, 4, 3, 2, 1].map((n) => action(`interest_due_${n}`, `Interest due in ${n}`, []));
const interest = action("interest", "Interest", [apply("grit", 2, { sel: "named", enemy: RAGMAN })]);
const loft = { name: "The Ragman's Loft", pattern: cycle(interestDue, [interest]) };
const ragpicker = slot(RAGPICKER);
/** His pickers: every boss case's last wave, when his room is cleared and again each time after (rules 180, 182). */
const hisPickers = wave([ragpicker, ragpicker], LAST_WAVE_TURN.boss);

/** "On fill of Read the debts, every Debtor walks out and he calls no more" (the swap is the Ragman's own, boss.ts). */
const readTheDebts = (at: number, count = 3): CaseStepDef => step(READ_THE_DEBTS, "Read out their debts", [symbols(count, "lips", "book")], { at, pose: "lips", onFill: [fleeAll(DEBTOR)] });
const defeatTheRagman = (at: number): CaseStepDef => step("defeat_the_ragman", "Defeat the Ragman", [defeat(RAGMAN)], { at, pose: "boot" });

/**
 * The Ragman's line as every form of the boss opens (STORY.md 5.1 [Arrival], the words table; owner-lines.md, day 12:
 * "from the ladder as the fight opens, Dot behind the vault's bars at the back"): "this one" is Dot, staged behind his
 * bars, wire or loft in each form, and the stove is intro panel 4's.
 */
const ragmanArrives = { who: { by: "enemy", enemy: RAGMAN }, says: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." } as const;

/**
 * STORY v3 5.1 item 2 (act1.read.md screen 87, act1.pictures.md; story v2 C1, Her Mark 4d): once the gate step fills
 * (the vault door, the pigeon lofts, the wire cage) Dot is out, and she stands behind Augie on her own figure
 * (`person.dot`) for the rest of the fight, left of every spot he works in those beats (0.08 to 0.36); in the Roofs'
 * last beat, where he works at both ends, a step upstage instead.
 */
const dotBehindAugie = { who: DOT, at: 0.04 } as const;

/** The vault under the loft: coats on the lines, the round vault door at the centre with its wheel, bales at the right. */
const vaultRoom: Place = { plate: "bg/case/sorkins_vault", mirror: false, ways: [] };

/**
 * The boss with sorkin_tickets. Encounter v2 6.6, staged by hand (batch B3,
 * 2026-12-04). Sorkin's tickets told Augie where the Ragman keeps his vault, so
 * he comes in before the Ragman knows: a heist. Three Debtors mind the vault,
 * and a rat is out of the rag bales; the Ragman is in the loft above, out of
 * sight, and comes down when the tickets are read (the call, rule 176), the
 * moment his guards are down (rule 180), or on turn 4 or 5 when the noise
 * reaches him (rule 178). Read the tickets first and he comes down
 * to his shields standing, three of them, so his Foreclose counts three; put the
 * guards down first and he comes down to none, and his Open the Ledger brings
 * one. Then the debts and the Ragman together, and out by the loft stairs against
 * his pickers. Encounter v2 mirrored the plate so the door would be on Augie's
 * side; the door is painted at the centre, its wheel left of the fight line
 * either way, and unmirrored its swinging edge faces him. Measured against lints
 * 1 and 8 (game2-b3 notes): encounter v2's two Debtors with no Ragman show 6 a
 * turn, under the boss band's 10; three Debtors and the rat show 11 a turn; with
 * a picker in place of the rat (14, 9, 14), or the loft stairs at encounter v2's
 * 4, a deck of only book closed it on fewer than half its seeds.
 */
export const sorkinsVault: CaseDef = {
  id: SORKINS_VAULT, name: "The Ragman's Vault", act: 1, tier: "boss", street: false,
  place: vaultRoom,
  // He speaks from the dark at the back, where he waits until the noise brings him down (his wave's `waits`), and Dot
  // stands behind her bars in the left corner, clear of where Augie works the vault (person.dot_vault; at 0.36 Augie
  // stood over her face, the fix's graphics loop).
  opening: ragmanArrives,
  people: [{ who: DOT, at: { x: 0.06, lift: 0.08 }, figure: "person.dot_vault" }],
  enemies: [debtor, debtor, debtor, slot(SEWER_RAT)],
  // He comes down on turn 4 or 5 if nothing has brought him sooner: the noise of the heist reaches the loft. With no
  // turn of his own a player could keep one guard standing and never read the last ticket (the expert did, for a
  // hundred turns, game2-b3 notes).
  waves: [wave([slot(RAGMAN)], [4, 5], undefined, { waits: { x: 0.9, lift: 0.24 } }), hisPickers],
  // The room the player is in, as the Roofs name theirs (the words build's cold look, 2026-12-09: the vault's forecast
  // named "The Ragman's Loft").
  scene: { ...loft, name: "The Ragman's Vault" },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." In order: the door before the tickets behind it, and the tickets
  // bring him down; then the debts and the man together; then out.
  beats: [
    // In the room: his guards shove Augie off the vault door while he works its wheel.
    // 0.3, not 0.36: in the key pose his hand reached the first of three Debtors standing from 0.48 (screen M3).
    together(step("the_vault_door", "The vault door", [symbols(2, "key")], { at: 0.3, pose: "key" })),
    // In the room: the vault open, Augie leafs through the Ragman's pawn tickets, every debt in the Flats, and the noise
    // brings the Ragman down the loft ladder.
    // tune-fights (2026-12-06): 3 (was 4), and the debts 4 (was 3): the Ragman comes down a turn sooner and the debts
    // are read while he swings, so the heist is 10 turns, not 11, with the case moving in more of them.
    // The door open, Dot is out of the vault and stands behind him (dotBehindAugie).
    { steps: [step("the_tickets", "The tickets", [symbols(3, "lens", "book")], { at: 0.3, pose: "book", onFill: [call] })], people: [dotBehindAugie] },
    // In the room: the Ragman among his Debtors. The owner, 2026-12-02 (BRIEF 1.4): "defeat the elite and also resolve
    // the symbols." Together: the debts are read to the faces in front of him while he swings, or he is put down first.
    { steps: [readTheDebts(0.3, 4), defeatTheRagman(0.36)], line: { who: { by: "enemy", enemy: RAGMAN }, says: "Reading my tickets, Mr. Sloane? Every one's a debt." } },
    // In the room: up the loft stairs and out, his pickers in the way, by fist or by talk.
    together(step("the_loft_stairs", "The loft stairs", [symbols(3, "boot", "lips")], { at: 0.14, pose: "boot" })),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/** The roofs in the rain: the lamp at the left, the pigeon loft on its legs at the centre, chimneys at the right. */
const roofs: Place = { plate: "bg/case/the_roofs", mirror: false, ways: [] };

/**
 * The boss with ragman_warned. Encounter v2 6.6, staged by hand (batch B3,
 * 2026-12-04). The runner warned him, so he meets Augie on the roofs in the
 * rain with a Debtor in front of him; the climb up the fire escape happened
 * before the confrontation, so his line opens it. The chase across the pigeon
 * lofts comes first, with him in the fight, his Debtors standing and his Foreclose
 * counting them; across the lofts the camera turns round (the reverse shot), and
 * the debts and the Ragman are done together; then the ledger's last page, which
 * he carries, read together with the way down the fire escape, against his
 * pickers. The lofts ask encounter v2 6.6's 4 of boot or key; its last page of 5
 * is a page of 3 and the fire escape down of 2, so the case keeps section 3.3's
 * five steps and 12 symbols with the climb up as the opening.
 */
export const theRoofs: CaseDef = {
  id: THE_ROOFS, name: "The Roofs", act: 1, tier: "boss", street: false,
  place: roofs,
  // Dot in the last pigeon loft on its legs at the centre (person.dot_loft).
  opening: ragmanArrives,
  people: [{ who: DOT, at: { x: 0.49, lift: 0.4 }, figure: "person.dot_loft" }],
  // tune-fights (2026-12-06): warned, he has both his Debtors on the roof with him and swings from his first turn
  // (boss.ts) (the maintainer's ruling 29: the warned Ragman must not be the easiest of his three forms; measured on the
  // expert's 300 boss boards, 11.5 HP over 7 turns, the cheapest of the three, to 19.3 over 8, the dearest).
  enemies: [debtor, debtor, slot(RAGMAN)],
  waves: [hisPickers],
  scene: { ...loft, name: "The Roofs" },
  // In order: he is caught across the lofts before anything is read to him, and his ledger is read once he is down or
  // talked bare.
  beats: [
    // In the room: over the pigeon loft after him in the rain, his Debtor in the way.
    // tune-fights (2026-12-06): 3 (was 4), the debts 5 (was 3) and the last page 2 (was 3), so the case keeps section
    // 3.3's 12 symbols and the debts are read while he swings.
    together(step("across_the_pigeon_lofts", "Across the pigeon lofts", [symbols(3, "boot", "key")], { at: 0.3, pose: "force", subject: { thing: "the pigeon loft", at: { x: 0.45, lift: 0.35 } } })),
    // In the room: across the lofts, cornered by the chimneys. The owner, 2026-12-02 (BRIEF 1.4): "defeat the elite and
    // also resolve the symbols." Together: talk his Debtors away first, or put him down first.
    // Over the lofts, Dot is out of the last one and stands behind him (dotBehindAugie).
    { steps: [readTheDebts(0.3, 5), defeatTheRagman(0.36)], place: { ...roofs, mirror: true }, people: [dotBehindAugie] },
    // In the room: the ledger off his wrist, read in the rain, and down the fire escape with it while his pickers come
    // over the roofs. Together: two jobs in one place, done in either order.
    // Screen's look at the frames (Her Mark 4d): here Augie lunges left for the escape (to about 0.16) and reads the book
    // facing right (to about 0.25), so no mark left of both is clear: at 0.04 his figure covered hers. Dot stands a step
    // upstage, right of both his spots and short of the pickers (about 0.55).
    {
      steps: [
        step("the_ledgers_last_page", "The book on his wrist", [symbols(2, "lens", "book")], { at: 0.2, pose: "book" }),
        // The fire escape goes down off the roof's left edge.
        step("down_the_fire_escape", "Down the fire escape", [symbols(2, "boot", "key")], { at: 0.08, pose: "force", faces: "left", subject: { thing: "the fire escape", at: 0 } }),
      ],
      people: [{ who: DOT, at: { x: 0.3, lift: 0.15 } }],
    },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/**
 * The Act 1 boss's default case, staged by hand under encounter v2 6.5 (2026-12-04): four beats in the Ragman's loft.
 * Read the debts comes first because it is the scene's heart: Augie talks the people this run met out of fighting for
 * the Ragman, and the main fight is against his second pattern (the maintainer's ruling 1). The cage is a gate,
 * because the page is inside it, so it is reached by the reverse shot: the camera turns round and the cage is on
 * Augie's side. The Ragman's defeat and Dot's page go together: the page can be found through the wire while he still
 * swings (rule 35 counts a kill made in an earlier beat). The rag chute is the escape, under his pickers: his last
 * wave, which comes the moment his room is cleared and again each time after (rules 180, 182).
 */
const loftReversed: Place = { plate: "bg/case/the_ledger_cage", mirror: true, ways: [] };

export const theLedgerCage: CaseDef = {
  id: THE_LEDGER_CAGE, name: "The Ragman's Loft", act: 1, tier: "boss", street: false,
  place: { plate: "bg/case/the_ledger_cage", mirror: false, ways: [] },
  // Dot behind the wire of his cage at the right (person.dot_cage).
  opening: ragmanArrives,
  people: [{ who: DOT, at: { x: 0.92, lift: 0.1 }, figure: "person.dot_cage" }],
  enemies: ragmanEnemies,
  waves: [hisPickers],
  scene: loft,
  beats: [
    together(readTheDebts(0.22)),
    // tune-fights (2026-12-06): the cage 2, Dot's page 5 and the chute 2 (were 3, 3 and 3), so the page is found while
    // he swings and the case keeps section 3.3's 12 symbols.
    // The camera turned round, the cage on Augie's side: Augie works its wire where Dot stood, so she is not drawn behind
    // him (at 0.12 he covered her face, the fix's graphics loop); the first frame showed her in it.
    { steps: [step("the_wire_cage", "The wire cage", [symbols(2, "boot", "key")], { at: 0.24, pose: "key" })], place: loftReversed, people: [] },
    // The owner, 2026-12-02 (BRIEF 1.4): "Elite encounters: defeat the elite and also resolve the symbols."
    // The wire open, Dot is out of the cage and stands behind him (dotBehindAugie).
    {
      steps: [
        // tune-fights (2026-12-06): 5 (was 3), found through the wire while he swings: at 3 it filled on turn 4.5 and the
        // kill went on alone to turn 7.4, a third of the expert's turns putting nothing on the case (23% at 5).
        // At 0.18, was 0.12: there his coat covered half of Dot behind him at both sizes (the 4d look).
        step("dots_page", "The book on his wrist", [symbols(5, "lens", "book")], { at: 0.18, pose: "book" }),
        defeatTheRagman(0.3),
      ],
      people: [dotBehindAugie],
    },
    // A kick at the hatch in the cage floor: a boot step on an object (the maintainer's ruling 4).
    together(step("out_the_rag_chute", "Out the rag chute", [symbols(2, "boot", "key")], { at: 0.16, pose: "force", subject: { thing: "the hatch in the cage floor", at: 0.22 } })),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/**
 * "Three cases, chosen by flags in this order" (rule 107): the Roofs, Sorkin's
 * Vault, then the Ledger Cage. The Roofs comes first because closing Sorkin's
 * case always reads the tickets, so a run where the runner warned the Ragman
 * holds both flags. With cufflink the Ragman opens with Hesitate (boss.ts).
 */
export const act1BossDef: BossDef = {
  variants: [
    { when: [{ cond: "flag", flag: RAGMAN_WARNED, set: true }], case: THE_ROOFS },
    { when: [{ cond: "flag", flag: SORKIN_TICKETS, set: true }], case: SORKINS_VAULT },
  ],
  fallback: THE_LEDGER_CAGE,
};

export const act1ColdOpens: NonEmpty<CaseDef["id"]> = [SOMEBODYS_BEEN_IN_HER_ROOM, NIGHT_COURT, FULTON_STREET_AT_DAWN];

export const act1SpineCases: readonly CaseDef[] = [
  somebodysBeenInHerRoom, nightCourt, fultonStreetAtDawn,
  theJungleUnderTheViaduct,
  sorkinsVault, theRoofs, theLedgerCage,
];
