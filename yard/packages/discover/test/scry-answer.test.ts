// A pilot may answer a scry with any order of any of its cards, though the observation lists only a few answers (core
// scryMenu, rules 86-87). The discovery tool once looked a pilot's choice up in that list only, so a fight on the noir
// game, whose starter deck scries, stopped with "chose scryPlace:..., which is not legal" (the trunk merge, 2026-12-07).

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { actionKey, cardUid } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Bot, Decision, PublicModel } from "@yard/sim";
import { SearchBot } from "@yard/sim";
import { fightStart, playOut, startOf } from "../src/index.ts";

/** Greedy, except that it answers every scry with an arrangement the observation does not list. */
class OffMenuScry implements Bot {
  readonly name = "off-menu scry";
  readonly inner = new SearchBot(noir, undefined, true);
  offMenu = 0;
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const pending = obs.screen.view === "encounter" ? obs.screen.pending : null;
    if (pending?.choice !== "scryPlace") return this.inner.decide(obs, model);
    const listed = new Set(obs.legal.map((l) => l.key));
    const shown = [...pending.window, ...pending.revealed].map((c) => c.uid as number).reverse();
    for (let n = shown.length; n >= 0; n--) {
      const key = actionKey({ t: "scryPlace", window: shown.slice(0, n).map(cardUid) });
      if (!listed.has(key)) {
        this.offMenu++;
        return { key, steps: 0, search: null };
      }
    }
    return this.inner.decide(obs, model);
  }
}

describe("a pilot's scry answer", () => {
  // Bug 2026-12-07: the lab stopped a fight at an answer to a scry the page does not list.
  it("is played when the observation does not list it", () => {
    const bot = new OffMenuScry();
    const build = startOf(noir, "regular").build;
    const fight = { case: noir.content.acts[0].coldOpens[0]!, difficulty: "regular" as const, hp: 70 };
    let fights = 0;
    for (let seed = 1; seed <= 6 && bot.offMenu === 0; seed++) {
      const start = fightStart(noir, build, fight, seed);
      const out = playOut(noir, start, bot);
      expect(out.turns).toBeGreaterThan(0);
      fights++;
    }
    expect(bot.offMenu, `no scry in ${fights} fights`).toBeGreaterThan(0);
  });
});
