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
import { COURSE } from "../../mechanics/types.ts";
import type { FoePut, Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { liesOn, piecesOn } from "../adder.tsx";
import type { Heard } from "../blow-sounds.ts";
import { heard } from "../blow-sounds.ts";
import { rowFace } from "../course.tsx";
import { engine } from "../engine.tsx";
import { BACK } from "../frame/room.ts";
import client from "../index.tsx";
import type { DelveEvent, DelveObs, DelveState, Model, Shape } from "../shape.tsx";
import { HERO, KEY } from "../shape.tsx";
import { INK } from "../skin.tsx";
import { cellAt, layoutOfModel } from "../table.tsx";

const BOXES = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;
const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);

/** It lies over her row with these pieces and bites next, with the row of the hand's cards laid. */
function fight(pieces: readonly number[], row: Row, before: readonly FoePut[] = []): DelveState {
  const f = foeFight([...before, { key: "adder", move: "Bite", full: 100, hp: sum(pieces) }], row, { meadow: true, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[before.length]!.uid]!, { pieces }) });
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
function pageOf(state: DelveState, form: keyof typeof BOXES, held?: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  if (held !== undefined) store.send({ kind: "local", msg: { t: "aim", card: held } });
  const box = boxOf(form);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
}
/** Where a pointer gets the words of the foe who stands `nth`. */
const areas = (page: string, nth = 0) => {
  const foe = [...page.matchAll(/data-head-of="([^"]*)"/g)][nth]![1]!, px = (style: string, k: string): number => Number(new RegExp(`(?:^|;)${k}:(-?[\\d.]+)px`).exec(style)![1]);
  return [...page.matchAll(new RegExp(`<span[^>]*data-figure-tip="${foe}"[^>]*>`, "g"))].map((m) => ((style) => ({ x: px(style, "left"), y: px(style, "top"), w: px(style, "width"), h: px(style, "height") }))(/style="([^"]*)"/.exec(m[0])![1]!));
};
/** Each piece's number as the page has it: block, health, what the turn leaves, whether it is struck through, and its middle and height. */
const numbers = (page: string) =>
  [...page.matchAll(/<span data-piece="(\d+)" data-piece-n="(\d+)"(?: data-piece-after="(\d+)")?[^>]*style="([^"]*)"[^>]*>(.*?)<\/span><\/span>|$/g)].flatMap((m) =>
    m[1] === undefined ? [] : [{ at: Number(m[1]), n: Number(m[2]), after: Number(m[3]), gone: m[5]!.includes("line-through"), x: Number(/left:([\d.]+)px/.exec(m[4]!)![1]), top: Number(/top:([\d.]+)px/.exec(m[4]!)![1]), h: Number(/height:([\d.]+)px/.exec(m[4]!)![1]) }],
  );
/** The bites over its head: each mark, its number and how often. */
const bites = (page: string) => {
  const at = page.indexOf("data-head-of="), head = page.slice(at, page.indexOf("data-plate-of=", at));
  return [...head.matchAll(/data-chip-glyph="(hit|reach)" data-chip-n="(\d+)"(?: data-chip-times="(\d+)")?/g)].map((m) => [m[1], Number(m[2]), Number(m[3] ?? 1)]);
};
const drawn = (page: string) => [...page.matchAll(/data-adder="piece-(\d+)"/g)].map((m) => Number(m[1]));

// Regression (2026-12-24, preview-is-the-fight.test.tsx): the page added up what every piece took, as one foe's hits. Cave-In read "Hit 119 every foe".
describe("a card laid against The Adder", () => {
  it.each(["mattock", "sledge"] as const)("%s says what the piece takes that takes the most, not what they take together", (key) => {
    const s = fight([5, 40, 40, 40], [key]), o = engine.observe(s);
    const page = numbers(pageOf(s, "desk")), most = Math.max(...page.map(({ n, after }) => n - (Number.isNaN(after) ? n : after)));
    expect(page.filter(({ n, after }) => after < n).length).toBeGreaterThan(1);
    expect(rowFace(o, s.row[0]!.uid)!.face.first).toBe(`Hit ${most}`);
  });
});

describe.each(["desk", "phone"] as const)("The Adder on a %s", (form) => {
  it("has on each piece its health and what the turn leaves, one that falls struck through, and a bite less over its head for it", () => {
    const page = pageOf(fight([5, 20, 20, 20], ["pick", "pick", null, null]), form);
    expect(numbers(page).map(({ at, n, after, gone }) => [at, n, after, gone])).toEqual([[0, 5, 0, true], [1, 20, 15, false], [2, 20, 20, false], [3, 20, 20, false]]);
    expect(bites(page)).toEqual([["reach", BITE, 1], ["hit", BITE, 2]]);
  });

  it("has over its head no bite past her walls while the row fells its neck", () => {
    expect(bites(pageOf(fight([20, 20, 20, 1], [null, null, null, "chisel"]), form))).toEqual([["hit", BITE, 3]]);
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

  // Found 2026-12-24: over a bare block a piece lies lower than over a laid card, and pointing at it said nothing.
  it("has its words where each piece lies, and leaves the blocks free while a card is held", () => {
    const state = fight([5, 20, 20, 20], ["pick"]), page = pageOf(state, form), l = layoutOfModel({ obs: engine.observe(state), shown: null } as unknown as Model, boxOf(form));
    const at = (all: ReturnType<typeof areas>, x: number, y: number): boolean => all.some((r) => r.x <= x && x <= r.x + r.w && r.y <= y && y <= r.y + r.h);
    expect(numbers(page).map((n) => at(areas(page), n.x, n.top))).toEqual([true, true, true, true]);
    const hand = Object.values(state.inner.run.deck).map((c) => c.uid as unknown as number).filter((uid) => !state.row.some((x) => x.uid === uid)), held = areas(pageOf(state, form, hand[0]));
    for (const block of [1, 2, 3]) expect(at(held, cellAt(l.course, block).x + 5, cellAt(l.course, block).y + 1), `block ${block + 1}`).toBe(false);
  });

  it("is as dark along its whole length as its head is, with another foe in the light before it", () => {
    const hide = (state: DelveState): boolean[] => [...pageOf(state, form).matchAll(/data-adder="(?:piece-\d+|neck)"[^>]*>(<svg.*?<\/svg>)/g)].map((m) => m[1]!.includes(INK.jade));
    expect(hide(fight([5, 20, 20, 20], []))).toEqual([true, true, true, true, true]);
    expect(hide(fight([5, 20, 20, 20], [], [{ key: "wolf" }]))).toEqual([false, false, false, false, false]);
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

describe("The Adder as it is heard", () => {
  const how: Heard = { event: null, foe: () => "delve_adder", lands: "edge", after: 0, run: null, walled: false, off: false };
  const signed = (sign: FoeSign): DelveEvent => ({ e: "mech", by: COURSE, ev: "sign", n: 1, about: { own: sign as never } });
  const sounds = (hits: number) => heard([{ beat: "attack", who: "foe-1", at: [HERO], hits, swing: "sweep", weight: "boss" }], how).map((a) => a.sound);
  it("hisses as it rears up and before it bites", () => expect([sounds(0), sounds(4)]).toEqual([["wind.breath"], ["wind.breath"]]));
  it("lets a piece be heard as it falls off, and not one that is only struck", () => {
    const at = (n: number) => heard([], { ...how, event: signed({ foe: 1, kind: "piece", on: { block: 0 }, n } as FoeSign) }).map((a) => a.sound);
    expect(at(0)).toContain("foe.fall");
    expect(at(4)).toEqual([]);
  });
});
