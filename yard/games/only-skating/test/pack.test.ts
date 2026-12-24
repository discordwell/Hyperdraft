// The probe pack (content/index.ts; T4 unit pack, round 4): the game's own content in place of the scaffold's, at
// section 2.11's run and 6.3's pool; nothing in it counts down (promise 38); the Last Park dealt as Act 4's boss;
// the seams onto each act's page; and whole runs through the text game's
// own path, the screen as text, the actions by number as a person types them, until the run is over, on both
// difficulties.

import { describe, expect, it } from "vitest";
import type { Game, GameState, StatusTable } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, contentHash, createLog, endDay, goldRange, initialRun, kindPools, legalActions, makeMap, moduleRelicText, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { isScaffold } from "../../../harness/scaffold/mark.ts";
import { firstsOf } from "../content/act1.ts";
import * as pack from "../content/index.ts";
import { FIRST_PARTS, PACK_NAME, PEBBLE, SHOP_ONLY, STATUSES, game } from "../content/index.ts";
import { CARD_KEYS, FIGHTS, FIGHT_KEYS, FOES, FOE_KEYS, PART_KEYS, STARTER, STATUS, card, fight, foe, part } from "../content/keys.ts";
import { AT_THE_STASH, MAP } from "../content/map.ts";
import { SIGN_HERE_DEF } from "../mechanics/debt/fight.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { CARD_DEFS } from "../mechanics/line/cards.ts";
import { FOE_STATUSES } from "../mechanics/line/foes.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import type { FoeDebt, SkateGameTuning } from "../mechanics/types.ts";
import { DEBT, KINDS, LINE } from "../mechanics/types.ts";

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

  it("deals 6.3's 58 cards, holds the Oathless's Sign Here for their fight alone, and a junk card of its own for Hard", () => {
    expect(CARD_DEFS.map((d) => d.id)).toEqual(CARD_KEYS.map(card));
    for (const d of CARD_DEFS) expect(c.cards[d.id]?.name, d.id).toBe(d.name);
    expect(c.cards[SIGN_HERE_DEF.id]?.rarity).toBe("special");
    expect(c.hardJunk).toBe(PEBBLE.id);
    expect(c.cards[PEBBLE.id]).toEqual(PEBBLE);
    expect(Object.keys(c.cards)).toHaveLength(CARD_KEYS.length + 2);
  });

  it("sells four of them only at the shop, the readers of the routes a deck goes out of its way for (LN538)", () => {
    expect(Object.values(c.cards).filter((d) => "shopOnly" in d && d.shopOnly === true).map((d) => d.id).sort()).toEqual(SHOP_ONLY.map(card).sort());
    expect(c.economy.fence.shopOnly).toBeLessThanOrEqual(SHOP_ONLY.length);
  });

  it("starts Scuff on the starter: five Ollies, four Braces and a Boneless", () => {
    expect(c.starterDeck).toEqual(STARTER.map(card));
    expect(c.starterDeck).toHaveLength(10);
  });

  it("holds the parts as relics with no triggers of their own, each worded by the module that reads it", () => {
    expect(Object.keys(c.relics).sort()).toEqual(PART_KEYS.map(part).sort());
    for (const k of PART_KEYS) {
      const r = c.relics[part(k)]!;
      expect(r.passives.triggers, k).toEqual([]);
      expect((moduleRelicText(game, r) ?? "").length, k).toBeGreaterThan(0);
    }
  });

  // Section 2.11's table, as the pack states it.
  it("runs 2.11's economy: 70 health, 99 coin, three energy and five cards; coin by range; the shop's ten cards, three parts and a removal that rises; a Rest's three tenths", () => {
    const e = c.economy;
    expect([e.maxHp, e.startGold, e.energy, (c.tuning as SkateGameTuning).draw, e.handCap]).toEqual([70, 99, 3, 5, 10]);
    expect((["normal", "elite", "boss"] as const).map((t) => goldRange(game.content.economy, t))).toEqual([
      { lo: 10, hi: 20 },
      { lo: 25, hi: 35 },
      { lo: 95, hi: 105 },
    ]);
    expect(e.offerOdds).toEqual({ normal: { common: 6000, uncommon: 3700, rare: 300 }, elite: { common: 5000, uncommon: 4000, rare: 1000 } });
    expect([e.offerSize, e.eliteRelicOffer]).toEqual([3, 3]);
    expect(e.fence).toEqual({ cards: 10, relics: 3, halfPrice: 1, shopOnly: 2, fixed: 3, fixedMarkup: 5000, odds: "elite", stays: "open", removal: "one", ownRelics: 1 });
    expect([e.cardPrice, e.relicPrice, e.removal]).toEqual([
      { common: 50, uncommon: 75, rare: 150 },
      { common: 200, uncommon: 300, rare: 400 },
      { base: 75, step: 25 },
    ]);
    expect([e.restHeal, e.studyUpgrades, e.healAfterCase]).toEqual([3000, 1, { regular: 0, hard: 0 }]);
  });

  it("opens on three parts of the pack's own drawn at random, one taken (LN545), on the zine's page", () => {
    expect(c.firstChoice).toEqual({ at: "firstFight", relics: FIRST_PARTS, drawRelics: 3, scene: AT_THE_STASH });
    expect(FIRST_PARTS.length).toBeGreaterThan(3);
    for (const r of FIRST_PARTS) expect(c.relics[r]?.rarity).not.toBe("boss");
    expect(c.map).toBe(MAP);
    expect(c.acts.map((a) => [a.act, a.name])).toEqual([
      [1, "Holy Ground"],
      [2, "No Man's Land"],
      [3, "The Deep End"],
      [4, "Private Collection"],
    ]);
    expect(c.oneWay).toBe("on");
  });

  it("plays a fix one tier up and states the line's and the debt's numbers in full", () => {
    const t = c.tuning as SkateGameTuning;
    expect([t.topTier, t.starterTier, t.spendLimit]).toEqual([1, 0, 0]);
    expect(t.mech.line).toEqual(LINE_TUNING);
    expect(t.mech.debt).toEqual(DEBT_TUNING);
    expect(Object.keys(t.mech).sort()).toEqual([DEBT, LINE].sort());
  });

  it("plays the line as its defining module and the debt as its risk module, on the chassis's rules", () => {
    expect([game.rules.mechanics.defining.id, game.rules.mechanics.risk?.id]).toEqual([LINE, DEBT]);
    expect([game.words?.hero, game.words?.health, game.words?.money, game.words?.relic]).toEqual(["Scuff", "health", "coin", "part"]);
  });

  it("holds every foe of the plan, and a Bailiff for each god who collects in its coin", () => {
    expect(Object.keys(c.enemies).sort()).toEqual(FOE_KEYS.map(foe).sort());
    const gods = FOE_KEYS.filter((k) => FOES[k].kind === "bailiff").map((k) => (c.enemies[foe(k)]!.mech?.[DEBT] as unknown as FoeDebt | undefined)?.god);
    expect([...gods].sort()).toEqual([...KINDS].sort());
  });

  // A reviewer of the played game saw the same fight on two stops of one row, and met the same room twice running.
  it("shows no two fights with the same foes on a row of 200 maps an act, nor one after the other on any road", () => {
    const foes = (k: string): string => c.cases[k as keyof typeof c.cases]!.enemies.map((e) => e.enemy as string).sort().join(" ");
    const repeats: string[] = [];
    for (let n = 1; n <= 200; n++)
      for (const act of [1, 2, 3] as const) {
        const map = makeMap(game, { ...initialRun(game, { seed: seed(n * 7919), difficulty: n % 2 === 0 ? "regular" : "hard" }), act }, act);
        const at = new Map(map.stops.map((s) => [s.id as string, s]));
        const next = (id: string): (typeof map.stops)[number][] => at.get(id)!.to.flatMap((t) => (at.get(t)!.case === null ? next(t) : [at.get(t)!]));
        for (const s of map.stops) {
          if (s.case === null) continue;
          const near = [...map.stops.filter((x) => x.row === s.row && x.col > s.col && x.case !== null), ...next(s.id)];
          for (const x of near) if (foes(x.case!) === foes(s.case)) repeats.push(`seed ${n} act ${act}: ${s.id} ${s.case} and ${x.id} ${x.case}`);
        }
      }
    expect(repeats).toEqual([]);
  });

  it("deals the Last Park as Act 4's boss alone, and from no other act (LN613)", () => {
    const park = fight("a4-park");
    expect(c.cases[park]?.tier).toBe("boss");
    expect(c.acts.filter((a) => a.boss.fallback === park || a.coldOpens.includes(park)).map((a) => a.act)).toEqual([4]);
    for (const a of c.acts) for (const [, pool] of kindPools(game, a.act, MAP)) expect(pool, `act ${a.act}`).not.toContain(park);
    expect(FIGHT_KEYS.filter((k) => FIGHTS[k]!.act === 4)).toEqual(["a4-park"]);
  });

  // T2 round 5 (2026-12-20; `story.seams`, B5.14-seams; story 8.2 and 8.3): Acts 2 and 3 started their first fight
  // straight after the act's opening, with no page between the boss and it, since row 0 of the page was one stop and
  // core goes straight on from a page with one way on (LN547). Each seam is played here from the boss's last reward.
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

// ---- promise 38 -----------------------------------------------------------------------------------------------------------

/**
 * What in a game counts down, one line each: a status that wears off by itself (it ticks at a side's end or after a
 * hurt), and a later wave of a fight that comes on a turn's number.
 */
export function countdowns(g: Game, statuses: StatusTable): string[] {
  const out = statuses.filter((s) => s.ticks !== "never").map((s) => `the status ${s.id} wears off (${s.ticks})`);
  for (const cs of Object.values(g.content.cases)) for (const w of cs.waves) if (w.turn !== null) out.push(`${cs.id} brings a wave on turn ${String(w.turn)}`);
  return out;
}

describe("nothing counts down (L75)", () => {
  it("promise 38: no status lasts an announced number of turns, and no fight of the pack brings anyone on a turn's number", () => {
    expect(game.statuses).toBe(STATUSES);
    expect(STATUSES.map((s) => s.id)).toEqual([STATUS.dues, ...FOE_STATUSES.map((s) => s.id)]);
    expect(countdowns(game, STATUSES)).toEqual([]);
  });

  it("break: a status that wears off at a side's end, and a fight's wave on turn 3, caught by promise 38's reading", () => {
    const worn: StatusTable = [...STATUSES, { id: "dazed", behaviour: "dealsLess", ticks: "sideEnd", name: "Dazed" }];
    const [id, cs] = Object.entries(game.content.cases)[0]!;
    const waved: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [id]: { ...cs, waves: [{ enemies: [{ enemy: foe("trooper"), cast: null, ownStep: null }], turn: 3 }] } } } };
    expect(countdowns(waved, worn)).toEqual(["the status dazed wears off (sideEnd)", `${id} brings a wave on turn 3`]);
  });
});
