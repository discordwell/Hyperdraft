// The exam's arithmetic and its plan (src/exam.ts, src/exam-plan.ts), on made-up runs of made-up cards.

import { describe, expect, it } from "vitest";
import type { KitRow } from "../src/kit-row.ts";
import type { PersonRun, WonDeck } from "../src/exam.ts";
import { apart, atLeast, bestKind, byStart, deckOf, foundOf, holds, isLike, likeness, passedOver, rivals, tells, whyOf, winsOf } from "../src/exam.ts";
import type { Sat } from "../src/exam-plan.ts";
import { armOf, planOf, startId, toSend } from "../src/exam-plan.ts";
import type { Exam } from "../src/exam-page.ts";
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
    expect(tells(set, drawn)).toBe("yes");
    expect(tells(foundOf([deck], runs((o, run, i) => o[Math.floor(unit(mix(mix(run + 7, i), 98)) * o.length)]!)), drawn)).toBe("no");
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
    expect(whyOf(from(4), from(5), person)!.fault).toBe("few");
    const even = foundOf([], many(40, (i) => row(`s${i % 10}`, i % 10 >= 6, Math.floor(i / 10))));
    expect(whyOf(from(4), even, person)!.fault).toBe("unclear");
    expect(whyOf(foundOf([], []), from(1), person)).toBeNull();
  });

  it("blames nothing on eight wins of forty that all came from two starts, or beside a person who won once in one run", () => {
    expect(whyOf(from(0), from(2), { won: 1, runs: 1 })!.fault).toBe("few");
    expect(apart(from(2), from(0), "won")).toMatchObject({ more: 0.2, starts: 10 });
    expect(apart(from(2), from(0), "won").p).toBeGreaterThan(0.4);
    expect(apart(from(9), from(0), "won").p).toBeLessThan(0.01);
  });

  it("says that too few starts differ where even all of them one way could be luck, and no clear difference only where a clear one could have shown", () => {
    expect([1, 5, 6].map((n) => apart(from(n), from(0), "won").says)).toEqual(["few", "few", "more"]);
    expect(apart(from(0), from(6), "won").says).toBe("less");
    expect(apart(from(3), from(3), "won")).toMatchObject({ says: "few", differ: 0, starts: 10 });
    const other = foundOf([], many(40, (i) => row(`s${i % 10}`, i % 10 >= 5, Math.floor(i / 10))));
    expect(apart(from(5), other, "won")).toMatchObject({ says: "alike", differ: 10 });
    // Eight starts of ten won in place of none: the interval of a share of ten things in pairs.
    const eight = apart(from(8), from(0), "won");
    expect([eight.more, eight.low, eight.high].map((x) => Math.round(100 * x))).toEqual([80, 54, 100]);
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
    return { ...person(startId(at), won), opening: null, tuning: null, content: "Made Up", acts: 3, cards: [offer(["big", "x"], "big")], plays: [{ big: seed }], ...at };
  };
  const runs = [sat(11, true), sat(12, false), sat(13, true, { plays: [{ big: 1, starter: 9 }], cards: [offer(["small", "x"], "small"), offer(["big", "x"], "big")] })];
  const plan = planOf(runs, { players: ["strongest", "told"], deckRuns: 40 });
  /** Every start and roll of an arm but the fresh seeds, each once: a job may play again part of what another does. */
  const starts = (arm: string) => [...new Set(plan.jobs.filter((j) => j.rows.endsWith(arm) && !j.starts.endsWith(".fresh")).flatMap((j) => plan.starts[j.starts]!.flatMap((s) => many(j.salts, (salt) => `${s.runId}/${salt}`))))].sort();

  it("plays every start once in every way before any start twice", () => {
    const twice = plan.jobs.findIndex((j) => j.salts > 1);
    expect([...new Set(plan.jobs.slice(0, twice).map((j) => j.rows.split(".").at(-1)))].sort()).toEqual(["plain", "random", "set"]);
    expect(plan.jobs[0]).toMatchObject({ rows: "made-up.aaaaaaaa.hard.plain", starts: "made-up.aaaaaaaa.hard.all", salts: 1, player: "strongest" });
    expect(plan.starts["made-up.aaaaaaaa.hard.all"]!.map((s) => s.setup.seed)).toEqual(expect.arrayContaining([11, 12, 13]));
    expect(plan.starts["made-up.aaaaaaaa.hard.all"]).toHaveLength(10);
  });

  it("gives every way of choosing cards the same starts and rolls", () => {
    const plain = starts(".plain");
    expect(plain).toHaveLength(40);
    for (const arm of [".random", ".told", ".set"]) expect(starts(arm), arm).toEqual(plain);
  });

  it("plays a player that is told something, and the first player beside it, on forty more seeds that nothing else has", () => {
    const kinds = { [`made-up|${plan.jobs[0]!.commit}`]: [{ id: "a", name: "The Wide", cards: ["big"] }, { id: "b", name: "The Tall", cards: ["small"] }] };
    const all = planOf(runs, { players: ["strongest", "told", "kind"], deckRuns: 40, kinds });
    expect(all.jobs.filter((j) => j.starts.endsWith(".fresh")).map((j) => [j.rows.split(".").at(-1), j.salts])).toEqual([["told", 1], ["kind", 1], ["plain", 1]]);
    const seeds = (is: (folder: string) => boolean) => new Set(Object.entries(all.starts).filter(([name]) => is(name)).flatMap(([, s]) => s.map((x) => x.setup.seed)));
    const [fresh, elsewhere] = [seeds((n) => n.endsWith(".fresh")), seeds((n) => !n.endsWith(".fresh"))];
    expect(fresh.size).toBe(40);
    expect([...fresh].some((s) => elsewhere.has(s))).toBe(false);
    expect(planOf(runs, { players: ["strongest"], deckRuns: 40 }).jobs.some((j) => j.starts.endsWith(".fresh"))).toBe(false);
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

  it("sends another machine no card of a person's deck, no word of how a run went, and of a start its build, seed and difficulty alone", () => {
    const kinds = { [`made-up|${plan.jobs[0]!.commit}`]: [{ id: "a", name: "The Wide", cards: ["kind_a"] }, { id: "b", name: "The Tall", cards: ["kind_b"] }] };
    const theirs = [sat(11, true), sat(12, false, { opening: "chosen" }), sat(13, true, { tuning: "loose" }), sat(14, false)];
    const whole = planOf(theirs, { players: ["strongest", "told", "kind"], deckRuns: 40, kinds });
    const sent = toSend(whole);
    expect(JSON.stringify(whole)).toContain("big");
    expect(JSON.stringify(sent)).not.toMatch(/big|chosen|loose|won|lost|person|actions|profile/i);
    expect(sent.jobs.some((j) => j.rows.endsWith(".set"))).toBe(false);
    for (const s of Object.values(sent.starts).flat()) expect(Object.keys(s.setup).sort()).toEqual(["difficulty", "seed"]);
    const seeds = (p: ReturnType<typeof planOf>) => p.starts["made-up.aaaaaaaa.hard.all"]!.map((s) => s.setup.seed);
    expect(seeds(whole)).toEqual(expect.arrayContaining([11, 12, 13, 14]));
    expect(seeds(sent)).toEqual(seeds(whole).filter((s) => s !== 12 && s !== 13));
    // A list that is sent says of its cards "this kind's" or "another's", and no number of anybody's play.
    expect(Object.values(sent.cards).map((c) => c.worth)).toEqual([{ kind_a: 1, kind_b: -1 }, { kind_b: 1, kind_a: -1 }]);
    // A person who lost where this one won and won where this one lost is asked for the same of the same starts.
    const own = (p: ReturnType<typeof planOf>) => p.jobs.filter((j) => j.rows.endsWith(".plain")).map((j) => [j, p.starts[j.starts]]);
    expect(own(toSend(planOf(theirs.map((r) => ({ ...r, won: !r.won })), { players: ["strongest", "told", "kind"], deckRuns: 40, kinds })))).toEqual(own(sent));
  });

  it("sends nothing to play on a build whose every start needs more said than its seed", () => {
    expect(toSend(planOf([sat(11, false, { opening: "chosen" })], { players: ["strongest"], deckRuns: 40 })).jobs).toEqual([]);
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
  const A = "a".repeat(40);
  const B = "b".repeat(40);
  const start = (seed: number, commit = A) => startId({ game: "made-up", commit, seed, difficulty: "hard" });
  const big = [offer(["big", "x"], "big"), offer(["big", "y"], "big")];
  const other = [offer(["big", "x"], "x"), offer(["big", "y"], "y")];
  /** Eight runs of a person on a build, of which they won the first `won`. */
  const eight = (commit = A, won = 4): Sat[] => many(8, (i): Sat => ({ ...person(start(i, commit), i < won), commit, seed: i, opening: null, tuning: null, content: "Made Up", acts: 3, cards: big, plays: [{ big: 3 }] }));
  const sat = eight();
  type Roll = { readonly arm: string; readonly commit: string; /** The start's place among those every arm has, or among the fresh ones. */ readonly at: number; readonly start: string; readonly salt: number; readonly on: string };
  /** The page of an exam where `play` says how each run went: null for one that is not played. */
  const pageOf = (play: (r: Roll) => KitRow | null, more: Partial<Exam> & { readonly kinds?: Parameters<typeof planOf>[1]["kinds"] } = {}) => {
    const { kinds, ...its } = more;
    const [theirs, players] = [its.sat ?? sat, its.players ?? ["strongest"]];
    const plan = planOf(theirs, { players, deckRuns: 40, ...(kinds === undefined ? {} : { kinds }) });
    const rows = new Map(plan.jobs.map((j) => {
      const [arm, on] = [j.rows.split(".").at(-1)!, j.starts.split(".").at(-1)!];
      const among = plan.starts[on === "fresh" ? j.starts : j.starts.replace(/[^.]+$/, "all")]!.map((s) => s.runId);
      return [`${j.rows}|${j.starts}`, plan.starts[j.starts]!.map((s) => [s, among.indexOf(s.runId)] as const).flatMap(([s, at]) => many(j.salts, (salt) => play({ arm, commit: j.commit, at, start: s.runId, salt, on }))).filter((r) => r !== null)] as const;
    }));
    return page({ sat: theirs, short: [], none: 0, unread: { runs: 0, won: 0 }, titles: { "made-up": "A Made-up Game" }, names: { big: "The Big One" }, players, plan, rows, tried: {}, cannot: {}, lost: {}, done: { played: 1, of: 2 }, ...its });
  };
  /** Every arm wins or loses all its runs; the player never takes the deck's card, and the one set on it always does. */
  const arms = (won: (arm: string) => boolean) => (r: Roll) => row(r.start, won(r.arm), r.salt, r.arm === "set" ? big : other);

  it("says of a player that loses and never holds the deck that its choosing is at fault, where the deck wins in its hands", () => {
    const { short, more } = pageOf(arms((arm) => arm === "set"));
    expect(short).toContain("**A Made-up Game, Hard: FAILED.** The person won 4 of 8; the strongest player 0 of 32 ");
    expect(short).toContain("held one like it in 0 of 40 runs (it NEVER holds one)");
    expect(short).toContain("CHOOSING is at fault, since it can play the deck and does not find it.");
    expect(short).toContain("It passes over The Big One (took 0 of 80)");
    expect(more).toContain("| The Big One | 100% | 0 of 80 |");
  });

  it("judges builds that had another strongest player apart, and adds up those that had the same", () => {
    // Added up, the two come to what the person won: neither the pass nor the failure would show.
    const both = [...eight(A), ...eight(B)];
    const plays = (r: Roll, flags: string) => ({ ...arms(() => r.commit === A)(r), plays: flags });
    const apart_ = pageOf((r) => plays(r, r.commit === A ? "--new" : "--old"), { sat: both }).short;
    expect(apart_).toContain("**A Made-up Game, Hard, on aaaaaaaa: PASSED.** The person won 4 of 8; the strongest player 32 of 32");
    expect(apart_).toContain("**A Made-up Game, Hard, on bbbbbbbb: FAILED.** The person won 4 of 8; the strongest player 0 of 32");
    expect(apart_).toContain("PASSED: A Made-up Game, Hard, on aaaaaaaa. FAILED: A Made-up Game, Hard, on bbbbbbbb.");
    const one = pageOf((r) => plays(r, "--same"), { sat: both }).short;
    expect(one).toContain("**A Made-up Game, Hard: not settled.** The person won 8 of 16; the strongest player 32 of 64");
    // A build that has not been played yet is one more of whose starts the player has not been on.
    const half = pageOf((r) => (r.commit === A ? plays(r, "--new") : null), { sat: both }).short;
    expect(half).toContain("**A Made-up Game, Hard: PASSED.** The person won 8 of 16; the strongest player 32 of 32 (100%, 68 to 100%) from 8 of the starts, of which the person won 4");
  });

  it("tells never holding such a deck from holding it and losing, and says NEVER of the second only with runs and starts enough", () => {
    /** The player takes the deck's card in the first `holds` of its starts, and wins as said. */
    const with_ = (holds: number, won: boolean) => pageOf((r) => row(r.start, won, r.salt, r.arm === "set" || (r.arm === "plain" && r.at < holds) ? big : other)).short;
    expect(with_(8, false)).toContain("held one like it in 32 of 40 runs and won 0 of those (it NEVER wins with one)");
    expect(with_(8, false)).toContain("It holds one and NEVER wins with it: A Made-up Game, Hard.");
    expect(with_(2, false)).toContain("held one like it in 8 of 40 runs and won 0 of those (too few to say how it does with one)");
    expect(with_(0, false)).toContain("It NEVER holds one: A Made-up Game, Hard.");
    const barely = pageOf((r) => row(r.start, false, r.salt, r.arm === "set" ? big : [offer(["x", "y"], "x")])).short;
    expect(barely).toContain("held one like it in 0 of 40 runs (its offers seldom allowed one)");
  });

  it("says it finds the deck only where it holds one on clearly more starts than drawn cards do", () => {
    const with_ = (plain: (at: number) => boolean, random: (at: number) => boolean) => pageOf((r) => row(r.start, true, r.salt, r.arm === "set" || (r.arm === "plain" && plain(r.at)) || (r.arm === "random" && random(r.at)) ? big : other)).short;
    expect(with_((at) => at < 8, () => false)).toContain("(it finds it)");
    expect(with_((at) => at < 5, (at) => at >= 5)).toContain("(not clearly oftener than drawn cards hold one)");
    expect(with_((at) => at < 5, () => false)).toContain("(drawn cards did otherwise on too few starts to say)");
  });

  it("says that the measure says nothing where runs set on the deck hold it no oftener than drawn cards", () => {
    const with_ = (set: (at: number) => boolean, random: (at: number) => boolean) => pageOf((r) => row(r.start, true, r.salt, (r.arm === "set" ? set : r.arm === "random" ? random : () => false)(r.at) ? big : other)).short;
    expect(with_((at) => at < 5, (at) => at >= 5)).toContain("the person's cards pressed on it in 20 of 40: so here the measure says NOTHING");
    expect(with_(() => true, () => false)).not.toMatch(/NOTHING|too few starts to say that/);
    expect(with_((at) => at < 3, () => false)).toContain("in 12 of 40, which differ on too few starts to say that the measure tells the two apart");
  });

  it.each(["set", "plain"])("sets the runs with the person's cards beside the same starts and rolls as it chooses, where one of the two has played but some: %s", (late) => {
    const { short, more } = pageOf((r) => (r.arm === late && r.at >= 6 ? null : row(r.start, true, r.salt, r.arm === "set" ? big : other)));
    expect(short).toContain("(it won 24 of 24 with those, choosing for itself 24 of 24)");
    expect(more).toContain("(from 6 of 6 starts), choosing for itself 24 of 24 (from 6 of 6 starts): they differ on too few starts to say");
  });

  const kinds = { [`made-up|${A}`]: [{ id: "a", name: "The Wide", cards: ["big"] }, { id: "b", name: "The Tall", cards: ["small"] }] };
  const deck = (n: number) => many(n, (i) => `c${i}`);

  it("says where being told what cards are worth helps and where it hurts, from the same starts, the fresh seeds among them", () => {
    const players = ["strongest", "told"];
    const with_ = (toldWins: boolean) => pageOf((r) => ({ ...row(r.start, (r.arm === "told") === toldWins, r.salt, other), deck: deck(r.arm === "told" ? 12 : 20) }), { players }).short;
    expect(with_(false)).toContain("HURTS in A Made-up Game, Hard (0 of 80 against 80 of 80 from the same 50 starts, 50 of which went otherwise: -100 points, -100 to -100; decks of 12 cards against 20).");
    expect(with_(true)).toContain("HELPS in A Made-up Game, Hard (80 of 80 against 0 of 80 from the same 50 starts");
    // The fresh seeds are for this comparison alone: they are no starts of the person's, and no deck is looked for on them.
    expect(with_(true)).toContain("the strongest player 0 of 32 ");
    expect(with_(true)).toContain("the strongest player held one like it in 0 of 40 runs");
  });

  it("does not say there is no difference where a player that is told something won on a few starts the other never won on", () => {
    const with_ = (freshWon: number) => pageOf((r) => (r.on === "fresh" && freshWon === 0 ? null : row(r.start, r.arm === "told" && (r.on === "fresh" ? r.at < freshWon : r.at < 4), r.salt, other)), { players: ["strongest", "told"] }).short;
    expect(with_(0)).toContain("cannot be judged, since too few starts went otherwise with it, in A Made-up Game, Hard (16 of 40 against 0 of 40 from the same 10 starts, 4 of which went otherwise;");
    expect(with_(0)).not.toContain("no clear difference");
    expect(with_(29)).toContain("**Being told what cards are worth** HELPS in A Made-up Game, Hard (45 of 80 against 0 of 80 from the same 50 starts, 33 of which went otherwise: +66 points, +53 to +79;");
    expect(with_(29).indexOf("Being told what")).toBeLessThan(with_(29).indexOf("All games together"));
  });

  it.each(["told", "kind"])("counts only the starts and rolls that both have had, where one of the two has played but some: %s", (arm) => {
    const tried = { "made-up.aaaaaaaa.hard": [{ name: "The Wide", won: 9, runs: 20, best: true }, { name: "The Tall", won: 3, runs: 20, best: false }] };
    const with_ = (late: string) => pageOf((r) => (r.arm === late && (r.on === "fresh" || r.salt > 2) ? null : row(r.start, true, r.salt, other)), { players: ["strongest", arm], kinds, tried }).short;
    expect(with_(arm)).toContain("(30 of 30 against 30 of 30 from the same 10 starts, 0 of which went otherwise;");
    expect(with_("plain")).toContain("(30 of 30 against 30 of 30 from the same 10 starts, 0 of which went otherwise;");
  });

  it("sets a second player beside the first from the same starts too", () => {
    const { short } = pageOf((r) => row(r.start, r.arm === armOf("strongest") && r.at < 6, r.salt, other), { players: ["strongest", "expert"] });
    expect(short).toMatch(/the strongest player 24 of 32 \(.*; "expert" 0 of 32 \(0%, 0 to \d+%\), where the strongest player won 24 of 32, -50 points/);
  });

  it("says its playing is, where the deck loses in its hands too", () => {
    expect(pageOf(arms(() => false)).short).toContain("PLAYING is at fault");
  });

  it("says how many runs were cut off in a fight that would not end", () => {
    const cut = pageOf((r) => ({ ...arms(() => true)(r), ...(r.arm === "plain" && r.salt === 0 && r.at === 1 ? { result: "capped" as const } : {}) }));
    expect(cut.short).toContain("Cut off in a fight that would not end, and counted as not won: A Made-up Game, Hard 1 of 120.");
    expect(pageOf(arms(() => true)).short).not.toContain("Cut off");
  });

  it("says how many of a person's runs they left, how many cannot be read, and how those ended", () => {
    const of = (more: Partial<Exam>) => pageOf(arms(() => true), more).short;
    expect(of({ sat: sat.map((s, i) => ({ ...s, left: i > 4 })) })).toContain("The person won 4 of 8 (3 of them left before the end);");
    expect(of({})).not.toMatch(/left before the end|no player can be set to/);
    expect(of({ none: 2, unread: { runs: 1, won: 1 } })).toContain("Left out: 2 runs of under 40 actions, 1 that no player can be set to (the person won it).");
    expect(of({ unread: { runs: 3, won: 2 } })).toContain("3 that no player can be set to (the person won 2 of them)");
  });

  it("names a game nobody has played yet, and says how much of the exam there is", () => {
    const { short } = pageOf(() => null);
    expect(short).toContain("Not played yet: A Made-up Game, Hard (4 of 8)");
    expect(short).toContain("1 of the 2 runs it wants are played");
  });
});
