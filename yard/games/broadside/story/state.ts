// What a run remembers of its own story: what was said, what was done, and its worst moment. Plain JSON, kept with the run,
// so a save, an undo and a replay hear the same voices.

/** The board at one moment of a fight, for the photograph on the license. */
export type Snap = {
  readonly score: number;
  readonly act: number;
  readonly group: string;
  readonly me: { readonly x: number; readonly y: number; readonly h: number };
  readonly foes: readonly { readonly kind: string; readonly x: number; readonly y: number; readonly h: number; readonly hurt: number }[];
  /** Where the hit came from, and what of the hull was left: from 0 to 1. */
  readonly from: { readonly x: number; readonly y: number } | null;
  readonly side: string | null;
  readonly hull: number;
  /** She did it to herself. */
  readonly self: boolean;
};

export type Story = {
  /** Lines said in this run, by their number in the list; the four fixed ones by name. */
  said: string[];
  /** What is being said now, one after the other; `n` grows with every step that says something. */
  now: { readonly n: number; readonly lines: readonly Spoken[] };
  /** The last thing Gloria said. */
  reason: string | null;
  /** Fights begun, and visits. */
  fights: number;
  stations: number;
  garages: number;
  /** Where the last line outside a fight was said, how many were said there, and stops since Gloria last spoke. */
  here: { stop: string; n: number };
  hush: number;
  /** A boss was beaten, and nobody has mentioned it yet. */
  after: string | null;
  bought: number;
  fight: Bout;
  deeds: Deeds;
  worst: Snap | null;
  /** The turn she ended nearest to the most ships: the photograph of a run that was never badly hurt. */
  parked: Snap | null;
};

export type Spoken = { readonly who: string; readonly says: string; /** Gloria stamps a red F with it. */ readonly fails?: true; /** It is one of this road's people, not one of the crew. */ readonly name?: string };

/** What happened so far in this fight. */
export type Bout = { gloria: number; crew: number; left: number; right: number; quiet: number; hurt: number; loud: number; both: boolean; long: boolean; low: 0 | 1 | 2; /** The share of the drivers' hull that is left. */ share: number; /** Somebody spoke at the end of the last turn. */ spoke: boolean };

/** What a run did, for the back of the license. */
export type Deeds = {
  /** Hull taken from drivers, by honks and by crashes. */
  honks: number;
  crashes: number;
  left: number;
  right: number;
  /** Hull lost: all of it, from behind, and by the group it was lost to. */
  lost: number;
  behind: number;
  to: Record<string, number>;
  turns: number;
  fast: number;
  shoved: number;
  fails: number;
  biggest: number;
  bestTurn: number;
  wrecks: Record<string, number>;
  played: Record<string, number>;
};

export const newBout = (): Bout => ({ gloria: 0, crew: 0, left: 0, right: 0, quiet: 0, hurt: 0, loud: 0, both: false, long: false, low: 0, share: 1, spoke: false });

export const newStory = (): Story => ({
  said: [], now: { n: 0, lines: [] }, reason: null, fights: 0, stations: 0, garages: 0, here: { stop: "", n: 0 }, hush: 0, after: null, bought: 0, fight: newBout(),
  deeds: { honks: 0, crashes: 0, left: 0, right: 0, lost: 0, behind: 0, to: {}, turns: 0, fast: 0, shoved: 0, fails: 0, biggest: 0, bestTurn: 0, wrecks: {}, played: {} },
  worst: null, parked: null,
});
