// The second foe of a hard room of Acts 2 and 3 on Hard (content/second.ts; 2026-12-23, as asked). Alone, its one foe was
// felled on turn one or two by the strongest decks before he had struck.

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

/** The middle fights: who comes on turn two on Hard, front first (2026-12-23, as asked: the strongest player lost nothing in half its fights). */
const MIDDLE_ROOMS: readonly (readonly [string, readonly string[]])[] = [
  ["A Lamp on the Stair", ["King's Miner"]],
  ["The Flooded Stair", ["Lake Eel", "Crawler"]],
  ["Shell and Climber", ["Ravine Climber", "Crawler"]],
];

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

describe("the second foe of a hard room", () => {
  it("is in every hard room of Acts 2 and 3, and in no other fight but the middles", () => {
    const with_ = Object.values(game.content.cases).filter((c) => c.hardWaves !== undefined);
    expect(with_.map((c) => c.name).sort()).toEqual([...ROOMS.map(([name]) => name), ...MIDDLE_ROOMS.map(([name]) => name)].sort());
    expect(with_.filter((c) => c.tier === "elite").map((c) => c.id).sort()).toEqual(Object.values(game.content.cases).filter((c) => c.tier === "elite" && c.act > 1).map((c) => c.id).sort());
  });

  it.each(ROOMS)("%s on Hard: %s is named on turn one, and stands all of turn two with his move in sight", (name, who) => {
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

describe("who joins a middle fight on Hard", () => {
  it.each(MIDDLE_ROOMS)("%s on Hard: %j are named on turn one, and stand all of turn two with their moves in sight", (name, who) => {
    const s = open(name, "hard"), first = fightOf(s)!.enemies.length;
    expect(coming(s)).toEqual(who);
    expect(fightOf(bareTurn(s))!.enemies.slice(first).map((e) => [e.name, e.justIn, e.intent !== null || e.intentHidden === true])).toEqual(who.map((w) => [w, false, true]));
  });

  it.each(MIDDLE_ROOMS)("%s on Regular: nobody joins them", (name) => {
    const s = open(name, "regular");
    expect([coming(s), fightOf(bareTurn(s))!.enemies.length]).toEqual([[], fightOf(s)!.enemies.length]);
  });
});
