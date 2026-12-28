// A fight nobody can end is a run thrown away. From the turn they have had enough they close in even when she lands, and no Block stops it
// (mechanics/line/ride.ts `hadEnough`), so every fight comes to an end, whoever plays it and whatever stands there.

import { expect, it } from "vitest";
import type { EncSim, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, fight } from "../content/keys.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { barOf } from "../mechanics/types.ts";
import { edit, fightOf, lineIn, read } from "./helpers/fight.ts";

const PLATED = ["unbending_plate", "toe_caps"], { enough } = lineTuning(game).closing;
type Player = {
  readonly deck: readonly string[]; readonly parts?: readonly string[]; readonly fixed?: readonly number[]; readonly difficulty?: "regular";
  /** The state she ends each turn in, for a deck that is better than any she could be dealt. */
  readonly has?: (es: EncSim) => void;
  /** Whom she would land on, of those standing: the one with the least left where nothing else is said; nobody is a ride. */
  readonly lands?: (es: EncSim) => number | undefined;
};
const least = (es: EncSim, on: (uid: number) => boolean = () => true): number | undefined => es.enc.enemies.filter((e) => on(e.uid as number)).sort((a, b) => a.hp - b.hp)[0]?.uid as number | undefined;
const boss = (es: EncSim, uid: number): boolean => game.content.enemies[es.enc.enemies.find((e) => (e.uid as number) === uid)!.enemy]!.role === "boss";
/** A line that rides on with these on the bar, Grip and to spare. */
const rides = (es: EncSim, bar: Parameters<typeof barOf>[0]): void => void Object.assign(lineIn(game, es.state), { bar: barOf(bar), grip: 9 });

// Regressions: three cards with the Unbending Plate against the Crawlers, who called more as fast as she felled them, for ever (2026-12-22), and
// 430 turns of somebody who felled one a turn there; Velvet at 1 before a player who only covered up; seven rides past two last troopers, 248
// hanging, nothing lost (2026-12-23); a run's Last Park, 26 turns behind Block that doubled as their hit did (2026-12-23).
const PLAYERS: Readonly<Record<string, Player>> = {
  "blocks by her Grip": { deck: ["body_armour", "yank", "pebble"], fixed: [0, 1], parts: PLATED },
  "blocks, with one trick beside it": { deck: ["brace", "brace", "ollie"], parts: PLATED },
  "covers up and never lands on the boss": { deck: ["brace", "brace", "brace", "ollie", "ollie"], difficulty: "regular", lands: (es) => least(es, (uid) => !boss(es, uid)) },
  "has all the Block there is and fells nobody": { deck: ["ollie"], has: (es) => (rides(es, {}), void (es.enc.player.block = 1e9), es.enc.enemies.forEach((e) => void (e.hp = e.maxHp))), lands: () => undefined },
  "holds off whatever closes in by four hand tricks": { deck: ["ollie"], has: (es) => rides(es, { hands: 4 }), lands: () => undefined },
  "has all they close in with hang over her line": { deck: ["hangtime", "ollie"], has: (es) => (rides(es, {}), void (es.enc.player.block = 1e9), es.enc.enemies.forEach((e) => void (e.hp = e.maxHp))), lands: () => undefined },
  "fells one a turn behind all the Block there is": { deck: ["ollie"], has: (es) => (void (es.enc.player.block = 1e9), void (es.enc.enemies.find((e) => (e.uid as number) === least(es))!.hp = 1)) },
};

/** Whether the fight is over within `most` turns of hers. She plays all she can, and then ends her turn. */
function ends(key: string, p: Player, most: number): boolean {
  let s: GameState = fightOf(game, fight(key), p.deck, { parts: p.parts ?? [], fixed: p.fixed ?? [], difficulty: p.difficulty ?? "hard", act: FIGHTS[key]!.act });
  for (let turns = 0; s.screen.screen === "encounter"; ) {
    if (turns >= most) return false;
    const legal = legalActions(game, s);
    let next = legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t !== "endTurn");
    if (next === undefined) {
      if (p.has !== undefined) s = edit(game, s, p.has);
      const es = read(game, s), on = (p.lands ?? least)(es), all = legalActions(game, s), by = (k: string) => all.find((l) => l.key === `endTurn:${k}`);
      next = (on === undefined ? undefined : (by(`land:${on}`) ?? by("thing") ?? all.find((l) => l.key.startsWith("endTurn:land:")))) ?? by("ride") ?? all[0]!;
      turns++;
    }
    const r = step(game, s, next.action, { events: false });
    if (!r.ok) throw new Error(`${key}: ${next.key} was refused`);
    s = r.state;
  }
  return true;
}

it.each(Object.keys(PLAYERS))("every fight ends for somebody who %s", { timeout: 60_000 }, (who) => {
  expect(Object.keys(FIGHTS).filter((key) => !ends(key, PLAYERS[who]!, enough + 20))).toEqual([]);
});
