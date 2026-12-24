// A player that may stay in a won fight (src/stay.ts, `--stay TURNS`) stays where a turn more leaves the run more, and
// nowhere else. The scaffold keeps health past a fight, so what grows by staying here is health.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { caseId, cloneState, legalAction, newRun, observe, seed, step } from "@yard/core";
import { encounterState, makeBot, publicModel } from "../src/index.ts";
import type { Bot } from "../src/index.ts";
import { StayBot, turnsOf } from "../src/stay.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const plain = (game: Game): Bot => makeBot(game, { bot: "t2" });
const may = (game: Game, most = 3): StayBot => new StayBot(game, plain(game), most);

/** The scaffold where a guard heals so much as well, and the foe hits for this much every turn. */
function where({ heals, hits }: { readonly heals: number; readonly hits: number }): Game {
  const { cards, enemies } = scaffold.content;
  const guard = cards["scaffold_guard" as never]! as unknown as { base: { effect: unknown[] } };
  const dummy = enemies["scaffold_dummy" as never]! as unknown as { pattern: { actions: { id: string }[] } };
  const swing = { ...dummy.pattern.actions[0]!, effect: [{ op: "attack", amount: hits, times: 1 }] };
  return {
    ...scaffold,
    content: {
      ...scaffold.content,
      cards: { ...cards, scaffold_guard: { ...guard, base: { ...guard.base, effect: [...guard.base.effect, ...(heals === 0 ? [] : [{ op: "heal", amount: heals }])] } } },
      enemies: { ...enemies, scaffold_dummy: { ...dummy, pattern: { ...dummy.pattern, actions: [swing], then: { kind: "cycle", order: [swing.id] } } } },
    },
  } as unknown as Game;
}

/** A turn on which one strike wins, the player hurt. */
function nearlyWon(game: Game): GameState {
  const deck = ["strike", "guard", "guard", "strike", "guard", "guard", "strike"].map((k) => ({ card: `scaffold_${k}` as never, upgraded: false }));
  const s = cloneState(encounterState(game, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 60 }, 7));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  s.run.hp = 20;
  s.screen.enc.enemies[0]!.hp = 6;
  const uids = Object.values(s.run.deck).map((c) => c.uid);
  s.screen.enc.piles = { ...s.screen.enc.piles, hand: uids.slice(0, 5).map((uid) => ({ uid, paired: false })), window: [], unseen: uids.slice(5), discard: [], exhausted: [] };
  return s;
}

/** The fight played to its end and the first choice after it: the turn it was won on, and the health left. */
function plays(game: Game, bot: Bot): { readonly turn: number; readonly hp: number } {
  let s = nearlyWon(game);
  for (;;) {
    const turn = s.screen.screen === "encounter" ? s.screen.enc.turn : 0;
    const r = step(game, s, legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
    if (s.screen.screen === "encounter") continue;
    if (s.screen.screen !== "over") bot.decide(observe(game, s), publicModel(game, s));
    return { turn, hp: s.run.hp };
  }
}

describe("a player that may stay in a won fight", () => {
  it("stays where each turn brings health, for as many turns as it may, and says what for", () => {
    const game = where({ heals: 4, hits: 4 });
    const [own, bot] = [plays(game, plain(game)), may(game)];
    const its = plays(game, bot);
    expect(own.turn).toBe(1);
    expect(its.turn).toBe(4);
    expect(its.hp).toBeGreaterThan(own.hp);
    expect(bot.stays).toEqual([{ act: 1, case: "scaffold_first", turn: 1, turns: 3, gain: { health: its.hp - own.hp } }]);
  });

  it("wins at once where a turn more brings nothing", () => {
    const game = where({ heals: 0, hits: 4 });
    const bot = may(game);
    expect(plays(game, bot)).toEqual(plays(game, plain(game)));
    expect(bot.stays).toEqual([]);
  });

  it("wins at once where the foe's turn costs more than the turn brings", () => {
    const game = where({ heals: 4, hits: 30 });
    const bot = may(game);
    expect(plays(game, bot)).toEqual(plays(game, plain(game)));
    expect(bot.stays).toEqual([]);
  });

  it("plays a run where nothing is kept as the player under it does, move for move", () => {
    const run = (bot: Bot): string[] => {
      const keys: string[] = [];
      bot.reset();
      let s = newRun(scaffold, { seed: seed(2), difficulty: "regular" });
      while (s.screen.screen !== "over") {
        const { key } = bot.decide(observe(scaffold, s), publicModel(scaffold, s));
        const r = step(scaffold, s, legalAction(scaffold, s, key)!.action, { events: false });
        if (!r.ok) throw new Error("refused");
        keys.push(key);
        s = r.state;
      }
      return keys;
    };
    expect(run(may(scaffold))).toEqual(run(plain(scaffold)));
  });

  it("is given a number of turns", () => {
    expect(["10", "0", "", "ten", "1.5", "51"].map(turnsOf)).toEqual([10, null, null, null, null, null]);
  });
});
