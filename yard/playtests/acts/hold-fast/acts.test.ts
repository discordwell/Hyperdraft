// What the tables say of rows made up for it, and on a real build: that each made-up fight is counted right, that the recording
// changes no act, and that a step which is stopped and played again counts nothing twice. The build is ACTS_BUILD, the folder of a laid
// one, or else the hosted one (release.json), laid from git into a folder of its own; where git has not got it these are skipped.
//
//   node --test acts.test.ts

import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { promisify } from "node:util";
import { lines as alwaysLines } from "./always.ts";
import { load } from "./build.ts";
import { apart, apartPaired, half, pm, sign } from "./count.ts";
import { newTally } from "./ledger.ts";
import { shares } from "./offers.ts";
import { proofs, unmoved } from "./proof.ts";
import { add, rowsIn } from "./rows.ts";
import { lines as thingLines } from "./things.ts";
import { sheet as turnedSheet } from "./turned.ts";
import { fightsOf, runsOf, sheet as turnSheet } from "./turns.ts";
import type { Row } from "./without.ts";

function folder(files: Readonly<Record<string, readonly unknown[]>>, use: (dir: string) => void): void {
  const dir = mkdtempSync(join(tmpdir(), "acts-"));
  try {
    for (const [name, rows] of Object.entries(files)) writeFileSync(join(dir, name), rows.map((r) => `${JSON.stringify(r)}\n`).join(""));
    use(dir);
  } finally {
    rmSync(dir, { recursive: true });
  }
}

test("a choice counts as open only where there was another of a different kind", () => {
  const choices = [
    { at: "port", open: ["home", "leave"], took: "home" },
    { at: "port", open: ["home", "leave"], took: "leave" },
    { at: "port", open: ["leave"], took: "leave" },
    { at: "aboard", open: ["yes:one", "yes:two"], took: "yes:one" },
  ];
  folder({ "runs-TWO-looks.0.jsonl": [{ seed: 1, choices }], "fights-TWO-looks.0.jsonl": [{ seed: 1, nth: 0, kinds: { pass: { open: 4, took: 1 } } }, { seed: 1, nth: 1, kinds: { pass: { open: 2, took: 0 } } }] }, (dir) => {
    const all = alwaysLines(dir, "TWO-looks"), of = (where: string, what: string) => all.find((l) => l.where === where && l.what === what);
    assert.deepEqual([of("port", "home")?.open, of("port", "home")?.took], [2, 1]);
    assert.equal(of("aboard", "yes"), undefined);
    assert.deepEqual([of("a turn of a fight", "pass")?.open, of("a turn of a fight", "pass")?.took], [6, 1]);
  });
});

test("a thing is set beside the blank of its own grip and places, in the same fight", () => {
  const b = { known: { parts: new Map([["hook", { base: { grip: 2, places: 1 } }]]), people: new Map([["mate", {}]]) } } as never;
  const row = (thing: string, i: number, o: Partial<Row>): Row => ({ thing, fight: `1/${i}`, act: 1, tier: "fight", case: "made", dice: 1, won: true, from: 60, to: 50, turns: 5, acts: 20, theirs: 8, tally: null, kinds: {}, ...o });
  const all = thingLines(b, [
    row("hook", 0, { to: 55, turns: 4, theirs: 5, tally: { ...newTally(), save: 2, deny: 1 } }), row("blank2x1", 0, {}), row("blank3x1", 0, { theirs: 100 }),
    row("hook", 1, { theirs: 0 }),
    row("mate", 0, { theirs: 6, tally: { ...newTally(), deny: 3, take: 1 } }), row("none:nobody", 0, { theirs: 9 }),
  ]);
  const hook = all.find((l) => l.thing === "hook"), mate = all.find((l) => l.thing === "mate");
  assert.deepEqual([hook?.n, hook?.acts, hook?.their, hook?.turns, hook?.blood], [1, [3], [3], [1], [5]], "the fight without its blank is left out");
  assert.deepEqual([mate?.acts, mate?.their], [[2], [3]], "a place taken is taken off, and nobody aboard stands for nobody of that name");
});

test("of the runs a part was shown to, those that took it stand against those that never did, and a few of them say nothing", () => {
  const run = (seed: number, won: boolean, took: string | null) => ({ seed, won, fights: 1, shown: [{ what: "part", from: ["hook", "claw"], took }, { what: "part", from: ["hook"], took: null }] });
  folder({ "offers-QUICK.0.jsonl": [run(1, true, "hook"), run(2, true, "hook"), run(3, false, "claw"), run(4, true, null)], "offers-TWO.0.jsonl": [run(9, false, "hook")] }, (dir) => {
    assert.equal(shares(dir, "QUICK").get("hook"), "2 of 2, 1 of 2: too few to tell");
    assert.equal(shares(dir, "QUICK").get("claw"), "0 of 1, 3 of 3: too few to tell");
  });
  folder({ "offers-QUICK.0.jsonl": Array.from({ length: 24 }, (_, i) => run(i, i < 18, i < 12 ? "hook" : null)) }, (dir) => {
    assert.equal(shares(dir, "QUICK").get("hook"), "12 of 12, 6 of 12: +50 (+15 to +75)", "all of them won, and it is still not sure");
  });
});

test("a choice turned round is told as a difference only where there are pairs enough", () => {
  const run = (arm: string, seed: number, won: boolean) => ({ arm, seed, won, act: 3, fights: 9, blood: 50, turns: 40, quick: 0 });
  const said = (pairs: number): string => {
    let out = "";
    folder({ "turned-QUICK.0.jsonl": Array.from({ length: pairs }, (_, i) => [run("base", i, true), run("quiet-leave", i, i % 3 === 0)]).flat() }, (dir) => { out = turnedSheet(dir, "QUICK").split("\n")[1] ?? ""; });
    return out;
  };
  assert.match(said(3), /3 of 3 .* 1 of 3 .* too few to tell .* 2 : 0, 0\.50/);
  assert.match(said(30), /30 of 30 .* 10 of 30 .* -67 \(-\d+ to -\d+\)/);
});

test("the interval of two shares is Newcombe's, apart and in pairs", () => {
  // The worked numbers of his two papers of 1998: 56 of 70 against 48 of 80; pairs of 36, 12, 2 and 0.
  assert.equal(apart(56, 70, 48, 80), "+20 (+5 to +33)");
  assert.equal(apartPaired(36, 2, 12, 0), "+20 (+6 to +34)");
  assert.equal(apartPaired(36, 12, 2, 0), "-20 (-34 to -6)");
});

test("the interval of a mean is wide where there are few, and none is said of fewer than five or where all are the same", () => {
  assert.ok(Math.abs(half([1, 2, 3, 4, 5]) - 1.963) < 0.005, "Student's t for five: 2.776 and not 1.96");
  assert.ok(Math.abs(half(Array.from({ length: 11 }, (_, i) => i)) - 2.228) < 0.005, "and for eleven 2.228");
  assert.deepEqual([pm([1, 2, 3, 4]), pm([2, 2, 2, 2, 2]), pm([])], ["2.5 ±-", "2.0 each", "-"]);
});

test("the chance of an uneven split of pairs is the exact two-sided one", () => {
  assert.equal(sign(0, 0), 1);
  assert.equal(sign(0, 5), 2 / 32);
  assert.equal(sign(5, 0), sign(0, 5));
  assert.equal(sign(3, 3), 1);
});

test("a row counts once whichever part has written it, and a line that was cut off is no row and spoils none after it", () => {
  const dir = mkdtempSync(join(tmpdir(), "acts-"));
  try {
    const key = (r: { n: number }): string => `${r.n}`, all = (): number[] => rowsIn<{ n: number }>(dir, "x", key).map((r) => r.n);
    writeFileSync(join(dir, "x.0.jsonl"), '{"n":1}\n{"n":2}\n{"n":');
    writeFileSync(join(dir, "x.1.jsonl"), '{"n":2}\n{"n":4}\n');
    writeFileSync(join(dir, "x-other.0.jsonl"), '{"n":9}\n');
    assert.deepEqual(all(), [1, 2, 4]);
    add(join(dir, "x.0.jsonl"), [{ n: 3 }]);
    assert.deepEqual(all(), [1, 2, 3, 4]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

// From here on with a real build.
const HERE = import.meta.dirname, tmp = mkdtempSync(join(tmpdir(), "acts-build-")), node = (file: string, ...args: readonly string[]) => promisify(execFile)(process.execPath, ["--disable-warning=ExperimentalWarning", ...(file.startsWith("-") ? [file] : [join(HERE, file)]), ...args]);
after(() => rmSync(tmp, { recursive: true }));
const hosted = (JSON.parse(readFileSync(join(HERE, "../../../games/viviston/release.json"), "utf8")) as { commit: string }).commit;
const has = (): boolean => { try { execFileSync("git", ["-C", HERE, "cat-file", "-e", `${hosted}^{commit}`], { stdio: "ignore" }); return true; } catch { return false; } };
const named = process.env["ACTS_BUILD"], yard = named ?? join(tmp, hosted.slice(0, 9), "yard"), skip = named === undefined && !has() && "git has not got the hosted build, and ACTS_BUILD names none";

test("three commands lay the same build at the same moment, and all three have it", { skip: skip || (named !== undefined && "ACTS_BUILD names one that is laid") }, async () => {
  const code = `import { lay } from ${JSON.stringify(join(HERE, "build.ts"))}; console.log(lay(${JSON.stringify(hosted)}, ${JSON.stringify(tmp)}));`;
  const all = await Promise.all([1, 2, 3].map(() => node("--input-type=module-typescript", "-e", code)));
  assert.deepEqual(all.map((x) => x.stdout.trim()), [yard, yard, yard]);
  assert.deepEqual(readdirSync(tmp), [hosted.slice(0, 9)], "and nothing half laid is left");
});

test("each made-up fight is counted right, and the recording changes no act", { skip }, async () => {
  const b = await load(yard);
  assert.deepEqual(proofs(b).filter((p) => !p.ok).map((p) => `${p.name}: ${p.said}`), []);
  const r = unmoved(b, 1001, "QUICK");
  assert.ok(r.keys > 50);
  assert.deepEqual([r.parts, r.wrong], [null, 0]);
});

test("a step that is played again, in other parts, adds no row; one that was stopped in the middle of a row goes on; and new runs mix no fight with another", { skip }, async () => {
  const dir = join(tmp, "rows"), runs = join(dir, "runs"), at = (x: string): string => join(dir, x), fights = ["--fights", runs, "--from", "QUICK-looks", "--who", "QUICK"];
  mkdirSync(dir);
  const steps: readonly (readonly [string, string, ...string[]])[] = [
    ["runs.ts", runs, "--who", "QUICK", "--seeds", "1001-1002"],
    ["gap.ts", at("gap"), "--fights", runs, "--from", "QUICK-looks", "--who", "PLAIN", "--n", "3"],
    ["without.ts", at("without"), ...fights, "--things", "palm,junho,looseOne", "--n", "3"],
    ["offers.ts", at("offers"), "--seeds", "5001-5002"],
    ["turned.ts", at("turned"), "--arms", "base,home-never", "--seeds", "1001-1002"],
    ["forced.ts", at("forced"), ...fights, "--kinds", "pass", "--n", "3"],
    ["quick.ts", at("quick"), "--fights", runs, "--from", "QUICK-looks", "--who", "QUICK", "--line", "break", "--deals", "2", "--n", "2"],
    ["quick.ts", at("pairs"), "--pairs", "--line", "break", "--fights", runs, "--from", "QUICK-looks", "--n", "2"],
  ];
  const play = async (parts: number): Promise<void> => { for (const [tool, out, ...args] of steps) for (let i = 0; i < parts; i += 2) await Promise.all([i, i + 1].filter((p) => p < parts).map((p) => node(tool, yard, ...args, "--part", `${p}/${parts}`, "--out", out))); };
  const files = (): Map<string, string> => new Map(readdirSync(dir).flatMap((d) => readdirSync(join(dir, d)).map((f) => [`${d}/${f}`, readFileSync(join(dir, d, f), "utf8")] as const)));
  const many = (all: ReadonlyMap<string, string>): Record<string, number> => { const n: Record<string, number> = {}; for (const [f, text] of all) { const what = f.split(".")[0] as string; n[what] = (n[what] ?? 0) + text.split("\n").length - 1; } return n; };
  await play(2);
  const once = many(files());
  assert.ok(steps.every(([, out]) => Object.keys(once).some((k) => k.startsWith(`${out.slice(dir.length + 1)}/`))), "each step has written rows");
  await play(3);
  assert.deepEqual(many(files()), once);

  const table = turnSheet(runs, ["QUICK-looks"]), file = join(runs, "runs-QUICK-looks.0.jsonl");
  truncateSync(file, statSync(file).size - 200);
  assert.equal(runsOf(runs, "QUICK-looks").length, 1);
  await node("runs.ts", yard, "--who", "QUICK", "--seeds", "1001-1002", "--out", runs);
  assert.equal(turnSheet(runs, ["QUICK-looks"]), table, "its fights were played once more and count once");

  await node("runs.ts", yard, "--who", "QUICK", "--seeds", "1003-1003", "--out", runs);
  await node("without.ts", yard, ...fights, "--things", "palm,junho,looseOne", "--n", "3", "--out", at("without"));
  const laid = new Map(fightsOf(runs, "QUICK-looks").map((f) => [`${f.seed}/${f.nth}`, f]));
  for (const r of rowsIn<Row>(at("without"), "without", (x) => `${x.thing}|${x.fight}`)) assert.deepEqual([r.case, r.from], [laid.get(r.fight)?.case, laid.get(r.fight)?.from]);
});
