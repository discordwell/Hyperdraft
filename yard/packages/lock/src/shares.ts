// How the machine's slots are split among the jobs that ask for them. Pure: the folder (folder.ts) gives the claims,
// every holder computes the same split from them, and a holder only ever takes up to its own share of what is free.

/**
 * What a claim is for (harness unit HX, gap 1): a stage's end (`stage-end`, the loop that decides whether a stage's
 * work merges), a measure (`measure`, a job's chunk that plays games for a gate or a tuning stage), or anything else
 * (`other`: a round's own tests, a session's tool). Read from `YARD_LOCK_KIND` where the job starts; absent, `other`.
 */
export type ClaimKind = "stage-end" | "measure" | "other";

export const CLAIM_KINDS: readonly ClaimKind[] = ["stage-end", "measure", "other"];

/** A kind as a file or the env gives it: anything not named is `other`. */
export const kindOf = (v: unknown): ClaimKind => (CLAIM_KINDS.includes(v as ClaimKind) ? (v as ClaimKind) : "other");

/** One job's claim, as its file in the folder says. */
export type Claim = {
  readonly id: string;
  /** What it is for; absent (a file an older lock wrote) is `other`. */
  readonly kind?: ClaimKind;
  /** Slots the job would use. */
  readonly want: number;
  /** The least the job starts with. */
  readonly min: number;
  /** Slots it holds now. */
  readonly held: number;
  /** When it asked, in ms since the epoch. The older job goes first. */
  readonly since: number;
};

export type Share = {
  /** The job's share of the slots. */
  readonly target: number;
  /** The part of the share that is the job's least, handed out in the order the jobs asked. */
  readonly first: number;
};

/**
 * Each job first gets its least, in the order the jobs asked, while slots remain; what is left is split evenly among
 * the jobs that want more, the older first for a remainder. A job never gets more than it wants or than `slots`.
 * So a job that asked first is never pushed below its least by a later one, and a later job is never starved by an
 * earlier job's growth: the earlier job's share falls to what the split gives it.
 *
 * A stage's end goes before every other claim, whenever it asked (harness unit HX, gap 1): its least is handed out
 * first, so a measuring pool that holds the slots is above its share at once and gives a thread back at its next job's
 * end (seconds), and the stage end starts on what it asked for. The sixth game's T3 and T4 ends, 2026-12-13, started
 * on a quarter of the workers they asked for behind three games' measuring jobs, ran past their budget and each opened
 * a round for work no test faulted.
 */
export function shares(claims: readonly Claim[], slots: number): Map<string, Share> {
  const rank = (c: Claim): number => (c.kind === "stage-end" ? 0 : 1);
  const order = [...claims].sort((a, b) => rank(a) - rank(b) || a.since - b.since || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const want = new Map(order.map((c) => [c.id, Math.max(0, Math.min(c.want, slots))]));
  const first = new Map<string, number>();
  let left = slots;
  for (const c of order) {
    const f = Math.min(Math.max(0, Math.min(c.min, want.get(c.id)!)), left);
    first.set(c.id, f);
    left -= f;
  }
  const target = new Map(first);
  let open = order.filter((c) => target.get(c.id)! < want.get(c.id)!);
  while (left > 0 && open.length > 0) {
    const each = Math.max(1, Math.floor(left / open.length));
    for (const c of open) {
      if (left === 0) break;
      const add = Math.min(each, want.get(c.id)! - target.get(c.id)!, left);
      target.set(c.id, target.get(c.id)! + add);
      left -= add;
    }
    open = open.filter((c) => target.get(c.id)! < want.get(c.id)!);
  }
  return new Map(order.map((c) => [c.id, { target: target.get(c.id)!, first: first.get(c.id)! }]));
}
