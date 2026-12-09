// Delve's client engine (engine.tsx, turn.tsx): what the shell and the readers of runs lean on. A step's shown log folds
// from the presented view before it to the one after it (the shell's replay ends on `present`, and a difference is a
// mismatch), a foe that comes in keeps delve's statuses (ask T4-fold-client), a run's keys replay to the same state
// (the shell records keys only), every lay the page offers is a row the pack takes and every refusal is the course's
// words, the pack's own turn routes to the same state, and each card a Work fires is a play mark (LN25).

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalAction, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Difficulty, Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { engine } from "../engine.tsx";
import { KEY } from "../shape.tsx";
import type { DelveEvent, DelveObs, DelveState, DelveView, Laid } from "../shape.tsx";

const start = (seed: number, difficulty: Difficulty = "regular"): DelveState => engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh);

/** A log's events in the order the shell's replay folds them: depth first, blocks skipped. */
const events = (log: Log<DelveEvent>): DelveEvent[] => log.flatMap((x: LogEntry<DelveEvent>): DelveEvent[] => ("children" in x ? events(x.children) : [x]));

type Act = { readonly key: ActionKey; readonly state: DelveState; readonly before: DelveObs; readonly after: DelveObs; readonly log: Log<DelveEvent>; readonly shown: Log<DelveEvent>; readonly folded: DelveView };

/** One step by key, and the presented view folded through its shown log from the view before it, as the shell's replay does. */
function act(s: DelveState, key: ActionKey): Act {
  const before = engine.observe(s);
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const folded = events(shown).reduce((v, e) => engine.fold(v, e), engine.present(s));
  return { key, state: r.state, before, after, log: r.log, shown, folded };
}

const lays = (o: DelveObs) => o.legal.filter((l) => l.action.t === "lay");

/** A run played by the sim's greedy player through the engine's bridge, from `s`, until `stop` or `cap` steps. */
function playUntil(s: DelveState, stop: (a: Act) => boolean, cap = 400): { readonly steps: readonly Act[]; readonly state: DelveState } {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  const steps: Act[] = [];
  let q = s;
  while (steps.length < cap) {
    for (const key of player.next(q)) {
      const a = act(q, key);
      steps.push(a);
      q = a.state;
      if (stop(a) || engine.ended(a.log) !== null) return { steps, state: q };
    }
  }
  return { steps, state: q };
}

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

describe("the presented view", () => {
  // Ask T4-fold-client: core's fold gives a foe that comes in, and the player at a fight's start, every status of the
  // table it is given; folded with the classic four, an arrival held none of delve's (rise, ravenous), and the replay
  // ended in a mismatch with the state's view.
  it("a foe that comes in keeps delve's statuses, and the fold ends on the state's view", () => {
    let arrival: Act | null = null;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const run = playUntil(start(seed), (a) => events(a.shown).some((e) => e.e === "arrived"));
      arrival = run.steps.find((a) => events(a.shown).some((e) => e.e === "arrived")) ?? null;
      if (arrival !== null) break;
    }
    if (arrival === null) throw new Error("no seed of 1 to 8 had a foe come in");
    const came = events(arrival.shown).flatMap((e) => (e.e === "arrived" ? [(e as GameEvent & { readonly enemy: number }).enemy] : []));
    const want = engine.present(arrival.state).inner.encounter!.enemies;
    for (const uid of came) {
      const foe = arrival.folded.inner.encounter!.enemies.find((e) => e.uid === uid)!;
      expect(Object.keys(foe.statuses)).toEqual(expect.arrayContaining(["rise", "ravenous"]));
      expect(foe.statuses).toEqual(want.find((e) => e.uid === uid)!.statuses);
    }
    expect(engine.differ(arrival.folded, engine.present(arrival.state))).toBeNull();
  });

  it("a fight's start holds delve's statuses on the player and every foe", () => {
    const run = playUntil(start(2), (a) => a.before.inner.screen.view !== "encounter" && a.after.inner.screen.view === "encounter");
    const opened = run.steps.at(-1)!;
    expect(opened.after.inner.screen.view).toBe("encounter");
    const v = opened.folded.inner.encounter!;
    expect(Object.keys(v.statuses)).toEqual(expect.arrayContaining(["rise", "ravenous"]));
    for (const e of v.enemies) expect(Object.keys(e.statuses)).toEqual(expect.arrayContaining(["rise", "ravenous"]));
    expect(engine.differ(opened.folded, engine.present(opened.state))).toBeNull();
  });
});

describe("a run's keys", () => {
  it("replay to the same state: lays, a lift, Works and a reward, each step's fold ending on its state's view", () => {
    let s = start(11);
    const keys: ActionKey[] = [];
    const steps: Act[] = [];
    const take = (key: ActionKey) => {
      const a = act(s, key);
      keys.push(key);
      steps.push(a);
      s = a.state;
    };
    // The first turn by hand: two cards laid, one lifted back, the Work.
    const o = engine.observe(s);
    const first = lays(o)[0]!;
    take(first.key);
    const second = lays(engine.observe(s)).find((l) => l.action.t === "lay" && l.action.card !== (first.action as { card: number }).card)!;
    take(second.key);
    take(KEY.lift((second.action as { card: number }).card));
    take(KEY.work);
    // Then the sim's player, through the reward after the first fight won.
    const rest = playUntil(s, (a) => a.before.inner.screen.view === "reward" && a.after.inner.screen.view !== "reward");
    for (const a of rest.steps) {
      keys.push(a.key);
      steps.push(a);
    }
    s = rest.state;
    expect(steps.some((a) => a.before.inner.screen.view === "reward")).toBe(true);
    expect(steps.filter((a) => a.key === KEY.work).length).toBeGreaterThan(1);

    for (const a of steps) expect(engine.differ(a.folded, engine.present(a.state)), a.key).toBeNull();

    let again = start(11);
    for (const k of keys) {
      const r = engine.step(again, k);
      if (!r.ok) throw new Error(`${k} was refused on the replay: ${r.reason}`);
      again = r.state;
    }
    expect(JSON.stringify(again)).toBe(JSON.stringify(s));
  });

  it("a whole run on each difficulty, by the sim's player: every step folds to its state's view, and the keys replay it", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const run = playUntil(start(1, difficulty), () => false, 3000);
      expect(engine.ended(run.steps.at(-1)!.log), difficulty).not.toBeNull();
      expect(new Set(run.steps.map((a) => a.after.inner.screen.view))).toEqual(new Set(["encounter", "reward", "board", "over"]));
      for (const a of run.steps) expect(engine.differ(a.folded, engine.present(a.state)), `${difficulty} ${a.key}`).toBeNull();
      const again = run.steps.reduce((q, a) => {
        const r = engine.step(q, a.key);
        if (!r.ok) throw new Error(`${a.key} was refused on the replay: ${r.reason}`);
        return r.state;
      }, start(1, difficulty));
      expect(JSON.stringify(again)).toBe(JSON.stringify(run.state));
    }
  });

  it("a Work's fires are its forecast's, and each card it fires is a play mark before the fight's end (LN25)", () => {
    const run = playUntil(start(3), (a) => a.after.inner.screen.view !== "encounter");
    const works = run.steps.filter((a) => a.key === KEY.work);
    expect(works.length).toBeGreaterThan(0);
    for (const w of works) {
      const fired = events(w.shown).filter((e) => e.e === "mech" && (e as { by?: string }).by === "course" && (e as { ev?: string }).ev === "fired").length;
      expect(fired).toBe(w.before.turn!.fires.length);
      expect(w.folded.fired).toBe(fired);
      const won = events(w.log).some((e) => e.e === "encounterEnded" && (e as { result?: string }).result === "victory");
      expect(w.before.turn!.after.won).toBe(won);
      const marks = engine.marks!(w.log, w.before, w.after);
      const hand = w.before.inner.screen.view === "encounter" ? w.before.inner.screen.hand : [];
      const plays = marks.flatMap((m) => (m.t === "play" ? [m.card] : []));
      expect(plays).toEqual(w.before.row.map((l) => hand.find((h) => h.uid === l.uid)!.card as string));
      const end = marks.findIndex((m) => m.t === "fought");
      if (end >= 0) expect(marks.findLastIndex((m) => m.t === "play")).toBeLessThan(end);
    }
    const last = works.at(-1)!;
    expect(engine.marks!(last.log, last.before, last.after).some((m) => m.t === "fought")).toBe(true);
  });
});

describe("the row", () => {
  it("every lay offered is a row the pack takes, and every refused spot says why in the course's words", () => {
    // Hard deals Rubble, which the course never lays.
    let s = start(5, "hard");
    for (let laid = 0; laid < 3; laid++) {
      const o = engine.observe(s);
      const g = gameForRun(game, s.inner.run);
      const t = o.turn!;
      for (const l of lays(o)) {
        const r = engine.step(s, l.key);
        expect(r.ok, l.key).toBe(true);
        if (r.ok) expect(legalAction(g, s.inner, `endTurn:${payloadOf(r.state.row)}`), l.key).not.toBeNull();
      }
      const refused = Object.values(t.spots).flatMap((spots) => spots.flatMap((x) => ("why" in x ? [x.why] : [])));
      expect(refused.length).toBeGreaterThan(0);
      for (const why of refused) expect(why).not.toBe("That card can't go there.");
      expect(lays(o).length).toBe(Object.values(t.spots).flatMap((spots) => spots.filter((x) => "key" in x)).length);
      const next = lays(o)[0];
      if (next === undefined) break;
      s = act(s, next.key).state;
    }
    const o = engine.observe(s);
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const rubble = hand.find((h) => h.name === "Rubble");
    expect(rubble).toBeDefined();
    for (const spot of o.turn!.spots[rubble!.uid]!) expect("why" in spot && spot.why).toMatch(/Rubble/);
    const first = s.row[0]!;
    const other = hand.find((h) => h.uid !== rubble!.uid && !s.row.some((l) => l.uid === h.uid))!;
    const onIt = o.turn!.spots[other.uid]![first.at]!;
    expect("why" in onIt && onIt.why).toMatch(/already on block|stands on block|wide/);
    // The Work is offered with the row laid, and Works it: the pack's end of the turn, never its own keys.
    expect(o.legal.some((l) => l.key === KEY.work)).toBe(true);
    expect(o.legal.some((l) => (l.key as string).startsWith("endTurn:"))).toBe(false);
    expect(engine.step(s, `endTurn:${payloadOf(s.row)}` as ActionKey).ok).toBe(false);
  });

  it("the pack's own row, routed, reaches the pack's state, with a card already laid lifted first", () => {
    let s = start(9);
    const o = engine.observe(s);
    s = act(s, lays(o).at(-1)!.key).state;
    const g = gameForRun(game, s.inner.run);
    const pack = engine.pack!;
    const inner = pack.state(s) as GameState;
    const hand = enc(inner).piles.hand.map((h) => h.uid as number);
    const row: Laid[] = [{ uid: hand[0]!, at: 0 }];
    const second = hand.slice(1).find((uid) => legalAction(g, inner, `endTurn:${payloadOf([...row, { uid, at: 1 }])}`) !== null);
    if (second !== undefined) row.push({ uid: second, at: 1 });
    const want = step(g, inner, legalAction(g, inner, `endTurn:${payloadOf(row)}`)!.action);
    if (!want.ok) throw new Error("the pack refused its own row");
    const keys = pack.route(s, [`endTurn:${payloadOf(row)}`]);
    expect(keys[0]).toBe(KEY.lift(s.row[0]!.uid));
    expect(keys.at(-1)).toBe(KEY.work);
    for (const k of keys) s = act(s, k).state;
    expect(JSON.stringify(s.inner)).toBe(JSON.stringify(want.state));
    expect(s.row).toEqual([]);
  });
});

describe("the names a player hears", () => {
  // The pages unit's open item 2 (T7 integrator, 2026-12-09): the protocol's names carry a card's number and a "+" for
  // any tier above the first ("take Sledge+", "Forge Mattock #3 to bluesilver"), and a control's name is its aria-label
  // and the live region's line (WORDS.md rule 7). The way on was the first game's "let the day pass".
  it("names every action of a run with no card number, tier mark or key", () => {
    const names = new Set<string>();
    for (const seed of [1, 2]) {
      playUntil(start(seed), (a) => {
        for (const l of a.after.legal) names.add(engine.name(a.after, l.key));
        return false;
      });
    }
    expect([...names].some((n) => n.startsWith("Forge "))).toBe(true);
    expect([...names].some((n) => n.startsWith("Take "))).toBe(true);
    for (const n of names) {
      expect(n, n).not.toMatch(/#\d|\w\+|\[|let the day pass/);
      expect(n.charAt(0), n).toBe(n.charAt(0).toUpperCase());
    }
  });
});
