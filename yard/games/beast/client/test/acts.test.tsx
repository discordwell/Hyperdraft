// The pack's three acts as the client plays them (acts.ts; A4 r1, the integrator, 2026-12-19; G2's fixture tests,
// carried from the fixture to the pack): a run is read against the pack under its tuning, a state moved to a later act's
// start opens on its cold open, the later acts' plans meet the plan's rules and name every room once, a boss but the
// last offers its trophies and a seam, Ruth is held from Act 2's middle room, and the front gate queues what a run walked
// past and ends it with Day One. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/acts.test.tsx

import { describe, expect, it } from "vitest";
import type { Action, CaseId, EndingPanel, GameEvent, GameState, LogEntry, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, cloneState, createLog, finishEndedEncounters, gameForRun, makeMap, mapFaults, panelsOf as corePanelsOf, relicText, travel } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Log } from "../../../../packages/shell/src/game.ts";
import { story } from "../../bible/story.ts";
import { SHUT_IN, pieceCaseId } from "../../content/act1/index.ts";
import { SHUT_IN as SHUT_IN_TWO } from "../../content/act2/index.ts";
import { HARD, KINDS, LOOSE } from "../../content/fights.ts";
import { O5 } from "../../content/her-name.ts";
import { game } from "../../content/index.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { CageState } from "../../mechanics/types.ts";
import { BOSSES_LATER, RUTH_HELD, atAct, endsOn, gameAt, gameOf, packRun, ruthHeld } from "../acts.ts";
import { engine } from "../engine.tsx";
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

/** The cage's state in a fight: its things waiting at the front gate among it. */
const cageIn = (s: GameState): CageState => encOf(s).mech![CAGE] as unknown as CageState;

const panelsOf = (es: readonly GameEvent[], e: "actEnded" | "actStarted" | "ending"): readonly EndingPanel[] => {
  const x = es.find((y) => y.e === e) as { readonly panels: readonly EndingPanel[] } | undefined;
  if (x === undefined) throw new Error(`no ${e} was told`);
  return x.panels;
};

/** A scene's lines as the bible writes them, in order. */
const linesOf = (key: string): string[] => story.scenes.find((s) => s.key === key)!.lines!.map((l) => l.text);
const saidIn = (panels: readonly EndingPanel[]): string[] => panels.flatMap((p) => p.lines.map((l) => l.says));

// ---- the game a run is read against ------------------------------------------------------------------------------------

describe("a run of the pack", () => {
  it("is read against the pack, by state and by observation, under each tuning, one game for each", () => {
    for (const variant of VARIANTS) {
      const s = packRun({ seed: 4, difficulty: "regular", variant });
      expect(s).toEqual(engine.newRun({ seed: 4, difficulty: "regular", variant }, engine.profiles.fresh));
      expect(gameOf(s)).toBe(gameForRun(game, s.run));
      expect(gameOf(s)).toBe(gameOf(cloneState(s)));
      expect(gameAt(engine.observe(s))).toBe(gameOf(s));
      expect(gameOf(s).content.acts.map((a) => a.act)).toEqual([1, 2, 3]);
    }
    expect(gameAt(null)).toBe(game);
  });

  it("names the later acts' bosses by the pack's own ids", () => {
    expect(game.content.acts[1]!.boss.fallback).toBe(BOSSES_LATER.cases.director);
    expect(game.content.acts[2]!.boss.fallback).toBe(BOSSES_LATER.cases.gate);
    expect(game.content.cases[BOSSES_LATER.cases.director]!.enemies.map((e) => e.enemy)).toContain(BOSSES_LATER.enemies.director);
    // A4 r3 (LN696): the gate's fight opens on the Doorman alone; SCP-3125 is behind its room's door (LN697).
    expect(game.content.cases[BOSSES_LATER.cases.gate]!.enemies.map((e) => e.enemy)).toEqual([BOSSES_LATER.enemies.doorman]);
    expect(game.content.enemies[BOSSES_LATER.enemies.scp3125]).toBeDefined();
  });
});

// ---- the plans -----------------------------------------------------------------------------------------------------------------

describe("the plans", () => {
  it("of Acts 2 and 3 keep the plan's rules on every seed, each stop of its act's rooms", () => {
    for (const act of [2, 3] as const)
      for (const seed of SEEDS) {
        const map = makeMap(game, { ...packRun({ seed, difficulty: "regular", variant: null }).run, act }, act);
        expect([act, seed, mapFaults(game, map)]).toEqual([act, seed, []]);
        for (const s of map.stops) if (s.case !== null) expect(game.content.cases[s.case]!.act).toBe(act);
      }
  });

  it("name every room of an act once, so a stop walked past is read by its name (behind.ts), and hold every room of the bible's later acts", () => {
    for (const act of [1, 2, 3]) {
      const names = Object.values(game.content.cases)
        .filter((c) => c.act === act)
        .map((c) => c.name);
      expect(names.filter((n, i) => names.indexOf(n) !== i), `act ${act}`).toEqual([]);
    }
    const rooms = story.scenes.filter((s) => s.act > 1 && ["cold-open", "midpoint", "late", "boss", "pool", "elite", "follow-up"].includes(s.slot));
    for (const s of rooms) expect([s.key, Object.values(game.content.cases).find((c) => c.name === s.title && c.act === s.act)?.act]).toEqual([s.key, s.act]);
  });

  it("of a later act open on its cold open, its first row's scenes, its health and deck kept", () => {
    const s0 = packRun({ seed: 2, difficulty: "regular", variant: null });
    for (const act of [2, 3] as const) {
      const s = atAct(s0, act);
      expect(s.run.act).toBe(act);
      expect(s.run.map!.act).toBe(act);
      expect(s.run.hp).toBe(s0.run.hp);
      expect(s.run.deck).toEqual(s0.run.deck);
      expect(gameOf(s).content.acts[act - 1]!.coldOpens).toContain(encOf(s).caseId);
      const first = (game.content.map!.scenes ?? []).filter((x) => x.act === act && x.row === 0).map((x) => x.id);
      expect(first).toEqual(act === 3 ? ["a3-home"] : []);
      expect(s.run.map!.scenes ?? []).toEqual(first);
      // The page reads the act's own words: the act's name and its rooms.
      const o = engine.observe(s);
      expect(gameAt(o).content.acts.find((a) => a.act === act)!.name).toBe(act === 2 ? "The Offices" : "The Yard");
    }
  });
});

// ---- a boss but the last ------------------------------------------------------------------------------------------------------

describe("Act 1's boss beaten", () => {
  const first = packRun({ seed: 3, difficulty: "regular", variant: null });
  endsOn(first.run, 1, game.content.acts[0].boss.fallback);
  const boss = atLast(first);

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

  it("closes the act with whom the run shut in in the cage", () => {
    for (const [case_, picture] of [[game.content.acts[0].boss.fallback, "scene/a1-close"], ...Object.entries(SHUT_IN).map(([key, x]) => [pieceCaseId({ key }), x!.panel] as const)] as const) {
      const s = packRun({ seed: 3, difficulty: "regular", variant: null });
      endsOn(s.run, 1, case_);
      const told = leaveRewards(won(atLast(s)).state).events.find((e) => e.e === "actEnded") as Extract<GameEvent, { e: "actEnded" }>;
      expect(new Set(told.panels.map((p) => p.panel))).toEqual(new Set([picture]));
    }
  });

  // Regression (2026-12-24, the bosses beaten one after another): the Grey Man stood at his bars and spoke as Act 3 began
  // in a run that had shut in SCP-939 and never met him.
  it("leaves the Grey Man in the block as Act 3 begins only where it was him", () => {
    const home = game.content.map!.scenes!.find((x) => x.id === "a3-home")!;
    const shows = (flags: readonly string[]) => corePanelsOf(game, { flags, kit: [] } as unknown as RunState, home.panels).map((p) => p.panel);
    expect(shows([])).toEqual(["scene/a3-home"]);
    for (const x of Object.values(SHUT_IN)) expect(shows([x!.flag])).toEqual([]);
  });

  it("is followed by a seam: Act 1's closing, then Act 2's card alone, and Act 2's plan", () => {
    const { state, events: told } = leaveRewards(won(boss).state);
    expect(saidIn(panelsOf(told, "actEnded"))).toEqual(linesOf("a1-close"));
    const started = told.find((e) => e.e === "actStarted") as Extract<GameEvent, { e: "actStarted" }>;
    expect([started.act, started.name]).toEqual([2, "The Offices"]);
    expect(saidIn(started.panels)).toEqual([]);
    expect(state.run.act).toBe(2);
    expect(state.run.map!.act).toBe(2);
    expect(state.screen.screen).not.toBe("over");
  });
});

// 2026-12-24: Act 2 ends on one of two bosses.
describe("Act 2's boss beaten", () => {
  const closes = (boss: CaseId) => {
    const s = atAct(packRun({ seed: 3, difficulty: "regular", variant: null }), 2);
    endsOn(s.run, 2, boss);
    return panelsOf(leaveRewards(won(atLast(s)).state).events, "actEnded");
  };
  it("closes the act with whom the run shut in in the cage, and with no word of O5 where that was another", () => {
    const own = closes(BOSSES_LATER.cases.director);
    expect(own.map((p) => p.panel)).toEqual(["scene/a2-close", "scene/a2-close-book"]);
    expect(saidIn(own)).toEqual(linesOf("a2-close"));
    for (const [key, x] of Object.entries(SHUT_IN_TWO)) {
      const other = closes(pieceCaseId({ key }));
      expect(new Set(other.map((p) => p.panel))).toEqual(new Set([`scene/${x!.close}`, `scene/${x!.second ?? x!.close}`]));
      expect(saidIn(other)).toEqual(linesOf(x!.close));
      expect(JSON.stringify(other)).not.toContain(O5);
    }
  });
});

// ---- Ruth held ---------------------------------------------------------------------------------------------------------------

describe("Ruth", () => {
  it("is held in Act 2 once its middle room is won, and not before it nor in Act 3", () => {
    const act2 = atAct(packRun({ seed: 4, difficulty: "regular", variant: null }), 2);
    expect(ruthHeld(engine.observe(act2))).toBe(false);
    const middle = onStop(act2, 5);
    expect(KINDS.middle).toContain(encOf(middle).caseId);
    expect(ruthHeld(engine.observe(middle))).toBe(false);
    const after = won(middle).state;
    expect(after.run.flags).toContain(RUTH_HELD);
    expect(ruthHeld(engine.observe(after))).toBe(true);
    expect(ruthHeld(engine.observe(atAct(after, 3)))).toBe(false);
  });
});

// ---- the front gate ----------------------------------------------------------------------------------------------------------

describe("the front gate", () => {
  // Who of them comes first is the line's own rule (mechanics/cage/data.ts `queueOf`), and test/act3.test.ts holds it.
  it("holds the Doorman at the gate, and behind his doors the thing of each Hard room walked past, by the flag its room set, then his guard and walker", () => {
    const s0 = packRun({ seed: 7, difficulty: "regular", variant: null });
    for (const walked of [0, 2, 5]) {
      const gate = atLast(atAct(s0, 3, walked));
      expect(encOf(gate).caseId).toBe(BOSSES_LATER.cases.gate);
      expect(encOf(gate).enemies[0]!.enemy).toBe(BOSSES_LATER.enemies.doorman);
      const rooms = HARD.filter((c) => game.content.cases[c]!.act < 3).slice(0, walked);
      const line = cageIn(gate).waiting ?? [];
      expect(line.slice(0, walked).toSorted()).toEqual(rooms.map((c) => game.content.cases[c]!.enemies[0]!.enemy as string).toSorted());
      expect(line.slice(walked)).toEqual(["beast_a3_gate_guard", "beast_a3_fence_walker"]);
    }
    // Act 1's first two Hard rooms walked past: their flags held.
    const two = atAct(s0, 3, 2);
    expect(HARD.slice(0, 2).every((c) => two.run.flags.includes(LOOSE[c]!))).toBe(true);
  });

  // LN676 (2026-12-20): the plan is shown before each room, its one way on pressed (content/map.ts `waits`), so the gate
  // is the one stop it offers. No scene stands over it (2026-12-23).
  it("is come to from the Rest row by the plan, with no scene over it", () => {
    const rows = game.content.map!.rows;
    const rest = onStop(atAct(packRun({ seed: 6, difficulty: "regular", variant: null }), 3, 1), rows - 1);
    const slept = stepBy(rest, (a) => a.t === "offDuty" && a.what === "rest").state;
    expect(slept.screen.screen).toBe("board");
    expect(slept.run.map!.scenes ?? []).toEqual([]);
    const ways = engine.legal(engine.observe(slept)).map((l) => l.action as Action);
    const last = slept.run.map!.stops.find((x) => x.kind === LAST_STOP)!.id;
    expect(ways.filter((a) => a.t === "travel").map((a) => (a.t === "travel" ? a.stop : ""))).toEqual([last]);
    const gate = stepBy(slept, (a) => a.t === "travel").state;
    expect(encOf(gate).caseId).toBe(BOSSES_LATER.cases.gate);
  });

  // A4 r3 (LN697, LN715): walked away, Day One opens on the room's open door; through the script, on his camera on
  // SCP-3125, with the kept spider's line where one is in a cell. Every run's pictures follow either way.
  it("won ends the run, with Day One's pictures as the run's flags choose them", () => {
    const gate = atLast(atAct(packRun({ seed: 8, difficulty: "hard", variant: null }), 3, 2));
    const all = linesOf("a3-end");
    const { state, events: told } = won(gate);
    expect(state.screen).toEqual({ screen: "over", result: "won" });
    expect(saidIn(panelsOf(told, "ending"))).toEqual(all.filter((_, i) => i === 4 || i >= 6));
    expect(told.some((e) => e.e === "runEnded" && e.result === "won")).toBe(true);
    const chain = (game.content.cases[BOSSES_LATER.cases.gate]!.mech?.[CAGE] as { readonly gate: { readonly won: string; readonly kept: string } }).gate;
    const endingWith = (...flags: string[]) => {
      const through = cloneState(gate);
      through.run.flags = [...through.run.flags, ...flags] as typeof through.run.flags;
      return panelsOf(won(through).events, "ending");
    };
    const kept = endingWith(chain.won, chain.kept);
    expect(saidIn(kept)).toEqual(all.filter((_, i) => i !== 4));
    expect(kept.slice(0, 2).map((p) => p.panel)).toEqual(["scene/a3-end", "scene/a3-end"]);
    // Regression (2026-12-23): through the script with all five loose, his camera stood on a cage with one shut in it.
    const loose = endingWith(chain.won);
    expect(saidIn(loose)).toEqual(all.filter((_, i) => i !== 4 && i !== 5));
    expect(loose.map((p) => p.panel).filter((p) => p === "scene/a3-end")).toEqual([]);
    expect(loose.slice(0, 2).map((p) => p.panel)).toEqual(["scene/a3-end-loose", "scene/a3-end-loose"]);
  });
});
