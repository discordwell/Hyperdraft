// The one line a thing says of itself the first time a browser meets it (met-lines.tsx): under it from the fight's start,
// gone with his first card, and never again there.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/met-lines.test.tsx

import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { ThingPut } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import client from "../index.tsx";
import type { MetLine } from "../met-lines.tsx";
import { MetLines, readMet } from "../met-lines.tsx";
import type { Shape } from "../shape.tsx";

function memory(): KeyValueStore {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
}
const storeWith = (storage: KeyValueStore | null): Store<Shape> => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
/** A fight's page as it opens in a browser that keeps `storage`: the lines of its things, by what each is of (the room's bonus is test/bonus.test.tsx's). */
function opened(row: readonly ThingPut[], storage: KeyValueStore | null, [w, h]: readonly [number, number] = [1728, 934]): readonly (readonly [string, string])[] {
  const store = storeWith(storage), b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  store.setSettings({ speed: "instant" });
  store.loadFixture(foeFight(row, ["duck", "surprise"]).s as Shape["state"]);
  store.settleNow();
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  return [...markup.matchAll(/ data-met-line="([\w-]+)"[^>]*>(?:<[^>]*>)*([^<]+)/g)].map((m) => [m[1]!, m[2]!] as const).filter(([key]) => !key.startsWith("bonus"));
}

/** The lines as a page keeps them, with a hand to change what he has played and which lines there are. */
async function told(storage: KeyValueStore | null, first: readonly MetLine[]) {
  let set: (next: { readonly lines?: readonly MetLine[]; readonly cards?: string; readonly waits?: boolean }) => void = () => {};
  function Lines() {
    const [now, change] = useState({ lines: first, cards: "1:a,b", waits: false });
    set = (next) => change((was) => ({ ...was, ...next }));
    return createElement(MetLines, { ...now, foot: () => ({ x: 100, y: 100 }), room: { x: 0, w: 800 }, px: 18 });
  }
  const at = await mounted(createElement(StoreContext.Provider, { value: storeWith(storage) as unknown as Store<GameShape> }, createElement(Lines)));
  return { on: () => at.of("p").map((p) => p["data-met-line"]), next: (to: Parameters<typeof set>[0]) => at.after(() => set(to)) };
}

const line = (key: string): MetLine => ({ key, text: "One line.", under: null });

describe("the line of a thing met for the first time", () => {
  it.each([["a desk", [1728, 934]], ["a phone", [844, 390]]] as const)("stands under the Masked Man and under O-5, once however many there are, and under nothing else, on %s", (_, size) => {
    expect(opened(["masked", "specimen", "masked"], memory(), size)).toEqual([["masked", "He burns open the last cell you shut."]]);
    expect(opened(["director", "security"], memory(), size)).toEqual([["director", "Block all of it, or she hits harder."]]);
    expect(opened(["moth", "vents", "scp_173"], memory(), size)).toEqual([]);
  });

  it("is not said by one in the cage, and nowhere that nothing is kept", () => {
    expect(opened([{ key: "masked", in: true }, "specimen"], memory())).toEqual([]);
    expect(opened(["masked"], null)).toEqual([]);
  });

  it("goes with his next card, and that browser never says it again: not when the card is taken back, not in another fight", async () => {
    const kept = memory(), here = await told(kept, [line("one")]);
    expect(here.on()).toEqual(["one"]);
    await here.next({ cards: "1:b" });
    expect(here.on()).toEqual([]);
    await here.next({ cards: "1:a,b" });
    expect(here.on()).toEqual([]);
    expect([...readMet(kept, client.ns)]).toContain("one");
    kept.setItem(`yard.${client.ns}.met`, "masked");
    expect(opened(["masked"], kept)).toEqual([]);
    expect(opened(["director"], kept)).toHaveLength(1);
  });

  it("that comes later stands from then to the card after it", async () => {
    const here = await told(memory(), [line("first")]);
    await here.next({ cards: "1:b", lines: [line("first"), line("second")] });
    expect(here.on()).toEqual(["second"]);
    await here.next({ cards: "2:c" });
    expect(here.on()).toEqual([]);
  });

  // As asked, 2026-12-23: a room's bonus is a fact of the fight and no lesson, so it is said in every one.
  it("that is said in every fight is said again in the next, once in each: no door brings it back, and nothing is kept of it", async () => {
    const kept = memory(), always: MetLine = { ...line("always"), always: true };
    for (const storage of [kept, kept, null]) {
      const here = await told(storage, [always]);
      expect(here.on()).toEqual(["always"]);
      await here.next({ cards: "1:b" });
      expect(here.on()).toEqual([]);
      await here.next({ waits: true, cards: "2:c" });
      await here.next({ waits: false });
      expect(here.on()).toEqual([]);
    }
    expect(readMet(kept, client.ns).has("always")).toBe(false);
  });

  it("stands clear of another line in its place", () => {
    const both = createElement(MetLines, { lines: [line("lower"), line("upper")], cards: "1:a", foot: () => ({ x: 100, y: 100 }), room: { x: 0, w: 800 }, px: 18 });
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeWith(memory()) as unknown as Store<GameShape> }, both));
    const [lower, upper] = [...markup.matchAll(/[;"]top:([\d.]+)px/g)].map((m) => Number(m[1]));
    expect(lower).toBe(100);
    expect(upper!).toBeLessThan(lower! - 18);
  });

  it("waits for a door on its way", async () => {
    const waits = await told(memory(), []);
    await waits.next({ waits: true, lines: [line("late")] });
    expect(waits.on()).toEqual([]);
    await waits.next({ waits: false });
    expect(waits.on()).toEqual(["late"]);
  });

  it("is said once a page by a browser that refuses to keep it", async () => {
    const refuses: KeyValueStore = { getItem: () => { throw new Error("refused"); }, setItem: () => { throw new Error("refused"); }, removeItem: () => {} };
    const here = await told(refuses, [line("refused")]);
    expect(here.on()).toEqual(["refused"]);
    await here.next({ cards: "1:b" });
    expect(readMet(refuses, client.ns).has("refused")).toBe(true);
  });
});
