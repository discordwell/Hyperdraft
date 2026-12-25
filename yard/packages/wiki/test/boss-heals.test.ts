// What a beaten boss gives back of the health the player has lost, on the page a run is planned from and on the boss's
// own. Regression (2026-12-22): both read the economy's share alone, and an act may ask its own (core `ActDef.healsIn`):
// Only Skating's plan said a boss heals all of it, where the last act begins with half.

import { describe, expect, it } from "vitest";
import type { Economy, Game } from "@yard/core";
import { game } from "../../../games/mothlight/content/index.ts";
import { caseFacts } from "../src/cases.ts";
import { corePlan } from "../src/plan/core.ts";

type Share = Economy["bossHealMissing"];
const [ALL, HALF, LESS]: readonly Share[] = [{ regular: 10000, hard: 9000 }, { regular: 5000, hard: 4000 }, { regular: 4000, hard: 3000 }];
/** The game with these shares: the economy's, and each later act's own where one is given. */
const healing = (economy: Share, ...own: readonly (Share | undefined)[]): Game => ({
  ...game,
  content: {
    ...game.content,
    economy: { ...game.content.economy, healAfterCase: { regular: 2, hard: 0 }, bossHealMissing: economy },
    acts: game.content.acts.map(({ healsIn: _, ...a }, i) => (own[i - 1] === undefined ? a : { ...a, healsIn: own[i - 1]! })) as unknown as Game["content"]["acts"],
  },
});
/** The module weighs a page's first card, which nothing here counts. */
const planned = (of: Game): readonly string[] => corePlan({ game: of, wiki: { title: "Mothlight" }, art: { card: (id) => id, relic: (id) => id } }, { page: () => ({}) }).stops.find((s) => s.id === "boss")!.gives!;

describe("what a boss heals", () => {
  it("is one line of the plan where it is the same after each", () => {
    expect(planned(healing(ALL!))).toContain("Heals all the health you have lost (nine tenths of it on Hard).");
    expect(planned(healing(HALF!))).toContain("Then you heal half of the health you have lost (four tenths on Hard).");
    expect(planned(healing({ regular: 5000, hard: 5000 }))).toContain("Then you heal half of the health you have lost.");
    // An act's own share over the economy's, the same for each.
    expect(planned(healing(ALL!, HALF, HALF))).toContain("Then you heal half of the health you have lost (four tenths on Hard).");
  });

  it("is said by the act it opens where those differ, and a fight's own small heal with it", () => {
    const lines = planned(healing(ALL!, undefined, LESS));
    expect(lines).toContain("Before Act 2 you heal all of the health you have lost (nine tenths on Hard), before Act 3 four tenths of it (three tenths on Hard).");
    expect(lines.join(" ")).not.toContain("Heals all the health");
    expect(lines).toContain("Heals 2 health (none on Hard).");
    // All of it on Regular, and by the act on Hard alone.
    expect(planned(healing(ALL!, undefined, { regular: 10000, hard: 5000 }))).toContain("Heals all the health you have lost (nine tenths of it before Act 2 and half of it before Act 3 on Hard).");
  });

  it("is each boss's own on its page", () => {
    const bosses = caseFacts(healing(ALL!, undefined, LESS)).filter((c) => c.def.tier === "boss" && c.def.act < 3);
    expect(new Set(bosses.map((c) => c.def.act))).toEqual(new Set([1, 2]));
    for (const c of bosses) expect(c.pays, c.def.name).toMatch(c.def.act === 1 ? /then 100% of your missing .*\(Hard 90%\)/ : /then 40% of your missing .*\(Hard 30%\)/);
  });
});
