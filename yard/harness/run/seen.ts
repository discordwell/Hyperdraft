// What a reading, or a stage's end, says it saw (run/reading.ts), and the order everything lists it in.

/** What a finding is, worst first: the order every page and note lists them in. */
export const WORST_FIRST = ["unplayable", "private", "before hosting", "soft lock", "rule", "band", "test", "defect", "picture", "diff", "ask", "list", "not read"] as const;
export type SeenKind = (typeof WORST_FIRST)[number];

/** One thing a reading, or a stage's end, saw. */
export type Seen = {
  /** The check, the loop's step (`loop:<step>`), or the fault's code. */
  readonly id: string;
  readonly kind: SeenKind;
  /** In words. */
  readonly what: string;
  /** The file it is about, when one is named: it says who owns it. */
  readonly file: string | null;
  /** How far out it is, for the order inside a kind. */
  readonly size: number;
  /** A test of the harness or of another game: no stage of this one mends it. */
  readonly foreign?: true;
};

export const PARTS = ["loops", "checks", "measures"] as const;
export type PartName = (typeof PARTS)[number];
