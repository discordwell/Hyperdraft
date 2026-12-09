// The probe pack's fights: the simulation's twenty (docs/yard/delve/mechanic/synthesis/sim.ts `FIGHTS`), seven on the
// Fell, seven in the Salt and six in the Noon Hall, numbered as there (`--trace 7` is the Great Tor here too). Each says
// its place on `mech.course` and the kind the place's noise sends on `mech.noise` (the Fell a wolf, the Salt an eel,
// the Hall the household). Every seam is the place's plain one (the course's tuning); no fight asks for a longer one
// until the run layer's cells exist.
//
// A fight is won by clearing the room: the course has no second way (secondWay false), so each case has no step
// (`beats: []`) and the room's clearing passes it at every tier (rule 181). Its fight shows no track.
//
// Fight 8 carries a written wave, a third eel that the cleared room brings in (rule 180): promise 10's other half; fight
// 1 a third wolf, on turn 2 or when the room is cleared (T5 r3). The
// last fight lights every foe while the kit holds colour (`litWhen`), and four of the Hall's fights give a piece of the
// kit as they close, the run layer's stand-in (kit.ts).

import type { CaseDef, CaseId, CaseTier, EnemySlot, WaveDef } from "../../../packages/core/src/index.ts";
import { caseId } from "../../../packages/core/src/index.ts";
import type { CourseCaseData, NoiseCaseData, Place } from "../mechanics/types.ts";
import type { FoeKey } from "./foes.ts";
import { foeId } from "./foes.ts";
import type { Piece } from "./kit.ts";
import { KIT, gives } from "./kit.ts";

/** One of the twenty, as the simulation lists it, with its name and what it adds to the case. */
export type Fight = {
  readonly n: number;
  readonly place: Place;
  readonly kind: CaseTier;
  readonly name: string;
  readonly foes: readonly FoeKey[];
  /** Foes the cleared room brings in, once (a written wave, rule 180). */
  readonly wave?: readonly FoeKey[];
  /** The turn the wave comes in on if the room is not cleared first (rule 177); absent: only the cleared room brings it. */
  readonly waveTurn?: number;
  /** The piece of the kit the fight gives as it closes. */
  readonly gives?: Piece;
};

export const FIGHTS: readonly Fight[] = [
  // The Fell
  // T5 r3 (LN32 (1)): a third wolf comes in on turn 2, or at once when the first two fall, so the first fight is never
  // won on turn 1 and its row is laid again with what stands. Its measures are in the run's results/T5/r3/p0/fixer.md.
  { n: 1, place: "fell", kind: "normal", name: "Wolves at the Fold", foes: ["wolf", "wolf"], wave: ["wolf"], waveTurn: 2 },
  { n: 2, place: "fell", kind: "normal", name: "The Stones Get Up", foes: ["stone"] },
  { n: 3, place: "fell", kind: "normal", name: "The Bread Store", foes: ["noonman", "noonman"] },
  { n: 4, place: "fell", kind: "normal", name: "The Woken Bear", foes: ["bear"] },
  { n: 5, place: "fell", kind: "normal", name: "Three Wolves", foes: ["wolf", "wolf", "wolf"] },
  { n: 6, place: "fell", kind: "elite", name: "The Ice Cave", foes: ["thaw"] },
  { n: 7, place: "fell", kind: "boss", name: "The Great Tor", foes: ["tor"] },
  // The Salt
  { n: 8, place: "salt", kind: "normal", name: "Salt-Eels", foes: ["eel", "eel"], wave: ["eel"] },
  { n: 9, place: "salt", kind: "normal", name: "The Shell-Beast", foes: ["shell"] },
  { n: 10, place: "salt", kind: "normal", name: "Road-Crawlers", foes: ["crawler", "crawler", "crawler"] },
  { n: 11, place: "salt", kind: "normal", name: "Watch on the Shelf", foes: ["watch", "watch"] },
  { n: 12, place: "salt", kind: "normal", name: "Shell and Eel", foes: ["shell", "eel"] },
  { n: 13, place: "salt", kind: "elite", name: "The Sea Serpent", foes: ["serpent"] },
  { n: 14, place: "salt", kind: "boss", name: "Maren on the Salt Stair", foes: ["maren"] },
  // The Noon Hall
  { n: 15, place: "hall", kind: "normal", name: "The Household", foes: ["household", "household", "household"] },
  { n: 16, place: "hall", kind: "normal", name: "A Cage-Tender", foes: ["tender"], gives: "warmth" },
  { n: 17, place: "hall", kind: "normal", name: "The Heat-Hungry", foes: ["hungry", "hungry"], gives: "song" },
  { n: 18, place: "hall", kind: "normal", name: "The Kept Rooms", foes: ["tender", "household", "household"], gives: "colour" },
  { n: 19, place: "hall", kind: "elite", name: "Two Cage-Tenders", foes: ["tender2", "tender2"], gives: "dew" },
  { n: 20, place: "hall", kind: "boss", name: "Aldous Stowe", foes: ["stowe"] },
];

/** A fight's content id, by its number in the simulation: `delve_fight_<n>`. */
export const fightId = (n: number): CaseId => caseId(`delve_fight_${n}`);

/** The kind each place's noise sends (6.2). */
export const SENDS: Readonly<Record<Place, FoeKey>> = { fell: "wolf", salt: "eel", hall: "household" };

/** What each place is called on a fight's scene. */
export const PLACE_NAMES: Readonly<Record<Place, string>> = { fell: "The Fell", salt: "The Salt", hall: "The Noon Hall" };

const ACT = { fell: 1, salt: 2, hall: 3 } as const;

const slot = (key: FoeKey): EnemySlot => ({ enemy: foeId(key), cast: null, ownStep: null });

function caseOf(f: Fight): CaseDef {
  const id = fightId(f.n);
  const course: CourseCaseData = f.n === 20 ? { place: f.place, litWhen: KIT.colour } : { place: f.place };
  const noise: NoiseCaseData = { sends: foeId(SENDS[f.place]) };
  const waves: WaveDef[] = f.wave === undefined ? [] : [{ enemies: f.wave.map(slot) as [EnemySlot, ...EnemySlot[]], turn: f.waveTurn ?? null }];
  return {
    id, name: f.name, act: ACT[f.place], tier: f.kind, street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
    opening: null, people: [], enemies: f.foes.map(slot), waves,
    scene: { name: PLACE_NAMES[f.place], pattern: null },
    // No step: the cleared room passes the case.
    beats: [],
    optional: null, rival: null,
    onClose: f.gives === undefined ? [] : gives(f.gives),
    followUps: [],
    mech: { course, noise },
  };
}

export const CASES: readonly CaseDef[] = FIGHTS.map(caseOf);

/** The fights of one place, in order. */
export const fightsOf = (place: Place): readonly Fight[] => FIGHTS.filter((f) => f.place === place);
