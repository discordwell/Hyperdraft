// A boss reading for any game (`content.boss-threatens`'s plant and its tests): one boss case of the game's own, read
// over fights whose foe turns are given as a pattern ("HHHH" a hit each turn, "-" a turn that did nothing).

import { contentHash } from "../../../packages/core/src/index.ts";
import type { BossFight, BossMeasured } from "../../../packages/discover/src/boss.ts";
import type { Game } from "../../checks/types.ts";

/**
 * A fight from a pattern of foe turns: H a hit aimed at the player, A someone brought in, - nothing, S nothing landed
 * of a move the boss showed (the player answered it), _ no foe standing.
 */
export function fightOf(pattern: string, o: { readonly turns?: number; readonly result?: BossFight["result"]; readonly route?: string } = {}): BossFight {
  const did = (ch: string) => (ch === "H" ? (["hit"] as const) : ch === "A" ? (["arrived"] as const) : ([] as const));
  return { turns: o.turns ?? pattern.length + 1, result: o.result ?? "won", route: o.route ?? "the starter", foe: [...pattern].map((ch, i) => ({ turn: i + 1, did: [...did(ch)], standing: ch !== "_", shown: ch !== "-" && ch !== "_" })) };
}

/** The game's first boss case read over `fights`. */
export function bossReading(game: Game, gameId: string, fights: readonly BossFight[]): BossMeasured {
  const boss = Object.values(game.content.cases).find((c) => c.tier === "boss")!;
  return {
    tool: "discover:boss",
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
