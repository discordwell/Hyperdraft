// What the tables say of rows made up for it. Whether the counting itself is true is asked of each build by proof.ts; with
// ACTS_BUILD, the folder of a laid build, it is asked here too.
//
//   node --test acts.test.ts

import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { lines as alwaysLines } from "./always.ts";
import { load } from "./build.ts";
import { sign } from "./count.ts";
import { newTally } from "./ledger.ts";
import { shares } from "./offers.ts";
import { proofs, unmoved } from "./proof.ts";
import { lines as thingLines } from "./things.ts";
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
  folder({ "runs-TWO-looks.0.jsonl": [{ choices }], "fights-TWO-looks.0.jsonl": [{ kinds: { pass: { open: 4, took: 1 } } }, { kinds: { pass: { open: 2, took: 0 } } }] }, (dir) => {
    const all = alwaysLines(dir, "TWO-looks"), of = (where: string, what: string) => all.find((l) => l.where === where && l.what === what);
    assert.deepEqual([of("port", "home")?.open, of("port", "home")?.took], [2, 1]);
    assert.equal(of("aboard", "yes"), undefined);
    assert.deepEqual([of("a turn of a fight", "pass")?.open, of("a turn of a fight", "pass")?.took], [6, 1]);
  });
});

test("a thing is set beside the blank of its own grip and places, in the same fight", () => {
  const b = { known: { parts: new Map([["hook", { base: { grip: 2, places: 1 } }]]), people: new Map([["mate", {}]]) } } as never;
  const row = (thing: string, i: number, o: Partial<Row>): Row => ({ thing, i, act: 1, tier: "fight", case: "made", seed: 1, won: true, from: 60, to: 50, turns: 5, acts: 20, theirs: 8, tally: null, kinds: {}, ...o });
  const all = thingLines(b, [
    row("hook", 0, { to: 55, turns: 4, theirs: 5, tally: { ...newTally(), save: 2, deny: 1 } }), row("blank2x1", 0, {}), row("blank3x1", 0, { theirs: 100 }),
    row("hook", 1, { theirs: 0 }),
    row("mate", 0, { theirs: 6, tally: { ...newTally(), deny: 3, take: 1 } }), row("none:nobody", 0, { theirs: 9 }),
  ]);
  const hook = all.find((l) => l.thing === "hook"), mate = all.find((l) => l.thing === "mate");
  assert.deepEqual([hook?.n, hook?.acts, hook?.their, hook?.turns, hook?.blood], [1, [3], [3], [1], [5]], "the fight without its blank is left out");
  assert.deepEqual([mate?.acts, mate?.their], [[2], [3]], "a place taken is taken off, and nobody aboard stands for nobody of that name");
});

test("of the runs a part was shown to, those that took it stand against those that never did", () => {
  const run = (seed: number, won: boolean, took: string | null) => ({ seed, won, fights: 1, shown: [{ what: "part", from: ["hook", "claw"], took }, { what: "part", from: ["hook"], took: null }] });
  folder({ "offers.0.jsonl": [run(1, true, "hook"), run(2, true, "hook"), run(3, false, "claw"), run(4, true, null)] }, (dir) => {
    assert.match(shares(dir).get("hook") ?? "", /^100% of 2, 50% of 2: 50 /);
    assert.match(shares(dir).get("claw") ?? "", /^0% of 1, 100% of 3: -100 /);
  });
});

test("the chance of an uneven split of pairs is the exact two-sided one", () => {
  assert.equal(sign(0, 0), 1);
  assert.equal(sign(0, 5), 2 / 32);
  assert.equal(sign(5, 0), sign(0, 5));
  assert.equal(sign(3, 3), 1);
});

const yard = process.env["ACTS_BUILD"];
test("on a real build each made-up fight is counted right, and the recording changes no act", { skip: yard === undefined && "ACTS_BUILD names no laid build" }, async () => {
  const b = await load(yard as string);
  assert.deepEqual(proofs(b).filter((p) => !p.ok).map((p) => `${p.name}: ${p.said}`), []);
  const r = unmoved(b, 1001, "QUICK");
  assert.ok(r.keys > 50);
  assert.deepEqual([r.parts, r.wrong], [null, 0]);
});
