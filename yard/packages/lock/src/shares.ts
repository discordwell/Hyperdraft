// How the machine's slots are split among the jobs that ask for them. Pure: the folder (folder.ts) gives the claims,
// every holder computes the same split from them, and a holder only ever takes up to its own share of what is free.

/** One job's claim, as its file in the folder says. */
export type Claim = {
  readonly id: string;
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
 */
export function shares(claims: readonly Claim[], slots: number): Map<string, Share> {
  const order = [...claims].sort((a, b) => a.since - b.since || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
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
