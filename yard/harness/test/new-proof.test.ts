// `yard stage-new` proves that the new game can be played through, as every stage's end will ask it, and not that the harness's
// own tests are green: a red test on the trunk stops no new game (BRIEF 5.89). A stand-in for the command here.

import { rmSync, writeFileSync } from "node:fs";
import { testDir } from "../../packages/tmp/src/test.ts";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { provePlayable } from "../scaffold/prove.ts";

const root = testDir("yard-new-proof-");
afterAll(() => rmSync(root, { recursive: true, force: true }));

const standIn = (body: string): string[] => {
  const file = join(root, "playable.mjs");
  writeFileSync(file, body);
  return [process.execPath, file];
};

describe("yard stage-new's proof of a game", () => {
  it("is the playable test's own answer for that game, with its last line", () => {
    const p = provePlayable(root, "g", standIn('console.log("  types: ok"); console.log("playable: " + process.argv.slice(2).join(" "));'));
    expect(p).toEqual({ what: "the game can be played through", ok: true, evidence: "pnpm yard playable --game g: playable: --game g" });
  });

  it("fails with what a person cannot get past and the command that shows it, and where the machine did not let it answer", () => {
    const red = provePlayable(root, "g", standIn('console.log("  the rules or a page throw: the shop: no such card\\n    see it: pnpm sim:walk --game g --seed 7"); console.log("NOT PLAYABLE: g"); process.exit(1);'));
    expect(red.ok).toBe(false);
    expect(red.evidence).toContain("the shop: no such card");
    expect(red.evidence).toContain("see it: pnpm sim:walk --game g --seed 7");
    expect(provePlayable(root, "g", standIn('console.log("not answered (the browser did not start): g"); process.exit(75);')).ok).toBe(false);
  });
});
