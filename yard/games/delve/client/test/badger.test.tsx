// The Badger on the page (2026-12-24, as asked): asleep, what he heals and that he sleeps are one sign over his head, what
// he hits for if he is woken now is the second, and his turns stand on him; awake he has his blow, and beside
// it that he goes to sleep where he does after it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { BADGER } from "../../content/act1/foes.ts";
import { NOISE_TUNING } from "../../mechanics/noise/tuning.ts";
import type { Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { engine } from "../engine.tsx";
import { SLEEPS, doingOf } from "../foe-looks.ts";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

const CLAW = 18, FULL = 400;
const BOXES = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;

/** The Badger past his first notch, asleep or up, with the row of the hand's cards laid. */
function fight(row: Row, sleeping: boolean, hp = 260, turns: number = BADGER.sleeps, heard = 0): DelveState {
  const f = foeFight([{ key: "badger", full: FULL, hp, ...(sleeping ? { move: "Sleep" } : {}) }], row, {
    meadow: true,
    before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { own: { dug: 1 }, ...(sleeping ? { asleep: { heals: BADGER.heals, turns, woken: 0, heard, of: NOISE_TUNING.mark } } : {}) }),
  });
  let s: DelveState = { inner: f.s, row: [] };
  for (const pair of f.payload.split(",").filter(Boolean)) {
    const [uid, at] = pair.split("@").map(Number) as [number, number];
    const r = engine.step(s, KEY.lay(uid, at));
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  return s;
}

/** His head on the page: each chip as [glyph, number as it is read, the glyph after it], and the turns that stand on him. */
function head(state: DelveState, form: keyof typeof BOXES) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor(BOXES[form], form);
  if (!b.ok) throw new Error("no box");
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  const from = page.indexOf("data-head-of="), mine = page.slice(from, page.indexOf("data-plate-of=", from));
  const chips = [...mine.matchAll(/data-chip-glyph="([^"]*)"(?: data-chip-n="([^"]*)")?(.*?)(?=data-chip-glyph|data-turns|$)/gs)].map((m) => [m[1], `${/\+(<!-- -->)?\d/.test(m[3]!) ? "+" : ""}${m[2] ?? ""}`, /data-glyph="asleep"/.test(m[3]!) ? "asleep" : null]);
  return { chips, turns: /data-turns="(\d+)"[^>]*>([^<]*)</.exec(mine)?.slice(1) ?? null, page };
}

describe.each(["desk", "phone"] as const)("The Badger's head on a %s", (form) => {
  // The one asleep in the rock by the seam wears his health and the same sleep: the plus tells what this one gains from it.
  // 2026-12-24, as asked: "the dashed blow with the arc of a blow past walls and its number, so that it is seen before the Work that it comes, that walls do not help, and how hard".
  it("asleep says what he heals with the sleep on one sign, what he comes up past her walls for if woken now on the second, and his turns", () => {
    expect(head(fight(["wall"], true), form)).toMatchObject({ chips: [["health", `+${BADGER.heals}`, "asleep"], ["reach-later", `${BADGER.up}`, null]], turns: [String(BADGER.sleeps), `${BADGER.sleeps} turns`] });
  });
  // 2026-12-24, as asked: "the number of THIS turn, so she sees it fall from 13 to 8 to 3", and the sentence behind it.
  it("asleep has the number of this turn, smaller for each he has slept, and says why", () => {
    const heads = [3, 2, 1].map((turns) => head(fight(["wall"], true, 260, turns), form));
    expect(heads.map((h) => h.chips[1])).toEqual([["reach-later", "13", null], ["reach-later", "8", null], ["reach-later", "3", null]]);
    expect(heads.every((h) => h.page.includes("The longer he has slept, the weaker it is."))).toBe(true);
  });
  it("has his whole blow alone once the row laid wakes him, and while he is up", () => {
    expect(head(fight(["pick"], true), form)).toMatchObject({ chips: [["reach", `${BADGER.up}`, null]], turns: null });
    expect(head(fight(["wall"], false), form)).toMatchObject({ chips: [["hit", `${CLAW}`, null]], turns: null });
  });
  // 2026-12-24, as asked: "before the press his page shows the blow and beside it the small zZ that says he goes to sleep after it".
  it("has the sleep beside his blow where the row laid brings him down to a notch, and nowhere a second time", () => {
    const { chips, turns, page } = head(fight(["pick"], false, 201), form);
    expect([chips, turns]).toEqual([[["hit", `${CLAW}`, null], ["asleep", "", "asleep"]], null]);
    expect(page).not.toContain('data-sign="beds"');
  });
});

describe("The Badger's figure", () => {
  const foe = { uid: 2, ask: "badger", as: null, at: null, under: false } as unknown as Parameters<typeof doingOf>[0];
  it("lies in his hole while he sleeps, and is up with his hackles higher for each waking", () => {
    const told = (...kinds: string[]) => ({ done: kinds.map((kind) => ({ foe: 2, kind, on: {} })) }) as unknown as Parameters<typeof doingOf>[1];
    const down = { ...foe, asleep: { heals: 10, turns: 3, woken: 22, heard: 0, of: 3 } } as typeof foe;
    expect([doingOf(foe, told()), doingOf(foe, told("beds")), doingOf(down, told()), doingOf(down, told("wakes")), doingOf({ ...down, n: 2 } as typeof foe, told("up"))]).toEqual([null, SLEEPS, SLEEPS, "woken-1", "woken-2"]);
  });
});
