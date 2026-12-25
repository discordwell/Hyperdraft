// The cards of 2026-12-24, each by what it does to a fight: the real `step`, the deck dealt in its listed order.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { blowOf } from "../wiki/reads.ts";
import { Play } from "./questions/first.ts";

const CUTS = "cut cut cut cut cut";
const rests = (p: Play, foe: string): boolean => p.foe(foe).intent === null || p.foe(foe).intent!.hesitate === true;
/** What it does in its first turns, and what each costs her with nothing on. */
function orderOf(room: string, foe: string, turns: number): { readonly moves: readonly string[]; readonly costs: readonly number[] } {
  const p = Play.at(room, CUTS), moves: string[] = [], costs: number[] = [];
  for (let k = 0; k < turns; k++) { p.enc.player.block = 0; moves.push(p.shows(foe)); const { hp } = p; p.end(); costs.push(hp - p.hp); }
  return { moves, costs };
}

describe("Keep the Scraps", () => {
  it("stands what she has no room for in front of her, and lets no full shell refuse a card that gives Shell", () => {
    const p = Play.at("a1_watchman", "scraps plate plate takedoor cut").play("scraps");
    p.enc.player.block = 30;
    // Regression: it said "Gain 0 Shell" on a full shell, and put 7 in front of her.
    expect(p.card("plate").text).toBe("Gain 7 Shell.");
    p.play("plate").play("plate");
    expect([p.shell, p.view.stand?.hp]).toEqual([30, 14]);
    Object.assign(p.enc.player, { energy: 9 });
    expect(p.play("takedoor").view.stand?.hp).toBe(28);
  });
  it("takes Shell that a smaller shell has no room for; on the better side what breaks it goes no further", () => {
    const p = Play.at("a1_watchman", "scraps door plate cut cut", { hp: 60 });
    Object.assign(p.enc.player, { energy: 9, block: 30 });
    p.enc.player.statuses.grit = 1;
    p.play("scraps").play("door");
    expect([p.shell, p.view.stand?.hp]).toEqual([15, 15]);
    const into = (id: string): number => {
      const q = Play.at("a1_watchman", `${id} plate cut cut cut`).play(id);
      while (q.shows("watchman") !== "charge") q.end();
      Object.assign(q.enc.player, { energy: 9, block: 30 });
      if (!q.hand.includes("plate")) return NaN;
      return 30 - q.play("plate").end().shell;
    };
    const charge = blowOf("watchman", "charge");
    expect([into("scraps"), into("scraps+")]).toEqual([charge - 7, 0]);
  });
});
