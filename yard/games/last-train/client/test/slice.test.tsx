// Last Train's slice (slice.tsx; the early slice's contract.md section 3, "The slice"; shape.tsx `Local`): a card
// picked up waits for its foe or its flatcar and goes on a drop, a step, Escape, or once it has left the hand; a way
// taken on the board is kept with its act and day for the chart, over a reload; a water stop opens its page with what
// it healed; the act seam's pictures are gone through one by one, and every step starts the next seam from its first.
// The steps are a real run's, played by the sim's player through the engine's bridge.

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

describe("the pick", () => {
  it("waits for its target, and goes on a drop, on Escape, and on any step", () => {
    const l0 = slice.init();
    expect(l0).toEqual({ aim: null, rest: null, seamAt: 0, taken: [] });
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

describe("the ways taken and the stops", () => {
  it("keeps each way taken on the board with its act and day, a water stop's heal on its page until the next step, and the ways over a reload", () => {
    const run = playUntil(restOffered);
    let local = slice.init();
    for (const step of run.steps) local = slice.onStep!(step, local);
    const board = run.steps.filter((c) => c.before.inner.screen.view === "board");
    expect(board.length).toBeGreaterThan(0);
    expect(local.taken).toEqual(board.map((c) => ({ act: c.before.inner.run.act, day: c.before.inner.run.day, action: (c.action as { action: unknown }).action })));
    // Nothing taken off the board (a play, a reward, the shop's buys) is a way taken.
    expect(local.taken.every((t) => ["follow", "offDuty", "walkBeat", "travel", "mech"].includes(t.action.t))).toBe(true);
    const rest = commit(run.state, "offDuty:rest" as ActionKey);
    local = slice.onStep!(rest.step, local);
    expect(local.rest).toEqual({ heal: rest.step.after.inner.run.hp - rest.step.before.inner.run.hp, straight: null });
    expect(local.taken.at(-1)).toEqual({ act: rest.step.before.inner.run.act, day: rest.step.before.inner.run.day, action: { t: "offDuty", what: "rest" } });
    const next = engine.observe(rest.state).legal[0]!;
    expect(slice.onStep!(commit(rest.state, next.key).step, local).rest).toBeNull();
    // Over a reload: the save keeps the ways taken, and only them.
    const reloaded = slice.kept!.read(JSON.parse(JSON.stringify(slice.kept!.write({ ...local, aim: 3, seamAt: 2 }))));
    expect(reloaded).toEqual({ aim: null, rest: null, seamAt: 0, taken: local.taken });
  });

  it("reads a save's ways taken as it can: an entry that is not one is dropped, and a save with none is not the slice's", () => {
    const good = { act: 1, day: 2, action: { t: "follow", lead: "lead_a1_heelers", route: null } };
    expect(slice.kept!.read({ taken: [good, { act: "1", day: 2, action: { t: "follow" } }, { act: 1, day: 3, action: { t: "play" } }, null] })?.taken).toEqual([good]);
    expect(slice.kept!.read(null)).toBeNull();
    expect(slice.kept!.read({ dug: [] })).toBeNull();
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
    const local: Local = { aim: 5, rest: { heal: 4, straight: null }, seamAt: 1, taken: [] };
    const shell = {} as ShellState;
    expect(slice.model({ obs: o, shown: o, view: engine.present(s), legal: o.legal, local, shell, profile: engine.profiles.fresh })).toEqual({ obs: o, shown: o, view: engine.present(s), legal: o.legal, aim: 5, rest: { heal: 4, straight: null }, seamAt: 1, taken: [], shell });
  });
});
