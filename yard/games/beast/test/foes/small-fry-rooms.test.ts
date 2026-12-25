// The rooms of the small fry (2026-12-24): what the page shows before END TURN is what happens, turn after turn, whatever he
// played; and every room a run can open with can be won without a scratch. From yard/:
//   node_modules/.bin/vitest run games/beast/test/foes/small-fry-rooms.test.ts

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { encounterState, makeBot, publicModel } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { act } from "../helpers/cage-fixture.ts";

const opens = (room: string, hard: boolean, seed: number, deck: readonly { readonly card: string; readonly upgraded: boolean }[]) =>
  encounterState(game, { caseId: pieceCaseId({ key: room }), difficulty: hard ? "hard" : "regular", soured: false, deck: deck as never, relics: [], flags: [], hp: 70 }, seed);

describe("the first fight of a run", () => {
  const first = game.content.acts[0]!.coldOpens;

  it.each(first)("can be won without a scratch on Hard with the deck he starts with: %s", (id) => {
    const bot = makeBot(game, { bot: "t2" }), deck = game.content.starterDeck.map((card) => ({ card: card as string, upgraded: false }));
    const clean = [1, 2, 3, 4, 5, 6].some((seed) => {
      let s = opens(id.slice("beast_".length), true, seed, deck);
      bot.reset();
      const hp = s.run.hp;
      for (let i = 0; i < 400 && s.screen.screen === "encounter"; i++) s = act(s, bot.decide(observe(game, s), publicModel(game, s)).key as string, game).state;
      return s.screen.screen !== "over" && s.screen.screen !== "encounter" && s.run.hp >= hp;
    });
    expect(clean).toBe(true);
  });
});
