// Last Train's slice (slice.tsx; the early slice's contract.md section 3, "The slice"; shape.tsx `Local`): a card
// picked up waits for its foe or its flatcar and goes on a drop, a step, Escape, or once it has left the hand; a drink
// at Water opens its page with what it healed; a Pick-up stop entered says what it picked up; the pictures a step plays
// are gone through one by one, and every step starts the next from its first. The steps are a real run's, played by the
// sim's player through the engine's bridge.

import { describe, expect, it } from "vitest";
import type { ActionKey, Committed, ShellState } from "../../../../packages/shell/src/game.ts";
import { makeBot, seedsOf } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import type { Local, LtObs, LtState, Shape } from "../shape.tsx";
import { cancel, slice } from "../slice.tsx";

const start = (): LtState => engine.newRun({ seed: seedsOf("dev", 1)[0]!, difficulty: "regular", variant: null }, engine.profiles.fresh);

/** One step by key, as the session commits it. */
function commit(s: LtState, key: ActionKey): { readonly step: Committed<Shape>; readonly state: LtState } {
  const before = engine.observe(s);
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  return { step: { key, action: r.action, before, after, shown: engine.shown(r.log, before, after), lines: engine.narrate(r.log, before, after), ended: engine.ended(r.log) }, state: r.state };
}

/** The run played by the sim's player until `want` holds of the page, every step's commit kept. */
function playUntil(want: (o: LtObs) => boolean): { readonly state: LtState; readonly steps: readonly Committed<Shape>[] } {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  const steps: Committed<Shape>[] = [];
  let s = start();
  for (let n = 0; n < 2000; n++) {
    if (want(engine.observe(s))) return { state: s, steps };
    for (const key of player.next(s)) {
      const c = commit(s, key);
      steps.push(c.step);
      s = c.state;
      if (c.step.ended !== null) throw new Error("the run ended first");
    }
  }
  throw new Error("never reached");
}

const restOffered = (o: LtObs): boolean => o.inner.screen.view === "board" && o.legal.some((l) => (l.key as string) === "offDuty:rest");

/** The kind of stop a stop of the run's map is, as the state holds it (a stop hidden on the map included). */
const kindOf = (s: LtState, stop: string): string | undefined => s.inner.run.map?.stops.find((x) => x.id === stop)?.kind;

/** A travel the page offers to a stop of this kind, or null. */
const travelTo = (s: LtState, kind: string): ActionKey | null => engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "travel" && kindOf(s, l.action.action.stop) === kind)?.key ?? null;

describe("the pick", () => {
  it("waits for its target, and goes on a drop, on Escape, and on any step", () => {
    const l0 = slice.init();
    expect(l0).toEqual({ aim: null, rest: null, seamAt: 0 });
    const held = slice.update(l0, { t: "aim", card: 7 }, null);
    expect(held.aim).toBe(7);
    expect(slice.update(held, { t: "drop" }, null).aim).toBeNull();
    expect(cancel(held)).toEqual(l0);
    expect(cancel(l0)).toBeNull();
    const s = start();
    const o = engine.observe(s);
    const play = o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "play")!;
    expect(slice.onStep!(commit(s, play.key).step, held).aim).toBeNull();
  });

  it("stays while its card is in the hand once the replay settles, and goes once the card has left it", () => {
    const s = start();
    const o = engine.observe(s);
    if (o.inner.screen.view !== "encounter") throw new Error("the run opens on a fight");
    const [inHand] = o.inner.screen.hand;
    const held: Local = { ...slice.init(), aim: inHand!.uid as number };
    expect(slice.onSettle!(o, held)).toBe(held);
    const played = commit(s, o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "play" && l.action.action.card === inHand!.uid)!.key);
    expect(slice.onSettle!(played.step.after, held).aim).toBeNull();
  });
});

describe("the stops", () => {
  it("opens a drink at Water on its page with what it healed, until the next step", () => {
    const run = playUntil(restOffered);
    let local = slice.init();
    for (const step of run.steps) local = slice.onStep!(step, local);
    const rest = commit(run.state, "offDuty:rest" as ActionKey);
    local = slice.onStep!(rest.step, local);
    // Where it went straight on to, if anywhere: the next row's one stop, a fight by name, any other by its kind's word.
    const after = rest.step.after.inner;
    const map = after.run.map!;
    const moved = map.at !== rest.step.before.inner.run.map?.at ? map.stops.find((x) => x.id === map.at) : undefined;
    const straight = after.screen.view === "encounter" ? { to: after.screen.case.name } : moved === undefined ? null : { to: map.kinds[moved.kind] };
    expect(local.rest).toEqual({ heal: rest.step.after.inner.run.hp - rest.step.before.inner.run.hp, straight });
    const next = engine.observe(rest.state).legal[0]!;
    expect(slice.onStep!(commit(rest.state, next.key).step, local).rest).toBeNull();
  });

  // A1 r1: the Pick-up is a stop of the chart, and its step comes back to the chart, where nothing else would say it.
  it("says what a Pick-up stop entered picked up, until the next step", () => {
    // On to the first board that offers a Pick-up, Daisy kept at full health, each fight by its first play else the
    // plain end of the turn, each page's first action; on the chart the stop nearest a Pick-up.
    let s = start();
    let key = travelTo(s, "pickup");
    for (let n = 0; n < 4000 && key === null; n++) {
      const o = engine.observe(s);
      if (o.inner.screen.view === "over") break;
      const play = o.legal.find((l) => l.action.t === "inner" && (l.action.action.t === "play" || l.action.action.t === "takeCard"));
      const end = o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "endTurn" && l.action.action.payload === "");
      const next = (o.inner.screen.view === "encounter" ? (play ?? end) : o.inner.screen.view === "reward" ? play : undefined) ?? o.legal[0]!;
      const c = commit(s, next.key);
      s = { ...c.state, inner: { ...c.state.inner, run: { ...c.state.inner.run, hp: c.state.inner.run.maxHp } } };
      key = travelTo(s, "pickup");
    }
    expect(key).not.toBeNull();
    const c = commit(s, key!);
    expect(c.step.after.inner.screen.view).toBe("board");
    const local = slice.onStep!(c.step, slice.init());
    expect(local.picked).toBeGreaterThanOrEqual(0);
    expect(slice.model({ obs: c.step.after, shown: c.step.after, view: engine.present(c.state), legal: c.step.after.legal, local, shell: {} as ShellState, profile: engine.profiles.fresh }).picked).toBe(local.picked);
    const next = engine.observe(c.state).legal[0]!;
    expect(slice.onStep!(commit(c.state, next.key).step, local).picked).toBeUndefined();
  });
});

describe("the act seam", () => {
  it("goes through the seam's pictures one by one, and starts each step's seam from its first", () => {
    const l = slice.update(slice.update(slice.init(), { t: "seam" }, null), { t: "seam" }, null);
    expect(l.seamAt).toBe(2);
    const s = start();
    const play = engine.observe(s).legal[0]!;
    expect(slice.onStep!(commit(s, play.key).step, l).seamAt).toBe(0);
  });

  it("hands the views what a player may see and what the slice holds", () => {
    const s = start();
    const o = engine.observe(s);
    const local: Local = { aim: 5, rest: { heal: 4, straight: null }, seamAt: 1, picked: 4 };
    const shell = {} as ShellState;
    expect(slice.model({ obs: o, shown: o, view: engine.present(s), legal: o.legal, local, shell, profile: engine.profiles.fresh })).toEqual({ obs: o, shown: o, view: engine.present(s), legal: o.legal, aim: 5, rest: { heal: 4, straight: null }, seamAt: 1, picked: 4, shell });
  });
});
