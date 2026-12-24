// Who stays home for a card taken (stays.tsx; the critic, 2026-12-23: the game picked one by itself). What would break in
// silence: one sent home whom she never pressed, one of them marked beforehand, a press that cannot be taken back, and a
// bot of ours whose deck only grows.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, Clock, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { fresh, id, offered, runOf, shopping, taking } from "../../test/helpers/run.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { wentAfter } from "../brought.ts";
import { WentNote } from "../deck.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Model, PgObs, PgState, Shape } from "../shape.tsx";
import { moveKey } from "../shape.tsx";
import { Stays, kindsAsked, leavesRow, placeOfRow } from "../stays.tsx";

const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };
const enter = (s: GameState): PgState => engine.pack!.enter!(s) as PgState;
function storeAt(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(enter(state));
  return store;
}
const obsOf = (store: Store<Shape>): PgObs => store.obs()!;
const act = (store: Store<Shape>, key: string): void => expect(store.send({ kind: "act", key: key as ActionKey }), key).toBeNull();
const homeOf = (o: PgObs): number[] => o.deck!.cards.filter((c) => c.home).map((c) => c.uid);
/** What stands by her cards, on a desk or a phone. */
function shown(store: Store<Shape>, form: "desk" | "phone" = "desk", as: Partial<Model> = {}): string {
  const b = boxFor(form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form);
  if (!b.ok) throw new Error("no box");
  const m = { ...store.getSnapshot().model, ...as };
  const both = [createElement(Stays, { key: 1, m, box: b.box }), createElement(WentNote, { key: 2, m, box: b.box })];
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, ...both)));
}
/** After the run's first card taken. */
function taken(): Store<Shape> {
  const store = storeAt(offered(fresh(game), ["lanternfish"]));
  act(store, `takeCard:${id("lanternfish")}`);
  return store;
}

describe("a card taken by hand", () => {
  it.each(["desk", "phone"] as const)("sends nobody home, and shows each who may stay, none of them marked (%s)", (form) => {
    const store = taken();
    const o = obsOf(store);
    expect(homeOf(o)).toEqual([]);
    const kinds = kindsAsked(o);
    expect(kinds.map((k) => `${k.card.name} ${k.n}`)).toEqual(["Nip 2", "Scraps 1", "Rockfish 3", "Wreckfish 2"]);
    const page = shown(store, form);
    const each = page.split(/<span (?=[^>]*data-one=)/).slice(1).map((x) => x.slice(0, x.indexOf("</button>")));
    expect(each).toHaveLength(kinds.length);
    for (const k of kinds) expect(page).toContain(`data-action-key="${moveKey(k.card.uid as number, "home")}"`);
    const marks = /aria-(pressed|selected|checked|current)|data-(marked|selected|picked|lit)|disabled|autofocus/;
    for (const x of each) expect(x).not.toMatch(marks);
  });

  it("sends the one she presses and no other, and one tap takes it back and asks her again", () => {
    const store = taken();
    const asked = kindsAsked(obsOf(store));
    const rock = asked.find((k) => k.card.name === "Rockfish")!.card.uid as number;
    act(store, moveKey(rock, "home"));
    expect(homeOf(obsOf(store))).toEqual([rock]);
    expect(kindsAsked(obsOf(store))).toEqual([]);
    expect(shown(store)).toContain('data-control="put-back"');
    act(store, moveKey(rock, "down"));
    expect(homeOf(obsOf(store))).toEqual([]);
    expect(kindsAsked(obsOf(store))).toEqual(asked);
  });

  it("takes everyone along as she goes on, and holds nothing up", () => {
    const store = taken();
    const on = store.getSnapshot().model.legal.find((l) => l.key.startsWith("travel:"))!;
    act(store, on.key);
    expect(obsOf(store).screen.view).toBe("encounter");
    expect([homeOf(obsOf(store)), kindsAsked(obsOf(store)), shown(store)]).toEqual([[], [], ""]);
  });

  it("asks at the cleaners too, once for each card bought", () => {
    const store = storeAt(shopping(game, fresh(game), 900));
    const buy = (): string => store.getSnapshot().model.legal.find((l) => l.key.startsWith("buyCard:"))!.key;
    act(store, buy());
    act(store, buy());
    act(store, moveKey(kindsAsked(obsOf(store))[0]!.card.uid as number, "home"));
    expect(kindsAsked(obsOf(store)).length).toBeGreaterThan(0);
    act(store, moveKey(kindsAsked(obsOf(store))[0]!.card.uid as number, "home"));
    expect(kindsAsked(obsOf(store))).toEqual([]);
    expect(homeOf(obsOf(store))).toHaveLength(2);
  });
});

describe("who came back by themselves", () => {
  // Regression (a player, 2026-12-24): while the prize of Act 2's boss still stood, the note of the step into Act 3 read "Act 2 needs 12 cards".
  it("is told with the act that asked for them, also while the page of the act before still stands", () => {
    const o = obsOf(taken()), [one] = o.deck!.cards;
    const before = { ...o, deck: { ...o.deck!, asks: [], cards: o.deck!.cards.map((c) => (c === one ? { ...c, home: true } : c)) } } as PgObs;
    const after = { ...before, run: { ...o.run, act: 2 }, deck: { ...before.deck!, cards: o.deck!.cards, least: 12 } } as PgObs;
    const store = taken(), went = wentAfter(null, { action: { t: "nextAct" } as never, before, after });
    const local = { ...store.getSnapshot().model.local, went };
    for (const m of [{ obs: after, shown: before, local }, { obs: after, shown: after, local }]) expect(shown(store, "desk", m)).toContain("Act 2 needs 12 cards: ");
  });
});

describe("a player of the pack's on the page", () => {
  it("follows the advice, so its deck is what it is in a run nobody plays by hand", () => {
    const s = offered(fresh(game), ["lanternfish"]);
    const key = `takeCard:${id("lanternfish")}`;
    const keys = engine.pack!.route(enter(s), [key]);
    const [home] = runOf(taking(game, fresh(game), ["lanternfish"])).home;
    expect(keys).toEqual([key, moveKey(home!, "home")]);
  });
});

describe("the row as it empties", () => {
  const kinds = kindsAsked(obsOf(taken()));
  it("lets the one she sent swim home and the others go back, and only that one while more are asked for", () => {
    const [one] = kinds;
    expect(leavesRow(kinds, [], [one!.card.uid as number]).map((x) => x.to)).toEqual(["home", "back", "back", "back"]);
    expect(leavesRow(kinds, kinds.slice(1), [one!.card.uid as number]).map((x) => x.i)).toEqual([0]);
    expect(leavesRow(kinds, [], []).map((x) => x.to)).toEqual(["back", "back", "back", "back"]);
  });

  // Regression: at a phone's shop Nip's last words lay behind LEAVE, and all of them were read at 12 px.
  // And in a window of 1280 by 720 "Wreckfish ×2" stood on two lines over the bank's edge; in one of 1024 the row slides.
  it.each([["desk", 1728, 934], ["desk", 1440, 900], ["desk", 1280, 720], ["desk", 1024, 768], ["phone", 844, 390]] as const)("has room for each one's words, on a %s of %i by %i", (form, w, h) => {
    const b = boxFor({ w, h }, form);
    if (!b.ok) throw new Error("no box");
    for (const view of ["board", "fence"]) {
      const kinds = kindsAsked(obsOf(taken())), { row, stands } = placeOfRow(b.box, view, kinds);
      expect(row.x + row.w).toBeLessThanOrEqual(b.box.size.w);
      expect(row.y + row.h).toBeLessThanOrEqual(b.box.size.h - (form === "phone" && view === "fence" ? PHONE.tap : 0));
      const size = form === "phone" ? 15 : 16, end = stands.at(-1)!;
      if (w === 1024) expect(row.w % end.w, "as many as are in sight stand whole").toBe(0);
      else expect(end.x + end.w).toBeLessThanOrEqual(row.w);
      kinds.forEach(({ card }, i) => {
        const { w: wide, one } = stands[i]!, words = wide - one.w - (form === "phone" ? 12 : 16);
        // As wide as the page has measured them at 15 px in so many lines ("Drop 2 food." is never broken).
        const least = { Nip: [135, 109], Scraps: [91, 91], Rockfish: [84, 84], Wreckfish: [100, 96] }[card.name]![form === "phone" ? 0 : 1]!;
        expect(words, `${card.name} at ${view}`).toBeGreaterThanOrEqual((least * size) / 15);
      });
    }
  });
});
