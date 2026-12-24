// A card played on what it is for, by both gestures (LN2061c; the contract's 3.2 and 3.3): every card of the pack that
// names something, or that may come young, is played by a drag onto it and by a press on the card and then one on it,
// through client/play.ts, as the page does it; and while it is up, all it can name is ringed and nothing else is. Each
// card is put in the hand of a turn with fish, kin, sources and a spent pile, with mana to pay it. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/aim.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { boardOf } from "../board/board.ts";
import { engine } from "../engine.tsx";
import { Fight, pressCard } from "../fight.tsx";
import client from "../index.tsx";
import type { Dropped } from "../play.ts";
import { FULL, dropOn, dropsFor, keyOver, namesOf, playKey, ridesOf, solePlay, taken } from "../play.ts";
import type { HandHeld, PgState, Shape } from "../shape.tsx";
import { DROP } from "../shape.tsx";
import { ASKING, GUESTS, busyTurn, fallView, holding, playsToTry } from "./held.ts";

const start = busyTurn(engine);

function storeOf(s: PgState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

/** The page with the card picked up by a press. */
function drawnHeld(s: PgState, uid: number): string {
  const store = storeOf(s);
  store.send({ kind: "local", msg: pressCard(null, uid) });
  const m = store.getSnapshot().model;
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => null, box: b.box })));
}

describe("a card that names something", () => {
  it("is in the pack, and the turn it is tried on has fish, a source and a spent pile", () => {
    const f = fallView(engine, start);
    expect(ASKING.length).toBeGreaterThan(10);
    expect([f.followers.length, f.sources.length, f.kin.length].every((n) => n > 0)).toBe(true);
  });

  for (const id of ASKING)
    for (const tier of [0, 1])
      it(`${id}${tier > 0 ? ", practised," : ""} is played on it by a drag and by presses, with the numbers of that play`, () => {
        const { s, uid } = holding(start, id, tier);
        const t = engine.observe(s).turn!;
        const view = fallView(engine, s).hand.find((x) => x.card === uid)!;
        const keys = playsToTry(engine, s, view, playKey);
        expect(keys.length, "it has a play").toBeGreaterThan(0);
        for (const key of keys)
          for (const by of ["drag", "press"] as const) {
            let was: HandHeld | null = by === "press" ? taken(uid) : null;
            let d: Dropped = { do: "back" };
            const drops = dropsFor(view, key, by);
            for (const [i, drop] of drops.entries()) {
              if (i === drops.length - 1) expect(keyOver(t, view, was, drop), `${key} is what the page says over ${drop}`).toBe(key);
              d = dropOn(t, view, was, drop);
              if (d.do === "hold") was = d.held;
            }
            expect(d, `${key} by ${by}: ${drops.join(", ")}`).toEqual({ do: "act", key });
          }
      });

  // One Body's second follower was drawn on the first one's back as the card came over it, and was gone from under the press (2026-12-22).
  it("leaves each of hers in its one place while it is held over what it names", () => {
    for (const id of ASKING)
      for (const tier of [0, 1]) {
        const { s, uid } = holding(start, id, tier);
        const view = fallView(engine, s).hand.find((x) => x.card === uid)!;
        for (const key of playsToTry(engine, s, view, playKey)) {
          const figs = boardOf(storeOf(s).getSnapshot().model, { t: "key", key: key as never })!.fish.flatMap((f) => [f.fig, ...f.riders.map((g) => g.fig)]);
          expect(figs.length, `${id}: ${key}`).toBe(new Set(figs).size);
        }
      }
  });

  it("rings all it can name while it is up, and nothing else in the water or among the sources", () => {
    for (const id of ASKING) {
      const { s, uid } = holding(start, id);
      const view = fallView(engine, s).hand.find((x) => x.card === uid)!;
      const html = drawnHeld(s, uid);
      const names = new Set([...namesOf(view), ...ridesOf({ aboard: view.aboard, full: [] })]);
      const f = fallView(engine, s);
      for (const drop of [...f.followers.map((x) => DROP.follower(x.id)), ...f.kin.map((k) => DROP.foe(k.uid)), ...f.sources.map((x) => DROP.source(x.card))])
        expect(new RegExp(`data-drop="${drop}" data-(?:aimed|named)=""`).test(html), `${id}: ${drop} is ringed`).toBe(names.has(drop));
      for (const uid2 of view.aims.cards.filter((c) => !f.hand.some((x) => x.card === c))) expect(html, `${id}: the spent card ${uid2} stands in the open row`).toContain(`data-drop="${DROP.card(uid2)}"`);
    }
  });
});

describe("a card no play takes", () => {
  // Regression (the player of 2026-12-22): picked up and pressed on a foe, a Nip she could not pay for did nothing; the
  // press opened the foe's page of the rules.
  it("says why where it is pressed on the water, and nothing under it takes the press", () => {
    const { s, uid } = holding(start, "nip");
    const at = structuredClone(s);
    (at.inner as unknown as { screen: { enc: { mech: { fall: { mana: Record<string, number> } } } } }).screen.enc.mech.fall.mana = { glow: 0, drift: 0, heat: 0, any: 0 };
    const html = drawnHeld(at, uid);
    expect(html).toContain('data-control="aim-stage"');
    expect(/<div inert=""[^>]*>[\s\S]*data-drop="e\d+"/.test(html)).toBe(true);
    expect(drawnHeld(s, uid)).not.toMatch(/<div inert=""[^>]*style="display:contents"/);
  });
});

describe("a guest", () => {
  /** The start with `aboard` guests on the first of hers, by playing them there, and the last guest in the hand. */
  const withAboard = (aboard: number): { readonly s: PgState; readonly uid: number; readonly host: number } => {
    let s = start;
    const host = fallView(engine, s).followers.find((f) => f.young === null)!.id;
    for (let i = 0; i < aboard; i++) {
      const h = holding(s, "remora");
      const r = engine.step(h.s, `play:${h.uid}>on=f${host}` as never);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
    }
    const h = holding(s, "tongue_louse");
    return { s: h.s, uid: h.uid, host };
  };
  const viewIn = (s: PgState, uid: number) => fallView(engine, s).hand.find((x) => x.card === uid)!;

  it("is one of the pack's seven, and each can be let go on any of hers with room", () => {
    expect(GUESTS).toHaveLength(7);
    const f = fallView(engine, start);
    for (const id of GUESTS) {
      const { s, uid } = holding(start, id);
      expect([...viewIn(s, uid).aboard].sort(), id).toEqual(f.followers.map((x) => x.id).sort());
    }
  });

  it("lights those with room, and one that carries two is not lit, says it is full and refuses it", () => {
    const { s, uid, host } = withAboard(2);
    const view = viewIn(s, uid);
    const t = engine.observe(s).turn!;
    expect([view.full, view.aboard.includes(host)]).toEqual([[host], false]);
    const html = drawnHeld(s, uid);
    expect(new RegExp(`data-drop="${DROP.follower(host)}" data-named=""`).test(html)).toBe(false);
    expect(html).toContain(`data-full="${host}"`);
    for (const id of view.aboard) expect(html, `${id} is lit`).toMatch(new RegExp(`data-drop="${DROP.follower(id)}" data-named=""`));
    expect(dropOn(t, view, null, DROP.follower(host))).toEqual({ do: "back", why: FULL });
    expect(dropOn(t, view, taken(uid), DROP.follower(host))).toEqual({ do: "hold", held: taken(uid), why: FULL });
    expect(keyOver(t, view, null, DROP.follower(host)), "nothing is shown of a play that would not be made").toBeNull();
  });

  it("rides or swims by where it is let go, so Enter alone never says which", () => {
    const { s, uid, host } = withAboard(1);
    const t = engine.observe(s).turn!;
    const view = viewIn(s, uid);
    expect(dropOn(t, view, null, DROP.follower(host))).toEqual({ do: "act", key: `play:${uid}>on=f${host}` });
    expect(dropOn(t, view, null, DROP.stage)).toEqual({ do: "act", key: `play:${uid}` });
    expect(solePlay(t, view, true)).toBeNull();
  });
});

describe("a source", () => {
  it("is laid by letting it go on the water, over the mana or on a source that lies there", () => {
    // Regression (2026-12-22): over the mana, where a player carries it first, it went back to the hand without a word.
    const h = fallView(engine, start).hand.find((x) => x.kind === "source")!;
    const { s, uid } = { s: start, uid: h.card };
    const t = engine.observe(s).turn!;
    const lays = { do: "act", key: `play:${uid}` };
    for (const drop of [DROP.stage, DROP.pool, DROP.source(fallView(engine, s).sources[0]!.card)]) expect(dropOn(t, h, null, drop), drop).toEqual(lays);
    const other = fallView(engine, s).hand.find((x) => x.kind !== "source")!;
    expect(dropOn(t, other, null, DROP.pool)).toEqual({ do: "back" });
  });
});
