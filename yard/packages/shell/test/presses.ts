// Every control of a page pressed, by a mouse or a finger, for the rule that a press on a thing never pays for it. As asked,
// 2026-12-24: "over all pages of both games' frames, one press (mouse and finger) on anything but a control named as paying
// changes neither gold, health, deck nor keepsakes" (each game's test/never-pays.test.tsx).

import { createElement } from "react";
import { vi } from "vitest";
import { Page } from "../src/app/App.tsx";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import { Store } from "../src/app/store.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import { standing } from "../src/app/turn.ts";
import { boxFor } from "../src/layout/screens.ts";
import { ATTR } from "../src/page.ts";
import { wiki } from "../src/wiki/store.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";
import { Knot, mounted } from "./mounted.ts";

/** What a run holds that a press may cost: numbers, and the cards and keepsakes by name. */
export type Purse = { readonly numbers: Readonly<Record<string, number>>; readonly things: readonly string[] };
/** What is less after than before, in words; "" for nothing. */
export function less(was: Purse, is: Purse): string {
  const left = [...is.things], gone = was.things.filter((x) => (left.includes(x) ? (left.splice(left.indexOf(x), 1), false) : true));
  return [...Object.entries(was.numbers).flatMap(([k, n]) => ((is.numbers[k] ?? 0) < n ? [`${k} ${n} to ${is.numbers[k] ?? 0}`] : [])), ...gone.map((x) => `${x} gone`)].join(", ");
}

/** What a picture is painted on here: it takes every stroke and keeps none. */
const NOTHING: object = new Proxy({ measureText: () => ({ width: 0 }), getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }) } as Record<string | symbol, unknown>, { get: (own, k) => own[k] ?? (() => NOTHING), set: () => true });

/** A name for a control that is the same however often the page is drawn. */
const nameOf = (k: Knot): string => [ATTR.control, ATTR.goods, ATTR.actionKey, ATTR.drop, "aria-label", ATTR.cardUid].map((a) => k.attrs.get(a) ?? "").join("|") || `${k.nodeName}:${k.textContent.slice(0, 40)}`;
/** So long after a press, in ms, all it set going has come. */
const LATE = 8000;
/** The controls each kind of page had pressed already, by their names: a run's next fight has most of the last one's. */
export type Pressed = Map<string, Set<string>>;

/** Stands the game's whole page at `state`, on a clock of the test's own (`vi.useRealTimers` gives the time back). */
export async function stoodAt<G extends GameShape>(game: GameClient<G>, state: G["state"], form: "desk" | "phone") {
  const at = boxFor(form === "desk" ? { w: 1440, h: 900 } : { w: 844, h: 390 }, form, game.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const store = new Store<G>({ randomSeed: () => 1, strict: true, game, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  // At the speed he plays at: a press may send its action only once something has moved (a way up that bites, 2026-12-24: at
  // Instant its first press climbed nothing, and in a run it did).
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  store.setSettings({ speed: "normal", motion: "full" });
  store.loadFixture(structuredClone(state));
  store.settleNow();
  // Every picture is painted on nothing, and nothing moves by the frame.
  Object.assign(Knot.prototype, { getContext: (kind: string) => (kind === "2d" ? NOTHING : null), toDataURL: () => "" });
  const still = { requestAnimationFrame: () => 0, cancelAnimationFrame: () => {}, devicePixelRatio: 1, Path2D: class { constructor() { return NOTHING; } } };
  Object.assign(globalThis, still);
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box }))), still);
  return { store, page };
}

/**
 * Stands the game at `state` and presses every control there twice, and what a press opens as well, but none that is named as
 * paying. Nothing a press sends is done, so the page stays at `state`: `sent` is told of each action, by the control that sent it.
 * What a page of the same kind had pressed before (`before`) is left out.
 */
export async function pressAll<G extends GameShape>(game: GameClient<G>, state: G["state"], form: "desk" | "phone", sent: (key: string, by: string) => void, before: Pressed = new Map()): Promise<{ readonly pressed: number; readonly goods: number }> {
  const { store, page } = await stoodAt(game, state, form), really = store.send;
  let by = "";
  store.send = (input) => (input.kind === "act" ? (sent(input.key, by), null) : really(input));
  const kind = standing(game.views, store.getSnapshot()).page, known = before.get(kind) ?? new Set<string>(), done = new Set<string>(), goods = new Set<string>();
  before.set(kind, known);
  for (let n = 0; n < 400; n++) {
    const next = page.pressable().find((k) => k.closest(`[${ATTR.pays}]`) === null && !done.has(nameOf(k)) && !known.has(nameOf(k)));
    if (next === undefined) break;
    by = nameOf(next);
    done.add(by);
    if (next.attrs.has(ATTR.goods)) goods.add(by);
    for (let twice = 0; twice < 2; twice++) {
      // What the first press moved is found again by its name.
      const it = page.pressable().find((k) => nameOf(k) === by);
      if (it !== undefined) await page.pressOn(it, form === "desk" ? "mouse" : "touch");
    }
    await page.after(() => void vi.advanceTimersByTime(LATE));
    await page.after(() => {
      if (store.getSnapshot().shell.drawer !== null) store.openDrawer(null);
      if (wiki.isOpen()) wiki.close();
    });
  }
  await page.away();
  vi.useRealTimers();
  done.forEach((x) => known.add(x));
  return { pressed: done.size, goods: goods.size };
}
