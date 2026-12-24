// The rooms of the small fry (2026-12-24): what the page shows before END TURN is what happens, turn after turn, whatever he
// played; and every room a run can open with can be won without a scratch. From yard/:
//   node_modules/.bin/vitest run games/beast/test/foes/small-fry-rooms.test.ts

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { encounterState, makeBot, publicModel } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { act, read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown } from "../helpers/foe-fight.ts";

const ROOMS = ["gorillas", "balloons", "huts", "change", "league", "good_time", "small_arms", "hold_these", "a2_lunch", "a2_casual", "a3_parts", "a3_assembly"] as const;
/** Scares that are aimed, noise, Block, bars, a prize, a camera: every way a card of his touches a room. */
const DECK: readonly KindKey[] = ["surprise", "surprise", "surprise", "hello", "hello", "duck", "duck", "put_up_bars", "put_up_bars", "free_samples", "selfie", "stampede"];

const opens = (room: string, hard: boolean, seed: number, deck: readonly { readonly card: string; readonly upgraded: boolean }[]) =>
  encounterState(game, { caseId: pieceCaseId({ key: room }), difficulty: hard ? "hard" : "regular", soured: false, deck: deck as never, relics: [], flags: [], hp: 70 }, seed);

describe("the small fry's rooms", () => {
  it.each(ROOMS)("what is shown before END TURN is what happens, turn after turn: %s", (room) => {
    let turns = 0;
    for (const hard of [false, true]) for (let seed = 1; seed <= 6; seed++) {
      // With health for every turn of it: what would end him is shown whole, and ends him before all of it has landed.
      let s = structuredClone(opens(room, hard, seed, DECK.map((k) => ({ card: kindId(k), upgraded: false })))), r = seed * 7919;
      s.run.hp = s.run.maxHp = 900;
      const roll = (n: number): number => ((r = (r * 48271) % 2147483647), r % n);
      for (let t = 0; t < 7 && s.screen.screen === "encounter"; t++) {
        // As many cards as he has the energy for, whichever and at whomever they go; a choice one asks for is made too.
        for (let k = 0; k < 8 && s.screen.screen === "encounter"; k++) {
          const plays = observe(game, s).legal.filter((l) => !(l.key as string).startsWith("endTurn"));
          if (plays.length === 0 || (s.screen.enc.pending === null && roll(5) === 0)) break;
          s = act(s, plays[roll(plays.length)]!.key as string, game).state;
        }
        if (s.screen.screen !== "encounter" || s.screen.enc.pending !== null) break;
        const ends = observe(game, s).legal.map((l) => l.key as string).filter((k) => k === "endTurn:press" || k === "endTurn:hold");
        if (ends.length === 0) break;
        const things = read(s, game).enc.enemies.map((e) => e.uid as number);
        const f: FoeFight = { game, s, things, hand: [] };
        s = asShown(f, ends[roll(ends.length)] === "endTurn:hold" ? "hold" : "press").after.s;
        turns++;
      }
    }
    expect(turns).toBeGreaterThan(12);
  });
});

describe("the first fight of a run", () => {
  const first = game.content.acts[0]!.coldOpens;

  it("is one of several", () => expect(first.length).toBeGreaterThan(3));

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
