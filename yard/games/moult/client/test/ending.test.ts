// The last page says what the run was, whoever opened it. It once counted what it had seen itself, so a run closed and opened again ended
// on "0 fights, 0 turns, 0 moults" (2026-12-23).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { storageKey } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { Fallen } from "../pages/fallen.tsx";
import { beast } from "../pages/figures.tsx";
import { rowsOf } from "../pages/run.tsx";
import { PICTURES } from "../stage/pictures.ts";
import type { Open } from "./page.tsx";
import { draw, openStore, press } from "./page.tsx";

/** The state in a save. */
const stateIn = (storage: ReturnType<typeof memoryStore>) => (JSON.parse(storage.getItem(storageKey(client.ns, "save"))!) as { readonly state: Parameters<Open["loadFixture"]>[0] }).state;
const over = (store: Open): boolean => store.getSnapshot().legal.length === 0;
/** Plays this run to its end: any card she can, a moult now and then, else the first thing there is to do. `again` opens it anew on the way. */
function played(from: Open, again?: () => Open): Open {
  let store = from;
  for (let i = 0; i < 3000 && !over(store); i++) {
    const { legal } = store.getSnapshot(), plays = legal.filter((l) => l.action.t === "play"), moult = legal.find((l) => l.action.t === "mech");
    press(store, (i % 5 === 0 && moult !== undefined ? moult : (plays[i % Math.max(1, plays.length)] ?? legal[0]!)).key);
    if (again !== undefined && i % 9 === 0 && !over(store)) store = again();
  }
  expect(over(store)).toBe(true);
  return store;
}
const begun = (storage = memoryStore()): Open => { const store = openStore(storage); store.newRun("regular", { seed: 3, intro: false }); return store; };
const tally = (page: string): readonly string[] => page.match(/\d+ (?:fights?|turns?|moults?)\b/g) ?? [];

it("says the same of a run played through, of one closed and opened again on the way, and of its last state alone", () => {
  const storage = memoryStore(), often = memoryStore(), through = draw(played(begun(storage)));
  expect(tally(through).length).toBeGreaterThan(2);
  expect(tally(through).every((x) => !x.startsWith("0 "))).toBe(true);
  expect(draw(played(begun(often), () => { const store = openStore(often); store.continueRun(); return store; }))).toBe(through);
  const alone = openStore();
  alone.loadFixture(stateIn(storage));
  expect(tally(draw(alone))).toEqual(tally(through));
});

it("goes on with a run saved before the rules counted, and leaves out the numbers nobody has", () => {
  const storage = memoryStore(), again = openStore();
  press(begun(storage), "");
  again.loadFixture(JSON.parse(JSON.stringify(stateIn(storage), (key, x: unknown) => (key === "tally" ? undefined : x))) as ReturnType<typeof stateIn>);
  const page = draw(played(again));
  expect(tally(page)).toEqual([]);
  expect(page).not.toMatch(/NaN|undefined/);
});

it("has whoever beat her whole, with every limb the stage lays on it, in the picture, in the run at its foot and in the wiki", () => {
  const pieced = Object.keys(game.content.enemies).flatMap((foe) => { const over = PICTURES[`foe/${foe.replaceAll("_", "-")}/rest`]?.arm; return over === undefined ? [] : [{ foe, over: over.map((a) => a.url) }]; });
  expect(pieced.length).toBeGreaterThan(5);
  const lacks = pieced.flatMap(({ foe, over }) => {
    const page = renderToStaticMarkup(createElement(Fallen, { her: undefined, foes: [beast(foe)], room: { w: 900, h: 600 } }));
    const row = rowsOf({ bouts: [], last: { by: foe, worn: true } }, 1400, [138], 0).rows.flat().flatMap((f) => f.puts.flatMap((p) => p.sheets));
    // The wiki lays what the table of pictures says (2026-12-27).
    const wiki = client.art.over?.(`enemy/${foe}`, "idle") ?? [];
    return over.filter((url) => !page.includes(url) || !row.includes(url) || !wiki.includes(url)).map((url) => `${foe}: ${url.split("/").at(-1)}`);
  });
  expect(lacks).toEqual([]);
});
