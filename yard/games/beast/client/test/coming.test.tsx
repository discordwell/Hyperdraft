// A room that is not over says so before it is: who comes in when everything here is shut in, on the desk and on a phone.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/coming.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/keys.ts";
import { soundOf } from "../../audio/cues.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import client from "../index.tsx";
import { DRESS, IN_CELLS_FIELD } from "../dress.tsx";
import { Fight, cageNow } from "../fight.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { SIDE_DOOR } from "../skin/names.ts";
import { stanced } from "../skin/foe-acts.ts";
import { comersOf, comingOf, sceneWith } from "../table.tsx";

function roomOf(room: string, difficulty: "regular" | "hard" = "regular"): BeastState {
  const deck = Array.from({ length: 10 }, () => ({ card: kindId("surprise"), upgraded: false }));
  return encounterState(game, { caseId: fightId(room as never), difficulty, soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1) as BeastState;
}

function opened(state: BeastState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  return store;
}

function drawn(room: string, w: number, h: number, form?: "phone", difficulty?: "hard", turns = 0): string {
  let s = roomOf(room, difficulty);
  for (let t = 0; t < turns; t++) {
    const r = client.engine.step(s, "endTurn:press" as never);
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  const store = opened(s);
  const b = form === undefined ? boxFor({ w, h }) : boxFor({ w, h }, form);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

// Regression (filmed, 2026-12-23): the counts waited on a desk and stood there all through a phone's fight.
describe("the bar over a fight", () => {
  it.each([["a desk", 1728, 934, undefined], ["a phone", 844, 390, "phone"], ["a small phone", 712, 300, "phone"]] as const)("draws none of the show's counts on %s", (_, w, h, form) => {
    const page = drawn("catcher", w, h, form);
    expect(page).not.toContain(`data-value-of="${IN_CELLS_FIELD}"`);
    expect(page.split("data-dress-waits").length - 1).toBeGreaterThan(0);
  });
});

// Regression (the first player, 2026-12-22): in the laundry, as it was then, two moths stood, the bar over the hand had two parts, and
// with both shut in a third moth came: nothing had said the room was not over.
describe("a room with more to come", () => {
  it("names who comes next where it stands in the dark, and puts no sign over it", () => {
    const page = drawn("catcher", 1728, 934);
    expect(page).toContain('data-tip="Next: SCP-3168"');
    for (const [w, h, form] of [[1728, 934, undefined], [712, 300, "phone"]] as const) {
      expect(drawn("catcher", w, h, form)).not.toContain('data-glyph="waits"');
      const { model } = opened(roomOf("catcher")).getSnapshot();
      const b = form === undefined ? boxFor({ w, h }) : boxFor({ w, h }, form);
      if (!b.ok) throw new Error("no box");
      const next = comingOf(model).map((c) => thingFigure(c.uid));
      expect(next.length).toBeGreaterThan(0);
      for (const f of sceneWith(DRESS)(model, b.box)!.figures) expect([f.id, f.dark], `${w} by ${h}`).toEqual([f.id, next.includes(f.id)]);
    }
  });

  it("gives who comes next a place of its own to tap on a phone", () => {
    expect(drawn("catcher", 712, 300, "phone")).toContain("Next: SCP-3168");
  });

  // content/hard.ts: on Hard one more stands at the door of some rooms of Acts 2 and 3 from turn one.
  it("says when one who comes in on a turn of his own does, and on the turn before shows what he first hits for by a hollow fist", () => {
    for (const [w, h, form] of [[1728, 934, undefined], [712, 300, "phone"]] as const) {
      const first = drawn("a3_dogs", w, h, form, "hard"), next = drawn("a3_dogs", w, h, form, "hard", 1);
      expect(first).toContain("Next: ");
      expect(first).toMatch(/Not in the fight yet\. \w+ comes in as turn 3 starts, or once everything here is shut in\./);
      expect(first).not.toContain("data-coming-hit");
      expect(next).toMatch(/Not in the fight yet\. \w+ comes in as your next turn starts, or once everything here is shut in\. \w+ hits for/);
      expect(next).toMatch(/data-coming-hit="[^"]+"/);
    }
    expect(drawn("a3_dogs", 1728, 934)).not.toContain("Not in the fight yet");
  });

  it("says nothing of the kind in a room that holds all it will", () => {
    for (const page of [drawn("moths", 1728, 934), drawn("moths", 712, 300, "phone")]) {
      // "Next: " alone is a thing's own next moves, too (client/table.tsx `movesAhead`).
      expect(page).not.toContain("Next: SCP-3168");
      expect(page).not.toContain("Not in the fight yet");
      expect(page).not.toContain("still to come");
    }
  });
});

const flat = (log: readonly unknown[]): readonly GameEvent[] => log.flatMap((x) => ((x as { children?: readonly unknown[] }).children !== undefined ? flat((x as { children: readonly unknown[] }).children) : [x as GameEvent]));

/** The step in which one more comes into this room, played there by scares and held doors, or by turns ended alone: the state before it and what it did. */
function coming(room: string, plays = true, difficulty: "regular" | "hard" = "regular"): { readonly from: BeastState; readonly to: BeastState; readonly events: readonly GameEvent[] } {
  const e = client.engine;
  let s = roomOf(room, difficulty);
  for (let i = 0; i < 60; i++) {
    const legal = e.legal(e.observe(s));
    const one = (start: string) => legal.find((l) => (l.key as string).startsWith(start));
    const r = e.step(s, ((plays ? one("play:") : undefined) ?? one("endTurn:hold") ?? one("endTurn"))!.key);
    if (!r.ok) throw new Error(r.reason);
    const events = flat(e.shown(r.log, e.observe(s), e.observe(r.state)));
    if (events.some((x) => x.e === "arrived")) return { from: s, to: r.state, events };
    s = r.state;
  }
  throw new Error(`nobody came into ${room} in 60 steps`);
}

// Regression (the browser's rest check, 2026-12-22): who came in as the room was cleared was drawn only once the turn had
// played to its end. Nothing was seen through its beat; then it stood there of a sudden, its dark figure sliding off
// beside it, and its nerve and its next move faded in after the page had said it was the player's turn.
describe("one who comes in as the room is cleared", () => {
  it("steps out of the dark where it stood, with its line, from its own cue on", () => {
    const { from, to, events } = coming("catcher");
    const e = client.engine;
    const [shown, obs] = [e.observe(from), e.observe(to)];
    const store = opened(from);
    const { shell } = store.getSnapshot().model;
    for (const size of [{ w: 1728, h: 934 }, { w: 1024, h: 768 }, { w: 750, h: 340 }]) {
      const b = boxFor(size, size.h < 500 ? "phone" : "desk");
      if (!b.ok) throw new Error("no box");
      let view = e.present(from);
      const at = (): Model => ({ obs, shown, view, legal: [], aim: null, rest: null, scene: 0, told: null, shell });
      const dark = comingOf(at());
      expect(dark.length).toBeGreaterThan(0);
      const spot = new Map(sceneWith(DRESS)(at(), b.box)!.figures.map((f) => [f.id, f.feet] as const));
      let came = 0;
      for (const event of events) {
        view = e.fold(view, event);
        if (event.e === "arrived") came++;
        const m = at();
        const { figures } = sceneWith(DRESS)(m, b.box)!;
        expect(comingOf(m), "the rest of them still stand dark").toEqual(dark.slice(came));
        const uid = event.e === "arrived" ? (event.enemy as unknown as number) : null;
        if (uid === null) continue;
        const it = figures.find((f) => f.id === thingFigure(uid))!;
        expect(it).toMatchObject({ kind: "fighter", dark: false, was: thingFigure(dark[came - 1]!.uid) });
        expect(it.feet, "where it stood").toEqual(spot.get(it.was!));
        expect(cageNow(m)!.things.map((x) => x.uid)).toContain(uid);
        const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => {}, box: b.box, dress: DRESS })));
        expect(page).toMatch(new RegExp(`data-thing-line="${thingFigure(uid)}"`));
        expect(page).toMatch(new RegExp(`data-intent-of="${thingFigure(uid)}"`));
      }
      expect(came).toBeGreaterThan(0);
    }
  });
});

// The coordinator, 2026-12-23: whoever waits at the side door on Hard is seen to open it and step in as the next turn starts.
describe("one who waits at the side door", () => {
  it("waits behind it, then steps out of the open door to its place, its sign over it, with the door's own sound", () => {
    for (const room of ["a3_parts", "a3_fence"]) {
      const { from, to, events } = coming(room, false, "hard");
      const e = client.engine;
      const [shown, obs] = [e.observe(from), e.observe(to)];
      const store = opened(from);
      const { shell } = store.getSnapshot().model;
      for (const size of [{ w: 1024, h: 768 }, { w: 750, h: 340 }]) {
        const b = boxFor(size, size.h < 500 ? "phone" : "desk");
        if (!b.ok) throw new Error("no box");
        const at = (view: Model["view"]): Model => ({ obs, shown, view, legal: [], aim: null, rest: null, scene: 0, told: null, shell });
        const figuresAt = (m: Model) => sceneWith(DRESS)(m, b.box)!.figures;
        const signs = (m: Model): string => {
          const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => {}, box: b.box, dress: DRESS })));
          return /<span style="position:absolute;left:([-\d.]+px;top:[-\d.]+px)[^>]*><span[^>]*>(?:(?!<span style="position:absolute).)*?data-coming-hit/.exec(page)?.[1] ?? "none";
        };
        const start = e.present(from);
        const before = at(start);
        const him = comersOf(before).find((c) => c.door)!;
        const waits = figuresAt(before);
        const [w, shut] = [waits.findIndex((f) => f.id === thingFigure(him.uid)), waits.findIndex((f) => f.art === SIDE_DOOR)];
        expect(shut, "it is in front of him").toBe(w + 1);
        const comes = events.findIndex((x) => x.e === "arrived");
        const after = at(events.slice(0, comes + 1).reduce((v, x) => e.fold(v, x), start));
        const uid = (events[comes] as unknown as { readonly enemy: number }).enemy;
        const inside = figuresAt(after);
        const [i, open] = [inside.findIndex((f) => f.id === thingFigure(uid)), inside.findIndex((f) => f.art === stanced(SIDE_DOOR, "let_in"))];
        expect(inside[i]).toMatchObject({ was: thingFigure(him.uid), height: waits[w]!.height });
        expect(open, "he is out in front of it").toBeLessThan(i);
        expect({ ...inside[open], art: null }, "the same door in the same place").toEqual({ ...waits[shut], art: null });
        const [stood, stands] = [waits[w]!, inside[i]!];
        expect(stood.feet.x, "never out of the room").toBeGreaterThanOrEqual(stands.feet.x);
        expect(Math.hypot(stood.feet.x - stands.feet.x, stood.feet.y - stands.feet.y) / stands.height, "he is seen to step in").toBeGreaterThan(0.15);
        expect(signs(before)).not.toBe("none");
        expect(signs(after)).not.toBe("none");
        expect(signs(after)).not.toBe(signs(before));
        expect(figuresAt({ ...after, shown: obs, view: null }).some((f) => f.id.startsWith("door:")), "nobody waits any more").toBe(false);
      }
      expect(events.filter((x) => x.e === "arrived").map((x) => soundOf(x))).toEqual(["door.opens"]);
    }
  });
});
