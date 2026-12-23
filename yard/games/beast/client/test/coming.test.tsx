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
import { kindId } from "../../mechanics/cage/cards.ts";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import client from "../index.tsx";
import { DRESS } from "../dress.tsx";
import { Fight, cageNow } from "../fight.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { comingOf, sceneWith } from "../table.tsx";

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

function drawn(room: string, w: number, h: number, form?: "phone", difficulty?: "hard"): string {
  const store = opened(roomOf(room, difficulty));
  const b = form === undefined ? boxFor({ w, h }) : boxFor({ w, h }, form);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

// Regression (the first player, 2026-12-22): in the laundry two moths stood, the bar over the hand had two parts, and
// with both shut in a third moth came: nothing had said the room was not over.
describe("a room with more to come", () => {
  it("names who comes next where it stands, and gives it a dark part of the bar", () => {
    const page = drawn("laundry", 1728, 934);
    expect(page).toContain('data-tip="Next: Hall Moth"');
    expect(page).toMatch(/data-chapters-coming="1"/);
    expect(page).toMatch(/data-room-bar[^>]*data-tip-line="[^"]*1 still to come|data-tip-line="[^"]*1 still to come[^"]*"[^>]*data-room-bar/);
  });

  it("gives who comes next a place of its own to tap on a phone", () => {
    expect(drawn("laundry", 712, 300, "phone")).toContain("Next: Hall Moth");
  });

  // content/hard.ts: on Hard one more stands at the door of some rooms of Acts 2 and 3 from turn one.
  it("says when one who comes in next turn does, and shows what it first hits for by an hourglass", () => {
    const says = "Not in the fight yet. He comes in as your next turn starts, or once everything here is shut in. He hits for";
    for (const page of [drawn("a2_typing", 1728, 934, undefined, "hard"), drawn("a2_typing", 712, 300, "phone", "hard")]) {
      expect(page).toContain("Next: ");
      expect(page).toContain(says);
    }
    expect(drawn("a2_typing", 1728, 934, undefined, "hard")).toMatch(/data-coming-hit="[^"]+"/);
    expect(drawn("a2_typing", 1728, 934)).not.toContain("Next: ");
  });

  it("says nothing of the kind in a room that holds all it will", () => {
    for (const page of [drawn("moths", 1728, 934), drawn("moths", 712, 300, "phone")]) {
      expect(page).not.toContain("Next: ");
      expect(page).not.toContain("still to come");
    }
  });
});

const flat = (log: readonly unknown[]): readonly GameEvent[] => log.flatMap((x) => ((x as { children?: readonly unknown[] }).children !== undefined ? flat((x as { children: readonly unknown[] }).children) : [x as GameEvent]));

/** The step that shuts the last thing here in, played there by scares and held doors: the state before it and what it did. */
function clearing(room: string): { readonly from: BeastState; readonly to: BeastState; readonly events: readonly GameEvent[] } {
  const e = client.engine;
  let s = roomOf(room);
  for (let i = 0; i < 60; i++) {
    const legal = e.legal(e.observe(s));
    const one = (start: string) => legal.find((l) => (l.key as string).startsWith(start));
    const r = e.step(s, (one("play:") ?? one("endTurn:hold") ?? one("endTurn"))!.key);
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
    const { from, to, events } = clearing("laundry");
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
