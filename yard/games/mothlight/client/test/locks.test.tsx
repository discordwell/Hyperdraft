// The Verger's locks on the hand (client/locks.tsx), at the desk and on a phone: on the cards he locks and no other, with
// how many cards open them, sprung with the second card played, back with an undo, and heard.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer, layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { fight } from "../../test/table.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";

const box = (r: ReturnType<typeof boxFor>): DesignBox => { if (!r.ok) throw new Error("no box"); return r.box; };
const BOXES = { desk: box(boxFor({ w: 1440, h: 900 })), phone: box(boxOf({ w: 844, h: 390 }, client.forms ?? [], { top: 0, right: 0, bottom: 0, left: 0 }, true, client.bleeds)) };

const tableOf = (s: GameState) => {
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  const drawn = (on: keyof typeof BOXES) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: BOXES[on] })));
  /** Each lock in the page, by the card it is on. */
  const locks = (on: keyof typeof BOXES) => {
    const cards = [...drawn(on).matchAll(/data-card-uid="(\d+)"|data-lock="(\w+)"/g)], seen: Record<string, string> = {};
    for (const [i, c] of cards.entries()) if (c[2] !== undefined) seen[cards.slice(0, i).findLast((x) => x[1] !== undefined)![1]!] = c[2];
    return seen;
  };
  /** Runs the step now played until the locks say this, and tells whether they did. */
  const until = (on: keyof typeof BOXES, word: string) => { for (let t = 0; t < 4000; t += 40) { if (Object.values(locks(on)).includes(word)) return true; clock.advance(40); } return false; };
  return { store, clock, drawn, locks, until };
};
/** First Light to the hand's ends, and five cards that cost little between. */
const doors = () => fight(["beam", "fold", "beam", "fold", "beam", "beam", "beam", "beam", "beam", "beam"], { room: "2_doors", foes: [400], lit: 3 });

describe("the Verger's locks on the hand", () => {
  for (const on of ["desk", "phone"] as const) it(`stand on the first card and the last, count down, spring open and come back with an undo (${on})`, () => {
    const t = tableOf(doors());
    expect(t.locks(on)).toEqual({ 1: "2", 5: "2" });
    expect(t.store.press("play:2")).toBeNull();
    t.store.settleNow();
    expect(t.locks(on)).toEqual({ 1: "1", 5: "1" });
    expect(t.store.press("play:4")).toBeNull();
    expect(t.locks(on)).toEqual({ 1: "1", 5: "1" });
    expect(t.until(on, "sprung")).toBe(true);
    expect(t.locks(on)).toEqual({ 1: "sprung", 5: "sprung" });
    t.store.settleNow();
    expect(t.store.undo()).toBe(true);
    expect(t.locks(on)).toEqual({ 1: "1", 5: "1" });
  });

  it("go with the hand as the turn ends, and fall on the next one once it is drawn", () => {
    const t = tableOf(doors()), seen = [t.locks("desk")];
    t.store.press("endTurn:");
    for (let ms = 0; ms < 6000; ms += 40) { t.clock.advance(40); const now = t.locks("desk"); if (JSON.stringify(now) !== JSON.stringify(seen.at(-1))) seen.push(now); }
    const { hand } = t.store.getSnapshot().obs!.screen as { readonly hand: readonly { readonly uid: number }[] };
    expect(seen.filter((x) => Object.keys(x).some((uid) => !["1", "5"].includes(uid)))).toEqual([{ [hand[0]!.uid]: "2", [hand.at(-1)!.uid]: "2" }]);
    expect(seen).toContainEqual({});
  });

  it("are told of on a phone where a locked card is held up", () => {
    const t = tableOf(doors());
    t.store.send({ kind: "local", msg: { t: "aim", card: 1 } });
    expect(t.drawn("phone")).toContain("Locked: play 2 more cards");
    t.store.send({ kind: "local", msg: { t: "aim", card: 2 } });
    expect(t.drawn("phone")).not.toContain("Locked: play");
  });

  it("are heard to shut and to open, once each", () => {
    const heard = (from: GameState, key: string) => {
      const { engine } = client, r = engine.step(from, key as never);
      if (!r.ok) throw new Error(key);
      const before = engine.observe(from), obs = engine.observe(r.state);
      const laid = layoutReplay(engine.present(from), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine, cues: client.cues, obs, before, timing: { level: "light", reach: () => 0 } }, "normal");
      return { to: r.state, locks: laid.cues.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && b.sound.startsWith("lock.") ? [b.sound] : []))) };
    };
    const one = heard(doors(), "play:2"), two = heard(one.to, "play:4"), end = heard(two.to, "endTurn:");
    expect([one.locks, two.locks, end.locks]).toEqual([[], ["lock.open"], ["lock.shut"]]);
  });
});
