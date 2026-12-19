// The three-act fixture (fixtures.ts; the G2 fixtures unit, 2026-12-17): the pack's own runs never name it, a run on it
// keeps it through every step, Act 1 on it is the pack's, the later acts' plans meet the plan's rules, a boss but the
// last offers its trophies and a seam, Ruth is held from Act 2's middle room, and the front gate holds what a run walked
// past and ends it with Day One.

import { describe, expect, it } from "vitest";
import type { Action, EndingPanel, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, cloneState, createLog, finishEndedEncounters, gameForRun, makeMap, mapFaults, relicText, travel } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Log } from "../../../../packages/shell/src/game.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { HARD, LOOSE } from "../../content/fights.ts";
import { thingId } from "../../content/keys.ts";
import { engine } from "../engine.tsx";
import { ACTS_FIXTURE, FIXTURE, RUTH_HELD, atAct, fixtureRun, gameAt, gameOf, onFixture, putOnFixture, ruthHeld } from "../fixtures.ts";
import type { BeastEvent, BeastState } from "../shape.tsx";

// ---- helpers -------------------------------------------------------------------------------------------------------------

const SEEDS = Array.from({ length: 40 }, (_, i) => i);
const VARIANTS: readonly (string | null)[] = [null, ...engine.variants.map((v) => v.name)];

const events = (log: Log<BeastEvent> | readonly LogEntry[]): GameEvent[] =>
  (log as readonly LogEntry[]).flatMap((x): GameEvent[] => ("children" in x ? events(x.children) : [x as GameEvent]));

/** The engine's step by the first legal key whose action `pick` takes. */
function stepBy(s: BeastState, pick: (a: Action) => boolean): { readonly state: BeastState; readonly log: Log<BeastEvent>; readonly key: ActionKey } {
  const l = engine.legal(engine.observe(s)).find((x) => pick(x.action as Action));
  if (l === undefined) throw new Error(`no such action: ${engine.legal(engine.observe(s)).map((x) => x.key).join(" ")}`);
  const r = engine.step(s, l.key);
  if (!r.ok) throw new Error(`${l.key} was refused: ${r.reason}`);
  return { state: r.state, log: r.log, key: l.key };
}

/** The fight `s` is in, won at once as the core closes a won fight (its rewards, or the run's end), with what that told. */
function won(s: GameState): { readonly state: GameState; readonly events: GameEvent[] } {
  const state = cloneState(s);
  if (state.screen.screen !== "encounter") throw new Error(`not in a fight: ${state.screen.screen}`);
  state.screen.enc.outcome = "victory";
  const log = createLog(true);
  finishEndedEncounters({ game: gameOf(state), state, log });
  return { state, events: events(log.take()) };
}

/** Every reward left or skipped, step by step, until the page is not a reward's: with every step's events. */
function leaveRewards(s: BeastState): { readonly state: BeastState; readonly events: GameEvent[] } {
  let state = s;
  const told: GameEvent[] = [];
  while (state.screen.screen === "reward") {
    const r = stepBy(state, (a) => a.t === "leaveRelic" || a.t === "skipCard");
    told.push(...events(r.log));
    state = r.state;
  }
  return { state, events: told };
}

/** `s` (on its act's plan) stood on the stop before `row` that leads to it, and gone on to `row`'s stop `pick` as the core travels. */
function onStop(s: GameState, row: number, pick: (kind: string) => boolean = () => true): GameState {
  const out = cloneState(s);
  const map = out.run.map!;
  const to = map.stops.find((x) => x.row === row && pick(x.kind));
  if (to === undefined) throw new Error(`no stop of row ${row} to go to`);
  const from = map.stops.find((x) => x.row === row - 1 && x.to.includes(to.id))!;
  delete map.scenes;
  map.at = from.id;
  map.taken.push(from.id);
  out.run.day = row + 1;
  out.screen = { screen: "board" };
  travel({ game: gameOf(out), state: out, log: createLog(false) }, to.id);
  return out;
}

/** `s` in its act's last fight, as the core enters it from the row before it. */
const atLast = (s: GameState): GameState => onStop(s, game.content.map!.rows, (k) => k === LAST_STOP);

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

const panelsOf = (es: readonly GameEvent[], e: "actEnded" | "actStarted" | "ending"): readonly EndingPanel[] => {
  const x = es.find((y) => y.e === e) as { readonly panels: readonly EndingPanel[] } | undefined;
  if (x === undefined) throw new Error(`no ${e} was told`);
  return x.panels;
};

/** A scene's lines as the bible writes them, in order. */
const linesOf = (key: string): string[] => story.scenes.find((s) => s.key === key)!.lines!.map((l) => l.text);
const saidIn = (panels: readonly EndingPanel[]): string[] => panels.flatMap((p) => p.lines.map((l) => l.says));

// ---- the pack's own runs ------------------------------------------------------------------------------------------------------

describe("the pack's own runs", () => {
  it("never name the fixture: no new run, and no step of one, carries its flag or meets its content", () => {
    for (const variant of VARIANTS)
      for (const difficulty of ["regular", "hard"] as const)
        for (const seed of [1, 2, 3]) {
          let s = engine.newRun({ seed, difficulty, variant }, engine.profiles.fresh);
          for (let i = 0; i < 30 && s.screen.screen !== "over"; i++) {
            expect(onFixture(s.run)).toBe(false);
            expect(gameOf(s)).toBe(gameForRun(game, s.run));
            const legal = engine.legal(engine.observe(s));
            const r = engine.step(s, legal[(seed + i) % legal.length]!.key);
            if (!r.ok) throw new Error(r.reason);
            s = r.state;
          }
          expect(s.run.flags).not.toContain(ACTS_FIXTURE);
        }
    for (const id of [FIXTURE.cases.director, FIXTURE.cases.gate]) expect(game.content.cases[id]).toBeUndefined();
    // The fixture holds no trophy of its own since A3 wrote the pool's boss trophies (2026-12-18): its relics are the pack's.
    expect(Object.keys(gameAt({ run: { flags: [ACTS_FIXTURE] } }).content.relics)).toEqual(Object.keys(game.content.relics));
    expect(game.content.flags[ACTS_FIXTURE]).toBeUndefined();
  });

  it("are read against the pack, by state and by observation, under each tuning", () => {
    for (const variant of VARIANTS) {
      const s = engine.newRun({ seed: 4, difficulty: "regular", variant }, engine.profiles.fresh);
      expect(gameOf(s)).toBe(gameForRun(game, s.run));
      expect(gameAt(engine.observe(s))).toBe(gameForRun(game, s.run));
    }
    expect(gameAt(null)).toBe(game);
  });
});

// ---- a run on the fixture -------------------------------------------------------------------------------------------------------

describe("a run on the fixture", () => {
  it("is the engine's new run with the fixture's flag, its content hash the pack's", () => {
    for (const variant of VARIANTS) {
      const fx = fixtureRun({ seed: 9, difficulty: "hard", variant });
      const pack = engine.newRun({ seed: 9, difficulty: "hard", variant }, engine.profiles.fresh);
      expect(fx.run.flags).toContain(ACTS_FIXTURE);
      expect({ ...fx, run: { ...fx.run, flags: fx.run.flags.filter((f) => f !== ACTS_FIXTURE) } }).toEqual(pack);
      expect(fixtureRun({ seed: 9, difficulty: "hard", variant })).toEqual(fx);
      // One game for each tuning, read the same by state and by observation.
      expect(gameOf(fx)).toBe(gameOf(cloneState(fx)));
      expect(gameAt(engine.observe(fx))).toBe(gameOf(fx));
      expect(gameOf(fx).content.acts.map((a) => a.act)).toEqual([1, 2, 3]);
    }
  });

  it("keeps the flag through every step", () => {
    let s = fixtureRun({ seed: 5, difficulty: "regular", variant: null });
    for (let i = 0; i < 40 && s.screen.screen !== "over"; i++) {
      const legal = engine.legal(engine.observe(s));
      const r = engine.step(s, legal[i % legal.length]!.key);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
      expect(onFixture(s.run)).toBe(true);
    }
  });

  it("is put on from a pack state in Act 1, the same state with its flag, and only there", () => {
    const s = engine.newRun({ seed: 6, difficulty: "regular", variant: null }, engine.profiles.fresh);
    const on = putOnFixture(s);
    expect(on.run.flags).toEqual([...s.run.flags, ACTS_FIXTURE]);
    expect(putOnFixture(on)).toEqual(on);
    expect(s.run.flags).not.toContain(ACTS_FIXTURE);
    expect(() => putOnFixture(atAct(on, 2))).toThrow();
    expect(() => atAct(s, 2)).toThrow();
  });
});

// ---- the plans -----------------------------------------------------------------------------------------------------------------

describe("the plans", () => {
  it("of Act 1 are the pack's, seed for seed", () => {
    const fx = gameOf(fixtureRun({ seed: 1, difficulty: "regular", variant: null }));
    for (const seed of SEEDS) {
      const run = fixtureRun({ seed, difficulty: "regular", variant: null }).run;
      expect(makeMap(fx, run, 1)).toEqual(makeMap(game, run, 1));
    }
  });

  it("of Acts 2 and 3 keep the plan's rules on every seed, each stop of a kind dealt as he enters finding a room of its row", () => {
    const fx = gameOf(fixtureRun({ seed: 1, difficulty: "regular", variant: null }));
    for (const act of [2, 3] as const)
      for (const seed of SEEDS) {
        const map = makeMap(fx, fixtureRun({ seed, difficulty: "regular", variant: null }).run, act);
        expect([act, seed, mapFaults(fx, map)]).toEqual([act, seed, []]);
        for (const s of map.stops) if (s.case !== null) expect(fx.content.cases[s.case]!.act).toBe(act);
      }
  });

  it("name every room once, so a stop walked past is read by its name (behind.ts), and hold every room of the bible's later acts", () => {
    const fx = gameOf(fixtureRun({ seed: 1, difficulty: "regular", variant: null }));
    const names = Object.values(fx.content.cases).map((c) => c.name);
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
    const rooms = story.scenes.filter((s) => s.act > 1 && ["cold-open", "midpoint", "late", "boss", "pool", "elite", "follow-up"].includes(s.slot));
    for (const s of rooms) expect([s.key, Object.values(fx.content.cases).find((c) => c.name === s.title)?.act]).toEqual([s.key, s.act]);
  });

  it("of a later act open on its cold open, its row scenes the bible's, its health and deck kept", () => {
    const s0 = fixtureRun({ seed: 2, difficulty: "regular", variant: null });
    for (const act of [2, 3] as const) {
      const s = atAct(s0, act);
      expect(s.run.act).toBe(act);
      expect(s.run.map!.act).toBe(act);
      expect(s.run.hp).toBe(s0.run.hp);
      expect(s.run.deck).toEqual(s0.run.deck);
      expect(gameOf(s).content.acts[act - 1]!.coldOpens).toContain(encOf(s).caseId);
      const homes = story.scenes.filter((x) => x.act === act && x.day > 0 && x.day < 1 && x.slot !== "cutscene").map((x) => x.key);
      expect(s.run.map!.scenes).toEqual(homes);
      // The page reads the act's own words: the act's name and its rooms.
      const o = engine.observe(s);
      expect(gameAt(o).content.acts.find((a) => a.act === act)!.name).toBe(act === 2 ? "The Offices" : "The Yard");
    }
  });
});

// ---- a boss but the last ------------------------------------------------------------------------------------------------------

describe("Act 1's boss beaten on the fixture", () => {
  const boss = atLast(fixtureRun({ seed: 3, difficulty: "regular", variant: null }));

  // A3 (2026-12-18; ask A3-r2-client-moved item 3): the pool's own boss trophies stand where the fixture's three stood in,
  // so the room offers three of the pack's boss trophies, drawn by the run, where it offered the fixture's three.
  it("offers three of the pack's boss trophies, each taken by its own key, and a leave", () => {
    expect(encOf(boss).caseId).toBe(game.content.acts[0].boss.fallback);
    const { state } = won(boss);
    const o = engine.observe(state);
    const relics = engine.legal(o).flatMap((l) => ((l.action as Action).t === "takeRelic" ? [(l.action as Extract<Action, { t: "takeRelic" }>).relic] : []));
    expect(new Set(relics).size).toBe(3);
    for (const id of relics) expect([id, game.content.relics[id]?.rarity]).toEqual([id, "boss"]);
    expect(engine.legal(o).some((l) => (l.action as Action).t === "leaveRelic")).toBe(true);
    // Each says what it does, in its own words, as an offer prints them (core `relicText`).
    for (const id of relics) expect(relicText({ game: gameOf(state), combat: null }, gameOf(state).content.relics[id]!)).toMatch(/^[A-Z].*\.$/);
  });

  it("is followed by a seam: Act 1's closing, then Act 2's card and opening, with their pictures, and Act 2's plan", () => {
    const { state, events: told } = leaveRewards(won(boss).state);
    expect(saidIn(panelsOf(told, "actEnded"))).toEqual(linesOf("a1-close"));
    expect(panelsOf(told, "actEnded").every((p) => p.panel === "scene/a1-close")).toBe(true);
    const started = told.find((e) => e.e === "actStarted") as Extract<GameEvent, { e: "actStarted" }>;
    expect([started.act, started.name]).toEqual([2, "The Offices"]);
    expect(saidIn(started.panels)).toEqual(linesOf("a2-open"));
    expect(state.run.act).toBe(2);
    expect(state.run.map!.act).toBe(2);
    expect(state.screen.screen).not.toBe("over");
  });

  it("on the pack ends the run, as before", () => {
    const pack = cloneState(boss);
    pack.run.flags = pack.run.flags.filter((f) => f !== ACTS_FIXTURE);
    expect(won(pack).state.screen).toEqual({ screen: "over", result: "won" });
  });
});

// ---- Ruth held ---------------------------------------------------------------------------------------------------------------

describe("Ruth", () => {
  it("is held in Act 2 once its middle room is won, and not before it nor in Act 3", () => {
    const act2 = atAct(fixtureRun({ seed: 4, difficulty: "regular", variant: null }), 2);
    expect(ruthHeld(engine.observe(act2))).toBe(false);
    const middle = onStop(act2, 5);
    expect(gameOf(middle).content.cases[encOf(middle).caseId]!.name).toBe("Held");
    expect(ruthHeld(engine.observe(middle))).toBe(false);
    const after = won(middle).state;
    expect(after.run.flags).toContain(RUTH_HELD);
    expect(ruthHeld(engine.observe(after))).toBe(true);
    expect(ruthHeld(engine.observe(atAct(after, 3)))).toBe(false);
  });
});

// ---- the front gate ----------------------------------------------------------------------------------------------------------

describe("the front gate", () => {
  it("holds SCP-3125 and the thing of each Hard room walked past, by the flag its room set", () => {
    const s0 = fixtureRun({ seed: 7, difficulty: "regular", variant: null });
    for (const walked of [0, 2, 5]) {
      const gate = atLast(atAct(s0, 3, walked));
      expect(encOf(gate).caseId).toBe(FIXTURE.cases.gate);
      const things = encOf(gate).enemies.map((e) => e.enemy as string);
      expect(things[0]).toBe(FIXTURE.enemies.scp3125);
      expect(things.length).toBe(1 + walked);
    }
    // Act 1's first two Hard rooms walked past: their own things wait there.
    const two = atAct(s0, 3, 2);
    expect(HARD.slice(0, 2).every((c) => two.run.flags.includes(LOOSE[c]!))).toBe(true);
    expect(encOf(atLast(two)).enemies.slice(1).map((e) => e.enemy)).toEqual(HARD.slice(0, 2).map((c) => game.content.cases[c]!.enemies[0]!.enemy));
    expect(thingId("eyes")).toBe(game.content.cases[HARD[0]!]!.enemies[0]!.enemy);
  });

  it("is come to from the Rest row by way of the room by the gatehouse, its scene shown over the fight", () => {
    const rows = game.content.map!.rows;
    const rest = onStop(atAct(fixtureRun({ seed: 6, difficulty: "regular", variant: null }), 3, 1), rows - 1);
    const slept = stepBy(rest, (a) => a.t === "offDuty" && a.what === "rest").state;
    expect(encOf(slept).caseId).toBe(FIXTURE.cases.gate);
    expect(slept.run.map!.scenes).toEqual(["a3-room"]);
  });

  it("won ends the run, with Day One's pictures", () => {
    const gate = atLast(atAct(fixtureRun({ seed: 8, difficulty: "hard", variant: null }), 3, 2));
    const { state, events: told } = won(gate);
    expect(state.screen).toEqual({ screen: "over", result: "won" });
    expect(saidIn(panelsOf(told, "ending"))).toEqual(linesOf("a3-end"));
    expect(told.some((e) => e.e === "runEnded" && e.result === "won")).toBe(true);
  });
});
