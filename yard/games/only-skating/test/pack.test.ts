// The probe pack (content/index.ts; T4 unit pack, round 1): the game's own content in place of the scaffold's, and
// whole runs through the text game's own path, the screen as text, the actions by number as a person types them, and
// what happened, until the run is over, on both difficulties.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, contentHash, createLog, endDay, initialRun, legalActions, makeMap, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { isScaffold } from "../../../harness/scaffold/mark.ts";
import { firstsOf } from "../content/act1.ts";
import * as pack from "../content/index.ts";
import { PACK_NAME, PEBBLE, STATUSES, game } from "../content/index.ts";
import { CARD_KEYS, PART_KEYS, STARTER, STATUS, card, part } from "../content/keys.ts";
import { MAP } from "../content/map.ts";
import { SIGN_HERE } from "../mechanics/debt/fight.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { CARD_DEFS } from "../mechanics/line/cards.ts";
import { STRONGBOX } from "../mechanics/line/foes.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import { partWords } from "../mechanics/line/words.ts";
import type { SkateGameTuning } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";

/** A small seeded generator: the same seed types the same commands. */
function typist(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * One run in the text game, typed by a seeded player who plays a card when the screen lists one and otherwise picks
 * among the listed actions, by number.
 */
function playInText(runSeed: number, difficulty: "regular" | "hard"): { readonly result: string; readonly commands: number; readonly screens: ReadonlySet<string>; readonly acts: number } {
  let state = newRun(game, { seed: seed(runSeed), difficulty });
  const pick = typist(runSeed);
  let commands = 0;
  let acts = 1;
  const screens = new Set<string>();
  while (state.screen.screen !== "over") {
    if (commands > 20_000) throw new Error(`seed ${runSeed}: no end after ${commands} commands`);
    const obs = observe(game, state);
    expect(renderObservation(obs).length).toBeGreaterThan(0);
    screens.add(state.screen.screen);
    const named = actionNames(obs);
    expect(named.length).toBeGreaterThan(0);
    const numbers = named.map((_, i) => i + 1);
    const plays = numbers.filter((n) => named[n - 1]!.legal.action.t === "play");
    const from = plays.length > 0 ? plays : numbers;
    const parsed = parseCommand(String(from[Math.floor(pick() * from.length)]), named, obs);
    if (!parsed.ok) throw new Error(`seed ${runSeed}: ${parsed.error}`);
    const r = step(game, state, parsed.legal.action);
    if (!r.ok) throw new Error(`seed ${runSeed}: rejected ${parsed.legal.key}: ${r.rejected.reason}`);
    narrate(r.events, obs, observe(game, r.state));
    state = r.state;
    acts = Math.max(acts, state.run.act);
    commands++;
  }
  return { result: state.screen.result, commands, screens, acts };
}

describe("the probe pack", () => {
  const c = game.content;

  it("is the game's own: no scaffold mark on its name, its module or any key of its tables", () => {
    expect(c.name).toBe(PACK_NAME);
    expect("scaffold" in pack).toBe(false);
    expect(isScaffold(game)).toBe(false);
    for (const table of [c.cards, c.enemies, c.cases, c.leads, c.relics]) for (const key of Object.keys(table)) expect(key.startsWith("scaffold_"), key).toBe(false);
  });

  it("deals section 8's 31 kinds, holds the Oathless's Sign Here for their fight alone, and a junk card of its own for Hard", () => {
    expect(CARD_DEFS.map((d) => d.id)).toEqual(CARD_KEYS.map(card));
    for (const d of CARD_DEFS) expect(c.cards[d.id], d.id).toBe(d);
    expect(c.cards[SIGN_HERE]?.rarity).toBe("special");
    expect(c.hardJunk).toBe(PEBBLE.id);
    expect(c.cards[PEBBLE.id]).toEqual(PEBBLE);
    expect(Object.keys(c.cards)).toHaveLength(CARD_KEYS.length + 2);
  });

  it("starts Scuff on the starter: five Ollies, four Braces and a Boneless", () => {
    expect(c.starterDeck).toEqual(STARTER.map(card));
    expect(c.starterDeck).toHaveLength(10);
  });

  it("holds the twelve parts as relics with empty passives, each worded by the line", () => {
    expect(Object.keys(c.relics).sort()).toEqual(PART_KEYS.map(part).sort());
    for (const k of PART_KEYS) {
      const r = c.relics[part(k)]!;
      expect(r.passives, k).toEqual({ triggers: [], statics: [] });
      expect(r.says, k).toBe(partWords(k));
    }
  });

  it("plays three energy and five cards a turn, a fix one tier up, and states the line's and the debt's numbers in full", () => {
    expect(c.economy.energy).toBe(3);
    const t = c.tuning as SkateGameTuning;
    expect([t.draw, t.topTier, t.starterTier]).toEqual([5, 1, 0]);
    expect(t.mech.line).toEqual(LINE_TUNING);
    expect(t.mech.debt).toEqual(DEBT_TUNING);
    expect(Object.keys(t.mech).sort()).toEqual([DEBT, LINE].sort());
  });

  it("states the foes' statuses: Rattled, Slowed, Ridden (closing in), the strongbox and Dues", () => {
    expect(STATUSES.map((s) => [s.id, s.behaviour, s.ticks])).toEqual([
      [STATUS.rattled, "takesMore", "never"],
      [STATUS.slowed, "dealsLess", "sideEnd"],
      [STATUS.closing, "hitBonus", "never"],
      [STRONGBOX, "hitBonus", "never"],
      ["dues", "hitBonus", "never"],
    ]);
    expect(game.statuses).toBe(STATUSES);
  });

  it("plays the line as its defining module and the debt as its risk module, on the chassis's rules", () => {
    expect([game.rules.mechanics.defining.id, game.rules.mechanics.risk?.id]).toEqual([LINE, DEBT]);
    expect([game.words?.hero, game.words?.health, game.words?.foeNumbers]).toEqual(["Scuff", "health", "twins"]);
  });

  it("travels each of its three acts on the zine's page, and opens on two parts from the stash, one taken", () => {
    expect(c.map).toBe(MAP);
    expect(c.acts.map((a) => [a.act, a.name])).toEqual([
      [1, "Holy Ground"],
      [2, "No Man's Land"],
      [3, "The Deep End"],
    ]);
    expect(c.firstChoice).toEqual({ at: "firstFight", relics: [part("shrine_nose"), part("slate_grip_tape")] });
    expect(c.oneWay).toBe("on");
  });

  // T2 round 5 (2026-12-20; `story.seams`, B5.14-seams; story 8.2 and 8.3): Acts 2 and 3 started their first fight
  // straight after the act's opening, with no page between the boss and it, since row 0 of the page was one stop and
  // core goes straight on from a page with one way on. Each seam is played here from the boss's last reward.
  it("comes out of each seam on the next act's page, healed, with each of the act's first fights a way on, and fights only once one is taken", () => {
    for (const from of [1, 2] as const) {
      for (const n of [1, 2, 3, 4, 5]) {
        const at = `seed ${n}, the seam from act ${from}`;
        const run = initialRun(game, { seed: seed(n), difficulty: "regular" });
        run.act = from;
        run.hp = 9;
        const map = makeMap(game, run, from);
        const boss = map.stops.find((x) => x.kind === LAST_STOP)!;
        run.map = { ...map, at: boss.id, taken: [boss.id] };
        run.day = MAP.rows + 1;
        const state: GameState = { schema: SCHEMA, contentHash: contentHash(c), run, screen: { screen: "board" } };
        endDay({ game, state, log: createLog(false) });
        expect(state.run.act, at).toBe(from + 1);
        expect(state.run.hp, at).toBe(c.economy.maxHp);
        expect(state.screen.screen, at).toBe("board");
        const ways = legalActions(game, state).map((l) => l.action).filter((a) => a.t === "travel");
        const stops = ways.map((a) => state.run.map!.stops.find((x) => a.t === "travel" && x.id === a.stop)!);
        expect(stops.map((x) => x.case).sort(), at).toEqual([...firstsOf((from + 1) as 2 | 3)].sort());
        for (const way of ways) {
          const r = step(game, state, way, { events: false });
          if (!r.ok) throw new Error(`${at}: refused`);
          expect(r.state.screen.screen, at).toBe("encounter");
        }
      }
    }
  });

  it("plays whole runs in the text game to their end, on both difficulties", () => {
    const results = new Set<string>();
    const screens = new Set<string>();
    for (const s of [1, 2, 3, 4, 5, 6]) {
      const run = playInText(s, s % 2 === 0 ? "hard" : "regular");
      results.add(run.result);
      for (const x of run.screens) screens.add(x);
    }
    expect([...results].every((r) => r === "won" || r === "lost")).toBe(true);
    // Past the first fight: its reward and the page between fights.
    expect([...screens].sort()).toEqual(expect.arrayContaining(["board", "encounter", "reward"]));
  });
});
