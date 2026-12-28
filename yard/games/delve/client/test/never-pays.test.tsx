// As asked, 2026-12-24: "A CLICK NEVER SPENDS": over every page of the scripted run, every event and every site that is dug, no
// press on anything but a button named as paying (`data-pays`) takes ore, gold, health, a card or a keepsake from her. The
// ways of a fight's own turn are not of it: cards laid, and Work.

import { describe, expect, it, vi } from "vitest";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { less, pressAll, stoodAt, type Pressed, type Purse } from "../../../../packages/shell/test/presses.ts";
import { EVENTS } from "../../content/events.ts";
import { withFree } from "../../mechanics/course/forge.ts";
import { COURSE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState } from "../shape.tsx";
import { eventAt } from "./event-at.ts";
import { script } from "./scripted.ts";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

const oreOf = (s: DelveState): Readonly<Record<string, number>> => (s.inner.run.mech?.[COURSE] as { readonly ore?: Readonly<Record<string, number>> } | undefined)?.ore ?? {};
const purse = (s: DelveState): Purse => {
  const { gold, hp, maxHp, deck, relics } = s.inner.run;
  return { numbers: { gold, health: hp, "most health": maxHp, ...Object.fromEntries(Object.entries(oreOf(s)).map(([m, n]) => [`ore ${m}`, n])) }, things: [...Object.values(deck).map((c) => `${c.card} ${c.uid}`), ...relics.map(String)] };
};
/** The same run with gold and ore for whatever it stands at. */
const rich = (s: DelveState): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, gold: 500, mech: { ...s.inner.run.mech, [COURSE]: { ...((s.inner.run.mech?.[COURSE] ?? {}) as object), ore: { 1: 9, 2: 9, 3: 9 } } } } } }) as DelveState;

const faults: string[] = [];
/** Presses all of the page at `s` that no page `before` had; `falls`: the same page where a gamble falls otherwise. How many things there cost something. */
async function walk(name: string, s: DelveState, form: "desk" | "phone", { falls = [s], before }: { readonly falls?: readonly DelveState[]; readonly before?: Pressed } = {}): Promise<number> {
  const legal = engine.legal(engine.observe(s));
  const { goods } = await pressAll(client, s, form, (key, by) => {
    const l = legal.find((x) => (x.key as string) === key);
    if (l === undefined || l.action.t !== "inner") return;
    for (const at of falls) {
      const r = engine.step(at, l.key), lost = r.ok ? less(purse(at), purse(r.state)) : "";
      if (lost !== "") return void faults.push(`${name}, ${form}: "${by}" sends ${key}: ${lost}`);
    }
  }, before);
  return goods;
}
/** The sites that are dug, each after so many of its swings, whichever blocks they are. */
function digAt(event: string, act: number, swings: number): DelveState | null {
  let s = eventAt(event, { act, hp: 60 });
  for (let n = 0; n < swings; n++) {
    const blocks = engine.observe(s).event?.dig?.blocks.flatMap((b) => (b.swing === null ? [] : [b.swing.payload])) ?? [];
    const l = engine.legal(engine.observe(s)).filter((x) => x.action.t === "inner" && x.action.action.t === "mech" && blocks.includes(x.action.action.payload)).at(n % 2 === 0 ? -1 : 0);
    const r = l === undefined ? null : engine.step(s, l.key);
    if (r === null || !r.ok || r.state.inner.run.hp <= 0) return null;
    s = r.state;
  }
  return s;
}

describe("a press on a thing never pays for it", () => {
  it.each(["desk", "phone"] as const)("on every page of the scripted run, %s", async (form) => {
    faults.length = 0;
    const before: Pressed = new Map();
    let goods = 0;
    // In a fight nothing is for sale: one page of one is enough.
    for (const f of script(null).frames) if (f.save !== null && (f.id === "fight" || (f.save as DelveState).inner.screen.screen !== "encounter")) goods += await walk(f.id, rich(f.save as DelveState), form, { before });
    expect([...before].filter(([, pressed]) => pressed.size === 0).map(([page]) => page), "pages with nothing to press").toEqual([]);
    expect(faults).toEqual([]);
    expect(goods, "things that cost something").toBeGreaterThan(10);
  }, 600_000);

  it.each(["desk", "phone"] as const)("at every event and every site that is dug, %s", async (form) => {
    faults.length = 0;
    let goods = 0;
    for (const e of EVENTS) {
      const act = e.acts[0]!, falls = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => rich(eventAt(e.id, { act, hp: 40, seed })));
      if (e.dig === undefined) goods += await walk(e.id, falls[0]!, form, { falls });
      else for (const swings of [0, 2, 4, 6]) {
        const s = digAt(e.id, act, swings);
        if (s !== null) goods += await walk(`${e.id} after ${swings}`, s, form);
      }
    }
    expect(faults).toEqual([]);
    expect(goods, "things that cost something").toBeGreaterThan(10);
  }, 600_000);
});

// 2026-12-12: a raise's price stood in a metal the act does not give. As asked, 2026-12-24: "a button that says what it does ("BUY 90")".
it.each(["desk", "phone"] as const)("a thing taken up says on its button what it then takes, as its tag and its tile did, %s", async (form) => {
  const seen = { tag: 0, tile: 0, button: 0, tagged: 0 }, number = (k: { readonly textContent: string }): number => Number(/\d+/.exec(k.textContent)?.[0] ?? NaN);
  for (const id of ["trader", "rest"]) {
    const s = rich(script(null).frames.find((f) => f.id === id)!.save as DelveState), { page } = await stoodAt(client, s, form);
    /** The gold or the ore an action takes. */
    const takes = (key: string): number => {
      const r = engine.step(s, engine.legal(engine.observe(s)).find((l) => l.key === key)!.key), was = purse(s).numbers;
      if (!r.ok) throw new Error(key);
      return Object.entries(purse(r.state).numbers).reduce((n, [k, x]) => n + (k === "gold" || k.startsWith("ore ") ? was[k]! - x : 0), 0);
    };
    const all = () => (document.body as unknown as { readonly all: () => readonly ReturnType<typeof page.pressable>[number][] }).all();
    for (const tag of all().filter((k) => k.attrs.has("data-price-tag") && k.attrs.has("data-says-on"))) expect([number(tag), Number(tag.attrs.get("data-says-n"))], `the tag ${++seen.tag}`).toEqual(Array(2).fill(takes(decodeURIComponent(tag.attrs.get("data-says-on")!.split(" ")[0]!))));
    for (const key of page.pressable().flatMap((k) => k.attrs.get(ATTR.goods) ?? [])) {
      const thing = page.pressable().find((k) => k.attrs.get(ATTR.goods) === key)!, tile = (thing as unknown as ReturnType<typeof all>[number] & { readonly all: typeof all }).all().find((k) => k.attrs.has("data-tile-ore"));
      if (tile !== undefined) expect(number(tile), `${key}: its tile ${++seen.tile}`).toBe(takes(key));
      await page.pressOn(thing, form === "desk" ? "mouse" : "touch");
      const pays = page.pressable().find((k) => k.attrs.has(ATTR.pays) && k.attrs.get(ATTR.actionKey) === key);
      expect(pays === undefined ? null : number(pays), `${key}: its button ${++seen.button}`).toBe(takes(key));
    }
    // Regression (a player by finger, 2026-12-28): a press on the tag opened "Buy it for 90 gold.", and nothing there bought it.
    const priced = () => all().filter((k) => k.attrs.has("data-price-tag") && k.attrs.has("data-says-on") && !k.attrs.has("data-tip")), keyOf = (k: { readonly attrs: ReadonlyMap<string, string> }) => decodeURIComponent(k.attrs.get("data-says-on")!);
    for (const key of form === "phone" ? all().flatMap((k) => k.attrs.get("data-says-on") ?? []).map(decodeURIComponent).filter((k) => page.pressable().some((x) => x.attrs.get(ATTR.goods) === k)) : []) {
      const tag = priced().find((k) => keyOf(k) === key);
      expect(tag === undefined, `${key}: its tag only explains`).toBe(false);
      await page.pressOn(tag!, "touch");
      expect(page.pressable().some((k) => k.attrs.has(ATTR.pays) && k.attrs.get(ATTR.actionKey) === key), `${key}: its tag takes it up`).toBe(true);
      seen.tagged++;
    }
    await page.away();
    vi.useRealTimers();
  }
  expect([seen.tag > 4, seen.tile > 3, seen.button > 8, form === "desk" || seen.tagged > 3], JSON.stringify(seen)).toEqual([true, true, true, true]);
}, 600_000);

// Regression (a player, 2026-12-28): with a raise owed for nothing, the press meant as a look at a card raised it, and the raise was gone.
it.each(["desk", "phone"] as const)("a raise owed for nothing is taken up by a press on its card, and only the button then raises it, %s", async (form) => {
  const rest = rich(script(null).frames.find((f) => f.id === "rest")!.save as DelveState), { run } = rest.inner;
  const { page } = await stoodAt(client, { ...rest, inner: { ...rest.inner, run: { ...run, mech: { ...run.mech, [COURSE]: withFree(run.mech?.[COURSE] ?? null, 1) } } } } as DelveState, form), RAISE = /raise:\d+$/;
  const raises = () => page.pressable().filter((k) => RAISE.test(k.attrs.get(ATTR.actionKey) ?? ""));
  expect(raises().map((k) => k.textContent)).toEqual([]);
  const card = page.pressable().find((k) => RAISE.test(k.attrs.get(ATTR.goods) ?? ""))!;
  await page.pressOn(card, form === "desk" ? "mouse" : "touch");
  expect(raises().map((k) => [k.attrs.has(ATTR.pays), /\d+/.exec(k.textContent)?.[0]])).toEqual([[true, "0"]]);
  await page.away();
  vi.useRealTimers();
});

// Regression, 2026-12-24: a card taken up at the rest, then the page left, and "The page stopped."
it.each(["desk", "phone"] as const)("a card taken up at the rest stops nothing as the page is left, %s", async (form) => {
  const { page } = await stoodAt(client, rich(script(null).frames.find((f) => f.id === "rest")!.save as DelveState), form);
  const card = page.pressable().find((k) => k.attrs.has(ATTR.goods))!, keys = () => page.pressable().filter((k) => k.attrs.get(ATTR.control) === "raise").length;
  expect(keys()).toBe(0);
  await page.pressOn(card, form === "desk" ? "mouse" : "touch");
  expect(keys(), "the button that pays for it").toBe(1);
  await page.away();
  vi.useRealTimers();
});
