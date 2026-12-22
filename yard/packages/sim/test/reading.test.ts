// The reading of a build (src/reading*.ts) on made-up runs whose answer is known.

import { describe, expect, it } from "vitest";
import type { Arm, Facts, Played, Read } from "../src/reading.ts";
import { factsOf, fisher, holm, pilotOf, plainWhy, rankTest, room } from "../src/reading.ts";
import { candidates, hints } from "../src/reading.ts";
import { SHAPE, deckKinds, flagsOf, mixes, next } from "../src/reading-plan.ts";
import { MOST_LINES, lines, page } from "../src/reading-words.ts";
import type { World } from "./reading-world.ts";
import { lostTo, readWorld, row } from "./reading-world.ts";

const NAMES: Readonly<Record<string, string>> = { c_axe: "Long Axe", c_mud: "Mud" };

const read = (played: readonly Played[], over: Partial<Read> = {}): Facts =>
  factsOf({ game: "made", title: "Made Up", commit: "a1b2c3d4e5f6", built: "2026-12-20", read: "2026-12-22", minutes: 35, played, failed: [], refused: [], pilot: null, unmarked: null, cardName: (id) => NAMES[id] ?? id, ...over });

const PLAIN: Arm = { arm: "plain", who: "strongest", quick: false };

const plain = (who: "strongest" | "habits", won: number, lost: number, at: () => ReturnType<typeof lostTo> = () => lostTo(2, 2)): Played[] =>
  Array.from({ length: won + lost }, (_, i) => ({ arm: { ...PLAIN, who }, row: { ...(i < won ? row() : at()), seed: i } }));

/** Runs that met a card, told to take it or to leave it, with that many of them won. */
const told = (id: string, does: "always" | "never", won: number, runs: number): Played[] =>
  Array.from({ length: runs }, (_, i) => ({
    arm: { arm: "set", who: "strongest", quick: false, deck: null, always: does === "always" ? [id] : [], never: does === "never" ? [id] : [] },
    row: { ...(i < won ? row() : lostTo(2, 2)), seed: i, cards: [{ act: 1, from: "reward", offered: [id], took: does === "always" ? id : null }] },
  }));

const seeds = (salt: number) => (c: { readonly seeds: string; readonly from: number }, i: number) => (c.seeds === "dev" ? 1e6 : 2e6) + salt * 50_000 + c.from + i;

describe("what a page says", () => {
  it("nothing happened: it says that no run ended, and nothing else", () => {
    expect(lines(read([]), null)).toEqual(["No run of this build came to an end, so there is nothing else to say about it."]);
  });

  it("a build nobody can play says so first", () => {
    const l = lines(read([], { refused: [{ who: "strongest", why: "it has no cards.ts\n    at x" }] }), null);
    expect(l[0]).toBe("BROKEN: the strongest test player cannot play this build at all: it has no cards.ts.");
  });

  it("a player that is not made for the game is said to be missing, and the build is not called broken", () => {
    const l = lines(read(plain("strongest", 5, 5), { refused: [{ who: "habits", why: "--habits x needs a map" }] }), null);
    expect(l[1]).toBe("The player with a person's habits cannot play this game yet, which is no fault of the build.");
    expect(l.join("\n")).not.toMatch(/BROKEN|--/);
  });

  it("all won: it gives the count and what it leaves room for, and names no place where runs end", () => {
    const [first] = lines(read(plain("strongest", 60, 0)), null);
    expect(first).toBe("The strongest test player won all 60 runs, so 94 in 100 at least.");
  });

  it("one page for each player: how often it wins, where its runs end, by act and by fight, with the health they came in with", () => {
    const l = lines(read([...plain("strongest", 50, 50), ...plain("habits", 10, 90, () => lostTo(1, 2))]), null);
    expect(l[0]).toBe("The strongest test player won 50 of 100 runs, so 40 to 60 in 100. All 50 lost ones ended in Act 2. The Queen (Act 2's boss) ended the most, 50, mostly met with about 24 of 70 health.");
    expect(l[1]).toMatch(/^The player with a person's habits won 10 of 100 runs, so 6 to 17 in 100; fewer than without them \(sure\)\. All 90 lost ones ended in Act 1\./);
  });

  it("a few lost runs that each ended elsewhere: the acts, and no fight picked out", () => {
    const l = lines(read([...plain("strongest", 13, 0), ...plain("strongest", 0, 2, () => lostTo(2, 0)), ...plain("strongest", 0, 1), ...plain("strongest", 0, 1, () => lostTo(1, 1))]), null);
    expect(l[0]).toBe("The strongest test player won 13 of 17 runs, so 53 to 90 in 100. The lost ones ended in Act 1 (1) and Act 2 (3), and no fight ended more than 2.");
  });

  it("two players that did the same are not called apart", () => {
    const l = lines(read([...plain("strongest", 50, 50), ...plain("habits", 46, 54)]), null);
    expect(l[1]).toContain("too close to call whether the habits cost it wins");
    expect(l[1]).toContain("The Queen again ended the most, 54");
  });

  it("a run that never ended is the first line, with its fight and a seed", () => {
    const stuck = row({ result: "capped", act: 2, seed: 777, fights: [{ act: 2, day: 4, case: "f_giant", name: "The Giant", tier: "elite", hpIn: 60, hpOut: 60, maxHp: 70, turns: 100, won: false }] });
    const l = lines(read([...plain("strongest", 5, 5), { arm: PLAIN, row: stuck }]), null);
    expect(l[0]).toBe("BROKEN: 1 run never ended in The Giant (Act 2). Seed 777 shows it.");
    expect(l[1]).toContain("won 5 of 10 runs");
  });

  it("runs that failed alike are one line, with no folder of this machine in it", () => {
    const why = (day: number): string => `the game refused play:3 (act 2, day ${day}, action 40)\n    at step (/home/someone/builds/x/step.ts:3:1)`;
    const f = read(plain("strongest", 5, 5), { failed: [1, 2, 3].map((d) => ({ arm: PLAIN, seed: d, why: why(d) })) });
    expect(lines(f, null)[0]).toBe("BROKEN: 3 runs stopped with an error: the game refused play:3. Seed 1 shows it.");
    expect(plainWhy("cannot open /home/someone/yard/packages/core/x.ts: gone")).toBe("cannot open x.ts: gone");
  });

  it("a run still going after twenty times what the others take is named first; one that is only slow is counted at the end", () => {
    const taking = (seconds: number): Facts => read(plain("strongest", 5, 5).map((p) => ({ ...p, row: { ...p.row, seconds } })), { failed: [41, 42].map((seed) => ({ arm: PLAIN, seed, why: "no end after 5 minutes" })) });
    expect(lines(taking(4), null)[0]).toBe("PERHAPS BROKEN: 2 runs were still going after 5 minutes, over 20 times what most take: a fight with no end, or a very slow one. Seed 41 shows it.");
    expect(lines(taking(4), null).at(-1)).not.toContain("given up");
    expect(lines(taking(60), null).join("\n")).not.toContain("BROKEN");
    expect(lines(taking(60), null).at(-1)).toContain("; 2 more were given up as too slow.");
  });

  it("is ten lines at the most, and names no id, flag or player's code name", () => {
    const w: World = { base: -0.2, habits: -1, rewards: 13, seconds: 1, cards: Array.from({ length: 40 }, (_, i) => ({ id: `id_${i}`, worth: i === 0 ? 2 : i === 1 ? -2 : 0, kind: ["ember", "tide", "root", "gale"][i % 4]! })) };
    const { played } = readWorld(w, 4000, seeds(1));
    const broken = ["a", "b", "c"].map((why, seed) => ({ arm: PLAIN, seed, why }));
    const name = (id: string): string => `Card ${id.slice(3)}`;
    const last = read(plain("strongest", 5, 95));
    const text = page(read(played, { failed: broken, cardName: name, unmarked: ["wax"] }), last);
    const l = text.split("\n").filter((x) => x.startsWith("- "));
    expect(l.length).toBeLessThanOrEqual(MOST_LINES);
    expect(l.at(-1)).toMatch(/^- How: /);
    expect(text).toMatch(/^# Made Up: the build of 20 December 2026 \(a1b2c3d4e\), read on 22 December 2026\n/);
    expect(text).not.toMatch(/id_|--|p4|prefer|omit|f_queen|strongest:/);
  });
});

describe("cards", () => {
  it("a card with a huge effect seen four times is not called", () => {
    const f = read([...plain("strongest", 50, 50), ...told("c_axe", "always", 4, 4), ...told("c_axe", "never", 0, 4), ...told("c_mud", "always", 20, 40), ...told("c_mud", "never", 20, 40)]);
    const text = lines(f, null).join("\n");
    expect(text).not.toMatch(/Nobody should/);
    expect(text).toMatch(/No card is one to always take or always leave: .*Long Axe came nearest \(4 of 4 taken, 0 of 4 left; too close to call\)/);
  });

  it("the same effect seen 40 times is, and the card that costs runs is the one to leave", () => {
    const text = lines(read([...told("c_axe", "always", 36, 40), ...told("c_axe", "never", 8, 40), ...told("c_mud", "always", 6, 40), ...told("c_mud", "never", 24, 40)]), null).join("\n");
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
    expect(lines(f, null).join("\n")).toContain("Nobody should pass Long Axe: runs that met it came to 15 fights won a run in 40 runs when they always took it and 5 fights won a run in 40 runs when they never did (sure).");
    expect(lines(read([...told("c_axe", "always", 40, 40), ...told("c_axe", "never", 38, 40)]), null).join("\n")).not.toMatch(/Long Axe/);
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
  const w = (good: number): World => ({ base: -1.2, habits: 0, rewards: 13, seconds: 1, cards: Array.from({ length: 40 }, (_, i) => ({ id: `x${i}`, worth: i % 4 === 1 ? good : i % 4 === 2 ? -good : 0, kind: ["ember", "tide", "root", "gale"][i % 4]! })) });

  it("names the kind that wins and the kind that never does", () => {
    const l = lines(read(readWorld(w(1), 3000, seeds(4)).played), null);
    expect(l.find((x) => x.startsWith("The tide deck wins most"))).toMatch(/runs that took every tide card came to \d+ of \d+, the other kinds to \d+ of \d+ \(sure\)/);
    expect(l.find((x) => x.startsWith("The root deck"))).toMatch(/(never wins|wins least): \d+ of \d+ \((sure|likely)\)/);
  });

  it("calls none where all do the same, and says which decks it could not try", () => {
    const went = (deck: string, won: number): Played[] => Array.from({ length: 40 }, (_, i) => ({ arm: { arm: "set", who: "strongest", quick: false, deck, always: [], never: [] }, row: { ...(i < won ? row() : lostTo(2, 2)), seed: i } }));
    const l = lines(read([...went("ember", 14), ...went("tide", 17), ...went("root", 11)], { unmarked: ["wax"] }), null);
    expect(l[0]).toBe("No kind of deck stands out: tide 17 of 40, ember 14 of 40, root 11 of 40 (too close to call). No card's data says it is wax, so that deck was not tried.");
  });

  it("says nothing of decks or cards that a few runs tried", () => {
    const went = (deck: string, won: number, n: number): Played[] => Array.from({ length: n }, (_, i) => ({ arm: { arm: "set", who: "strongest", quick: false, deck, always: ["c_axe"], never: [] }, row: { ...(i < won ? row() : lostTo(2, 2)), seed: i } }));
    const l = lines(read([...plain("strongest", 5, 5), ...went("ember", 4, 12), ...went("tide", 0, 3)], { unmarked: [] }), null);
    expect(l[1]).toBe("There was no time for enough runs to compare kinds of deck, or single cards.");
    expect(l.join("\n")).not.toMatch(/ember|Long Axe/);
    // Not even a kind of deck was tried yet, or the game names none and one run was won.
    for (const unmarked of [[], null]) expect(lines(read(told("c_axe", "always", 1, 6).map((p) => ({ ...p, arm: PLAIN })), { unmarked }), null)[1]).toBe(l[1]);
  });

  it("where all do the same it names one in at most one reading of ten", () => {
    const wrong = Array.from({ length: 40 }, (_, k) => read(readWorld(w(0), 1000, seeds(60 + k)).played)).filter((f) => Math.min(f.decks!.best, f.decks!.worst) < 0.05);
    expect(wrong.length).toBeLessThanOrEqual(4);
  });

  it("a game that names no kinds: what the winning decks took in Act 1, against those that got as far and lost", () => {
    const with_ = (id: string, r: ReturnType<typeof row>, i: number): Played => ({ arm: PLAIN, row: { ...r, seed: i, cards: [{ act: 1, from: "reward", offered: [id, "c_mud"], took: id }] } });
    const played = [...Array.from({ length: 30 }, (_, i) => with_(i < 27 ? "c_axe" : "c_mud", row(), i)), ...Array.from({ length: 30 }, (_, i) => with_(i < 6 ? "c_axe" : "c_mud", lostTo(2, 2), 100 + i)), ...Array.from({ length: 30 }, (_, i) => with_("c_axe", lostTo(1, 2), 200 + i))];
    expect(lines(read(played), null).join("\n")).toContain("What decks took in Act 1 tells the winners apart: Long Axe was in 27 of 30 that won and 6 of 30 that got as far and lost (sure)");
  });

  it("finds each kind's cards in whatever field of the game's own files them, or by any mention where none does", () => {
    const card = (id: string, rest: object) => ({ id, name: id, type: "skill", rarity: "common", archetype: "neutral", symbols: [], ...rest });
    const game = (cards: object[]) => ({ content: { cards: Object.fromEntries((cards as { id: string }[]).map((c) => [c.id, c])) } }) as never;
    const five = (kind: string, data: (k: string) => object) => Array.from({ length: 5 }, (_, i) => card(`${kind}${i}`, { mech: data(kind) }));
    const filed = game([...five("ember", (k) => ({ m: { road: k } })), ...five("tide", (k) => ({ m: { road: k, needs: "ember" } })), card("starter", { rarity: "starter", mech: { m: { road: "ember" } } })]);
    expect(deckKinds(filed, ["ember", "tide", "wax"])).toEqual({ kinds: [{ name: "ember", cards: ["ember0", "ember1", "ember2", "ember3", "ember4"] }, { name: "tide", cards: ["tide0", "tide1", "tide2", "tide3", "tide4"] }], unmarked: ["wax"] });
    const said = game([...five("ember", (k) => ({ does: [{ word: k }] })), ...five("tide", (k) => ({ pays: { [k]: 2 } }))]);
    expect(deckKinds(said, ["ember", "tide", "wax", "gale", "root"])?.kinds.map((k) => [k.name, k.cards.length])).toEqual([["ember", 5], ["tide", 5]]);
    expect(deckKinds(game(five("x", () => ({}))), [])).toBeNull();
  });
});

describe("what differs from the last build", () => {
  it("two builds that play the same: nothing moved, with both counts", () => {
    const [now, last] = [read(plain("strongest", 50, 50)), { ...read(plain("strongest", 47, 53)), commit: "9".repeat(40), built: "2026-12-18" }];
    expect(lines(now, last).find((l) => l.startsWith("Since"))).toBe("Since the last build read (999999999, of 18 December 2026): nothing moved enough to call. The strongest test player won 50 of 100 runs, and 47 of 100 then.");
  });

  it("a build made harder: whose wins fell, and the fight that ends more runs", () => {
    const l = lines(read(plain("strongest", 30, 70)), { ...read(plain("strongest", 80, 20, () => lostTo(3, 0))), commit: "9".repeat(40) }).find((x) => x.startsWith("Since"))!;
    expect(l).toContain("the strongest test player wins less, 30 of 100 against 80 of 100 (sure)");
    expect(l).toContain("The Queen (Act 2's boss) ends more runs of the strongest test player, 70 of 100 against 0 of 100 (sure)");
  });

  it("other test players: it says the change may be them", () => {
    const then = plain("strongest", 80, 20).map((p) => ({ ...p, row: { ...p.row, kit: "k0" } }));
    expect(lines(read(plain("strongest", 30, 70)), read(then)).join("\n")).toContain("The test players have changed since too, so some of it may be them.");
  });
});

describe("which runs are played", () => {
  it("tells each card always in half of the mixes, whatever it tells of any other, and is balanced after every second", () => {
    const cards = ["a", "b", "c", "d", "e", "f", "g", "h"];
    const table = mixes(cards);
    for (const c of cards) for (const d of cards) if (c !== d) for (const given of ["always", "never"] as const) expect(table.filter((m) => m.always.includes(c) && m[given].includes(d))).toHaveLength(4);
    for (let i = 0; i < 16; i += 2) for (const c of cards) expect(table.slice(i, i + 2).filter((m) => m.always.includes(c))).toHaveLength(1);
  });

  it("the runs that make a claim are on seeds no other run was played on, and every deck is on the same ones", () => {
    const w: World = { base: 0, habits: 0, rewards: 13, seconds: 1, cards: Array.from({ length: 24 }, (_, i) => ({ id: `x${i}`, worth: 0, kind: ["ember", "tide"][i % 2]! })) };
    const { given } = readWorld(w, 2000, seeds(6));
    const seedsOf = (arm: string, deck?: string | null): string[] => given.filter((c) => c.arm.arm === arm && (deck === undefined || (c.arm.arm === "set" && c.arm.deck === deck))).flatMap((c) => Array.from({ length: c.runs }, (_, i) => `${c.seeds} ${c.from + i}`));
    const others = new Set([...seedsOf("plain"), ...seedsOf("drawn")]);
    expect(seedsOf("set").some((s) => others.has(s))).toBe(false);
    const [ember, tide] = [seedsOf("set", "ember"), seedsOf("set", "tide")];
    expect(Math.abs(ember.length - tide.length)).toBeLessThanOrEqual(SHAPE.chunkRuns);
    expect(tide.every((s) => ember.includes(s))).toBe(true);
  });

  it("both players get as many plain runs, and one that cannot play gets none", () => {
    const w: World = { base: 0, habits: 0, rewards: 3, seconds: 1, cards: [{ id: "a", worth: 0 }] };
    const { played } = readWorld(w, 200, seeds(7));
    const of = (who: string): number => played.filter((p) => p.arm.arm === "plain" && p.arm.who === who && !p.arm.quick).length;
    expect(Math.abs(of("strongest") - of("habits"))).toBeLessThanOrEqual(SHAPE.chunkRuns);
    // Late or not, neither is left with a run or two.
    expect(readWorld({ ...w, seconds: 20 }, 400, seeds(7)).played.filter((p) => p.arm.arm !== "plain")).toEqual([]);
    expect(next({ whos: ["strongest"], kinds: [], given: [], played: [], pilot: null, design: null, gone: 0 })).toMatchObject({ arm: PLAIN });
    expect(next({ whos: [], kinds: [], given: [], played: [], pilot: null, design: null, gone: 0 })).toBeNull();
  });

  const slow = (worth: number): World => ({ base: 0, habits: 0, rewards: 13, seconds: 50, quick: { times: 12, worth }, cards: Array.from({ length: 24 }, (_, i) => ({ id: `x${i}`, worth: 0, kind: ["ember", "tide"][i % 2]! })) });

  it("where the player is slow for nothing, its quick form plays the rest, and the page says so", () => {
    const { played, pilot } = readWorld(slow(0), 16_000, seeds(8));
    // The made-up runs of the two players are drawn apart, so here they are given the same results.
    const same = played.filter((p) => p.arm.arm === "plain" && p.arm.who === "strongest").map((p) => ({ ...p, row: { ...p.row, result: p.row.seed % 2 === 0 ? ("won" as const) : ("lost" as const) } }));
    expect(pilotOf(same)).toMatchObject({ quick: true, strongestAlone: 0, quickAlone: 0, times: 12 });
    expect(pilot!.runs).toBeGreaterThan(0);
    const f = read([...plain("strongest", 0, 20), ...plain("strongest", 60, 40).map((p) => ({ ...p, arm: { ...p.arm, quick: true } }))], { pilot: { quick: true, runs: 16, strongestAlone: 1, quickAlone: 2, times: 12 } });
    expect(lines(f, null)[0]).toContain("won 60 of 100 runs");
    expect(lines(f, null).at(-1)).toContain("both players skip playing ahead between fights, which takes 12 times as long: on 16 runs played both ways, skipping it lost 1 and won 2.");
  });

  it("where the quick form wins less, or is no quicker, or was hardly tried, the player itself plays them all", () => {
    const { played, pilot, given } = readWorld(slow(-9), 40_000, seeds(8));
    expect(pilot).toMatchObject({ quick: false, quickAlone: 0 });
    expect(played.some((p) => p.arm.quick && p.arm.arm !== "plain")).toBe(false);
    expect(given.filter((c) => c.arm.quick).reduce((s, c) => s + c.runs, 0)).toBeLessThan(100);
    expect(readWorld({ ...slow(0), quick: { times: 1, worth: 0 } }, 40_000, seeds(9)).pilot!.quick).toBe(false);
    expect(pilotOf(played.filter((p) => p.row.seed % 9 === 0).slice(0, 5)).quick).toBe(false);
  });

  it("asks for the deck's cards and the always ones, never for one it is told to leave", () => {
    const flags = flagsOf({ arm: "set", who: "habits", quick: false, deck: "tide", always: ["a"], never: ["t2"] }, [{ name: "tide", cards: ["t1", "t2"] }]);
    expect(flags).toEqual(["--player", "strongest --prefer a --prefer t1 --omit t2", "--habits", "bold"]);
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
