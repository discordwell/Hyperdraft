// The noise's numbers and switches at the draft numbers of docs/yard/delve/mechanic/synthesis.md (2.10, 6.2). A3, A4
// and A6 set the game's numbers; these are the probe's. The pack states every key under `content.tuning.mech.noise`,
// so an override or a variant file reaches each by path; the module reads them through `noiseTuning`.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { DelveTuning, NoiseTuning } from "../types.ts";

/**
 * The numbers of the keepsakes the noise reads by id (A3 r1, part P-noise; the pool's synthesis section 9 at its draft
 * numbers), under the noise's own tuning so a variant reaches each by path (`tuning.mech.noise.loudGuard`). Each
 * keepsake's words are built from the same number (keepsakes.ts).
 */
export type NoiseKeepsakeTuning = {
  /** Loud Hammer: Guard each time the dark hears you. */
  readonly loudGuard: number;
  /** Cracked Bell: Cracks on every foe each time the dark hears you. */
  readonly bellCracks: number;
  /** Rope and Bell: ore of the place's metal for each foe the noise woke that falls. */
  readonly ropeOre: number;
  /** Toll Jar: gold for each level a foe the noise woke carried, as it falls. */
  readonly tollGold: number;
  /** Listening Stick: levels lower each arrival comes. */
  readonly stickLower: number;
  /** Rings of Felt: noise less each Work makes. */
  readonly feltLess: number;
  /** Sacking Cloth: the parts in two of a fight's dug noise that go on to the act's count. */
  readonly clothHalves: number;
  /** Mossy Cairn's noise side: a fight's first digs that make no noise. */
  readonly mossDigs: number;
  /** Bottomless Sack's noise side: levels higher each fight opens. */
  readonly sackLevels: number;
  /** Night's Bargain's noise side: levels higher each arrival comes. */
  readonly bargainLevels: number;
};

/** The noise's tuning with its keepsakes' numbers. */
export type NoiseTuningAll = NoiseTuning & NoiseKeepsakeTuning;

export const NOISE_TUNING: NoiseTuningAll = {
  unit: 10,
  ore: 10,
  ring: 10,
  mark: 3,
  // 2026-12-22 (the coordinator: "what sleeps in the rock must be a choice"): the first mark woke him in every act, and
  // the later metals dig two and three times as much, so on Hard the first ordinary Work woke him in 36 of 52 rooms of Act 2.
  // Act 2 was tried at 2: a bluesilver Mattock digs that seam out in one Work, two marks, so 41 first Works
  // in 100 left him asleep there; at 3 it is 94 (17 rooms on Hard).
  // 2026-12-23 (the coordinator, from the players' 294 runs of eaefef49a: "in Act 3 he is still a tax for most decks"): at 3 there
  // he came in as the first Work of Act 3 ended in 47 rooms of 100, and an ordinary room cost 33 with him and 11 without.
  wakesAt: [1, 3, 4],
  actStep: 12,
  hpPerLevel: 3000,
  hitPerLevel: 2,
  // 2026-12-23, as asked: "what digging on feeds hits harder as well as living longer". A stranger fed a wolf from 16 health to
  // 131, and it was the same wolf for longer. Every page that shows him says it ("each hit 3 harder").
  moreAHit: 20,
  // LN28 (2026-12-09, the maintainer; synthesis 12.1): a plain fight's cell adds one noise to the act's count, a harder
  // fight's two. A1's first numbers; A2 and A4 tune them.
  cell: 10,
  cellHarder: 20,
  // Fork won-fight (LN36 (3), 2026-12-09, the maintainer) stood at "cancels" until 2026-12-22 (dig on): the last Work's
  // dig cost nothing, and most of what the noise woke never came.
  wonFight: "waits",
  // The first turn is hers to read who waits with the boss (noise/waits.ts); he comes in on the next, while the boss
  // still stands: that fight ends as the boss falls.
  waitTurn: 2,
  // As asked, 2026-12-23: "or as soon as the boss has lost half his health, in the middle of her Work, whichever comes
  // first". A deck that ended the boss in its first Work never met who waited, so every dig on before him was free.
  waitPart: 2,
  drawsInAfter: 6,
  // A3 r1: the noise keepsakes at the synthesis's draft numbers (section 9).
  loudGuard: 10,
  bellCracks: 5,
  ropeOre: 1,
  tollGold: 4,
  stickLower: 1,
  // 2026-12-23: what Felt, the Cloth and Moss do by themselves.
  feltLess: 1,
  clothHalves: 1,
  mossDigs: 1,
  sackLevels: 1,
  bargainLevels: 2,
};

const tunings = new WeakMap<Game, NoiseTuningAll>();
/** The noise's tuning in this game: the content's `tuning.mech.noise` over the defaults, put together once a game. */
export function noiseTuning(game: Game): NoiseTuningAll {
  const known = tunings.get(game);
  if (known !== undefined) return known;
  const own = (game.content.tuning as Partial<DelveTuning>).mech?.["noise"] as Partial<NoiseTuningAll> | undefined;
  const t = own === undefined ? NOISE_TUNING : { ...NOISE_TUNING, ...own };
  tunings.set(game, t);
  return t;
}

/** A count of noise as a person says it: "1", "1.5" (a ring of 15 units is one and a half). */
export const noiseNumber = (n: number): string => String(Math.round(n * 10) / 10);
