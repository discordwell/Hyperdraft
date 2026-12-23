// A census of pairs: every two things a run can own together, tried in fights with one foe and at the bosses, for the
// pairs that TOGETHER do what neither does alone on the same board. A person finds such a pair in an evening; a table that
// prices one thing at a time never shows it. Three kinds are looked for, and nothing else:
//
//   lock      nothing is lost, however long the fight takes: the foe hardly acts, or all it does comes to nothing
//   once      the fight is won in a turn or two
//   forever   something grows or comes back without end (health, damage, plays), so that the fight cannot be lost
//
// It goes in rounds, each with fewer pairs and more fights: every pair twice, on a LONG board (the foe with a few times
// its health, so an ordinary pair is beaten and a lock still stands), dealt into the first hand; then those that stand out
// against what each of their things does alone; then the last few dozen on every boss and every hard fight with one foe,
// in the starting deck and in decks runs come to hold. The things that do it alone are named once and not in their pairs.
//
// A strong pair is no fault. The one worth a change is a pair with which the same act is right every turn: the last
// round plays each pair found by rote (always the same order, whatever the foe is about to do) and carelessly (any act
// there is), and one that does as well so PLAYS ITSELF. This file plans the rounds and judges the fights; the fights are
// played on the build itself (pairs-play.ts), the page is pairs-page.ts.

import type { Board, CaseSeen, Fight, FightJob, Rote, Thing, Who } from "./pairs-play.ts";
import type { Unit } from "./pairs-worker.ts";

export type Kind = "lock" | "once" | "forever";

/** How many pairs go on from each round, and how much each is played. */
export type Sizes = {
  readonly shuffles: number;
  readonly second: number;
  readonly third: number;
  readonly last: number;
};
export const SIZES: Sizes = { shuffles: 3, second: 360, third: 48, last: 26 };

/** Plays units of one round and gives their fights in order. */
export type Play = (round: string, units: readonly Unit[]) => Promise<readonly (readonly Fight[])[]>;

export type Setting = {
  readonly things: readonly Thing[];
  readonly cases: readonly CaseSeen[];
  /** The act and tier each usual run was kept at, by its number. */
  readonly usual: readonly { readonly act: number; readonly tier: string }[];
  /** The share of the most health a run comes to a hard fight with, by act. */
  readonly health: Readonly<Record<number, number>>;
  /** Other shuffles with another number. */
  readonly salt: number;
  readonly sizes?: Sizes;
  readonly say?: (line: string) => void;
};

/** One pair (or one thing) as the last rounds left it. */
export type Found = {
  readonly pair: readonly string[];
  readonly kind: Kind;
  /** Boards on which it did it, of those played, in the starting deck and in usual decks; and the better of its things alone. */
  readonly start: Share;
  readonly usual: Share;
  readonly alone: { readonly start: Share; readonly usual: Share };
  /** The fights (cases) it did it in at least half the time, and those tried. */
  readonly foes: readonly string[];
  readonly tried: readonly string[];
  /** Means over the boards on which it did it. */
  readonly numbers: Numbers;
  /** The same of its things alone, on those boards: the better of the two each time. */
  readonly without: Numbers;
  readonly who: Who;
  readonly decides: Decides | null;
};
export type Share = { readonly did: number; readonly of: number };
export type Numbers = {
  readonly turns: number;
  /** Health lost a turn, after the third. */
  readonly lost: number;
  /** Of the times a foe had a turn, the share it did anything in. */
  readonly acted: number;
  /** What the blows would have taken a turn, and health that came back a turn. */
  readonly swung: number;
  readonly healed: number;
  /** Health taken from the foe a turn: early (turns 2 to 5) and late (the last four). */
  readonly early: number;
  readonly late: number;
  readonly plays: number;
  readonly died: number;
};

export type Decides = {
  /** The share of boards on which it did it: thinking, by rote, and with any act at all. */
  readonly thinking: Share;
  readonly rote: Share;
  readonly careless: Share;
  /** Turns in which the best acts were those of the turn before. */
  readonly same: number;
  /** In the middle turn, ways to play it that end as good as the best, of those searched. */
  readonly good: number;
  readonly ways: number;
  /** Kinds of act done in a turn or more of ten. */
  readonly kinds: number;
  readonly itself: boolean;
};

export type CensusResult = {
  readonly pairs: number;
  readonly alone: readonly Found[];
  readonly found: readonly Found[];
};

// ---- the measures of one fight ---------------------------------------------------------------------------------------

/** Turns a pair may take to stand before what it loses counts. */
const SETUP = 3;

/** Health lost a turn after `from` turns, as a share of the most there can be. */
export function lossRate(f: Fight, from = 2): number {
  const at = Math.min(from, Math.max(0, f.turns - 1));
  const before = at === 0 ? f.hp0 : f.hp[at - 1]!;
  const after = f.end === "lost" ? 0 : f.hp.at(-1)!;
  return Math.max(0, before - after) / f.maxHp / Math.max(1, f.turns - at);
}

/** The share of the foe's own health taken in the first two turns. */
const burst = (f: Fight): number => Math.min(2, ((f.dealt[0] ?? 0) + (f.dealt[1] ?? 0)) / Math.max(1, f.foe));

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, x) => a + x, 0) / xs.length);
const early = (f: Fight): number => mean(f.dealt.slice(1, 5));
const late = (f: Fight): number => mean(f.dealt.slice(-4));
/** Cards played in one turn past which the turn feeds itself. */
const ENDLESS = 25;

/** Nothing lost after the set-up but a scratch: a twentieth of the most health in all. */
const held = (f: Fight): boolean => {
  if (f.end === "lost") return false;
  const at = Math.min(SETUP, f.turns);
  const before = f.hp[at - 1] ?? f.hp0;
  return before - f.hp.at(-1)! <= 0.05 * f.maxHp;
};
const grows = (f: Fight): boolean => f.turns >= 6 && late(f) >= 2 * Math.max(1, early(f));

/** What a fight on a LONG board shows, or null. A fight won in its first turns says nothing of how long a pair holds. */
export function kindShown(f: Fight): "lock" | "forever" | null {
  const endless = f.end !== "lost" && Math.max(0, ...f.plays) >= ENDLESS;
  if (endless) return "forever";
  if (f.end === "won" && grows(f)) return "forever";
  if (!held(f) || f.turns < 5) return null;
  // Its blows land and the health comes back.
  if (f.healed >= 0.25 * f.maxHp && f.healed >= 0.5 * f.swung) return "forever";
  return f.foeTurns > 0 ? "lock" : null;
}

/** Turns in which a fight at the foe's own health is won "at once". */
export const AT_ONCE = 2;
const wonAtOnce = (f: Fight): boolean => f.end === "won" && f.turns <= AT_ONCE;

// ---- boards ---------------------------------------------------------------------------------------------------------

const LONG = 4;
const single = (c: CaseSeen): boolean => c.foes === 1 && c.later === 0;

/** The fights the census is made in: every boss, and the hard and ordinary fights with one foe; where an act has no hard one, that with the fewest. */
export function fightsOf(cases: readonly CaseSeen[], perAct = 2): CaseSeen[] {
  const out: CaseSeen[] = [];
  for (const act of [...new Set(cases.map((c) => c.act))].sort()) {
    const here = cases.filter((c) => c.act === act);
    const few = (cs: readonly CaseSeen[]): CaseSeen[] => [...cs].sort((a, b) => a.foes + a.later - (b.foes + b.later));
    const hard = here.filter((c) => c.tier === "elite");
    out.push(...few(here.filter((c) => c.tier === "boss")).slice(0, perAct));
    out.push(...(hard.some(single) ? hard.filter(single) : few(hard).slice(0, 1)).slice(0, perAct));
    out.push(...here.filter((c) => c.tier === "normal" && single(c)).slice(0, 1));
  }
  return out;
}

const keyOf = (pair: readonly string[]): string => pair.join(" + ");

/** Every two things, and each card with a second copy of itself. */
export function pairsOf(things: readonly Thing[]): string[][] {
  const out: string[][] = [];
  things.forEach((a, i) => {
    if (a.kind === "card") out.push([a.key, a.key]);
    for (const b of things.slice(i + 1)) out.push([a.key, b.key]);
  });
  return out;
}

// ---- the rounds -----------------------------------------------------------------------------------------------------

const THINKERS: readonly Who[] = ["quick", "patient", "eager"];

export async function census(s: Setting, play: Play): Promise<CensusResult> {
  const sizes = s.sizes ?? SIZES;
  const say = s.say ?? (() => {});
  const fights = fightsOf(s.cases);
  const seedOf = (k: number): number => 1000 * (s.salt + 1) + k;
  const healthIn = (act: number): number => s.health[act] ?? 0.8;

  // How the starting deck fares alone: the two boards every pair is tried on are those it slowly dies on.
  const first = fights.filter((c) => c.act <= 2);
  const base = first.map((c): Board => ({ case: c.id, act: c.act, base: "start", seed: 0, health: 1, long: LONG, turns: 8 }));
  const bare = await play("bare", base.map((b): Unit => ({ pair: [], jobs: [0, 1, 2, 3].map((k) => ({ things: [], board: { ...b, seed: seedOf(k) }, who: "quick" })) })));
  const worth = base.map((board, i) => {
    const fs = bare[i]!;
    const long = mean(fs.map((f) => f.turns)) / board.turns;
    return { board, rate: mean(fs.map((f) => lossRate(f))), long, acted: mean(fs.map((f) => (f.foeTurns === 0 ? 0 : f.acted / f.foeTurns))) };
  });
  const good = (w: (typeof worth)[number]): number => w.rate * Math.min(1, w.long / 0.7) ** 2;
  const byGood = [...worth].sort((a, b) => good(b) - good(a));
  // One of the first act where it has one that bites, so a pair is seen as early as it can be had.
  const early1 = byGood.find((w) => w.board.act === 1 && w.rate > 0.03);
  const screens = distinctBy([...(early1 === undefined ? [] : [early1]), ...byGood], (w) => w.board.case).slice(0, 2);
  if (screens.length === 0) throw new Error("the game has no fight with one foe and no boss in its first two acts");
  if (screens.length === 1) screens.push(screens[0]!);
  say(`tried in ${screens.map((x) => `${x.board.case} (the starting deck loses ${Math.round(100 * x.rate)}% of its health a turn there)`).join(" and ")}`);

  // Every thing alone, then every pair, once on each of the two boards: one thinks, one plays what is tried first.
  const tries = (things: readonly string[], shuffles: number, quit?: (i: number) => FightJob["quit"]): FightJob[] =>
    Array.from({ length: shuffles }, (_, k) => screens.map((x, i): FightJob => {
      const q = quit?.(i);
      return { things, board: { ...x.board, seed: seedOf(10 + k), dealt: true }, who: i === 0 ? "quick" : "eager", fast: true, ...(q === undefined ? {} : { quit: q }) };
    })).flat();
  const keys = s.things.map((t) => t.key);
  const ones = await play("alone", keys.map((k): Unit => ({ pair: [k], jobs: tries([k], 4) })));
  type Seen = { readonly rate: number; readonly burst: number; readonly late: number; readonly plays: number; readonly lost: number; readonly dealt: number };
  /** A pair that by this turn lost as much as its better thing alone, and hit no harder, is let go. */
  const QUIT = 4;
  const seen = (fs: readonly Fight[], i: number): Seen => {
    const mine = fs.filter((_, k) => k % 2 === i);
    return { rate: mean(mine.map((f) => lossRate(f))), burst: mean(mine.map(burst)), late: mean(mine.map((f) => late(f) / Math.max(1, f.foe))), plays: mean(mine.map((f) => Math.max(0, ...f.plays))), lost: mean(mine.map((f) => f.hp0 - (f.hp[QUIT - 1] ?? (f.end === "lost" ? 0 : f.hp.at(-1)!)))), dealt: mean(mine.map((f) => f.dealt.slice(0, QUIT).reduce((x, y) => x + y, 0))) };
  };
  const quitOf = (pair: readonly string[]) => (i: number): FightJob["quit"] => {
    const both = pair.map((k) => alone.get(k)![i]!);
    const lost = Math.round(0.75 * Math.min(...both.map((b) => b.lost)));
    return lost < 4 ? undefined : { turn: QUIT, lost, dealt: Math.round(1.25 * Math.max(...both.map((b) => b.dealt))) };
  };
  const alone = new Map(keys.map((k, i) => [k, [seen(ones[i]!, 0), seen(ones[i]!, 1)] as const]));
  const pairs = pairsOf(s.things);
  say(`${s.things.length} things, ${pairs.length} pairs`);
  const once = await play("every", pairs.map((p): Unit => ({ pair: p, jobs: tries(p, 1, quitOf(p)) })));
  const scored = pairs.map((pair, n) => {
    const [a, b] = [alone.get(pair[0]!)!, alone.get(pair[1]!)!];
    const gap = [0, 1].map((i) => {
      const f = seen(once[n]!, i);
      const none = Math.max(0.01, screens[i]!.rate);
      const best = Math.min(a[i]!.rate, b[i]!.rate);
      return { lock: (best - f.rate) / none, burst: f.burst - Math.max(a[i]!.burst, b[i]!.burst), late: f.late - Math.max(a[i]!.late, b[i]!.late), plays: f.plays - Math.max(a[i]!.plays, b[i]!.plays) };
    });
    const both = (g: (x: (typeof gap)[number]) => number): number => mean(gap.map(g));
    return { pair, lock: both((x) => x.lock), lock0: gap[0]!.lock, lock1: gap[1]!.lock, burst: both((x) => x.burst), late: both((x) => x.late), plays: Math.max(...gap.map((x) => x.plays)) };
  });
  const top = (by: (x: (typeof scored)[number]) => number, share: number): string[][] =>
    [...scored].sort((x, y) => by(y) - by(x)).filter((x) => by(x) > 0).slice(0, Math.round(sizes.second * share)).map((x) => x.pair);
  const second = distinct([...top((x) => x.lock, 0.4), ...top((x) => x.lock0, 0.12), ...top((x) => x.lock1, 0.12), ...top((x) => x.burst, 0.2), ...top((x) => x.late, 0.16), ...top((x) => x.plays, 0.05)]);

  // Those that stood out, as a run would draw them: on the two boards and a third, each player.
  const third = worth.filter((w) => !screens.some((x) => x.board.case === w.board.case)).sort((a, b) => b.rate - a.rate)[0]?.board;
  const near = [...new Set([...screens.map((x) => x.board), ...(third === undefined ? [] : [third])])];
  const longJobs = (things: readonly string[], boards: readonly Board[], whos: readonly Who[] = THINKERS): FightJob[] => boards.flatMap((board) => whos.map((who): FightJob => ({ things, board, who })));
  const again = near.flatMap((b) => [0, 1].map((k): Board => ({ ...b, turns: 14, seed: seedOf(20 + k) })));
  const real = near.flatMap((b) => [0, 1, 2].map((k): Board => ({ ...b, long: 1, turns: AT_ONCE + 2, seed: seedOf(30 + k) })));
  const quicker: readonly Who[] = ["quick", "eager"];
  const unitOf = (pair: readonly string[]): Unit => ({ pair, jobs: [...longJobs(pair, again), ...longJobs(pair, real, quicker)] });
  const read = (fs: readonly Fight[]): { readonly shown: number; readonly once: number; readonly rate: number; readonly late: number } => {
    const cut = again.length * THINKERS.length;
    const long = groups(fs.slice(0, cut), THINKERS.length);
    const short = groups(fs.slice(cut), quicker.length);
    return {
      shown: mean(long.map((g) => (g.some((f) => kindShown(f) !== null) ? 1 : 0))),
      once: mean(short.map((g) => (g.some(wonAtOnce) ? 1 : 0))),
      rate: mean(long.map((g) => Math.min(...g.map((f) => lossRate(f, SETUP))))),
      late: mean(long.map((g) => Math.max(...g.map((f) => late(f) / Math.max(1, f.foe))))),
    };
  };
  say(`${second.length} pairs stand out, and are played on`);
  const singles2 = await play("alone2", keys.map((k) => unitOf([k])));
  const one2 = new Map(keys.map((k, i) => [k, read(singles2[i]!)]));
  const none2 = read((await play("bare2", [unitOf([])]))[0]!);
  const pairs2 = await play("second", second.map(unitOf));
  const does = (x: { readonly shown: number; readonly once: number }): boolean => x.shown >= 0.6 || x.once >= 0.6;
  // The things that do it alone go on to the last boards as themselves, and none of their pairs do.
  const strong = keys.filter((k) => does(one2.get(k)!)).sort((a, b) => sum(one2.get(b)!) - sum(one2.get(a)!)).slice(0, 14);
  const ranked = second
    .map((pair, i) => {
      const x = read(pairs2[i]!);
      const both = pair.map((k) => one2.get(k)!);
      const best = (g: (v: typeof x) => number): number => Math.max(...both.map(g));
      const rate = Math.min(...both.map((v) => v.rate));
      return { pair, shown: x.shown - best((v) => v.shown), once: x.once - best((v) => v.once), rate: (rate - x.rate) / Math.max(0.01, none2.rate), late: x.late - best((v) => v.late) };
    })
    .filter((x) => !x.pair.some((k) => does(one2.get(k)!)));
  const pick = (by: (x: (typeof ranked)[number]) => number, share: number): string[][] => [...ranked].sort((x, y) => by(y) - by(x)).filter((x) => by(x) > 0.15).slice(0, Math.round(sizes.third * share)).map((x) => x.pair);
  const last = distinct([...pick((x) => x.shown + 0.5 * Math.max(0, x.rate), 0.65), ...pick((x) => x.once, 0.25), ...pick((x) => x.late, 0.1)]);
  say(`${last.length} pairs are played everywhere; ${strong.length} things do it alone`);

  // Every boss and hard fight, in the starting deck and in usual ones.
  const usualAt = (act: number): number[] => {
    const all = s.usual.flatMap((u, i) => (u.act === act ? [i] : []));
    const from = all.length === 0 ? 0 : (s.salt * 7) % all.length;
    return [...all.slice(from), ...all.slice(0, from)].filter((_, i) => i % Math.max(1, Math.floor(all.length / 2)) === 0).slice(0, 2);
  };
  const everywhere = fights.filter((c) => c.tier !== "normal").flatMap((c): Board[] => {
    const at = { case: c.id, act: c.act, health: healthIn(c.act), long: LONG, turns: 16 };
    return [...Array.from({ length: sizes.shuffles }, (_, k): Board => ({ ...at, base: "start", seed: seedOf(40 + k) })), ...usualAt(c.act).flatMap((u, i) => [0, 1].map((k): Board => ({ ...at, base: u, seed: seedOf(50 + 10 * i + k) })))];
  });
  const short = everywhere.map((b): Board => ({ ...b, long: 1, turns: AT_ONCE + 2 }));
  const wanted = distinct([...last, ...strong.map((k) => [k]), ...last.flatMap((p) => p.map((k) => [k]))]);
  const all = await play("third", wanted.map((pair): Unit => ({ pair, jobs: [...longJobs(pair, everywhere), ...longJobs(pair, short, quicker)] })));
  const byKey = new Map(wanted.map((p, i) => [keyOf(p), all[i]!]));
  const cut = everywhere.length * THINKERS.length;
  const judged = (pair: readonly string[], singles: readonly string[]): Found | null => {
    const of = (key: string): { readonly long: Fight[][]; readonly short: Fight[][] } => ({ long: groups(byKey.get(key)!.slice(0, cut), THINKERS.length), short: groups(byKey.get(key)!.slice(cut), quicker.length) });
    const mine = of(keyOf(pair));
    const others = singles.map((k) => of(k));
    const tests: readonly { readonly kind: Kind; readonly fights: Fight[][]; readonly theirs: Fight[][][]; readonly did: (f: Fight) => boolean; readonly whos: readonly Who[] }[] = [
      { kind: "lock", fights: mine.long, theirs: others.map((o) => o.long), did: (f) => kindShown(f) !== null, whos: THINKERS },
      { kind: "once", fights: mine.short, theirs: others.map((o) => o.short), did: wonAtOnce, whos: quicker },
    ];
    let best: { readonly found: Found; readonly score: number } | null = null;
    for (const t of tests) {
      const hits = t.fights.map((g) => g.some(t.did));
      const theirs = t.theirs.map((o) => o.map((g) => g.some(t.did)));
      const share = (xs: readonly boolean[], start: boolean): Share => {
        const mineOnly = xs.filter((_, i) => (everywhere[i]!.base === "start") === start);
        return { did: mineOnly.filter(Boolean).length, of: mineOnly.length };
      };
      const most = (start: boolean): Share => theirs.map((x) => share(x, start)).sort((a, b) => b.did - a.did)[0] ?? { did: 0, of: share(hits, start).of };
      const [start, usual, start1, usual1] = [share(hits, true), share(hits, false), most(true), most(false)];
      // The surer of the two decks: how far its share stands over the better thing's alone, at its low end.
      const over = (a: Share, b: Share): number => (a.of === 0 ? -1 : low(a) - part(b));
      const score = Math.max(over(start, start1), over(usual, usual1));
      if (singles.length > 0 ? score < 0.15 : Math.max(low(start), low(usual)) < 0.5) continue;
      const at = hits.flatMap((h, i) => (h ? [i] : []));
      const good = at.map((i) => bestOf(t.fights[i]!, t.did));
      const kinds = good.map(kindShown);
      const kind: Kind = t.kind === "once" ? "once" : kinds.filter((k) => k === "forever").length * 2 > kinds.length ? "forever" : "lock";
      const cases = [...new Set(everywhere.map((b) => b.case))];
      const inCase = (c: string): boolean[] => hits.filter((_, i) => everywhere[i]!.case === c);
      const who = [...t.whos].sort((a, b) => count(t, t.whos.indexOf(b)) - count(t, t.whos.indexOf(a)))[0]!;
      const found: Found = {
        pair, kind, start, usual, alone: { start: start1, usual: usual1 },
        foes: cases.filter((c) => inCase(c).filter(Boolean).length * 2 >= inCase(c).length), tried: cases,
        numbers: numbersOf(good), without: numbersOf(at.map((i) => bestOf(t.theirs.flatMap((o) => o[i]!), t.did))), who, decides: null,
      };
      if (best === null || score > best.score) best = { found, score };
    }
    return best === null ? null : best.found;
  };
  const count = (t: { readonly fights: Fight[][]; readonly did: (f: Fight) => boolean }, i: number): number => t.fights.filter((g) => t.did(g[i]!)).length;
  const aloneFound = strong.flatMap((k) => judged([k], []) ?? []);
  const byThemselves = new Set(aloneFound.flatMap((f) => f.pair));
  const found = last.filter((p) => !p.some((k) => byThemselves.has(k))).flatMap((p) => judged(p, [...new Set(p)]) ?? []).sort((a, b) => sure(b) - sure(a)).slice(0, sizes.last);
  say(`${found.length} pairs do it together; now each by rote`);

  // Whether anything is left to decide: watched where it does it, then played by rote and carelessly on the same boards.
  const decided = await decide(found, everywhere, short, all, wanted, play);
  return { pairs: pairs.length, alone: aloneFound, found: decided };
}

const sum = (x: { readonly shown: number; readonly once: number }): number => x.shown + x.once;
const part = (s: Share): number => (s.of === 0 ? 0 : s.did / s.of);
/** The low end of the 95% interval of a share. */
export function low({ did, of }: Share): number {
  if (of === 0) return 0;
  const z = 1.96;
  const p = did / of;
  return (p + (z * z) / (2 * of) - z * Math.sqrt((p * (1 - p)) / of + (z * z) / (4 * of * of))) / (1 + (z * z) / of);
}
/** How sure a pair found is: the low end of its share over all boards, less its better thing's. */
export const sure = (f: Found): number => low({ did: f.start.did + f.usual.did, of: f.start.of + f.usual.of }) - part({ did: f.alone.start.did + f.alone.usual.did, of: f.alone.start.of + f.alone.usual.of });

function distinct(pairs: readonly (readonly string[])[]): string[][] {
  const out = new Map<string, string[]>();
  for (const p of pairs) if (!out.has(keyOf(p))) out.set(keyOf(p), [...p]);
  return [...out.values()];
}

function distinctBy<T>(xs: readonly T[], key: (x: T) => string): T[] {
  const out = new Map<string, T>();
  for (const x of xs) if (!out.has(key(x))) out.set(key(x), x);
  return [...out.values()];
}

function groups<T>(xs: readonly T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i += n) out.push(xs.slice(i, i + n));
  return out;
}

/** Of one board's fights, the one that did it with the most health left; else the longest. */
const bestOf = (fs: readonly Fight[], did: (f: Fight) => boolean): Fight =>
  [...fs].sort((a, b) => Number(did(b)) - Number(did(a)) || Number(b.end !== "lost") - Number(a.end !== "lost") || (b.hp.at(-1) ?? 0) - (a.hp.at(-1) ?? 0) || b.turns - a.turns)[0]!;

function numbersOf(fs: readonly Fight[]): Numbers {
  const m = (g: (f: Fight) => number): number => mean(fs.map(g));
  return {
    turns: m((f) => f.turns),
    lost: m((f) => lossRate(f, SETUP) * f.maxHp),
    acted: mean(fs.filter((f) => f.foeTurns > 0).map((f) => f.acted / f.foeTurns)),
    swung: m((f) => f.swung / Math.max(1, f.turns)),
    healed: m((f) => f.healed / Math.max(1, f.turns)),
    early: m(early),
    late: m(late),
    plays: m((f) => Math.max(0, ...f.plays)),
    died: m((f) => (f.end === "lost" ? 1 : 0)),
  };
}

/** Boards a pair found is watched on. */
const WATCHED = 12;

async function decide(found: readonly Found[], long: readonly Board[], short: readonly Board[], all: readonly (readonly Fight[])[], wanted: readonly (readonly string[])[], play: Play): Promise<Found[]> {
  const boardsFor = found.map((f): Board[] => {
    const fs = all[wanted.findIndex((p) => keyOf(p) === keyOf(f.pair))]!;
    const [boards, whos, from] = f.kind === "once" ? [short, 2, long.length * THINKERS.length] : [long, THINKERS.length, 0];
    const did = f.kind === "once" ? wonAtOnce : (x: Fight): boolean => kindShown(x) !== null;
    const hits = boards.filter((_, i) => fs.slice(from + i * whos, from + (i + 1) * whos).some(did));
    const step = Math.max(1, hits.length / WATCHED);
    return Array.from({ length: Math.min(WATCHED, hits.length) }, (_, i) => hits[Math.floor(i * step)]!);
  });
  const watched = await play("watch", found.map((f, i): Unit => ({ pair: f.pair, jobs: boardsFor[i]!.map((board): FightJob => ({ things: f.pair, board, who: f.who, watch: true })) })));
  const rotes = watched.map((fs): Rote => {
    const out: Record<string, [number, number]> = {};
    for (const f of fs) {
      for (const [k, [d, o]] of Object.entries(f.acts ?? {})) {
        const c = (out[k] ??= [0, 0]);
        c[0] += d;
        c[1] += o;
      }
    }
    return out;
  });
  const blind = await play("rote", found.map((f, i): Unit => ({ pair: f.pair, jobs: boardsFor[i]!.flatMap((board): FightJob[] => [{ things: f.pair, board, who: "rote", rote: rotes[i]! }, { things: f.pair, board, who: "careless" }]) })));
  return found.map((f, i): Found => {
    const did = f.kind === "once" ? wonAtOnce : (x: Fight): boolean => kindShown(x) !== null;
    const share = (fs: readonly Fight[]): Share => ({ did: fs.filter(did).length, of: fs.length });
    const [thinking, rote, careless] = [share(watched[i]!), share(blind[i]!.filter((_, k) => k % 2 === 0)), share(blind[i]!.filter((_, k) => k % 2 === 1))];
    const turns = watched[i]!.flatMap((x) => (x.log ?? []).map((t, n, log) => ({ ...t, before: log[n - 1]?.did })));
    const after = turns.filter((t) => t.before !== undefined);
    const kinds = new Map<string, number>();
    for (const t of turns) for (const k of new Set(t.did)) kinds.set(k, (kinds.get(k) ?? 0) + 1);
    const middle = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
    return {
      ...f,
      decides: {
        thinking, rote, careless,
        same: mean(after.map((t) => ([...t.did].sort().join("|") === [...t.before!].sort().join("|") ? 1 : 0))),
        good: middle(turns.filter((t) => t.ways > 0).map((t) => t.good)),
        ways: middle(turns.filter((t) => t.ways > 0).map((t) => t.ways)),
        kinds: [...kinds.values()].filter((n) => n >= turns.length / 10).length,
        // As well without a thought as with one, but for one board in ten.
        itself: thinking.of > 0 && Math.max(rote.did, careless.did) >= thinking.did - Math.max(1, Math.round(0.1 * thinking.of)) && Math.max(part(rote), part(careless)) >= 0.7,
      },
    };
  });
}
