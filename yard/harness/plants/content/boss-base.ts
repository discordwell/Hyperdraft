// A boss reading for any game (`content.boss-threatens`'s plants and its tests): one boss case of the game's own, read
// over fights whose foe turns are given as a pattern, one letter a foe turn, as the player who was there met it.

import { contentHash } from "../../../packages/core/src/index.ts";
import type { BossFight, BossMeasured, BossTurn } from "../../../packages/discover/src/boss.ts";
import { BOSS_READING } from "../../../packages/discover/src/boss.ts";
import type { Game } from "../../checks/types.ts";

const NONE = { health: 0, block: 0, cards: 0, gold: 0 } as const;

/**
 * A foe turn from a letter: H took health; B took Block the player laid; G took money and nothing else; S took nothing,
 * but would have taken health had he answered nothing (he spent cards to stop it); W a hit his standing walls took whole
 * (nothing taken, nothing bare); R its strength raised; A someone brought in; - nothing; _ no foe standing.
 */
export function turnOf(ch: string, turn: number): BossTurn {
  const took = ch === "H" ? { ...NONE, health: 6 } : ch === "B" ? { ...NONE, block: 6 } : ch === "G" ? { ...NONE, gold: 10 } : NONE;
  const bare = ch === "H" || ch === "B" || ch === "S" ? { ...NONE, health: 6 } : ch === "G" ? { ...NONE, gold: 10 } : NONE;
  const set: BossTurn["set"] = ch === "R" ? ["raised"] : ch === "A" ? ["arrived"] : ch === "W" ? ["board"] : [];
  return { turn, took, bare, set, standing: ch !== "_" };
}

/** A fight from a pattern of foe turns (`turnOf`), played by the measuring player unless `by` says a person. */
export function fightOf(pattern: string, o: { readonly turns?: number; readonly result?: BossFight["result"]; readonly route?: string; readonly by?: BossFight["by"] } = {}): BossFight {
  return { turns: o.turns ?? pattern.length + 1, result: o.result ?? "won", route: o.route ?? "the starter", by: o.by ?? "player", foe: [...pattern].map((ch, i) => turnOf(ch, i + 1)) };
}

/** The game's first boss case read over `fights`. */
export function bossReading(game: Game, gameId: string, fights: readonly BossFight[]): BossMeasured {
  const boss = Object.values(game.content.cases).find((c) => c.tier === "boss")!;
  return {
    tool: "discover:boss",
    reading: BOSS_READING,
    game: gameId,
    contentHash: contentHash(game.content),
    engineHash: "planted",
    playerHash: "planted",
    difficulty: "hard",
    players: [{ name: "strongest", what: "the strongest player" }],
    seeds: { pool: "confirm", from: 0, runs: fights.length },
    shuffles: 1,
    cases: [{ case: boss.id, name: boss.name, tier: "boss", act: boss.act, fights }],
    unread: [],
    spent: { fights: fights.length, threadHours: 0 },
  };
}
