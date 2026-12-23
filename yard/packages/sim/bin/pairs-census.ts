// A census of pairs: every two things a run can own together, tried in fights with one foe and at the bosses, for the
// pairs that TOGETHER do what neither does alone on the same board. A person finds such a pair in an evening; a table that
// prices one thing at a time never shows it. Four kinds are looked for, and nothing else:
//
//   lock      once it stands hardly anything is lost, however long the fight takes, and it stands before a quarter of the
//             health is gone: the foe hardly acts, or all it does comes to nothing
//   forever   the same, because health comes back as fast as it goes, or a turn's plays never run out
//   once      the fight is won in a turn or two
//   grows     damage or plays grow without end and that wins, whatever health it costs: this fight can be lost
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
//   fourth    those ahead of the same decks with nothing added on as many boards again, and each of their things alone on
//             all of them
//
// The things that do it alone are named once and not in their pairs.
//
// A strong pair is no fault. The one worth a change is a pair with which the same act is right every turn. So each pair
// found is played on boards that were drawn beforehand and that no round before has seen (`fresh`), won or lost: by
// thinking, by rote (always the same order, whatever the foe is about to do), and carelessly (any act there is). One that
// does as well without a thought PLAYS ITSELF. This file plans the rounds and judges the fights; the fights are played on
// the build itself (pairs-play.ts), the page is pairs-page.ts.

import type { Board, CaseSeen, Fight, FightJob, Rote, Thing, TurnSeen, Who } from "./pairs-play.ts";
import type { Unit } from "./pairs-worker.ts";

export type Kind = "lock" | "forever" | "once" | "grows";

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
export const SIZES: Sizes = { shuffles: 2, usual: 0.5, more: 1500, second: 320, again: 120, third: 48, fourth: 48 };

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
  readonly alone: ByDeck;
  /** The same by the act of the fight. */
  readonly acts: readonly (ByDeck & { readonly act: number })[];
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
export type ByDeck = { readonly start: Share; readonly usual: Share };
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
  /** Health gone by the fight's end, from its first turn on; the most that went in any one; and the most there can be. */
  readonly cost: number;
  readonly worst: number;
  readonly full: number;
};

/** What the boards drawn beforehand showed, the pair in the first hand but for `falls`. All but rote and careless are one thinking player's. */
export type Decides = {
  readonly thinking: ByDeck;
  readonly rote: ByDeck;
  readonly careless: ByDeck;
  /** With the better of its things alone; with nothing added. */
  readonly alone: ByDeck;
  readonly none: ByDeck;
  /** Thinking, with the shuffle as it falls. */
  readonly falls: ByDeck;
  /** Of the fights that did it, the share of turns that did what the turn before did; and that share with nothing added. */
  readonly same: number;
  readonly plainSame: number;
  readonly itself: boolean;
};

/** A pair that did it too seldom for the lists: the boards of one deck it did it on, and the better of its things alone there. */
export type Near = { readonly pair: readonly string[]; readonly kind: "lock" | "once"; readonly start: boolean; readonly share: Share; readonly alone: Share };

export type CensusResult = {
  readonly pairs: number;
  readonly near: readonly Near[];
  /** With nothing added: the long boards on which each deck lost nothing, and those won at once. */
  readonly none?: Readonly<Record<"lock" | "once", ByDeck>>;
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

/** What a lock may cost, of the most health there can be: from the first turn on, and of that after the set-up. */
const COST = 0.25;
const SCRATCH = 0.05;
const held = (f: Fight): boolean => {
  if (f.end === "lost") return false;
  const [stood, now] = [f.hp[Math.min(SETUP, f.turns) - 1] ?? f.hp0, f.hp.at(-1)!];
  return stood - now <= SCRATCH * f.maxHp && f.hp0 - now <= COST * f.maxHp;
};
const endless = (f: Fight): boolean => Math.max(0, ...f.plays) >= ENDLESS;
const grew = (f: Fight): boolean => f.end !== "lost" && (endless(f) || (f.end === "won" && f.turns >= 6 && late(f) >= 2 * Math.max(1, early(f))));

/** What a fight on a LONG board shows, or null. A fight won in its first turns says nothing of how long a pair holds. */
export function kindShown(f: Fight): "lock" | "forever" | "grows" | null {
  if (!held(f) || f.turns < 5 || f.foeTurns === 0) return grew(f) ? "grows" : null;
  // Blows land, and as much health comes back.
  const gone = f.hp0 + f.healed - f.hp.at(-1)!;
  return endless(f) || (f.healed >= 0.2 * f.maxHp && f.healed >= 0.5 * gone) ? "forever" : "lock";
}
/** How much more its damage must grow than its things' alone: in some games every deck's does. */
export const GROWN = 1.5;
export const growth = (m: Numbers): number => m.late / Math.max(1, m.early);

/** Turns in which a fight at the foe's own health is won "at once". */
export const AT_ONCE = 2;
const wonAtOnce = (f: Fight): boolean => f.end === "won" && f.turns <= AT_ONCE;
/** Whether a fight did what its pair is listed for. */
export function didIt(kind: Kind, f: Fight): boolean {
  if (kind === "once") return wonAtOnce(f);
  if (kind === "grows") return grew(f);
  const shown = kindShown(f);
  return shown === "lock" || shown === "forever";
}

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

/** The two fields of the last rounds: the foe made longer, and at its own health. */
const FIELDS = [{ long: true, whos: THINKERS }, { long: false, whos: QUICKER }] as const;
type Field = 0 | 1;
/** What counts on each; the first that a pair is found by names it. */
type Way = { readonly kind: "lock" | "once" | "grows"; readonly field: Field };
const WAYS: readonly Way[] = [{ kind: "lock", field: 0 }, { kind: "once", field: 1 }, { kind: "grows", field: 0 }];
const waysOn = (field: Field): readonly Way[] => WAYS.filter((w) => w.field === field);
const fieldOf = (kind: Kind): Field => (kind === "once" ? 1 : 0);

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
  /** The boards of one field, in one go or another: other shuffles and other usual decks. */
  const boardsOf = (field: Field, go: number): Board[] =>
    fights.filter((c) => !FIELDS[field].long || c.tier !== "normal").flatMap((c): Board[] => {
      const at = { case: c.id, act: c.act, health: healthIn(c.act), long: LONG, turns: 14, dealt: true } as const;
      const boards = [...Array.from({ length: sizes.shuffles }, (_, k): Board => ({ ...at, base: "start", seed: seedOf(40 + 20 * go + k) })), ...usualAt(c.act, go).map((u, i): Board => lengthen({ ...at, base: u, seed: seedOf(50 + 20 * go + i) }))];
      return FIELDS[field].long ? boards : boards.map(atReal);
    });
  const jobsOf = (things: readonly string[], field: Field, boards: readonly Board[]): FightJob[] => longJobs(things, boards, FIELDS[field].whos);
  const boards3 = ([0, 1] as const).map((field) => boardsOf(field, 0));
  const tried: (readonly string[])[] = [...last, ...strong.map((k) => [k]), []];
  const all = await play("third", tried.map((pair): Unit => ({ pair, jobs: ([0, 1] as const).flatMap((field) => jobsOf(pair, field, boards3[field]!)) })));
  /** A unit of the third round's fights on one field, by board. */
  const on = (fs: readonly Fight[], field: Field): Fight[][] => {
    const from = field === 0 ? 0 : boards3[0]!.length * FIELDS[0].whos.length;
    return groups(fs.slice(from, from + boards3[field]!.length * FIELDS[field].whos.length), FIELDS[field].whos.length);
  };
  // A pair is judged only on foes met once both its things can be had.
  const actOf = new Map(s.things.map((t) => [t.key, t.act]));
  const met = (pair: readonly string[], b: Board): boolean => pair.every((k) => b.act >= actOf.get(k)!);
  /** On how many of the boards of a deck (in one act, if given) a thing or a pair did it. */
  const shareOn = (kind: Kind, by: readonly (readonly Fight[])[], boards: readonly Board[], start: boolean, pair: readonly string[], act?: number): Share => {
    const of = boards.flatMap((b, n) => ((b.base === "start") === start && met(pair, b) && (act === undefined || b.act === act) ? [n] : []));
    return { did: of.filter((n) => by[n]!.some((f) => didIt(kind, f))).length, of: of.length };
  };
  const plain = ([0, 1] as const).map((field) => on(all.at(-1)!, field));
  type Shown = { readonly pair: readonly string[]; readonly field: Field; readonly boards: readonly Board[]; readonly by: readonly (readonly Fight[])[]; readonly others: readonly (readonly (readonly Fight[])[])[] };
  const sharesOf = (x: Shown, kind: Kind, act?: number): ByDeck & { readonly alone: ByDeck } => {
    const most = (start: boolean): Share => x.others.map((o) => shareOn(kind, o, x.boards, start, x.pair, act)).sort((a, b) => b.did - a.did)[0] ?? { did: 0, of: 0 };
    return { start: shareOn(kind, x.by, x.boards, true, x.pair, act), usual: shareOn(kind, x.by, x.boards, false, x.pair, act), alone: { start: most(true), usual: most(false) } };
  };
  const judged = (x: Shown, kind: Way["kind"]): Found | null => {
    const { boards, by, others } = x;
    const { whos } = FIELDS[x.field];
    const did = (f: Fight): boolean => didIt(kind, f);
    const { start, usual, alone } = sharesOf(x, kind);
    // In one deck or the other: a quarter of all fights more than with the better thing alone, and surely more.
    const over = (a: Share, b: Share): boolean => part(a) - part(b) >= 0.25 && low(a) - part(b) >= 0.1;
    // A thing is alone in the starting deck only: a usual deck may hold what it goes with.
    if (others.length === 0 ? low(start) < 0.5 : !over(start, alone.start) && !over(usual, alone.usual)) return null;
    const hits = boards.flatMap((b, n) => (met(x.pair, b) && by[n]!.some(did) ? [n] : []));
    const good = hits.map((n) => bestOf(by[n]!, did));
    const cases = [...new Set(boards.filter((b) => met(x.pair, b)).map((b) => b.case))];
    const inCase = (c: string): boolean => {
      const ns = boards.flatMap((b, n) => (b.case === c ? [n] : []));
      return ns.filter((n) => hits.includes(n)).length * 2 >= ns.length;
    };
    const times = (i: number): number => hits.filter((n) => did(by[n]![i]!)).length;
    const numbers = numbersOf(good);
    const without = numbersOf(hits.map((n) => bestOf(others.flatMap((o) => o[n]!), did)).filter((f) => f !== undefined));
    const mostly = (is: (f: Fight) => boolean): boolean => good.filter(is).length * 2 > good.length;
    // Damage that grows as every deck's here does is no doing of the pair.
    if (kind === "grows" && !mostly(endless) && others.length > 0 && growth(numbers) < GROWN * growth(without)) return null;
    return {
      pair: x.pair,
      kind: kind === "lock" && mostly((f) => kindShown(f) === "forever") ? "forever" : kind,
      start, usual, alone,
      acts: [...new Set(boards.filter((b) => met(x.pair, b)).map((b) => b.act))].sort().map((act) => ({ act, start: shareOn(kind, by, boards, true, x.pair, act), usual: shareOn(kind, by, boards, false, x.pair, act) })),
      foes: cases.filter(inCase), tried: cases,
      numbers, without,
      who: whos[whos.map((_, i) => i).sort((i, j) => times(j) - times(i))[0]!]!,
      decides: null,
      on: hits.map((n) => boards[n]!),
    };
  };
  const surest = (xs: readonly Found[]): Found[] => [...xs].sort((a, b) => sure(b) - sure(a));
  const alones = surest(strong.flatMap((k, i) =>
    WAYS.flatMap((way) => judged({ pair: [k], field: way.field, boards: boards3[way.field]!, by: on(all[last.length + i]!, way.field), others: [] }, way.kind) ?? [])
      .sort((x, y) => low(y.start) - low(x.start)).slice(0, 1)));
  const byThemselves = new Set(alones.flatMap((f) => f.pair));
  // The pairs that did it the most oftener than the same decks with nothing added, each on the field where it did, go on to
  // as many boards again, with their things alone beside them on every board.
  const oftener = (pair: readonly string[], field: Field, by: readonly (readonly Fight[])[]): number =>
    Math.max(...waysOn(field).flatMap(({ kind }) => [true, false].map((start) => part(shareOn(kind, by, boards3[field]!, start, pair)) - part(shareOn(kind, plain[field]!, boards3[field]!, start, pair)))));
  const ahead = last
    .flatMap((pair, i) => (pair.some((k) => byThemselves.has(k)) ? [] : [([0, 1] as const).map((field) => ({ pair, field, by: on(all[i]!, field) }))]))
    .map((both) => both.map((x) => ({ ...x, oftener: oftener(x.pair, x.field, x.by) })).sort((x, y) => y.oftener - x.oftener)[0]!)
    .filter((x) => x.oftener >= 0.15)
    .sort((x, y) => y.oftener - x.oftener)
    .slice(0, sizes.fourth);
  const boards4 = ([0, 1] as const).map((field) => boardsOf(field, 1));
  const fourth = await play("fourth", ahead.map((x): Unit => ({ pair: x.pair, jobs: jobsOf(x.pair, x.field, boards4[x.field]!) })));
  const boards = ([0, 1] as const).map((field) => [...boards3[field]!, ...boards4[field]!]);
  const ones4 = [...new Map(ahead.flatMap((x) => x.pair.map((k) => [`${k} ${x.field}`, { k, field: x.field }] as const))).values()];
  const theirs = await play("without", ones4.map(({ k, field }): Unit => ({ pair: [k], jobs: jobsOf([k], field, boards[field]!) })));
  const byThing = new Map(ones4.map(({ k, field }, i) => [`${k} ${field}`, groups(theirs[i]!, FIELDS[field].whos.length)]));
  const pairsShown = ahead.map((x, i): Shown => ({ pair: x.pair, field: x.field, boards: boards[x.field]!, by: [...x.by, ...groups(fourth[i]!, FIELDS[x.field].whos.length)], others: [...new Set(x.pair)].map((k) => byThing.get(`${k} ${x.field}`)!) }));
  const found = surest(pairsShown.flatMap((x) => waysOn(x.field).flatMap(({ kind }) => judged(x, kind) ?? []).slice(0, 1)));
  // What came nearest to the lists: in the deck where it did it most oftener than the better of its things.
  const near = pairsShown
    .filter((x) => !found.some((f) => f.pair === x.pair))
    .map((x): Near => {
      const kind = x.field === 0 ? "lock" : "once";
      const { start, usual, alone } = sharesOf(x, kind);
      const better = part(start) - part(alone.start) >= part(usual) - part(alone.usual);
      return { pair: x.pair, kind, start: better, share: better ? start : usual, alone: better ? alone.start : alone.usual };
    })
    .filter((x) => part(x.share) - part(x.alone) >= 0.1)
    .sort((x, y) => part(y.share) - part(y.alone) - part(x.share) + part(x.alone))
    .slice(0, 5);
  say(`${found.length} pairs do it together, ${alones.length} things alone; now each on new boards, by thinking and by rote`);
  const bareDoes = (kind: Kind): ByDeck => {
    const field = fieldOf(kind);
    return { start: shareOn(kind, plain[field]!, boards3[field]!, true, []), usual: shareOn(kind, plain[field]!, boards3[field]!, false, []) };
  };
  // Boards no round before has seen; a win at once costs two turns a fight, so it gets twice as many.
  const fresh = [boardsOf(0, 2), [...boardsOf(1, 2), ...boardsOf(1, 3)]];
  const decided = await decide([...alones, ...found], (f) => fresh[fieldOf(f.kind)]!.filter((b) => met(f.pair, b)), play);
  return { pairs: pairs.length, alone: decided.slice(0, alones.length), found: decided.slice(alones.length), near, none: { lock: bareDoes("lock"), once: bareDoes("once") } };
}

/** Boards of one go: long ones for a lock, the foe's own health for a win at once. */
type Go = { readonly long: readonly Board[]; readonly real: readonly Board[] };
type Read = { /** The share of the boards it stood on, with the starting deck and with usual ones. */ readonly start: number; readonly usual: number; readonly once: number; readonly rate: number; readonly late: number };

const middle = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
const total = (xs: readonly number[]): number => xs.reduce((a, x) => a + x, 0);
const strength = (x: Read): number => x.start + x.once;
export const part = (s: Share): number => (s.of === 0 ? 0 : s.did / s.of);
export const both = ({ start, usual }: ByDeck): Share => ({ did: start.did + usual.did, of: start.of + usual.of });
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
export const sure = (f: Found): number => low(both(f)) - part(both(f.alone));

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
  const cost = (f: Fight): number => f.hp0 - (f.end === "lost" ? 0 : f.hp.at(-1)!);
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
    cost: m(cost),
    worst: Math.max(0, ...fs.map(cost)),
    full: m((f) => f.maxHp),
  };
}

/** Boards the fixed order of a pair is learnt on. */
const LEARNT = 12;
/** Fights thinking must have done it in before anything is said to do it as well. */
const ENOUGH = 5;

/**
 * Whether anything is left to decide with each pair. A fixed order is learnt from fights the pair did it in; then thinking,
 * that order and any act at all are played on the same `fresh` boards, drawn before anybody knew who would win on them.
 */
export async function decide<F extends Pick<Found, "pair" | "kind" | "who" | "on">>(found: readonly F[], fresh: (f: F) => readonly Board[], play: Play): Promise<(F & { readonly decides: Decides })[]> {
  const learnt = await play("watch", found.map((f): Unit => {
    const step = Math.max(1, f.on.length / LEARNT);
    return { pair: f.pair, jobs: Array.from({ length: Math.min(LEARNT, f.on.length) }, (_, i): FightJob => ({ things: f.pair, board: f.on[Math.floor(i * step)]!, who: f.who, watch: true })) };
  }));
  const orders = learnt.map((fs): Rote => {
    const out: Record<string, [number, number]> = {};
    for (const [k, [d, o]] of fs.flatMap((f) => Object.entries(f.acts ?? {}))) {
      const c = (out[k] ??= [0, 0]);
      c[0] += d;
      c[1] += o;
    }
    return out;
  });
  const arms = found.map((f, i): FightJob[][] => {
    const boards = fresh(f);
    const jobs = (things: readonly string[], more: Partial<FightJob>, on = boards): FightJob[] => on.map((board) => ({ things, board, who: f.who, ...more }));
    const things = [...new Set(f.pair)];
    return [
      jobs(f.pair, { watch: true }),
      jobs(f.pair, { who: "rote", rote: orders[i]! }),
      jobs(f.pair, { who: "careless" }),
      jobs([], { watch: true }),
      jobs(f.pair, {}, boards.map(({ dealt: _, ...b }): Board => b)),
      ...(f.pair.length === 1 ? [] : things.map((k) => jobs([k], { watch: true }))),
    ];
  });
  const played = await play("fresh", arms.flatMap((of, i) => of.map((jobs): Unit => ({ pair: found[i]!.pair, jobs }))));
  let at = 0;
  return found.map((f, i) => {
    const boards = fresh(f);
    const [think, rote, careless, bare, falls, ...alone] = arms[i]!.map(() => played[at++]!) as [readonly Fight[], readonly Fight[], readonly Fight[], readonly Fight[], readonly Fight[], ...(readonly Fight[])[]];
    const shares = (fs: readonly Fight[]): ByDeck => {
      const deck = (start: boolean): Share => {
        const of = fs.filter((_, n) => (boards[n]!.base === "start") === start);
        return { did: of.filter((x) => didIt(f.kind, x)).length, of: of.length };
      };
      return { start: deck(true), usual: deck(false) };
    };
    const thinking = shares(think);
    // As well, but for one fight, or one in ten of many.
    const { did } = both(thinking);
    const asWell = (blind: ByDeck): boolean => did >= ENOUGH && both(blind).did >= did - Math.max(1, 0.1 * did);
    const blindly = { rote: shares(rote), careless: shares(careless) };
    const same = sameIn(think.filter((x) => didIt(f.kind, x)));
    const plainSame = sameIn(bare);
    return {
      ...f,
      decides: {
        thinking, ...blindly,
        alone: alone.map(shares).sort((x, y) => both(y).did - both(x).did)[0] ?? { start: { did: 0, of: 0 }, usual: { did: 0, of: 0 } },
        none: shares(bare),
        falls: shares(falls),
        same, plainSame,
        // As well without a thought as with one; or the same turn over and over.
        itself: asWell(blindly.rote) || asWell(blindly.careless) || (f.kind !== "once" && same >= 0.5 && same >= plainSame + 0.2),
      },
    };
  });
}

/** The share of turns in which the same was done as in the turn before. */
function sameIn(fs: readonly Fight[]): number {
  const did = (t: TurnSeen): string => [...t.did].sort().join("|");
  return mean(fs.flatMap(({ log = [] }) => log.slice(1).map((t, k) => (did(t) === did(log[k]!) ? 1 : 0))));
}
