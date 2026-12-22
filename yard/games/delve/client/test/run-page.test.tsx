// Delve's pages between fights (views.tsx, grid.tsx): the run page is the act's map, drawn by the shell's RunMap from
// the run's own map (core `MapView`), every stop open now a control and every stop's kind shown ahead; the harder way is
// marked "Harder" with the ore it pays; the reward and the run page give every legal action a control (the cards,
// skip, a relic, the forge); the forge's offers are read as cards of the deck with a price in ore. Each page's model is
// built from the pack's own run as the contract types it (shape.tsx `DelveObs`, inner actions wrapped).
//
// A1 r2 (2026-12-12, LN162): the run travels the act's map and the lead board is gone, so the grid of leads dug a row
// a day, and its tests, went with it. LN46 (the owner, 2026-12-10): "You can just pick from one of the three ... Show
// that the side walls are all blocked off and make it visually obvious, kind of, what you're doing."

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Game, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { harderPay, harderPayWords, oreOf } from "../../mechanics/course/forge.ts";
import { metalInk } from "../bar.tsx";
import { DIG_ON_KEY } from "../digon.tsx";
import { HARDER, HERE_ART, MARK_H, harderAhead, layerOf, mapGlyphs, placeArt, sectionFit, stopCentres, stopPays } from "../grid.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Model, Shape } from "../shape.tsx";
import { BAR, forgeOffers, mapBox, rewardParts, runForge, runParts } from "../views.tsx";

/** The pack's observation as the client's engine gives it off a fight: the row empty, no turn, every action wrapped. */
function obsOf(s: GameState): DelveObs {
  const inner = observe(game, s);
  const legal = inner.legal.map((l): Legal<Shape> => ({ key: l.key as unknown as ActionKey, action: { t: "inner", action: l.action } }));
  return { inner, row: [], ore: oreOf((s.run.mech?.["course"] ?? null) as never), turn: null, legal };
}

const modelOf = (o: DelveObs): Model => ({ obs: o, shown: o, view: null, legal: o.legal, aim: null, raised: null, opening: null, rested: 0, shell: {} as ShellState });

/** What a stop of the map does, by its kind (content/map.ts `MAP.kinds`). */
const doesOf = (kind: string) => game.content.map?.kinds[kind]?.does;
const isHarder = (kind: string): boolean => {
  const d = doesOf(kind);
  return d?.does === "fight" && d.tier === "elite";
};

/**
 * A run of the pack played on from a new run: each fight turn the hand laid left to right on the first block that keeps
 * the row one the pack takes; between fights the step `pick` chooses (by default: the first choice and every card left,
 * a fight's stop taken where one is open, the trader left), Wren's health topped up at each step, until `stop`.
 */
function play(seedN: number, stop: (o: DelveObs) => boolean, pick: (o: DelveObs) => string = onward, g: Game = game): GameState | null {
  let s = newRun(g, { seed: seed(seedN), difficulty: "regular" });
  for (let i = 0; i < 1200 && s.screen.screen !== "over"; i++) {
    s = { ...s, run: { ...s.run, hp: 999, maxHp: 999 } };
    const o = obsOf(s);
    if (stop(o)) return s;
    if (o.inner.screen.view === "encounter") {
      const len = (o.inner.screen.mech?.["course"] as { readonly len: number }).len;
      let row: { readonly uid: number; readonly at: number }[] = [];
      for (const h of o.inner.screen.hand)
        for (let at = 0; at < len; at++) {
          const next = [...row, { uid: h.uid, at }].sort((a, b) => a.at - b.at);
          if (legalAction(g, s, `endTurn:${next.map((l) => `${l.uid}@${l.at}`).join(",")}`) !== null) {
            row = next;
            break;
          }
        }
      const r = step(g, s, { t: "endTurn", payload: row.map((l) => `${l.uid}@${l.at}`).join(",") });
      if (!r.ok) throw new Error(`a row the pack took was refused: ${JSON.stringify(r.rejected)}`);
      s = r.state;
      continue;
    }
    const a = legalAction(g, s, pick(o));
    if (a === null) throw new Error(`not legal: ${pick(o)}`);
    const r = step(g, s, a.action);
    if (!r.ok) throw new Error(`refused: ${JSON.stringify(r.rejected)}`);
    s = r.state;
  }
  return null;
}

/** The way on a player who wants to get on takes: cards left, the trader left, a fight's stop where one is open. */
function onward(o: DelveObs): string {
  const legal = o.inner.legal;
  const of = (t: string) => legal.find((l) => l.action.t === t)?.key;
  const travel = legal.filter((l) => l.action.t === "travel");
  const kind = (k: string) => o.inner.run.map?.stops.find((x) => `travel:${x.id}` === k)?.kind ?? "";
  const fight = travel.find((l) => doesOf(kind(l.key))?.does === "fight") ?? travel[0];
  return of("skipCard") ?? of("leaveRelic") ?? of("leaveFence") ?? fight?.key ?? legal[0]!.key;
}

/** The first run's first reward that offers the forge, and the run page after it (the card left, so the ore is kept). */
function pages(): { readonly reward: DelveObs; readonly board: GameState } {
  for (let n = 1; n <= 12; n++) {
    const r = play(n, (o) => o.inner.screen.view === "reward" && o.inner.screen.opening !== true && forgeOffers(o, o.legal).length > 0);
    const b = play(n, (o) => o.inner.screen.view === "board" && (o.inner.screen.hub?.length ?? 0) > 0);
    if (r !== null && b !== null) return { reward: obsOf(r), board: b };
  }
  throw new Error("no seed of 1 to 12 reached a reward with the forge and a run page");
}

const { reward, board } = pages();

/** The pack with every foe at 1 health: the walk above lays its hand left to right, and comes to Act 3 whatever a foe can do. */
const quick: Game = { ...game, content: { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([k, v]) => [k, { ...v, hp: 1 }])) as Game["content"]["enemies"] } };

/** A run page of each act whose map holds a harder stop ahead beside the stops open now. */
const boards = ([1, 2, 3] as const).map((act) => {
  const s = play(7, (o) => o.inner.screen.view === "board" && o.inner.run.act === act && harderAhead(o.inner.run.map!).length > 0, onward, quick);
  if (s === null) throw new Error(`no run page of act ${act} with a harder stop ahead`);
  return s;
});

/** Whether a run page offers a travel to a harder stop now. */
const harderOpen = (o: DelveObs): boolean => o.legal.some((l) => l.action.t === "inner" && l.action.action.t === "travel" && isHarder(o.inner.run.map?.stops.find((x) => x.id === (l.action as { readonly action: { readonly stop: string } }).action.stop)?.kind ?? ""));

/** A run page from the first seeds that holds `want`. */
function boardWhere(want: (o: DelveObs) => boolean, what: string): GameState {
  for (let n = 1; n <= 12; n++) {
    const s = play(n, (o) => o.inner.screen.view === "board" && want(o));
    if (s !== null) return s;
  }
  throw new Error(`no seed of 1 to 12 reached a run page where ${what}`);
}

/** A run page whose harder stop is open now (RunMap draws an open stop larger), and one with a harder stop behind. */
const harderNow = boardWhere(harderOpen, "a harder stop is open");
const harderBehind = boardWhere((o) => o.inner.run.map!.stops.some((x) => isHarder(x.kind) && x.been !== undefined) && o.inner.run.map!.at !== null, "a harder stop is behind");

const keysOf = (legal: readonly Legal<Shape>[]) => legal.map((l) => l.key as string).sort();

/** A page as the shell renders it over delve's client, at a window size. */
function render(s: GameState, w = 1440, h = 900, labels = false): string {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant", labels });
  store.loadFixture({ inner: s, row: [] } satisfies DelveState);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The opening tags in markup that carry an attribute, with any value. */
const tagsWithAttr = (markup: string, attr: string): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(` ${attr}="`));

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

/** An inline style's number, in px. */
const px = (tag: string, prop: string): number => Number(new RegExp(`(?:^|;)${prop}:(-?[\\d.]+)(?:px)?(?:;|$)`).exec(/ style="([^"]*)"/.exec(tag)?.[1] ?? "")?.[1] ?? NaN);

describe("the run page: the act's map", () => {
  it("is the run's own map: every stop by its kind and every path, the stops open now each a control", () => {
    for (const s of [board, ...boards]) {
      const o = obsOf(s);
      const map = o.inner.run.map!;
      expect(layerOf(modelOf(o)).map).toEqual(map);
      const page = render(s);
      for (const stop of map.stops) expect(page, stop.id).toContain(`data-stop="${stop.id}" data-stop-kind="${stop.kind}"`);
      for (const [a, b] of map.paths) expect(page).toContain(`data-path="${a}&gt;${b}"`);
      const travels = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "travel");
      expect(travels.length).toBeGreaterThan(0);
      for (const t of travels) {
        const at = page.indexOf(`data-action-key="${html(t.key)}"`);
        expect(at, t.key).toBeGreaterThan(0);
        expect(page.slice(page.lastIndexOf("<button", at), at)).toContain("data-stop=");
      }
    }
  });

  // LN22, LN46 (BRIEF 5.27, the owner's golden rule): what lies ahead is seen, so a route through the act can be planned.
  it("shows every stop's kind ahead by its glyph and word, the boss at the foot, and what each holds and pays in its tooltip", () => {
    const o = obsOf(board);
    const map = o.inner.run.map!;
    const glyphs = mapGlyphs();
    for (const stop of map.stops) expect(glyphs[stop.kind], stop.kind).toBeDefined();
    expect(map.stops.some((x) => x.kind === LAST_STOP)).toBe(true);
    expect(glyphs[LAST_STOP]).toBe("boss");
    const page = render(board);
    for (const word of new Set(Object.values(map.kinds))) expect(page, word).toContain(`>${html(word)}<`);
    for (const stop of map.stops.filter((x) => x.been === undefined && x.says !== "")) expect(page, stop.id).toContain(html(stop.says));
  });

  // Regression (G2 r2, looker-screen 11): with Names on, "Tier" and "Ore" stood under each of the forge's five tiles,
  // ten of the run page's 25 to 27 words at rest where its budget is 24, the same two marks named five times over.
  it("names the forge tiles' tier and ore marks once, on the first tile, with Names on", () => {
    for (const s of [board, ...boards]) {
      const page = render(s, 1024, 768, true);
      const forge = page.slice(page.indexOf('data-region="forge"'));
      const tiles = (forge.match(/data-forge-tiles="(\d+)"/)?.[1] ?? "0");
      if (Number(tiles) < 2) continue;
      expect(forge.split('data-label-of="tier"').length - 1, "Tier").toBe(1);
      expect(forge.split('data-label-of="ore"').length - 1, "Ore").toBeLessThanOrEqual(1);
    }
  });

  // Regression (G2 r2, looker-rules 6): the rest was a heart down in the rock, where the screen list's rest is the
  // house's bunk, a climb back home, and the page the rest goes to is the house above ground.
  it("draws a rest as the house it climbs back up to, never a place in the ground", () => {
    const kinds = game.content.map?.kinds ?? {};
    const rests = Object.entries(kinds).filter(([, d]) => d.does.does === "either").map(([k]) => k);
    expect(rests.length).toBeGreaterThan(0);
    for (const k of rests) expect(mapGlyphs()[k], k).toBe("house");
    const map = obsOf(board).inner.run.map!;
    const page = render(board);
    const rest = map.stops.find((x) => rests.includes(x.kind));
    expect(rest, "the board's map has a rest").toBeDefined();
    expect(page).toContain('data-glyph="house"');
  });

  it("gives every legal action of the run page a control: the stops open now and the forge", () => {
    const m = modelOf(obsOf(board));
    const { stops, forge, rest } = runParts(m);
    expect(forge.length).toBeGreaterThan(0);
    expect(rest).toEqual([]);
    expect([...Object.values(stops).map((k) => k as string), ...forge.map((f) => f.key as string)].sort()).toEqual(keysOf(m.legal));
  });

  it("draws a control for every legal action of a run page, at each size of the grid", () => {
    for (const s of [board, ...boards]) {
      const o = obsOf(s);
      for (const [w, h] of SIZE_GRID) {
        const page = render(s, w, h);
        expect(page, `${w}x${h}`).toContain('data-region="run"');
        for (const l of o.legal) expect(page, `${w}x${h}: ${l.key}`).toContain(`data-action-key="${html(l.key)}"`);
      }
    }
  });

  // B5.24-harder-shown and LN46 (the owner, 2026-12-10: "I don't know what the hard fight is"): the harder way is marked
  // harder and shows what it pays before it is taken (LN117, LN118: the ore the course pays, `Mechanic.pays`).
  it("marks each harder stop ahead with Harder and the ore it pays, in its metal's ink, and no other stop", () => {
    for (const [i, s] of boards.entries()) {
      const act = i + 1;
      const map = obsOf(s).inner.run.map!;
      const harder = harderAhead(map);
      expect(harder.length, `act ${act}`).toBeGreaterThan(0);
      const page = render(s);
      const marks = tagsWithAttr(page, "data-harder-of");
      expect(marks.map((t) => /data-harder-of="([^"]+)"/.exec(t)![1]).sort(), `act ${act}`).toEqual(harder.map((x) => x.id).sort());
      for (const stop of harder) {
        const at = page.indexOf(`data-harder-of="${stop.id}"`);
        const mark = page.slice(at, page.indexOf("</span></span></span>", at));
        expect(mark).toContain(`>${HARDER}<`);
        const pays = stopPays(stop);
        expect(pays.length, `act ${act}: ${stop.id} pays ore`).toBe(1);
        // The ore the stop says it pays is what the course's close pays for a harder fight of this act.
        const caseId = s.run.map!.stops.find((x) => x.id === stop.id)!.case!;
        const more = harderPay(game, caseId)!;
        expect(pays[0]).toEqual({ n: more.n, metal: more.metal, says: harderPayWords(more) });
        expect(stop.says, `act ${act}`).toContain(harderPayWords(more));
        expect(mark).toContain(`data-pay="${more.n}"`);
        expect(mark).toContain(`+${more.n}`);
        expect(mark).toContain(`--ore-fill:${metalInk(more.metal)}`);
      }
      // A plain stop wears no mark.
      for (const stop of map.stops.filter((x) => !isHarder(x.kind))) expect(page).not.toContain(`data-harder-of="${stop.id}"`);
    }
  });

  // The marks hang under the stop RunMap draws: the sums grid.tsx `stopCentres` keeps are RunMap's own (ask A1-map-marks).
  it("hangs each harder mark under the stop the shell's map draws, at every size of the grid", () => {
    const s = boards[0]!;
    const map = obsOf(s).inner.run.map!;
    for (const [w, h] of SIZE_GRID) {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const box = mapBox({ w: b.box.size.w, h: b.box.size.h - BAR });
      const page = render(s, w, h);
      const centres = stopCentres(map, box.w, box.h);
      for (const stop of harderAhead(map)) {
        const tag = tagsWithAttr(page, "data-stop").find((t) => t.includes(`data-stop="${stop.id}"`))!;
        const size = px(tag, "width");
        const drawn = { x: px(tag, "left") + size / 2, y: px(tag, "top") + size / 2 };
        const c = centres.at.get(stop.id)!;
        expect(Math.abs(drawn.x - c.x), `${w}x${h} ${stop.id}`).toBeLessThanOrEqual(0.5);
        expect(Math.abs(drawn.y - c.y), `${w}x${h} ${stop.id}`).toBeLessThanOrEqual(0.5);
        const mark = tagsWithAttr(page, "data-harder-of").find((t) => t.includes(`data-harder-of="${stop.id}"`))!;
        expect(Math.abs(px(mark, "left") - c.x), `${w}x${h} ${stop.id}`).toBeLessThanOrEqual(0.5);
        expect(px(mark, "top"), `${w}x${h} ${stop.id}: under its stop`).toBeGreaterThan(c.y);
      }
    }
  });

  // Regression (G2 r1 p1, looker-screen 1): "Harder" stood over its "+3" in a column, and at 1024 by 768 and 1280 by 720
  // the "+3" ran into the stop of the row below, so the rest under a harder fight read as the stop that paid the ore.
  it("keeps each harder mark clear of every stop under it, at every size of the grid", () => {
    for (const s of [...boards, harderNow]) {
      const map = obsOf(s).inner.run.map!;
      for (const [w, h] of SIZE_GRID) {
        const page = render(s, w, h);
        const stops = tagsWithAttr(page, "data-stop").map((t) => ({ id: /data-stop="([^"]+)"/.exec(t)![1]!, x: px(t, "left"), y: px(t, "top"), size: px(t, "width") }));
        for (const stop of harderAhead(map)) {
          const own = stops.find((x) => x.id === stop.id)!;
          const mark = tagsWithAttr(page, "data-harder-of").find((t) => t.includes(`data-harder-of="${stop.id}"`))!;
          const top = px(mark, "top");
          const cx = own.x + own.size / 2;
          expect(px(mark, "height"), `${w}x${h} ${stop.id}`).toBe(MARK_H);
          for (const o of stops.filter((x) => x.id !== stop.id && x.y > own.y && x.x < cx + 50 && x.x + x.size > cx - 50))
            expect(top + MARK_H, `${w}x${h}: ${stop.id}'s mark over ${o.id}`).toBeLessThanOrEqual(o.y);
        }
      }
    }
  });

  // Regressions (A1 r2 verifier finding 6: G03, G06, G07): the marks on stops already passed, the mark's place under an
  // open stop (drawn larger), and its tooltip's pay were held by no test.
  it("hangs Harder just under each harder stop still ahead, open or not, its tooltip saying what it pays, and none on a stop behind", () => {
    for (const s of [harderNow, harderBehind]) {
      const o = obsOf(s);
      const map = o.inner.run.map!;
      const ahead = map.stops.filter((x) => isHarder(x.kind) && x.been === undefined);
      for (const [w, h] of SIZE_GRID) {
        const page = render(s, w, h);
        const at = `${w}x${h}`;
        const marks = tagsWithAttr(page, "data-harder-of").map((t) => /data-harder-of="([^"]+)"/.exec(t)![1]);
        expect(marks.sort(), at).toEqual(ahead.map((x) => x.id).sort());
        for (const stop of ahead) {
          const tag = tagsWithAttr(page, "data-stop").find((t) => t.includes(`data-stop="${stop.id}"`))!;
          const size = px(tag, "width");
          const centre = px(tag, "top") + size / 2;
          const mark = tagsWithAttr(page, "data-harder-of").find((t) => t.includes(`data-harder-of="${stop.id}"`))!;
          expect(Math.abs(px(mark, "top") - (centre + size * 0.56 - 2)), `${at} ${stop.id}: just under the stop as drawn`).toBeLessThanOrEqual(0.5);
          const line = /data-tip-line="([^"]*)"/.exec(mark)?.[1] ?? "";
          for (const p of stopPays(stop)) expect(line, `${at} ${stop.id}`).toContain(html(p.says));
        }
      }
    }
    // The open stop is drawn larger than a stop ahead, and its mark hangs from it as drawn.
    const map = obsOf(harderNow).inner.run.map!;
    const open = map.stops.find((x) => isHarder(x.kind) && x.been === undefined && obsOf(harderNow).legal.some((l) => l.key === `travel:${x.id}`));
    expect(open).toBeDefined();
    expect(obsOf(harderBehind).inner.run.map!.stops.some((x) => isHarder(x.kind) && x.been !== undefined)).toBe(true);
  });

  // Regression (A1 r2 verifier finding 6, G01): the harder way wore the plain fight's glyph with no test to say so.
  it("draws a harder stop by a glyph of its own, never a plain fight's", () => {
    const glyphs = mapGlyphs();
    const kinds = Object.entries(game.content.map?.kinds ?? {});
    const plain = new Set(kinds.filter(([, d]) => d.does.does === "fight" && d.does.tier !== "elite").map(([k]) => glyphs[k]));
    const harder = kinds.filter(([k]) => isHarder(k)).map(([k]) => glyphs[k]);
    expect(harder.length).toBeGreaterThan(0);
    for (const g of harder) expect(plain.has(g), String(g)).toBe(false);
  });

  // Regression (A1 r2 verifier finding 6, G08): the map's mark of where the player stands names the game's hero. G2
  // (2026-12-12, L60): it is her picture, her name its tooltip; her name drawn there stood in the focus ink on the
  // section's sky at 1:1 (screen.text-contrast) and named what the mark shows.
  it("marks the stop Wren stands on with her picture, her name its tooltip, and no word", () => {
    const o = obsOf(harderBehind);
    const hero = o.inner.words?.hero ?? "Wren";
    const page = render(harderBehind);
    const here = tagsWithAttr(page, "aria-current");
    expect(here.length).toBe(1);
    expect(here[0]).toContain(`data-stop="${o.inner.run.map!.at}"`);
    const mark = tagsWithAttr(page, "data-here-mark");
    expect(mark).toHaveLength(1);
    expect(mark[0]).toContain(`data-tip="${hero}"`);
    // G2 verifier, finding 6: break M31 emptied the tooltip's line and this test passed on its title alone.
    expect(mark[0]).toContain(`data-tip-line="${hero} is here."`);
    expect(page).toContain(`data-art="${HERE_ART}"`);
    expect(page).not.toContain(`>${hero}</span>`);
  });

  it("names no place or foe of the old story", () => {
    for (const s of boards) expect(render(s)).not.toMatch(/\b(Fell|Salt|Noon|Stowe|Household|Noonm[ae]n|Maren|Hungry|splinter)\b|the sun\b/);
  });
});

describe("the run page as the place it is", () => {
  // Regression (G2 r1 p1, looker-rules 4; B5.27-run-page): below the meadow a flat band of the act's rock covered the
  // section's sky and house, over Act 1's own stair, windows and blocks, so Acts 2 and 3 read as Act 1 painted over.
  it("draws Act 1 over the run's section, and each act below the meadow over its own place, never the meadow's", () => {
    const meadow = render(boards[0]!);
    expect(meadow).toContain('data-art="bg/run"');
    for (const act of [2, 3]) {
      const page = render(boards[act - 1]!);
      const section = page.slice(page.indexOf('data-region="section"'), page.indexOf("</div>", page.indexOf('data-region="section"')));
      expect(section, `act ${act}`).toContain(`data-art="${placeArt(act)}"`);
      expect(section, `act ${act}`).not.toContain('data-art="bg/run"');
    }
    expect(placeArt(2)).not.toBe(placeArt(3));
    expect(placeArt(2)).not.toBe(placeArt(1));
  });

  // The section covers the page under the bar, and the map stands inside the page, clear of the forge at its right, at
  // every size of the grid (screen.clipping).
  it("covers the page with the section, and keeps the map inside the page and clear of the forge, at every size of the grid", () => {
    for (const [w, h] of SIZE_GRID) {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const room = { w: b.box.size.w, h: b.box.size.h - BAR };
      const f = runForge(room);
      const p = sectionFit(room, f.clear).plate;
      const box = mapBox(room);
      const at = `${w}x${h}`;
      expect(p.x, at).toBeLessThanOrEqual(0);
      expect(p.y, at).toBeLessThanOrEqual(0);
      expect(p.x + p.w, at).toBeGreaterThanOrEqual(room.w);
      expect(p.y + p.h, at).toBeGreaterThanOrEqual(room.h);
      expect(box.x, at).toBeGreaterThanOrEqual(16);
      expect(box.x + box.w, at).toBeLessThanOrEqual(room.w - f.clear);
      expect(box.y + box.h, at).toBeLessThanOrEqual(room.h);
      expect(box.w, at).toBeGreaterThanOrEqual(480);
    }
  });
});

describe("the reward", () => {
  it("gives every legal action a control: each card, skip, dig on, each forge offer", () => {
    const m = modelOf(reward);
    const { cards, skip, forge, dig, rest } = rewardParts(m);
    expect(cards.length).toBeGreaterThan(0);
    expect(skip).not.toBeNull();
    expect(forge.length).toBeGreaterThan(0);
    expect(rest).toEqual([]);
    expect(dig).toBe(DIG_ON_KEY);
    const drawn = [...cards.map((c) => c.key), skip, dig, ...forge.map((f) => f.key)].map((k) => k as string).sort();
    expect(drawn).toEqual(keysOf(m.legal));
  });

  it("gives each relic offered its take's control, as the client template draws it", () => {
    const s = reward.inner.screen;
    if (s.view !== "reward") throw new Error("not a reward");
    const options = [
      { relic: "delve_relic_a" as RelicId, name: "A Horn", text: "Foes start with less Guard." },
      { relic: "delve_relic_b" as RelicId, name: "A Keystone", text: "Your walls start mended." },
    ];
    const legal: Legal<Shape>[] = options.map((r) => ({ key: `takeRelic:${r.relic}` as ActionKey, action: { t: "inner", action: { t: "takeRelic", relic: r.relic } } }));
    const o: DelveObs = { ...reward, inner: { ...reward.inner, screen: { ...s, hub: [], choice: { choice: "bossRelic", options } } }, legal };
    const { cards, relics, skip, rest } = rewardParts(modelOf(o));
    expect(cards).toEqual([]);
    expect(skip).toBeNull();
    expect(rest).toEqual([]);
    expect(relics.map((r) => [r.relic, r.key])).toEqual(options.map((r) => [r.relic, `takeRelic:${r.relic}`]));
  });

  it("reads every forge offer as a card of the deck with a price in ore", () => {
    for (const f of forgeOffers(reward, reward.legal)) {
      expect(f.card, f.hub.name).not.toBeNull();
      expect(f.ore, f.hub.price).not.toBeNull();
      expect(reward.inner.run.deck.some((c) => c.uid === f.card!.uid)).toBe(true);
      expect(f.ore!.n).toBeGreaterThan(0);
    }
  });
});

describe("the ore on the run bar", () => {
  // The voxel packet's ladder (section 7): each metal's ore is its own ink, the skin's for that metal by its name.
  it("fills each metal's nugget with the skin's ink for that metal", () => {
    expect([2, 3, 4].map(metalInk)).toEqual(["var(--game-metal-bluesilver)", "var(--game-metal-lake-iron)", "var(--game-metal-roots-metal)"]);
  });
});
