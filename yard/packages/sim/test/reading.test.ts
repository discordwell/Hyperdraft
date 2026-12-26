// The reading of a build (src/reading*.ts) on made-up runs whose answer is known.

import { describe, expect, it } from "vitest";
import type { Arm, Facts, Failed, Played, Read } from "../src/reading.ts";
import { factsOf, fisher, holm, knownFrom, rankTest, room, signFlip } from "../src/reading.ts";
import { ALIKE, alike, bySeed } from "../src/reading-since.ts";
import { apartInLots, student } from "../src/how-sure.ts";
import { candidates, hints } from "../src/reading.ts";
import { SHAPE, patience } from "../src/reading-plan.ts";
import { mix, unit } from "../src/model.ts";
import { filed, lines as marked, page } from "../src/reading-words.ts";
import type { World } from "./reading-world.ts";
import { lostTo, readWorld, row } from "./reading-world.ts";

/** The lines as they are read, without the marks that make their beginnings bold. */
const lines = (f: Facts): string[] => marked(f).map((l) => l.replaceAll("**", ""));

const NAMES: Readonly<Record<string, string>> = { c_axe: "Long Axe", c_mud: "Mud" };

const read = (played: readonly Played[], over: Partial<Read> = {}): Facts =>
  factsOf({ game: "made", title: "Made Up", commit: "a1b2c3d4e5f6", built: "2026-12-20", read: "2026-12-22", minutes: 35, played, failed: [], refused: [], pilot: null, before: null, paid: false, kinds: [], stated: true, cardName: (id) => NAMES[id] ?? id, ...over });

/** Kinds of deck the build has, whatever their cards. */
const KINDS = ["ember", "tide"].map((name) => ({ name, cards: [] }));

const PLAIN: Arm = { arm: "plain", who: "strongest", quick: false };

const plain = (who: "strongest" | "habits", won: number, lost: number, at: () => ReturnType<typeof lostTo> = () => lostTo(2, 2)): Played[] =>
  Array.from({ length: won + lost }, (_, i) => ({ arm: { ...PLAIN, who }, row: { ...(i < won ? row() : at()), seed: i } }));

const seeds = (salt: number) => (c: { readonly seeds: string; readonly from: number }, i: number) => (c.seeds === "dev" ? 1e6 : 2e6) + salt * 50_000 + c.from + i;

describe("what a page says", () => {
  // 2026-12-22: a run that stood still was counted as lost and named nowhere.
  it("a run that never ended is the first line, with its fight and a seed", () => {
    const stuck = row({ result: "capped", act: 2, seed: 777, fights: [{ act: 2, day: 4, case: "f_giant", name: "The Giant", tier: "elite", hpIn: 60, hpOut: 60, maxHp: 70, turns: 100, won: false }] });
    const l = lines(read([...plain("strongest", 15, 15), { arm: PLAIN, row: stuck }]));
    expect(l[0]).toBe("BROKEN: 1 run never ended in The Giant (Act 2). Seed 777 shows it.");
    expect(l[1]).toContain("won 15 of 30 runs");
  });

  // The page goes where everybody can read it.
  it("says why a run stopped with no folder of this machine in it", () => {
    const l = lines(read(plain("strongest", 5, 5), { failed: [{ arm: PLAIN, seed: 1, why: "cannot open /home/someone/yard/x.ts: gone" }] }));
    expect(l[0]).toMatch(/^BROKEN: .*x\.ts: gone/);
    expect(l.join("\n")).not.toContain("someone");
  });

  // 2026-12-22: a game one of the players is not made for was told as a broken build.
  it("calls a build broken where no player can play it, and not where one is not made for it", () => {
    const refused = [{ who: "habits", why: "it needs a map" }] as const;
    expect(lines(read([], { refused }))[0]).toContain("BROKEN");
    expect(lines(read(plain("strongest", 5, 5), { refused })).join("\n")).not.toContain("BROKEN");
  });

  // 2026-12-22: runs a machine gave up on were told as broken, and the long ones, most of them wins, were missing from the count unsaid.
  it("runs given up for the time they took are never called broken, and are owned up to beside the wins once they are more than one in twenty", () => {
    const slowWins = plain("strongest", 10, 30).map((p) => ({ ...p, row: { ...p.row, seconds: p.row.result === "won" ? 90 : 10 } }));
    const line = (played: readonly Played[], n: number): string => {
      const l = lines(read(played, { failed: Array.from({ length: n }, (_, k) => ({ arm: PLAIN, seed: 40 + k, why: "no end after 5 minutes" })) }));
      expect(l.join("\n")).not.toContain("BROKEN");
      return l[0]!;
    };
    expect(line(slowWins, 3)).toContain("won 10 of 40 runs, so 14 to 40 in 100. Not counted: 3 long runs that were not finished, most of them likely wins.");
    expect(line(plain("strongest", 1, 39), 3)).toContain("Not counted: 3 long runs that were not finished, so the true share may differ.");
    expect(line(slowWins, 2)).not.toContain("not finished");
  });
});

describe("cards", () => {
  // The promise of the page: what it calls sure is so, and what only luck set apart is not named.
  it("a reading finds the card that wins runs and the one that loses them, among sixty", () => {
    const w: World = { base: -0.4, habits: -1, rewards: 13, seconds: 1, cards: Array.from({ length: 60 }, (_, i) => ({ id: `x${i}`, worth: i === 7 ? 1.6 : i === 8 ? -2 : 0 })) };
    const f = read(readWorld(w, 6000, seeds(2)).played);
    const named = f.cards!.tried.filter((c) => c.p < 0.05).map((c) => c.id);
    expect(named).toEqual(["x7", "x8"]);
  });

  it("among sixty cards that do nothing it names one in at most one reading of ten", () => {
    const w: World = { base: 0, habits: 0, rewards: 13, seconds: 1, cards: Array.from({ length: 60 }, (_, i) => ({ id: `x${i}`, worth: 0 })) };
    const wrong = Array.from({ length: 40 }, (_, k) => read(readWorld(w, 1200, seeds(10 + k)).played)).filter((f) => f.cards!.tried.some((c) => c.p < 0.05));
    expect(wrong.length).toBeLessThanOrEqual(4);
  });

  // 2026-12-22: cards met late looked good, for only runs that get far meet them.
  it("the hint of a card is what drawing it did, not how good the runs were that lived to be offered it", () => {
    // Late cards are offered only to runs that got far. Taking one does nothing.
    const w: World = { base: 0, habits: 0, rewards: 12, seconds: 1, cards: [{ id: "a", worth: 0 }, { id: "b", worth: 0 }, { id: "c", worth: 2.5 }] };
    const { played } = readWorld(w, 1500, seeds(3));
    const h = hints(played);
    expect(h[0]!.id).toBe("c");
    expect(candidates(h.map((x) => ({ ...x, took: 4 })), 4)).toEqual({ best: [], worst: [] });
  });
});

describe("kinds of deck", () => {
  const w = (good: number): World => ({ base: -0.6, habits: 0, rewards: 13, seconds: 1, cards: Array.from({ length: 40 }, (_, i) => ({ id: `x${i}`, worth: i % 4 === 1 ? good : i % 4 === 2 ? -good : 0, kind: ["ember", "tide", "root", "gale"][i % 4]! })) });
  /** Runs with one kind of deck forced. */
  const went = (deck: string, won: number, n = 40): Played[] => Array.from({ length: n }, (_, i) => ({ arm: { ...PLAIN, arm: "deck", deck }, row: { ...(i < won ? row() : lostTo(2, 2)), seed: i } }));
  const deckLine = (played: readonly Played[]): string | undefined => lines(read(played, { kinds: KINDS })).find((l) => /kinds? of deck wins? /.test(l));

  // The same promise for kinds of deck.
  it("finds the kind that wins and the kind that never does", () => {
    const f = read(readWorld(w(1), 3000, seeds(4)).played);
    expect(f.decks!.tried.map((t) => t.name)[0]).toBe("tide");
    expect(f.decks!.tried.at(-1)!.name).toBe("root");
    expect(f.decks!.tried[0]!.stands).toBe("better");
    expect(f.decks!.tried.at(-1)!.stands).toBe("short");
  });

  it("where all do the same it sets one apart in at most one reading of ten", () => {
    const wrong = Array.from({ length: 40 }, (_, k) => read(readWorld(w(0), 1000, seeds(60 + k)).played)).filter((f) => f.decks!.tried.some((t) => t.stands === "better" || t.stands === "short"));
    expect(wrong.length).toBeLessThanOrEqual(4);
  });
});

describe("what the last change did", () => {
  const THEN = { commit: "9".repeat(40), built: "2026-12-18", known: null, otherList: false };
  const then = (ps: readonly Played[]): Played[] => ps.map((p) => ({ ...p, arm: { ...p.arm, arm: "before" } as Arm }));

  // The same promise for two builds.
  it("the same build twice is said to have moved in at most one reading of ten", () => {
    const w: World = { base: -0.5, habits: -0.5, rewards: 13, seconds: 1, cards: [{ id: "a", worth: 0 }] };
    const first = Array.from({ length: 40 }, (_, k) => lines(read(readWorld({ ...w, before: w }, 700, seeds(200 + k)).played, { before: THEN }))[0]!);
    expect(first.filter((l) => l.startsWith("No change that shows")).length).toBeGreaterThanOrEqual(36);
  });

  /** Runs of one player on the seeds from 0: `wins` says which are won; the rest are lost in Act 2. Each wins as many fights as `fights` says. */
  const ran = (who: "strongest" | "habits", quick: boolean, n: number, wins: (seed: number) => boolean, fights: (seed: number) => number): Played[] =>
    Array.from({ length: n }, (_, seed) => ({ arm: { ...PLAIN, who, quick }, row: { ...(wins(seed) ? row() : lostTo(2, 2)), seed, fights: Array.from({ length: fights(seed) }, () => ({ ...lostTo(2, 2).fights[0]!, won: true })) } }));
  /** The page of a build, as it is on file beside the page. */
  const onFile = (f: Facts): Facts => JSON.parse(JSON.stringify(f)) as Facts;

  // 2026-12-22: a build that lost 18 seeds and won 1 was told as "nothing moved", for each page's counts alone were compared.
  it("two builds whose counts are too close to call and whose runs, seed by seed, are not: it is harder", () => {
    const old = onFile(read([...ran("strongest", false, 40, (s) => s < 34, (s) => (s < 34 ? 14 : 6)), ...ran("habits", false, 44, (s) => s < 37, (s) => (s < 37 ? 14 : 6))]));
    const now = [...ran("strongest", false, 40, (s) => (s >= 8 && s < 34) || s === 39, (s) => (s < 8 ? 9 : 14)), ...ran("habits", false, 44, (s) => s >= 4 && s < 33, (s) => (s < 4 ? 8 : 14))];
    expect(fisher({ won: 27, runs: 40 }, { won: 34, runs: 40 })).toBeGreaterThan(0.05);
    const first = (more: object = {}): string => lines(read(now, { before: { ...THEN, commit: old.commit, known: knownFrom(old, { kit: "k1", quick: false }, 40), ...more }, last: old }))[0]!;
    expect(first()).toMatch(/^Harder than the build before .*, (likely|sure)\. .* won 27 of 40 where it had won 34/);
    // Where the players judge a move otherwise than they did, that they win less is no word on the game.
    expect(first({ judged: ["value", "player"] })).not.toContain("Harder than");
    // Builds came between that nobody read.
    expect(first({ between: 2 })).toContain("the build last read");
  });

  // 2026-12-22: a seed both players lost was counted as two signs that the build is harder.
  it("two players that lose the same seeds are one sign for each seed, not two", () => {
    // Eight seeds lost by both: 16 runs won only there.
    const both = (wins: (s: number) => boolean): Played[] => (["strongest", "habits"] as const).flatMap((who) => ran(who, false, 40, wins, () => 10));
    const f = read([...both((s) => s >= 8), ...then(both(() => true))], { before: THEN });
    expect(f.before!.since!.like[0]).toMatchObject({ onlyThen: 16, onlyNow: 0 });
    expect(lines(f)[0]).toMatch(/^Harder than the build before \(999999999\), likely\. /);
  });

  // 2026-12-22: a kit that plays otherwise was set beside the runs of the one before it, as if the build had changed.
  it("a page kept by an older kit counts whole once a few of its runs, played again by this one, come out alike, and only by those few where one does not", () => {
    const [then, now] = [ran("strongest", false, 60, (s) => s < 40, (s) => (s < 40 ? 14 : 6)), ran("strongest", false, 60, (s) => s < 20, (s) => (s < 20 ? 14 : 6))];
    const old = onFile(read(then));
    const newer = (ps: readonly Played[]): Played[] => ps.map((p) => ({ ...p, row: { ...p.row, kit: "k2" } }));
    const again = (n: number, other = -1): Played[] => newer(then.slice(0, n)).map((p, i) => ({ arm: { ...PLAIN, arm: "before" }, row: { ...p.row, ...(i === other ? { deck: ["else"] } : {}) } }));
    const f = (replayed: readonly Played[]): Facts => read([...newer(now), ...replayed], { before: { ...THEN, commit: old.commit }, last: old });
    expect(lines(f(again(10)))[0]).toMatch(/^Harder than .*, sure\. On the same seeds the strongest test player won 20 of 60 where it had won 40\./);
    expect(f(again(10)).fights!.tolls[0]!.then).toMatchObject({ runs: 60 });
    // One run that the newer kit plays otherwise, and the rest of the page's tell nothing of what this kit would do.
    expect(f(again(10, 7)).before!.since!.like[0]!.now.runs).toBe(10);
    expect(f(again(10, 7)).fights!.tolls[0]!.then).toMatchObject({ runs: 10 });
    expect(f(again(4)).before!.since!.like[0]!.now.runs).toBe(4);
  });

  // 2026-12-22: the build before was played by a weaker player of the same name, and the new build was told as easier.
  it("a player that has taken up a setting since is not the player of the page before, though the kit is the same", () => {
    const as = (player: string, won: number): Played[] => ran("strongest", false, 60, (s) => s < won, (s) => (s < won ? 14 : 6)).map((p) => ({ ...p, row: { ...p.row, player } }));
    const first = (was: string, now: string): string => {
      const old = onFile(read(as(was, 20)));
      return lines(read(as(now, 40), { before: { ...THEN, commit: old.commit }, last: old }))[0]!;
    };
    expect(first("strongest", "strongest --deep 4")).toMatch(/^Too few runs of the build before/);
    expect(first("strongest --deep 4", "strongest --deep 4")).toMatch(/^Easier than .*, sure\. .* won 40 of 60 where it had won 20/);
    // A search that is bounded is the same player.
    expect(first("strongest --deep 4", "strongest --deep 4 --max-steps 5000")).toMatch(/^Easier than /);
  });

  // 2026-12-22: 17 of 38 won by the player whole stood beside 9 of 77 won by its quick form, as if the build had got harder by that.
  it("a page before that was made with the player in its other form: like is set beside like, and the two pages' counts are said to be of two players", () => {
    const old = onFile(read([...ran("strongest", false, 38, (s) => s % 9 < 4 && s < 37, (s) => 13 + (s % 7)), ...ran("strongest", true, 19, (s) => s % 4 === 0, (s) => 12 + (s % 6))]));
    const now = [...ran("strongest", true, 77, (s) => s % 9 === 2, (s) => 9 + (s % 7)), ...ran("strongest", false, 17, (s) => s === 1, (s) => 9 + (s % 6))];
    const pilot = { quick: true, runs: 6, strongestAlone: 1, quickAlone: 0, times: 3 };
    expect(knownFrom(old, { kit: "k1", quick: true }, 40)).toBeNull();
    const [first] = lines(read(now, { pilot, before: { ...THEN, commit: old.commit, known: null }, last: old }));
    // The 19 seeds of the quick form and the 17 of the whole that both builds have.
    expect(first).toMatch(/won \d of 36 where it had won 1\d\. .* won 17 of 38 there and 4 here/);
  });

  // 2026-12-22: more runs were told to die in Act 4, an act the build before did not have.
  it("a run that has an act more: says so, and not that more runs die in that act", () => {
    const now = [...plain("strongest", 20, 54).map((p) => (p.row.result === "won" ? { ...p, row: { ...p.row, act: 4 } } : p)), ...plain("strongest", 0, 6, () => lostTo(4, 2))];
    const [first] = lines(read([...now, ...then(plain("strongest", 75, 5))], { before: THEN }));
    expect(first).toMatch(/^Harder than the build before .* 4 acts now, and was 3\./);
    expect(first).not.toContain("Act 4");
  });

  // 2026-12-22: runs of the build before were counted among this one's.
  it("the build before is played on the seeds of this one, by both players, and none of its runs is counted as this one's", () => {
    const w: World = { base: 0, habits: 0, rewards: 13, seconds: 1, cards: [{ id: "a", worth: 0 }, { id: "b", worth: 0 }] };
    const { played, given } = readWorld({ ...w, before: { ...w, base: -9 } }, 1500, seeds(5));
    const of = (arm: string, who: string): number[] => played.filter((p) => p.arm.arm === arm && p.arm.who === who && !p.arm.quick).map((p) => p.row.seed);
    for (const who of ["strongest", "habits"]) {
      expect(of("before", who)).toHaveLength(SHAPE.beforeEach);
      expect(of("before", who).every((s) => of("plain", who).includes(s))).toBe(true);
    }
    expect(given.findIndex((c) => c.arm.arm === "before")).toBeLessThan(given.findIndex((c) => c.arm.arm === "drawn"));
    const f = read(played, { before: THEN });
    expect(f.runs).toBe(played.filter((p) => p.arm.arm !== "before").length);
    expect(lines(f)[0]).toMatch(/^Easier than the build before .*, sure\. On the same seeds the strongest test player won \d+ of 80 where it had won 0 and /);
  });

  // 2026-12-22: a player that chose by a better list won more, and the build was told as easier.
  it("where the list of what the cards are worth changed too, both builds are played with cards drawn, and the players' own runs prove nothing", () => {
    const w: World = { base: 0, habits: -1, rewards: 13, seconds: 1, cards: ["a", "b", "c", "d", "e", "f", "g", "h"].map((id, i) => ({ id, worth: 0, kind: i < 4 ? "ember" : "tide" })) };
    const { played } = readWorld({ ...w, before: { ...w, base: -9 }, otherList: true }, 2500, seeds(5));
    const its = (arm: string): Played[] => played.filter((p) => p.arm.arm === arm);
    const drawn = new Set(its("drawn").map((p) => p.row.seed));
    expect(its("before")).toHaveLength(SHAPE.beforeEach);
    expect(its("before").every((p) => p.arm.arm === "before" && p.arm.take === SHAPE.take && drawn.has(p.row.seed))).toBe(true);
    const first = (ps: readonly Played[]): string => lines(read(ps, { before: { ...THEN, otherList: true } }))[0]!;
    expect(first(played)).toMatch(/^Easier than the build before .*, sure\./);
    const drew = (arm: "drawn" | "before", won: number): Played[] => plain("strongest", won, 80 - won).map((p) => ({ ...p, arm: { ...PLAIN, arm, take: 0.75 } }));
    expect(first([...plain("strongest", 90, 10), ...drew("drawn", 22), ...drew("before", 20)])).toMatch(/^No change that shows since .* won 22 of 80 where it had won 20/);
  });
});

describe("what the fights take", () => {
  type Foe = { readonly act: number; readonly case: string; readonly tier?: "normal" | "elite" | "boss" };
  /** A run that meets these, each taking so much health, and falls at the last where it is lost. */
  const met = (seed: number, foes: readonly (Foe & { readonly takes: number; readonly turns?: number })[], lost = false): Played => {
    const fights = foes.map((f, i) => ({ act: f.act, day: i + 1, case: f.case, name: `The ${f.case}`, tier: f.tier ?? "normal", hpIn: 60, hpOut: lost && i === foes.length - 1 ? 0 : 60 - f.takes, maxHp: 70, turns: f.turns ?? 4, won: !(lost && i === foes.length - 1) }));
    const last = fights.at(-1)!;
    return { arm: PLAIN, row: { ...(lost ? { ...row({ result: "lost" }), end: { case: last.case, name: last.name, tier: last.tier, hpIn: 60, maxHp: 70 } } : row()), act: Math.max(...foes.map((f) => f.act)), seed, fights } };
  };
  const wide = (i: number): number => (i % 5) - 2;
  const THEN = { commit: "9".repeat(40), built: "2026-12-18", known: null, otherList: false };
  const then = (ps: readonly Played[]): Played[] => ps.map((p) => ({ ...p, arm: { ...p.arm, arm: "before" } as Arm }));
  /** `cases`: the fights the build before has, met there or not. */
  const with_ = (now: readonly Played[], was: readonly Played[] | null, cases: readonly string[] | null = null): string[] => lines(read([...now, ...(was === null ? [] : then(was))], was === null ? {} : { before: { ...THEN, cases } }));
  const N = 40;
  const all = (of: (i: number) => Played): Played[] => Array.from({ length: N }, (_, i) => of(i));

  // 2026-12-22: a boss that came to stand beside another halved what the old one ended, and was told as making it easier.
  it("a fight the build before did not have is told as new, with what it ends of the runs that met it; one it had and no run met there is not", () => {
    // Act 2 has two bosses now where it had one, so each is met by half the runs.
    const lost = (i: number): boolean => i >= 5 && i % 4 < 2;
    const now = all((i) => met(i, [...(i % 3 === 0 ? [{ act: 2, case: "Stray", takes: 9 }] : []), { act: 2, case: i % 2 === 0 ? "Old King" : "New King", tier: "boss", takes: 20 + wide(i) }], lost(i)));
    const was = all((i) => met(i, [{ act: 2, case: "Old King", tier: "boss", takes: 20 + wide(i) }], lost(i)));
    const l = with_(now, was, ["Old King", "Stray"]);
    expect(l.find((x) => x.startsWith("New foes"))).toContain(`and ended ${now.filter((p) => p.row.end?.case === "New King").length} of the 20 runs that met it.`);
    expect(l.join("\n")).not.toMatch(/New foes:.*Stray|Old King[^;.]*before/);
    // Where that build's fights cannot be read, no foe is called new for not having been met there.
    expect(with_(now, was).join("\n")).not.toContain("New foes");
  });

  // 2026-12-22: two players on one seed were counted as two answers, so a fight was called changed by luck.
  it("one build read twice, by two players that fare alike on a seed, a few of whose fights go badly: hardly ever called changed, and never surely, however few of its seeds one reading has", () => {
    // Each foe is met by half the seeds, and takes 2 or, one time in five, 25.
    const foes = Array.from({ length: 16 }, (_, f) => ({ act: 1 + (f >> 3), case: `Foe ${f}`, tier: f % 4 === 3 ? ("elite" as const) : ("normal" as const) }));
    const its = (from: number, n: number, k: number): Played[] =>
      Array.from({ length: n }, (_, i) => from + i).flatMap((seed) =>
        (["strongest", "habits"] as const).map((who, w) => {
          const p = met(seed, foes.flatMap((f, j) => (unit(mix(k, seed, j)) < 0.5 ? [{ ...f, takes: (unit(mix(k, seed, j, 1)) < 0.2 ? 25 : 2) + (mix(k, seed, j, w) % 2) }] : [])));
          return { ...p, arm: { ...PLAIN, who } };
        }),
      );
    const pages = Array.from({ length: 80 }, (_, k) => (k % 2 === 0 ? with_(its(0, 20, k), its(100, 60, k)) : with_(its(0, 60, k), its(40, 20, k))).join("\n"));
    expect(pages.filter((t) => /than before|\(was [^)]*, (likely|sure)\)/.test(t)).length).toBeLessThanOrEqual(8);
    expect(pages.filter((t) => /\(sure\) takes? (more|less)|\(was [^)]*, sure\)/.test(t))).toEqual([]);
  });

  // 2026-12-22: a page with more runs of the weaker player told every fight as dearer.
  it("more runs of the player that loses the more health make no fight dearer: the build before is told as this one's mix of players would have found it", () => {
    const by = (who: "strongest" | "habits", n: number): Played[] => Array.from({ length: n }, (_, i) => ({ ...met(i, [{ act: 1, case: "Rat", takes: (who === "habits" ? 20 : 4) + wide(i) }, { act: 1, case: "Ogre", tier: "elite", takes: (who === "habits" ? 30 : 14) + wide(i) }]), arm: { ...PLAIN, who } }));
    const l = with_([...by("strongest", 20), ...by("habits", 60)], [...by("strongest", 60), ...by("habits", 20)]).join("\n");
    // Counted run by run, the build before took 8 and 18.
    expect(l).toContain("Act 1 ordinary 16, hard 26.");
    expect(l).not.toMatch(/than before|\(was [^)]*, (likely|sure)\)/);
  });
});

describe("the page before, and this one", () => {
  const onFile = (f: Facts): Facts => JSON.parse(JSON.stringify(f)) as Facts;
  const went = (deck: string, won: number, n = 40, more: object = {}): Played[] => Array.from({ length: n }, (_, i) => ({ arm: { ...PLAIN, arm: "deck", deck, ...more }, row: { ...(i < won ? row() : lostTo(2, 2)), seed: i } }));
  const OLD = "a1b2c3d4e5f6";
  const next_ = (last: Facts, over: Partial<Read> = {}): Partial<Read> => ({ commit: "b".repeat(40), built: "2026-12-21", last, before: { commit: OLD, built: "2026-12-20", known: null, otherList: false }, kinds: KINDS, ...over });
  const deckLine = (f: Facts): string | undefined => lines(f).find((l) => /kinds? of deck wins? /.test(l));
  /** Runs that no run of `plain` is alike to. */
  const other = (won: number, lost: number): Played[] => plain("strongest", won, lost).map((p) => ({ ...p, row: { ...p.row, deck: ["else"] } }));

  // 2026-12-22: an answer carried over from the page before stood there as if this build had been asked.
  it("a question there was no time for keeps the answer of the page before, and says of which build it is, from page to page", () => {
    const old = onFile(read([...plain("strongest", 40, 40), ...went("ember", 30), ...went("tide", 2)], { kinds: KINDS }));
    const second = onFile(read(other(30, 50), next_(old)));
    const its = deckLine(second);
    expect(its).toMatch(/ember 30 of 40 and tide 2 of 40; .*read on a1b2c3d4e/);
    const third = read(plain("strongest", 20, 60), next_(second, { commit: "c".repeat(40), before: { commit: "b".repeat(40), built: "2026-12-21", known: null, otherList: false } }));
    expect(deckLine(third)).toBe(its);
    // Asked again, the answer is this build's own.
    expect(deckLine(read([...other(30, 50), ...went("ember", 5), ...went("tide", 5)], next_(old)))).not.toContain("read on");
  });

  // 2026-12-22: nine runs of a new build put a page that said nothing in the place of one that said much.
  it("a reading of too few runs leaves the page there is, under one line that names its build and what broke in it", () => {
    const old = onFile(read(plain("strongest", 40, 40)));
    const words = page(old);
    const few = (n: number, commit: string, failed: readonly Failed[] = []): Facts => read([...other(0, n), ...other(n, 0).map((p): Played => ({ ...p, arm: { ...PLAIN, who: "habits" } }))], next_(old, { commit: commit.repeat(40), failed }));
    expect(filed(few(20, "b"), old, words)).toMatchObject({ stays: false, facts: { commit: "b".repeat(40) } });
    const once = filed(few(4, "b"), old, words);
    expect(once).toMatchObject({ stays: true, facts: { commit: OLD } });
    const added = (text: string): string[] => text.split("\n").filter((l) => !words.split("\n").includes(l));
    expect(added(once.text)).toEqual([expect.stringMatching(/bbbbbbbbb.* 8 runs/)]);
    // The next such build takes that line's place.
    const error: Failed = { arm: PLAIN, seed: 3, why: "TypeError: no foe there" };
    expect(added(filed(few(0, "c", [error]), old, once.text).text)).toEqual([expect.stringMatching(/ccccccccc.*no foe there.*Seed 3/)]);
    // A second, shorter reading of the page's own build changes nothing.
    expect(filed(few(4, "b"), { ...old, commit: "b".repeat(40) }, words).text).toBe(words);
  });

  // 2026-12-22: the best of several kinds was told by the runs it was picked on, so its luck was told as its strength.
  it("the kind of deck that did best is played again on seeds no kind was picked on, and those are what the page says", () => {
    const w: World = { base: -0.6, habits: 0, rewards: 13, seconds: 1, cards: Array.from({ length: 40 }, (_, i) => ({ id: `x${i}`, worth: i % 4 === 1 ? 1 : 0, kind: ["ember", "tide", "root", "gale"][i % 4]! })) };
    const { given } = readWorld(w, 3000, seeds(31));
    const its = (again: boolean) => given.flatMap((c) => (c.arm.arm === "deck" && (c.arm.again ?? false) === again ? Array.from({ length: c.runs }, (_, i) => c.from + i) : []));
    expect(its(true)).toHaveLength(SHAPE.again);
    expect(its(true).filter((s) => its(false).includes(s))).toEqual([]);
    // Of ember's first forty the thirty it was picked on were all won, and four of the ten after them.
    const first = (won: number) => lines(read([...plain("strongest", 17, 23), ...went("ember", 34), ...went("tide", 10), ...went("ember", won, 40, { again: true })], { kinds: KINDS }))[0];
    expect(first(30)).toContain("won 34 of 50 runs with a deck of ember");
    // The luck of the best of two, gone on other seeds: the first line is the player's own.
    expect(first(15)).toContain("won 17 of 40 runs");
  });
});

describe("the same game under another commit", () => {
  const pair = (n: number, other: (i: number) => object = () => ({})): Played[] => (["plain", "before"] as const).flatMap((arm) => Array.from({ length: n }, (_, i) => ({ arm: { arm, who: "strongest", quick: true }, row: { ...lostTo(2, 2), seed: i, commit: arm, seconds: arm === "plain" ? 3 : 4, ...(arm === "plain" ? other(i) : {}) } }) satisfies Played));

  // 2026-12-22: a build of the same rules was read whole again, and called changed by luck.
  it("is known by runs on the same seeds that all came out alike, and refuted by one that did not", () => {
    const same = (ps: readonly Played[]): boolean | null => alike(bySeed(ps.filter((p) => p.arm.arm === "plain"), []), bySeed(ps.filter((p) => p.arm.arm === "before"), []), false).same;
    expect(same(pair(3, (i) => (i === 2 ? { deck: ["c_axe"] } : {})))).toBe(false);
    // What a newer kit writes down otherwise is no difference in what the run did.
    expect(same(pair(ALIKE.runs, () => ({ kit: "k2", gifts: [{ act: 1, offered: ["g"], took: [], names: ["A Gift"] }] })))).toBe(true);
    // Fewer do once one of them got as far as any run there did; else what comes later in the game may differ.
    expect(same(pair(ALIKE.deep))).toBe(true);
    expect(same([...pair(ALIKE.deep), { ...pair(1)[1]!, row: { ...lostTo(3, 2), seed: 99 } }])).toBeNull();
  });

  // 2026-12-22: a build in which runs broke was told as the same game.
  it("is no such thing where a run that ended on the one breaks on the other, however many came out alike", () => {
    const [now, was] = [pair(20).slice(0, 20), pair(20).slice(20).map((p): Played => ({ ...p, arm: { ...p.arm, arm: "plain" } as Arm }))];
    const pilot = { quick: true, runs: 0, strongestAlone: 0, quickAlone: 0, times: 0 };
    const old = read(was, { pilot });
    const next_ = { pilot, commit: "b".repeat(40), last: old, before: { commit: old.commit, built: old.built, known: null, otherList: false } };
    const error = (seed: number): Failed => ({ arm: now[0]!.arm, seed, why: "TypeError: no foe there" });
    const endless = now.map((p, i): Played => (i < 12 ? p : { ...p, row: { ...p.row, result: "capped" } }));
    expect(read(now.slice(0, 12), next_).same).toMatchObject({ runs: 12 });
    for (const f of [read(endless, next_), read(now.slice(0, 12), { ...next_, failed: [error(12)] })]) {
      expect(f.same).toBeNull();
      expect(lines(f)[0]).toMatch(/^BROKEN: (8 runs never ended|1 run stopped with an error: TypeError: no foe there)/);
    }
    // A run given up for the time it took, or killed by the machine, says nothing of the game.
    for (const why of ["no end after 5 minutes", "its process ended (SIGKILL)"]) expect(read(now.slice(0, 12), { ...next_, failed: [{ ...error(12), why }] })).toMatchObject({ same: { runs: 12 }, broken: [] });
  });
});

describe("which runs are played", () => {
  // A card picked by its luck on some seeds is judged on others.
  it("the runs that make a claim of a card are on seeds no other run was played on, and a forced deck is on the plain runs' own", () => {
    const w: World = { base: 0, habits: 0, rewards: 13, seconds: 1, cards: Array.from({ length: 24 }, (_, i) => ({ id: `x${i}`, worth: 0, kind: ["ember", "tide"][i % 2]! })) };
    const { given } = readWorld(w, 2000, seeds(6));
    const seedsOf = (...arms: string[]): string[] => given.filter((c) => arms.includes(c.arm.arm)).flatMap((c) => Array.from({ length: c.runs }, (_, i) => `${c.seeds} ${c.from + i}`));
    const others = new Set(seedsOf("plain", "drawn", "deck"));
    expect(seedsOf("set").length).toBeGreaterThan(0);
    expect(seedsOf("set").some((s) => others.has(s))).toBe(false);
    const own = new Set(seedsOf("plain"));
    expect(seedsOf("deck").every((s) => own.has(s))).toBe(true);
  });

  // 2026-12-22: one run that does not end held two places of three for the last third of a reading.
  it("waits three times as long for a run as the slowest of its kind took, and never more than a fifth of its time: one that does not end held two slots of three for the last third of a reading", () => {
    const took = [20, 24, 75, 140, 286];
    expect(patience(took, 35)).toBe(7);
    expect(patience(took, 60)).toBe(12);
    expect(patience(took, 120)).toBe(15);
    expect(patience([2, 3, 4, 5, 120], 60)).toBe(6);
    // Before enough are known none is given up early, and no reading is so short that a run of a few minutes is.
    expect(patience([2], 60)).toBe(12);
    expect(patience([2, 2, 2, 2, 2], 60)).toBe(5);
    expect(patience(took, 5)).toBe(5);
  });
});

describe("how sure", () => {
  // Against figures from outside: Fisher's tea, R's wilcox.test and t.test, Student's sleepers.
  it("counts the chance of luck as the books do", () => {
    // Fisher's own tea: 3 of 4 against 1 of 4 is 0.486 on both sides. 13 of 14 against 6 of 14 is 0.013.
    expect(fisher({ won: 3, runs: 4 }, { won: 1, runs: 4 })).toBeCloseTo(0.4857, 4);
    expect(fisher({ won: 13, runs: 14 }, { won: 6, runs: 14 })).toBeCloseTo(0.0128, 3);
    expect(fisher({ won: 0, runs: 0 }, { won: 3, runs: 9 })).toBeCloseTo(1, 9);
    // Five of five one way is 1 in 32 on each side; 3 against 1, with sizes 2, 1, 1 and 1: 5 - 0 at least 3 far from 0.
    expect(signFlip([1, 1, 1, 1, 1])).toBeCloseTo(2 / 32, 9);
    expect(signFlip([2, 1, 1, -1])).toBeCloseTo(8 / 16, 9);
    expect(signFlip([0, 0])).toBe(1);
    // R: wilcox.test(1:10, 6:15, correct = TRUE, exact = FALSE)$p.value
    expect(rankTest([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [6, 7, 8, 9, 10, 11, 12, 13, 14, 15])).toBeCloseTo(0.0051, 3);
    expect(rankTest([1, 2, 3], [7, 8, 9])).toBe(1);
    expect([student(2.131, 15), student(4.303, 2), student(12.706, 1)].map((p) => Math.round(p * 1e4))).toEqual([500, 500, 500]);
    // Student's own sleepers, each given both drugs. R: t.test(..., paired = TRUE)$p.value
    const [a, b] = [[0.7, -1.6, -0.2, -1.2, -0.1, 3.4, 3.7, 0.8, 0, 2], [1.9, 0.8, 1.1, 0.1, -0.1, 4.4, 5.5, 1.6, 4.6, 3.4]].map((xs) => xs.map((x, lot) => ({ lot, x })));
    expect(apartInLots([{ weight: 1, a: a!, b: b! }])).toBeCloseTo(0.002833, 6);
    expect(apartInLots([{ weight: 1, a: a!, b: a! }])).toBe(1);
    expect(holm([0.01, 0.04, 0.03])).toEqual([0.03, 0.06, 0.06]);
    expect(room({ won: 50, runs: 100 }).map((x) => Math.round(x * 1000))).toEqual([404, 596]);
  });
});
