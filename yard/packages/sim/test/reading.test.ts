// The reading of a build (src/reading*.ts) on made-up runs whose answer is known.

import { describe, expect, it } from "vitest";
import type { Arm, Facts, Played, Read } from "../src/reading.ts";
import { ALIKE, factsOf, fisher, holm, knownFrom, pilotOf, plainWhy, rankTest, room, sameGame } from "../src/reading.ts";
import { candidates, hints } from "../src/reading.ts";
import type { Chunk } from "../src/reading-plan.ts";
import { SHAPE, deckKinds, flagsOf, mixes, next } from "../src/reading-plan.ts";
import { mix, unit } from "../src/model.ts";
import { MOST_LINES, lines, page } from "../src/reading-words.ts";
import type { World } from "./reading-world.ts";
import { lostTo, readWorld, row } from "./reading-world.ts";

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
    expect(first).toBe("The strongest test player won all 60 runs, so 94 in 100 at least.");
  });

  it("one page for each player: how often it wins, where its runs end, by act and by fight, with the health they came in with", () => {
    const l = lines(read([...plain("strongest", 50, 50), ...plain("habits", 10, 90, () => lostTo(1, 2))]));
    expect(l[0]).toBe("The strongest test player won 50 of 100 runs, so 40 to 60 in 100. All 50 lost ones ended in Act 2. The Queen (Act 2's boss) ended the most, 50 of the 50 that met it: they came with about 24 of 70 health.");
    expect(l[1]).toMatch(/^The player with a person's habits won 10 of 100 runs, so 6 to 17 in 100; fewer than without them \(sure\)\. All 90 lost ones ended in Act 1\./);
  });

  it("says how the health of those that won the fight they mostly end in compares", () => {
    const beat = row({ fights: [{ act: 2, day: 9, case: "f_queen", name: "The Queen", tier: "boss", hpIn: 47, hpOut: 20, maxHp: 70, turns: 6, won: true }] });
    const l = lines(read([...plain("strongest", 0, 19), ...Array.from({ length: 39 }, (_, i) => ({ arm: PLAIN, row: { ...beat, seed: 100 + i } }))]));
    expect(l[0]).toContain("The Queen (Act 2's boss) ended the most, 19 of the 58 that met it: they came with about 24 of 70 health, those that won it with about 47.");
  });

  it("a handful of runs: how few, and nothing else", () => {
    const l = lines(read([...plain("strongest", 13, 17), ...plain("habits", 1, 0)]));
    expect(l[1]).toBe("The player with a person's habits played only 1 run, too few to say anything of it.");
  });

  it("a few lost runs that each ended elsewhere: the acts, and no fight picked out", () => {
    const l = lines(read([...plain("strongest", 17, 0), ...plain("strongest", 0, 2, () => lostTo(2, 0)), ...plain("strongest", 0, 1), ...plain("strongest", 0, 1, () => lostTo(1, 1))]));
    expect(l[0]).toBe("The strongest test player won 17 of 21 runs, so 60 to 92 in 100. The lost ones ended in Act 1 (1) and Act 2 (3), and no fight ended more than 2.");
  });

  it("two players that did the same are not called apart", () => {
    const l = lines(read([...plain("strongest", 50, 50), ...plain("habits", 46, 54)]));
    expect(l[1]).toContain("too close to call whether the habits cost it wins");
    expect(l[1]).toContain("The Queen again ended the most, 54");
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

  it("runs given up for the time they took are never called broken, and are owned up to beside the wins once they are more than one in twenty", () => {
    const slowWins = plain("strongest", 10, 30).map((p) => ({ ...p, row: { ...p.row, seconds: p.row.result === "won" ? 90 : 10 } }));
    const line = (played: readonly Played[], n: number): string => {
      const l = lines(read(played, { failed: Array.from({ length: n }, (_, k) => ({ arm: PLAIN, seed: 40 + k, why: "no end after 5 minutes" })) }));
      expect(l.join("\n")).not.toContain("BROKEN");
      return l[0]!;
    };
    expect(line(slowWins, 3)).toContain("won 10 of 40 runs, so 14 to 40 in 100 (3 long runs were not finished, most of them likely wins).");
    expect(line(plain("strongest", 1, 39), 3)).toContain("(3 long runs were not finished, so the true share may differ)");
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
    expect(text).toMatch(/^No card of the \d+ stands out, for good or bad: too few runs to say that none does\.$/m);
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
  const deckLine = (played: readonly Played[]): string | undefined => lines(read(played, { kinds: KINDS })).find((l) => l.startsWith("Each kind of deck"));

  it("each kind forced, how often each won beside the player's own choice, and how many of them win", () => {
    expect(deckLine([...plain("strongest", 80, 120), ...went("ember", 16), ...went("tide", 32), ...went("root", 0), ...went("gale", 11), ...went("wax", 13)])).toBe(
      "Each kind of deck forced, its cards always taken and the other kinds' never: tide 32 of 40, ember 16 of 40, wax 13 of 40, gale 11 of 40 and root 0 of 40; the player's own choice of deck 80 of 200. Three of five win about as often as that or more; the bar is three. Tide (sure) does better than the player's own choice. Root (sure) falls short. Gale may fall short, too few runs to tell.",
    );
  });

  it("where all are won every kind wins, and where none is won none does", () => {
    expect(deckLine([...plain("strongest", 40, 0), ...went("ember", 40), ...went("tide", 39)])).toContain("Two of two win about as often as that or more; the bar is three.");
    expect(deckLine([...plain("strongest", 0, 40), ...went("ember", 0), ...went("tide", 0)])).toMatch(/ember 0 of 40 and tide 0 of 40; the player's own choice of deck 0 of 40\. So no kind wins yet; the bar is three\.$/);
  });

  it("where few runs are won, a kind that wins as often as the own choice still wins, and one that gets less far falls short", () => {
    /** Runs of one arm: so many won, the rest lost in this act. */
    const went2 = (arm: Arm, won: number, n: number, act: number): Played[] => Array.from({ length: n }, (_, i) => ({ arm, row: { ...(i < won ? row() : lostTo(act, 2)), seed: i, fights: Array.from({ length: i < won ? 20 : 4 * act }, () => ({ ...lostTo(act, 2).fights[0]!, won: true })) } }));
    const deck = (name: string, won: number, n: number, act: number): Played[] => went2({ ...PLAIN, arm: "deck", deck: name }, won, n, act);
    const line = deckLine([...went2(PLAIN, 6, 53, 3), ...deck("guard", 5, 30, 3), ...deck("tide", 3, 20, 3), ...deck("glow", 2, 30, 3), ...deck("wing", 0, 20, 1)]);
    expect(line).toBe(
      "Each kind of deck forced, its cards always taken and the other kinds' never: guard 5 of 30, tide 3 of 20, glow 2 of 30 and wing 0 of 20; the player's own choice of deck 6 of 53. Two of four win about as often as that or more; the bar is three. By fights won in a run, wing (4, sure) falls short of the 12.9 of its own choice. Glow may fall short, too few runs to tell. So few runs are won that this is a first sign and no more.",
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
    const each = ["ember", "tide", "root", "gale"].map((k) => played.filter((p) => p.arm.arm === "deck" && p.arm.deck === k).length);
    expect(Math.min(...each)).toBeGreaterThanOrEqual(SHAPE.deckLeast);
    expect(Math.max(...each) - Math.min(...each)).toBeLessThanOrEqual(SHAPE.deckChunk);
    const cut = readWorld({ ...w(0), seconds: 3 }, 660, seeds(9)).played;
    const few = ["ember", "tide", "root", "gale"].map((k) => cut.filter((p) => p.arm.arm === "deck" && p.arm.deck === k).length);
    expect(Math.min(...few)).toBeGreaterThan(0);
    expect(Math.max(...few) - Math.min(...few)).toBeLessThanOrEqual(SHAPE.deckChunk);
    expect(cut.some((p) => p.arm.arm === "drawn")).toBe(false);
  });

  it("says nothing of decks or cards that a few runs tried", () => {
    const l = lines(read([...plain("strongest", 25, 25), ...went("ember", 4, 12), ...went("tide", 0, 3), ...told("c_axe", "always", 1, 3)], { kinds: KINDS }));
    expect(l[1]).toBe("There was no time for enough runs to compare kinds of deck, or single cards.");
    expect(l.join("\n")).not.toMatch(/ember|Long Axe/);
    // Not even a kind of deck was tried yet, or the game has none and one run was won.
    for (const kinds of [KINDS, []]) expect(lines(read(told("c_axe", "always", 1, 6).map((p) => ({ ...p, arm: PLAIN })), { kinds }))[1]).toBe(l[1]);
  });

  it("a build that states its kinds has them by the names a player would call them; one that does not is asked to", () => {
    const played = [...plain("strongest", 80, 120), ...went("the Show", 32), ...went("Bars", 0)];
    const kinds = [{ name: "the Show", cards: ["a"] }, { name: "Bars", cards: ["b"] }];
    const [stated, guessed, none] = [lines(read(played, { kinds })), lines(read(played, { kinds, stated: false })), lines(read(plain("strongest", 80, 120), { stated: false }))];
    expect(stated.join("\n")).toContain("never: the Show 32 of 40 and Bars 0 of 40; the player's own choice of deck 80 of 200. One of two wins");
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
    expect(l[0]).toBe("Nothing moved enough to call since the build before (999999999, of 18 December 2026): the strongest test player won 50 of 100 runs, and 47 of 100 then.");
    expect(l[1]).toContain("won 50 of 100 runs");
  });

  it("the same build twice is said to have moved in at most one reading of ten", () => {
    const w: World = { base: -0.5, habits: -0.5, rewards: 13, seconds: 1, cards: [{ id: "a", worth: 0 }] };
    const first = Array.from({ length: 40 }, (_, k) => lines(read(readWorld({ ...w, before: w }, 700, seeds(200 + k)).played, { before: THEN }))[0]!);
    expect(first.filter((l) => l.startsWith("Nothing moved")).length).toBeGreaterThanOrEqual(36);
  });

  it("comes first, a line for each player it moved: the wins, the acts and what a fight costs", () => {
    const fight = (hpOut: number) => ({ act: 1, day: 2, case: "f_wolf", name: "The Wolf", tier: "normal", hpIn: 60, hpOut, maxHp: 70, turns: 4, won: true });
    const hurt = (ps: readonly Played[], cost: number): Played[] => ps.map((p, i) => ({ ...p, row: { ...p.row, fights: [fight(60 - cost - (i % 3)), ...p.row.fights] } }));
    const now = [...plain("strongest", 50, 50), ...hurt(plain("habits", 20, 60), 5)];
    const was = [...plain("strongest", 48, 52), ...hurt(plain("habits", 20, 60, () => lostTo(1, 2)), 24)];
    const l = lines(read([...now, ...then(was)], { before: THEN }));
    expect(l[0]).toMatch(/^Since the build before \(999999999, of 18 December 2026\): the player with a person's habits dies (more|less) in Act [12], \d+ of 80 runs against \d+ of 80 \(sure\); dies (more|less) in Act [12], \d+ of 80 runs against \d+ of 80 \(sure\); loses 6 health in the first fight of Act 1, against 25 \(sure\)\.$/);
    expect(l[1]).toMatch(/^The strongest test player won 50 of 100/);
  });

  it("a run that has an act more: says so, and not that more runs die in an act the build before did not have", () => {
    const longer = (ps: readonly Played[]): Played[] => ps.map((p) => (p.row.result === "won" ? { ...p, row: { ...p.row, act: 4 } } : p));
    const now = [...longer(plain("strongest", 20, 54)), ...plain("strongest", 0, 6, () => lostTo(4, 2))];
    const l = lines(read([...now, ...then(plain("strongest", 20, 60))], { before: THEN }));
    expect(l[0]).toBe("Since the build before (999999999, of 18 December 2026) a whole run is 4 acts now, and was 3, and nothing else moved enough to call: the strongest test player won 20 of 80 runs, and 20 of 80 then.");
    const fewer = lines(read([...now, ...then(plain("strongest", 75, 5))], { before: THEN }));
    expect(fewer[0]).toMatch(/^Since the build before \(999999999, of 18 December 2026\): a whole run is 4 acts now, and was 3; the strongest test player wins less, 20 of 80 runs against 75 of 80 \(sure\)/);
    expect(fewer[0]).not.toContain("Act 4");
  });

  it("says nothing of a change nobody would feel, however sure it is", () => {
    const light = (ps: readonly Played[], cost: number): Played[] => ps.map((p) => ({ ...p, row: { ...p.row, fights: [{ ...lostTo(1, 0).fights[0]!, hpIn: 60, hpOut: 60 - cost, won: true }, ...p.row.fights] } }));
    expect(lines(read([...light(plain("strongest", 50, 50), 1), ...then(light(plain("strongest", 50, 50), 0))], { before: THEN }))[0]).toMatch(/^Nothing moved enough to call/);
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
    expect(lines(f)[0]).toMatch(/^Since the build before .*: the strongest test player wins more, \d+ of \d+ runs against 0 of 80 \(sure\)/);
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
    expect(its("deck").length).toBeGreaterThanOrEqual(2 * SHAPE.deckLeast);
    expect(its("set").length).toBeGreaterThan(0);
    const other = { ...THEN, otherList: true };
    expect(lines(read(played, { before: other }))[0]).toMatch(/^Since the build before \(999999999, of 18 December 2026\), with cards drawn at random in both, because the game's own list .* only be choosing better: the strongest test player wins more, \d+ of \d+ runs against 0 of 80 \(sure\)/);

    const drew = (arm: "drawn" | "before", won: number): Played[] => plain("strongest", won, 80 - won).map((p) => ({ ...p, arm: { ...PLAIN, arm, take: 0.75 } }));
    const own = plain("strongest", 90, 10);
    expect(lines(read([...own, ...drew("drawn", 22), ...drew("before", 20)], { before: other }))[0]).toMatch(/^Nothing moved enough to call since .*: the strongest test player won 22 of 80 runs, and 20 of 80 then\.$/);
    // Runs of the build before by the player's own choosing, from before the reader knew the list had changed.
    expect(lines(read([...own, ...drew("drawn", 22), ...then(plain("strongest", 10, 90))], { before: other }))[0]).toMatch(/^The strongest test player won 90 of 100/);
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
    expect(lines(read(rolled(45, [0, 0], 0, 12))).join("\n")).toContain("Whether a card nobody chose costs the deck anything is too close to call, in 45 runs");
    expect(line([0, 0], 20)).toBeUndefined();
  });

  it("the player's own picks beside random ones, by the same player only", () => {
    const line = (own: number, by: number, quick = false): string | undefined => lines(read([...plain("strongest", own, 80 - own), ...rolled(80, [0, 0], by).map((p) => ({ ...p, arm: { ...p.arm, quick } }))])).find((l) => l.includes("at random"));
    expect(line(20, 18)).toBe("Choosing its cards well earned the strongest test player nothing that shows: 20 of 80 with its own picks, 18 of 80 with cards drawn at random (too close to call).");
    expect(line(60, 18)).toBe("Choosing cards matters: the strongest test player came to 60 of 80 with its own picks, 18 of 80 with cards drawn at random (sure).");
    expect(line(18, 60)).toMatch(/^The strongest test player chooses its cards worse than luck does: .* \(sure\)\.$/);
    expect(line(20, 18, true)).toBeUndefined();
  });
});

describe("the same game under another commit", () => {
  const pair = (n: number, other: (i: number) => object = () => ({})): Played[] => (["plain", "before"] as const).flatMap((arm) => Array.from({ length: n }, (_, i) => ({ arm: { arm, who: "strongest", quick: true }, row: { ...lostTo(2, 2), seed: i, commit: arm, seconds: arm === "plain" ? 3 : 4, ...(arm === "plain" ? other(i) : {}) } }) satisfies Played));

  it("is known by runs on the same seeds that all came out alike, and refuted by one that did not", () => {
    expect(sameGame(pair(ALIKE))).toBe(true);
    expect(sameGame(pair(ALIKE - 1))).toBeNull();
    expect(sameGame(pair(3, (i) => (i === 2 ? { deck: ["c_axe"] } : {})))).toBe(false);
  });

  it("is asked first, with a few quick runs of each build", () => {
    const given: Chunk[] = [];
    const ask = () => next({ whos: ["strongest", "habits"], kinds: [], given, played: [], pilot: null, alike: true, before: false, byDrawn: false, design: null, gone: 0 }) as Chunk;
    while (given.length < 2 * ALIKE) given.push(ask());
    const seedsOf = (arm: string): number[] => given.filter((c) => c.arm.arm === arm && c.arm.quick).map((c) => c.from);
    expect(seedsOf("before")).toEqual(Array.from({ length: ALIKE }, (_, i) => i));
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

  it("both players get as many plain runs, and one that cannot play gets none", () => {
    const w: World = { base: 0, habits: 0, rewards: 3, seconds: 1, cards: [{ id: "a", worth: 0 }] };
    const { played } = readWorld(w, 200, seeds(7));
    const of = (who: string): number => played.filter((p) => p.arm.arm === "plain" && p.arm.who === who && !p.arm.quick).length;
    expect(Math.abs(of("strongest") - of("habits"))).toBeLessThanOrEqual(SHAPE.chunkRuns);
    // Late or not, neither is left with a run or two.
    expect(readWorld({ ...w, seconds: 20 }, 400, seeds(7)).played.filter((p) => p.arm.arm !== "plain")).toEqual([]);
    expect(next({ whos: ["strongest"], kinds: [], given: [], played: [], pilot: null, alike: false, before: false, byDrawn: false, design: null, gone: 0 })).toMatchObject({ arm: PLAIN });
    expect(next({ whos: [], kinds: [], given: [], played: [], pilot: null, alike: false, before: false, byDrawn: false, design: null, gone: 0 })).toBeNull();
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
    expect(lines(f).at(-1)).toContain("both players skip playing ahead between fights, which takes 12 times as long: on 16 runs played both ways, skipping it lost 1 and won 2.");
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
    expect(flags).toEqual(["--player", "strongest --prefer a --omit t2", "--habits", "bold"]);
    // A forced deck: its own cards always, one it shares with another kind too, and the other kinds' never.
    expect(flagsOf({ ...PLAIN, arm: "deck", deck: "tide" }, [{ name: "tide", cards: ["t1", "both"] }, { name: "root", cards: ["r1", "both"] }])).toEqual(["--player", "strongest --prefer t1 --prefer both --omit r1"]);
    expect(flagsOf({ ...PLAIN, who: "habits", quick: true }, [])).toEqual(["--player", "habits --bot t2"]);
  });
});

describe("how sure", () => {
  it("counts the chance of luck as the books do", () => {
    // Fisher's own tea: 3 of 4 against 1 of 4 is 0.486 on both sides. 13 of 14 against 6 of 14 is 0.013.
    expect(fisher({ won: 3, runs: 4 }, { won: 1, runs: 4 })).toBeCloseTo(0.4857, 4);
    expect(fisher({ won: 13, runs: 14 }, { won: 6, runs: 14 })).toBeCloseTo(0.0128, 3);
    expect(fisher({ won: 0, runs: 0 }, { won: 3, runs: 9 })).toBeCloseTo(1, 9);
    // R: wilcox.test(1:10, 6:15, correct = TRUE, exact = FALSE)$p.value
    expect(rankTest([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [6, 7, 8, 9, 10, 11, 12, 13, 14, 15])).toBeCloseTo(0.0051, 3);
    expect(rankTest([1, 2, 3], [7, 8, 9])).toBe(1);
    expect(holm([0.01, 0.04, 0.03])).toEqual([0.03, 0.06, 0.06]);
    expect(room({ won: 50, runs: 100 }).map((x) => Math.round(x * 1000))).toEqual([404, 596]);
  });
});
