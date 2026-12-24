// The run's four signs at the top right of every page of a run (corner.tsx), and what the first two open: the map
// (map-over.tsx) and her cards (gang.tsx). Regression (the owner, 2026-12-24, in the middle of a run): "You should always
// have a map button that you can pull up because sometimes when you're taking a card, you have to decide on the map." The
// map stood on its own page alone. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/corner.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { DrawerLayer, Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { KeyPress } from "../../../../packages/shell/src/app/keys.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { tagsWith } from "../../../../packages/shell/test/helpers.ts";
import { STOP } from "../../content/keys.ts";
import { Water } from "../../test/helpers/water.ts";
import { cornerRoom } from "../frame.ts";
import client from "../index.tsx";
import { route } from "../route.ts";
import type { Shape } from "../shape.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { EACH_PAGE, come, stood } from "./stood.ts";

const boxOn = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
};
const DESK = boxOn(1728, 934, "desk"), PHONE = boxOn(844, 390, "phone");

function storeOf(inner: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner, draft: NO_DRAFT, spending: false });
  store.settleNow();
  return store;
}

const drawn = (store: Store<Shape>, box: DesignBox, node: ReactNode): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, node)));
const corner = (store: Store<Shape>, box: DesignBox): string => drawn(store, box, createElement(CornerLayer, { box, fight: false, panel: null, inert: false }));
const pageOf = (store: Store<Shape>, box: DesignBox): string => drawn(store, box, createElement(Page, { box }));
const drawer = (store: Store<Shape>): string | null => store.getSnapshot().shell.drawer;
/** Each sign and where it stands, in the order they stand in. */
const signs = (markup: string): (readonly [string, string])[] =>
  tagsWith(markup, { type: "button" }).map((tag) => [/data-control="(\w+)"/.exec(tag)![1]!, /left:[^;]+;top:[^;]+;width:[^;"]+/.exec(tag)![0]] as const).sort((a, b) => Number.parseFloat(a[1].slice(5)) - Number.parseFloat(b[1].slice(5)));

/** A key on the page as it stands: what it finds of the corner is what the shell draws there now. */
function press(store: Store<Shape>, key: string, box: DesignBox): void {
  vi.stubGlobal("document", {
    documentElement: { dataset: {} },
    querySelector: (what: string) => {
      const name = /data-control="(\w+)"/.exec(what)?.[1], sign = name === undefined ? undefined : tagsWith(corner(store, box), { "data-control": name })[0];
      return sign === undefined ? null : { closest: () => null, click: () => void (sign.includes("aria-expanded") && store.send({ kind: "drawer", open: name === "deck" ? "gang" : name! })) };
    },
  });
  const e: KeyPress = { key, repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => undefined };
  routeKey(store, e);
  vi.unstubAllGlobals();
}

describe("the corner of a run's page", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(Object.entries(EACH_PAGE))("opens the map over %s by M, and by M again gives that page back as it was; D her cards", (what, state) => {
    for (const box of [DESK, PHONE]) {
      const store = storeOf(state());
      expect(route(store.getSnapshot().model).view, what).not.toBe("run");
      // A card picked up in a hunt, waiting for whom it is played on, stays up.
      const [card] = store.getSnapshot().model.legal.flatMap((l) => (l.action.t === "pack" && l.action.action.t === "play" ? [l.action.action.card] : []));
      if (what === "a hunt") store.send({ kind: "local", msg: { t: "hand", card: card! } });
      const { local, obs } = store.getSnapshot().model, stands = pageOf(store, box);
      for (const [key, name, holds] of [["m", "map", 'data-region="map-over"'], ["d", "gang", "data-"]] as const) {
        press(store, key, box);
        expect(drawer(store), `${key} over ${what}`).toBe(name);
        expect(drawn(store, box, createElement(DrawerLayer, { box, name }))).toContain(holds);
        press(store, key, box);
        expect(drawer(store), `${key} again over ${what}`).toBeNull();
      }
      expect(store.getSnapshot().model.local).toEqual(local);
      expect(store.getSnapshot().model.obs).toBe(obs);
      expect(pageOf(store, box) === stands, `${what} is as it was`).toBe(true);
    }
  });

  it("goes from her cards to the map and back by their keys, and Escape shuts either", () => {
    const store = storeOf(come(STOP.treasure));
    expect(["d", "m", "d", "Escape", "m", "Escape"].map((k) => (press(store, k, DESK), drawer(store)))).toEqual(["gang", "map", "gang", null, "map", null]);
  });

  it("has her cards, the map, the wiki and the menu in that order, at one place on every page", () => {
    for (const box of [DESK, PHONE]) {
      const at = [...Object.values(EACH_PAGE), () => stood(1, STOP.fight)].map((state) => signs(corner(storeOf(state()), box)));
      expect(at[0]!.map(([name]) => name)).toEqual(["deck", "map", "rules", "settings"]);
      for (const other of at) expect(other).toEqual(at[0]);
      // The last keeps its room from the page's side, and the first begins where a page is told that they begin.
      const room = cornerRoom(box.form === "phone"), left = at[0]!.map(([, lies]) => Number.parseFloat(lies.slice(5)));
      expect([left[0], left[3]! + room.each]).toEqual([0, room.wide - room.right]);
    }
  });

  it("leaves no hole where there is no map, as in a hunt opened by itself", () => {
    const run = signs(corner(storeOf(come(STOP.treasure)), DESK)), alone = signs(corner(storeOf(new Water({ hunt: "a1-long", floor: ["rockfish"] }).state), DESK));
    expect(alone.map(([name]) => name)).toEqual(["deck", "rules", "settings"]);
    expect(alone.map(([, at]) => at)).toEqual(run.slice(1).map(([, at]) => at));
  });

  it("opens nothing by M on the map itself, whose sign says so", () => {
    const store = storeOf(stood(1, STOP.fight));
    press(store, "m", DESK);
    expect(drawer(store)).toBeNull();
    expect(tagsWith(corner(store, DESK), { "data-control": "map", "aria-pressed": "true" })).toHaveLength(1);
  });
});
