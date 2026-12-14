// The player-cause reading (player-cause.ts; WHY.md ask 1's check; LN86, LN90). A planted narrow player, the fixture's
// cairn grown upward at a beam of 1, misses the guard under the strikes that a search five times as wide finds: its
// turns are beaten and the reading names the player. The same player growing in every order is beaten far less. The
// judgement is a pure function, tested on its lines.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Mechanic } from "@yard/core";
import { caseId, legalAction, observe, step } from "@yard/core";
import type { HeadlineRead, TurnsRead, WatchRead } from "../src/index.ts";
import type { DraftsRead } from "../src/index.ts";
import { PLAYER_CAUSE_LIMITS, WatchedBot, encounterState, judgePlayerCause, makeBot, pairedHeadline, publicModel, readFightsCause, turnsRead, widerSpec } from "../src/index.ts";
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
  it("a narrow player growing in one order is beaten in many turns, and the reading names the player", () => {
    const t = read(watched(upward, 1));
    expect(t.read).toBeGreaterThan(10);
    expect(t.share).toBeGreaterThan(PLAYER_CAUSE_LIMITS.turnShare);
    // The wider search's row lays a guard under the strikes the narrow one stacked guards on.
    expect(t.worst[0]!.wider).toMatch(/^stack Scaffold Guard/);
    expect(judgePlayerCause(t, pairedHeadline("a fight's value", [1, 2], [1, 2])).verdict).toBe("player");
  });

  it("the same player growing in every order is beaten in fewer turns", () => {
    const narrow = read(watched(upward, 1));
    const every = read(watched(fixture, 1));
    expect(every.share).toBeLessThan(narrow.share);
  });

  it("the watch changes no play: the watched player decides as the player alone", () => {
    const s = fight("first", 3);
    const alone = makeBot(upward, { bot: "t2", t2: { beam: 1, maxNodes: 40 } });
    const w = makeBot(upward, { bot: "t2", t2: { beam: 1, maxNodes: 40 }, watch: { width: 5, margin: 1 } });
    expect(w.decide(observe(upward, s), publicModel(upward, s)).key).toBe(alone.decide(observe(upward, s), publicModel(upward, s)).key);
  });

  it("the wider player searches width times the beam and the node cap, and is not itself watched", () => {
    expect(widerSpec({ bot: "t2", t2: { beam: 60 }, watch: { width: 5, margin: 1 } }, 5)).toEqual({ bot: "t2", t2: { beam: 300, maxNodes: 600 } });
  });
});

describe("the reading on an arm of fights, as the strength and routes measures' lab plays them", () => {
  it("names the narrow player, with the headline a fight's value paired fight by fight", () => {
    const starts = ["first", "pair", "last"].flatMap((key) => [3, 4].map((seed) => fight(key, seed)));
    const r = readFightsCause({ game: upward, gameId: "x4-fixture", arm: "the fixture's fights", starts, spec: { bot: "t2", t2: { beam: 1, maxNodes: 40 } }, death: 24 });
    expect(r.verdict).toBe("player");
    expect(r.headline).toMatchObject({ name: "a fight's value", n: 6 });
    expect(r.wider).toEqual({ bot: "t2", t2: { beam: 5, maxNodes: 200 } });
  });
});

describe("the judgement", () => {
  const turns = (read: number, beaten: number): TurnsRead => ({ read, beaten, share: read === 0 ? 0 : beaten / read, meanGain: 3, chance: 0, worst: [] });
  const flat: HeadlineRead = pairedHeadline("runs won", [0, 1, 0, 1], [0, 1, 0, 1]);

  it("trusted: no more than the line's share of turns beaten, and the headline still", () => {
    expect(judgePlayerCause(turns(100, 2), flat)).toEqual({ verdict: "trusted", reasons: [] });
  });

  it("player: more than the line's share of turns beaten", () => {
    const j = judgePlayerCause(turns(100, 3), flat);
    expect(j.verdict).toBe("player");
    expect(j.reasons[0]).toContain("3 of 100 turns (3.0%, over the line of 2.0%)");
  });

  it("player: the headline moves with an interval that excludes 0, either way", () => {
    const up = pairedHeadline("runs won", Array(40).fill(0), [...Array(30).fill(1), ...Array(10).fill(0)]);
    expect(up.lo).toBeGreaterThan(0);
    expect(judgePlayerCause(turns(100, 0), up).verdict).toBe("player");
    const down = pairedHeadline("runs won", Array(40).fill(1), [...Array(30).fill(0), ...Array(10).fill(1)]);
    expect(judgePlayerCause(turns(100, 0), down).reasons[0]).toContain("moves from 1.000 to 0.250");
  });

  it("blind: a player that searched no turn", () => {
    expect(judgePlayerCause(turns(0, 0), flat).verdict).toBe("blind");
  });

  // Harness unit HY-b, ask last-train T5-cause-run-policy: a wider fight search also won 0 of 200, so the reading said
  // "trusted" of a run policy that skipped all 14 card rewards of a run. The drafting arm reads the run policy.
  const none = pairedHeadline("runs won", Array(200).fill(0), Array(200).fill(0));
  const drafted = (wins: number): DraftsRead => ({
    spec: { bot: "t2", draft: { kind: "first" } },
    headline: pairedHeadline("runs won", Array(200).fill(0), [...Array(wins).fill(1), ...Array(200 - wins).fill(0)]),
    took: { player: { taken: 0, offered: 2800 }, drafts: { taken: 2800, offered: 2800 } },
  });

  it("player: the same player taking cards wins runs the player never does, named as the run policy", () => {
    const j = judgePlayerCause(turns(100, 0), none, PLAYER_CAUSE_LIMITS, drafted(30));
    expect(j.verdict).toBe("player");
    expect(j.reasons[0]).toMatch(/^the run policy: the same player taking the first card of every reward wins runs won 0\.150 against 0\.000, \+0\.150 \[\+0\.\d+, \+0\.\d+\] \(the player took 0 of the 2800 cards offered, the drafting arm 2800 of the 2800 cards offered\)$/);
  });

  it("blind: no arm wins a run, so none tells whether the player is the cause; before, this read trusted", () => {
    expect(judgePlayerCause(turns(100, 0), none).verdict).toBe("trusted");
    const j = judgePlayerCause(turns(100, 0), none, PLAYER_CAUSE_LIMITS, drafted(0));
    expect(j.verdict).toBe("blind");
    expect(j.reasons[0]).toContain("neither the player, one 5 times as wide, nor one that takes the first card of every reward wins a run (the player took 0 of the 2800 cards offered)");
    // A wider search that beats the play still names the player.
    expect(judgePlayerCause(turns(100, 3), none, PLAYER_CAUSE_LIMITS, drafted(0)).verdict).toBe("player");
  });

  it("the headline pairs seed by seed: gained and lost count the pairs", () => {
    expect(pairedHeadline("runs won", [0, 1, 1, 0], [1, 1, 0, 0])).toMatchObject({ n: 4, base: 0.5, wider: 0.5, diff: 0, gained: 1, lost: 1 });
  });
});

describe("the run policy read on whole runs", () => {
  it("where the player wins too few runs, the same player taking the first card of every reward is played on the same seeds", async () => {
    const { NO_OVERRIDES, readRunsCause } = await import("../src/index.ts");
    const game = { module: fileURLToPath(new URL("./contract/fixture.ts", import.meta.url)), export: "fixture" };
    // Four seeds: fewer runs than a measure is read on, whatever the player wins.
    const r = await readRunsCause({ game, gameId: "x4-fixture", spec: { bot: "t2", t2: { beam: 1, maxNodes: 40 } }, seeds: [1, 2, 3, 4], difficulty: "hard", overrides: NO_OVERRIDES, arm: "the fixture's runs" }, { workers: 0 });
    expect(r.drafts?.spec.draft).toEqual({ kind: "first" });
    expect(r.rows.drafts).toHaveLength(4);
    expect(r.drafts!.headline.n).toBe(4);
    expect(r.drafts!.took.drafts.taken).toBeGreaterThan(0);
    expect(r.drafts!.took.drafts.taken).toBe(r.drafts!.took.drafts.offered);
  }, 600_000);
});
