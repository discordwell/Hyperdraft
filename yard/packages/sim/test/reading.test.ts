// The reading of a build (src/reading*.ts) on made-up runs whose answer is known.

import { describe, expect, it } from "vitest";
import type { Arm, Facts, Failed, Played, Read } from "../src/reading.ts";
import { PICKED_ON, factsOf, fisher, holm, knownFrom, pilotOf, plainWhy, rankTest, room, signFlip } from "../src/reading.ts";
import { ALIKE, alike, bySeed } from "../src/reading-since.ts";
import { apartInLots, student } from "../src/how-sure.ts";
import { candidates, hints } from "../src/reading.ts";
import type { Chunk } from "../src/reading-plan.ts";
import { SHAPE, deckKinds, fitting, flagsOf, inTurn, mixes, next, patience } from "../src/reading-plan.ts";
import { mix, unit } from "../src/model.ts";
import { MOST_LINES, filed, lines as marked, page } from "../src/reading-words.ts";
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

/** Runs that met a card, told to take it or to leave it, with that many of them won. */
const told = (id: string, does: "always" | "never", won: number, runs: number): Played[] =>
  Array.from({ length: runs }, (_, i) => ({
    arm: { arm: "set", who: "strongest", quick: false, always: does === "always" ? [id] : [], never: does === "never" ? [id] : [] },
    row: { ...(i < won ? row() : lostTo(2, 2)), seed: i, cards: [{ act: 1, from: "reward", offered: [id], took: does === "always" ? id : null }] },
  }));

const seeds = (salt: number) => (c: { readonly seeds: string; readonly from: number }, i: number) => (c.seeds === "dev" ? 1e6 : 2e6) + salt * 50_000 + c.from + i;

describe("what a page says", () => {
  it("nothing happened: it says that no run ended, and nothing else", () => {
    expect(lines(read([]))).toEqual(["No run of this build came to an end, so there is nothing else to say about it."]);
  });

  it("a build nobody can play says so first", () => {
    const l = lines(read([], { refused: [{ who: "strongest", why: "it has no cards.ts\n    at x" }] }));
    expect(l[0]).toBe("BROKEN: the strongest test player cannot play this build at all: it has no cards.ts.");
  });

  it("a player that is not made for the game is said to be missing, and the build is not called broken", () => {
    const l = lines(read(plain("strongest", 5, 5), { refused: [{ who: "habits", why: "--habits x needs a map" }] }));
    expect(l[1]).toBe("The player with a person's habits cannot play this game yet, which is no fault of the build.");
    expect(l.join("\n")).not.toMatch(/BROKEN|--/);
  });

  it("all won: it gives the count and what it leaves room for, and names no place where runs end", () => {
    const [first] = lines(read(plain("strongest", 60, 0)));
    expect(first).toBe("On Hard the strongest test player won all 60 runs, so 94 in 100 at least.");
  });

  it("one page for each player: how often it wins, where its runs end, by act and by fight, with the health they came in with", () => {
    const l = lines(read([...plain("strongest", 50, 50), ...plain("habits", 10, 90, () => lostTo(1, 2))]));
    expect(l[0]).toBe("On Hard the strongest test player won 50 of 100 runs, so 40 to 60 in 100. All 50 lost ones ended in Act 2. The Queen (Act 2's boss) ended the most, 50 of the 50 that met it: they came with about 24 of 70 health.");
    expect(l[1]).toMatch(/^The player with a person's habits won 10 of 100 runs, so 6 to 17 in 100\. That is fewer than without them \(sure\)\. All 90 lost ones ended in Act 1\./);
  });

  it("says how the health of those that won the fight they mostly end in compares", () => {
    const beat = row({ fights: [{ act: 2, day: 9, case: "f_queen", name: "The Queen", tier: "boss", hpIn: 47, hpOut: 20, maxHp: 70, turns: 6, won: true }] });
    const line = (hpIn: number): string => lines(read([...plain("strongest", 0, 19), ...Array.from({ length: 39 }, (_, i) => ({ arm: PLAIN, row: { ...beat, seed: 100 + i, fights: beat.fights.map((f) => ({ ...f, hpIn })) } }))]))[0]!;
    expect(line(47)).toContain("The Queen (Act 2's boss) ended the most, 19 of the 58 that met it: they came with about 24 of 70 health, those that won it with about 47.");
    // Where both came with as much, it says nothing.
    expect(line(27)).toMatch(/19 of the 58 that met it\.$/);
    // Four that lost came with 20, 24, 68 and 70: half of them whole, so their health is not what told.
    const came = (hpIn: number, i: number): Played => ({ arm: PLAIN, row: { ...lostTo(2, 2), seed: i, end: { ...lostTo(2, 2).end!, hpIn }, fights: lostTo(2, 2).fights.map((f) => ({ ...f, hpIn })) } });
    const few = lines(read([...[20, 24, 68, 70].map(came), ...plain("strongest", 7, 0).map((p, i) => ({ ...p, row: { ...p.row, seed: 50 + i } })), ...Array.from({ length: 9 }, (_, i) => ({ arm: PLAIN, row: { ...beat, seed: 100 + i, fights: beat.fights.map((f) => ({ ...f, hpIn: 70 - 3 * i })) } }))]))[0]!;
    expect(few).toMatch(/ended the most, 4 of the 13 that met it\.$/);
    // Nor of eight and nine whose health lies as wide apart among themselves as the two means do from each other.
    const wide = lines(read([...[2, 4, 6, 8, 60, 64, 66, 70].map(came), ...plain("strongest", 7, 0).map((p, i) => ({ ...p, row: { ...p.row, seed: 50 + i } })), ...[4, 8, 60, 62, 64, 66, 68, 70, 70].map((hpIn, i) => ({ arm: PLAIN, row: { ...beat, seed: 100 + i, fights: beat.fights.map((f) => ({ ...f, hpIn })) } }))]))[0]!;
    expect(wide).toMatch(/ended the most, 8 of the 17 that met it\.$/);
  });

  it("a handful of runs: how few, and nothing else", () => {
    const l = lines(read([...plain("strongest", 13, 17), ...plain("habits", 1, 0)]));
    expect(l[1]).toBe("The player with a person's habits played only 1 run, too few to say anything of it.");
  });

  it("a few lost runs that each ended elsewhere: the acts, and no fight picked out", () => {
    const l = lines(read([...plain("strongest", 17, 0), ...plain("strongest", 0, 2, () => lostTo(2, 0)), ...plain("strongest", 0, 1), ...plain("strongest", 0, 1, () => lostTo(1, 1))]));
    expect(l[0]).toBe("On Hard the strongest test player won 17 of 21 runs, so 60 to 92 in 100. The lost ones ended in Act 1 (1) and Act 2 (3), and no fight ended more than 2.");
  });

  it("two players that did the same are not called apart", () => {
    const l = lines(read([...plain("strongest", 50, 50), ...plain("habits", 46, 54)]));
    expect(l[1]).toContain("Whether the habits cost it wins is too close to call.");
    expect(l[1]).toContain("The Queen again ended the most, 54");
  });

  it("where the strongest has a setting the player with habits lacks, the two are not set beside each other, and the page says why", () => {
    const f = read([...plain("strongest", 40, 0).map((p) => ({ ...p, row: { ...p.row, player: "strongest --bot t2 --deep 4" } })), ...plain("habits", 10, 30).map((p) => ({ ...p, row: { ...p.row, player: "habits" } }))]);
    expect(lines(f).join("\n")).not.toContain("than without them");
    expect(lines(f).at(-1)).toContain("so the two are not set beside each other");
    expect(lines(read([...plain("strongest", 40, 0), ...plain("habits", 10, 30)])).join("\n")).toContain("fewer than without them (sure)");
  });

  it("a run that never ended is the first line, with its fight and a seed", () => {
    const stuck = row({ result: "capped", act: 2, seed: 777, fights: [{ act: 2, day: 4, case: "f_giant", name: "The Giant", tier: "elite", hpIn: 60, hpOut: 60, maxHp: 70, turns: 100, won: false }] });
    const l = lines(read([...plain("strongest", 15, 15), { arm: PLAIN, row: stuck }]));
    expect(l[0]).toBe("BROKEN: 1 run never ended in The Giant (Act 2). Seed 777 shows it.");
    expect(l[1]).toContain("won 15 of 30 runs");
  });

  it("a run that never ended says whose fault it likely is, where the row knows", () => {
    const stuck = (idle: boolean) => row({ result: "capped", idle, act: 2, seed: 777, fights: [{ act: 2, day: 4, case: "f_giant", name: "The Giant", tier: "elite", hpIn: 60, hpOut: 60, maxHp: 70, turns: 100, won: false }] });
    const first = (idle: boolean): string => lines(read([...plain("strongest", 15, 15), { arm: PLAIN, row: stuck(idle) }]))[0]!;
    expect(first(true)).toBe("CUT OFF: 1 run never ended in The Giant (Act 2), and the test player stood still there though it could have hurt a foe or worked a step: most likely its fault, not the game's. Seed 777 shows it.");
    expect(first(false)).toBe("BROKEN: 1 run never ended in The Giant (Act 2), and the test player left no hit and no step undone in its last ten turns: look first whether the game lets that fight end. Seed 777 shows it.");
  });

  it("runs that failed alike are one line, with no folder of this machine in it", () => {
    const why = (day: number): string => `the game refused play:3 (act 2, day ${day}, action 40)\n    at step (/home/someone/builds/x/step.ts:3:1)`;
    const f = read(plain("strongest", 5, 5), { failed: [1, 2, 3].map((d) => ({ arm: PLAIN, seed: d, why: why(d) })) });
    expect(lines(f)[0]).toBe("BROKEN: 3 runs stopped with an error: the game refused play:3. Seed 1 shows it.");
    expect(plainWhy("cannot open /home/someone/yard/packages/core/x.ts: gone")).toBe("cannot open x.ts: gone");
  });

  it("says whose the runs are where an earlier version of the players played them, all or some", () => {
    const foot = (kits: readonly string[]): string => lines(read(plain("strongest", 20, 20).map((p, i) => ({ ...p, row: { ...p.row, kit: kits[i % kits.length]! } })), { kit: "k2" })).at(-1)!;
    expect(foot(["k1"])).toContain("How: 40 runs on Hard in 35 minutes. They were played by an earlier version of the test players, whose faults mended since may be in these numbers.");
    expect(foot(["k1", "k2", "k2", "k2"])).toContain(" Ten of them were played by an earlier version of the test players,");
    expect(foot(["k2"])).not.toContain("earlier version");
  });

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

  it("a build that is the same game as the one before keeps its page, under a line that says so", () => {
    const old = read(plain("strongest", 50, 50));
    const l = lines({ ...old, commit: "f".repeat(40), same: { commit: old.commit, built: old.built } });
    expect(l[0]).toBe("The same game as a1b2c3d4e, the build of 20 December 2026: 10 runs of both on the same seeds came out alike to the last card and point of health. So what follows was read of that one and stands.");
    expect(l.slice(1)).toEqual(lines(old));
  });

  it("is ten lines at the most, and names no id, flag or player's code name", () => {
    const w: World = { base: -0.2, habits: -1, rewards: 13, seconds: 1, cards: Array.from({ length: 40 }, (_, i) => ({ id: `id_${i}`, worth: i === 0 ? 2 : i === 1 ? -2 : 0, kind: ["ember", "tide", "root", "gale"][i % 4]! })) };
    const { played } = readWorld(w, 4000, seeds(1));
    const broken = ["a", "b", "c"].map((why, seed) => ({ arm: PLAIN, seed, why }));
    const name = (id: string): string => `Card ${id.slice(3)}`;
    const known = knownFrom(read(plain("strongest", 5, 95)), { kit: "k1", quick: false }, 40);
    const text = page(read(played, { failed: broken, cardName: name, kinds: KINDS, before: { commit: "9".repeat(40), built: "2026-12-18", known, otherList: false } }));
    const l = text.split("\n").filter((x) => x.startsWith("- "));
    expect(l.length).toBeLessThanOrEqual(MOST_LINES);
    expect(l.at(-1)).toMatch(/^- How: /);
    // With a line more at its foot, one less above.
    const asks = lines(read(played, { failed: broken, cardName: name, kinds: KINDS, stated: false, before: { commit: "9".repeat(40), built: "2026-12-18", known, otherList: false } }));
    expect(asks.length).toBeLessThanOrEqual(MOST_LINES);
    expect(asks.at(-2)).toMatch(/^How: /);
    expect(asks.at(-1)).toMatch(/^For this game's lead: /);
    expect(text).toMatch(/^# Made Up: the build of 20 December 2026 \(a1b2c3d4e\), read on 22 December 2026\n/);
    expect(text).not.toMatch(/id_|--|p4|prefer|omit|f_queen|strongest:/);
  });
});

describe("cards", () => {
  it("a card with a huge effect seen four times is not called", () => {
    const f = read([...plain("strongest", 50, 50), ...told("c_axe", "always", 4, 4), ...told("c_axe", "never", 0, 4), ...told("c_mud", "always", 20, 40), ...told("c_mud", "never", 20, 40)]);
    const text = lines(f).join("\n");
    expect(text).not.toMatch(/Nobody should/);
    expect(text).toMatch(/^How: .* Of \d+ cards the \d+ likeliest to matter were tried, and none stands out\./m);
    expect(text).not.toContain("Long Axe");
  });

  it("the same effect seen 40 times is, and the card that costs runs is the one to leave", () => {
    const text = lines(read([...told("c_axe", "always", 36, 40), ...told("c_axe", "never", 8, 40), ...told("c_mud", "always", 6, 40), ...told("c_mud", "never", 24, 40)])).join("\n");
    expect(text).toContain("Nobody should pass Long Axe: runs that met it came to 36 of 40 when they always took it and 8 of 40 when they never did (sure).");
    expect(text).toContain("Nobody should take Mud: runs that met it came to 6 of 40 when they always took it and 24 of 40 when they never did (sure).");
  });

  it("a run that never met the card says nothing of it", () => {
    const unmet = told("c_axe", "always", 0, 200).map((p) => ({ ...p, row: { ...p.row, cards: [] } }));
    const f = read([...told("c_axe", "always", 36, 40), ...told("c_axe", "never", 8, 40), ...unmet]);
    expect(f.cards?.tried[0]?.always).toMatchObject({ won: 36, runs: 40 });
  });

  it("where hardly any run is won it goes by how far they got; where all are won it calls none", () => {
    const got = (does: "always" | "never", act: number): Played[] => told("c_axe", does, 0, 40).map((p) => ({ ...p, row: { ...lostTo(act, 2, { seed: p.row.seed, cards: p.row.cards, fights: Array.from({ length: act * 5 }, () => ({ act, day: 1, case: "f_wolf", name: "The Wolf", tier: "normal", hpIn: 50, hpOut: 40, maxHp: 70, turns: 3, won: true })) }) } }));
    const f = read([...got("always", 3), ...got("never", 1)]);
    expect(lines(f).join("\n")).toContain("Nobody should pass Long Axe: runs that met it came to 15 fights won a run in 40 runs when they always took it and 5 fights won a run in 40 runs when they never did (sure).");
    expect(lines(read([...told("c_axe", "always", 40, 40), ...told("c_axe", "never", 38, 40)])).join("\n")).not.toMatch(/Long Axe/);
  });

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

  it("each kind forced, how often each won beside the player's own choice, and how many of them win", () => {
    expect(deckLine([...plain("strongest", 80, 120), ...went("ember", 16), ...went("tide", 32), ...went("root", 0), ...went("gale", 11), ...went("wax", 13)])).toBe(
      "Three of five kinds of deck win about as often as the player's own choice, or more; the bar is three: tide 32 of 40, ember 16 of 40, wax 13 of 40, gale 11 of 40 and root 0 of 40; its own choice 80 of 200. Each kind was forced: its cards always taken, the other kinds' never. Tide (sure) does better than its own choice. Root (sure) falls short. Gale may fall short, too few runs to tell. The best of five is partly luck, and there was no time to play it on other seeds.",
    );
  });

  it("where all are won every kind wins, and where none is won none does", () => {
    expect(deckLine([...plain("strongest", 40, 0), ...went("ember", 40), ...went("tide", 39)])).toContain("Two of two kinds of deck win about as often as the player's own choice, or more; the bar is three:");
    expect(deckLine([...plain("strongest", 0, 40), ...went("ember", 0), ...went("tide", 0)])).toMatch(/^No kind of deck wins yet; the bar is three: ember 0 of 40 and tide 0 of 40; its own choice 0 of 40\./);
  });

  it("where few runs are won, a kind that wins as often as the own choice still wins, and one that gets less far falls short", () => {
    /** Runs of one arm: so many won, the rest lost in this act. */
    const went2 = (arm: Arm, won: number, n: number, act: number): Played[] => Array.from({ length: n }, (_, i) => ({ arm, row: { ...(i < won ? row() : lostTo(act, 2)), seed: i, fights: Array.from({ length: i < won ? 20 : 4 * act }, () => ({ ...lostTo(act, 2).fights[0]!, won: true })) } }));
    const deck = (name: string, won: number, n: number, act: number): Played[] => went2({ ...PLAIN, arm: "deck", deck: name }, won, n, act);
    const line = deckLine([...went2(PLAIN, 6, 53, 3), ...deck("guard", 5, 30, 3), ...deck("tide", 3, 20, 3), ...deck("glow", 2, 30, 3), ...deck("wing", 0, 20, 1)]);
    expect(line).toBe(
      "Two of four kinds of deck win about as often as the player's own choice, or more; the bar is three: guard 5 of 30, tide 3 of 20, glow 2 of 30 and wing 0 of 20; its own choice 6 of 53. Each kind was forced: its cards always taken, the other kinds' never. By fights won in a run, wing (4, sure) falls short of the 12.9 of its own choice. Glow may fall short, too few runs to tell. The best of four is partly luck, and there was no time to play it on other seeds. So few runs are won that this is a first sign and no more.",
    );
  });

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

  it("a reading short of time has as many runs of each kind, before any card is tried", () => {
    const { played } = readWorld(w(0), 400, seeds(9));
    const each = ["ember", "tide", "root", "gale"].map((k) => played.filter((p) => p.arm.arm === "deck" && p.arm.deck === k && !p.arm.again).length);
    expect(Math.min(...each)).toBeGreaterThanOrEqual(SHAPE.plainLeast);
    expect(Math.max(...each) - Math.min(...each)).toBeLessThanOrEqual(SHAPE.deckChunk);
    const cut = readWorld({ ...w(0), seconds: 3 }, 660, seeds(9)).played;
    const few = ["ember", "tide", "root", "gale"].map((k) => cut.filter((p) => p.arm.arm === "deck" && p.arm.deck === k && !p.arm.again).length);
    expect(Math.min(...few)).toBeGreaterThan(0);
    expect(Math.max(...few) - Math.min(...few)).toBeLessThanOrEqual(SHAPE.deckChunk);
    expect(cut.some((p) => p.arm.arm === "drawn")).toBe(false);
  });

  it("says nothing of decks or cards that a few runs tried", () => {
    const l = lines(read([...plain("strongest", 25, 25), ...went("ember", 4, 12), ...went("tide", 0, 3), ...told("c_axe", "always", 1, 3)], { kinds: KINDS }));
    expect(l.at(-1)).toContain("There was no time for enough runs of each kind of deck (15 played) or single cards.");
    expect(l.join("\n")).not.toMatch(/ember|Long Axe/);
    // Not even a kind of deck was tried yet, or the game has none and one run was won.
    const foot = (kinds: Read["kinds"]): string => lines(read(told("c_axe", "always", 1, 6).map((p) => ({ ...p, arm: PLAIN })), { kinds })).at(-1)!;
    expect(foot(KINDS)).toContain("There was no time for kinds of deck or single cards.");
    expect(foot([])).toContain("There was no time for single cards.");
  });

  it("where there was time for some of the kinds alone, it says how many there are, and tells those that were played enough", () => {
    const kinds = Array.from({ length: 7 }, (_, i) => ({ name: `kind ${i}`, cards: [] }));
    const its = (played: readonly Played[]): string[] => lines(read([...plain("strongest", 20, 20), ...played], { kinds }));
    const two = its([...went("kind 0", 20), ...went("kind 1", 0), ...went("kind 2", 1, 3)]);
    expect(two.find((l) => l.includes("of deck"))).toMatch(/^One of the two kinds of deck there was time for wins about as often as the player's own choice, or more; the bar is three: kind 0 20 of 40 and kind 1 0 of 40; .* There was no time for the other five\.$/);
    expect(two.join("\n")).not.toContain("kind 2");
    // Too few of each to tell one from another: what they came to all the same, together.
    const few = its(kinds.flatMap((k, i) => went(k.name, i % 2, 7 + (i % 3))));
    expect(few.find((l) => l.includes("of deck"))).toBe("Runs with a kind of deck forced win less often than the player's own choice (likely): 3 of 55 against 20 of 40. They were of seven kinds, 7 to 9 runs each: too few to rank them.");
    expect(few.at(-1)).toContain("There was no time for single cards.");
    expect(its(kinds.flatMap((k) => went(k.name, 4, 8))).find((l) => l.includes("of deck"))).toBe("Whether a kind of deck forced wins less often than the player's own choice is too close to call: 28 of 56 against 20 of 40. They were of seven kinds, 8 runs each: too few to rank them.");
  });

  it("a build that states its kinds has them by the names a player would call them; one that does not is asked to", () => {
    const played = [...plain("strongest", 80, 120), ...went("the Show", 32), ...went("Bars", 0)];
    const kinds = [{ name: "the Show", cards: ["a"] }, { name: "Bars", cards: ["b"] }];
    const [stated, guessed, none] = [lines(read(played, { kinds })), lines(read(played, { kinds, stated: false })), lines(read(plain("strongest", 80, 120), { stated: false }))];
    expect(stated.join("\n")).toContain("One of two kinds of deck wins about as often as the player's own choice, or more; the bar is three: the Show 32 of 40 and Bars 0 of 40; its own choice 80 of 200.");
    expect(stated.join("\n")).toContain("The Show (sure) does better");
    expect(stated.join("\n")).not.toContain("lead");
    expect(guessed.at(-1)).toBe("For this game's lead: the build does not say which kinds of deck it is meant to be won with. Those above are a guess, from how its cards are marked or filed. List them in `Game.deckKinds`, each with its name and its cards, and the next reading forces those.");
    expect(none.at(-1)).toBe("For this game's lead: the build does not say which kinds of deck it is meant to be won with. List them in `Game.deckKinds`, each with its name and its cards, and the next reading forces those.");
  });

  it("a game that names no kinds: what the winning decks took in Act 1, against those that got as far and lost", () => {
    const with_ = (id: string, r: ReturnType<typeof row>, i: number): Played => ({ arm: PLAIN, row: { ...r, seed: i, cards: [{ act: 1, from: "reward", offered: [id, "c_mud"], took: id }] } });
    const played = [...Array.from({ length: 30 }, (_, i) => with_(i < 27 ? "c_axe" : "c_mud", row(), i)), ...Array.from({ length: 30 }, (_, i) => with_(i < 6 ? "c_axe" : "c_mud", lostTo(2, 2), 100 + i)), ...Array.from({ length: 30 }, (_, i) => with_("c_axe", lostTo(1, 2), 200 + i))];
    expect(lines(read(played)).join("\n")).toContain("What decks took in Act 1 tells the winners apart: Long Axe was in 27 of 30 that won and 6 of 30 that got as far and lost (sure)");
  });

  it("finds each kind's cards in whatever field of the game's own files them, or by any mention where none does", () => {
    const card = (id: string, rest: object) => ({ id, name: id, type: "skill", rarity: "common", archetype: "neutral", symbols: [], ...rest });
    const game = (cards: object[]) => ({ content: { cards: Object.fromEntries((cards as { id: string }[]).map((c) => [c.id, c])) } }) as never;
    const five = (kind: string, data: (k: string) => object) => Array.from({ length: 5 }, (_, i) => card(`${kind}${i}`, { mech: data(kind) }));
    const filed = game([...five("ember", (k) => ({ m: { road: k } })), ...five("tide", (k) => ({ m: { road: k, needs: "ember" } })), card("starter", { rarity: "starter", mech: { m: { road: "ember" } } })]);
    expect(deckKinds(filed, ["ember", "tide", "wax"])).toEqual({ kinds: [{ name: "ember", cards: ["ember0", "ember1", "ember2", "ember3", "ember4"] }, { name: "tide", cards: ["tide0", "tide1", "tide2", "tide3", "tide4"] }], unmarked: ["wax"] });
    const said = game([...five("ember", (k) => ({ does: [{ word: k }] })), ...five("tide", (k) => ({ pays: { [k]: 2 } }))]);
    expect(deckKinds(said, ["ember", "tide", "wax", "gale", "root"])?.kinds.map((k) => [k.name, k.cards.length])).toEqual([["ember", 5], ["tide", 5]]);
    // A game that names none: the files its cards are written in, but for one with most of them and one with next to none.
    const plainCards = game([...five("a", () => ({})), ...five("b", () => ({}))]);
    const of = (k: string, n: number) => Array.from({ length: n }, (_, i) => `${k}${i}`);
    const files = [{ name: "all", cards: [...of("a", 5), ...of("b", 5)] }, { name: "ash", cards: of("a", 5) }, { name: "start", cards: ["starter"] }, { name: "tide", cards: [...of("b", 5), "junk"] }];
    expect(deckKinds(plainCards, [], files)?.kinds).toEqual([{ name: "ash", cards: of("a", 5) }, { name: "tide", cards: of("b", 5) }]);
    expect(deckKinds(plainCards, [])).toBeNull();
  });
});

describe("what the last change did", () => {
  const THEN = { commit: "9".repeat(40), built: "2026-12-18", known: null, otherList: false };
  const then = (ps: readonly Played[]): Played[] => ps.map((p) => ({ ...p, arm: { ...p.arm, arm: "before" } as Arm }));

  it("two builds that play the same: nothing moved, with both counts", () => {
    const l = lines(read([...plain("strongest", 50, 50), ...then(plain("strongest", 47, 53))], { before: THEN }));
    expect(l[0]).toBe("No change that shows since the build before (999999999). On the same seeds the strongest test player won 50 of 100 where it had won 47. 97 of the 100 came out alike to the last card.");
    expect(l[1]).toContain("won 50 of 100 runs");
  });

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

  it("two builds whose counts are too close to call and whose runs, seed by seed, are not: it is harder", () => {
    // 40 and 44 seeds: 34 and 37 were won, 27 and 29 are; 16 were won only then, 1 only now.
    const old = onFile(read([...ran("strongest", true, 40, (s) => s < 34, (s) => (s < 34 ? 14 : 6)), ...ran("habits", true, 44, (s) => s < 37, (s) => (s < 37 ? 14 : 6))], { pilot: { quick: true, runs: 12, strongestAlone: 1, quickAlone: 0, times: 15 } }));
    const now = [...ran("strongest", true, 40, (s) => (s >= 8 && s < 34) || s === 39, (s) => (s < 8 ? 9 : 14)), ...ran("habits", true, 44, (s) => s >= 4 && s < 33, (s) => (s < 4 ? 8 : 14))];
    const by = { pilot: { quick: true, runs: 3, strongestAlone: 0, quickAlone: 0, times: 9 } };
    expect(fisher({ won: 27, runs: 40 }, { won: 34, runs: 40 })).toBeGreaterThan(0.05);
    const l = lines(read(now, { ...by, before: { ...THEN, commit: old.commit, known: knownFrom(old, { kit: "k1", quick: true }, 40) }, last: old }));
    expect(l[0]).toMatch(/^Harder than the build before \(a1b2c3d4e\), (likely|sure)\. On the same seeds the strongest test player won 27 of 40 where it had won 34 and the player with a person's habits won 29 of 44 where it had won 37\./);
    const first = (more: object): string => lines(read(now, { ...by, before: { ...THEN, commit: old.commit, known: knownFrom(old, { kit: "k1", quick: true }, 40), ...more }, last: old }))[0]!;
    // Where the players judge a move otherwise than they did, that they win less is no word on the game.
    expect(first({ judged: ["value", "player"] })).toBe(`${l[0]!.replace("Harder than", "The test players win less than on").replace(/, (likely|sure)\./, ", $1: the game changed, or their judgement did.")} The game's own value.ts and the test player's code changed too, so part of this may be how it plays and not the game.`);
    // Builds came between that nobody read.
    expect(first({ between: 2 })).toBe(l[0]!.replace("the build before", "the build last read"));
    // The page of a build from before the runs were kept has the counts alone.
    const { seeds: _none, ...without } = old;
    const known = knownFrom(without, { kit: "k1", quick: true }, 40);
    expect(lines(read(now, { ...by, before: { ...THEN, known } }))[0]).toMatch(/^No change that shows since .*: the strongest test player won 27 of 40 runs, and 34 of 40 then; /);
  });

  it("two players that lose the same seeds are one sign for each seed, not two", () => {
    // Eight seeds lost by both: 16 runs won only there.
    const both = (wins: (s: number) => boolean): Played[] => (["strongest", "habits"] as const).flatMap((who) => ran(who, false, 40, wins, () => 10));
    const f = read([...both((s) => s >= 8), ...then(both(() => true))], { before: THEN });
    expect(f.before!.since!.like[0]).toMatchObject({ onlyThen: 16, onlyNow: 0 });
    expect(lines(f)[0]).toMatch(/^Harder than the build before \(999999999\), likely\. /);
  });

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

  it("a player that has taken up a setting since, by which it wins more, is not the player of the page before, though the kit is the same", () => {
    const as = (player: string, ps: readonly Played[]): Played[] => ps.map((p) => ({ ...p, row: { ...p.row, player } }));
    const [weak, strong] = [ran("strongest", false, 60, (s) => s < 20, (s) => (s < 20 ? 14 : 6)), ran("strongest", false, 60, (s) => s < 40, (s) => (s < 40 ? 14 : 6))];
    const old = onFile(read(as("strongest", weak)));
    const f = read(as("strongest --bot t2 --deep 4", strong), { before: { ...THEN, commit: old.commit }, last: old });
    expect(lines(f)[0]).toMatch(/^Too few runs of the build before .* to say what changed\. The page of that build was made with an earlier version of these players/);
    // The same setting on both, and a run played again with its search bounded: one player.
    const same = onFile(read(as("strongest --bot t2 --deep 4", weak)));
    const [first, ...rest] = as("strongest --bot t2 --deep 4", strong);
    const g = read([{ ...first!, row: { ...first!.row, player: "strongest --bot t2 --deep 4 --max-steps 5000" } }, ...rest], { before: { ...THEN, commit: same.commit }, last: same });
    expect(lines(g)[0]).toMatch(/^Easier than .*, sure\. On the same seeds the strongest test player won 40 of 60 where it had won 20\./);
  });

  it("a page before that was made with the player in its other form: like is set beside like, and the two pages' counts are said to be of two players", () => {
    // Then: the player whole, 17 of 38. Now: its quick form, 9 of 77, and a few of the old build's seeds by that same form.
    const old = onFile(read([...ran("strongest", false, 38, (s) => s % 9 < 4 && s < 37, (s) => 13 + (s % 7)), ...ran("strongest", true, 19, (s) => s % 4 === 0, (s) => 12 + (s % 6))]));
    const now = [...ran("strongest", true, 77, (s) => s % 9 === 2, (s) => 9 + (s % 7)), ...ran("strongest", false, 17, (s) => s === 1, (s) => 9 + (s % 6))];
    const pilot = { quick: true, runs: 6, strongestAlone: 1, quickAlone: 0, times: 3 };
    const known = knownFrom(old, { kit: "k1", quick: true }, 40);
    expect(known).toBeNull();
    const l = lines(read(now, { pilot, before: { ...THEN, commit: old.commit, known }, last: old }));
    expect(l[0]).toMatch(/^(Harder|Runs get less far) than (in )?the build before \(a1b2c3d4e\), (likely|sure)\. On the same seeds the strongest test player won \d of 36 where it had won 1\d\. A run wins 11\.\d fights, and won 1[45](\.\d)?\./);
    expect(l[0]).toContain("The page of that build was made with players that looked further ahead than these, so its counts are not to be set beside these: on the same seeds the strongest test player won 17 of 38 there and 4 here.");
    // A page that told of the same form is not said to be of another for having had more runs in that one, played to choose between them.
    const both = { ...old, pilot, seeds: old.seeds!.map((s) => (s.quick ? s : { ...s, runs: [...s.runs, ...s.runs.map((r) => [r[0] + 1000, ...r.slice(1)] as unknown as typeof r)] })) };
    expect(lines(read(now, { pilot, before: { ...THEN, commit: old.commit, known }, last: both }))[0]).not.toContain("The page of that build was made with");
    // With no run of the same form on both, it claims nothing and says why.
    const whole = { ...old, seeds: old.seeds!.filter((s) => !s.quick) };
    expect(lines(read(now.filter((p) => p.arm.quick), { pilot, before: { ...THEN, commit: old.commit, known: null }, last: whole }))[0]).toMatch(/^Too few runs of the build before .* were played the way this one's were to say what changed\. The page of that build was made with players that looked further ahead than these/);
  });

  it("a page tells of one form of the player: runs in the other, played to choose between them, are set beside the build before only where its own are few", () => {
    const pilot = { quick: true, runs: 16, strongestAlone: 0, quickAlone: 0, times: 9 };
    const build = (n: number, wins: (seed: number) => boolean): Played[] => [...ran("strongest", true, n, wins, () => 10), ...ran("strongest", false, 16, () => true, () => 14)];
    const beside = (n: number): string => {
      const old = onFile(read(build(n, () => true), { pilot }));
      return lines(read(build(n, (s) => s % 2 === 0), { pilot, before: { ...THEN, commit: old.commit }, last: old }))[0]!;
    };
    expect(beside(40)).toContain("the strongest test player won 20 of 40 where it had won 40.");
    expect(beside(12)).toContain("the strongest test player won 22 of 28 where it had won 28.");
  });

  it("runs that end sooner where hardly any is won are enough to say so", () => {
    const then_ = then(ran("habits", false, 40, () => false, (s) => 10 + (s % 5)));
    const l = lines(read([...ran("habits", false, 40, () => false, (s) => 8 + (s % 5) + (s % 3)), ...then_], { before: THEN }));
    expect(l[0]).toMatch(/^Runs get less far than in the build before \(999999999\), sure\. On the same seeds the player with a person's habits won 0 of 40 where it had won 0\. A run wins 11 fights, and won 12\./);
  });

  it("a page before from before runs were kept: a line for each player it moved, by the counts, and a fight's by the runs that met it", () => {
    const fight = (hpOut: number) => ({ act: 1, day: 2, case: "f_wolf", name: "The Wolf", tier: "normal", hpIn: 60, hpOut, maxHp: 70, turns: 4, won: true });
    const hurt = (ps: readonly Played[], cost: number): Played[] => ps.map((p, i) => ({ ...p, row: { ...p.row, fights: [fight(60 - cost - (i % 3)), ...p.row.fights] } }));
    const { seeds: _runs, met: _met, ...old } = onFile(read([...plain("strongest", 48, 52), ...hurt(plain("habits", 20, 60, () => lostTo(1, 2)), 24)]));
    const known = knownFrom(old, { kit: "k1", quick: false }, 40);
    const l = lines(read([...plain("strongest", 50, 50), ...hurt(plain("habits", 20, 60), 5)], { before: { ...THEN, known }, last: old }));
    expect(l[0]).toMatch(/^Since the build before \(a1b2c3d4e\): the player with a person's habits dies (more|less) in Act [12], \d+ of 80 runs against \d+ of 80 \(sure\); dies (more|less) in Act [12], \d+ of 80 runs against \d+ of 80 \(sure\); loses 6 health in the first fight of Act 1, against 25 \(sure\)\.$/);
    expect(l[1]).toMatch(/^On Hard the strongest test player won 50 of 100/);
    // Half as many runs come to a boss that shares its act with a new one: it ends fewer runs, and is no easier.
    const met = (n: number, lost: number): Played[] => plain("strongest", n - lost, lost).map((p) => (p.row.result === "won" ? { ...p, row: { ...p.row, fights: [{ ...lostTo(2, 2).fights[0]!, hpOut: 5, won: true }] } } : p));
    const { seeds: _runs2, met: _met2, ...all } = onFile(read(met(80, 32)));
    const half = [...met(40, 16), ...plain("strongest", 40, 0).map((p) => ({ ...p, row: { ...p.row, seed: p.row.seed + 40 } }))];
    expect(lines(read(half, { before: { ...THEN, known: knownFrom(all, { kit: "k1", quick: false }, 40) }, last: all }))[0]).not.toContain("The Queen");
  });

  it("a run that has an act more: says so, and not that more runs die in an act the build before did not have", () => {
    const longer = (ps: readonly Played[]): Played[] => ps.map((p) => (p.row.result === "won" ? { ...p, row: { ...p.row, act: 4 } } : p));
    const now = [...longer(plain("strongest", 20, 54)), ...plain("strongest", 0, 6, () => lostTo(4, 2))];
    const l = lines(read([...now, ...then(plain("strongest", 20, 60))], { before: THEN }));
    expect(l[0]).toMatch(/^No change that shows since the build before .* the strongest test player won 14 of 74 where it had won 20\. A whole run is 4 acts now, and was 3\. 54 of the 74 came out alike to the last card\.$/);
    const fewer = lines(read([...now, ...then(plain("strongest", 75, 5))], { before: THEN }));
    expect(fewer[0]).toMatch(/^Harder than the build before \(999999999\), sure\. .* A whole run is 4 acts now, and was 3\./);
    expect(fewer[0]).not.toContain("Act 4");
  });

  it("says nothing of a change nobody would feel, however sure it is", () => {
    const light = (ps: readonly Played[], cost: number): Played[] => ps.map((p) => ({ ...p, row: { ...p.row, fights: [{ ...lostTo(1, 0).fights[0]!, hpIn: 60, hpOut: 60 - cost, won: true }, ...p.row.fights] } }));
    expect(lines(read([...light(plain("strongest", 50, 50), 1), ...then(light(plain("strongest", 50, 50), 0))], { before: THEN }))[0]).toMatch(/^No change that shows/);
  });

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

  it("where time was too short to play the build before, the page says that it cannot tell what changed", () => {
    const one = plain("strongest", 1, 0).map((p) => ({ ...p, arm: { ...PLAIN, arm: "before" } as Arm }));
    const foot = (played: readonly Played[]): string => lines(read(played, { before: THEN })).at(-1)!;
    expect(foot([...plain("strongest", 11, 9), ...one])).toContain("There was no time for enough runs to say what changed since the build before (999999999).");
    const both = plain("strongest", 10, 10).map((p) => ({ ...p, arm: { ...PLAIN, arm: "before" } as Arm }));
    expect(foot([...plain("strongest", 11, 9), ...both])).not.toContain("to say what changed");
  });

  it("where the list of what the cards are worth changed too, both builds are played with cards drawn, and the players' own runs prove nothing", () => {
    const w: World = { base: 0, habits: -1, rewards: 13, seconds: 1, cards: [...["a", "b", "c", "d"].map((id) => ({ id, worth: 0, kind: "ember" })), ...["e", "f", "g", "h"].map((id) => ({ id, worth: 0, kind: "tide" }))] };
    const { played } = readWorld({ ...w, before: { ...w, base: -9 }, otherList: true }, 2500, seeds(5));
    const its = (arm: string): Played[] => played.filter((p) => p.arm.arm === arm);
    expect(its("before").length).toBe(SHAPE.beforeEach);
    expect(its("before").every((p) => p.arm.arm === "before" && p.arm.take === SHAPE.take)).toBe(true);
    const drawn = new Set(its("drawn").map((p) => p.row.seed));
    expect(its("before").every((p) => drawn.has(p.row.seed))).toBe(true);
    // The rest of the reading is as ever.
    expect(its("plain").length).toBeGreaterThan(2 * SHAPE.plainLeast);
    expect(its("deck").length).toBeGreaterThanOrEqual(2 * SHAPE.plainLeast);
    expect(its("set").length).toBeGreaterThan(0);
    const other = { ...THEN, otherList: true };
    expect(lines(read(played, { before: other }))[0]).toMatch(/^Easier than the build before \(999999999\), sure\. Both were played with cards drawn at random, because the game's own list .* only be choosing better\. On the same seeds the strongest test player won \d+ of 80 where it had won 0\./);

    const drew = (arm: "drawn" | "before", won: number): Played[] => plain("strongest", won, 80 - won).map((p) => ({ ...p, arm: { ...PLAIN, arm, take: 0.75 } }));
    const own = plain("strongest", 90, 10);
    expect(lines(read([...own, ...drew("drawn", 22), ...drew("before", 20)], { before: other }))[0]).toMatch(/^No change that shows since .* the strongest test player won 22 of 80 where it had won 20\./);
    // Runs of the build before by the player's own choosing, from before the reader knew the list had changed.
    expect(lines(read([...own, ...drew("drawn", 22), ...then(plain("strongest", 10, 90))], { before: other }))[0]).toMatch(/^On Hard the strongest test player won 90 of 100/);
  });

  it("its own reading stands in for playing it again, where the same players made it", () => {
    const last = read(plain("strongest", 80, 20));
    const known = knownFrom(last, { kit: "k1", quick: false }, 40)!;
    expect(lines(read(plain("strongest", 30, 70), { before: { ...THEN, known } }))[0]).toContain("the strongest test player wins less, 30 of 100 runs against 80 of 100 (sure)");
    expect(knownFrom(last, { kit: "k2", quick: false }, 40)).toBeNull();
    expect(knownFrom(last, { kit: "k1", quick: true }, 40)).toBeNull();
    expect(knownFrom(read(plain("strongest", 5, 5)), { kit: "k1", quick: false }, 40)).toBeNull();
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

  it("by act, what an ordinary and a hard fight take beside the build before, those that changed first, though the wins do not tell the builds apart", () => {
    const build = (hard: number): Played[] => all((i) => met(i, [{ act: 1, case: "Rat", takes: 3 + wide(i) }, { act: 1, case: "Ogre", tier: "elite", takes: 10 + wide(i) }, { act: 2, case: "Owl", takes: 6 + wide(i + 1) }, { act: 2, case: "Bear", tier: "elite", takes: hard + wide(i) }]));
    const l = with_(build(27), build(16));
    expect(l[0]).toBe("The fights changed since the build before (999999999), and how often runs are won did not, as far as these runs tell. On the same seeds the strongest test player won 40 of 40 where it had won 40.");
    expect(l[2]).toBe("Act 2's hard fights (sure) take more than before. Health a fight takes (was, where that is 2 or more apart): Act 1 ordinary 3, hard 10; Act 2 ordinary 6, hard 27 (was 16).");
    expect(l[3]).toBe("The dearest fights: The Bear (Act 2's hard fight) takes 27 health (was 16, sure); The Ogre (Act 1's hard fight) takes 10; The Owl (Act 2) takes 6; The Rat (Act 1) takes 3.");
    // Where the players judge a move otherwise too, it says so beside what changed, once.
    const judged = lines(read([...build(27), ...then(build(16))], { before: { ...THEN, judged: ["value"] } }));
    expect(judged[2]).toBe(l[2]!.replace("than before.", "than before. The test players' judgement changed too, so this may be how they fight."));
    expect(judged[3]).toBe(l[3]);
    // With no build before, the same numbers alone, after how hard the build is.
    const alone = with_(build(27), null);
    expect(alone[0]).toMatch(/^On Hard the strongest test player won all 40 runs/);
    expect(alone[1]).toBe("Health a fight takes: Act 1 ordinary 3, hard 10; Act 2 ordinary 6, hard 27.");
  });

  it("a fight the build before did not have is said to be new, with what it ends among the runs that met it; one that it had and no run met there is not", () => {
    // Act 2 has two bosses now where it had one, so each is met by half the runs: the old one ends fewer, and is no easier.
    const now = all((i) => met(i, [{ act: 1, case: "Rat", takes: 0 }, { act: 1, case: i % 2 === 0 ? "Moth" : "Rat", takes: 0 }, { act: 2, case: i % 2 === 0 ? "Old King" : "New King", tier: "boss", takes: 20 + wide(i) }, ...(i % 3 === 0 ? [{ act: 2, case: "Stray", takes: 9 }] : [])], i >= 5 && i % 4 < 2));
    const was = all((i) => met(i, [{ act: 1, case: "Rat", takes: 0 }, { act: 1, case: "Rat", takes: 0 }, { act: 2, case: "Old King", tier: "boss", takes: 20 + wide(i) }], i >= 5 && i % 4 < 2));
    const l = with_(now, was, ["Rat", "Old King", "Stray"]);
    const ended = now.filter((p) => p.row.end?.case === "New King").length;
    expect(l.find((x) => x.startsWith("New foes"))).toBe(`New foes: The New King (Act 2's boss) takes ${Math.round((ended * 60 + now.filter((p) => p.row.fights.some((f) => f.case === "New King" && f.won)).reduce((s, p) => s + 60 - p.row.fights.find((f) => f.case === "New King")!.hpOut, 0)) / 20)} health and ended ${ended} of the 20 runs that met it. The Moth (Act 1) takes next to nothing.`);
    expect(l.join("\n")).not.toMatch(/New foes:.*Stray|Old King[^;.]*before/);
    // Where that build's fights cannot be read, no foe is called new for not having been met there.
    expect(with_(now, was).join("\n")).not.toContain("New foes");
  });

  it("the fights that take nothing or are over in two turns, and an act whose hard fights are no harder than the rest", () => {
    const now = all((i) => met(i, [{ act: 1, case: "Rat", takes: i % 2 === 0 ? 0 : 6, turns: i % 4 === 0 ? 2 : 5 }, { act: 1, case: "Thief", tier: "elite", takes: 3 + wide(i), turns: 5 }]));
    const line = with_(now, null).find((x) => x.includes("Of 100 fights"))!;
    const free = now.flatMap((p) => p.row.fights).filter((f) => f.hpOut >= f.hpIn).length;
    expect(line).toBe(`The hard fights of Act 1 are no harder than its ordinary ones. Health a fight takes: Act 1 ordinary 3, hard 3. Of 100 fights, those that cost nothing and those won by the second turn: Act 1 ${Math.round((100 * free) / 80)} and 13.`);
    // Half as much again of next to nothing: hardly more, and not called no more. A little less is no harder.
    const second = (hard: number): string => with_(all((i) => met(i, [{ act: 1, case: "Rat", takes: 2 + (i % 2) }, { act: 1, case: "Thief", tier: "elite", takes: hard + (i % 2) }])), null).find((x) => x.includes("Health a fight takes"))!;
    expect(second(3.5)).toMatch(/^The hard fights of Act 1 \(4 health against 3\) take hardly more than its ordinary ones\. Health a fight takes: Act 1 ordinary 3, hard 4\./);
    expect(second(1)).toMatch(/^The hard fights of Act 1 are no harder than its ordinary ones\. /);
    const harder = all((i) => met(i, [{ act: 1, case: "Rat", takes: 2 }, { act: 1, case: "Thief", tier: "elite", takes: 12 }]));
    // Twelve runs whose hard fight took anything from none to 36 cannot tell, and nor do nine runs of the build before.
    const unclear = harder.slice(0, 12).map((_, i) => met(i, [{ act: 1, case: "Rat", takes: 6 }, { act: 1, case: "Thief", tier: "elite", takes: i % 6 === 0 ? 36 : 0 }]));
    for (const runs of [harder, unclear]) expect(with_(runs, null).join("\n")).not.toMatch(/no harder|hardly more/);
    expect(with_(harder, harder.slice(0, 9)).join("\n")).toContain("Act 1 ordinary 2, hard 12.");
  });

  it("the four fights that take the most, with the runs each ended; a cheaper one is named too where it surely changed", () => {
    const build = (rat: number): Played[] => all((i) => met(i, [{ act: 1, case: "Rat", takes: rat + wide(i) }, { act: 1, case: "Owl", takes: 9 }, { act: 2, case: "Bear", tier: "elite", takes: 12 }, { act: 2, case: "Wolf", takes: 11 }, { act: 2, case: "King", tier: "boss", takes: 20 }], i < 10));
    const line = with_(build(8), build(3)).find((x) => x.startsWith("The dearest"));
    // What the count is of stands at the first that ended a run, be it not the dearest.
    const later = all((i) => met(i, [{ act: 1, case: "Bear", tier: "elite", takes: 30 }, { act: 1, case: "Wolf", takes: i < 4 ? 20 : 11 }], i < 4));
    expect(with_(later, null).find((x) => x.startsWith("The dearest"))).toContain("takes 30 health; The Wolf (Act 1) takes 16 and ended 4 of the 40 runs that met it.");
    // A boss that ended runs and no longer does.
    const boss = (takes: number, lost: number): Played[] => all((i) => met(i, [{ act: 1, case: "King", tier: "boss", takes: takes + wide(i) }], i < lost));
    expect(with_(boss(6, 0), boss(20, 20)).join("\n")).toContain("The King (Act 1's boss) takes 6 health and ended none of the 40 runs that met it (was 40 and 20 of 40, sure).");
    // Ten fell to the King with all 60 of their health, and 30 lost 20 to him.
    expect(line).toBe("The dearest fights: The King (Act 2's boss) takes 30 health and ended 10 of the 40 runs that met it; The Bear (Act 2's hard fight) takes 12; The Wolf (Act 2) takes 11; The Owl (Act 1) takes 9. Changed too: The Rat (Act 1) takes 8 health (was 3, sure).");
  });

  it("a hard fight or a boss that costs nothing or is over at once a third of the time is named; an ordinary fight that does is what an ordinary fight is", () => {
    const now = all((i) => met(i, [{ act: 1, case: "Rat", takes: 0, turns: 1 }, { act: 1, case: "Cave", tier: "elite", takes: i < 20 ? 0 : 9, turns: i < 30 ? 2 : 4 }, { act: 1, case: "Ring", tier: "elite", takes: i < 12 ? 0 : 9 }, { act: 1, case: "King", tier: "boss", takes: i < 16 ? 0 : 20 }]));
    expect(with_(now, null).find((x) => x.startsWith("The dearest"))).toMatch(/ Hardly a fight: The Cave \(Act 1's hard fight\), won for no health in 20 of 40 fights and by the second turn in 30; The King \(Act 1's boss\), 16 of 40 and by the second turn in 0\.$/);
  });

  it("the same build twice, or one whose fights differ by nothing anyone would feel, has no fight called more or less", () => {
    const build = (salt: number, more: number): Played[] => all((i) => met(i, [{ act: 1, case: "Rat", takes: 5 + more + (mix(i, salt) % 7) }, { act: 1, case: "Ogre", tier: "elite", takes: 12 + (mix(i, salt, 1) % 9) }]));
    for (const [a, b] of [[build(1, 0), build(2, 0)], [build(1, 0), build(1, 1)]] as const) expect(with_(a, b).join("\n")).not.toMatch(/than before|\(was [^)]*, (likely|sure)\)/);
    const called = Array.from({ length: 40 }, (_, k) => with_(build(100 + k, 0), build(200 + k, 0)).join("\n")).filter((t) => /than before|\(was [^)]*, (likely|sure)\)/.test(t));
    expect(called.length).toBeLessThanOrEqual(4);
  });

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

  it("more runs of the player that loses the more health make no fight dearer: the build before is told as this one's mix of players would have found it", () => {
    const by = (who: "strongest" | "habits", n: number): Played[] => Array.from({ length: n }, (_, i) => ({ ...met(i, [{ act: 1, case: "Rat", takes: (who === "habits" ? 20 : 4) + wide(i) }, { act: 1, case: "Ogre", tier: "elite", takes: (who === "habits" ? 30 : 14) + wide(i) }]), arm: { ...PLAIN, who } }));
    const l = with_([...by("strongest", 20), ...by("habits", 60)], [...by("strongest", 60), ...by("habits", 20)]).join("\n");
    // Counted run by run, the build before took 8 and 18.
    expect(l).toContain("Act 1 ordinary 16, hard 26.");
    expect(l).not.toMatch(/than before|\(was [^)]*, (likely|sure)\)/);
  });

  it("of forty foes, the one that luck alone sets apart is not named", () => {
    const foes = Array.from({ length: 40 }, (_, f) => `Foe ${f}`);
    // The first takes a little more now, as luck does with one foe of twenty.
    const build = (more: number): Played[] => all((i) => met(i + (more === 0 ? 0 : 500), foes.map((c, f) => ({ act: 1, case: c, takes: 6 + (f === 0 ? more : 0) + 3 * wide(i + f) }))));
    const f = read([...build(2), ...then(build(0))], { before: THEN });
    const first = f.fights!.foes.find((x) => x.case === "Foe 0")!;
    expect(first.takes - first.then!.takes).toBeGreaterThanOrEqual(2);
    expect(first.pTakes).toBeLessThan(0.05);
    expect(lines(f).join("\n")).not.toMatch(/\(was [^)]*, (likely|sure)\)/);
  });
});

describe("when it may be the player that is at fault", () => {
  const THEN = { commit: "9".repeat(40), built: "2026-12-18", known: null, otherList: false };
  const PARTS: Readonly<Record<string, string>> = { p_saw: "the Saw", p_hat: "the Hat" };
  /** Runs that chose ten cards and hold these parts; `gone` of the ten are no longer in the deck. */
  const held = (arm: "plain" | "before", won: number, gone: number, parts: (i: number) => readonly string[]): Played[] =>
    Array.from({ length: 40 }, (_, i) => {
      const took = Array.from({ length: 10 }, (_x, k) => (k < 5 ? "c_axe" : `x${k}`));
      const deck = ["start", "start", ...took.slice(gone).map((c, k) => (k % 2 === 0 ? `${c}+` : c))];
      return { arm: { arm, who: "strongest", quick: false }, row: { ...(i < won ? row() : lostTo(2, 2)), seed: i, cards: took.map((c) => ({ act: 1, from: "reward" as const, offered: [c, "c_mud"], took: c })), deck, relics: [...parts(i)] } };
    });
  const line = (played: readonly Played[]): string | undefined => lines(read(played, { before: THEN, partName: (id) => PARTS[id] ?? id })).find((l) => l.startsWith("Take these win rates lightly"));

  it("cards it chose and lost, and a part nearly every run holds since its wins fell, are one line", () => {
    expect(line([...held("plain", 4, 4, (i) => (i < 38 ? ["p_saw"] : [])), ...held("before", 24, 0, () => ["p_hat"])])).toBe(
      "Take these win rates lightly: it may be the player that fails here and not the game. The player lost 4 of the 10 cards it chose in a run, Long Axe the most. Nearly every run holds the Saw (38 of 40, and 0 of 40 on the build before).",
    );
  });

  it("a deck that keeps its cards or trades a few of them away, a part both builds give, and a new part with no fall in wins are no sign", () => {
    expect(line([...held("plain", 4, 2, () => ["p_hat"]), ...held("before", 24, 0, () => ["p_hat"])])).toBeUndefined();
    // One that wins most of its runs with the little it keeps knows what it does.
    expect(line([...held("plain", 34, 6, () => ["p_hat"]), ...held("before", 24, 0, () => ["p_hat"])])).toBeUndefined();
    expect(line([...held("plain", 4, 0, () => ["p_hat"]), ...held("before", 24, 0, () => ["p_hat"])])).toBeUndefined();
    expect(line([...held("plain", 24, 0, () => ["p_saw"]), ...held("before", 24, 0, () => ["p_hat"])])).toBeUndefined();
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

  it("a question there was no time for keeps the answer of the page before, with the build it was read on, from page to page", () => {
    const old = onFile(read([...plain("strongest", 40, 40), ...went("ember", 30), ...went("tide", 2)], { kinds: KINDS }));
    const second = onFile(read(other(30, 50), next_(old)));
    const its = deckLine(second);
    // By players that have been mended since, it says so.
    const byNewer = other(30, 50).map((p) => ({ ...p, row: { ...p.row, kit: "k2" } }));
    expect(deckLine(read(byNewer, next_(old)))).toContain("the build of 20 December 2026, by an earlier version of the test players; there was no time");
    expect(its).toMatch(/ember 30 of 40 and tide 2 of 40; its own choice 40 of 80\. .* \(This was read on a1b2c3d4e, the build of 20 December 2026; there was no time to ask it again\.\)$/);
    expect(lines(second).join("\n")).not.toMatch(/no time for .*kinds of deck/);
    const third = read(plain("strongest", 20, 60), next_(second, { commit: "c".repeat(40), before: { commit: "b".repeat(40), built: "2026-12-21", known: null, otherList: false } }));
    expect(deckLine(third)).toBe(its);
    // Asked again, the answer is this build's own.
    expect(deckLine(read([...other(30, 50), ...went("ember", 5), ...went("tide", 5)], next_(old)))).not.toContain("This was read on");
  });

  it("a build that plays the same keeps the page before word for word, a person's lines too, and gains what it lacked", () => {
    const old = onFile(read(plain("strongest", 40, 40), { kinds: KINDS }));
    const words = `# Made Up: the build of 20 December 2026 (a1b2c3d4e), read on 21 December 2026\n\n- **A line a person wrote.** It stands.\n- There was no time for enough runs to compare kinds of deck, or single cards.\n- How: 80 runs.\n`;
    const same = read(plain("strongest", 3, 3).map((p, i) => ({ ...p, row: { ...plain("strongest", 40, 40)[i < 3 ? i : 40 + i]!.row, kit: "k2" } })), next_(old));
    expect(same.same).toMatchObject({ commit: OLD, runs: 6 });
    expect(page(same, words)).toBe(`# Made Up: the build of 21 December 2026 (bbbbbbbbb), read on 22 December 2026\n\n- The same game as a1b2c3d4e, the build of 20 December 2026: 6 runs of both on the same seeds came out alike to the last card and point of health. So what follows was read of that one and stands.\n${words.split("\n").slice(2).join("\n")}`);
    // Without the words it says what the facts say.
    expect(lines(same).join("\n")).toContain("won 40 of 80 runs");
    const decks = read([...plain("strongest", 40, 0).slice(0, 5), ...plain("strongest", 40, 40).slice(40, 42), ...went("ember", 30), ...went("tide", 2)], next_(old));
    const l = page(decks, words).split("\n").filter((x) => x.startsWith("- "));
    expect(l[1]).toBe("- **A line a person wrote.** It stands.");
    expect(l[2]).toMatch(/^- \*\*One of two kinds of deck wins .*:\*\* ember 30 of 40 and tide 2 of 40; its own choice 40 of 80\./);
    expect(l.at(-1)).toBe("- How: 80 runs.");
    expect(l).toHaveLength(4);
    // A page of today says at its foot that there was no time, and stops saying it.
    const foot = (said: string): string => page(decks, words.replace(/- There was no time.*\n/, "").replace("80 runs.", `80 runs. ${said} The rest.`)).split("\n").find((x) => x.startsWith("- How: "))!;
    expect(foot("There was no time for kinds of deck or single cards.")).toBe("- How: 80 runs. There was no time for single cards. The rest.");
    expect(foot("There was no time for kinds of deck.")).toBe("- How: 80 runs. The rest.");
    // And the build after it is set beside all the runs there are.
    expect(decks.seeds![0]!.runs).toHaveLength(80);
  });

  it("what a person put right on the page of the build before is told on this one's, and on no page after", () => {
    const old = onFile(read(plain("strongest", 5, 35)));
    const words = page(old).replace("\n\n- ", "\n\n- **PUT RIGHT at 13:57: The Queen was our player's fault.** Take the wins below as too low.\n- **A line a person wrote.** It stands.\n- ");
    const second = read(other(30, 10), next_(old));
    const text = page(second, words);
    expect(text.split("\n").filter((l) => l.includes("person"))).toEqual([`- **On the page of the build before (a1b2c3d4e) a person put this right:** "PUT RIGHT at 13:57: The Queen was our player's fault. Take the wins below as too low."`]);
    const third = next_(onFile(second), { commit: "c".repeat(40), before: { commit: "b".repeat(40), built: "2026-12-21", known: null, otherList: false } });
    expect(page(read(plain("strongest", 20, 20), third), text)).not.toContain("put this right");
    // Nor where the build this one is set beside is another than that page's.
    expect(page(read(other(30, 10), { ...next_(old), before: { commit: "9".repeat(40), built: "2026-12-18", known: null, otherList: false } }), words)).not.toContain("put this right");
  });

  it("a reading of too few runs leaves the page there is, under one line that names its build and what broke in it", () => {
    const old = onFile(read(plain("strongest", 40, 40)));
    const words = page(old);
    const few = (n: number, commit: string, failed: readonly Failed[] = []): Facts => read([...other(0, n), ...other(n, 0).map((p): Played => ({ ...p, arm: { ...PLAIN, who: "habits" } }))], next_(old, { commit: commit.repeat(40), failed }));
    expect(filed(few(20, "b"), old, words)).toMatchObject({ stays: false, facts: { commit: "b".repeat(40) } });
    expect(filed(few(19, "b"), old, words)).toMatchObject({ stays: true, facts: { commit: OLD } });
    // A page that says no more than this one is worth no keeping.
    expect(filed(few(4, "b"), few(5, "c"), "- x\n").stays).toBe(false);
    const once = filed(few(4, "b"), old, words).text;
    const line = "- The build bbbbbbbbb, hosted after this one, is not read: there was time for 8 runs only, too few to say anything of it. So this page stays.";
    expect(once).toBe(words.replace("\n\n- ", `\n\n${line}\n- `));
    // The next such build takes that line's place, and a build that plays as the page's own takes it away.
    const error: Failed = { arm: PLAIN, seed: 3, why: "TypeError: no foe there" };
    expect(filed(few(0, "c", [error]), old, once).text).toBe(once.replace(line, "- The build ccccccccc, hosted after this one, is not read: no run of it came to an end. So this page stays. BROKEN: 1 run stopped with an error: TypeError: no foe there. Seed 3 shows it."));
    const same = read(plain("strongest", 40, 40).slice(0, 45), next_(old));
    expect(same.same).not.toBeNull();
    expect(filed(same, old, once)).toMatchObject({ stays: false, text: page(same, words) });
    // A second, shorter reading of the page's own build changes nothing.
    expect(filed(few(4, "b"), { ...old, commit: "b".repeat(40) }, words).text).toBe(words);
  });

  it("where the page before stands, only the kinds of deck are left to play, and nothing once it has them", () => {
    const ask = (kinds: Read["kinds"], given: readonly Chunk[]) => next({ whos: ["strongest"], kinds, given, played: plain("strongest", 5, 5), pilot: { quick: false, runs: 0, strongestAlone: 0, quickAlone: 0, times: 0 }, alike: { is: "same" }, own: read(plain("strongest", 40, 40)).seeds!, before: true, known: () => 0, byDrawn: false, design: null, gone: 0.1 });
    expect(ask(KINDS, [])).toMatchObject({ arm: { arm: "deck", deck: "ember" }, from: 0 });
    expect(ask([], [])).toBeNull();
  });

  it("the kind of deck that did best is played again on seeds no kind was picked on, and those are what the first line says", () => {
    const w: World = { base: -0.6, habits: 0, rewards: 13, seconds: 1, cards: Array.from({ length: 40 }, (_, i) => ({ id: `x${i}`, worth: i % 4 === 1 ? 1 : 0, kind: ["ember", "tide", "root", "gale"][i % 4]! })) };
    const { played, given } = readWorld(w, 3000, seeds(31));
    const again = given.filter((c) => c.arm.arm === "deck" && c.arm.again);
    expect(again.map((c) => (c.arm.arm === "deck" ? c.arm.deck : ""))).toEqual(again.map(() => "tide"));
    expect(again.reduce((s, c) => s + c.runs, 0)).toBe(SHAPE.again);
    const picked = new Set(given.filter((c) => c.arm.arm === "deck" && !c.arm.again).flatMap((c) => Array.from({ length: c.runs }, (_, i) => c.from + i)));
    expect(again.flatMap((c) => Array.from({ length: c.runs }, (_, i) => c.from + i)).some((s) => picked.has(s))).toBe(false);
    // Those runs, and the ones of its own that came after it was picked.
    const upTo = Math.max(...given.slice(0, given.indexOf(again[0]!)).flatMap((c) => (c.arm.arm === "deck" && c.arm.deck === "tide" ? [c.from + c.runs] : [])));
    expect(upTo).toBeLessThanOrEqual(PICKED_ON);
    const its = played.filter((p) => p.arm.arm === "deck" && p.arm.deck === "tide" && !p.arm.again).length;
    expect(read(played, { kinds: KINDS }).decks!.again).toMatchObject({ name: "tide", runs: SHAPE.again + its - PICKED_ON });

    // Of ember's first forty the thirty it was picked on were all won, and four of the ten after them.
    const on = (won: number) => lines(read([...plain("strongest", 17, 23), ...went("ember", 34), ...went("tide", 10), ...went("ember", won, 40, { again: true })], { kinds: KINDS }));
    expect(on(30)[0]).toMatch(/^On Hard the strongest test player won 34 of 50 runs with a deck of ember, so 54 to 79 in 100\. That kind did best, and these are seeds it was not picked on\. Left to itself the player won 17 of 40, so 29 to 58 in 100 \(the kind does better, likely\)\. All 23 lost ones ended in Act 2\./);
    expect(on(30).join("\n")).toContain("One of two kinds of deck wins about as often as the player's own choice, or more; the bar is three: ember 34 of 50 on seeds it was not picked on and tide 10 of 40;");
    // Of two that both won more, the one that falls off on other seeds is no longer one that wins.
    expect(on(5).join("\n")).toContain("None of two kinds of deck wins about as often");
    // The luck of the best of two, gone on other seeds: the first line is the player's own.
    expect(on(15)[0]).toMatch(/^On Hard the strongest test player won 17 of 40 runs, so/);
  });
});

describe("what choosing cards is worth", () => {
  /** Runs whose card at each of ten rewards was a roll; a taken one adds `worth` fights won, in the act it was taken in. */
  const rolled = (n: number, worth: readonly number[], won = 0, luck = 2): Played[] =>
    Array.from({ length: n }, (_, i) => {
      const cards = Array.from({ length: 10 }, (_x, k) => ({ act: k < 5 ? 1 : 2, from: "reward" as const, offered: ["a", "b", "c"], took: unit(mix(i, k, 77)) < 0.75 ? "a" : null }));
      const more = cards.reduce((s, c) => s + (c.took === null ? 0 : worth[c.act - 1]!), 0);
      const f = lostTo(2, 2).fights[0]!;
      const fights = Array.from({ length: Math.round(8 + more + luck * unit(mix(i, 5))) }, () => ({ ...f, won: true }));
      return { arm: { arm: "drawn", who: "strongest", quick: false, take: 0.75 }, row: { ...(i < won ? row() : lostTo(2, 2)), seed: i, cards, fights } };
    });

  it("a card nobody chose: what it does in each act, or that it costs nothing", () => {
    const line = (worth: readonly number[], n: number, over: Partial<Read> = {}): string => lines(read(rolled(n, worth), over)).find((l) => l.includes("nobody chose"))!;
    expect(line([1, -1], 300)).toMatch(/^A card nobody chose helps in Act 1 \((0\.[89]\d?|1(\.[01]\d?)?) fights won a run more than passing, sure\) and costs in Act 2 \((0\.[89]\d?|1(\.[01]\d?)?) fights won a run fewer than passing, sure\), in 300 runs where/);
    expect(line([0, 0], 300)).toMatch(/^Adding a card nobody chose costs nothing: in 300 runs where taking a random card or passing was a roll, it changed the fights won by 0\.\d a run at most, in any act\. So passing saves the deck nothing here\.$/);
    expect(line([0, 0], 300, { paid: true })).toContain("Passing pays something in this build, and that is counted in.");
    // Too close to call is no news, and has no line.
    expect(lines(read(rolled(45, [0, 0], 0, 12))).join("\n")).not.toContain("nobody chose");
    expect(line([0, 0], 20)).toBeUndefined();
  });

  it("the player's own picks beside random ones, by the same player only", () => {
    const line = (own: number, by: number, quick = false): string | undefined => lines(read([...plain("strongest", own, 80 - own), ...rolled(80, [0, 0], by).map((p) => ({ ...p, arm: { ...p.arm, quick } }))])).find((l) => l.includes("at random"));
    expect(line(20, 18)).toMatch(/^Choosing cards earned the strongest test player nothing that shows: 20 of 80 with its own picks, 18 of 80 with cards drawn at random \(too close to call\)\. Adding a card nobody chose costs nothing/);
    expect(line(60, 18)).toMatch(/^Choosing cards matters \(sure\): the strongest test player came to 60 of 80 with its own picks, 18 of 80 with cards drawn at random\./);
    expect(line(18, 60)).toMatch(/^The strongest test player chooses its cards worse than luck does \(sure\): /);
    expect(line(20, 18, true)).toBeUndefined();
  });
});

describe("the same game under another commit", () => {
  const pair = (n: number, other: (i: number) => object = () => ({})): Played[] => (["plain", "before"] as const).flatMap((arm) => Array.from({ length: n }, (_, i) => ({ arm: { arm, who: "strongest", quick: true }, row: { ...lostTo(2, 2), seed: i, commit: arm, seconds: arm === "plain" ? 3 : 4, ...(arm === "plain" ? other(i) : {}) } }) satisfies Played));

  it("is known by runs on the same seeds that all came out alike, and refuted by one that did not", () => {
    const same = (ps: readonly Played[], over = false): boolean | null => alike(bySeed(ps.filter((p) => p.arm.arm === "plain"), []), bySeed(ps.filter((p) => p.arm.arm === "before"), []), over).same;
    expect(same(pair(ALIKE.runs))).toBe(true);
    expect(same(pair(3, (i) => (i === 2 ? { deck: ["c_axe"] } : {})))).toBe(false);
    // What a newer kit writes down otherwise is no difference in what the run did.
    expect(same(pair(ALIKE.runs, () => ({ kit: "k2", gifts: [{ act: 1, offered: ["g"], took: [], names: ["A Gift"] }] })))).toBe(true);
    // Five are enough once one of them got as far as any run there did; else what comes later in the game may differ.
    expect(same(pair(ALIKE.deep))).toBe(true);
    const further = { ...pair(1)[1]!, row: { ...lostTo(3, 2), seed: 99 } };
    expect(same([...pair(ALIKE.deep), further])).toBeNull();
    // With no more runs to come, what there is must do.
    expect(same([...pair(ALIKE.least), further], true)).toBe(true);
    expect(same(pair(ALIKE.least - 1), true)).toBeNull();
  });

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

  it("where a run breaks on a seed the build before was not played on, that stands above the page that stays, now and on the page after", () => {
    const pilot = { quick: true, runs: 0, strongestAlone: 0, quickAlone: 0, times: 0 };
    const now = pair(12).slice(0, 12);
    const old = read(now.slice(0, 11), { pilot });
    const on = (last: Facts, commit: string, failed: readonly Failed[]): Partial<Read> => ({ pilot, commit, last, failed, before: { commit: last.commit, built: last.built, known: null, otherList: false } });
    const f = read(now, on(old, "b".repeat(40), [{ arm: now[0]!.arm, seed: 40, why: "TypeError: no foe there" }]));
    const text = page(f, page(old)).split("\n").filter((l) => l.startsWith("- "));
    expect(text[0]).toBe("- BROKEN: 1 run stopped with an error: TypeError: no foe there. Seed 40 shows it.");
    expect(text[1]).toMatch(/^- The same game as a1b2c3d4e,/);
    expect(lines(f).slice(0, 2)).toEqual(text.slice(0, 2).map((l) => l.slice(2)));
    expect(page(read(now, on(f, "d".repeat(40), [])), page(f, page(old)))).toContain("\n- BROKEN: 1 run stopped with an error: TypeError: no foe there. Seed 40 shows it.\n");
  });

  it("is asked first, with a few quick runs of each build", () => {
    const given: Chunk[] = [];
    const ask = () => next({ whos: ["strongest", "habits"], kinds: [], given, played: [], pilot: null, alike: { is: "ask", quick: true, both: true }, before: false, known: () => 0, byDrawn: false, design: null, gone: 0 }) as Chunk;
    while (given.length < 2 * ALIKE.runs) given.push(ask());
    const seedsOf = (arm: string): number[] => given.filter((c) => c.arm.arm === arm && c.arm.quick).map((c) => c.from);
    expect(seedsOf("before")).toEqual(Array.from({ length: ALIKE.runs }, (_, i) => i));
    expect(seedsOf("plain")).toEqual(seedsOf("before"));
  });
});

describe("which runs are played", () => {
  it("tells each card always in half of the mixes, whatever it tells of any other, and is balanced after every second", () => {
    const cards = ["a", "b", "c", "d", "e", "f", "g", "h"];
    const table = mixes(cards);
    for (const c of cards) for (const d of cards) if (c !== d) for (const given of ["always", "never"] as const) expect(table.filter((m) => m.always.includes(c) && m[given].includes(d))).toHaveLength(4);
    for (let i = 0; i < 16; i += 2) for (const c of cards) expect(table.slice(i, i + 2).filter((m) => m.always.includes(c))).toHaveLength(1);
  });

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

  it("the build before is played on the seeds its own page has no run of, and wholly where that page had the player in its other form", () => {
    const row20 = plain("strongest", 10, 10).map((p) => ({ ...p, arm: { ...p.arm, quick: true } }));
    const given: Chunk[] = [{ file: "x", arm: { ...PLAIN, quick: true }, seeds: "confirm", from: 0, runs: 60 }];
    const ask = (quickRuns: number, wholeRuns: number) => next({ whos: ["strongest"], kinds: [], given, played: row20, pilot: { quick: true, runs: 9, strongestAlone: 0, quickAlone: 0, times: 9 }, alike: { is: "no" }, before: true, known: (_who, quick) => (quick ? quickRuns : wholeRuns), byDrawn: false, design: null, gone: 0.1 });
    expect(ask(30, 0)).toMatchObject({ arm: { arm: "before", quick: true }, from: 30 });
    expect(ask(0, 38)).toMatchObject({ arm: { arm: "before", quick: true }, from: 0 });
    expect(ask(70, 0)).toMatchObject({ arm: { arm: "plain" } });
    // Where the page's runs count only once some were played again, the next to play is the first that neither has.
    given.push({ file: "b", arm: { ...PLAIN, arm: "before", quick: true }, seeds: "confirm", from: 0, runs: 10 });
    expect(ask(0, 0)).toMatchObject({ arm: { arm: "before", quick: true }, from: 10 });
    expect(ask(17, 0)).toMatchObject({ arm: { arm: "before", quick: true }, from: 17 });
  });

  it("after twenty runs of each player, the kinds of deck come before more of them", () => {
    const w: World = { base: 0, habits: 0, rewards: 13, seconds: 10, cards: Array.from({ length: 24 }, (_, i) => ({ id: `x${i}`, worth: 0, kind: ["ember", "tide"][i % 2]! })) };
    const { played } = readWorld(w, 1000, seeds(12));
    const of = (arm: string, who = "strongest"): number => played.filter((p) => p.arm.arm === arm && p.arm.who === who && !p.arm.quick).length;
    expect(of("plain")).toBeGreaterThanOrEqual(SHAPE.first);
    expect(of("plain")).toBeLessThan(SHAPE.plainLeast);
    expect(of("deck") / 2).toBeGreaterThanOrEqual(12);
  });

  it("begins no more kinds of deck than there is time to play often enough, not always the same ones, and none where there is time for one alone", () => {
    const names = Array.from({ length: 15 }, (_, i) => `kind ${i}`);
    const w: World = { base: 0, habits: 0, rewards: 13, seconds: 60, cards: names.flatMap((kind, i) => Array.from({ length: 5 }, (_, k) => ({ id: `x${i}_${k}`, worth: 0, kind }))) };
    const kindsAt = (seconds: number): number[] => {
      const { played } = readWorld(w, seconds, seeds(14));
      return names.map((n) => played.filter((p) => p.arm.arm === "deck" && p.arm.deck === n && !p.arm.again).length).filter((n) => n > 0);
    };
    // Room for some forty runs after each player's twenty, then for a hundred, for five hundred, and for next to none.
    expect(kindsAt(6_000).every((n) => n >= 12)).toBe(true);
    expect(kindsAt(6_000).length).toBeGreaterThanOrEqual(2);
    expect(kindsAt(10_000).every((n) => n >= 12)).toBe(true);
    expect(kindsAt(10_000).length).toBeGreaterThan(kindsAt(6_000).length);
    expect(kindsAt(40_000)).toHaveLength(15);
    expect(kindsAt(4_000)).toEqual([]);
    const kinds: Read["kinds"] = names.map((name) => ({ name, cards: [] }));
    const first = new Set(Array.from({ length: 40 }, (_, i) => inTurn(kinds, `commit ${i}`)[0]!.name));
    expect(first.size).toBeGreaterThan(7);
    expect([...inTurn(kinds, "a")].sort((a, b) => kinds.indexOf(a) - kinds.indexOf(b))).toEqual(kinds);
  });

  it("the kind of deck that did best is played again before any kind gets a second go, and while the kinds are still being played the plain runs go on", () => {
    const row20 = plain("strongest", 10, 10);
    const chunk = (deck: string, runs: number): Chunk => ({ file: deck, arm: { ...PLAIN, arm: "deck", deck }, seeds: "confirm", from: 0, runs });
    const given: Chunk[] = [{ file: "x", arm: PLAIN, seeds: "confirm", from: 0, runs: 20 }, chunk("ember", 20), chunk("tide", 20)];
    const deck = (name: string, won: number, n: number): Played[] => plain("strongest", won, n - won).map((p) => ({ ...p, arm: { ...PLAIN, arm: "deck", deck: name } }));
    const ask = (played: readonly Played[]) => next({ whos: ["strongest"], kinds: KINDS, given, played: [...row20, ...played], pilot: { quick: false, runs: 0, strongestAlone: 0, quickAlone: 0, times: 0 }, alike: { is: "no" }, before: false, known: () => 0, byDrawn: false, design: null, gone: 0.3 });
    expect(ask([...deck("ember", 5, 10), ...deck("tide", 9, 20)])).toMatchObject({ arm: PLAIN, from: 20 });
    expect(ask([...deck("ember", 12, 20), ...deck("tide", 9, 20)])).toMatchObject({ arm: { arm: "deck", deck: "ember", again: true }, from: SHAPE.againFrom });
  });

  it("goes on playing while runs still fit, however long a chunk of many took, and gives out fewer as the time runs out", () => {
    const min = 60_000;
    // Fourteen runs in one chunk took twenty minutes: half an hour is time for that many again, and two minutes for one.
    const took = Array.from({ length: 14 }, (_, i) => (i % 2 === 0 ? 1.2 : 1.6) * min);
    expect(fitting(14, 30 * min, took)).toBe(14);
    expect(fitting(14, 10 * min, took)).toBe(6);
    expect(fitting(14, 2.5 * min, took)).toBe(1);
    expect(fitting(14, 2.3 * min, took)).toBe(0);
    // Once many are known, the longest of them is time enough.
    expect(fitting(14, 2 * min, [...took, ...took])).toBe(1);
  });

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

  it("where too few runs drew cards to name one to try, the time that is left goes to whatever has the fewest runs", () => {
    const deck = (name: string, runs: number): Chunk => ({ file: name, arm: { ...PLAIN, arm: "deck", deck: name }, seeds: "confirm", from: 0, runs });
    const given: Chunk[] = [{ file: "x", arm: PLAIN, seeds: "confirm", from: 0, runs: 48 }, { file: "y", arm: { ...PLAIN, arm: "drawn", take: SHAPE.take }, seeds: "dev", from: 0, runs: 5 }, deck("ember", 44), deck("tide", 41)];
    const ask = (more: readonly Chunk[]) => next({ whos: ["strongest"], kinds: KINDS.slice(0, 2), given: [...given, ...more], played: plain("strongest", 10, 10), pilot: { quick: false, runs: 0, strongestAlone: 0, quickAlone: 0, times: 0 }, alike: { is: "no" }, before: false, known: () => 0, byDrawn: false, design: { who: "strongest", cards: [], size: 1 }, gone: 0.8 });
    expect(ask([])).toMatchObject({ arm: { arm: "deck", deck: "tide" }, from: 41 });
    expect(ask([deck("tide", 10)])).toMatchObject({ arm: { arm: "deck", deck: "ember" }, from: 44 });
  });

  it("both players get as many plain runs, and one that cannot play gets none", () => {
    const w: World = { base: 0, habits: 0, rewards: 3, seconds: 1, cards: [{ id: "a", worth: 0 }] };
    const { played } = readWorld(w, 200, seeds(7));
    const of = (who: string): number => played.filter((p) => p.arm.arm === "plain" && p.arm.who === who && !p.arm.quick).length;
    expect(Math.abs(of("strongest") - of("habits"))).toBeLessThanOrEqual(SHAPE.chunkRuns);
    // Late or not, neither is left with a run or two.
    expect(readWorld({ ...w, seconds: 20 }, 400, seeds(7)).played.filter((p) => p.arm.arm !== "plain")).toEqual([]);
    expect(next({ whos: ["strongest"], kinds: [], given: [], played: [], pilot: null, alike: { is: "no" }, before: false, known: () => 0, byDrawn: false, design: null, gone: 0 })).toMatchObject({ arm: PLAIN });
    expect(next({ whos: [], kinds: [], given: [], played: [], pilot: null, alike: { is: "no" }, before: false, known: () => 0, byDrawn: false, design: null, gone: 0 })).toBeNull();
  });

  const slow = (worth: number): World => ({ base: 0, habits: 0, rewards: 13, seconds: 50, quick: { times: 12, worth }, cards: Array.from({ length: 24 }, (_, i) => ({ id: `x${i}`, worth: 0, kind: ["ember", "tide"][i % 2]! })) });

  it("where the player is slow for nothing, its quick form plays the rest, and the page says so", () => {
    const { played, pilot } = readWorld(slow(0), 16_000, seeds(8));
    // The made-up runs of the two players are drawn apart, so here they are given the same results.
    const same = played.filter((p) => p.arm.arm === "plain" && p.arm.who === "strongest").map((p) => ({ ...p, row: { ...p.row, result: p.row.seed % 2 === 0 ? ("won" as const) : ("lost" as const) } }));
    expect(pilotOf(same)).toMatchObject({ quick: true, strongestAlone: 0, quickAlone: 0, times: 12 });
    expect(pilot!.runs).toBeGreaterThan(0);
    const f = read([...plain("strongest", 0, 20), ...plain("strongest", 60, 40).map((p) => ({ ...p, arm: { ...p.arm, quick: true } }))], { pilot: { quick: true, runs: 16, strongestAlone: 1, quickAlone: 2, times: 12 } });
    expect(lines(f)[0]).toContain("won 60 of 100 runs");
    expect(lines(f).at(-1)).toContain("both players look less far ahead than they can, which takes 12 times as long: of 16 seeds played both ways, one was won only by looking further and two only without.");
  });

  it("where the quick form wins less, or is no quicker, or was hardly tried, the player itself plays them all", () => {
    const { played, pilot, given } = readWorld(slow(-9), 40_000, seeds(8));
    expect(pilot).toMatchObject({ quick: false, quickAlone: 0 });
    expect(played.some((p) => p.arm.quick && p.arm.arm !== "plain")).toBe(false);
    expect(given.filter((c) => c.arm.quick).reduce((s, c) => s + c.runs, 0)).toBeLessThan(100);
    expect(readWorld({ ...slow(0), quick: { times: 1, worth: 0 } }, 40_000, seeds(9)).pilot!.quick).toBe(false);
    const pairs = (seconds: number, n: number): Played[] => [false, true].flatMap((quick) => plain("strongest", n, 0).map((p) => ({ arm: { ...p.arm, quick }, row: { ...p.row, seconds: quick ? 1 : seconds } })));
    expect([pilotOf(pairs(9, 2)).quick, pilotOf(pairs(9, 3)).quick, pilotOf(pairs(1.5, 9)).quick]).toEqual([false, true, false]);
  });

  it("tells the player which cards to take and which to leave", () => {
    const flags = flagsOf({ arm: "set", who: "habits", quick: false, always: ["a"], never: ["t2"] }, []);
    expect(flags).toEqual(["--player", "strongest --prefer a --omit t2", "--route", "own", "--habits", "full-pass"]);
    // A forced deck: its own cards always, one it shares with another kind too, and the other kinds' never.
    expect(flagsOf({ ...PLAIN, arm: "deck", deck: "tide" }, [{ name: "tide", cards: ["t1", "both"] }, { name: "root", cards: ["r1", "both"] }])).toEqual(["--player", "strongest --prefer t1 --prefer both --omit r1", "--route", "own"]);
    expect(flagsOf({ ...PLAIN, who: "habits", quick: true }, [])).toEqual(["--player", "habits --bot t2", "--route", "own"]);
  });
});

describe("how sure", () => {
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
