// A one-hand room's signs on the floor (client/one-hand.tsx `Mores`, client/table.tsx `FightLayout.signs`). Regression (a
// fresh player, 2026-12-23): in the Post Room the Forget-Me-Not lay almost whole behind the sign of what it sleeps on.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { PresenceContext } from "../../../../packages/shell/src/ui/presence.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { ONE_HAND } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { counted } from "../engine.tsx";
import client from "../index.tsx";
import { cageNow } from "../fight.tsx";
import { Mores } from "../one-hand.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { fightLayout } from "../table.tsx";
import { DRESS } from "../dress.tsx";

const DECK = ["surprise", "put_up_bars", "surprise", "hello", "duck", "surprise", "put_up_bars", "duck", "hello", "surprise"] as const;
const SIZES = [[1728, 934, "desk"], [1280, 720, "desk"], [1024, 768, "desk"], [844, 390, "phone"], [712, 300, "phone"]] as const;

/** A room as dealt, then after each of the first cards that can be played in it. */
function states(id: (typeof ONE_HAND)[number][number], cards: number): readonly GameState[] {
  let s = encounterState(game, { caseId: id, difficulty: "regular", soured: false, deck: DECK.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 3);
  const out = [s];
  for (let i = 0; i < cards && s.screen.screen === "encounter"; i++) {
    const play = counted(s as unknown as BeastState).legal.find((l) => l.action.t === "play");
    if (play === undefined) break;
    const r = step(game, s, play.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    s = r.state;
    out.push(s);
  }
  return out;
}

function storeOn(s: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as unknown as BeastState);
  store.settleNow();
  return store;
}

describe("a room one hand long", () => {
  it("hangs every sign clear of the thing it belongs to, however small, at every size, as dealt and as the hand is played", () => {
    let signs = 0;
    let whole = 0;
    const stood = new Map<string, readonly [number, number]>();
    for (const id of ONE_HAND.flat())
      for (const s of states(id, 2)) {
        const store = storeOn(s);
        for (const [w, h, form] of SIZES) {
          const b = boxFor({ w, h }, form);
          if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
          const html = renderToStaticMarkup(createElement(BoxContext.Provider, { value: b.box }, createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box }))));
          const l = fightLayout(DRESS, store.getSnapshot().model as Model, b.box)!;
          // Nobody who is still out moves as the hand is played (one that wakes is drawn at another height).
          for (const t of l.things.filter((x) => x.stand !== "cage")) {
            const at = `${id}, ${w}x${h}, ${t.uid}`;
            const feet = [t.box.x + t.box.w / 2, t.box.y + t.box.h] as const;
            const was = stood.get(at) ?? feet;
            expect(Math.max(Math.abs(feet[0] - was[0]), Math.abs(feet[1] - was[1])), at).toBeLessThanOrEqual(1.5);
            stood.set(at, was);
          }
          for (const sign of html.split(/(?=<div [^>]*(?:data-one-more|data-sleeps-on)=")/).slice(1)) {
            const uid = Number(/(?:data-one-more|data-sleeps-on)="(\d+)"/.exec(sign)![1]);
            const at = `${id}, ${w}x${h}, ${uid}`;
            const thing = l.things.find((t) => t.uid === uid)!;
            if (thing.stand === "cage") continue;
            const [left, foot] = ["left", "top"].map((k) => Number(new RegExp(`[;"]${k}:([\\d.]+)px`).exec(/style="([^"]*)"/.exec(sign)![0])![1])) as [number, number];
            signs++;
            // The widest sign's half, by what the page draws at most (one-hand.tsx `addWide`), stays inside the picture.
            if (!sign.includes("data-twice=")) expect(left + (sign.includes("data-sleeps-on=") ? (form === "phone" ? 30 : 75) : form === "phone" ? 18 : 38), at).toBeLessThanOrEqual(w);
            if (/^<div[^>]*>(?:\s*<span(?![^>]*data-twice)[^>]*>)*\s*<span data-twice=/.test(sign)) {
              // The card a copy would be of stands whole past its thing, inside the picture.
              whole++;
              expect(left, at).toBeGreaterThanOrEqual(thing.box.x + thing.box.w - 1);
              expect(left + Number(/data-twice="\d+"[^>]*?width:([\d.]+)px/.exec(sign)![1]), at).toBeLessThanOrEqual(l.stage.x + l.stage.w);
              continue;
            }
            // Its glyphs' height and its paper's edge over its foot.
            const own = sign.slice(0, sign.indexOf("</div>"));
            const tall = Math.max(...[...own.matchAll(/<svg[^>]*? height="([\d.]+)"/g)].map((x) => Number(x[1])));
            expect(tall, at).toBeGreaterThan(8);
            expect(foot - tall - 4, at).toBeGreaterThanOrEqual(thing.box.y + thing.box.h);
          }
        }
      }
    expect(signs).toBeGreaterThan(200);
    expect(whole).toBeGreaterThan(0);
  });

  // Regression (filmed, 2026-12-23): on the way in, the prices stood on the empty floor for a second before anybody came.
  it("shows what a thing would add once the thing stands there, as its line does", () => {
    let signs = 0;
    for (const id of ONE_HAND.flat()) {
      const store = storeOn(states(id, 0)[0]!), cage = cageNow(store.getSnapshot().model as Model)!;
      const seen = (present: ReadonlySet<string>) => {
        const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PresenceContext.Provider, { value: present as never }, createElement(Mores, { cage, turn: null, plays: [], feetOf: (uid) => ({ x: uid * 100, y: 500, beside: uid * 100 + 50 }) }))));
        return new Map([...html.matchAll(/<div [^>]*(?:data-one-more|data-sleeps-on)="(\d+)"[^>]*>/g)].map((m) => [Number(m[1]), !m[0].includes("visibility:hidden")]));
      };
      const [first] = cage.things;
      for (const [uid, shown] of seen(new Set())) { signs++; expect(shown, `${id}, ${uid}, nobody in yet`).toBe(false); }
      for (const [uid, shown] of seen(new Set([thingFigure(first!.uid)]))) expect(shown, `${id}, ${uid}, the first one in`).toBe(uid === first!.uid);
    }
    expect(signs).toBeGreaterThan(5);
  });
});
