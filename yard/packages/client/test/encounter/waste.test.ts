// What the clip says of a spend before the turn is ended, against the turn ended for real, over every legal spend at
// every state of a game: a card it lets hang is one the turn does just as well without, every other card does
// something, and the wild it promises for a bad hand is the one the case gets, said with the number of cards it takes.
//
// Regression (a player on Hard, 2026-12-23): "Nothing you spent fits a step, so you get a wild anyway" was read off a
// spend of two, a spend of one card gave nothing, and nothing had said so.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState } from "@yard/core";
import { observe, parseSpendPayload, spendAction, step } from "@yard/core";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, render } from "./helpers.ts";
import { salSpendGame } from "./sal-game.ts";

/** All that the end of the turn made of the fight and of her, but for which pile each card lies in. */
function made(game: Game, state: GameState, spend: readonly CardUid[], optionalFirst: boolean): string {
  const r = step(game, state, spendAction(spend, optionalFirst));
  if (!r.ok) throw new Error("refused");
  const { run, screen } = r.state;
  const enc = screen.screen === "encounter" ? screen.enc : null;
  return JSON.stringify([screen.screen, run.hp, run.gold, enc?.progress, enc?.enemies, enc?.player, enc?.waves, enc?.outcome]);
}

const sentence = (markup: string): string | null => /<span[^>]*aria-label="([^"]*)"[^>]*data-floor=|<span[^>]*data-floor="\d+"[^>]*aria-label="([^"]*)"/.exec(markup)?.slice(1).find((x) => x !== undefined) ?? null;

describe("what the clip says of a spend", () => {
  it("is what the end of the turn makes of it, over every spend of a game", async () => {
    await assets();
    const { game, states } = salSpendGame();
    const bad: string[] = [];
    const seen = { waste: 0, use: 0, wild: 0, alone: 0 };
    for (const [i, state] of states.entries()) {
      const o = observe(game, state);
      if (o.screen.view !== "encounter" || o.screen.pending !== null) continue;
      const t = testStore();
      t.store.load(new Session(game, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
      t.clock.advance(400);
      for (const l of o.legal) {
        if (l.action.t !== "endTurn") continue;
        const { spend, optionalFirst } = parseSpendPayload(l.action.payload)!;
        if (spend.length === 0) continue;
        t.store.setStaging(spend, optionalFirst);
        const markup = render(t.store, frameAt(1440, 900));
        const waste = [...markup.matchAll(/<button[^>]*data-waste="true"[^>]*>/g)].map((m) => Number(/data-card-uid="(\d+)"/.exec(m[0])![1]) as CardUid);
        const good = spend.filter((uid) => !waste.includes(uid));
        const at = `turn ${i + 1}, ${l.key}`;
        if (made(game, state, spend, optionalFirst) !== made(game, state, good, optionalFirst)) bad.push(`${at}: ${waste.join(", ")} hang loose, and the turn is another without them`);
        for (const uid of good) if (made(game, state, good, optionalFirst) === made(game, state, good.filter((x) => x !== uid), optionalFirst)) bad.push(`${at}: ${uid} comes to nothing and does not say so`);
        const wild = sentence(markup);
        if (wild !== null) {
          seen.wild++;
          if (spend.length < 2 && o.screen.spendLimit > 1) bad.push(`${at}: a wild is promised for one card`);
          if (!wild.includes(["", "It fits", "Two cards"][spend.length] ?? `${spend.length} cards`)) bad.push(`${at}: "${wild}" for ${spend.length} cards`);
        }
        seen.waste += waste.length;
        seen.use += good.length;
        if (spend.length === 1 && waste.length === 1) seen.alone++;
      }
    }
    expect(bad.slice(0, 8)).toEqual([]);
    for (const [what, n] of Object.entries(seen)) expect(n, what).toBeGreaterThan(0);
  }, 120_000);
});
