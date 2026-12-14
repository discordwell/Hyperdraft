// The probe pack's fights: the simulation's twenty (docs/yard/delve/mechanic/synthesis/sim.ts `FIGHTS`), seven on the
// meadow (`fell`), seven in the caves (`salt`) and six in the Old Country (`hall`), numbered as there (`--trace 7` is
// the Great Tor here too). Each says its place on `mech.course` and the kind the place's noise sends on `mech.noise`
// (the meadow a wolf, the caves a lake eel, the Old Country the King's miners). A fight's name is the story's (section
// 12: the fights the owner played keep theirs where it fits, the others take the story's; T3 round 3, LN48). Every
// seam is the place's plain one (the course's tuning).
//
// A fight is won by clearing the room: the course has no second way (secondWay false), so each case has no step
// (`beats: []`) and the room's clearing passes it at every tier (rule 181). Its fight shows no track.
//
// Fight 8 carries a written wave, a third eel that the cleared room brings in (rule 180): promise 10's other half; fight
// 1 a third wolf, on turn 2 or when the room is cleared (T5 r3). The
// last fight lights every foe while the kit holds the lamp-thief's sack (`litWhen`), and four of the Old Country's
// fights give a piece of the kit as they close (kit.ts). Each gives the piece its name says
// where the story names one (story 7.3): the Menders' Yard the menders' bucket, the Shield-bearer the shield.

import type { CaseDef, CaseId, CaseTier, EnemySlot, WaveDef } from "../../../packages/core/src/index.ts";
import { caseId } from "../../../packages/core/src/index.ts";
import type { CourseCaseData, NoiseCaseData, Place } from "../mechanics/types.ts";
import type { FoeKey } from "./foes.ts";
import { foeId } from "./foes.ts";
import type { Piece } from "./kit.ts";
import { KIT, gives } from "./kit.ts";
import { bossOpening } from "./told.ts";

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
  // The meadow
  // T5 r3 (LN32 (1)): a third wolf comes in on turn 2, or at once when the first two fall, so the first fight is never
  // won on turn 1 and its row is laid again with what stands. Its measures are in the run's results/T5/r3/p0/fixer.md.
  { n: 1, place: "fell", kind: "normal", name: "Wolves at the Door", foes: ["wolf", "wolf"], wave: ["wolf"], waveTurn: 2 },
  { n: 2, place: "fell", kind: "normal", name: "Walking Rocks", foes: ["stone"] },
  { n: 3, place: "fell", kind: "normal", name: "Under the Floor", foes: ["noonman", "noonman"] },
  { n: 4, place: "fell", kind: "normal", name: "Bear in the Hill", foes: ["bear"] },
  { n: 5, place: "fell", kind: "normal", name: "Three Wolves", foes: ["wolf", "wolf", "wolf"] },
  { n: 6, place: "fell", kind: "elite", name: "The Ice Cave", foes: ["thaw"] },
  { n: 7, place: "fell", kind: "boss", name: "The Great Tor", foes: ["tor"] },
  // The caves
  { n: 8, place: "salt", kind: "normal", name: "Out of the Lake", foes: ["eel", "eel"], wave: ["eel"] },
  { n: 9, place: "salt", kind: "normal", name: "The Shell-Beast", foes: ["shell"] },
  { n: 10, place: "salt", kind: "normal", name: "Crawlers", foes: ["crawler", "crawler", "crawler"] },
  { n: 11, place: "salt", kind: "normal", name: "Watch on the Shelf", foes: ["watch", "watch"] },
  { n: 12, place: "salt", kind: "normal", name: "Shell and Eel", foes: ["shell", "eel"] },
  { n: 13, place: "salt", kind: "elite", name: "The Thing in the Lake", foes: ["serpent"] },
  { n: 14, place: "salt", kind: "boss", name: "The Mason", foes: ["maren"] },
  // The Old Country. 2026-12-10, T4 round 3: each piece moved to the fight whose new name says it (story 7.3), so no
  // fight called the Shield-bearer gives the menders' bucket. Before: 16 warmth, 17 song, 18 colour, 19 dew.
  { n: 15, place: "hall", kind: "normal", name: "The Miners", foes: ["household", "household", "household"] },
  { n: 16, place: "hall", kind: "normal", name: "A Mender at the Wall", foes: ["tender"], gives: "song" },
  { n: 17, place: "hall", kind: "normal", name: "Lamp-eaters", foes: ["hungry", "hungry"], gives: "colour" },
  { n: 18, place: "hall", kind: "normal", name: "The Menders' Yard", foes: ["tender", "household", "household"], gives: "dew" },
  { n: 19, place: "hall", kind: "elite", name: "The Shield-bearer", foes: ["tender2", "tender2"], gives: "warmth" },
  { n: 20, place: "hall", kind: "boss", name: "The King", foes: ["stowe"] },
];

/** A fight's content id, by its number in the simulation: `delve_fight_<n>`. */
export const fightId = (n: number): CaseId => caseId(`delve_fight_${n}`);

/**
 * Each place's middle fight, by its number: on the run's map, the act's row of one where the middle band's scene plays
 * (map.ts; mechanic synthesis 12.1). A1 (the unit run, 2026-12-12): the meadow's is the Walking Rocks, since the story's
 * midpoint has the rocks cornering Marl in his old tunnel (story 7.1); it was the bear's.
 */
export const MIDPOINT: Readonly<Record<Place, number>> = { fell: 2, salt: 11, hall: 16 };


/** The kind each place's noise sends (6.2). */
export const SENDS: Readonly<Record<Place, FoeKey>> = { fell: "wolf", salt: "eel", hall: "household" };

/** What each place is called on a fight's scene and as its act's title: the story's three acts (section 7). */
export const PLACE_NAMES: Readonly<Record<Place, string>> = { fell: "The Long Meadow", salt: "The King's Stair", hall: "The Old Country" };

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
    // A boss's fight opens on its own line (ask T7-boss-opening; LN46: "the boss's day goes straight to its fight with its
    // own opening"), from the story (told.ts `bossOpening`).
    opening: f.kind === "boss" ? bossOpening(ACT[f.place]) : null, people: [], enemies: f.foes.map(slot), waves,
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
