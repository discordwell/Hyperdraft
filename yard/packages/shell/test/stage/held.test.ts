// A replay that waits (game.ts `ReplayerDeps.held`): while the page says it is not to go on (a card over the page that
// holds it, a foe not drawn yet), no cue lands and no time of it passes; a skip or a jump to the end goes no further
// than where the page waits; and once the page lets it, it goes on at its own pace. Regression (the fourth game, two
// players' looks, 2026-12-21): the last boss had lost a fifth of his health behind the card before he was seen.

import { describe, expect, it } from "vitest";
import type { Log, Replayer } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import { createReplayer } from "../../src/stage/timeline.ts";
import type { FxEvent, FxShape } from "./fixture.ts";
import { act, fixtureCues, fixtureEngine, fold, view } from "./fixture.ts";

const V = view([{ id: "e1" }]);
const LOG: Log<FxEvent> = [...act("hero", "e1", { amount: 6 }), ...act("e1", "hero", { amount: 5 })];
const flat = (l: Log<FxEvent>): FxEvent[] => l.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
const END = flat(LOG).reduce(fold, V);

/** A replay of `LOG` that waits from its start while `gate.shut`, or once the foe has been hit while `gate.after`. */
function held(o: { readonly shut?: boolean; readonly afterHit?: boolean }) {
  const clock = new ManualClock();
  const gate = { shut: o.shut === true, afterHit: o.afterHit === true };
  let cues = 0;
  const r: Replayer<FxShape> = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: fixtureCues, obs: () => V, motion: () => "full", strict: true, held: () => gate.shut || (gate.afterHit && r.view().hp["e1"] !== V.hp["e1"]) });
  r.reset(V);
  r.setSpeed("normal");
  r.subscribe(() => void cues++);
  r.play({ shown: LOG, expected: END, kind: "other", panels: [] });
  const run = (ms: number) => { for (let t = 0; t < ms; t += 16) clock.advance(16); };
  return { r, gate, run, cues: () => cues };
}

describe("a replay the page holds", () => {
  it("lands no cue and passes no time while it waits, then plays from there to its end", () => {
    const { r, gate, run, cues } = held({ shut: true });
    run(10_000);
    // The step's first cue alone lands: it is what tells the page what it is to wait for.
    expect(cues()).toBe(1);
    expect(r.busy()).toBe(true);
    expect(r.progress!()).toBeNull();
    expect(r.view().hp).toEqual(V.hp);
    gate.shut = false;
    run(100);
    expect(r.busy(), "it goes on at its own pace, not all at once").toBe(true);
    run(10_000);
    expect(r.busy()).toBe(false);
    expect(r.view()).toEqual(END);
  });

  it("is skipped or jumped no further than where the page waits, and a plain finish lands every cue", () => {
    for (const how of ["skip", "waits"] as const) {
      const { r, gate, run } = held({ afterHit: true });
      if (how === "skip") for (let i = 0; i < 3; i++) r.skip();
      else r.finish("waits");
      run(5000);
      expect([how, r.busy(), r.view().hp["e1"], r.view().hp["hero"]]).toEqual([how, true, END.hp["e1"], V.hp["hero"]]);
      gate.afterHit = false;
      run(10_000);
      expect(r.view()).toEqual(END);
    }
    const { r } = held({ shut: true });
    r.finish();
    expect(r.busy()).toBe(false);
    expect(r.view()).toEqual(END);
  });

  // Regression (Last Train's page, 2026-12-22): a card taken led from the reward through the scene of a new act straight
  // into its first fight. At motion off everything after the scene's cue takes no time, so the last cue's hour had come
  // where the page waited: the replay was settled with the fight not yet folded in, and logged a view that is not its end.
  it("is not over where the page waits, though nothing after it takes any time", () => {
    const log: Log<FxEvent> = [{ e: "count", ms: 200 }, { e: "hp", who: "e1", hp: 14 }, { e: "hp", who: "hero", hp: 9 }];
    const clock = new ManualClock();
    let shut = true;
    const r: Replayer<FxShape> = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: { ...fixtureCues, beats: (c, at) => (c.t === "event" && c.event.e === "hp" && c.event.who === "e1" ? [{ beat: "cut" }] : fixtureCues.beats(c, at)) }, obs: () => V, motion: () => "reduced", strict: true, held: () => shut && r.view().hp["e1"] === 14 });
    r.reset(V);
    r.setSpeed("normal");
    const end = flat(log).reduce(fold, V);
    r.play({ shown: log, expected: end, kind: "other", panels: [] });
    for (let t = 0; t < 5000; t += 16) clock.advance(16);
    expect([r.busy(), r.view().hp["e1"], r.view().hp["hero"]]).toEqual([true, 14, V.hp["hero"]]);
    shut = false;
    for (let t = 0; t < 100; t += 16) clock.advance(16);
    expect([r.busy(), r.view()]).toEqual([false, end]);
  });

  // Regression (Last Train, a film on a slow line, 2026-12-23): a page opened on a drawing where its picture was still on
  // its way. The page waits for it, but only once the step has played what it has on the page it leaves.
  it("can wait where the next cue is due: what plays before it is played to its end, at any motion level, and by a skip too", () => {
    const log: Log<FxEvent> = [{ e: "count", ms: 200 }, { e: "hp", who: "e1", hp: 14 }, { e: "hp", who: "hero", hp: 9 }];
    for (const motion of ["full", "reduced"] as const)
      for (const skips of [false, true]) {
        const clock = new ManualClock();
        let here = false;
        const r: Replayer<FxShape> = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: { ...fixtureCues, beats: (c, at) => (c.t === "event" && c.event.e === "hp" && c.event.who === "e1" ? [{ beat: "cut" }] : fixtureCues.beats(c, at)) }, obs: () => V, motion: () => motion, strict: true, held: (due) => due && !here });
        r.reset(V);
        r.setSpeed("normal");
        r.play({ shown: log, expected: flat(log).reduce(fold, V), kind: "other", panels: [] });
        const before = r.progress!();
        if (motion === "full") expect(before, "it plays until then").not.toBeNull();
        if (skips) for (let i = 0; i < 3; i++) r.skip();
        for (let t = 0; t < 5000; t += 16) clock.advance(16);
        expect([motion, skips, r.busy(), r.view().hp["e1"]]).toEqual([motion, skips, true, V.hp["e1"]]);
        here = true;
        for (let t = 0; t < 3000; t += 16) clock.advance(16);
        expect([motion, skips, r.busy(), r.view().hp["e1"], r.view().hp["hero"]]).toEqual([motion, skips, false, 14, 9]);
      }
  });
});
