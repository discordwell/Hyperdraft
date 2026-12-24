// Heat's number on the engine: away until something in the run makes Heat or uses it, and there for the rest of the run
// from then on (mechanics/train/heat-here.ts), read off the page the client draws. From yard/:
//   node_modules/.bin/vitest run games/last-train/test/heat-here.test.ts

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { deckCards, newRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FightKey, FittingKey } from "../content/keys.ts";
import { CARD_KEYS, FITTING_KEYS, card, fight, fitting } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { relicRules } from "../mechanics/train/bolted.ts";
import { touchesHeat } from "../mechanics/train/heat-here.ts";
import { cardWords, relicWords } from "../mechanics/train/words.ts";
import type { TrainRun } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import { fightStart } from "../players/record.ts";
import { firstFight, runTrain, take, winFight } from "./helpers/chart-walk.ts";
import { signsOf } from "./helpers/signs.ts";
import { edit } from "./helpers/train-fixture.ts";

const PLAIN: readonly CardKey[] = ["headbutt", "headbutt", "brace", "brace", "headbutt", "brace"];
const at = (key: FightKey, deck: readonly CardKey[] = PLAIN, relics: readonly FittingKey[] = [], run?: Partial<TrainRun>): GameState => {
  const s = fightStart(game, { caseId: fight(key), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: relics.map(fitting), hp: 60, maxHp: 80, flatcars: 5, seed: 3 });
  return run === undefined ? s : { ...s, run: { ...s.run, mech: { ...s.run.mech, [TRAIN]: { ...runTrain(s), ...run } as never } } };
};
/** The number by the flame on the engine, null where none stands. */
const flame = async (s: GameState): Promise<number | null> => (await signsOf(s)).flame;

describe("Heat's number", () => {
  // Regression (a stranger's 32 minutes, 2026-12-24): it stood at 0 for a whole run in which nothing made any.
  it("stands nowhere in a run's first fight, with nothing there that makes Heat or uses it", async () => {
    const s = firstFight(newRun(game, { seed: seed(1), difficulty: "regular" }));
    expect(deckCards(s.run).some((c) => KINDS[String(c.card) as CardKey] !== undefined && /\bHeat\b/.test(cardWords(game, game.content.cards[c.card]!, 0) ?? ""))).toBe(false);
    expect(await flame(s)).toBe(null);
  });

  it("is there with the first card, fitting or foe that makes Heat or uses it", async () => {
    expect(await flame(at("a1_gate"))).toBe(null);
    expect(await flame(at("a1_gate", [...PLAIN, "coal_shovel"]))).toBe(0);
    expect(await flame(at("a1_gate", [...PLAIN, "steam_hammer"]))).toBe(0);
    const hot = FITTING_KEYS.find((k) => /\bHeat\b/.test(relicWords(game, game.content.relics[fitting(k)]!) ?? ""))!;
    expect(await flame(at("a1_gate", PLAIN, [hot]))).not.toBe(null);
    // The Ice Car halves what Heat there is.
    expect(await flame(at("a2_cold"))).toBe(0);
  });

  it("stays when that card is gone: for the fight, and for the run", async () => {
    const s = at("a1_gate", [...PLAIN, "coal_shovel"]);
    const lost = (x: GameState): GameState => {
      const c = deckCards(x.run).find((d) => d.card === card("coal_shovel"))!;
      return edit(x, (es) => {
        for (const pile of ["hand", "unseen", "window", "discard"] as const) {
          const p = es.enc.piles[pile] as unknown[];
          p.splice(0, p.length, ...p.filter((u) => (typeof u === "object" ? (u as { readonly uid: number }).uid : u) !== c.uid));
        }
        delete (es.run.deck as Record<number, unknown>)[c.uid];
      }, game);
    };
    expect(await flame(lost(s))).toBe(0);
    expect(await flame(take(lost(s), "endTurn:").state)).toBe(0);
    const won = winFight(lost(s)).state;
    expect(runTrain(won).heat).toBe(true);
    // The next fight, with nothing of the kind on the train.
    expect(await flame(at("a1_gate", PLAIN, [], { heat: true }))).toBe(0);
    expect(runTrain(winFight(at("a1_gate")).state).heat).toBeUndefined();
  });

  it("is about every card and fitting whose words say Heat, and no other", () => {
    const said = (words: string | null): boolean => /\bHeat\b/.test(words ?? "");
    for (const k of CARD_KEYS)
      for (const tier of [0, 1] as const)
        expect([k, tier, touchesHeat([...KINDS[k].played[tier], ...KINDS[k].coupled[tier]])]).toEqual([k, tier, said(cardWords(game, game.content.cards[card(k)]!, tier))]);
    for (const k of FITTING_KEYS) {
      const relic = game.content.relics[fitting(k)]!;
      expect([k, touchesHeat(relicRules(relic))]).toEqual([k, said(relicWords(game, relic))]);
    }
  });
});
