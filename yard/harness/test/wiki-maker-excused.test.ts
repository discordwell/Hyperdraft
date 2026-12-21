// wiki.maker-excused (the YARD kit's design 2.6; LN4001): each maker a game excuses from the engine's probe is listed
// with the test that proves it, and one no test names is a finding; its plant fails it; a game with no registry and a
// game that excuses none pass.

import { describe, expect, it } from "vitest";
import { reading, terms } from "../scaffold/wiki/terms.ts";
import type { Ctx, Game } from "../checks/types.ts";
import type { TermsCtx } from "../checks/wiki/terms-read.ts";
import makerExcused, { gameTests, proofsOf, testBlocks } from "../checks/wiki/maker-excused.check.ts";
import type { ExcusedCtx, TestFile } from "../checks/wiki/maker-excused.check.ts";
import type { Unseen } from "../../packages/wiki/src/roles.ts";
import type { GameTerm } from "../../packages/wiki/src/registry.ts";
import unproved from "../plants/wiki/maker-unproved.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nonexistent", stamp: STAMP, workers: 0, plant: null };
const NO_GAME = {} as Game;
const guard = { ref: { kind: "card" as const, id: "scaffold_guard" }, term: "block", why: "on a turn the probe does not play" };

describe("wiki.maker-excused", () => {
  it("fails its plant: an excused maker no test names", async () => {
    const made = await unproved.make(NO_GAME, ctx);
    const v = await makerExcused.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect((v.faults ?? []).map((f) => f.code)).toEqual(["wiki.maker-unproved"]);
    expect(v.faults![0]!.message).toMatch(/card scaffold_guard makes block is excused .* no test of the game's that runs \(one it or test call, or an entry of a table of plays its tests run\) names "scaffold_guard" as a string, not only to pass it over, and asserts on Block \(names it in an expect or an assert, or in a value one reads\)/);
  });

  it("lists an excused maker with the test that names it and its term", async () => {
    const c: TermsCtx & ExcusedCtx = { ...ctx, terms, reading: { ...reading, unseen: [guard] }, title: "Stub", testFiles: [{ path: "games/stub/test/guard.test.ts", text: 'it("gives Block", () => expect(play("scaffold_guard").block).toBe(5));' }] };
    const v = await makerExcused.run(NO_GAME, c);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/card scaffold_guard makes block: proved by games\/stub\/test\/guard\.test\.ts/);
  });

  it("passes a game that excuses no maker, and one with no registry with its one finding", async () => {
    const none = await makerExcused.run(NO_GAME, { ...ctx, terms, reading, title: "Stub", testFiles: [] } as TermsCtx);
    expect(none.state).toBe("pass");
    expect(none.evidence).toMatch(/excuse no maker/);
    const bare = await makerExcused.run(NO_GAME, { ...ctx, terms: null } as TermsCtx);
    expect(bare.state).toBe("pass");
    expect((bare.faults ?? []).map((f) => f.code)).toEqual(["wiki.no-registry"]);
    expect(makerExcused.cls).toBe("advisory");
    expect(makerExcused.holds.stage).toBe(false);
  });

  it("names a test by the maker's id and the term's id or name, and reads a game's own test files", async () => {
    const files: readonly TestFile[] = [
      { path: "a", text: 'it("gives it", () => expect(play("scaffold_guard").BLOCK).toBe(5));' },
      { path: "b", text: 'it("plays", () => expect(play("scaffold_guard")).toBe(1));' },
      { path: "c", text: 'it("Block", () => expect(block()).toBe(1));' },
    ];
    expect(proofsOf(guard, { name: "Block" }, files, "stub")).toEqual(['a:1 "gives it"']);
    const tests = await gameTests("bench-wiki");
    expect(tests.every((f) => /\.test\.tsx?$/.test(f.path))).toBe(true);
  });

  // Regression (harness-words verify r1): a file holding the maker's id and the term's name anywhere was a proof, so an
  // unrelated test proved a maker, while a game's tests that name a card by its key (beast's "bargain_bin" for
  // beast_bargain_bin) proved none.
  const run = (unseen: readonly Unseen[], testFiles: readonly TestFile[], gameId = "stub", more: readonly GameTerm[] = []) =>
    makerExcused.run(NO_GAME, { ...ctx, gameId, terms: { ...terms, terms: [...terms.terms, ...more] }, reading: { ...reading, unseen }, title: "Stub", testFiles } as TermsCtx & ExcusedCtx);
  const term = (id: string, name: string): GameTerm => ({ id, name, kind: "keyword", short: "x", page: [], rules: [], makes: [], reads: [] });

  it("proves no maker by a table outside any test, or by a word that only holds its id", async () => {
    const table = 'const SOUNDS = { scare: ["megaphone", "fright.panic"] };\ndescribe("sounds", () => {\n  it("each sound differs", () => expect(differ(SOUNDS)).toBe(true));\n});';
    const a = await run([{ ref: { kind: "card", id: "megaphone" }, term: "panic", why: "x" }], [{ path: "games/pound/audio/audio.test.ts", text: table }], "stub", [term("panic", "panic")]);
    expect(a.state).toBe("fail");
    const pickaxe = 'it("a pickaxe digs", () => expect(dig("pickaxe")).toBe(1));\nit("Cracks spread", () => expect(spread("cracks")).toBe(2));';
    const b = await run([{ ref: { kind: "card", id: "pick" }, term: "cracks", why: "x" }], [{ path: "games/x/test/a.test.ts", text: pickaxe }], "stub", [term("cracks", "Cracks")]);
    expect(b.state).toBe("fail");
  });

  it("proves a maker by its key in one test that names its term, inside an identifier or its title, and asserts", async () => {
    const giveaway = [
      "// what the harness reads it (sim counts.ts) by: no test of its own",
      'it("the spike: six cards used up, Bargain Bin gives one more away", () => {',
      '  const s = play(dealt(["bargain_bin", "surprise"]), "bargain_bin");',
      "  expect([usedPile(s), frightOf(s, him)]).toEqual([7, 33]);",
      "});",
    ].join("\n");
    const v = await run(
      [
        { ref: { kind: "card", id: "pound_bargain_bin" }, term: "used-up", why: "x" },
        { ref: { kind: "card", id: "pound_bargain_bin" }, term: "fright", why: "x" },
      ],
      [{ path: "games/pound/test/pool/giveaway.test.ts", text: giveaway }],
      "pound",
      [term("used-up", "Used up"), term("fright", "Fright")],
    );
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/card pound_bargain_bin makes used-up: proved by games\/pound\/test\/pool\/giveaway\.test\.ts:2 "the spike/);
    expect(v.evidence).toMatch(/card pound_bargain_bin makes fright: proved by games\/pound\/test\/pool\/giveaway\.test\.ts:2/);
  });

  // Regression (harness-words verify r2): beast's marks.test.ts "every word has a worth" names final_round only to skip it,
  // with Block in a comment, and its giveaway.test.ts "every reader says its count" reads the cards' printed words alone;
  // both were proofs. A table of plays run by an `it` per key, and `it.each`, were no tests.
  it("proves no maker by a test that names it only to pass it over, by a comment, or by printed words alone", async () => {
    const skip = 'it("every card is worth something", () => {\n  for (const k of KINDS) {\n    if (k === "final_round") continue; // core\'s Block alone\n    expect(worth(k)).toBeGreaterThan(0);\n  }\n  expect(KINDS.filter((k) => k !== "final_round").map((k) => blockOf(k))).toEqual([]);\n});';
    const a = await run([{ ref: { kind: "card", id: "pound_final_round" }, term: "block", why: "x" }], [{ path: "games/pound/test/worth.test.ts", text: skip }], "pound");
    expect(a.state).toBe("fail");
    const words = 'it("every reader says its count", () => {\n  for (const k of ["clear_shelves", "bury_tape"]) expect(text(k)).not.toContain("for each card used up");\n});';
    const b = await run([{ ref: { kind: "card", id: "pound_clear_shelves" }, term: "used-up", why: "x" }], [{ path: "games/pound/test/words.test.ts", text: words }], "pound", [term("used-up", "Used up")]);
    expect(b.state).toBe("fail");
    const pushed = 'it("plays it", () => {\n  const out = [];\n  out.push(play("over_shoulder"));\n  expect(out).toHaveLength(1);\n});';
    const c = await run([{ ref: { kind: "card", id: "pound_over_shoulder" }, term: "push", why: "x" }], [{ path: "games/pound/test/push.test.ts", text: pushed }], "pound", [term("push", "Push")]);
    expect(c.state).toBe("fail");
  });

  it("proves a maker by an entry of a table of plays its tests run, and by it.each", async () => {
    const panic = term("panic", "panic");
    const bin = [{ ref: { kind: "card" as const, id: "pound_bargain_bin" }, term: "panic", why: "x" }];
    const table = 'const PLAYS = {\n  bargain_bin: () => expect(panicOf(play("x"))).toBe(2),\n  prize: () => expect(cost("prize")).toBe(1),\n};\nfor (const [k, f] of Object.entries(PLAYS)) it(`${k} does what its words say`, f);';
    const a = await run(bin, [{ path: "games/pound/test/cards.test.ts", text: table }], "pound", [panic]);
    expect(a.state).toBe("pass");
    expect(a.evidence).toMatch(/proved by games\/pound\/test\/cards\.test\.ts:2 "bargain_bin"/);
    const prize = await run([{ ref: { kind: "card", id: "pound_prize" }, term: "panic", why: "x" }], [{ path: "games/pound/test/cards.test.ts", text: table }], "pound", [panic]);
    expect(prize.state).toBe("fail");
    const each = 'it.each([["bargain_bin", 2]])("%s makes panic", (k, n) => {\n  expect(panicOf(play(k))).toBe(n);\n});';
    const b = await run(bin, [{ path: "games/pound/test/each.test.ts", text: each }], "pound", [panic]);
    expect(b.state).toBe("pass");
    expect(testBlocks(each).map((x) => x.title)).toEqual(["%s makes panic"]);
  });

  // Regression (harness-words verify r3, its plants M11 to M16): a test that never runs (it.skip, inside describe.skip) or
  // runs held to fail (it.fails) was a proof; so was one naming the term only in its title, or only as a key of the room
  // it sets up while it asserts something else (beast's marks.test.ts "Final Round shuts the door now", for Fright).
  it("proves no maker by a test that does not run, runs held to fail, or names the term only in its title or its setup", async () => {
    const panic = term("panic", "panic");
    const bin = [{ ref: { kind: "card" as const, id: "pound_bargain_bin" }, term: "panic", why: "x" }];
    const body = 'expect(panicOf(play(full(), "bargain_bin"))).toBe(2);';
    const idle = [`it.skip("bin", () => {\n  ${body}\n});`, `describe.skip("later", () => {\n  it("bin", () => {\n    ${body}\n  });\n});`, `it.fails("bin", () => {\n  ${body}\n});`, 'it.todo("bargain_bin makes panic");', 'it("bargain_bin makes panic", () => {\n  expect(KINDS["bargain_bin"]).toBeDefined();\n});'];
    for (const text of idle) expect((await run(bin, [{ path: "games/pound/test/a.test.ts", text }], "pound", [panic])).state).toBe("fail");
    const setup = 'it("Final Round shuts the door now", () => {\n  const r = room([{ nerve: 8, fright: 8 }], { inside: [1] });\n  playOn(r, "final_round", null);\n  expect(r.caged).toEqual([[1]]);\n});';
    const round = [{ ref: { kind: "card" as const, id: "pound_final_round" }, term: "fright", why: "x" }];
    expect((await run(round, [{ path: "games/pound/test/b.test.ts", text: setup }], "pound", [term("fright", "Fright")])).state).toBe("fail");
    // The controls: the same test run, the term in a value an assertion reads, and a title naming the term with an
    // assertion reading it by a word of it (the game's own name for the count).
    expect((await run(bin, [{ path: "games/pound/test/c.test.ts", text: `it("bin", () => {\n  ${body}\n});` }], "pound", [panic])).state).toBe("pass");
    const read = 'it("Final Round frightens", () => {\n  const r = room([{ nerve: 8 }]);\n  playOn(r, "final_round", null);\n  const got = r.fright(1);\n  expect(got).toBe(3);\n});';
    expect((await run(round, [{ path: "games/pound/test/d.test.ts", text: read }], "pound", [term("fright", "Fright")])).state).toBe("pass");
    const creep = 'it("Bedtime Story: each give of Creeped Out gives 1 more", () => {\n  const r = room(["bedtime"]);\n  expect(creepOf(r.s, 1)).toBe(2);\n});';
    const bed = [{ ref: { kind: "trophy" as const, id: "pound_bedtime" }, term: "creeped-out", why: "x" }];
    expect((await run(bed, [{ path: "games/pound/test/e.test.ts", text: creep }], "pound", [term("creeped-out", "Creeped Out")])).state).toBe("pass");
    expect((await run(bed, [{ path: "games/pound/test/e.test.ts", text: creep.replace("Creeped Out", "a scare") }], "pound", [term("creeped-out", "Creeped Out")])).state).toBe("fail");
    expect(testBlocks(idle.join("\n")).map((b) => b.runs)).toEqual([false, false, false, false, true]);
  });

  it("reads each test whole and alone: strings, comments and expressions inside it do not end it", () => {
    const text = ['it("one (with a bracket", () => {', '  const re = /\\(/; // a ) in a comment', "  expect(`${f({ a: 1 })} )`).toBe(1);", "});", 'test("two", () => expect(1).toBe(1));', "// it (is a comment"].join("\n");
    const blocks = testBlocks(text);
    expect(blocks.map((b) => [b.line, b.title])).toEqual([
      [1, "one (with a bracket"],
      [5, "two"],
    ]);
    expect(blocks[0]!.text.endsWith("})")).toBe(true);
  });
});
