// The player-cause reading (player-cause.ts; WHY.md ask 1's check; LN86, LN90). A planted narrow player, the fixture's
// cairn grown upward at a beam of 1, misses the guard under the strikes that a search five times as wide finds: its
// turns are beaten and the reading names the player. The same player growing in every order is beaten far less. The
// judgement is a pure function, tested on its lines.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Mechanic } from "@yard/core";
import { caseId, legalAction, observe, step } from "@yard/core";
import type { TurnsRead, WatchRead } from "../src/index.ts";
import type { DraftsRead } from "../src/index.ts";
import { PLAYER_CAUSE_LIMITS, WatchedBot, encounterState, judgePlayerCause, makeBot, pairedHeadline, publicModel, turnsRead } from "../src/index.ts";
import { cairn, echo, fixture, growStackUpward } from "./contract/fixture.ts";

const STRIKE = "scaffold_strike";
const GUARD = "scaffold_guard";

const upward: Game = (() => {
  const defining: Mechanic = { ...cairn, endTurn: { ...cairn.endTurn!, search: { ...cairn.endTurn!.search, grow: (es: EncSim, p: string) => growStackUpward(es, p) } } };
  return { ...fixture, rules: { ...fixture.rules, mechanics: { defining, risk: echo } } };
})();

function fight(key: string, seed: number): GameState {
  const deck = [STRIKE, STRIKE, GUARD, GUARD, GUARD, STRIKE, GUARD, GUARD];
  return encounterState(fixture, { caseId: caseId(`scaffold_${key}`), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 }, seed);
}

/** Plays fights to their end with a watched T2 at `beam`, and returns what the watch read. */
function watched(game: Game, beam: number): WatchRead[] {
  const out: WatchRead[] = [];
  for (const key of ["first", "pair", "last"]) {
    for (const seed of [3, 4]) {
      const bot = makeBot(game, { bot: "t2", t2: { beam, maxNodes: 40 }, watch: { width: 5, margin: 1 } });
      if (!(bot instanceof WatchedBot)) throw new Error("not watched");
      bot.reset();
      let s = fight(key, seed);
      for (let n = 0; s.screen.screen === "encounter"; n++) {
        if (n > 400) throw new Error("no end");
        const d = bot.decide(observe(game, s), publicModel(game, s));
        const l = legalAction(game, s, d.key);
        if (l === null) throw new Error(`${d.key} is not legal`);
        const r = step(game, s, l.action);
        if (!r.ok) throw new Error("rejected");
        s = r.state;
      }
      out.push(bot.watch());
    }
  }
  return out;
}

const read = (ws: readonly WatchRead[]): TurnsRead => turnsRead(ws.map((watch, seed) => ({ seed, watch })));

describe("the watched player: each turn read again by a search five times as wide", () => {
  // 2026-12-07: a game was judged by a player that could not play it; a search five times as wide tells the two apart.
  it("a narrow player growing in one order is beaten in many turns, and the reading names the player", () => {
    const t = read(watched(upward, 1));
    expect(t.read).toBeGreaterThan(10);
    expect(t.share).toBeGreaterThan(PLAYER_CAUSE_LIMITS.turnShare);
    // The wider search's row lays a guard under the strikes the narrow one stacked guards on.
    expect(t.worst[0]!.wider).toMatch(/^stack Scaffold Guard/);
    expect(judgePlayerCause(t, pairedHeadline("a fight's value", [1, 2], [1, 2])).verdict).toBe("player");
  });

  // No player plays differently for being watched.
  it("the watch changes no play: the watched player decides as the player alone", () => {
    const s = fight("first", 3);
    const alone = makeBot(upward, { bot: "t2", t2: { beam: 1, maxNodes: 40 } });
    const w = makeBot(upward, { bot: "t2", t2: { beam: 1, maxNodes: 40 }, watch: { width: 5, margin: 1 } });
    expect(w.decide(observe(upward, s), publicModel(upward, s)).key).toBe(alone.decide(observe(upward, s), publicModel(upward, s)).key);
  });
});

describe("the judgement", () => {
  const turns = (read: number, beaten: number): TurnsRead => ({ read, beaten, share: read === 0 ? 0 : beaten / read, meanGain: 3, chance: 0, worst: [] });

  // 2026-12-14, Last Train: a wider fight search also won 0 of 200, so the reading said "trusted" of a run policy that had
  // skipped all 14 card rewards of a run. The arm that takes the first card of every reward reads the run policy.
  const none = pairedHeadline("runs won", Array(200).fill(0), Array(200).fill(0));
  const drafted = (wins: number): DraftsRead => ({
    spec: { bot: "t2", draft: { kind: "first" } },
    headline: pairedHeadline("runs won", Array(200).fill(0), [...Array(wins).fill(1), ...Array(200 - wins).fill(0)]),
    took: { player: { taken: 0, offered: 2800 }, drafts: { taken: 2800, offered: 2800 } },
  });

  it("names the player where taking cards wins runs it never does, and trusts nothing where no arm wins a run", () => {
    const j = judgePlayerCause(turns(100, 0), none, PLAYER_CAUSE_LIMITS, drafted(30));
    expect(j.verdict).toBe("player");
    expect(j.reasons[0]).toMatch(/^the run policy: .* took 0 of the 2800 cards offered/);
    expect(judgePlayerCause(turns(100, 0), none, PLAYER_CAUSE_LIMITS, drafted(0)).verdict).toBe("blind");
    // A wider search that beats the play still names the player.
    expect(judgePlayerCause(turns(100, 3), none, PLAYER_CAUSE_LIMITS, drafted(0)).verdict).toBe("player");
  });
});
