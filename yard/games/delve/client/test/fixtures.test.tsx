// Delve's fixtures (fixtures.ts; the G2 fixtures unit, 2026-12-12): content a scripted frame stands in for until the
// pack holds it. The keepsakes are offered on the run's own reward pages, in the core's shape, so each take and leave
// is the core's legal action and steps as one; the run bar holds them; a pool piece's fight opens under its line. The
// pack itself is never changed, and a state on a fixture is played against the fixture's game under any tuning.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState, StopKind } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { FIXTURES, KEEPSAKES, PIECE, fixtureGame, gameOf, holdKeepsakes, offerKeepsakes, withFixture } from "../fixtures.ts";
import type { DelveState } from "../shape.tsx";
import { pastFirstChoice } from "./first-fight.tsx";

const start = (seed: number, variant: string | null = null): DelveState => engine.newRun({ seed, difficulty: "regular", variant }, engine.profiles.fresh);

function press(s: DelveState, key: ActionKey): DelveState {
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  return r.state;
}

/** The key of the pack's action `t` offered now, and of the one that answers it with `relic` where it names one. */
function keyOf(s: DelveState, t: string, relic?: string): ActionKey {
  const l = engine.observe(s).legal.find((x) => x.action.t === "inner" && x.action.action.t === t && (relic === undefined || (x.action.action as { relic?: string }).relic === relic));
  if (l === undefined) throw new Error(`no ${t} is offered on ${s.inner.screen.screen}`);
  return l.key;
}

const answers = (s: DelveState) => engine.observe(s).legal.flatMap((l) => (l.action.t === "inner" && (l.action.action.t === "takeRelic" || l.action.action.t === "leaveRelic") ? [l.action.action.t] : []));

/** Wren's health raised, so a walk to the act's end is never lost: what is read here is the pages, not the fights. */
const tough = (s: DelveState): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: 999, maxHp: 999 } } });

const kindOf = (inner: GameState, stop: string): StopKind => inner.run.map?.stops.find((x) => x.id === stop)?.kind ?? "";
const tierOf = (inner: GameState) => (inner.run.lastEncounter === null ? null : (game.content.cases[inner.run.lastEncounter.case]?.tier ?? null));

/** The reward pages of Act 1 a walk meets: the first fight's, a harder fight's, the bench's and the boss's, and a run page. */
type Pages = { fight?: DelveState; elite?: DelveState; bench?: DelveState; boss?: DelveState; board?: DelveState };

/**
 * Act 1 walked on the client's engine: each fight by the sim's player with Wren's health raised, the harder way, then the
 * bench, then any fight taken where the map offers them (never the trader), each reward's card left.
 */
function walk(seed: number): Pages {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  const got: Pages = {};
  let s = tough(pastFirstChoice(start(seed)));
  let at: StopKind = "";
  for (let i = 0; i < 4000 && got.boss === undefined; i++) {
    const screen = s.inner.screen.screen;
    if (screen === "encounter") {
      for (const k of player.next(s)) s = press(s, k);
      continue;
    }
    if (screen === "reward") {
      // The pack's own keepsake choice first (A3 r1's pool: a harder fight's and a boss's, which have no leave), so each
      // page kept is the reward on its card, where a fixture's offer stands before the card as the core orders them.
      if (answers(s).includes("takeRelic")) {
        s = press(s, keyOf(s, "takeRelic"));
        continue;
      }
      if (at === "bench") got.bench ??= s;
      else {
        const tier = tierOf(s.inner);
        if (tier === "normal") got.fight ??= s;
        if (tier === "elite") got.elite ??= s;
        if (tier === "boss") got.boss ??= s;
      }
      if (got.boss === undefined) s = press(s, keyOf(s, "skipCard"));
      continue;
    }
    if (screen === "fence") {
      s = press(s, keyOf(s, "leaveFence"));
      continue;
    }
    if (screen !== "board") throw new Error(`the walk came to ${screen}`);
    got.board ??= s;
    const ways = engine.observe(s).legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [{ key: l.key, kind: kindOf(s.inner, l.action.action.stop) }] : []));
    const want = (k: StopKind) => ways.find((w) => w.kind === k);
    const way = (got.elite === undefined ? want("vein") : undefined) ?? (got.bench === undefined ? want("bench") : undefined) ?? ways.find((w) => w.kind !== "door" && w.kind !== "bench") ?? ways[0];
    if (way === undefined) throw new Error("the run page offers no way on");
    at = way.kind;
    s = tough(press(s, way.key));
  }
  return got;
}

/** The first walk of seeds 1 to 20 that meets every page: a map may hold its harder way or the bench off the route taken. */
const ACT1: Pages = (() => {
  for (let seed = 1; seed <= 20; seed++) {
    const got = walk(seed);
    if (got.fight !== undefined && got.elite !== undefined && got.bench !== undefined && got.boss !== undefined) return got;
  }
  return {};
})();

describe("the fixtures' games", () => {
  it("leave the pack as it is: no fixture is the pack itself, and a fixture's game is one object a base", () => {
    expect(fixtureGame(undefined)).toBe(game);
    for (const id of Object.keys(FIXTURES) as (keyof typeof FIXTURES)[]) {
      expect(fixtureGame(id)).toBe(fixtureGame(id));
      expect(fixtureGame(id)).not.toBe(game);
    }
    // The pack's own keepsakes (A3 r1's pool) are none of the fixture's, and the fixture's game holds both.
    expect(Object.keys(game.content.relics).filter((id) => (KEEPSAKES as readonly string[]).includes(id))).toEqual([]);
    expect(game.content.cases[PIECE.case]!.opening).toBeNull();
    expect(Object.keys(fixtureGame("keepsakes").content.relics).sort()).toEqual([...Object.keys(game.content.relics), ...KEEPSAKES].sort());
    expect(fixtureGame("piece").content.cases[PIECE.case]!.opening?.says).toBe(PIECE.says);
  });

  it("name each keepsake and say what it does, in a line said over the stage at most 12 words for the piece", () => {
    const relics = fixtureGame("keepsakes").content.relics;
    for (const id of KEEPSAKES) {
      const r = relics[id]!;
      expect(r.name.length, id).toBeGreaterThan(0);
      expect(r.says ?? "", id).not.toBe("");
    }
    expect(new Set(KEEPSAKES.map((id) => relics[id]!.name)).size).toBe(KEEPSAKES.length);
    // Core's `Line`: a line of story said over the picture holds at most 12 words (lint 20), as the shell's caption does.
    expect(PIECE.says.split(/\s+/).length).toBeLessThanOrEqual(12);
  });

  // A named tuning is made from the pack as written (core tunings.ts withNamedTuning): a fixture added before the tuning
  // was dropped by it, so a fixture state of a run under any tuning but the default named keepsakes its game lacked.
  it("hold under a named tuning: a run on one observes the keepsakes it holds", () => {
    const variant = engine.variants.find((v) => !v.isDefault);
    expect(variant).toBeDefined();
    const s = holdKeepsakes(pastFirstChoice(start(5, variant!.name)), KEEPSAKES.length);
    expect(s.inner.run.tuning).toBe(variant!.name);
    expect(Object.keys(gameOf(s).content.relics).sort()).toEqual([...Object.keys(game.content.relics), ...KEEPSAKES].sort());
    expect(engine.observe(s).inner.run.relics.map((r) => r.relic)).toEqual([...KEEPSAKES]);
  });
});

describe("the keepsakes on the run's own pages", () => {
  it("the walk meets every page a keepsake is offered on", () => {
    for (const page of ["fight", "elite", "bench", "boss", "board"] as const) expect(ACT1[page], page).toBeDefined();
  });

  it("a harder fight's reward offers two before its card; one is taken, and the card's choice comes next", () => {
    // What the run holds as it comes to the page: the pack's own keepsake of this fight (A3 r1's pool), taken on the walk.
    const own = [...ACT1.elite!.inner.run.relics];
    const ownNames = engine.observe(ACT1.elite!).inner.run.relics.map((r) => r.name);
    const s = offerKeepsakes(ACT1.elite!, "eliteRelic", 2);
    expect(s.fixture).toBe("keepsakes");
    const page = engine.observe(s).inner.screen;
    if (page.view !== "reward") throw new Error(page.view);
    expect(page.choice.choice).toBe("eliteRelic");
    const shown = page.choice.choice === "card" ? [] : page.choice.options;
    expect(shown.map((r) => r.relic)).toHaveLength(2);
    for (const r of shown) expect(r.text).toBe(fixtureGame("keepsakes").content.relics[r.relic]!.says);
    expect(answers(s)).toEqual(["takeRelic", "takeRelic"]);
    const taken = press(s, keyOf(s, "takeRelic", shown[1]!.relic));
    expect(taken.fixture).toBe("keepsakes");
    expect(taken.inner.run.relics).toEqual([...own, shown[1]!.relic]);
    expect(engine.observe(taken).inner.run.relics.map((r) => r.name)).toEqual([...ownNames, shown[1]!.name]);
    const next = engine.observe(taken).inner.screen;
    expect(next.view === "reward" && next.choice.choice).toBe("card");
    // The page it was built on is the run's own, unchanged.
    expect(ACT1.elite!.fixture).toBeUndefined();
    expect(ACT1.elite!.inner.run.relics).toEqual(own);
    expect(own.filter((id) => KEEPSAKES.includes(id))).toEqual([]);
  });

  it("a boss's reward offers one of three, each lifting a road; one is taken", () => {
    const s = offerKeepsakes(ACT1.boss!, "bossRelic", 3);
    const page = engine.observe(s).inner.screen;
    if (page.view !== "reward" || page.choice.choice !== "bossRelic") throw new Error("no boss's keepsakes");
    expect(page.choice.options).toHaveLength(3);
    const first = page.choice.options[0]!.relic;
    expect(press(s, keyOf(s, "takeRelic", first)).inner.run.relics).toEqual([...ACT1.boss!.inner.run.relics, first]);
  });

  it("a find at a stop is taken or left, and the stop's own choice comes after it", () => {
    const s = offerKeepsakes(ACT1.bench!, "prizeRelic", 1);
    expect(answers(s)).toEqual(["takeRelic", "leaveRelic"]);
    const left = press(s, keyOf(s, "leaveRelic"));
    expect(left.inner.run.relics).toEqual(ACT1.bench!.inner.run.relics);
    expect(left.fixture).toBe("keepsakes");
    expect(JSON.stringify(left.inner.screen)).toBe(JSON.stringify(ACT1.bench!.inner.screen));
    const relic = s.inner.screen.screen === "reward" && s.inner.screen.queue[0]!.choice !== "card" ? s.inner.screen.queue[0]!.options[0]! : null;
    expect(press(s, keyOf(s, "takeRelic")).inner.run.relics).toEqual([...ACT1.bench!.inner.run.relics, relic]);
  });

  it("is refused where the core would not offer it, and where the page would hold one choice", () => {
    expect(() => offerKeepsakes(ACT1.fight!, "eliteRelic", 2)).toThrow(/after elite/);
    expect(() => offerKeepsakes(ACT1.elite!, "bossRelic", 3)).toThrow(/after boss/);
    expect(() => offerKeepsakes(ACT1.boss!, "prizeRelic", 1)).toThrow(/after prize/);
    expect(() => offerKeepsakes(ACT1.board!, "prizeRelic", 1)).toThrow(/not on board/);
    expect(() => offerKeepsakes(start(2), "eliteRelic", 2)).toThrow(/not on opening/);
    // A boss's or a harder fight's has no leave in the core (ask G2-keepsake-leave): one keepsake alone is no choice.
    expect(() => offerKeepsakes(ACT1.elite!, "eliteRelic", 1)).toThrow(/one choice/);
    expect(() => offerKeepsakes(ACT1.boss!, "bossRelic", 4)).toThrow(/offers 1 to 3/);
  });

  it("the run bar holds every keepsake, named and said, with the run otherwise as it was", () => {
    const s = holdKeepsakes(ACT1.board!, KEEPSAKES.length);
    const held = engine.observe(s).inner.run.relics;
    expect(held.map((r) => r.relic)).toEqual([...KEEPSAKES]);
    for (const r of held) expect(r.text, r.relic).toBe(fixtureGame("keepsakes").content.relics[r.relic]!.says);
    expect(JSON.stringify({ ...s.inner, run: { ...s.inner.run, relics: [] } })).toBe(JSON.stringify(ACT1.board!.inner));
    expect(() => holdKeepsakes(withFixture(ACT1.board!, "piece"), 1)).toThrow(/piece fixture/);
  });
});

describe("the piece", () => {
  it("opens its fight under its line, said over the stage, where the pack's own fight opens with none", () => {
    // A run page whose ways on hold the piece's fight: the map binds its fights as it is made (core run/map.ts).
    let found: { readonly s: DelveState; readonly key: ActionKey } | null = null;
    for (let seed = 1; seed <= 60 && found === null; seed++) {
      const board = walkToBoard(seed);
      const way = engine.observe(board).legal.find((l) => l.action.t === "inner" && l.action.action.t === "travel" && board.inner.run.map!.stops.find((x) => x.id === (l.action as { action: { stop: string } }).action.stop)?.case === PIECE.case);
      if (way !== undefined) found = { s: board, key: way.key };
    }
    if (found === null) throw new Error(`no run page of seeds 1 to 60 offers ${PIECE.case}`);
    const line = (s: DelveState) => {
      const e = engine.observe(s).inner.screen;
      return e.view === "encounter" ? e.stage.line : "no fight";
    };
    const plain = press(found.s, found.key);
    expect(line(plain)).toBeNull();
    const piece = press(withFixture(found.s, "piece"), found.key);
    expect(piece.fixture).toBe("piece");
    expect(line(piece)).toMatchObject({ says: PIECE.says });
    expect((piece.inner.screen.screen === "encounter" && piece.inner.screen.enc.caseId) as CaseId | false).toBe(PIECE.case);
  });
});

/** The run page after the run's first fight, won by the sim's player, its card left. */
function walkToBoard(seed: number): DelveState {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  let s = tough(pastFirstChoice(start(seed)));
  for (let i = 0; i < 400 && s.inner.screen.screen === "encounter"; i++) for (const k of player.next(s)) s = press(s, k);
  if (s.inner.screen.screen !== "reward") throw new Error(`the first fight ended on ${s.inner.screen.screen}`);
  s = press(s, keyOf(s, "skipCard"));
  if (s.inner.screen.screen !== "board") throw new Error(`the first reward went on to ${s.inner.screen.screen}`);
  return s;
}

// Regression (G2 r1 p1, looker-first-timer F7): the keepsakes' words leaned on terms the player had never been shown:
// "Spikes' rings never go on to the act's count.", "Your first stone edge each fight counts as worked."
describe("the keepsakes' words", () => {
  it("use the words the game shows a player: every term a card's name or one of the game's words", () => {
    const pack = fixtureGame("keepsakes");
    const cards = Object.values(pack.content.cards).map((c) => c.name.toLowerCase());
    const words = Object.keys(client.words.keywords ?? {}).map((k) => k.toLowerCase());
    for (const id of KEEPSAKES) {
      const says = String(pack.content.relics[id]?.says ?? "");
      expect(says.length, String(id)).toBeGreaterThan(10);
      expect(says, String(id)).not.toMatch(/\b(ring|rings|count|worked|edge)\b/i);
      // Each capitalised term past a sentence's first word names a card or a word the game explains.
      for (const m of says.matchAll(/(?<=\S )([A-Z][a-z]+(?: [A-Z][a-z]+)*)/g)) expect([...cards, ...words].some((n) => n.startsWith(m[1]!.toLowerCase())), `${String(id)}: ${m[1]}`).toBe(true);
    }
  });
});
