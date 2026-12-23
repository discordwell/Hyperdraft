// The run as the shell holds it: what the page plays and what is saved are one run, and a run that an earlier build
// saved is opened where it stands or refused whole (packages/shell/src/game.ts `openEnvelope`).

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import { openEnvelope } from "../../../packages/shell/src/game.ts";
import { memoryStore, readSlot } from "../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../packages/shell/src/session/session.ts";
import { run } from "../content/run.ts";
import type { Run } from "../play/run/road.mjs";
import type { Shape } from "../client/engine.ts";
import { engine } from "../client/engine.ts";

const game = { id: "broadside", ns: "broadside" as never, engine };
const now = expectOf(game);
const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** Keys by lot from a run's start until `done`, in the rules alone. */
function played(done: (s: Run) => boolean, seed = 7): { readonly state: Run; readonly keys: readonly string[] } {
  let state = run.start(seed, "hard");
  let n = seed;
  const keys: string[] = [];
  for (let i = 0; i < 4000 && !done(state); i++) {
    const legal = run.legal(state);
    n = (Math.imul(n, 1103515245) + 12345) >>> 0;
    const key = legal.find((k) => k.key === "sail")?.key ?? legal[(n >>> 8) % legal.length]!.key;
    keys.push(key);
    state = run.step(state, key).state;
  }
  if (!done(state)) throw new Error("the run never came there");
  return { state, keys };
}
const inFight = played((s) => s.place === "fight" && (s.fight as { turn?: number }).turn !== 1 && s.fight !== null).state;

const left = (state: Run): string => JSON.stringify({ v: 2, game: "broadside", schema: engine.schema, contentHash: "an-earlier-build", variant: null, state, profile: null, kept: null, rec: null, undo: null });

describe("the session's run", () => {
  it("is the run the page plays, key for key, and stands in the slot after every one", () => {
    const { keys } = played((s) => s.log.length > 0);
    const store = memoryStore();
    const s = Session.newRun<Shape>(game, { seed: 7, difficulty: "hard", variant: null }, { mode: "run", store, profile: engine.profiles.fresh });
    let page = run.start(7, "hard");
    for (const key of keys) {
      expect(s.act(key).ok, key).toBe(true);
      page = run.step(page, key).state;
      const o = readSlot<Shape>(store, now);
      expect(o.kind === "ok" && copy(o.envelope.state)).toEqual(copy(page));
    }
  });
  it("takes back an order of a turn, and none once the turn has ended", () => {
    const s = Session.fixture<Shape>(game, inFight, engine.profiles.fresh);
    const order = engine.legal(inFight).find((l) => { const r = engine.step(inFight, l.key); return r.ok && engine.undoable(r.action, r.log); })!;
    s.act(order.key);
    expect(s.undo()).toBe(true);
    expect(s.obs()).toEqual(inFight);
    s.act("end");
    expect(s.undoDepth()).toBe(0);
  });
  it("refuses a key that is not legal", () => {
    expect(engine.step(inFight, "nothing" as ActionKey).ok).toBe(false);
  });
});

describe("a match that is over", () => {
  it("is played back from the saved run as it was, turn by turn", () => {
    const stood: unknown[] = [];
    const { keys } = played((s) => s.log.length > 0);
    let state = run.start(7, "hard");
    for (const key of keys) {
      if (state.fight !== null) stood.push(copy(state.fight));
      state = run.step(state, key).state;
    }
    const { match } = (copy(state) as Run).log[0]!;
    const back = run.replay(match!);
    expect(back.length).toBe(match!.keys.length + 1);
    expect(back.slice(0, -1).map((b) => copy(b.state))).toEqual(stood);
  });
  it("is not there for a run that was saved in a fight before matches were kept, and that run goes on", () => {
    const { match: _, ...old } = inFight;
    const o = openEnvelope<Shape>(left(old as Run), now);
    expect(o.kind).toBe("ok");
    expect(run.step(old as Run, "end").state.place).toBeDefined();
  });
});

describe("a run an earlier build saved", () => {
  it("is opened where it stands, in the middle of a fight", () => {
    const o = openEnvelope<Shape>(left(inFight), now);
    expect(o.kind).toBe("ok");
    if (o.kind === "ok") expect(copy(o.envelope.state)).toEqual(copy(inFight));
  });
  it("is refused when its deck, its parts or its fight hold what this build has not", () => {
    const card = inFight.deck[0]!;
    for (const gone of [{ ...inFight, deck: ["gone", ...inFight.deck] }, { ...inFight, parts: ["gone"] }, { ...inFight, chart: { ...inFight.chart, end: "gone" } }, { ...inFight, fight: JSON.parse(JSON.stringify(inFight.fight).replaceAll(`"${card}"`, '"gone"')) }]) expect(openEnvelope<Shape>(left(gone as Run), now).kind).toBe("stale");
  });
  it("is refused when it is over", () => {
    expect(engine.migrateSave!({ ...inFight, place: "end", end: "lost", fight: null }, "a", "b")).toBeNull();
  });
});
