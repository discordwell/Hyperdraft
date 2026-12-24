// Places where the words said one thing and the rules did another, each seen twice by people who asked the game what players
// ask it (2026-12-24). In these the rule follows the words now; where the words followed the rule, they were changed.

import { expect, it } from "vitest";
import { Play, changed } from "./questions/first.ts";

it("with her Shell on the nail she ends her turn Soft for Oiled Silk too: the first hit misses", () => {
  const nailed = (relics: readonly string[]) => { const p = Play.at("a1_trapjaw", "nail cut cut cut cut", { relics }).play("nail"); return changed(p, () => p.end()).shell; };
  const bare = nailed([]);
  expect(bare).toBeLessThan(0);
  expect(nailed(["silk"])).toBe(-15);
  expect(nailed(["silk"])).toBeLessThan(bare);
});

it("only over a foe that eats stands that a moult makes it stop eating", () => {
  const says = (card: string) => Play.at("a1_watchman", `${card} plate cut cut crusher`).end().play(card, "watchman").seen("watchman").traits!.map((t) => t.says).join(" ");
  expect(says("chew")).toContain("stops eating");
  expect(says("wait")).not.toContain("eating");
});

it("Not Yet beside Long Belt keeps the energy once", () => {
  const next = (relics: readonly string[], card: string | null) => { const p = Play.at("a1_watchman", "notyet plate cut cut crusher"); Object.assign(p.state.run, { relics }); return (card === null ? p.end() : p.play(card)).energy; };
  expect([next(["belt"], null), next([], "notyet"), next(["belt"], "notyet")]).toEqual([6, 6, 6]);
});

it("a foe shut in is hit by nothing that hits back or holds on", () => {
  const p = Play.at("a1_watchman", "isthat shutin holding arm cut", {});
  p.enc.player.energy = 9;
  p.play("isthat").play("holding").play("arm", "watchman").moult().play("shutin", "watchman");
  const { hp } = p.foe("watchman");
  p.end();
  expect(p.foe("watchman").hp).toBe(hp);
});
