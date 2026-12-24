// The Ashworth House (story v2 C10, Her Mark 4c): the last boss case, built from the kit (rules 189 to 193). The book
// and two or three of the other four pieces make ten cases, one for each kit the deal and the top-up can leave, and the
// boss's form is the one whose `when` names every non-book kind as held or not (rule 107). Each piece is a step of the
// first beat; then the glass opens, Ashworth steps out of it, and his Reflection follows unless the chant holds it back.

import type { ActDef, BeatDef, BossDef, CaseDef, CaseId, CaseStepDef, Condition, EnemySlot, PieceKind, Place, Sym } from "@yard/core";
import { caseId, stepKey, wayId } from "@yard/core";
import { MARK_COPIED, TUESDAY_TAUGHT } from "../act1/flags.ts";
import type { CaseRules } from "@yard/mechanics";
import { LAST_WAVE_TURN, action, cycle, damage, defeat, fleeAll, later, onHard, player, saysOnHard, step, summon, symbols, together, wave } from "../dsl.ts";
import { ASHWORTH, ASHWORTHS_REFLECTION, GUEST_FROM_BELOW, LUND_MASKED, SAL_MASKED, USHER } from "./enemies.ts";
import { LUND_WENT, SAL_TAKEN } from "./flags.ts";

/** A piece of the kit other than the book, in rule 1's order: the four kinds a house case is told apart by. */
export type HouseKind = Exclude<PieceKind, "book">;
export const HOUSE_KINDS: readonly HouseKind[] = ["bell", "candle", "chant", "chalk"];

/** Rules 189 to 192: every kit at the boss holds the book and two or three of the four (the cap of three, the top-up to two). */
export const HOUSE_KITS: readonly (readonly HouseKind[])[] = [
  ["bell", "candle"],
  ["bell", "chant"],
  ["bell", "chalk"],
  ["candle", "chant"],
  ["candle", "chalk"],
  ["chant", "chalk"],
  ["bell", "candle", "chant"],
  ["bell", "candle", "chalk"],
  ["bell", "chant", "chalk"],
  ["candle", "chant", "chalk"],
];

/** The house case for a kit's kinds, its id the held kinds in rule 1's order: `the_ashworth_house_bell_chalk`. */
export const houseId = (kinds: readonly HouseKind[]): CaseId => caseId(`the_ashworth_house_${HOUSE_KINDS.filter((k) => kinds.includes(k)).join("_")}`);

const slot = (enemy: EnemySlot["enemy"]): EnemySlot => ({ enemy, cast: null, ownStep: null });

const STAIR = wayId("stair");
const CHAMBER_MIRROR = wayId("mirror");
const THE_GLASS = { x: 0.84, lift: 0.3, comes: { how: "walks", by: { x: 0.84, lift: 0.05 } } } as const;
const chamber: Place = {
  plate: "bg/case/under_crown_hill", mirror: false,
  ways: [{ id: STAIR, at: { x: 0.2, lift: 0.4 } }, { id: CHAMBER_MIRROR, at: THE_GLASS, overlay: "fx.mirror_door" }],
};
/** The reverse shot (the split's ruling 21): the glass on Augie's side, the house of windows behind it. */
const behindTheGlass: Place = { ...chamber, mirror: true };
/** Where the glass stands in the reverse shot, on Augie's left. */
const THE_GLASS_REVERSED = 0.14;

/** Each piece's step of the first beat (rule 193): its key, its name (the table's), and the symbol it is worked with. */
const PIECE_STEP: Readonly<Record<PieceKind, { readonly key: string; readonly name: string; readonly sym: Sym }>> = {
  book: { key: "read_the_names", name: "Read the names", sym: "book" },
  bell: { key: "ring_the_bell", name: "Ring the bell", sym: "boot" },
  candle: { key: "light_the_candle", name: "Light the candle", sym: "lens" },
  chant: { key: "say_the_words", name: "Say the words", sym: "lips" },
  chalk: { key: "chalk_a_door", name: "Chalk a door", sym: "key" },
};

/**
 * The first beat (story v2 C10): one step per piece, all open together, eight symbols in all. With three pieces they
 * ask 3, 3 and 2, the book's the 2; with four, 2 each. Augie works them along the dais from the book to the glass, the
 * book first and the others in rule 1's order, so a chalked door stands nearest the glass. The dais runs 0.38 to 0.67
 * of the plate and each piece is set a little toward the glass from Augie's spot (the client's PIECE_ASIDE), so the
 * pieces stand along the dais's front; his last spot stays at 0.46, where his reach with the key keeps clear of the
 * first Usher (at 0.52 they painted over each other in the graphics loop).
 */
function theRite(kinds: readonly HouseKind[]): BeatDef {
  const pieces: readonly PieceKind[] = ["book", ...HOUSE_KINDS.filter((k) => kinds.includes(k))];
  const marks = pieces.length === 3 ? [0.36, 0.41, 0.46] : [0.31, 0.36, 0.41, 0.46];
  const [first, ...rest] = pieces.map((kind, i): CaseStepDef => {
    const p = PIECE_STEP[kind];
    const asks = pieces.length === 4 ? 2 : kind === "book" ? 2 : 3;
    return step(p.key, p.name, [symbols(asks, p.sym)], { at: marks[i]!, piece: kind, subject: { thing: `the ${kind}`, at: marks[i]! + 0.035 } });
  });
  return together(first!, ...rest);
}

/** What the house hits for, times the turn it is: the pressure that never stops, whoever is standing and whatever is left to do. */
const A_TURN = 4;
const A_TURN_ON_HARD = 7;
const theHouse = (each: number) => damage({ base: 0, per: each, of: { count: "turn" } }, { target: player });
const rule = (each: number): CaseRules => ({ says: { line: `The house hits you every turn, ${each} harder each time.`, short: `The house: ${each} harder each turn`, sign: { pic: "house", n: `+${each}` } } });
const letsOut = summon(GUEST_FROM_BELOW, 1, 1);
/**
 * The glass (the Scene). It reaches for Augie every turn, harder each time, and every other turn it lets a Guest out as
 * well, until Ashworth comes through it. Behind it the house goes on hitting, so a man who has beaten everybody still
 * wants out.
 */
const somethingReachesOut = onHard([theHouse(A_TURN_ON_HARD)], action("something_reaches_out", "Something Reaches Out", [theHouse(A_TURN)], "reach"));
const aGuestStepsOut = onHard([theHouse(A_TURN_ON_HARD), letsOut], action("a_guest_steps_out", "A Guest Steps Out", [theHouse(A_TURN), letsOut], "reach"));
const theHouseWantsYou = onHard([theHouse(A_TURN_ON_HARD)], action("the_house_wants_you", "The House Wants You", [theHouse(A_TURN)], "reach"));
const glassPattern = cycle([], [somethingReachesOut, aGuestStepsOut]);
const theMirror = { name: "The Mirror", pattern: { ...glassPattern, actions: [...glassPattern.actions, theHouseWantsYou] }, at: THE_GLASS } as const;

/** The Guests from Below out of the glass: the last wave, when the room is cleared and again each time (rules 180, 182). */
const theGuests = wave([slot(GUEST_FROM_BELOW), slot(GUEST_FROM_BELOW)], LAST_WAVE_TURN.boss, undefined, { via: CHAMBER_MIRROR });

/** Rule 61: Ashworth's meter; full, his Reflection steps out of the glass (one, as every arrival has a cap). */
const hisReflection = { name: "His reflection steps out", meter: 3, advancedBy: [ASHWORTH], result: [summon(ASHWORTHS_REFLECTION, 1, 1)] } as const;

/** The Ashworth House for a kit's non-book kinds (two or three of HOUSE_KINDS). */
export function houseFor(kinds: readonly HouseKind[]): CaseDef {
  return {
    id: houseId(kinds), name: "The Ashworth House", act: 3, tier: "boss", street: false,
    mech: saysOnHard(rule(A_TURN), rule(A_TURN_ON_HARD)),
    goesOn: "His fall doesn't end it: you're behind the glass, and you still have to get back.",
    place: chamber,
    opening: null,
    people: [],
    enemies: [slot(USHER), slot(USHER), later(LUND_WENT, LUND_MASKED), later(SAL_TAKEN, SAL_MASKED)],
    waves: [theGuests],
    scene: theMirror,
    beats: [
      theRite(kinds),
      {
        steps: [
          step("defeat_alderman_ashworth", "Defeat Alderman Ashworth", [defeat(ASHWORTH)], { at: 0.38, pose: "boot" }),
          step("open_the_windows", "Open the windows", [symbols(5, "lips", "book")], { at: 0.24, pose: "book", faces: "left", subject: { thing: "the windows behind the glass", at: THE_GLASS_REVERSED } }),
        ],
        place: behindTheGlass,
        panel: "panel.mirror_open",
        // Rule 183 (the split's ruling 22): as the glass opens, Ashworth comes through it and his Ushers go; then he says
        // the beat's line, in the room to say it.
        onOpen: [
          summon(ASHWORTH, 1, 1),
          fleeAll(USHER),
          { op: "swapAction", actor: { actor: "scene" }, from: somethingReachesOut.id, to: theHouseWantsYou.id },
          { op: "swapAction", actor: { actor: "scene" }, from: aGuestStepsOut.id, to: theHouseWantsYou.id },
        ],
        line: { who: { by: "enemy", enemy: ASHWORTH }, says: "Come in, Mr. Sloane. One of those windows is yours." },
      },
      together(step("back_through_the_glass", "Back through the glass", [symbols(4, "boot", "key")], {
        at: 0.22, pose: "force", faces: "left", subject: { thing: "the mirror", at: THE_GLASS_REVERSED },
        // Rule 193: a door chalked with the kit's chalk is half the way back out.
        startFrom: [{ piece: "chalk", amount: 2 }],
      })),
    ],
    optional: null,
    rival: hisReflection,
    onClose: [], followUps: [],
  };
}

export const houseCases: readonly CaseDef[] = HOUSE_KITS.map(houseFor);

/** Rule 107 with rule 193: the house for the kit, each form naming every non-book kind as held or not. */
const heldExactly = (kinds: readonly HouseKind[]): Condition[] => HOUSE_KINDS.map((k) => ({ cond: "piece", kind: k, held: kinds.includes(k) }));

/**
 * The boss (rules 107, 192, 193): one form for each kit. The top-up (rule 192) leaves no kit outside the ten, so the
 * fallback, the first, is never met. A thin kit is topped up with the house's own pieces, each named for where Augie
 * found it on the way down (the table's names; pictures `piece/<kind>`).
 */
export const act3BossDef: BossDef = {
  variants: HOUSE_KITS.map((kinds) => ({ when: heldExactly(kinds), case: houseId(kinds) })),
  fallback: houseId(HOUSE_KITS[0]!),
  topUp: { bell: "The gate bell", candle: "A hall candle", chant: "The servants' hymn", chalk: "Tuesday's mark on the gate" },
};

/**
 * Rule 190: the chalk Act 1 puts in Act 3's kit as it starts, the first that holds: the mark Tuesday taught Augie, else the
 * one he copied into his notebook at the water tower.
 */
export const act3Carried: NonNullable<ActDef["carried"]> = [
  { when: [{ cond: "flag", flag: TUESDAY_TAUGHT, set: true }], find: { kind: "chalk", name: "Tuesday's mark" } },
  { when: [{ cond: "flag", flag: MARK_COPIED, set: true }], find: { kind: "chalk", name: "A mark in the notebook" } },
];
