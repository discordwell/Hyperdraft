// A painting that comes as a beat opens covers the whole page, so nothing of the turn may be played while it stands.
//
// Regression (watch-blows3, 2026-12-25): the mirror's painting stood for three seconds over the end of the turn that broke
// it, and the house's blow of 14 behind it was heard and never seen; a press then hurried the turn on, and left it standing.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalActions } from "@yard/core";
import { noir } from "@yard/content-noir";
import { edit, enc, end, start } from "../../../protocol/test/truth/helpers.ts";
import { shown } from "../shared/stands.ts";
import { assets, phoneFrame, render } from "./helpers.ts";

const storeOn = (state: GameState) => shown(state, { speed: "normal" });

/** Each fight whose painting comes with a later beat, at the hand that opens that beat as the turn ends, and the key that ends it. */
const opening = Object.values(noir.content.cases).flatMap((c) => {
  const beat = c.beats.findIndex((b) => b.panel !== undefined);
  return beat < 1 ? [] : [[c.id, beat] as const];
});

/** The fight, that many turns in. */
function after(turns: number, id: string): GameState {
  let state = edit(start(noir, { case: id, deck: ["sweet_talk", "sweet_talk", "sweet_talk", "case_file", "case_file", "duck", "jab"] }), (c) => { c.run.hp = c.run.maxHp = 999; });
  for (let i = 0; i < turns; i++) state = end(noir, state);
  return state;
}

/** The hand that ends the beat before it, a symbol or two short of done. */
function hand(id: string, beat: number, turns = 0): { readonly state: GameState; readonly key: string } {
  for (let placed = 7; placed >= 0; placed--) {
    const state = edit(after(turns, id), (c) => {
      const beats = enc(c).progress.beats;
      beats.slice(0, beat).forEach((b, n) => b.steps.forEach((st, k) => Object.assign(st, n === beat - 1 && k === b.steps.length - 1 ? { placed } : { filled: true, placed: 7 })));
    });
    for (const l of legalActions(noir, state)) {
      if (l.action.t !== "endTurn") continue;
      const t = storeOn(state);
      if (t.store.press(l.key) !== null) continue;
      for (let i = 0; i < 1200 && t.store.timeline.busy(); i++) {
        t.clock.advance(16);
        if (t.store.getSnapshot().beatPanel !== null) return { state, key: l.key };
      }
    }
  }
  throw new Error(`no hand opens the painting of ${id}`);
}

describe("a painting that comes in the middle of a turn", () => {
  it.each(opening)("holds the turn until it has gone, and a press takes it away: %s", (id, beat) => {
    const { state, key } = hand(id, beat);
    const play = (press: boolean) => {
      const t = storeOn(state);
      const behind: string[] = [], after: string[] = [];
      let stood = 0;
      t.store.timeline.subscribe((d) => { if (d.cue.t === "event") (t.store.getSnapshot().beatPanel === null ? after : behind).push(d.cue.event.e); });
      t.store.press(key);
      for (let i = 0; i < 2000 && t.store.timeline.busy(); i++) {
        t.clock.advance(16);
        if (t.store.getSnapshot().beatPanel === null) continue;
        stood += 16;
        if (press) { t.store.skip(); expect(t.store.getSnapshot().beatPanel).toBeNull(); }
      }
      return { behind, after, stood };
    };
    const seen = play(false), pressed = play(true);
    expect(seen.stood).toBeGreaterThan(1000);
    expect(seen.behind).toEqual(["beatOpened"]);
    expect(pressed.stood).toBeLessThan(40);
    expect(pressed.after).toEqual(seen.after);
  });
});

// Regression (watch-blows3, 2026-12-25): on a phone the Mayor's line came up in the middle of the turn and lay over the man
// who turned on him for 50, the best blow of that fight.
describe("a line said in the middle of a turn, on a phone", () => {
  it("waits until nobody is being hit any more, and is said then", async () => {
    await assets();
    // The mirror opens on a line of Ashworth's: in the first turn in which his house strikes as well.
    const [id, beat] = opening.find(([id]) => id.startsWith("the_ashworth_house"))!;
    let t = null as unknown as ReturnType<typeof storeOn>;
    for (let n = 0; t === null || !t.store.timeline.pending().some(({ cue }) => cue.t === "event" && cue.event.e === "hit"); n++) {
      const { state, key } = hand(id, beat, n);
      t = storeOn(state);
      t.store.press(key);
    }
    const spoken: boolean[] = [];
    while (t.store.timeline.busy()) {
      spoken.push(render(t.store, phoneFrame()).includes("data-line"));
      t.clock.advance(100);
    }
    expect(spoken.length).toBeGreaterThan(10);
    expect(spoken).not.toContain(true);
    expect(render(t.store, phoneFrame())).toContain("data-line");
  });
});
