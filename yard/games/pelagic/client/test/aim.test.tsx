// A card with a foe, by both gestures (LN2061c; the T7 fight unit, round 1, 2026-12-20): every card of the pool that is
// played at a foe or a kin (its fall data's `aim`) is played by a drag onto its foe and by a press on the card and then
// one on its foe; while it is held, every foe it can go to is ringed and no other is. A kin-only card never goes to the
// hunter. Each card is read from the pack, put in the hand of a dev seed's first fight with mana to pay it.
// From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/aim.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardId } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { cardOf } from "../../mechanics/fall/data.ts";
import { engine } from "../engine.tsx";
import { Fight, playAt, playsOf, pressCard, soleTargetPlay } from "../fight.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { DROP, FIG } from "../shape.tsx";
import { isHunter } from "../table.tsx";

type State = Shape["state"];
const DEV_SEED = 7;

function firstFight(): State {
  const s = engine.newRun({ seed: DEV_SEED, difficulty: "regular", variant: null }, NEW_PROFILE as Shape["profile"]);
  for (const l of engine.legal(engine.observe(s))) {
    if (!(l.key as string).startsWith("travel:")) continue;
    const r = engine.step(s, l.key);
    if (r.ok && engine.observe(r.state).screen.view === "encounter") return r.state;
  }
  throw new Error("no stop of the first row opens a fight");
}

/** The fight with `card` in place of its first hand card (same uid), and mana of every colour to pay for it. */
function holding(s: State, card: string): { readonly s: State; readonly uid: number } {
  const inner = structuredClone(s.inner) as unknown as {
    run: { deck: Record<string, { uid: number; card: string; tier: number }> };
    screen: { enc: { piles: { hand: { uid: number }[] }; mech: { fall: { mana: Record<string, number> } } } };
  };
  const uid = inner.screen.enc.piles.hand[0]!.uid;
  const at = inner.run.deck[String(uid)];
  if (at === undefined) throw new Error("a hand card the deck does not hold");
  at.card = card;
  at.tier = 0;
  inner.screen.enc.mech.fall.mana = { glow: 9, drift: 9, heat: 9, any: 9 };
  return { s: { ...s, inner: inner as unknown as State["inner"] }, uid };
}

/** The cards of the pool that go at one foe and ask nothing more, each with what it goes to. */
const AIMED = Object.keys(game.content.cards).flatMap((id) => {
  const ask = cardOf(game, id as CardId)?.faces[0].ask;
  return ask === undefined || (ask.of !== "foe" && ask.of !== "kin") || ask.least !== 1 || ask.most !== 1 ? [] : [{ id, aim: ask.of }];
});

function drawnHeld(s: State, uid: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  store.send({ kind: "local", msg: pressCard(playsOf(store.getSnapshot().model.legal, uid), null, uid)! });
  const m = store.getSnapshot().model;
  expect(m.local.hand?.card).toBe(uid);
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => null, box: b.box })));
}

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Whether the page lights a foe as one the card held can go to. */
const ringed = (html: string, uid: number): boolean => new RegExp(`data-drop="${DROP.foe(uid)}" data-aimed=""`).test(html);

describe("a card played at a foe", () => {
  const start = firstFight();

  it("is in the pool: the aimed cards are read from the pack", () => {
    expect(AIMED.length).toBeGreaterThan(0);
  });

  for (const { id, aim } of AIMED)
    it(`${id} goes to every ${aim === "kin" ? "kin" : "foe"} by a drag and by a press then a press, each lit while it is held`, () => {
      const { s, uid } = holding(start, id);
      const obs = engine.observe(s);
      if (obs.screen.view !== "encounter") throw new Error("not a fight");
      const foes = obs.screen.enemies;
      const plays = playsOf(engine.legal(obs), uid);
      expect(plays.length, `${id} has a play`).toBeGreaterThan(0);
      expect(plays.every((p) => p.target !== null), `${id} is played at a foe`).toBe(true);
      const targets = new Set(plays.map((p) => p.target!));
      for (const e of foes) {
        const to = targets.has(e.uid as number);
        if (aim === "kin" && isHunter(e)) expect(to, `${id} never goes to the hunter`).toBe(false);
        if (aim === "foe") expect(to, `${id} goes to ${e.name}`).toBe(true);
      }
      // By a drag: dropped on each foe it can go to, it is played there; on any other, nothing.
      for (const e of foes) {
        const key = plays.find((p) => p.target === (e.uid as number))?.key ?? null;
        expect(playAt(plays, DROP.foe(e.uid as number)), `${id} dropped on ${e.name}`).toBe(key);
      }
      expect(playAt(plays, DROP.stage), `${id} dropped on the open stage`).toBe(soleTargetPlay(plays));
      // The gesture the input loop makes for each play is the drag onto that foe.
      for (const p of plays) {
        const g = gestures(engine.legal(obs).find((l) => l.key === p.key)!, obs);
        expect(g, p.key as string).toEqual({ kind: "drag", from: `[data-card-uid="${uid}"]`, to: `[data-drop="${DROP.foe(p.target!)}"]` });
      }
      // By a press then a press: picked up, each foe it can go to is lit and takes the press that plays it there.
      const html = drawnHeld(s, uid);
      for (const e of foes) {
        const key = plays.find((p) => p.target === (e.uid as number))?.key ?? null;
        expect(ringed(html, e.uid as number), `${e.name} lit while ${id} is held`).toBe(key !== null);
        if (key !== null) expect(html, `${e.name} takes the press that plays ${id} there`).toContain(`data-action-key="${esc(key as string)}"`);
      }
    });
});

/** The keys of the hand's plays are the engine's own: a play's key names its card and its foe. */
describe("the plays of a card", () => {
  it("are read off the legal actions, a play's foe from its action", () => {
    const { s, uid } = holding(firstFight(), AIMED[0]!.id);
    const legal = engine.legal(engine.observe(s));
    for (const p of playsOf(legal, uid)) expect(p.key as string).toBe(`play:${uid}:e${p.target}` as ActionKey);
  });
});
