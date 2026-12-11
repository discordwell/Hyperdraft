// An example for every promise (the gate of the stage that builds the mechanic in text, T4: "an example for every
// promise"; row L52-examples, the owner's "a lot of the mechanics, when built, simply didn't work as promised"). Until
// this check, nothing read those words: a plan could promise what no test of the game showed.
//
// It held row L26 ("Using deck manipulation twice is better than using it once") until harness unit HR-C: it reads that
// each promise has an example, never that a second use adds to the first, so a plan with no stacking promise passed it.
// L26 is told now, in the briefs of the stages that write a mechanic and its examples, until the band that measures a
// second use against the first (`stack.second-use`) is built.
//
// It reads the plan's promises in order (`yard/games/<id>/bible/plan.ts`, `plan.promises`: promise N is the Nth) and the
// game's tests (`yard/games/<id>/test/`, every `.ts` file), where an example names the promise it shows by its number,
// as the second game's do ("promise 7", "promises 1 and 7"). It fails:
//
// - a plan that names no promise (`engine.promises-unnamed`);
// - a promise no test names (`engine.promise-unshown`);
// - a test naming a promise the plan does not make (`engine.promise-stale`): the plan was renumbered and its tests
//   were not.
//
// A game with no plan has not reached T4: blind, and said so. It reads that an example is there and says which promise
// it shows; that the example passes is the game's tests' (`pnpm game`).
//
// Read on the games as they stand (2026-12-10, harness unit HP-C): the second game's plan makes 26 promises and its
// tests name every one (a pass); the first game and the fixtures have no plan (blind). The plant adds a promise no test
// names, on any game.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Check, Fault, Verdict } from "../types.ts";

const ROW = "L52-examples";

/** The promise numbers a test file's text names: "promise 7", "Promise 7", "promises 1 and 7", "promises 3, 4 and 5". */
export function promisesNamed(text: string): readonly number[] {
  const out: number[] = [];
  for (const m of text.matchAll(/\bpromises?\s+(\d+(?:\s*(?:,|and)\s*\d+)*)/gi)) for (const n of m[1]!.split(/\s*(?:,|and)\s*/)) out.push(Number(n));
  return out;
}

/** Every `.ts` file under a folder. */
function tsFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? tsFiles(p) : f.endsWith(".ts") ? [p] : [];
  });
}

const check: Check = {
  id: "engine.promise-examples",
  rows: [ROW],
  level: "data",
  cls: "gate",
  stages: ["T4", "A1", "A3"],
  plants: ["engine.promise-unshown"],
  needs: "the plan's promises in order, `promises` in `yard/games/<game>/bible/plan.ts`, and a test in `yard/games/<game>/test/` that shows each and names it in its title by the word promise and its place in that list",
  async run(_game, ctx): Promise<Verdict> {
    const base = { check: check.id, stamp: ctx.stamp };
    const { planPath } = await import("../../cmd/check.ts");
    const promises = ctx.plan.promises;
    if (promises === undefined && ctx.plant === null && !existsSync(planPath(ctx.gameId, ctx.root)))
      return { ...base, state: "blind", examined: 0, evidence: `${ctx.gameId} has not reached T4: it has no plan (yard/games/${ctx.gameId}/bible/plan.ts), so it makes no promise to show` };
    const faults: Fault[] = [];
    if (promises === undefined || promises.length === 0) {
      faults.push({ code: "engine.promises-unnamed", path: ctx.plan.source, message: "the plan names no promise, so no example can show one", row: ROW, fix: "write the plan's promises in order as `promises` in bible/plan.ts, from the mechanic's synthesis" });
      return { ...base, state: "fail", examined: 0, faults, evidence: "the plan names no promise" };
    }
    const dir = join(ctx.root, "games", ctx.gameId, "test");
    const named = new Map<number, string[]>();
    for (const f of tsFiles(dir)) for (const n of promisesNamed(readFileSync(f, "utf8"))) named.set(n, [...(named.get(n) ?? []), f.slice(dir.length + 1)]);
    promises.forEach((p, i) => {
      if (!named.has(i + 1)) faults.push({ code: "engine.promise-unshown", path: `${ctx.plan.source}: promise ${i + 1}`, message: `promise ${i + 1} ("${p.length > 90 ? `${p.slice(0, 90)}...` : p}") has no example: no test in yard/games/${ctx.gameId}/test names it`, row: ROW, fix: `write a test that shows it and names it "promise ${i + 1}"` });
    });
    for (const [n, files] of [...named].sort((a, b) => a[0] - b[0]))
      if (n < 1 || n > promises.length) faults.push({ code: "engine.promise-stale", path: [...new Set(files)].join(", "), message: `a test names promise ${n}, and the plan makes ${promises.length}`, row: ROW, fix: "number the tests by the plan's promises as they stand" });
    const shown = promises.filter((_, i) => named.has(i + 1)).length;
    return { ...base, state: faults.length === 0 ? "pass" : "fail", examined: promises.length, faults, evidence: `${shown} of the plan's ${promises.length} promises named by a test of the game${faults.length === 0 ? "" : `; ${faults.length} faults`}` };
  },
};

export default check;
