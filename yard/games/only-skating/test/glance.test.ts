// What a card takes, as the signs on it say it where a phone's hand is too small for its words (mechanics/line/glance.ts).

import { expect, it } from "vitest";
import { legalActions } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { PRINTED } from "../mechanics/line/data.ts";
import { glanceOf } from "../mechanics/line/glance.ts";
import { act, edit, endTurn, fightOf, lineIn, plantHand, read } from "./helpers/fight.ts";
import { tricksFor } from "./helpers/spots.ts";

// Regression (2026-12-22, a stranger): on a phone's face nothing said what a card costs her besides its energy.
it("a card's signs show the health, the coin and the Bailiffs that playing it and riding on with it takes", () => {
  const seen = new Set<string>();
  for (const c of Object.values(game.content.cards).filter((x) => x.type !== "junk"))
    for (const tier of [0, 1]) {
      const id = c.id as string, had = fightOf(game, fight("a1-new-boots"), ["kickflip", "ollie", "ollie", "ollie", "ollie", id], { fixed: tier === 1 ? [5] : [], gold: 57 });
      const s = edit(game, tricksFor(plantHand(game, had, [id, "ollie", "ollie"]), [[6, "flip"]]), (es) => {
        es.enc.player.block = 500;
        lineIn(game, es.state).grip = 5;
        for (const e of es.enc.enemies) Object.assign(e, { hp: 9999, maxHp: 9999, justIn: false });
      });
      const { bar } = lineIn(game, s), uid = read(game, s).enc.piles.hand[0]!.uid as number, takes = Object.fromEntries(glanceOf(game, c, tier, { ...PRINTED, energy: 9, coin: 57, bar, flipsThisTurn: 0 }, uid).takes.map((t) => [t.of, t.n]));
      const key = legalActions(game, s).map((l) => l.key as string).find((k) => k === `play:${uid}` || k.startsWith(`play:${uid}:`));
      if (key === undefined) continue;
      const played = edit(game, act(game, s, key).state, (es) => void (es.enc.pending = null)), walked = read(game, played).enc.enemies.length - read(game, s).enc.enemies.length;
      // One that spends her Block leaves her to their hits.
      const after = read(game, played).enc.player.block > 100 ? endTurn(game, played).state : played;
      expect([s.run.hp - after.run.hp, Math.max(0, s.run.gold - after.run.gold), walked], `${id} at ${tier}`).toEqual([takes["health"] ?? 0, takes["coin"] ?? 0, takes["debt"] ?? 0]);
      for (const of of Object.keys(takes)) seen.add(of);
    }
  for (const of of ["health", "coin", "debt"]) expect([...seen]).toContain(of);
});
