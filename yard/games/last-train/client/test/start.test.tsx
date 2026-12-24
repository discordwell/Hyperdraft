// The Slag Run opened from its link (content/starts.ts, engine.tsx `starts`, start.tsx): what the person who opens it
// sees happen, and what it leaves alone.

import { describe, expect, it } from "vitest";
import { cloneState, step } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import { client } from "../index.tsx";
import type { LtEvent, LtState, Shape } from "../shape.tsx";
import { openKey } from "../shape.tsx";
import { crewSays } from "../start.tsx";
import { redraw, tagsWith } from "./page-at.tsx";

const events = (log: Log<LtEvent>): LtEvent[] => log.flatMap((x: LogEntry<LtEvent>): LtEvent[] => ("children" in x ? events(x.children) : [x]));
const door = (n = 7): LtState => engine.starts!["slag"]!(n);

function act(s: LtState, key: ActionKey) {
  const before = engine.observe(s);
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  const shown = events(engine.shown(r.log, before, after));
  return { state: r.state, after, shown, folded: shown.reduce((v, e) => engine.fold(v, e), engine.present(s)) };
}

describe("the Slag Run's start", () => {
  it("waits at its fight, and the press that opens it plays the first pass: the carriages couple, a cow boards, the Powder Car catches", () => {
    const s = door();
    expect(engine.observe(s).legal.map((l) => l.key)).toEqual([openKey("slag")]);
    const a = act(s, openKey("slag"));
    expect(engine.differ(a.folded, engine.present(a.state))).toBeNull();
    const told = a.shown.flatMap((e) => (e.e === "mech" ? [(e as { ev: string }).ev] : []));
    expect(told.filter((t) => t === "couple")).toHaveLength(4);
    expect(told).toEqual(expect.arrayContaining(["cows", "light", "fire"]));
    expect(a.after.start).toEqual({ id: "slag", at: "fight" });
  });
});

/** A browser's page: its store, and each start its address was told. */
function browser() {
  const told: (string | null)[] = [];
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer, onStart: (name) => told.push(name) });
  store.setSettings({ speed: "instant" });
  return { store, told };
}
const SIZES = [[{ w: 1728, h: 934 }, "desk"], [{ w: 844, h: 390 }, "phone"]] as const;
const has = (store: Store<Shape>, control: string): boolean[] => SIZES.map(([size, form]) => tagsWith(redraw(store, size, form).markup, { "data-control": control }).length === 1);
/** One press, what it plays gone by. */
function press(store: Store<Shape>, key: string): void {
  expect(store.press(key)).toBeNull();
  store.settleNow();
}
/** Ends turns until the fight is over. */
function lose(store: Store<Shape>): void {
  for (let i = 0; i < 60 && store.getSnapshot().model.obs?.start?.at === "fight"; i++) press(store, store.getSnapshot().legal.find((l) => l.action.t === "inner" && l.action.action.t === "endTurn")!.key);
}

describe("what the crew say in it", () => {
  it("is a line a turn: fire, then the lever while it can be pulled, then the cows; never the lever once it was pulled", () => {
    const s = act(door(), openKey("slag")).state;
    const said = (x: LtState) => crewSays(engine.observe(x))?.text ?? "";
    expect(said(s)).toContain("alight");
    const two = act(s, "endTurn:" as ActionKey).state;
    expect(said(two)).toContain("lever");
    // Pulled now, by the pack's own step: the lever is not spoken of on the turn after.
    const r = step(game, two.inner, { t: "endTurn", payload: ":wo" }, { events: false });
    if (!r.ok) throw new Error(r.rejected.reason);
    expect(said({ ...two, inner: r.state })).not.toContain("lever");
    expect(said(act(two, "endTurn:" as ActionKey).state)).toContain("cow");
  });

  // Regression (played, 2026-12-22): the line went as the lever was pulled, and the fight's opening line, which it had
  // taken the place of, stood there again while the turn played.
  it("stands until the turn it was said in has played out", () => {
    const { store } = browser();
    store.openStart("slag");
    press(store, openKey("slag"));
    const line = () => store.getSnapshot().model.saying?.text;
    const fire = line();
    expect(fire).toContain("alight");
    store.setSettings({ speed: "normal" });
    expect(store.press("endTurn:")).toBeNull();
    expect(line()).toBe(fire);
    store.settleNow();
    expect(line()).toContain("lever");
  });
});

describe("the Slag Run beside a run of his", () => {
  it("leaves a run in progress and his last runs as they were, and its last page leads back to that run", () => {
    const { store } = browser();
    store.newRun("regular", { seed: 1, intro: false });
    press(store, store.getSnapshot().legal[0]!.key);
    const left = store.getSnapshot().obs;
    store.toTitle();
    const past = store.past;
    expect(has(store, "start-slag")).toEqual([true, true]);
    store.send({ kind: "start", name: "slag" });
    press(store, openKey("slag"));
    lose(store);
    expect(store.getSnapshot().model.obs?.start?.at).toBe("lost");
    expect(store.past).toEqual(past);
    for (const c of ["again", "continue"]) expect(has(store, c), c).toEqual([true, true]);
    store.send({ kind: "continue" });
    expect(store.getSnapshot().obs).toEqual(left);
  });

  it("won, leads to a first run where none is saved, and AGAIN opens on its first turn", () => {
    const { store, told } = browser();
    expect(store.openStart("slag")).toBe(true);
    press(store, openKey("slag"));
    // Its foes are down to their last health.
    const s = act(door(), openKey("slag")).state;
    const inner = cloneState(s.inner);
    if (inner.screen.screen !== "encounter") throw new Error("no fight");
    for (const e of inner.screen.enc.enemies) e.hp = 1;
    store.loadFixture({ ...s, inner });
    for (let i = 0; i < 40 && store.getSnapshot().model.obs?.start?.at === "fight"; i++) press(store, (store.getSnapshot().legal.find((l) => /:e\d+$/.test(l.key)) ?? store.getSnapshot().legal.find((l) => l.action.t === "inner" && l.action.action.t === "endTurn"))!.key);
    expect(store.getSnapshot().model.obs?.start?.at).toBe("won");
    for (const c of ["again", "new-regular", "new-hard"]) expect(has(store, c), c).toEqual([true, true]);
    expect(has(store, "continue")).toEqual([false, false]);
    store.send({ kind: "start", name: "slag" });
    press(store, openKey("slag"));
    expect(store.getSnapshot().model.view?.inner.encounter?.turn).toBe(1);
    store.toTitle();
    expect([told[0], told.at(-2), told.at(-1)]).toEqual(["slag", "slag", null]);
  });

  it("opens the title for a name the game has no start by", () => {
    const { store, told } = browser();
    expect(store.openStart("nowhere")).toBe(false);
    expect(store.getSnapshot().shell.screen).toBe("title");
    expect(told).toEqual([]);
  });
});
