// The wiki's odds (wiki/odds.ts), held against the engine: each share against thousands of pages it rolls, and each
// promise of a page against those pages.

import { describe, expect, it } from "vitest";
import type { CaseTier, Game, RunState } from "../../../packages/core/src/index.ts";
import { createCard, newRun, relicPool, rngKeys, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { unknownOrder } from "../mechanics/fall/gang.ts";
import { oddsOf } from "../wiki/odds.ts";

const PAGES = 3000;
const part = (id: string) => oddsOf(game).find((p) => p.id === id)!;
const runIn = (act: 1 | 2, owns: readonly string[] = []): RunState => {
  const { run } = newRun(game, { seed: seed(1), difficulty: "regular" });
  run.act = act;
  for (const k of owns) createCard(run, idOf(k) as never, 0, "run", "test" as never);
  return run;
};
const pages = (run: RunState, tier: CaseTier, g: Game = game) => Array.from({ length: PAGES }, (_, n) => rollCardOffer(g, { ...run, seed: seed(n + 1) }, rngKeys.offer(`odds-${n}` as never), tier).map((o) => g.content.cards[o.card]!));

describe("the odds the wiki gives", () => {
  it.each([["normal", 0], ["elite", 1], ["boss", 2]] as const)("of a card's rarity are the engine's, after a %s fight", (tier, row) => {
    const said = part("cards").shares[row]!.rows;
    expect(said.reduce((n, r) => n + r.bps, 0)).toBe(10000);
    for (const act of [1, 2] as const) {
      const all = pages(runIn(act), tier).flat();
      // In Act 1 one of the three starts a build and is never Rare: what would have been Rare there is Uncommon.
      const moved = act === 1 && tier !== "boss" ? (said.find((r) => r.what === "Rare")?.bps ?? 0) / 3 : 0;
      const now = { Common: 0, Uncommon: moved, Rare: -moved } as Record<string, number>;
      for (const { what, bps } of said) expect(Math.abs(all.filter((c) => c.rarity === what.toLowerCase()).length / all.length - (bps + now[what]!) / 10000), `${what}, act ${act}`).toBeLessThan(0.03);
      expect(new Set(all.map((c) => c.rarity as string))).toEqual(new Set(said.map((r) => r.what.toLowerCase())));
    }
  });

  it("of Bristlemouth rise six times once she owns one, as the page says", () => {
    const share = (owns: readonly string[]) => pages(runIn(2, owns), "normal").flat().filter((c) => c.id === idOf("bristlemouth")).length / (3 * PAGES);
    expect(part("cards").lines.join(" ")).toContain("six times as likely");
    // Six times the weight, a little less of the pages: its own weight is in the sum it is drawn from. Both runs own a card of
    // its colour, so the page leans to that in both.
    const [none, one] = [share(["krill"]), share(["krill", "bristlemouth"])];
    expect(one / none).toBeGreaterThan(4);
    expect(one / none).toBeLessThan(6.5);
  });

  it("of a keepsake are how many there are of each rarity", () => {
    for (const act of [1, 2] as const) {
      const pool = relicPool(game, runIn(act), ["common", "uncommon", "rare"]);
      for (const { what, bps } of part("keepsakes").shares[act - 1]!.rows) expect(bps).toBe(Math.round((10000 * pool.filter((r) => game.content.relics[r]!.rarity === what.toLowerCase()).length) / pool.length));
    }
    expect(part("keepsakes").lines.slice(0, 3)).toEqual(["A Treasure shows three keepsakes, and you take one.", "A Hard fight shows two keepsakes, and you take one.", "The boss of Act 1 and the boss of Act 2 each show two that nothing else gives, and you take one."]);
    expect(part("keepsakes").lines).toContain("Ambergris, Hollow Stone, Inkwell, Lantern Shard and Warm Stone are not offered before Act 2.");
  });

  it("of an Unknown are even over those the act deals, each with two ways or more", () => {
    const holds = part("unknowns").holds;
    for (const act of [1, 2] as const) {
      const here = holds.filter((h) => h.act === act);
      const first = new Map<string, number>();
      for (let n = 0; n < 400; n++) {
        const { run } = newRun(game, { seed: seed(n + 1), difficulty: "regular" });
        run.act = act;
        const [piece] = unknownOrder(run);
        first.set(piece!, (first.get(piece!) ?? 0) + 1);
      }
      expect(first.size).toBe(here.length);
      for (const n of first.values()) expect(Math.abs(n / 400 - here[0]!.bps / 10000)).toBeLessThan(0.08);
    }
    for (const h of holds) {
      expect(h.ways.length, h.name).toBeGreaterThan(1);
      for (const w of h.ways) expect([w.does, w.price, w.gives], h.name).not.toContain("");
    }
  });
});
