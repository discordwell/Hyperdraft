// The one more foe of the fights of Acts 2 and 3 on Hard (content/second.ts; 2026-12-23, as asked). A hard room's one foe was
// felled on turn one or two by the strongest decks before he had struck, and half the ordinary rooms cost them nothing.

import { describe, expect, it } from "vitest";
import type { Difficulty, Game, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";

const ROOMS = [
  ["The Foreman", "Crawler"],
  ["The Thing in the Lake", "Lake Eel"],
  ["The Shield-bearer", "Stone Hound"],
] as const;

/** The ordinary rooms, each with the foe at its front: one more of it comes. */
const ORDINARY = [
  ["Out of the Lake", "Lake Eel"], ["The Shell-Beast", "Coiled Shell-Beast"],
  ["The Still Lake", "Lake Eel"], ["Glow Moss", "Crawler"], ["The Horn-blower", "Stair Watch"], ["The Ravine", "Ravine Climber"], ["Lake-iron", "Lake Eel"], ["The Scaffold", "Stair Watch"],
  ["The Miners", "King's Miner"], ["Lamp-eaters", "Lamp-eater"], ["The Menders' Yard", "King's Miner"], ["The Horn Hall", "King's Miner"],
  ["A Dry Fountain", "King's Miner"], ["The King's Gate", "King's Miner"],
] as const;
const ALL = [...ROOMS, ...ORDINARY];
/** The middle fights: who comes, front first. */
const MIDDLE_ROOMS: readonly (readonly [string, readonly string[]])[] = [
  ["A Lamp on the Stair", ["Ravine Climber"]],
  ["The Flooded Stair", ["Crawler"]],
  ["Shell and Climber", ["Hod-carrier"]],
  ["Miner, Hound and Mender", ["Stone Hound", "Mender"]],
];

const caseOf = (name: string) => Object.values(game.content.cases).find((c) => c.name === name)!;
const deck = (["pick", "pick", "pick", "mattock", "mattock"] as const).map((k) => ({ card: kindId(k), upgraded: true, tier: 4 }));
const open = (name: string, difficulty: Difficulty, g: Game = game): GameState => encounterState(g, { caseId: caseOf(name).id, difficulty, soured: false, deck, relics: [], flags: [], hp: 70 }, 3);

/** Who stands there of the room's own waves: who a foe calls or her noise wakes is none of them. */
const ownOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies.filter((e) => /^[sw]\d/.test(e.origin)) : []);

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
  it("is in every fight of Acts 2 and 3 but the bosses', Shell and Eel, whose own second wave comes by a turn, Watch on the Shelf, Crawlers and The Low Gallery, and in none of Act 1", () => {
    const with_ = Object.values(game.content.cases).filter((c) => c.hardWaves !== undefined);
    expect(with_.map((c) => c.name).sort()).toEqual([...ALL, ...MIDDLE_ROOMS, ["The Lamp-thief"], ["A Mender at the Wall"], ["Stone Hounds"]].map(([name]) => name).sort());
    const none = Object.values(game.content.cases).filter((c) => c.act > 1 && c.hardWaves === undefined);
    expect(none.map((c) => c.name).sort()).toEqual(["Shell and Eel", "The King", "The King in His House", "The King in Gold", "The Mason", "Bad Air", "The Geode", "Watch on the Shelf", "Crawlers", "The Low Gallery"].sort());
  });

  it.each(ROOMS)("%s on Hard: a Work that fells the first ends no fight, and nothing of it strikes %s", (name, who) => {
    const own = ownOf(felled(open(name, "hard"))), named = own.map((e) => game.content.enemies[e.enemy]!.name), him = own.at(-1)!;
    // The Shield-bearer's Mender has him up at once, so the rest of the Work is on him.
    expect(named).toEqual(name === "The Shield-bearer" ? ["Shield-bearer", "Mender", who] : [who]);
    expect([him.hp === him.maxHp, him.justIn]).toEqual([true, false]);
  });
});
