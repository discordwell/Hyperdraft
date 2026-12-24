// The three ways The King comes (content/act3/ways.ts; 2026-12-24, as asked): a run draws one as it begins, and every map
// of it, from the first act's on, shows which it is.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActNo, CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, bossCase, createLog, ensureMap, newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { renderObservation } from "../../../../packages/protocol/src/text.ts";
import type { GameShape, ShellState } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import type { KingComes } from "../../content/act3/ways.ts";
import { HE_COMES, KINGS_DRAWN, KING_COMES } from "../../content/act3/ways.ts";
import { game } from "../../content/index.ts";
import { KIT, KIT_DOES, PIECES } from "../../content/kit.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { kingAt } from "../king-sign.tsx";
import { phoneRock } from "../phone/views.tsx";
import { kingPicture } from "../skin/king-comes.ts";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { STONE } from "../frame/room.ts";
import { TAP } from "../phone/rect.tsx";
import { statLines } from "../stats.tsx";
import { kingsPage } from "../things.tsx";
import { deskRock } from "../views.tsx";

const ACTS = [1, 2, 3] as const;
const begun = (n: number, met: Readonly<Record<string, number>> = {}): GameState => newRun(game, { seed: seed(n), difficulty: "hard", profile: { ...NEW_PROFILE, runsPlayed: 1 + Math.max(0, ...Object.values(met)), met } });

/** The run page of an act of a run he comes to so; `null`: of a run saved before he had more ways than one. */
function mapOf(act: ActNo, comes: KingComes | null): GameState {
  const s = begun(4), { deal, ...run } = s.run;
  const inner: GameState = { ...s, run: { ...run, act, ...(comes === null ? {} : { deal: { last: [], ...deal, places: { ...deal?.places, 3: { ...deal?.places[3], boss: comes.fight } } } }) }, screen: { screen: "board" } };
  delete inner.run.map;
  ensureMap({ game, state: inner, log: createLog(false) });
  return inner;
}

function page(s: GameState, w: number, h: number): string {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner: s, row: [] } satisfies DelveState);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

describe("the way The King comes", () => {
  it("is drawn as the run begins, of the ways that are built alone: each of them comes, and one she has not met before one she has", () => {
    const drawn = (met?: Readonly<Record<string, number>>) => new Set(Array.from({ length: 30 }, (_, n) => bossCase(game, { ...begun(n + 1, met).run, act: 3 })));
    const all = KING_COMES.filter((k) => KINGS_DRAWN.includes(k.way)).map((k) => k.fight);
    expect([...drawn()].sort()).toEqual([...all].sort());
    for (const left of all) expect([...drawn(Object.fromEntries(all.filter((c) => c !== left).map((c) => [c, 1])))]).toEqual([left]);
  });

  it("is the fight at the run's end, and a run saved before there were three goes on to the first", () => {
    for (const k of KING_COMES) expect(bossCase(game, mapOf(3, k).run)).toBe(k.fight);
    expect(bossCase(game, mapOf(3, null).run)).toBe("delve_fight_20" as CaseId);
  });

  it.each([[1728, 934], [844, 390]] as const)("stands on every map of the run at %i by %i, and pointing at him says it", (w, h) => {
    for (const act of ACTS) for (const comes of [null, ...KING_COMES]) {
      const s = mapOf(act, comes), said = page(s, w, h), way = comes ?? KING_COMES[0]!, at = `act ${act}, ${way.way}`;
      expect(said.includes(way.says), at).toBe(true);
      for (const other of KING_COMES) if (other !== way) expect(said.includes(other.says), at).toBe(false);
      // The wiki has a page of him for each way he comes, all under one name: his sign leads to the one he comes by.
      expect(new RegExp(`<[^>]*data-king-comes="${way.way}"[^>]*>`).exec(said)?.[0], at).toContain(`data-thing="${kingsPage(way)}"`);
    }
  });

  it.each([...SIZE_GRID, ...PHONE_GRID])("has a place at %i by %i, over the belt, clear of the map's rooms, and on a phone as large as a finger", (w, h) => {
    const phone = h < 500, b = boxFor({ w, h }, phone ? "phone" : "desk");
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    const o = engine.observe({ inner: mapOf(1, KING_COMES[1]!), row: [] }), m = { obs: o, shown: o, view: null, legal: o.legal, aim: null, raised: null, opening: null, rested: 0, shell: {} as ShellState } satisfies Model;
    const { places: { rooms }, room } = (phone ? phoneRock : deskRock)(m, b.box.size)!, r = kingAt(b.box.size, phone);
    expect(Math.min(r.w, r.h)).toBeGreaterThanOrEqual(44);
    expect([r.x + r.w, r.y + r.h <= room.h]).toEqual([room.w, true]);
    for (const [id, q] of rooms) expect(q.x + q.w <= r.x || q.y + q.h <= r.y, id).toBe(true);
  });

  // Regression (every page by finger, 2026-12-24): at 667 by 331 UNDO's stone lay over the top of the depth and the King over
  // its foot, so 26 px of the press that opens "This run" were left to a finger, and a tap on him opened nothing.
  it.each(PHONE_GRID)("stands on a phone's map at %i by %i in the one press that opens this run, a finger high under UNDO's stone", (w, h) => {
    for (const act of ACTS) {
      const said = page(mapOf(act, KING_COMES[2]!), w, h), from = said.lastIndexOf("<button", said.indexOf('data-control="stats"')), press = said.slice(from, said.indexOf("</button>", from));
      expect(said.split("data-king-comes=")).toHaveLength(2);
      expect(/<span[^>]*data-king-comes="gold"[^>]*>/.exec(press)?.[0], `act ${act}`).toContain('data-tip-acts="true"');
      expect(Number(/height:([\d.]+)px/.exec(press)![1]) - STONE.phone.h, `act ${act}`).toBeGreaterThanOrEqual(TAP);
    }
  });

  it("is the first line of this run, on every page of a run that has a map", () => {
    for (const k of KING_COMES) expect(statLines(engine.observe({ inner: mapOf(1, k), row: [] }))[0]).toMatchObject({ label: "At the end", said: `The King ${HE_COMES[k.way]}`, words: { line: k.says }, page: kingsPage(k) });
    expect(KING_COMES.map(kingsPage)).toEqual([...new Set(KING_COMES.map(kingsPage))]);
  });

  // As asked on 2026-12-24: the run knows from its first step which King waits, so each thing says what it does to him there.
  it.each([[1728, 934], [844, 390]] as const)("is what each keeper's thing on her belt speaks of, at %i by %i", (w, h) => {
    const html = (text: string): string => text.replaceAll("'", "&#x27;");
    for (const act of [2, 3] as const) for (const comes of [null, ...KING_COMES]) {
      const s = mapOf(act, comes), said = page({ ...s, run: { ...s.run, flags: PIECES.map((p) => KIT[p]) } }, w, h), { way } = comes ?? KING_COMES[0]!;
      for (const p of PIECES) for (const other of KING_COMES) {
        const does = KIT_DOES[p][other.way];
        expect(said.includes(`"${html(does)}"`), `act ${act}, ${way}: ${p} as ${other.way}`).toBe(does === KIT_DOES[p][way]);
      }
    }
  });

  it("is said by the text game on every map too, once", () => {
    for (const act of ACTS) for (const k of KING_COMES) expect(renderObservation(observe(game, mapOf(act, k))).split(k.says)).toHaveLength(2);
  });

  it("has a picture of its own in any box", () => {
    for (const [w, h] of [[118, 64], [30, 33], [30, 31]] as const) {
      const pics = KING_COMES.map((k) => kingPicture(k.way, w, h));
      for (const p of pics) expect([p.w <= w, p.h <= h, p.pixels.some((x) => x !== "")]).toEqual([true, true, true]);
      expect(new Set(pics.map((p) => p.pixels.join())).size).toBe(3);
    }
  });
});
