// Mothlight's deals (deals/): every file of the folder is listed, each applies to the pack and starts a run that names it,
// every rule that asks for a deal asks for one there is, and each does in a fight what its face says.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { contentHash, dealsOf, gameForRun, newRun, observe, playsDeal, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { DEALS } from "../deals/index.ts";
import { FEWER } from "../mechanics/deals.ts";
import { lanternOf } from "../mechanics/wick.ts";
import { costs, fight, flame, hand, lost, nums, page, play, quiet } from "./table.ts";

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

const FILL = ["fold", "fold", "fold", "fold", "fold"];

describe("Two Moons", () => {
  const deal = "two-moons";
  it("plays every card twice, for 1 energy more", () => {
    const once = play(fight(["pilot", ...FILL]), "play:1:e1"), twice = play(fight(["pilot", ...FILL], { deal }), "play:1:e1");
    expect(costs(fight(["pilot", ...FILL], { deal }), "Lantern Spark")).toBe(costs(fight(["pilot", ...FILL]), "Lantern Spark")! + 1);
    // Three energy less two leaves one, so its Flame comes with the first time and strikes with the second.
    expect([lost(once)[0], lost(twice)[0]]).toEqual([nums("pilot")[0], 2 * nums("pilot")[0]! + nums("pilot")[2]!]);
  });
  it("has two of a Power that is played", () => {
    const powers = page(play(fight(["spray", ...FILL], { deal }), "play:1")).habits.map((h) => h.name);
    expect(powers).toEqual(["Spray", "Spray"]);
  });
});

describe("Nothing Overboard", () => {
  const deal = "nothing-overboard";
  it("keeps the hand, and draws fewer cards from the second turn on", () => {
    const cards = ["pilot", "salt", "reef", "raft", "wave", ...FILL, ...FILL];
    const plain = fight(cards), held = fight(cards, { deal });
    expect(hand(held)).toEqual(hand(plain));
    const next = play(quiet(held), "endTurn:");
    expect(hand(next).slice(0, 5)).toEqual(hand(held));
    expect(hand(next)).toHaveLength(5 + game.content.tuning.draw - FEWER);
  });
  it("still lets a Firefly go when the turn ends", () => {
    expect(hand(play(quiet(fight(["firefly", ...FILL, ...FILL], { deal })), "endTurn:"))).not.toContain("Firefly");
  });
});

describe("Keep It Lit", () => {
  const deal = "keep-it-lit";
  it("lights the lantern by every win", () => {
    const s = fight(["firefly", ...FILL], { deal, lit: 2, room: "1_shore", foes: [1] });
    expect(page(s).energy).toBe(3);
    expect(lanternOf(play(s, "play:1:e1").run)).toMatchObject({ lit: 3, last: "lit" });
  });
  it("starts every foe with half the Flame the lantern gives", () => {
    const grit = (s: GameState) => page(s).enemies.map((e) => e.statuses.grit);
    expect(flame(fight(FILL, { deal, lit: 3 }))).toBe(6);
    expect(grit(fight(FILL, { deal, lit: 3 }))).toEqual([3]);
    expect(grit(fight(FILL, { lit: 3 }))).toEqual([0]);
  });
  it("puts out the lantern and all Flame as a turn ends without exactly 1 energy", () => {
    const s = quiet(fight([...FILL, ...FILL], { deal, lit: 2 }));
    expect(flame(s)).toBe(4);
    const missed = play(s, "endTurn:");
    expect([flame(missed), page(missed).mech]).toEqual([0, expect.objectContaining({ wick: expect.objectContaining({ lit: 0 }) })]);
    const held = play(s, "play:1", "play:2", "endTurn:");
    expect([flame(held), page(held).mech]).toEqual([6, expect.objectContaining({ wick: expect.objectContaining({ lit: 2 }) })]);
  });
});
