// Whoever comes in during a fight, on Hard: what he takes past her walls the first time he acts (2026-12-23, as asked: "new
// foes should not attack right away", and whoever comes in "stands one whole turn with his move seen before a blow past her
// walls of 25 and more can come"). Regression: in A Lamp on the Stair the Ravine Climber came in behind the Stair Watch,
// where few cards reach him, and grabbed for 29 past every wall at the end of the turn he was first seen in; with the two
// who stood there that turn was 72 with nothing laid. He climbs out first now, and his arm reaches her a turn later.

import { describe, expect, it } from "vitest";
import type { CaseDef, GameState } from "../../../packages/core/src/index.ts";
import { onDifficulty, opsIn } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { edit } from "./helpers/course-fixture.ts";
import { bareTurn, opening } from "./helpers/first-turn.ts";

const TURNS = 9;
const FULL = 9999;

const standing = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies : []);

/**
 * On Hard "one who joins later never strikes in the turn he comes" (2026-12-24, as asked): he comes a turn sooner and does nothing
 * that turn, and his blows keep their turns (content/second.ts `sooner`). These strike as they come and were left: each comes on turn
 * two, and a turn sooner is turn one. The second Hound of Miner, Hound and Mender would have to come with the first and
 * the Mender, and one wave comes in on a turn (core rule 177).
 */
const AT_ONCE: readonly string[] = [
  "Wolves at the Door: Starving Wolf 2", "Under the Floor: Digger 2",
  "A Lamp on the Stair: Ravine Climber 2", "The Flooded Stair: Crawler 2", "The Shell-Beast: Coiled Shell-Beast 2", "The Still Lake: Lake Eel 2", "Glow Moss: Crawler 2",
  "The Horn-blower: Stair Watch 2", "The Ravine: Ravine Climber 2", "Lake-iron: Lake Eel 2", "The Scaffold: Stair Watch 2", "The Foreman: Crawler 2",
  "The Miners: King's Miner 2", "Lamp-eaters: Lamp-eater 2", "Miner, Hound and Mender: Stone Hound 2", "Miner, Hound and Mender: Stone Hound 3", "The Menders' Yard: King's Miner 2",
  "The Horn Hall: King's Miner 2", "A Dry Fountain: King's Miner 2", "Stone Hounds: Stone Hound 2", "The King's Gate: King's Miner 2", "The Lamp-thief: Stone Hound 2", "The Shield-bearer: Stone Hound 2",
];

describe("whoever joins on a set turn on Hard", () => {
  const rooms = Object.values(game.content.cases).filter((c) => onDifficulty(c, "hard").waves.some((w) => typeof w.turn === "number"));

  /** Each who strikes in the first turn he stands in the room, with that turn: nothing is laid, so no room is cleared. */
  function atOnce(kase: CaseDef): string[] {
    let s = opening(kase.id, { deck: [], relics: [], flags: [] }, 1);
    const met = new Set<string>(), out: string[] = [];
    for (let turn = 1; turn <= TURNS && s.screen.screen === "encounter"; turn++) {
      for (const e of standing(s).filter((x) => /^w\d+s/.test(x.origin) && !met.has(x.origin))) {
        met.add(e.origin);
        const { name, pattern } = game.content.enemies[e.enemy]!;
        if (!e.justIn && opsIn(pattern.actions.find((a) => a.id === e.intent?.action)!.effect).some((op) => op.op === "attack")) out.push(`${kase.name}: ${name} ${turn}`);
      }
      s = bareTurn(edit(s, (es) => void Object.assign(es.run, { hp: FULL, maxHp: FULL }), game));
    }
    expect(met.size, kase.name).toBe(onDifficulty(kase, "hard").waves.flatMap((w) => (typeof w.turn === "number" ? w.enemies : [])).length);
    return out;
  }

  it("does not strike in the turn he comes, in any room of the three acts but those left", () => {
    expect(rooms.flatMap(atOnce)).toEqual(AT_ONCE);
  });
});
