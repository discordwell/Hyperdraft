// What a census of pairs (bin/pairs-census.ts) is made of: what it tries, what it calls a lock, a win at once and a fight that
// cannot be lost, which pairs it says play themselves, its page and its command. The whole census is pairs.soak.test.ts.

import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Board, Fight } from "../bin/pairs-play.ts";
import { casesOf, playFight, thingsOf } from "../bin/pairs-play.ts";
import { linesOf, page } from "../bin/pairs-page.ts";
import type { CensusResult, Found } from "../bin/pairs-census.ts";
import { decide, didIt, kindShown, pairsOf } from "../bin/pairs-census.ts";
import { PLANTED, pairsGame } from "./pairs-game.ts";

describe("a census of pairs", () => {
  it("tries every two things, and a card with its second copy", () => {
    const keys = thingsOf(pairsGame({ rules: true }), []).map((t) => t.key);
    const pairs = pairsOf(thingsOf(pairsGame({ rules: true }), []));
    expect(keys).toEqual(expect.arrayContaining([...PLANTED.lock, ...PLANTED.once, ...PLANTED.forever]));
    expect(pairs).toContainEqual(["card:p_jab", "card:p_jab"]);
    expect(pairs).not.toContainEqual(["relic:p_mat", "relic:p_mat"]);
    expect(new Set(pairs.map((p) => [...p].sort().join())).size).toBe(pairs.length);
  });

  it("tries only the pairs with a changed thing in them where it is told which changed", () => {
    const things = thingsOf(pairsGame({ rules: true }), []);
    const pairs = pairsOf(things, ["relic:p_lamp"]);
    expect(pairs.every((p) => p.includes("relic:p_lamp"))).toBe(true);
    expect(pairs).toHaveLength(things.length - 1);
  });

  it("tells a lock, a win at once and a fight that cannot be lost from what each of their things does alone", () => {
    const board = (more: Partial<Board>): Board => ({ case: "g_ox", act: 1, base: "start", seed: 3, health: 0.8, long: 4, turns: 14, dealt: true, ...more });
    const fight = (rules: boolean, things: readonly string[], more: Partial<Board> = {}): Fight => playFight(pairsGame({ rules }), [], { things, board: board(more), who: "quick" });
    const at = { long: 1, turns: 2 };
    for (const kind of ["lock", "forever"] as const) {
      expect(kindShown(fight(true, PLANTED[kind]))).toBe(kind);
      expect(PLANTED[kind].map((k) => kindShown(fight(true, [k])))).toEqual([null, null]);
      expect(kindShown(fight(false, PLANTED[kind]))).toBeNull();
    }
    expect(fight(true, PLANTED.once, at).end).toBe("won");
    expect(PLANTED.once.map((k) => fight(true, [k], at).end)).toEqual(["going", "going"]);
  });

  it("calls no fight a lock in which most of the health went before it stood, and damage that grows no lock", () => {
    const fight = (hp: number[], more: Partial<Fight> = {}): Fight => ({ end: "going", turns: hp.length, hp0: 70, maxHp: 72, foe: 100, hp, dealt: hp.map(() => 20), plays: hp.map(() => 4), healed: 0, swung: 90, foeTurns: hp.length, acted: hp.length, seconds: 0, ...more });
    expect(kindShown(fight([64, 60, 58, 58, 58, 58, 57]))).toBe("lock");
    expect(kindShown(fight([20, 2, 2, 2, 2, 2, 2, 2]))).toBeNull();
    const growing = { end: "won", dealt: [10, 10, 10, 10, 60, 90, 120, 150] } as const;
    expect(kindShown(fight([20, 2, 2, 2, 2, 2, 2, 2], growing))).toBe("grows");
    expect(kindShown(fight([68, 66, 66, 66, 66, 66, 66, 66], growing))).toBe("lock");
    expect([didIt("lock", fight([20, 2, 2, 2, 2, 2, 2, 2], growing)), didIt("grows", fight([20, 2, 2, 2, 2, 2, 2, 2], growing))]).toEqual([false, true]);
  });

  it("says a pair plays itself where a fixed order does as well as thinking, and not where each turn asks for a choice", async () => {
    const game = pairsGame({ rules: true });
    const boards = (seeds: readonly number[], once: boolean): Board[] => seeds.flatMap((seed) => ["g_ox", "g_asp", "g_keep"].map((id): Board => ({ case: id, act: 1, base: "start", seed, health: 0.8, long: once ? 1 : 4, turns: once ? 2 : 14, dealt: true })));
    const kinds = { once: "once", forever: "forever", choice: "lock" } as const;
    const found = (Object.keys(kinds) as (keyof typeof kinds)[]).map((name) => ({ name, pair: PLANTED[name], kind: kinds[name], who: "quick" as const, on: boards([1, 2], name === "once") }));
    const decided = await decide(found, (f) => boards([11, 12, 13], f.kind === "once"), async (_, units) => units.map((u) => u.jobs.map((j) => playFight(game, [], j, u.pair))));
    expect(Object.fromEntries(decided.map((f) => [f.name, f.decides.itself]))).toEqual({ once: true, forever: true, choice: false });
    // Nor is a win at once held to the shuffles that do not deal the pair: thinking fails on those as well.
    const once = decided.find((f) => f.name === "once")!.decides;
    expect(once.falls.start.did).toBeLessThan(once.thinking.start.did);
  });
});

describe("the page of a census of pairs", () => {
  const share = (did: number, of: number) => ({ did, of });
  const numbers = { turns: 14, lost: 0.2, acted: 0.1, swung: 1, healed: 0, early: 5, late: 5, plays: 3, died: 0, cost: 2, worst: 9, full: 60 };
  const none = { did: 0, of: 6 };
  const decks = (start: number, usual = start) => ({ start: share(start, 6), usual: share(usual, 6) });
  const found = (pair: string[], did: number, itself: boolean, more: Partial<Found> = {}): Found => ({
    pair, kind: "lock", ...decks(did), alone: { start: none, usual: none }, acts: [{ act: 1, ...decks(did) }], foes: ["g_ox"], tried: ["g_ox", "g_asp"], numbers, without: { ...numbers, lost: 4, acted: 1 }, who: "quick", on: [],
    decides: { thinking: decks(6), rote: decks(itself ? 6 : 1), careless: decks(0), alone: decks(0), none: decks(0), falls: decks(4), same: 0, plainSame: 0, itself }, ...more,
  });
  const game = pairsGame({ rules: true });
  const pageOf = (result: Partial<CensusResult>, beside?: CensusResult[]): string => page({ title: "Made up", commit: "abcdef0123456", things: thingsOf(game, []), cases: casesOf(game), result: { pairs: 100, alone: [], found: [], near: [], ...result }, seconds: 10, workers: 2, ...(beside === undefined ? {} : { beside }) });
  const part = (text: string, title: string): string => text.split(`## ${title}\n`)[1]!.split("\n## ")[0]!;

  it("says first that a strong pair is no fault, and lists apart the pairs that leave nothing to decide", () => {
    const text = pageOf({ found: [found(["card:p_dust", "relic:p_lamp"], 6, false), found(["relic:p_bell", "relic:p_well"], 5, true)] });
    expect(text.split("\n").slice(0, 3).join(" ")).toContain("A very strong pair is not a fault");
    expect(text).toContain("100 pairs, all tried");
    expect(part(text, "PLAYS ITSELF")).toContain("Bell + Well");
    expect(part(text, "PLAYS ITSELF")).not.toContain("Dust");
    expect(part(text, "ABSURD AND FUN")).toContain("Dust + Lamp");
  });

  it("says what a fight cost from its first turn on, in which acts the starting deck did it, and where a pair adds nothing", () => {
    const acts = [{ act: 1, ...decks(4, 3) }, { act: 2, ...decks(0, 3) }];
    const text = pageOf({ found: [found(["card:p_dust", "relic:p_lamp"], 4, false, { kind: "once", acts, alone: { start: none, usual: share(4, 6) } })] });
    expect(text).toContain("by act 1: 4 of 6, 2: 0 of 6");
    expect(text).toContain("To a usual deck the second of them adds next to nothing.");
    expect(text).toContain("it cost 2.0 health of 60, and 9 in the worst of these fights");
    expect(text).toContain("On 12 new boards drawn beforehand");
  });

  it("puts the pairs of one thing that has three or more in one line, the surest first", () => {
    const lines = linesOf([found(["card:p_jab", "relic:p_lamp"], 4, false), found(["card:p_dust", "relic:p_lamp"], 6, false), found(["card:p_hook", "relic:p_lamp"], 5, false), found(["card:p_oil", "card:p_spark"], 3, false)]);
    expect(lines.map((l) => [l.lead.pair[0], l.also.length])).toEqual([["card:p_dust", 2], ["card:p_oil", 0]]);
  });

  it("says so in one line where there is no such pair", () => {
    const text = pageOf({ near: [{ pair: ["card:p_jab", "card:p_jab"], kind: "lock", start: true, share: share(3, 20), alone: share(1, 20) }] });
    expect(text).toContain("No pair locks a foe, wins at once or never runs out.");
    expect(text).toContain("two of Jab (held in 3 of 20 fights with the starting deck, 1 with the better one alone)");
    expect(pageOf({ found: [found(["card:p_dust", "relic:p_lamp"], 6, false)] })).not.toContain("No pair locks");
  });

  it("says of a pair on how many other shuffles it was found", () => {
    const one = found(["card:p_dust", "relic:p_lamp"], 6, false);
    expect(pageOf({ found: [one] }, [{ pairs: 100, alone: [], found: [one], near: [] }, { pairs: 100, alone: [], found: [], near: [] }])).toContain("Found again on 1 of 2 other shuffles");
    expect(pageOf({ found: [one] }, [{ pairs: 100, alone: [], found: [one, found(["relic:p_bell", "relic:p_well"], 5, false)], near: [] }])).toContain("On other shuffles only: Bell + Well (lock: 5 of 6 fights with the starting deck");
  });
});

describe("the command of a census of pairs", () => {
  const run = (...args: string[]): { readonly code: number | null; readonly said: string } => {
    const r = spawnSync(process.execPath, [join(import.meta.dirname, "../bin/pairs.ts"), ...args], { encoding: "utf8" });
    return { code: r.status, said: r.stdout + r.stderr };
  };
  const dir = mkdtempSync(join(tmpdir(), "pairs-"));
  const file = (name: string, text: string): string => {
    writeFileSync(join(dir, name), text);
    return join(dir, name);
  };

  it("reads a census whose command was once stopped in the middle of a line", () => {
    const rows = [
      { v: 1, row: "census", game: "made-up", commit: "abcdef0123456", pairs: "x", shuffles: 0 },
      { v: 1, row: "game", title: "Made up", workers: 1, things: thingsOf(pairsGame({ rules: true }), []), cases: casesOf(pairsGame({ rules: true })) },
      { v: 2, row: "done", seconds: 1, result: { pairs: 100, near: [], alone: [], found: [] } },
    ].map((r) => JSON.stringify(r));
    const r = run("--read", file("cut.jsonl", `${[...rows.slice(0, 2), '{"v":1,"row":"unit","rou', rows[2]].join("\n")}\n`));
    expect(r.said).toContain("# Made up: pairs");
    expect(r.code).toBe(0);
  });

  it("tells the fights on the boards drawn beforehand, one that was lost beside one that was won", async () => {
    const game = pairsGame({ rules: true });
    const board = (id: string): Board => ({ case: id, act: 1, base: "start", seed: 5, health: 0.8, long: 4, turns: 14, dealt: true });
    const rows: object[] = [{ v: 1, row: "census", game: "made-up", commit: "abcdef0123456", pairs: "x", shuffles: 0 }];
    // The healing pair keeps up with the ox, and not with the asp, which hits harder every turn.
    const found = await decide([{ pair: PLANTED.forever, kind: "forever", who: "quick", on: [board("g_ox")] }], () => ["g_ox", "g_asp"].map(board), async (round, units) => {
      const fights = units.map((u) => u.jobs.map((j) => playFight(game, [], j, u.pair)));
      rows.push(...units.map((u, i) => ({ v: 1, row: "unit", round, key: `${round} ${i}`, pair: u.pair, jobs: u.jobs, fights: fights[i] })));
      return fights;
    });
    rows.push({ v: 2, row: "done", seconds: 1, result: { pairs: 1, near: [], alone: [], found } });
    const { said } = run("--tell", file("told.jsonl", rows.map((r) => JSON.stringify(r)).join("\n")));
    expect(said).toContain("on 1 of 2 boards drawn beforehand, 0 with the better one alone, 0 with nothing added");
    expect(said).toMatch(/relic:p_bell \+ relic:p_well at g_ox.*: did it/);
    expect(said).toMatch(/relic:p_bell \+ relic:p_well at g_asp.*: did not/);
  });

  it("refuses in plain words a file that is empty or not there, and a --with that names nothing", () => {
    for (const r of [run("--read", file("empty.jsonl", "")), run("--tell", join(dir, "gone.jsonl")), run("--game", "none", "--out", join(dir, "out.jsonl"), "--with", "")]) {
      expect(r.code).toBe(1);
      expect(r.said.trim().split("\n")).toHaveLength(1);
    }
  });
});
