// UNDO. The owner, 24 December, of every roguelike: "I would like undo to be *much* more generous in regular mode [...] It
// should also let you undo shopping decisions and choices when you haven't moved on yet". On Hard a choice that showed what
// nobody could know before it stands.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, relicId } from "../../../../packages/core/src/index.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { FITTING_KEYS } from "../../content/keys.ts";
import type { Difficulty } from "../../test/helpers/road-stops.ts";
import { DIFFICULTIES, standing } from "../../test/helpers/road-stops.ts";
import client from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { redrawOver, tagsWith } from "./page-at.tsx";
import { begun, changed, storeOn } from "./play.ts";
import cards from "./saves/cards.json" with { type: "json" };

const at = (inner: GameState): Store<Shape> => storeOn({ inner, seam: [] }, { speed: "instant" });
/** The page as she sees it: all she can read of the run and all she can press. */
const seen = (store: Store<Shape>): string => {
  const { obs, legal } = store.getSnapshot().model;
  return JSON.stringify([obs!.inner, obs!.road, legal.map((l) => l.key)]);
};
const depth = (store: Store<Shape>): number => store.getSnapshot().shell.undoDepth;
const keys = (store: Store<Shape>): readonly string[] => store.getSnapshot().legal.map((l) => String(l.key));
const fights = (store: Store<Shape>): boolean => store.getSnapshot().model.obs!.inner.screen.view === "encounter";
/** Presses the first key that begins so. */
function does(store: Store<Shape>, starts: string): void {
  const key = keys(store).find((k) => k.startsWith(starts));
  expect(key, `${starts} of ${keys(store).join(" ")}`).toBeDefined();
  expect(store.send({ kind: "act", key: key as never }), key).toBeNull();
  store.settleNow();
}
function back(store: Store<Shape>): void {
  expect(store.send({ kind: "undo" })).toBeNull();
  store.settleNow();
}

const shop = (difficulty: Difficulty): GameState => standing("shop", { difficulty, money: 180 });
/** A fight just won, by a run kept from play, and what it offers. */
const reward = (difficulty: Difficulty, ...queue: readonly unknown[]): GameState => {
  const s = cloneState(cards.state.inner as unknown as GameState);
  (s.run as { difficulty: Difficulty }).difficulty = difficulty;
  s.screen = { ...s.screen, queue } as unknown as GameState["screen"];
  return s;
};
const CARDS = { choice: "card", options: ["rivet_gun", "kitchen_car", "cut_loose"].map((card) => ({ card, tier: 0 })) };
const FITTINGS = { choice: "prizeRelic", options: [relicId("salvage_hook"), relicId("ash_pan")] };

describe("UNDO", () => {
  it.each(DIFFICULTIES)("takes back all she did at a stop, one step at a time, from the chart too: %s", (difficulty) => {
    const water = standing("water", { difficulty });
    for (const [from, steps] of [
      [shop(difficulty), ["buyCard", "buyRelic", "removeCard", "leaveFence"]],
      [reward(difficulty, CARDS), ["takeCard"]],
      [reward(difficulty, CARDS), ["skipCard"]],
      [water, ["offDuty:study", "upgrade"]],
      [water, ["offDuty:rest"]],
    ] as const) {
      const store = at(from), pages = [seen(store)];
      for (const step of steps) {
        does(store, step);
        pages.push(seen(store));
      }
      for (const page of pages.reverse().slice(1)) {
        back(store);
        expect(seen(store), steps.join()).toBe(page);
      }
      expect(depth(store)).toBe(0);
    }
  });

  it("takes back every answer to every pick-up and find, on Hard unless it began a fight or showed what she could not know", () => {
    const stands: Record<Difficulty, number> = { regular: 0, hard: 0 };
    for (const difficulty of DIFFICULTIES)
      for (const kind of ["pickup", "find"] as const)
        for (const act of [1, 2, 3] as const) {
          const from = standing(kind, { difficulty, act }), was = seen(at(from));
          for (const key of keys(at(from)).filter((k) => k.includes("road:"))) {
            const store = at(from);
            does(store, key);
            if (depth(store) === 0) {
              stands[difficulty]++;
              continue;
            }
            expect(difficulty === "hard" && fights(store), key).toBe(false);
            back(store);
            expect(seen(store), key).toBe(was);
          }
        }
    expect([stands.regular, stands.hard > 0 && stands.hard < 12]).toEqual([0, true]);
  });

  it("leaves standing on Hard, and on Hard alone, a train that has set out, an offer opened, and a card made better by chance", () => {
    const betters = FITTING_KEYS.filter((id) => {
      const r = client.engine.step({ inner: standing("water", { fittings: [id] }), seam: [] } as LtState, "offDuty:rest" as never);
      return r.ok && JSON.stringify(r.log).includes('"cardUpgraded"');
    });
    expect(betters.length).toBeGreaterThan(0);
    for (const difficulty of DIFFICULTIES)
      for (const [from, steps] of [
        [shop(difficulty), ["buyCard", "leaveFence", "travel"]],
        [reward(difficulty, FITTINGS, CARDS), ["takeRelic"]],
        ...betters.map((id) => [standing("water", { difficulty, fittings: [id] }), ["offDuty:rest"]] as const),
      ] as const) {
        const store = at(from);
        for (const step of steps) does(store, step);
        expect(depth(store), `${difficulty}: ${steps.join()}`).toBe(difficulty === "hard" ? 0 : steps.length);
      }
  });

  // 24 December, a player: the house the Company Town throws was said beforehand to come, and the card that set it off could not be taken back.
  it("takes back the card that has the Company Town throw its house, on Hard too", () => {
    const store = storeOn(changed(begun("a2_town", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"], { hp: 200 }), (es) => es.enc.enemies.forEach((e) => (e.hp = Math.floor(e.maxHp / 2) + 1))), { speed: "instant" }), was = seen(store);
    does(store, "play:");
    expect(store.getSnapshot().model.view!.thrown).not.toBeNull();
    back(store);
    expect(seen(store)).toBe(was);
  });

  // 24 December, a player: the way back ends at Buck's, a page that lies over the chart, and no key led forward from it.
  it("goes back and forward again by its keys, to Buck's page and from it", () => {
    const run = client.engine.newRun({ seed: 7, difficulty: "regular", variant: null }, client.engine.profiles.fresh);
    const store = storeOn({ ...run, seam: run.seam.filter((x) => String(x).includes("buck")) } as LtState, { speed: "instant" });
    const key = (k: string): string => {
      expect(routeKey(store as never, { key: k, repeat: false, metaKey: false, altKey: false, ctrlKey: true, shiftKey: false, target: null, preventDefault: () => undefined })).toBe(true);
      store.settleNow();
      return seen(store);
    };
    expect(client.views.over?.(store.getSnapshot().model as never)?.bar).toBe(true);
    const bucks = seen(store);
    does(store, "mech:train:buck:pass");
    const chart = seen(store);
    expect(chart).not.toBe(bucks);
    expect([key("z"), key("y")]).toEqual([bucks, chart]);
  });

  it("has its button on the bar always on Regular, grey with nothing to take back, and on Hard while there is something to take back or to take again", () => {
    for (const [size, form] of [[{ w: 1728, h: 934 }, "desk"], [{ w: 844, h: 390 }, "phone"]] as const)
      for (const difficulty of DIFFICULTIES) {
        const store = at(shop(difficulty)), none = difficulty === "hard" ? null : false;
        /** Null where it is not there, else whether it can be pressed. */
        const undo = (): boolean | null => { const [tag] = tagsWith(redrawOver(store, size, form), { "data-control": "undo" }); return tag === undefined ? null : !/ (aria-)?disabled=/.test(tag); };
        const was = [undo()];
        does(store, "buyCard");
        was.push(undo());
        does(store, "leaveFence");
        was.push(undo());
        back(store), back(store);
        expect(was, `${form}, ${difficulty}`).toEqual([none, true, true]);
        expect(undo(), `${form}, ${difficulty}`).not.toBeNull();
      }
  });
});
