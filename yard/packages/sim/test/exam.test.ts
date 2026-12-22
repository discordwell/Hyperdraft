// The exam's arithmetic and its plan (src/exam.ts, src/exam-plan.ts), on made-up runs of made-up cards.

import { describe, expect, it } from "vitest";
import type { KitRow } from "../src/kit-row.ts";
import type { PersonRun, WonDeck } from "../src/exam.ts";
import { apart, atLeast, bestKind, byStart, deckOf, foundOf, holds, isLike, likeness, passedOver, rivals, tells, whyOf, winsOf } from "../src/exam.ts";
import type { Sat } from "../src/exam-plan.ts";
import { planOf, startId } from "../src/exam-plan.ts";
import { page } from "../src/exam-page.ts";
import { mix, unit } from "../src/model.ts";

type Offer = KitRow["cards"][number];
const offer = (offered: readonly string[], took: string | null, from: Offer["from"] = "reward"): Offer => ({ act: 1, from, offered, took });

const row = (start: string, won: boolean, salt = 0, cards: readonly Offer[] = []): KitRow => ({
  v: 1, game: "made-up", commit: "c".repeat(40), player: "strongest", seed: 1, difficulty: "hard", salt, start, result: won ? "won" : "lost", act: 1, day: 1, seconds: 1, end: null, fights: [], cards, rests: [], forks: [], gifts: [], deck: [], relics: [], plays: "", kit: "",
});
const person = (start: string, won: boolean, more: Partial<PersonRun> = {}): PersonRun => ({ start, game: "made-up", commit: "c".repeat(40), difficulty: "hard", actions: 100, won, left: false, cards: [], plays: [], ...more });
const many = <T>(n: number, of: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => of(i));

describe("does it win at least as often", () => {
  const starts = many(12, (i) => `s${i}`);

  it("passes a player that wins far oftener from the same starts, and fails one that wins far less", () => {
    const their = starts.map((s, i) => person(s, i < 6));
    const wins = (won: boolean) => winsOf(their, starts.flatMap((s) => many(3, (salt) => row(s, won, salt))));
    expect(wins(true)).toMatchObject({ verdict: "passed", player: { won: 36, runs: 36, starts: 12, rate: 1 }, person: { won: 6, runs: 12 }, unplayed: 0 });
    expect(wins(false)).toMatchObject({ verdict: "failed", player: { won: 0, runs: 36, rate: 0 } });
    expect(wins(true).more.rate).toBeCloseTo(0.5);
    expect(wins(true).more.low).toBeGreaterThan(0);
  });

  it("settles nothing where the two win alike", () => {
    const w = winsOf(starts.map((s, i) => person(s, i < 6)), starts.flatMap((s, i) => many(2, (salt) => row(s, (i + salt) % 2 === 0, salt))));
    expect(w.verdict).toBe("open");
    expect(w.sure).toBeGreaterThan(0.2);
    expect(w.sure).toBeLessThan(0.8);
  });

  it("takes the rolls of a start for as much as they tell: for one run where they all go alike, for each its own where the start decides nothing", () => {
    const alike = byStart(many(10, (i) => ({ won: i < 4 ? 4 : 0, runs: 4 })));
    expect(alike).toEqual({ rate: 0.4, worth: 10 });
    const loose = byStart(many(10, () => ({ won: 2, runs: 4 })));
    expect(loose).toEqual({ rate: 0.5, worth: 40 });
    const some = byStart(many(10, (i) => ({ won: i % 5, runs: 4 })));
    expect(some.worth).toBeGreaterThan(10);
    expect(some.worth).toBeLessThan(40);
    // A start played nine times among others played once is still one start.
    expect(byStart([{ won: 0, runs: 9 }, ...many(5, () => ({ won: 1, runs: 1 }))]).worth).toBe(6);
    // The same share of wins settles less where whole starts are won or lost.
    const their = starts.map((s, i) => person(s, i < 6));
    const sure = (won: (i: number, salt: number) => boolean) => winsOf(their, starts.flatMap((s, i) => many(4, (salt) => row(s, won(i, salt), salt)))).sure;
    expect(sure((i) => i < 3)).toBeGreaterThan(sure((i, salt) => (i + salt) % 4 === 0));
  });

  it("never passes on two runs of a person, however the player did", () => {
    const w = winsOf([person("s0", false), person("s1", false)], many(40, (salt) => row(`s${salt % 2}`, true, salt)));
    expect(w).toMatchObject({ verdict: "too few", player: { won: 40, runs: 40 } });
  });

  it("holds the player against the person on the starts it has played alone, each counted once", () => {
    // The person won the first six; the player has played those alone, one of them nine times.
    const w = winsOf(starts.map((s, i) => person(s, i < 6)), [...many(9, (salt) => row("s0", false, salt)), ...many(5, (i) => row(`s${i + 1}`, true)), row("elsewhere", true)]);
    expect(w).toMatchObject({ person: { won: 6, runs: 6 }, player: { won: 5, runs: 14, starts: 6 }, unplayed: 6 });
    expect(w.player.rate).toBeCloseTo(5 / 6);
  });

  it("says a run that was left was not won, and how many were", () => {
    expect(winsOf([person("s0", false, { left: true }), person("s1", true)], [row("s0", true), row("s1", true)]).person).toMatchObject({ won: 1, runs: 2, left: 1 });
  });

  it("has the chance of one share being the larger right", () => {
    expect(atLeast({ won: 5, runs: 10 }, { won: 5, runs: 10 })).toBeCloseTo(0.5, 3);
    expect(atLeast({ won: 0, runs: 40 }, { won: 10, runs: 10 })).toBeLessThan(0.001);
    expect(atLeast({ won: 7, runs: 10 }, { won: 3, runs: 10 }) + atLeast({ won: 3, runs: 10 }, { won: 7, runs: 10 })).toBeCloseTo(1, 3);
  });
});

/** A deck of a big card twice and a small one. */
const deck: WonDeck = { start: "s0", cards: new Map([["big", { weight: 0.8, copies: 2 }], ["small", { weight: 0.2, copies: 1 }]]) };

describe("the deck a person won with", () => {
  it("weighs each card taken by what it did in the later half of the fights", () => {
    const d = deckOf({
      start: "s0",
      cards: [offer(["big", "x", "y"], "big"), offer(["big", "x"], "big", "shop"), offer(["small", "x"], "small"), offer(["never", "x"], "never"), offer(["x", "y"], null)],
      plays: [{ starter: 9, small: 9 }, { big: 1 }, { starter: 5, big: 3 }, { big: 5, small: 2 }],
    });
    expect([...d!.cards]).toEqual([["big", { weight: 0.8, copies: 2 }], ["small", { weight: 0.2, copies: 1 }]]);
  });

  it("is none where no card taken was played late", () => {
    expect(deckOf({ start: "s0", cards: [offer(["a", "b"], "a")], plays: [{ a: 1 }, { starter: 2 }] })).toBeNull();
  });

  it("is held by its weight and its copies, and no further by a third of two", () => {
    expect(holds(deck, ["big", "x"])).toBeCloseTo(0.4);
    expect(holds(deck, ["big", "big", "big", "small"])).toBeCloseTo(1);
    expect(holds(deck, ["x"])).toBe(0);
  });
});

describe("a deck like it", () => {
  it("sets what was taken between blind picking and all the offers allowed", () => {
    const l = likeness(deck, [offer(["big", "x"], "x"), offer(["big", "x"], "big"), offer(["small", "x"], null)]);
    // Blind: each of the two offers it took from gives a big card half the time; the one it passed gives nothing.
    expect(l.blind).toBeCloseTo(0.4);
    expect(l.held).toBeCloseTo(0.4);
    expect(l.most).toBeCloseTo(1);
    expect(isLike(l)).toBe(false);
  });

  it("does not count what stood in a shop and was not bought", () => {
    expect(likeness(deck, [offer(["big", "x"], null, "shop")]).most).toBe(0);
  });

  it("is had by a player that goes for it, seldom by one that draws at random, and never by one that was offered nothing of it", () => {
    const cards = ["big", "small", ...many(18, (i) => `c${i}`)];
    const offers = (run: number) => many(20, (i) => many(3, (k) => cards[Math.floor(unit(mix(mix(run, i), k)) * cards.length)]!));
    const runs = (pick: (offered: readonly string[], run: number, i: number) => string | null) => many(200, (run) => row(`s${run}`, true, 0, offers(run).map((o, i) => offer(o, pick(o, run, i)))));
    const drawn = foundOf([deck], runs((o, run, i) => o[Math.floor(unit(mix(mix(run + 7, i), 99)) * o.length)]!));
    const set = foundOf([deck], runs((o) => o.find((c) => deck.cards.has(c)) ?? o[0]!));
    const shuns = foundOf([deck], runs((o) => o.find((c) => !deck.cards.has(c)) ?? null));
    expect(set.like / set.could).toBeGreaterThan(0.9);
    expect(drawn.like / drawn.runs).toBeLessThan(0.35);
    expect(shuns.like).toBe(0);
    expect(tells(set, drawn)!.yes).toBe(true);
    expect(tells(drawn, drawn)!.yes).toBe(false);
    expect(foundOf([deck], [row("s", true, 0, [offer(["x", "y"], "x")])])).toMatchObject({ runs: 1, won: 1, like: 0, likeWon: 0, could: 0 });
  });

  it("counts a run lost with such a deck apart from one won", () => {
    const its = [offer(["big", "x"], "big"), offer(["big", "x"], "big")];
    expect(foundOf([deck], [row("a", true, 0, its), row("b", false, 0, its)])).toMatchObject({ runs: 2, won: 1, like: 2, likeWon: 1, could: 2 });
  });
});

describe("why it falls short", () => {
  /** Ten starts played four times each, every time won from the first `won` of them. */
  const from = (won: number) => foundOf([], many(40, (i) => row(`s${i % 10}`, i % 10 < won, Math.floor(i / 10))));

  it("blames the choosing where the person's cards win it more, and the playing where they do not and it stays behind the person", () => {
    const person = { won: 10, runs: 20 };
    expect(whyOf(from(1), from(8), person)!.fault).toBe("choosing");
    expect(whyOf(from(0), from(1), person)!.fault).toBe("playing");
    expect(whyOf(from(4), from(5), person)!.fault).toBe("unclear");
    expect(whyOf(foundOf([], []), from(1), person)).toBeNull();
  });

  it("blames nothing on eight wins of forty that all came from two starts, or beside a person who won once in one run", () => {
    expect(whyOf(from(0), from(2), { won: 1, runs: 1 })!.fault).toBe("unclear");
    expect(apart(from(2), from(0), "won")).toMatchObject({ more: 0.2, starts: 10 });
    expect(apart(from(2), from(0), "won").p).toBeGreaterThan(0.4);
    expect(apart(from(9), from(0), "won").p).toBeLessThan(0.01);
  });

  it("names the weightiest card it passes over first", () => {
    const rows = [row("a", false, 0, [offer(["big", "small"], "small"), offer(["big", "x"], "x"), offer(["big", "x"], null)])];
    expect(passedOver([deck], rows)).toEqual([
      { id: "big", weight: 0.8, offered: 3, took: 0 },
      { id: "small", weight: 0.2, offered: 1, took: 1 },
    ]);
  });

  it("takes a card offered to the person time and again and never taken for a rival, and no card of a deck", () => {
    const met = many(3, () => ({ cards: [offer(["no", "big", "yes"], "yes")] }));
    expect(rivals([...met, { cards: [offer(["once", "yes"], "yes")] }], [deck])).toEqual(["no"]);
  });
});

describe("what an exam plays", () => {
  const sat = (seed: number, won: boolean, more: Partial<Sat> = {}): Sat => {
    const at = { game: "made-up", commit: "a".repeat(40), seed, difficulty: "hard", ...more };
    return { ...person(startId(at), won), opening: "first", tuning: null, content: "Made Up", acts: 3, cards: [offer(["big", "x"], "big")], plays: [{ big: seed }], ...at };
  };
  const runs = [sat(11, true), sat(12, false), sat(13, true, { plays: [{ big: 1, starter: 9 }], cards: [offer(["small", "x"], "small"), offer(["big", "x"], "big")] })];
  const plan = planOf(runs, { players: ["strongest", "told"], deckRuns: 40 });
  /** Every start and roll of an arm, each once: a job may play again part of what another does. */
  const starts = (arm: string) => [...new Set(plan.jobs.filter((j) => j.rows.endsWith(arm)).flatMap((j) => plan.starts[j.starts]!.flatMap((s) => many(j.salts, (salt) => `${s.runId}/${salt}`))))].sort();

  it("plays every start once in every way before any start twice", () => {
    const twice = plan.jobs.findIndex((j) => j.salts > 1);
    expect([...new Set(plan.jobs.slice(0, twice).map((j) => j.rows.split(".").at(-1)))].sort()).toEqual(["plain", "random", "set"]);
    expect(plan.jobs[0]).toMatchObject({ rows: "made-up.aaaaaaaa.hard.plain", starts: "made-up.aaaaaaaa.hard.own", salts: 1, player: "strongest" });
    expect(plan.starts["made-up.aaaaaaaa.hard.own"]!.map((s) => s.setup.seed).sort()).toEqual([11, 12, 13]);
  });

  it("gives every way of choosing cards the same starts and rolls", () => {
    const plain = starts(".plain");
    expect(plain).toHaveLength(40);
    for (const arm of [".random", ".told", ".set"]) expect(starts(arm), arm).toEqual(plain);
  });

  it("draws the cards for the table before the player that is told of it", () => {
    const at = (arm: string) => plan.jobs.findIndex((j) => j.rows.endsWith(arm));
    expect(at(".drawn")).toBeGreaterThan(-1);
    expect(at(".drawn")).toBeLessThan(at(".told"));
  });

  it("tries the game's kinds of deck on seeds of their own before a player is held to the best of them, and leaves it out where the game names none", () => {
    const kinds = { [`made-up|${plan.jobs[0]!.commit}`]: [{ id: "a", name: "The Wide", cards: ["big", "both"] }, { id: "b", name: "The Tall", cards: ["small", "both"] }] };
    const with_ = planOf(runs, { players: ["strongest", "kind"], deckRuns: 40, kinds });
    const at = (arm: string) => with_.jobs.findIndex((j) => j.rows.endsWith(arm));
    const tried = with_.jobs.filter((j) => j.rows.endsWith(".kinds"));
    expect(tried).toHaveLength(2);
    expect(at(".kinds")).toBeLessThan(at(".kind"));
    expect(with_.jobs[at(".kind")]!.best!.of).toEqual(tried.map((j) => j.cards));
    expect(tried.map((j) => with_.cards[j.cards!]!.worth)).toEqual([{ big: 1, both: 1, small: -1 }, { small: 1, both: 1, big: -1 }]);
    const elsewhere = new Set(Object.entries(with_.starts).filter(([name]) => !name.endsWith(".try")).flatMap(([, s]) => s.map((x) => x.setup.seed)));
    expect(with_.starts[tried[0]!.starts]!.some((s) => elsewhere.has(s.setup.seed))).toBe(false);
    expect(planOf(runs, { players: ["strongest", "kind"], deckRuns: 40 }).jobs.some((j) => /kind/.test(j.rows))).toBe(false);
    // A game that names its kinds otherwise has its best found again: the choice made of the old ones is not taken for it.
    const renamed = planOf(runs, { players: ["strongest", "kind"], deckRuns: 40, kinds: { [`made-up|${plan.jobs[0]!.commit}`]: [{ id: "a", name: "The Wide", cards: ["big"] }, { id: "b", name: "The Tall", cards: ["small", "both"] }] } });
    expect(renamed.jobs.find((j) => j.rows.endsWith(".kind"))!.cards).not.toBe(with_.jobs[at(".kind")]!.cards);
  });

  it("takes of the kinds the one that won most, of two alike the one that got further, and none before each is tried enough", () => {
    const tried = (name: string, won: number, runs: number, act = 1) => ({ name, rows: many(runs, (i) => ({ ...row(`t${i}`, i < won), act })) });
    expect(bestKind([tried("a", 3, 20), tried("b", 9, 20), tried("c", 5, 20)], 10)!.name).toBe("b");
    expect(bestKind([tried("a", 0, 20), tried("b", 0, 20, 2)], 10)!.name).toBe("b");
    expect(bestKind([tried("a", 3, 20), tried("b", 9, 9)], 10)).toBeNull();
    expect(bestKind([], 10)).toBeNull();
  });

  it("holds nothing of how a person's run went, for whoever plays it", () => {
    // A person who lost where this one won and won where this one lost is asked for the same runs from the same starts.
    const own = (p: ReturnType<typeof planOf>) => p.starts["made-up.aaaaaaaa.hard.own"];
    expect(own(planOf(runs.map((r) => ({ ...r, won: !r.won })), { players: ["strongest"], deckRuns: 40 }))).toEqual(own(plan));
    expect(JSON.stringify(plan)).not.toMatch(/won|lost|person|actions|profile/i);
    for (const s of Object.values(plan.starts).flat()) expect(Object.keys(s.setup).every((k) => ["seed", "difficulty", "coldOpen", "tuning"].includes(k))).toBe(true);
  });

  it("makes a table of cards for a game's most played build and for no build that was hardly played", () => {
    const p = planOf([...many(6, (i) => sat(20 + i, false)), ...many(2, (i) => sat(40 + i, true, { commit: "b".repeat(40) }))], { players: ["strongest", "told"], deckRuns: 40 });
    expect([...new Set(p.jobs.filter((j) => /drawn|told/.test(j.rows)).map((j) => j.rows.split(".")[1]))]).toEqual(["aaaaaaaa"]);
  });

  it("asks for nothing about decks on a build nobody won on", () => {
    const p = planOf([sat(11, false)], { players: ["strongest"], deckRuns: 40 });
    expect(p.jobs.map((j) => j.rows)).toEqual(["made-up.aaaaaaaa.hard.plain", "made-up.aaaaaaaa.hard.plain"]);
  });
});

describe("the page", () => {
  const start = (seed: number) => startId({ game: "made-up", commit: "a".repeat(40), seed, difficulty: "hard" });
  const big = [offer(["big", "x"], "big"), offer(["big", "y"], "big")];
  const sat = many(8, (i): Sat => ({ ...person(start(i), i < 4), commit: "a".repeat(40), seed: i, opening: "first", tuning: null, content: "Made Up", acts: 3, cards: big, plays: [{ big: 3 }] }));
  const plan = planOf(sat, { players: ["strongest"], deckRuns: 40 });
  const other = [offer(["big", "x"], "x"), offer(["big", "y"], "y")];
  const played = (won: (arm: string) => boolean) => new Map(plan.jobs.map((j) => {
    const arm = j.rows.split(".").at(-1)!;
    return [`${j.rows}|${j.starts}`, plan.starts[j.starts]!.flatMap((s) => many(j.salts, (salt) => row(s.runId, won(arm), salt, arm === "set" ? big : other)))] as const;
  }));
  const of = (rows: ReadonlyMap<string, readonly KitRow[]>) => page({ sat, short: [], none: 0, unread: 0, titles: { "made-up": "A Made-up Game" }, names: { big: "The Big One" }, players: ["strongest"], plan, rows, tried: {}, cannot: {}, lost: {}, done: { played: 1, of: 2 } });

  it("says of a player that loses and never holds the deck that its choosing is at fault, where the deck wins in its hands", () => {
    const { short, more } = of(played((arm) => arm === "set"));
    expect(short).toContain("**A Made-up Game, Hard: FAILED.** The person won 4 of 8; the strongest player 0 of 32 ");
    expect(short).toContain("held one like it in 0 of 40 runs and won 0 of those (it NEVER wins with one)");
    expect(short).toContain("CHOOSING is at fault, since it can play the deck and does not find it.");
    expect(short).toContain("It passes over The Big One (took 0 of 80)");
    expect(more).toContain("| The Big One | 100% | 0 of 80 |");
  });

  it("says where being told what cards are worth hurts, from the same starts, and what the told player went by", () => {
    const players = ["strongest", "told"];
    const both = planOf(sat, { players, deckRuns: 40 });
    const deck = (n: number) => many(n, (i) => `c${i}`);
    const rows = (toldWins: boolean) => new Map(both.jobs.map((j) => {
      const arm = j.rows.split(".").at(-1)!;
      return [`${j.rows}|${j.starts}`, arm === "drawn" ? many(50, (i) => row(`d${i}`, i < 5, 0, other)) : both.starts[j.starts]!.flatMap((s) => many(j.salts, (salt) => ({ ...row(s.runId, (arm === "told") === toldWins, salt, other), deck: deck(arm === "told" ? 12 : 20) })))] as const;
    }));
    const of = (toldWins: boolean) => page({ sat, short: [], none: 0, unread: 0, titles: { "made-up": "A Made-up Game" }, names: {}, players, plan: both, rows: rows(toldWins), tried: {}, cannot: {}, lost: {}, done: { played: 1, of: 2 } }).short;
    expect(of(false)).toContain("HURTS in A Made-up Game, Hard (0 of 40 against 40 of 40 from the same starts; decks of 12 cards against 20; its table from 5 won runs of 50).");
    expect(of(true)).toContain("HELPS in A Made-up Game, Hard (40 of 40 against 0 of 40");
  });

  it("sets a second player beside the first from the same starts too", () => {
    const players = ["strongest", "expert"];
    const both = planOf(sat, { players, deckRuns: 40 });
    const rows = new Map(both.jobs.map((j) => [`${j.rows}|${j.starts}`, j.starts.endsWith(".own") ? both.starts[j.starts]!.flatMap((s, i) => many(j.salts, (salt) => row(s.runId, j.rows.endsWith(".plain") && i < 6, salt, other))) : []] as const));
    const { short } = page({ sat, short: [], none: 0, unread: 0, titles: {}, names: {}, players, plan: both, rows, tried: {}, cannot: {}, lost: {}, done: { played: 1, of: 2 } });
    expect(short).toMatch(/the strongest player 24 of 32 \(.*; "expert" 0 of 32 \(0%, 0 to \d+%\), where the strongest player won 24 of 32, -50 points/);
  });

  it("says its playing is, where the deck loses in its hands too", () => {
    expect(of(played(() => false)).short).toContain("PLAYING is at fault");
  });

  it("says how many runs were cut off in a fight that would not end", () => {
    const rows = new Map([...played(() => true)].map(([name, its]) => [name, its.map((r) => (name.includes(".plain|") && r.salt === 0 && r.start === start(1) ? { ...r, result: "capped" as const } : r))]));
    expect(of(rows).short).toContain("Cut off in a fight that would not end, and counted as not won: A Made-up Game, Hard 1 of 120.");
    expect(of(played(() => true)).short).not.toContain("Cut off");
  });

  it("names a game nobody has played yet, and says how much of the exam there is", () => {
    const { short } = of(new Map());
    expect(short).toContain("Not played yet: A Made-up Game, Hard (4 of 8)");
    expect(short).toContain("1 of the 2 runs it wants are played");
  });
});
