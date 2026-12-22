// The hand in a fight (LN4015, the owner on this game, 2026-12-12: "sometimes I will click on a card and I don't actually
// want to play it ... I need to drag it fully to make it clear that I want to play"): a press on a card picks it up and
// shows where it goes, a press there plays it, and no press on the card does. Regression (2026-12-22): a card with one
// play (a card with no target, and any card against one foe) took no press at all, so it could only be dragged.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Shape } from "../engine.tsx";
import { aims, playAt, playsOf } from "../fight.tsx";
import client from "../index.tsx";
import { enemyId } from "../table.tsx";

const storeOf = (s: Shape["state"], aim: number | null = null): Store<Shape> => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  if (aim !== null) store.send({ kind: "local", msg: { t: "aim", card: aim } });
  return store;
};
const drawn = (store: Store<Shape>): string => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
};
/** The keys the page's controls of one name carry. */
const keysOf = (markup: string, control: string): string[] => [...markup.matchAll(/<button[^>]*>/g)].map((x) => x[0]).filter((t) => t.includes(` data-control="${control}"`)).map((t) => t.match(/ data-action-key="([^"]*)"/)?.[1] ?? "");

/** Every scripted fight's cards that can be played now, each with its plays. */
const hands = client.frames.scripted().flatMap((f) => {
  if (f.save === null || !f.tags.includes("page:fight")) return [];
  const s = f.save as Shape["state"];
  const legal = client.engine.legal(client.engine.observe(s));
  const uids = [...new Set(legal.flatMap((l) => (l.action.t === "play" ? [l.action.card as number] : [])))];
  return uids.map((uid) => ({ frame: f.id, s, uid, plays: playsOf(legal, uid) }));
});
const of = (what: string, pick: (h: (typeof hands)[number]) => boolean) => {
  const h = hands.find(pick);
  if (h === undefined) throw new Error(`no scripted fight has ${what}`);
  return h;
};

describe("a card of the hand", () => {
  const free = of("a card with no target", (h) => h.plays.some((p) => p.target === null));
  const sole = of("a card with one foe to be for", (h) => h.plays.length === 1 && aims(h.plays));
  const several = of("a card with several foes to be for", (h) => h.plays.length > 1 && aims(h.plays));

  it("with no target is picked up by a press and played by a press on the stage, there only while it is held", () => {
    expect(keysOf(drawn(storeOf(free.s)), "play-here")).toEqual([]);
    expect(keysOf(drawn(storeOf(free.s, free.uid)), "play-here")).toEqual([free.plays[0]!.key]);
    expect(keysOf(drawn(storeOf(several.s, several.uid)), "play-here")).toEqual([]);
  });

  it("with a target is played by a press on any foe it can be for, however many stand", () => {
    for (const h of [sole, several]) {
      const m = drawn(storeOf(h.s, h.uid));
      expect(keysOf(m, "aim-at").sort(), h.frame).toEqual(h.plays.map((p) => p.key as string).sort());
      expect(keysOf(drawn(storeOf(h.s)), "aim-at"), h.frame).toEqual([]);
    }
  });

  it("says what to do next once it is picked, and nothing at rest", () => {
    for (const h of [free, sole, several]) {
      expect(drawn(storeOf(h.s, h.uid)), h.frame).toContain("Click where it goes.");
      expect(drawn(storeOf(h.s)), h.frame).not.toContain("where it goes.");
    }
  });

  it("is played by a drop where it goes, and by a drop on the open stage where one foe is all it can be for", () => {
    expect(playAt(free.plays, "stage")).toBe(free.plays[0]!.key);
    expect(playAt(sole.plays, "stage")).toBe(sole.plays[0]!.key);
    expect(playAt(several.plays, "stage")).toBeNull();
    for (const p of several.plays) expect(playAt(several.plays, enemyId(p.target!))).toBe(p.key);
    for (const h of [free, sole, several]) expect(playAt(h.plays, null)).toBeNull();
  });
});
