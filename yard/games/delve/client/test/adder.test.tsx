// The Adder on the page (2026-12-24, as asked: "The numbers of the pieces stand on the BODY, not on the block's front",
// "pointing at the head, the neck or a piece gives the same explanation", "the gap shows bare block and never fills again"):
// each piece has its health on it and what the turn as laid leaves, over all that lies or stands on its block.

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
import { BITE } from "../../content/act1/foes.ts";
import type { FoeSign } from "../../mechanics/types.ts";
import type { Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { liesOn, piecesOn } from "../adder.tsx";
import { engine } from "../engine.tsx";
import { BACK } from "../frame/room.ts";
import client from "../index.tsx";
import type { DelveObs, DelveState, Model, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { layoutOfModel } from "../table.tsx";

const BOXES = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;
const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);

/** It lies over her row with these pieces and bites next, with the row of the hand's cards laid. */
function fight(pieces: readonly number[], row: Row): DelveState {
  const f = foeFight([{ key: "adder", move: "Bite", full: 100, hp: sum(pieces) }], row, { meadow: true, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { pieces }) });
  let s: DelveState = { inner: f.s, row: [] };
  for (const pair of f.payload.split(",").filter(Boolean)) {
    const [uid, at] = pair.split("@").map(Number) as [number, number], r = engine.step(s, KEY.lay(uid, at));
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  return s;
}
const boxOf = (form: keyof typeof BOXES) => {
  const b = boxFor(BOXES[form], form);
  if (!b.ok) throw new Error("no box");
  return b.box;
};
function pageOf(state: DelveState, form: keyof typeof BOXES): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const box = boxOf(form);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
}
/** Each piece's number as the page has it: block, health, what the turn leaves, whether it is struck through, and its middle and height. */
const numbers = (page: string) =>
  [...page.matchAll(/<span data-piece="(\d+)" data-piece-n="(\d+)"(?: data-piece-after="(\d+)")?[^>]*style="([^"]*)"[^>]*>(.*?)<\/span><\/span>|$/g)].flatMap((m) =>
    m[1] === undefined ? [] : [{ at: Number(m[1]), n: Number(m[2]), after: Number(m[3]), gone: m[5]!.includes("line-through"), top: Number(/top:([\d.]+)px/.exec(m[4]!)![1]), h: Number(/height:([\d.]+)px/.exec(m[4]!)![1]) }],
  );
const drawn = (page: string) => [...page.matchAll(/data-adder="piece-(\d+)"/g)].map((m) => Number(m[1]));

describe.each(["desk", "phone"] as const)("The Adder on a %s", (form) => {
  it("has on each piece its health and what the turn leaves, one that falls struck through, and a bite less over its head for it", () => {
    const page = pageOf(fight([5, 20, 20, 20], ["pick", "pick", null, null]), form);
    expect(numbers(page).map(({ at, n, after, gone }) => [at, n, after, gone])).toEqual([[0, 5, 0, true], [1, 20, 15, false], [2, 20, 20, false], [3, 20, 20, false]]);
    const head = page.slice(page.indexOf("data-head-of="), page.indexOf("data-plate-of=", page.indexOf("data-head-of=")));
    expect(/data-chip-glyph="hit" data-chip-n="(\d+)" data-chip-times="(\d+)"/.exec(head)?.slice(1)).toEqual([String(BITE), "3"]);
  });

  it("leaves a fallen piece's block bare", () => {
    const page = pageOf(fight([0, 20, 0, 20], [null, null, null, null]), form);
    expect([drawn(page), numbers(page).map((x) => x.at)]).toEqual([[1, 3], [1, 3]]);
  });

  it("keeps each number clear of the plates and of what lies on its block and over it", () => {
    const state = fight([5, 20, 20, 20], ["wall", "pick", "pick", "pick"]), page = pageOf(state, form);
    const l = layoutOfModel({ obs: engine.observe(state), shown: null } as unknown as Model, boxOf(form));
    const plates = Math.max(...l.figures.map((f) => f.plate.y + f.plate.h));
    expect(numbers(page)).toHaveLength(4);
    for (const x of numbers(page)) expect([x.top - x.h / 2 >= plates, x.top + x.h / 2 <= l.course.y + 1], `block ${x.at + 1}`).toEqual([true, true]);
    expect(l.course.y - plates).toBeGreaterThanOrEqual(BACK[form]);
  });

  it("says the same at its head, its neck and each piece", () => {
    const page = pageOf(fight([5, 20, 20, 20], ["pick"]), form), foe = /data-head-of="([^"]*)"/.exec(page)![1]!;
    const words = [...page.matchAll(new RegExp(`<span[^>]*data-figure-tip="${foe}"[^>]*>`, "g"))].map((m) => [/data-tip="([^"]*)"/.exec(m[0])?.[1], /data-tip-line="([^"]*)"/.exec(m[0])?.[1]]);
    expect(words).toHaveLength(6);
    expect(new Set(words.map(String)).size).toBe(1);
    expect(words[0]![0]).toBeDefined();
  });
});

describe("The Adder while the turn is played", () => {
  /** The page once so many of the turn's strikes on it are told, with this much of its health left. */
  const played = (state: DelveState, told: number, hp: number) => {
    const obs = engine.observe(state) as DelveObs, e = (obs.inner.screen as { enemies: readonly { uid: number }[]; turn: number }), signs = obs.turn!.after.signs.filter((s: FoeSign) => s.kind === "piece");
    const m = { obs, shown: obs, view: { fired: 1, signs: signs.slice(0, told).map((sign) => ({ turn: e.turn, sign })), inner: { encounter: { enemies: [{ uid: e.enemies[0]!.uid, hp }] } } } } as unknown as Model;
    return piecesOn(m, obs.turn!.course.foes.find(liesOn)!).map((p) => [p.n, p.after]);
  };
  const state = fight([5, 20, 20, 20], ["pick", "pick", null, null]);
  it("takes what is gone already from the piece that is struck next, never from the tail", () => {
    expect(played(state, 0, 65)).toEqual([[5, undefined], [20, undefined], [20, undefined], [20, undefined]]);
    expect(played(state, 1, 60)).toEqual([[0, undefined], [20, undefined], [20, undefined], [20, undefined]]);
    expect(played(state, 1, 55).map(([n]) => n)).toEqual([0, 15, 20, 20]);
    expect(played(state, 2, 55).map(([n]) => n)).toEqual([0, 15, 20, 20]);
  });
  it("loses to the Cracks on it from the tail on", () => expect(played(state, 2, 45).map(([n]) => n)).toEqual([0, 5, 20, 20]));
});
