// The one more foe of the fights of Acts 2 and 3 on Hard (content/second.ts; 2026-12-23, as asked). A hard room's one foe was
// felled on turn one or two by the strongest decks before he had struck, and half the ordinary rooms cost them nothing.

import { describe, expect, it } from "vitest";
import type { Difficulty, Game, GameState } from "../../../packages/core/src/index.ts";
import { enemyMaxHp, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { bareTurn } from "./helpers/first-turn.ts";

const ROOMS = [
  ["The Foreman", "Crawler"],
  ["The Thing in the Lake", "Lake Eel"],
  ["The Lamp-thief", "Stone Hound"],
  ["The Shield-bearer", "Stone Hound"],
] as const;

/** The ordinary rooms, each with the foe at its front: one more of it comes. */
const ORDINARY = [
  ["Out of the Lake", "Lake Eel"], ["Crawlers", "Crawler"], ["Watch on the Shelf", "Stair Watch"], ["The Shell-Beast", "Coiled Shell-Beast"],
  ["The Still Lake", "Lake Eel"], ["Glow Moss", "Crawler"], ["The Horn-blower", "Stair Watch"], ["The Ravine", "Ravine Climber"], ["Lake-iron", "Lake Eel"], ["The Scaffold", "Stair Watch"],
  ["The Miners", "King's Miner"], ["A Mender at the Wall", "King's Miner"], ["Lamp-eaters", "Lamp-eater"], ["The Menders' Yard", "King's Miner"], ["The Horn Hall", "King's Miner"],
  ["A Dry Fountain", "King's Miner"], ["The King's Gate", "King's Miner"],
] as const;
const ALL = [...ROOMS, ...ORDINARY];

const caseOf = (name: string) => Object.values(game.content.cases).find((c) => c.name === name)!;
const deck = (["pick", "pick", "pick", "mattock", "mattock"] as const).map((k) => ({ card: kindId(k), upgraded: true, tier: 4 }));
const open = (name: string, difficulty: Difficulty, g: Game = game): GameState => encounterState(g, { caseId: caseOf(name).id, difficulty, soured: false, deck, relics: [], flags: [], hp: 70 }, 3);

const fightOf = (s: GameState) => {
  const o = observe(game, s).screen;
  return o.view === "encounter" ? o : null;
};
const coming = (s: GameState) => (fightOf(s)!.scene.tell?.arrivals ?? []).map((a) => a.name);

/** The state after a Work of her whole hand, each foe standing at 1 health as it fires. */
function felled(s: GameState): GameState {
  const weak = structuredClone(s);
  if (weak.screen.screen !== "encounter") throw new Error("the fight is over");
  for (const e of weak.screen.enc.enemies) Object.assign(e, { hp: 1, block: 0 });
  let row = "", end = legalAction(game, weak, "endTurn:")!;
  for (const { uid } of weak.screen.enc.piles.hand) {
    for (let at = 0; at < 8; at++) {
      const next = `${row === "" ? "" : `${row},`}${uid}@${at}`, l = legalAction(game, weak, `endTurn:${next}`);
      if (l === null) continue;
      [row, end] = [next, l];
      break;
    }
  }
  const r = step(game, weak, end.action);
  if (!r.ok) throw new Error(`${row} was refused`);
  return r.state;
}

describe("the one more foe on Hard", () => {
  it("is in every fight of Acts 2 and 3 but the middle ones, the bosses' and the two whose own second wave comes by a turn, and in none of Act 1", () => {
    const with_ = Object.values(game.content.cases).filter((c) => c.hardWaves !== undefined);
    expect(with_.map((c) => c.name).sort()).toEqual(ALL.map(([name]) => name).sort());
    const none = Object.values(game.content.cases).filter((c) => c.act > 1 && c.hardWaves === undefined);
    expect(none.map((c) => c.name).sort()).toEqual(["A Lamp on the Stair", "Miner, Hound and Mender", "Shell and Eel", "Stone Hounds", "The King", "The Mason"].sort());
  });

  it.each(ALL)("%s on Hard: one more %s is named on turn one, and stands all of turn two with his move in sight", (name, who) => {
    const s = open(name, "hard");
    const first = fightOf(s)!.enemies.length;
    expect([coming(s), first]).toEqual([[who], caseOf(name).enemies.length]);
    const now = fightOf(bareTurn(s))!;
    const him = now.enemies.at(-1)!;
    expect([now.enemies.length, him.name, him.justIn, him.intent !== null || him.intentHidden === true]).toEqual([first + 1, who, false, true]);
    expect(him.hp).toBe(enemyMaxHp(game, s.run, game.content.enemies[him.enemy]!));
  });

  it.each(ROOMS)("%s on Hard: a Work that fells the first ends no fight, and nothing of it strikes %s", (name, who) => {
    const { screen } = felled(open(name, "hard"));
    // What her noise woke in the same Work stands there too: it came from no wave of the room's.
    const own = screen.screen === "encounter" ? screen.enc.enemies.filter((e) => /^[sw]\d/.test(e.origin)) : [];
    expect(own.map((e) => [game.content.enemies[e.enemy]!.name, e.hp === e.maxHp, e.justIn])).toEqual([[who, true, false]]);
  });

  it("an ordinary room cleared on turn one still brings in its own second wave, and then the one more", () => {
    const s = open("Out of the Lake", "hard");
    expect([coming(s), fightOf(s)!.ifCleared?.comes.map((c) => c.name)]).toEqual([["Lake Eel"], ["Lake Eel"]]);
    const { screen } = felled(s);
    const own = screen.screen === "encounter" ? screen.enc.enemies.filter((e) => /^[w]\d/.test(e.origin)) : [];
    expect(own.map((e) => e.enemy)).toHaveLength(2);
  });

  it.each(ORDINARY)("%s on Regular is as it was: nobody is told on turn one but who came there before", (name) => {
    const { hardWaves: _, ...was } = caseOf(name), before: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [was.id]: was } } };
    expect(coming(open(name, "regular"))).toEqual(coming(open(name, "regular", before)));
  });

  it.each(ROOMS)("%s on Regular is as it was: nobody comes, and the Work that fells it wins the fight", (name) => {
    const s = open(name, "regular");
    expect([coming(s), fightOf(s)!.ifCleared?.comes ?? []]).toEqual([[], []]);
    expect(felled(s).run.lastEncounter?.result).toBe("victory");
  });

  it("a fight saved before there was one ends as its first foe falls", () => {
    const { hardWaves: _, ...foreman } = caseOf("The Foreman");
    const old: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [foreman.id]: foreman } } };
    expect(felled(open("The Foreman", "hard", old)).run.lastEncounter?.result).toBe("victory");
  });
});
