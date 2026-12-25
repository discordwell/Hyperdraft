// The second waves that come by a set turn whether the first has fallen or not (as asked, 2026-12-22): Stone Hounds,
// Miner, Hound and Mender and Shell and Eel. A strong row felled the first wave and then met the second alone, so the three rooms
// cost 3 to 9 health on Hard. Nobody strikes before the player has had a whole turn with the blow in sight. The fights here
// are Hard's, where the Hound and the Mender are there by turn two and the eel from turn one, coiled (as asked, 2026-12-24).

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState, makeBot, parseFlags, publicModel } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { alone } from "./helpers/alone.ts";
import { edit } from "./helpers/course-fixture.ts";
import { bareTurn, opening } from "./helpers/first-turn.ts";

const ROOMS = [
  [304, "Stone Hounds", 2, ["Stone Hound"]],
  [301, "Miner, Hound and Mender", 2, ["Stone Hound", "Mender"]],
] as const;

const fightOf = (s: GameState) => {
  const o = observe(game, s).screen;
  if (o.view !== "encounter") throw new Error("the fight is over");
  return o;
};

describe("a second wave that comes by a set turn", () => {
  it.each(ROOMS)("%i, %s: is named from turn one, told the turn before %i, and stands that whole turn with its move in sight", (n, _name, by, comes) => {
    let s = alone(opening(fightId(n), { deck: [], relics: [], flags: [] }, 1));
    const first = fightOf(s).enemies.length;
    for (let turn = 1; turn < by; turn++) {
      const o = fightOf(s);
      expect([turn, o.enemies.length, o.ifCleared?.comes.map((c) => c.name)]).toEqual([turn, first, comes]);
      expect((o.scene.tell?.arrivals ?? []).map((c) => c.name)).toEqual(turn === by - 1 ? comes : []);
      s = bareTurn(s);
    }
    const here = fightOf(s).enemies.slice(first);
    // The Old Country's dark hides the move of one behind the front, whenever he came.
    expect(here.map((e) => [e.name, e.justIn, e.intent !== null || e.intentHidden === true])).toEqual(comes.map((name) => [name, false, true]));
  });

  it("in Shell and Eel on Hard, the eel is there from turn one, coils in it and bites on turn two; on Regular it comes on turn three", () => {
    const by = (difficulty: "hard" | "regular") => {
      let s = encounterState(game, { caseId: fightId(12), difficulty, soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1);
      return [1, 2, 3].map(() => {
        const eel = fightOf(s).enemies.find((e) => e.name === "Lake Eel")?.intent?.name;
        s = bareTurn(edit(s, (es) => void Object.assign(es.run, { hp: 9999, maxHp: 9999 }), game));
        return eel;
      });
    };
    expect([by("hard"), by("regular")]).toEqual([["Coil", "Bite", "Shock"], [undefined, undefined, "Shock"]]);
  });

  it.each([304, 301, 12] as const)("%i: a fight saved while its second wave waited for the cleared room goes on to its end", (n) => {
    const now = game.content.cases[fightId(n)]!;
    const [hound] = now.enemies;
    // Stone Hounds were one wave of three.
    const was = n === 304 ? { ...now, enemies: [...now.enemies, hound] as const, waves: [] } : { ...now, waves: now.waves.map(({ hardFromTheStart: _, ...w }) => ({ ...w, turn: null })) };
    const old: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [now.id]: was } } };
    const deck = (["pick", "pick", "mattock", "mattock", "wall", "wall", "brace", "brace"] as const).map((k) => ({ card: kindId(k), upgraded: true, tier: 4 }));
    let s = encounterState(old, { caseId: now.id, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 90 }, 7);
    const bot = makeBot(game, parseFlags(["--game", "delve", "--bot", "t2"]).spec);
    for (let i = 0; i < 2000 && s.screen.screen === "encounter"; i++) {
      const r = step(game, s, legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action);
      if (!r.ok) throw new Error(r.rejected.reason);
      s = r.state;
    }
    expect(s.screen.screen).not.toBe("encounter");
  });
});
