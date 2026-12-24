// UNDO between fights. The owner, 2026-12-24, of every roguelike: "I would like undo to be *much* more generous in regular
// mode [...] It should also let you undo shopping decisions and choices when you haven't moved on yet". So whatever she
// chose at a stop goes back until the train sets out for the next one, from the page itself and from the chart after it
// (core `takesBack`); on Hard a choice that showed what nobody could know before it stands. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/undo.test.tsx

import { afterEach, describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, relicId } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FITTING_KEYS } from "../../content/keys.ts";
import type { Difficulty } from "../../test/helpers/road-stops.ts";
import { DIFFICULTIES, between, standing } from "../../test/helpers/road-stops.ts";
import client from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { cameBy } from "../shape.tsx";
import { redrawOver, tagsWith } from "./page-at.tsx";
import cards from "./saves/cards.json" with { type: "json" };

afterEach(() => setInputKind("mouse", undefined));

const DESK = { w: 1728, h: 934 } as const, PHONE = { w: 844, h: 390 } as const;

function storeOf(inner: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner, seam: [] } as LtState);
  store.settleNow();
  return store;
}
const modelOf = (store: Store<Shape>) => store.getSnapshot().model;
/** The page as she sees it: all she can read of the run and all she can press. */
const seen = (store: Store<Shape>): string => JSON.stringify([modelOf(store).obs!.inner, modelOf(store).obs!.road, modelOf(store).legal.map((l) => l.key)]);
const depth = (store: Store<Shape>): number => modelOf(store).shell.undoDepth;
const keys = (store: Store<Shape>): readonly string[] => modelOf(store).legal.map((l) => l.key as string);

function press(store: Store<Shape>, key: string): void {
  const why = store.send({ kind: "act", key: key as never });
  if (why !== null) throw new Error(`${key}: ${String(why)}`);
  store.settleNow();
}
function back(store: Store<Shape>): void {
  expect(store.send({ kind: "undo" })).toBe(null);
  store.settleNow();
}
/** The first press of the page whose action is of a kind, and whose payload, if it has one, begins with `payload`. */
function keyOf(store: Store<Shape>, t: string, payload = ""): string {
  const l = modelOf(store).legal.find((x) => x.action.t === "inner" && x.action.action.t === t && String((x.action.action as { readonly payload?: unknown }).payload ?? "").startsWith(payload));
  if (l === undefined) throw new Error(`no ${t} ${payload} on this page: ${keys(store).join(" ")}`);
  return l.key as string;
}

const shop = (difficulty: Difficulty): GameState => standing("shop", { difficulty, money: 180 });
/** A fight just won, by a run kept from play, and what it offers. */
const reward = (difficulty: Difficulty, queue: readonly unknown[]): GameState => {
  const s = cloneState(cards.state.inner as unknown as GameState);
  (s.run as { difficulty: Difficulty }).difficulty = difficulty;
  s.screen = { ...s.screen, queue } as unknown as GameState["screen"];
  return s;
};
const CARDS = { choice: "card", options: ["rivet_gun", "kitchen_car", "cut_loose"].map((card) => ({ card, tier: 0 })) };
const FITTINGS = { choice: "prizeRelic", options: [relicId("salvage_hook"), relicId("ash_pan")] };

for (const difficulty of DIFFICULTIES) {
  describe(`UNDO between fights, ${difficulty}`, () => {
    it("takes back all she did in the shop, one step at a time, from the chart too", () => {
      const store = storeOf(shop(difficulty));
      const pages = [seen(store)];
      for (const t of ["buyCard", "buyRelic", "removeCard", "leaveFence"]) {
        press(store, keyOf(store, t));
        pages.push(seen(store));
      }
      expect(modelOf(store).obs!.inner.screen.view).toBe("board");
      for (let i = pages.length - 2; i >= 0; i--) {
        back(store);
        expect(seen(store)).toBe(pages[i]);
      }
      expect(depth(store)).toBe(0);
    });

    it("takes back a card taken and a card left, with the page of the reward as it was", () => {
      for (const t of ["takeCard", "skipCard"]) {
        const store = storeOf(reward(difficulty, [CARDS]));
        const was = seen(store);
        press(store, keyOf(store, t));
        expect(modelOf(store).obs!.inner.screen.view).toBe("board");
        back(store);
        expect(seen(store)).toBe(was);
      }
    });

    it("takes back a card worked on, and the rest itself where it left nothing to chance", () => {
      const store = storeOf(standing("water", { difficulty }));
      const was = seen(store);
      press(store, "offDuty:study");
      const shed = seen(store);
      press(store, keyOf(store, "upgrade"));
      back(store);
      expect(seen(store)).toBe(shed);
      back(store);
      expect(seen(store)).toBe(was);
      press(store, "offDuty:rest");
      back(store);
      expect(seen(store)).toBe(was);
    });

    it("takes back every answer to every pick-up and find, on Hard unless it began a fight or showed what she could not know", () => {
      let answered = 0;
      for (const kind of ["pickup", "find"] as const)
        for (const act of [1, 2, 3] as const) {
          const from = standing(kind, { difficulty, act });
          for (const key of keys(storeOf(from)).filter((k) => k.includes("road:"))) {
            const store = storeOf(from);
            const was = seen(store);
            press(store, key);
            if (modelOf(store).obs!.inner.screen.view === "encounter") {
              expect(depth(store), key).toBe(difficulty === "hard" ? 0 : 1);
              continue;
            }
            if (depth(store) === 0) {
              // Only one that showed what she could not know stands, and only on Hard.
              expect(difficulty, key).toBe("hard");
              continue;
            }
            back(store);
            expect(seen(store), key).toBe(was);
            answered++;
          }
        }
      expect(answered).toBeGreaterThan(6);
    });

    it("goes back over the train's setting out on Regular alone", () => {
      const store = storeOf(shop(difficulty));
      press(store, keyOf(store, "buyCard"));
      press(store, keyOf(store, "leaveFence"));
      expect(depth(store)).toBe(2);
      press(store, keyOf(store, "travel"));
      expect(depth(store)).toBe(difficulty === "hard" ? 0 : 3);
    });
  });
}

describe("UNDO between fights, what Hard keeps", () => {
  it("a choice that opened an offer she had not seen", () => {
    for (const difficulty of DIFFICULTIES) {
      const store = storeOf(reward(difficulty, [FITTINGS, CARDS]));
      press(store, keyOf(store, "takeRelic"));
      expect(modelOf(store).obs!.inner.screen.view).toBe("reward");
      expect(depth(store), difficulty).toBe(difficulty === "hard" ? 0 : 1);
    }
  });

  it("a rest that made a card better by chance", () => {
    for (const difficulty of DIFFICULTIES) {
      // Whatever fitting does it: every fitting is tried, and those whose rest betters a card are held.
      let held = 0;
      for (const id of FITTING_KEYS) {
        const from = standing("water", { difficulty, fittings: [id] });
        const r = client.engine.step({ inner: from, seam: [] } as LtState, "offDuty:rest" as never);
        if (!r.ok || !JSON.stringify(r.log).includes('"cardUpgraded"')) continue;
        held++;
        const store = storeOf(from);
        press(store, "offDuty:rest");
        expect(depth(store), id).toBe(difficulty === "regular" ? 1 : 0);
      }
      expect(held).toBeGreaterThan(0);
    }
  });
});

describe("the page UNDO goes back to", () => {
  it("stands as it stood: nothing on it comes again", () => {
    const store = storeOf(shop("regular"));
    press(store, keyOf(store, "buyCard"));
    expect(cameBy(modelOf(store))).not.toBe(undefined);
    press(store, keyOf(store, "leaveFence"));
    back(store);
    expect(modelOf(store).back).toBe(true);
    expect(cameBy(modelOf(store))).toBe(undefined);
    // The next step comes as ever.
    press(store, keyOf(store, "leaveFence"));
    expect(modelOf(store).back).toBe(undefined);
    expect(cameBy(modelOf(store))).not.toBe(undefined);
  });

  it("has the train standing at the stop: it does not roll in a second time", () => {
    const store = storeOf(standing("find", { act: 2 }));
    expect(redrawOver(store, DESK, "desk")).toContain("lt-goes-in");
    press(store, keyOf(store, "mech", "road:loose"));
    back(store);
    const page = redrawOver(store, DESK, "desk");
    expect(tagsWith(page, { "data-region": "wreck" }).length).toBe(1);
    expect(page).not.toContain("lt-goes-in");
  });

  // Regression (played, 2026-12-24): the way back ends at Buck's, a page that lies over the chart, and no key led forward from it.
  it("leads forward again by the keys from Buck's page, where the way back ends, and back to it", () => {
    const store = storeOf(standing("find", { difficulty: "regular" }));
    const run = client.engine.newRun({ seed: 7, difficulty: "regular", variant: null }, client.engine.profiles.fresh);
    store.loadFixture({ ...run, seam: run.seam.filter((x) => String(x).includes("buck")) } as LtState);
    store.settleNow();
    const key = (k: string): boolean => {
      const took = routeKey(store as never, { key: k, repeat: false, metaKey: false, altKey: false, ctrlKey: true, shiftKey: false, target: null, preventDefault: () => undefined });
      store.settleNow();
      return took;
    };
    expect(client.views.over?.(modelOf(store) as never)?.bar).toBe(true);
    const bucks = seen(store);
    press(store, keyOf(store, "mech", "buck:pass"));
    const chart = seen(store);
    expect(chart).not.toBe(bucks);
    expect([key("z"), seen(store)]).toEqual([true, bucks]);
    expect([key("y"), seen(store)]).toEqual([true, chart]);
  });

  it("has UNDO on its bar, on Hard while there is something to take back or to take again, on both forms, and says what", () => {
    for (const [size, form] of [[DESK, "desk"], [PHONE, "phone"]] as const) {
      const store = storeOf(shop("hard"));
      const undos = (): readonly string[] => tagsWith(redrawOver(store, size, form), { "data-control": "undo" });
      expect(undos(), form).toEqual([]);
      press(store, keyOf(store, "buyCard"));
      expect(undos().length, form).toBe(1);
      press(store, keyOf(store, "leaveFence"));
      expect(undos().length, form).toBe(1);
      expect(store.undoName(), form).not.toMatch(/[a-z]:/);
      back(store);
      back(store);
      // Its list leads forward again to what was taken back (the shell, 2026-12-24: the button went, and the list with it).
      expect([store.getSnapshot().shell.undoDepth, undos().length], form).toEqual([0, 1]);
    }
  });

  it("has UNDO on its bar always on Regular, grey with nothing to take back", () => {
    const store = storeOf(shop("regular"));
    const undo = (): string => tagsWith(redrawOver(store, DESK, "desk"), { "data-control": "undo" }).join("");
    expect(undo()).toContain("disabled");
    press(store, keyOf(store, "buyCard"));
    expect(undo()).not.toBe("");
    expect(undo()).not.toContain("disabled");
  });
});
