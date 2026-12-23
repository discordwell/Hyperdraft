// The Beast's deals (deals/): every file of the folder is listed, each applies to the pack and starts a run that names it, and
// every rule that asks for a deal asks for one there is.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contentHash, dealsOf, gameForRun, newRun, observe, playsDeal, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { DEALS } from "../deals/index.ts";

const ROOT = join(import.meta.dirname, "..");
/** Every deal a rule of the game asks for by `playsDeal(game, "<id>")`, with its file. */
const asked = ["mechanics", "content"].flatMap((dir) =>
  readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".ts"))
    .flatMap((f) => [...readFileSync(join(ROOT, dir, f), "utf8").matchAll(/playsDeal\([^"()]*"([^"]*)"\)/g)].map((m) => ({ file: `${dir}/${f}`, id: m[1]! }))),
);

describe("the deals", () => {
  it("every file of deals/ is listed by its own name", () => {
    const files = readdirSync(join(ROOT, "deals")).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.replace(/\.ts$/, ""));
    expect(Object.keys(DEALS).sort()).toEqual(files.sort());
  });

  it.each(dealsOf(game))("$name plays the pack its file sets, and the run names it", (deal) => {
    const state = newRun(game, { seed: seed(1), difficulty: "hard", tuning: deal.tuning });
    expect(state.run.tuning).toBe(`deal-${deal.id}`);
    const played = gameForRun(game, state.run);
    expect(playsDeal(played, deal.id)).toBe(true);
    expect(contentHash(played.content)).toBe(state.contentHash);
    expect(state.contentHash).not.toBe(contentHash(game.content));
    expect(observe(played, state).run.tuning).toMatchObject({ title: deal.name, deal: deal.face });
  });

  it("every rule that asks for a deal asks for one of these", () => {
    expect(asked.filter((a) => !(a.id in DEALS))).toEqual([]);
  });
});
