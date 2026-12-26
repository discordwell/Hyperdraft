// What a page paints once is there again when the browser gives its canvas back empty, as a phone does after another app was in
// front (`contextlost`, `contextrestored`). Every canvas of every page of the scripted run is asked, and of the sites that are
// dug, so one that is added later is asked too. (Of the fights' pages, one of each act.)

import { act, createElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Knot } from "../../../../packages/shell/test/mounted.ts";
import { stoodAt } from "../../../../packages/shell/test/presses.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import client from "../index.tsx";
import type { DelveState } from "../shape.tsx";
import { Descent } from "../skin/theatre.tsx";
import { eventAt } from "./event-at.ts";
import { script } from "./scripted.ts";

vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

type Put = { readonly large: number; readonly smooth: boolean; readonly of: Knot };
type Sheet = { readonly el: Knot; readonly put: Put[]; /** Kept in the page's own memory, where nobody takes it. */ readonly own: boolean; readonly lose: () => void };
const sheets = new Map<Knot, Sheet>();

/** A pen that writes down each picture it lays, and is as new after the browser had its canvas. */
function penOf(this: Knot, kind: string, how: { readonly willReadFrequently?: boolean } = {}): unknown {
  if (kind !== "2d") return null;
  const had = sheets.get(this) as (Sheet & { readonly pen: unknown }) | undefined;
  if (had !== undefined) return had.pen;
  const put: Put[] = [], set = new Map<string | symbol, unknown>([["imageSmoothingEnabled", true]]);
  const answers: Readonly<Record<string, unknown>> = {
    canvas: this,
    drawImage: (of: Knot, ...at: number[]) => void put.push({ of, smooth: set.get("imageSmoothingEnabled") === true, large: at.length > 4 ? at[6]! * at[7]! : at.length > 2 ? at[2]! * at[3]! : 1 }),
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }),
    measureText: () => ({ width: 10 }),
  };
  const pen = new Proxy({}, { get: (_, name) => answers[String(name)] ?? set.get(name) ?? (() => {}), set: (_, name, to) => (set.set(name, to), true) });
  const tell = (type: string) => [...(this.hears.get(type) ?? [])].forEach((on) => on({ type, target: this, preventDefault() {} }));
  const lose = () => {
    tell("contextlost");
    put.splice(0);
    set.clear();
    set.set("imageSmoothingEnabled", true);
    tell("contextrestored");
  };
  sheets.set(this, { el: this, put, own: how.willReadFrequently === true, lose, pen } as Sheet);
  return pen;
}

const insert = Knot.prototype.insertBefore;
afterEach(() => {
  Knot.prototype.insertBefore = insert;
  vi.useRealTimers();
});

/** What is wrong on the page at `state` once its canvases were taken and given back, and which they were. `then`: with the first block that costs something taken up, or the title's scene in the page's place. */
async function faultsAt(name: string, state: DelveState, form: "desk" | "phone", then?: "a block up" | "the title"): Promise<{ readonly asked: readonly Knot[]; readonly faults: readonly string[] }> {
  sheets.clear();
  Object.defineProperty(Knot.prototype, "getContext", { configurable: true, get: () => penOf, set: () => {} });
  Knot.prototype.insertBefore = function (k, before) {
    if (k.nodeName === "CANVAS") [k.clientWidth, k.clientHeight] = [400, 200];
    return insert.call(this, k, before);
  };
  const { page, store } = await stoodAt(client, state, form), frames: (() => void)[] = [];
  Object.assign(globalThis, { requestAnimationFrame: (next: () => void) => frames.push(next) });
  if (then === "the title") await act(async () => page.draw(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Descent))));
  const goods = then === "a block up" ? page.pressable().find((k) => k.attrs.has(ATTR.goods) && k.attrs.has("data-dig-block")) : undefined;
  if (goods !== undefined) await page.pressOn(goods, form === "desk" ? "mouse" : "touch");
  await page.after(() => void vi.advanceTimersByTime(3000));
  const seen = [...sheets.values()].filter(({ el, put }) => el.closest('[data-region="stage"]') === null && put.length > 0 && document.body.contains(el as unknown as Node));
  const large = (put: readonly Put[]) => Math.max(0, ...put.map((x) => x.large)), before = seen.map(({ put }) => large(put)), faults: string[] = [];
  for (const { lose } of seen) lose();
  for (const next of frames.splice(0)) next();
  for (const [i, { el, put }] of seen.entries()) {
    const who = `${name}, ${form}: the canvas ${JSON.stringify(Object.fromEntries([...el.attrs].filter(([k]) => k.startsWith("data-"))))}`;
    if (large(put) < before[i]!) faults.push(`${who} is empty`);
    if (put.some((x) => x.smooth)) faults.push(`${who} is blurred`);
    for (const { of } of put) if (of.parentNode === null && sheets.get(of)?.own === false) faults.push(`${who} is painted from a picture that may be gone`);
  }
  await page.away();
  return { asked: seen.map(({ el }) => el), faults };
}

// Regression (2026-12-24, as in the Beast's lockers, filmed the day before): only what lives in a scene was painted again, and
// the rest of it stayed white until the page was drawn anew.
it.each(["desk", "phone"] as const)("each page has its picture again after another app, %s", async (form) => {
  const asked: Knot[] = [], faults = new Set<string>();
  const arrow = eventAt("chalk", { act: 2, hp: 60 }), acts = new Set<number>(), pages = script(null).frames.flatMap((f) => (f.save === null || ((f.save as DelveState).inner.screen.screen === "encounter" && acts.size === acts.add((f.save as DelveState).inner.run.act).size) ? [] : [[f.id, f.save as DelveState] as const]));
  // Every other page at a desk, and those between on a phone.
  for (const [name, state, then] of [...pages.filter((_, i) => i % 2 === (form === "desk" ? 0 : 1)), ["the arrow", arrow, "a block up"], ["the title", arrow, "the title"]] as const) {
    const r = await faultsAt(name, state, form, then);
    asked.push(...r.asked);
    r.faults.forEach((x) => faults.add(x));
  }
  expect([...faults]).toEqual([]);
  expect(asked.length).toBeGreaterThan(10);
  for (const has of ["data-lifted", "data-at-the-gate"]) expect(asked.some((k) => k.closest(`[${has}]`) !== null), has).toBe(true);
}, 600_000);
