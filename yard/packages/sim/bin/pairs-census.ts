// A census of pairs: every two things a run can own together, tried in fights with one foe and at the bosses, for the
// pairs that TOGETHER do what neither does alone on the same board. A person finds such a pair in an evening; a table that
// prices one thing at a time never shows it. Three kinds are looked for, and nothing else:
//
//   lock      nothing is lost, however long the fight takes: the foe hardly acts, or all it does comes to nothing
//   once      the fight is won in a turn or two
//   forever   something grows or comes back without end (health, damage, plays), so that the fight cannot be lost
//
// It goes in rounds, each with fewer pairs and more fights. A lock is looked for on LONG boards: the foe with a few times its
// health, so that an ordinary pair is beaten and a lock still stands. A win at once is looked for at the foe's own health.
//
//   every     every pair, one fight in the starting deck, both things in the first hand
//   usual     those that stood out over what each of their things does alone, one fight in a deck runs come to hold
//   more      the best of those on two more shuffles of both
//   second    the few hundred that stand out then, on more boards, two players
//   again     the better of them on more still
//   third     the last few dozen at every boss and every hard fight with one foe, three players
//   fourth    the twenty furthest ahead on as many boards again, and each of their things alone on all of them
//
// The things that do it alone are named once and not in their pairs.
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
  /** The share of all pairs looked for among those that go on into a usual deck; the same pair is found by several measures, so about two thirds of it do. */
  readonly usual: number;
  readonly more: number;
  readonly second: number;
  readonly again: number;
  readonly third: number;
  readonly fourth: number;
};
export const SIZES: Sizes = { shuffles: 2, usual: 0.5, more: 1500, second: 320, again: 120, third: 48, fourth: 20 };

/** Plays units of one round and gives their fights in order. */
export type Play = (round: string, units: readonly Unit[]) => Promise<readonly (readonly Fight[])[]>;

export type Setting = {
  readonly things: readonly Thing[];
  /** Only the pairs with one of these things in them: for a build in which these are what changed. */
  readonly having?: readonly string[];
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
  /** Means over the boards on which it did it; of the damage, the middle one. */
  readonly numbers: Numbers;
  /** The same of its things alone, on those boards: the better of the two each time. */
  readonly without: Numbers;
  readonly who: Who;
  readonly decides: Decides | null;
  /** The boards it did it on. */
  readonly on: readonly Board[];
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
  /** Health gone by the fight's end. */
  readonly cost: number;
};

export type Decides = {
  /** The share of boards on which it did it: thinking, by rote, and with any act at all. */
  readonly thinking: Share;
  readonly rote: Share;
  readonly careless: Share;
  /** The same with the shuffle as it falls: the pair is not dealt into the first hand. */
  readonly drawn: { readonly thinking: Share; readonly rote: Share; readonly careless: Share };
  /** The share of turns that did what the turn before did, and that share with nothing added. */
  readonly same: number;
  readonly plainSame: number;
  /** In the middle turn, ways to play it that end as good as the best, of those searched. */
  readonly good: number;
  readonly ways: number;
  /** Kinds of act done in a turn or more of ten. */
  readonly kinds: number;
  readonly itself: boolean;
};

/** A pair that did it too seldom for the lists: the boards of one deck it did it on, and the better of its things alone there. */
export type Near = { readonly pair: readonly string[]; readonly kind: "lock" | "once"; readonly start: boolean; readonly share: Share; readonly alone: Share };

export type CensusResult = {
  readonly pairs: number;
  readonly near: readonly Near[];
  /** With nothing added: the long boards on which each deck lost nothing, and those won at once. */
  readonly none?: Readonly<Record<"lock" | "once", { readonly start: Share; readonly usual: Share }>>;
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
  const without = withoutEnd(f);
  if (without !== null) return "forever";
  return held(f) && f.turns >= 5 && f.foeTurns > 0 ? "lock" : null;
}
/** What came back or grew without end in a fight. */
function withoutEnd(f: Fight): "plays" | "damage" | "health" | null {
  if (f.end !== "lost" && Math.max(0, ...f.plays) >= ENDLESS) return "plays";
  if (f.end === "won" && grows(f)) return "damage";
  if (!held(f) || f.turns < 5) return null;
  // Blows land, and as much health comes back.
  const gone = f.hp0 + f.healed - f.hp.at(-1)!;
  return f.healed >= 0.2 * f.maxHp && f.healed >= 0.5 * gone ? "health" : null;
}
/** How much more its damage must grow than its things' alone: in some games every deck's does. */
const GROWN = 1.5;

/** Turns in which a fight at the foe's own health is won "at once". */
export const AT_ONCE = 2;
const wonAtOnce = (f: Fight): boolean => f.end === "won" && f.turns <= AT_ONCE;
/** Whether a fight did what its pair is listed for. */
export const didIt = (kind: Kind, f: Fight): boolean => (kind === "once" ? wonAtOnce(f) : kindShown(f) !== null);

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

/** Every two things, and each card with a second copy of itself; of those with one of `having` in them, if given. */
export function pairsOf(things: readonly Thing[], having?: readonly string[]): string[][] {
  const out: string[][] = [];
  things.forEach((a, i) => {
    if (a.kind === "card") out.push([a.key, a.key]);
    for (const b of things.slice(i + 1)) out.push([a.key, b.key]);
  });
  return having === undefined ? out : out.filter((p) => p.some((k) => having.includes(k)));
}

// ---- the rounds -----------------------------------------------------------------------------------------------------

/** The first round's two boards. */
const BOTH = [0, 1] as const;
/** Of the first round's two boards: the turns played, and the turn a pair is let go after that lost by then as much as its better thing alone and hit no harder. */
const TURNS = [8, 5] as const;
const QUIT = [4, 3] as const;
/** Seconds of one processor. */
const DEAR = 3600;
const THINKERS: readonly Who[] = ["quick", "patient", "eager"];
const QUICKER: readonly Who[] = ["quick", "eager"];
/** A fight at the foe's own health, for a win at once. */
const real = { long: 1, turns: AT_ONCE } as const;

export async function census(s: Setting, play: Play): Promise<CensusResult> {
  const sizes = s.sizes ?? SIZES;
  const say = s.say ?? (() => {});
  const fights = fightsOf(s.cases);
  const seedOf = (k: number): number => 1000 * (s.salt + 1) + k;
  const healthIn = (act: number): number => s.health[act] ?? 0.8;

  // Two of the usual decks of an act, others with other shuffles.
  const usualAt = (act: number, on = 0): number[] => {
    const all = s.usual.flatMap((u, i) => (u.act === act ? [i] : []));
    const from = all.length === 0 ? 0 : (s.salt * 7 + on) % all.length;
    return [...all.slice(from), ...all.slice(0, from)].filter((_, i) => i % Math.max(1, Math.floor(all.length / 2)) === 0).slice(0, 2);
  };
  const first = fights.filter((c) => c.act <= 2);
  const base = [
    ...first.flatMap((c) => (["start", ...usualAt(c.act)] as const).map((b) => ({ c, b }))),
    ...fights.filter((c) => c.act > 2 && c.tier === "boss").flatMap((c) => usualAt(c.act).map((b) => ({ c, b }))),
  ].map(({ c, b }): Board => ({ case: c.id, act: c.act, base: b, seed: 0, health: 1, long: LONG, turns: 8 }));
  const bareUnit = (b: Board): Unit => ({ pair: [], jobs: [0, 1, 2, 3].map((k) => ({ things: [], board: { ...b, seed: seedOf(k) }, who: "quick" })) });
  const bare = await play("bare", base.map(bareUnit));
  // A deck that is done with such foes before the turns are out is given longer ones: none of its fights would tell how long a pair holds.
  const least = new Map<Board["base"], number>();
  for (const [i, b] of base.entries()) {
    const fs = bare[i]!;
    if (fs.filter((f) => f.end === "won").length * 2 > fs.length) least.set(b.base, Math.max(least.get(b.base) ?? 0, Math.round(18 * mean(fs.map((f) => total(f.dealt) / f.turns)))));
  }
  const lengthen = (b: Board): Board => (b.long === 1 || !least.has(b.base) ? b : { ...b, least: least.get(b.base)! });
  const longer = base.filter((b) => least.has(b.base));
  const again = new Map((await play("bare", longer.map((b) => bareUnit(lengthen(b))))).map((fs, i) => [longer[i]!, fs]));
  // The two boards every pair is tried on: one where the starting deck slowly dies, early, and one where a usual deck does.
  const worth = base.map((b, i) => ({ b, fs: again.get(b) ?? bare[i]! })).filter((x) => x.b.act <= 2)
    .map(({ b, fs }) => ({ board: lengthen(b), rate: mean(fs.map((f) => lossRate(f))), long: mean(fs.map((f) => f.turns)) / b.turns }));
  const good = (w: (typeof worth)[number]): number => w.rate * Math.min(1, w.long / 0.7) ** 2;
  const bySlow = [...worth].sort((x, y) => good(y) - good(x));
  const most = Math.max(...first.map((c) => c.act));
  const usualOnes = bySlow.filter((w) => w.board.base !== "start");
  const screens = [
    bySlow.find((w) => w.board.base === "start" && w.board.act === 1) ?? bySlow.find((w) => w.board.base === "start"),
    usualOnes.find((w) => w.board.act === most && w.rate >= 0.05) ?? usualOnes[0] ?? bySlow.find((w) => w.board.base === "start" && w.board.act === most),
  ].filter((w) => w !== undefined);
  if (screens.length < 2) throw new Error("the game has no fight with one foe and no boss in its first two acts");
  say(`tried in ${screens.map((x) => `${x.board.case} (${x.board.base === "start" ? "the starting deck" : "a usual deck"} loses ${Math.round(100 * x.rate)}% of its health a turn there)`).join(" and ")}`);

  // How dear the first round would be, by what a turn cost just now: past an hour of one processor it is searched thinner.
  const pairs = pairsOf(s.things, s.having);
  // Of a few pairs no larger a share goes on than of all.
  const atMost = (n: number, share: number): number => (s.having === undefined ? n : Math.min(n, Math.ceil(share * pairs.length)));
  const bareFights = bare.flat();
  const dear = pairs.length * 5 * (total(bareFights.map((f) => f.seconds)) / Math.max(1, total(bareFights.map((f) => f.turns)))) > DEAR;
  // Every thing alone on both boards, then every pair. In the starting deck whatever is tried is played
  // first, so that a card a search thinks little of is seen at work; a usual deck's turns are dearer, so there are fewer.
  const tries = (things: readonly string[], on: readonly number[], shuffles: readonly number[], quit?: (i: number) => FightJob["quit"]): FightJob[] =>
    shuffles.flatMap((k) => on.map((i): FightJob => {
      const q = quit?.(i);
      return { things, board: { ...screens[i]!.board, seed: seedOf(10 + k), dealt: true, turns: TURNS[i]! }, who: i === 0 ? "eager" : "quick", fast: dear ? "thin" : true, ...(q === undefined ? {} : { quit: q }) };
    }));
  const keys = s.things.map((t) => t.key);
  const ones = await play("alone", keys.map((k): Unit => ({ pair: [k], jobs: tries([k], BOTH, [0, 1, 2, 3]) })));
  type Seen = { readonly rate: number; readonly burst: number; readonly late: number; readonly plays: number; readonly lost: number; readonly dealt: number };
  /** What a thing's or a pair's fights on one board showed. */
  const seen = (mine: readonly Fight[], i: number): Seen => {
    return { rate: mean(mine.map((f) => lossRate(f))), burst: mean(mine.map(burst)), late: mean(mine.map((f) => late(f) / Math.max(1, f.foe))), plays: mean(mine.map((f) => Math.max(0, ...f.plays))), lost: mean(mine.map((f) => f.hp0 - (f.hp[QUIT[i]! - 1] ?? (f.end === "lost" ? 0 : f.hp.at(-1)!)))), dealt: mean(mine.map((f) => f.dealt.slice(0, QUIT[i]!).reduce((x, y) => x + y, 0))) };
  };
  const quitOf = (pair: readonly string[]) => (i: number): FightJob["quit"] => {
    const both = pair.map((k) => alone.get(k)![i]!);
    const lost = Math.round(0.75 * Math.min(...both.map((b) => b.lost)));
    return lost < 4 ? undefined : { turn: QUIT[i]!, lost, dealt: Math.round(1.25 * Math.max(...both.map((b) => b.dealt))) };
  };
  const perBoard = (fs: readonly Fight[]): Fight[][] => BOTH.map((i) => fs.filter((_, k) => k % 2 === i));
  const alone = new Map(keys.map((k, i) => [k, perBoard(ones[i]!).map(seen)]));
  say(`${s.things.length} things, ${pairs.length} pairs${dear ? ", searched thinly: a turn of this game is dear" : ""}`);
  /** A pair and its fights so far, by board. */
  type Tried = { readonly pair: readonly string[]; readonly on: readonly (readonly Fight[])[] };
  // The `n` that stand out most. `lock` is the health a pair saves over its better thing alone; `stands`, that it loses
  // next to nothing where that one does lose; the others, that it hits harder at once, or late, or plays more.
  const standOut = (all: readonly Tried[], n: number): Tried[] => {
    const scored = all.map((t) => {
      const [a, b] = [alone.get(t.pair[0]!)!, alone.get(t.pair[1]!)!];
      const gap = t.on.map((fights, i) => {
        const f = seen(fights, i);
        const none = Math.max(0.01, screens[i]!.rate);
        const best = Math.min(a[i]!.rate, b[i]!.rate);
        const over = (g: (x: Seen) => number): number => g(f) - Math.max(g(a[i]!), g(b[i]!));
        return { lock: (best - f.rate) / none, stands: f.rate > 0.2 * none ? 0 : (best - f.rate) / (best + 0.15 * none), burst: over((x) => x.burst), late: over((x) => x.late), plays: over((x) => x.plays) };
      });
      const both = (g: (x: (typeof gap)[number]) => number): number => mean(gap.map(g));
      return { t, by: { lock: both((x) => x.lock), stands: Math.max(...gap.map((x) => x.stands)) + 0.5 * both((x) => x.stands), lock0: gap[0]!.lock, lock1: gap.at(-1)!.lock, burst: both((x) => x.burst), late: both((x) => x.late), plays: Math.max(...gap.map((x) => x.plays)) } };
    });
    const top = (by: keyof (typeof scored)[number]["by"], share: number): Tried[] =>
      [...scored].sort((x, y) => y.by[by] - x.by[by]).filter((x) => x.by[by] > 0).slice(0, Math.round(n * share)).map((x) => x.t);
    return [...new Set([...top("lock", 0.3), ...top("stands", 0.25), ...top("lock0", 0.1), ...top("lock1", 0.1), ...top("burst", 0.2), ...top("late", 0.12), ...top("plays", 0.05)])];
  };
  const once = await play("every", pairs.map((p): Unit => ({ pair: p, jobs: tries(p, [0], [0], quitOf(p)) })));
  // A usual deck's turns are dear: only what did the more in the starting deck is tried in one.
  const half = standOut(pairs.map((pair, i) => ({ pair, on: [once[i]!] })), Math.round(pairs.length * sizes.usual));
  const inUsual = await play("usual", half.map((t): Unit => ({ pair: t.pair, jobs: tries(t.pair, [1], [0], quitOf(t.pair)) })));
  // One shuffle is luck: those that stood out are played on two more before they are ranked again.
  const some = standOut(half.map((t, i) => ({ pair: t.pair, on: [t.on[0]!, inUsual[i]!] })), atMost(sizes.more, 0.3));
  const more = await play("more", some.map((t): Unit => ({ pair: t.pair, jobs: tries(t.pair, BOTH, [1, 2], quitOf(t.pair)) })));
  const second = standOut(some.map((t, i) => ({ pair: t.pair, on: perBoard(more[i]!).map((fs, k) => [...t.on[k]!, ...fs]) })), atMost(sizes.second, 0.1)).map((t) => t.pair);

  // Fights on long boards are left once a quarter of the health is gone since the pair stood. One of the players searches
  // wider than the others, and each a step narrower where a turn is dear.
  const longJobs = (things: readonly string[], boards: readonly Board[], whos: readonly Who[]): FightJob[] =>
    boards.flatMap((board) => whos.map((who): FightJob => {
      const fast = who === "quick" ? (dear ? true : undefined) : dear ? "thin" : true;
      return { things, board, who, ...(fast === undefined ? {} : { fast }), ...(board.long > 1 ? { let: 0.25 } : {}) };
    }));
  // Those that stood out: on the two boards and a third, by two players; then the better half on another shuffle of the three
  // and, for a win at once, at every foe of the first two acts.
  const third = bySlow.find((w) => !screens.some((x) => x.board.case === w.board.case))?.board;
  const three = [...screens.map((x) => x.board), ...(third === undefined ? [] : [third])];
  const shuffled = (b: Board, k: number): Board => ({ ...b, seed: seedOf(k), turns: 12, dealt: true });
  const atReal = ({ least: _, ...b }: Board): Board => ({ ...b, ...real });
  const at2 = three.flatMap((b, i) => (i < screens.length ? [20, 21] : [20]).map((k) => shuffled(b, k)));
  const goes: readonly Go[] = [
    { long: at2, real: at2.map(atReal) },
    // The three are slow deaths; what wins at once does so against the ordinary foes of two acts first.
    { long: three.map((b) => shuffled(b, 30)), real: first.flatMap((c) => (["start", ...usualAt(c.act).slice(0, 1)] as const).map((base, k): Board => ({ case: c.id, act: c.act, base, seed: seedOf(31 + k), health: healthIn(c.act), ...real, dealt: true }))) },
  ];
  const unitOf = (pair: readonly string[], go: number): Unit => ({ pair, jobs: [...longJobs(pair, goes[go]!.long, QUICKER), ...longJobs(pair, goes[go]!.real, QUICKER)] });
  /** What the fights of the first go, or of both, showed. */
  const read = (parts: readonly (readonly Fight[])[]): Read => {
    const by = parts.map((fs, go) => ({ go: goes[go]!, long: groups(fs.slice(0, goes[go]!.long.length * QUICKER.length), QUICKER.length), real: groups(fs.slice(goes[go]!.long.length * QUICKER.length), QUICKER.length) }));
    const long = by.flatMap((x) => x.long.map((fs, i) => ({ fs, start: x.go.long[i]!.base === "start" })));
    const stood = (start: boolean): number => mean(long.filter((x) => x.start === start).map((x) => (x.fs.some((f) => kindShown(f) !== null) ? 1 : 0)));
    return {
      start: stood(true),
      usual: stood(false),
      once: mean(by.flatMap((x) => x.real).map((g) => (g.some(wonAtOnce) ? 1 : 0))),
      rate: mean(long.map((x) => Math.min(...x.fs.map((f) => lossRate(f, SETUP))))),
      late: mean(long.map((x) => Math.max(...x.fs.map((f) => late(f) / Math.max(1, f.foe))))),
    };
  };
  say(`${second.length} pairs stand out, and are played on`);
  // Of a few pairs' things only those: the rest are in no pair that goes on.
  const keys2 = s.having === undefined ? keys : keys.filter((k) => second.some((p) => p.includes(k)));
  const singles2 = await play("alone2", keys2.map((k) => unitOf([k], 0)));
  const one2 = new Map(keys2.map((k, i) => [k, read([singles2[i]!])]));
  const none2 = read([(await play("bare2", [unitOf([], 0)]))[0]!]);
  const pairs2 = await play("second", second.map((p) => unitOf(p, 0)));
  type Ranked = { readonly pair: readonly string[]; readonly parts: readonly (readonly Fight[])[]; readonly shown: number; readonly once: number; readonly late: number; readonly rate: number };
  const rank = (pair: readonly string[], parts: Ranked["parts"], ones: ReadonlyMap<string, Read>): Ranked => {
    const x = read(parts);
    const both = pair.map((k) => ones.get(k)!);
    const over = (g: (v: Read) => number): number => g(x) - Math.max(...both.map(g));
    return { pair, parts, shown: Math.max(over((v) => v.start), over((v) => v.usual)), once: over((v) => v.once), late: over((v) => v.late), rate: (Math.min(...both.map((v) => v.rate)) - x.rate) / Math.max(0.01, none2.rate) };
  };
  /** The `n` that lead their things the most, by each measure; `least` is the lead that takes one on past the first quarter. */
  const leading = (of: readonly Ranked[], n: number, least: { readonly held: number; readonly once: number; readonly late: number }): Ranked[] => {
    const held = (x: Ranked): number => (x.shown >= 0.3 ? x.shown : 0) + 0.3 * Math.max(0, x.rate);
    const pick = (by: (x: Ranked) => number, from: number, share: number): Ranked[] => {
      const k = Math.round(n * share);
      return [...of].sort((x, y) => by(y) - by(x)).filter((x, i) => by(x) >= from || (i < k / 4 && by(x) > 0.05)).slice(0, k);
    };
    const first = new Set([...pick(held, least.held, 0.55), ...pick((x) => x.once, least.once, 0.35), ...pick((x) => x.late, least.late, 0.1)]);
    // A game full of one kind has room left by the others.
    const rest = of.filter((x) => !first.has(x) && (held(x) >= least.held || x.once >= least.once)).sort((x, y) => Math.max(held(y), y.once) - Math.max(held(x), x.once));
    return [...first, ...rest].slice(0, n);
  };
  const better = leading(second.map((pair, i) => rank(pair, [pairs2[i]!], one2)), sizes.again, { held: 0.05, once: 0.05, late: 0.05 });
  const again2 = await play("again", better.map((x) => unitOf(x.pair, 1)));
  const keys3 = keys2.filter((k) => better.some((x) => x.pair.includes(k)));
  const singles3 = await play("alone3", keys3.map((k) => unitOf([k], 1)));
  const one3 = new Map(keys3.map((k, i) => [k, read([singles2[keys2.indexOf(k)]!, singles3[i]!])]));
  // A board in three or more on which it did it and neither thing alone did, or three fifths of what is lost saved.
  const last = leading(better.map((x, i) => rank(x.pair, [...x.parts, again2[i]!], one3)), sizes.third, { held: 0.18, once: 0.12, late: 0.15 }).map((x) => x.pair);
  const strong = keys2.filter((k) => Math.max(one2.get(k)!.start, one2.get(k)!.once) >= 0.6).sort((x, y) => strength(one2.get(y)!) - strength(one2.get(x)!)).slice(0, 12);
  say(`${last.length} pairs are played everywhere, and ${strong.length} things that may do it alone`);

  // Every boss and hard fight, in the starting deck and in usual ones; the first turns of the ordinary fights as well.
  const ways: readonly Way[] = [
    { kind: "lock", whos: THINKERS, did: (f) => kindShown(f) !== null },
    { kind: "once", whos: QUICKER, did: wonAtOnce },
  ];
  /** The boards of one way, in one go or another: other shuffles and other usual decks. */
  const boardsOf = (way: Way, go: number): Board[] =>
    fights.filter((c) => way.kind === "once" || c.tier !== "normal").flatMap((c): Board[] => {
      const at = { case: c.id, act: c.act, health: healthIn(c.act), long: LONG, turns: 14, dealt: true } as const;
      const boards = [...Array.from({ length: sizes.shuffles }, (_, k): Board => ({ ...at, base: "start", seed: seedOf(40 + 20 * go + k) })), ...usualAt(c.act, go).map((u, i): Board => lengthen({ ...at, base: u, seed: seedOf(50 + 20 * go + i) }))];
      return way.kind === "once" ? boards.map(({ least: _, ...b }): Board => ({ ...b, ...real })) : boards;
    });
  const jobsOf = (things: readonly string[], way: Way, boards: readonly Board[]): FightJob[] => longJobs(things, boards, way.whos);
  const boards3 = ways.map((w) => boardsOf(w, 0));
  const tried: (readonly string[])[] = [...last, ...strong.map((k) => [k]), []];
  const all = await play("third", tried.map((pair): Unit => ({ pair, jobs: ways.flatMap((w, i) => jobsOf(pair, w, boards3[i]!)) })));
  /** A unit of the third round's fights of one way, by board. */
  const wayOf = (fs: readonly Fight[], i: number): Fight[][] => {
    const from = i === 0 ? 0 : boards3[0]!.length * ways[0]!.whos.length;
    return groups(fs.slice(from, from + boards3[i]!.length * ways[i]!.whos.length), ways[i]!.whos.length);
  };
  // A pair is judged only on foes met once both its things can be had.
  const actOf = new Map(s.things.map((t) => [t.key, t.act]));
  const met = (pair: readonly string[], b: Board): boolean => pair.every((k) => b.act >= actOf.get(k)!);
  /** On how many of the boards of a deck a thing or a pair did it. */
  const shareOn = (way: Way, by: readonly (readonly Fight[])[], boards: readonly Board[], start: boolean, pair: readonly string[]): Share => {
    const of = boards.flatMap((b, n) => ((b.base === "start") === start && met(pair, b) ? [n] : []));
    return { did: of.filter((n) => by[n]!.some(way.did)).length, of: of.length };
  };
  const DECKS = [true, false] as const;
  const plain = ways.map((_, i) => wayOf(all.at(-1)!, i));
  type Shown = { readonly pair: readonly string[]; readonly way: Way; readonly boards: readonly Board[]; readonly by: readonly (readonly Fight[])[]; readonly others: readonly (readonly (readonly Fight[])[])[] };
  const sharesOf = (x: Shown): { readonly start: Share; readonly usual: Share; readonly alone: { readonly start: Share; readonly usual: Share } } => {
    const most = (start: boolean): Share => x.others.map((o) => shareOn(x.way, o, x.boards, start, x.pair)).sort((a, b) => b.did - a.did)[0] ?? { did: 0, of: 0 };
    return { start: shareOn(x.way, x.by, x.boards, true, x.pair), usual: shareOn(x.way, x.by, x.boards, false, x.pair), alone: { start: most(true), usual: most(false) } };
  };
  const judged = (x: Shown): Found | null => {
    const { boards, by, others } = x;
    const { whos, did } = x.way;
    const { start, usual, alone: { start: start1, usual: usual1 } } = sharesOf(x);
    // In one deck or the other: a quarter of all fights more than with the better thing alone, and surely more.
    const over = (a: Share, b: Share): boolean => part(a) - part(b) >= 0.25 && low(a) - part(b) >= 0.1;
    // A thing is alone in the starting deck only: a usual deck may hold what it goes with.
    if (others.length === 0 ? low(start) < 0.5 : !over(start, start1) && !over(usual, usual1)) return null;
    const hits = boards.flatMap((b, n) => (met(x.pair, b) && by[n]!.some(did) ? [n] : []));
    const good = hits.map((n) => bestOf(by[n]!, did));
    const cases = [...new Set(boards.filter((b) => met(x.pair, b)).map((b) => b.case))];
    const inCase = (c: string): boolean => {
      const ns = boards.flatMap((b, n) => (b.case === c ? [n] : []));
      return ns.filter((n) => hits.includes(n)).length * 2 >= ns.length;
    };
    const times = (i: number): number => hits.filter((n) => did(by[n]![i]!)).length;
    const numbers = numbersOf(good);
    const theirsAlone = numbersOf(hits.map((n) => bestOf(others.flatMap((o) => o[n]!), did)).filter((f) => f !== undefined));
    const growth = (m: Numbers): number => m.late / Math.max(1, m.early);
    const grown = others.length === 0 || growth(numbers) >= GROWN * growth(theirsAlone);
    const mostly = (is: (f: Fight) => boolean): boolean => good.filter(is).length * 2 > good.length;
    const unending = mostly((f) => { const w = withoutEnd(f); return w !== null && (w !== "damage" || grown); });
    // Its damage grows as every deck's here does, and it loses health all the while: that is no doing of the pair.
    if (x.way.kind !== "once" && !unending && !mostly(held)) return null;
    return {
      pair: x.pair,
      kind: x.way.kind === "once" ? "once" : unending ? "forever" : "lock",
      start, usual, alone: { start: start1, usual: usual1 },
      foes: cases.filter(inCase), tried: cases,
      numbers, without: theirsAlone,
      who: whos[whos.map((_, i) => i).sort((i, j) => times(j) - times(i))[0]!]!,
      decides: null,
      on: hits.map((n) => boards[n]!),
    };
  };
  const judge = (xs: readonly Shown[]): Found[] => xs.flatMap((x) => judged(x) ?? []).sort((a, b) => sure(b) - sure(a));
  const onesShown = strong.map((k, i): Shown => {
    const of = ways.map((way, w): Shown => ({ pair: [k], way, boards: boards3[w]!, by: wayOf(all[last.length + i]!, w), others: [] }));
    const at = (x: Shown): number => low(shareOn(x.way, x.by, x.boards, true, x.pair));
    return of.sort((x, y) => at(y) - at(x))[0]!;
  });
  const alones = judge(onesShown);
  const byThemselves = new Set(alones.flatMap((f) => f.pair));
  // The pairs that did it the most oftener than the same decks with nothing added, each in the way it did, go on to as many
  // boards again, with their things alone beside them on every board.
  const ahead = last
    .flatMap((pair, i) => (pair.some((k) => byThemselves.has(k)) ? [] : [ways.map((way, w) => ({ pair, w, way, by: wayOf(all[i]!, w) }))]))
    .map((both) => both
      .map((x) => ({ ...x, oftener: Math.max(...DECKS.map((start) => part(shareOn(x.way, x.by, boards3[x.w]!, start, x.pair)) - part(shareOn(x.way, plain[x.w]!, boards3[x.w]!, start, x.pair)))) }))
      .sort((x, y) => y.oftener - x.oftener)[0]!)
    .filter((x) => x.oftener >= 0.15)
    .sort((x, y) => y.oftener - x.oftener)
    .slice(0, sizes.fourth);
  const boards4 = ways.map((w) => boardsOf(w, 1));
  const fourth = await play("fourth", ahead.map((x): Unit => ({ pair: x.pair, jobs: jobsOf(x.pair, x.way, boards4[x.w]!) })));
  const boards = ways.map((_, i) => [...boards3[i]!, ...boards4[i]!]);
  const ones4 = distinct(ahead.flatMap((x) => x.pair.map((k) => [k, String(x.w)])));
  const theirs = await play("without", ones4.map(([k, w]): Unit => ({ pair: [k!], jobs: jobsOf([k!], ways[Number(w)]!, boards[Number(w)]!) })));
  const byThing = new Map(ones4.map(([k, w], i) => [`${k} ${w}`, groups(theirs[i]!, ways[Number(w)]!.whos.length)]));
  const pairsShown = ahead.map((x, i): Shown => ({ pair: x.pair, way: x.way, boards: boards[x.w]!, by: [...x.by, ...groups(fourth[i]!, x.way.whos.length)], others: [...new Set(x.pair)].map((k) => byThing.get(`${k} ${x.w}`)!) }));
  const found = judge(pairsShown);
  // What came nearest to the lists: in the deck where it did it most oftener than the better of its things.
  const near = pairsShown
    .filter((x) => !found.some((f) => f.pair === x.pair))
    .map((x): Near => {
      const { start, usual, alone } = sharesOf(x);
      const better = part(start) - part(alone.start) >= part(usual) - part(alone.usual);
      return { pair: x.pair, kind: x.way.kind, start: better, share: better ? start : usual, alone: better ? alone.start : alone.usual };
    })
    .filter((x) => part(x.share) - part(x.alone) >= 0.1)
    .sort((x, y) => part(y.share) - part(y.alone) - part(x.share) + part(x.alone))
    .slice(0, 5);
  say(`${found.length} pairs do it together, ${alones.length} things alone; now each by rote`);
  const bareDoes = (i: number) => ({ start: shareOn(ways[i]!, plain[i]!, boards3[i]!, true, []), usual: shareOn(ways[i]!, plain[i]!, boards3[i]!, false, []) });
  const decided = await decide([...alones, ...found], play);
  return { pairs: pairs.length, alone: decided.slice(0, alones.length), found: decided.slice(alones.length), near, none: { lock: bareDoes(0), once: bareDoes(1) } };
}

/** Boards of one go: long ones for a lock, the foe's own health for a win at once. */
type Go = { readonly long: readonly Board[]; readonly real: readonly Board[] };
type Read = { /** The share of the boards it stood on, with the starting deck and with usual ones. */ readonly start: number; readonly usual: number; readonly once: number; readonly rate: number; readonly late: number };
/** One way to have done it: who plays the boards it is asked on, and what counts. */
type Way = { readonly kind: "lock" | "once"; readonly whos: readonly Who[]; readonly did: (f: Fight) => boolean };

const middle = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
const total = (xs: readonly number[]): number => xs.reduce((a, x) => a + x, 0);
const strength = (x: Read): number => x.start + x.once;
const part = (s: Share): number => (s.of === 0 ? 0 : s.did / s.of);
/** The low end of the 95% interval of a share. */
export function low({ did, of }: Share): number {
  if (of === 0) return 0;
  const z = 1.96;
  const p = did / of;
  return (p + (z * z) / (2 * of) - z * Math.sqrt((p * (1 - p)) / of + (z * z) / (4 * of * of))) / (1 + (z * z) / of);
}
/** The high end of it. */
export const high = ({ did, of }: Share): number => 1 - low({ did: of - did, of });
/** How sure a pair found is: the low end of its share over all boards, less its better thing's. */
export const sure = (f: Found): number => low({ did: f.start.did + f.usual.did, of: f.start.of + f.usual.of }) - part({ did: f.alone.start.did + f.alone.usual.did, of: f.alone.start.of + f.alone.usual.of });

function distinct(pairs: readonly (readonly string[])[]): string[][] {
  const out = new Map<string, string[]>();
  for (const p of pairs) if (!out.has(keyOf(p))) out.set(keyOf(p), [...p]);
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
    early: middle(fs.map(early)),
    late: middle(fs.map(late)),
    plays: m((f) => Math.max(0, ...f.plays)),
    died: m((f) => (f.end === "lost" ? 1 : 0)),
    cost: m((f) => f.hp0 - (f.end === "lost" ? 0 : f.hp.at(-1)!)),
  };
}

/** Boards a pair found is watched on. */
const WATCHED = 12;

/** Whether anything is left to decide: watched where it does it, then played by rote and carelessly there, and on the same boards as the shuffle deals them. */
async function decide(found: readonly Found[], play: Play): Promise<Found[]> {
  const didOf = (f: Found) => (x: Fight): boolean => didIt(f.kind, x);
  const dealt = found.map((f): Board[] => {
    const step = Math.max(1, f.on.length / WATCHED);
    return Array.from({ length: Math.min(WATCHED, f.on.length) }, (_, i) => f.on[Math.floor(i * step)]!);
  });
  const drawn = dealt.map((bs) => bs.map(({ dealt: _, ...b }): Board => b));
  const jobs = (f: Found, boards: readonly Board[], more: Partial<FightJob> & { readonly who: Who }): FightJob[] => boards.map((board) => ({ things: f.pair, board, ...more }));
  const watched = await play("watch", found.map((f, i): Unit => ({ pair: f.pair, jobs: [...jobs(f, dealt[i]!, { who: f.who, watch: true }), ...jobs(f, drawn[i]!, { who: f.who }), ...dealt[i]!.map((board): FightJob => ({ things: [], board, who: f.who, watch: true }))] })));
  const rotes = watched.map((fs, i): Rote => {
    const out: Record<string, [number, number]> = {};
    for (const f of fs.slice(0, dealt[i]!.length)) {
      for (const [k, [d, o]] of Object.entries(f.acts ?? {})) {
        const c = (out[k] ??= [0, 0]);
        c[0] += d;
        c[1] += o;
      }
    }
    return out;
  });
  const blind = await play("rote", found.map((f, i): Unit => {
    const both = [...dealt[i]!, ...drawn[i]!];
    return { pair: f.pair, jobs: [...jobs(f, both, { who: "rote", rote: rotes[i]! }), ...jobs(f, both, { who: "careless" })] };
  }));
  return found.map((f, i): Found => {
    const n = dealt[i]!.length;
    const share = (fs: readonly Fight[]): Share => ({ did: fs.filter(didOf(f)).length, of: fs.length });
    const [thinking, thinkingDrawn] = [share(watched[i]!.slice(0, n)), share(watched[i]!.slice(n, 2 * n))];
    const [rote, roteDrawn, careless, carelessDrawn] = [0, 1, 2, 3].map((k) => share(blind[i]!.slice(k * n, (k + 1) * n))) as [Share, Share, Share, Share];
    const turnsOf = (fs: readonly Fight[]) => fs.flatMap((x) => (x.log ?? []).map((t, k, log) => ({ ...t, before: log[k - 1]?.did })));
    const sameIn = (ts: ReturnType<typeof turnsOf>): number => mean(ts.filter((t) => t.before !== undefined).map((t) => ([...t.did].sort().join("|") === [...t.before!].sort().join("|") ? 1 : 0)));
    const turns = turnsOf(watched[i]!.slice(0, n));
    const [same, plainSame] = [sameIn(turns), sameIn(turnsOf(watched[i]!.slice(2 * n)))];
    const kinds = new Map<string, number>();
    for (const t of turns) for (const k of new Set(t.did)) kinds.set(k, (kinds.get(k) ?? 0) + 1);
    // As well without a thought as with one, but for one board in ten; or the same turn over and over.
    const asWell = (blindly: Share, drawnBlindly: Share): boolean =>
      part(blindly) >= 0.75 && blindly.did + drawnBlindly.did >= 0.9 * (thinking.did + thinkingDrawn.did) && (f.kind !== "once" || part(drawnBlindly) >= 0.75);
    return {
      ...f,
      decides: {
        thinking, rote, careless, drawn: { thinking: thinkingDrawn, rote: roteDrawn, careless: carelessDrawn },
        same, plainSame,
        good: middle(turns.filter((t) => t.ways > 0).map((t) => t.good)),
        ways: middle(turns.filter((t) => t.ways > 0).map((t) => t.ways)),
        kinds: [...kinds.values()].filter((k) => k >= turns.length / 10).length,
        itself: asWell(rote, roteDrawn) || asWell(careless, carelessDrawn) || (f.kind !== "once" && same >= 0.5 && same >= plainSame + 0.2),
      },
    };
  });
}
