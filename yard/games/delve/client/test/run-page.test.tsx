// Delve's pages between fights (views.tsx, grid.tsx): the run page is the act's map, drawn by the shell's RunMap from
// the run's own map (core `MapView`), every stop open now a control and every stop's kind shown ahead; the harder way is
// marked with the keepsake it pays and a plain fight with its ore; the reward and the run page give every legal action a control (the cards,
// skip, a relic, the forge); the forge's offers are read as cards of the deck with a price in ore. Each page's model is
// built from the pack's own run as the contract types it (shape.tsx `DelveObs`, inner actions wrapped).
//
// A1 r2 (2026-12-12, LN162): the run travels the act's map and the lead board is gone, so the grid of leads dug a row
// a day, and its tests, went with it. LN46 (the owner, 2026-12-10): "You can just pick from one of the three ... Show
// that the side walls are all blocked off and make it visually obvious, kind of, what you're doing."

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { plainPay, plainPayWords } from "../../mechanics/course/forge.ts";
import { metalInk } from "../bar.tsx";
import { DIG_ON_KEY } from "../digon.tsx";
import { waitingAt } from "../../mechanics/course/hard-rooms.ts";
import { layerOf, mapGlyphs, markH, paysAhead, stopPays, stopsOpen, wayWords } from "../grid.tsx";
import { deskPlaces, hillOf, roomStates } from "../hillmap.tsx";
import { GROUND } from "../skin.tsx";
import { PLACE } from "../skin/cut.ts";
import type { Hill } from "../skin/hillmap.ts";
import { hillMap, roomSeat, wayInto, wrenIn } from "../skin/hillmap.ts";
import type { Raster } from "../skin/voxels.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { artOf } from "../lastdig.tsx";
import type { DelveObs, DelveState, Model, Shape } from "../shape.tsx";
import { BAR, forgeOffers, mapBox, rewardParts, runForge, runParts } from "../views.tsx";
import { doesOf, obsOf, played } from "./deep-run.ts";

const modelOf = (o: DelveObs): Model => ({ obs: o, shown: o, view: null, legal: o.legal, aim: null, raised: null, opening: null, rested: 0, shell: {} as ShellState });

const isHarder = (kind: string): boolean => {
  const d = doesOf(kind);
  return d?.does === "fight" && d.tier === "elite";
};

/** The first state of the run of seed `n` that `stop` holds of (deep-run.ts), or null where the run never comes to one. */
function play(n: number, stop: (o: DelveObs) => boolean): GameState | null {
  const { states, met } = played(n, stop);
  return met ? states.at(-1)! : null;
}

/** The first run's first reward that offers the forge, and the run page after it (the card left, so the ore is kept). */
function pages(): { readonly reward: DelveObs; readonly won: GameState; readonly board: GameState } {
  for (let n = 1; n <= 12; n++) {
    const r = play(n, (o) => o.inner.screen.view === "reward" && o.inner.screen.opening !== true && forgeOffers(o, o.legal).length > 0);
    const b = play(n, (o) => o.inner.screen.view === "board" && (o.inner.screen.hub?.length ?? 0) > 0);
    if (r !== null && b !== null) return { reward: obsOf(r), won: r, board: b };
  }
  throw new Error("no seed of 1 to 12 reached a reward with the forge and a run page");
}

const { reward, won, board } = pages();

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

/** A run page of each act whose map holds a harder stop ahead beside the stops open now. */
const boards = ([1, 2, 3] as const).map((act) => boardWhere((o) => o.inner.run.act === act && paysAhead(o.inner.run.map!).some((x) => isHarder(x.kind)), `a harder stop is ahead in act ${act}`));

/** A run page whose harder stop is open now (RunMap draws an open stop larger), and one with a harder stop behind. */
const harderNow = boardWhere(harderOpen, "a harder stop is open");
const harderBehind = boardWhere((o) => o.inner.run.map!.stops.some((x) => isHarder(x.kind) && x.been !== undefined) && o.inner.run.map!.at !== null, "a harder stop is behind");

const keysOf = (legal: readonly Legal<Shape>[]) => legal.map((l) => l.key as string).sort();

/** A page as the shell renders it over delve's client, at a window size. */
function render(s: GameState, w = 1440, h = 900, labels = false): string {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant", labels });
  store.loadFixture({ inner: s, row: [] } satisfies DelveState);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The act's rock as the run page's picture has it (hillmap.tsx `HillPicture`), at a window size. */
function pictured(s: GameState, w = 1440, h = 900): Hill {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const o = engine.observe({ inner: s, row: [] } satisfies DelveState), map = o.inner.run.map!, room = { w: b.box.size.w, h: b.box.size.h - BAR };
  return hillOf(map, stopsOpen(o.legal), o.inner.run.act, o.dug ?? [], o.heads ?? {}, deskPlaces(map, mapBox(room)), room, 2);
}
/** A picture drawn part by part, whole. */
function whole(parts: Generator<void, Raster>): Raster {
  for (;;) {
    const p = parts.next();
    if (p.done === true) return p.value;
  }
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
    // 2026-12-23: the map has no key to its kinds, so every sign says its own to whoever points at it.
    for (const stop of map.stops) {
      const tag = tagsWithAttr(page, "data-stop").find((t) => t.includes(`data-stop="${stop.id}"`))!;
      expect(tag, stop.id).toMatch(new RegExp(` data-tip(-line)?="${html(map.kinds[stop.kind]!)}`));
    }
    for (const stop of map.stops.filter((x) => x.been === undefined && x.says !== "")) expect(page.toLowerCase(), stop.id).toContain(html(stop.says).toLowerCase());
  });

  // Regression (played by finger on a phone, 2026-12-23): a hold on a stop set its kind and all it says as the title, nine
  // lines of capitals over the stops beside it.
  // As asked (2026-12-23): "the title is the kind of stop, one line under it the pay".
  it("titles a stop by its kind alone, and says under it who waits there and what it pays, or what it was", () => {
    const map = layerOf(modelOf(obsOf(board))).map!;
    for (const stop of map.stops) {
      const word = map.kinds[stop.kind]!;
      const words = wayWords(stop, word);
      expect(words.title, stop.id).toBe(word);
      if (stop.been === undefined && (stop.says ?? "") !== "") expect(words.line.toLowerCase(), stop.id).toBe(`${stop.says!.toLowerCase().replace(/\.$/, "")}.`);
      if (stop.been === "taken") expect(words.line, stop.id).toBe(`${stop.name!}.`);
      expect(words.line, stop.id).toMatch(/^$|^[A-Z0-9]/);
      expect(words.line, stop.id).not.toMatch(/\.\./);
      expect(wayWords(stop, word, "Shield-bearer").title, stop.id).toBe(word);
      if (stop.been === undefined) expect(wayWords(stop, word, "Shield-bearer").line, stop.id).toBe(`Shield-bearer. ${words.line}`.trim());
      for (const pay of stop.been === undefined ? stopPays(stop) : []) expect(words.line.split(pay.says).length, `${stop.id} names ${pay.says} once`).toBe(2);
    }
  });

  // Regression (G2 r2, looker-screen 11): with Names on, "Tier" and "Ore" stood under each of the forge's five tiles,
  // ten of the run page's 25 to 27 words at rest where its budget is 24, the same two marks named five times over.
  it("names the forge tiles' tier and ore marks once, on the first tile, with Names on", () => {
    for (const s of [board, ...boards]) {
      const page = render(s, 1024, 768, true);
      const forge = page.slice(page.indexOf('data-region="forge"'));
      const tiles = (forge.match(/data-forge-tiles="(\d+)"/)?.[1] ?? "0");
      if (Number(tiles) < 2) continue;
      // A tile with three prices has no room for the tier's mark, nor for its name (views.tsx `TileBody`).
      expect(forge.split('data-label-of="tier"').length - 1, "Level").toBeLessThanOrEqual(1);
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
  // harder, by its sign (2026-12-23, as asked: "Harder" goes, the +1 stays), and each fight ahead shows what it pays before it is taken (a harder one its keepsake, a plain one
  // the ore the course pays, `Mechanic.pays`), so the two are read against each other on the map.
  it("marks each harder stop ahead with its keepsake and no word, each plain fight with its ore in its metal's ink, and no other stop", () => {
    for (const [i, s] of boards.entries()) {
      const act = i + 1;
      const map = obsOf(s).inner.run.map!;
      const ahead = paysAhead(map);
      expect(ahead.some((x) => isHarder(x.kind)) && ahead.some((x) => !isHarder(x.kind)), `act ${act}: both ways ahead`).toBe(true);
      const page = render(s);
      const marks = tagsWithAttr(page, "data-pays-of");
      expect(marks.map((t) => /data-pays-of="([^"]+)"/.exec(t)![1]).sort(), `act ${act}`).toEqual(ahead.map((x) => x.id).sort());
      for (const stop of ahead) {
        const at = page.indexOf(`data-pays-of="${stop.id}"`);
        const mark = page.slice(at, Math.min(...["data-pays-of=", "</div>"].map((x) => page.indexOf(x, at + 1)).filter((x) => x > 0)));
        expect(mark, stop.id).not.toContain("Harder");
        expect(mark.includes("data-pay-keepsake"), stop.id).toBe(isHarder(stop.kind));
        // The ore the stop says it pays is what the course's close pays for a plain fight of this act; a harder one pays none.
        const more = plainPay(game, s.run.map!.stops.find((x) => x.id === stop.id)!.case!);
        expect(stopPays(stop), stop.id).toEqual(more === null ? [] : [{ n: more.n, metal: more.metal, says: plainPayWords(more) }]);
        expect(more === null, stop.id).toBe(isHarder(stop.kind));
        if (more === null) continue;
        expect(stop.says, `act ${act}`).toContain(plainPayWords(more));
        expect(mark).toContain(`data-pay="${more.n}"`);
        expect(mark).toContain(`+${more.n}`);
        expect(mark).toContain(`--ore-fill:${metalInk(more.metal)}`);
      }
    }
  });

  // A sign stands in its room of the picture (hillmap.tsx `deskPlaces`), and what the room pays hangs under the sign.
  it("stands each sign in its room of the rock and hangs its mark under it, at every size of the grid", () => {
    for (const s of boards) {
      const map = obsOf(s).inner.run.map!;
      for (const [w, h] of SIZE_GRID) {
        const b = boxFor({ w, h });
        if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
        const page = render(s, w, h), room = { w: b.box.size.w, h: b.box.size.h - BAR }, { rooms, signs, size } = deskPlaces(map, mapBox(room));
        const open = obsOf(s).legal.map((l) => l.key as string);
        for (const stop of map.stops.filter((x) => x.been !== "taken")) {
          const at = `${w}x${h} ${stop.id}`, tag = tagsWithAttr(page, "data-stop").find((t) => t.includes(`data-stop="${stop.id}"`))!, r = rooms.get(stop.id)!, sign = signs.get(stop.id)!;
          const drawn = px(tag, "width"), x = px(tag, "left"), y = px(tag, "top");
          expect(drawn, at).toBeCloseTo(open.includes(`travel:${stop.id}`) ? size * 1.12 : size, 1);
          expect([x + drawn / 2, y + drawn / 2].map(Math.round), at).toEqual([sign.x, sign.y].map(Math.round));
          expect(x >= r.x && x + drawn <= r.x + r.w && y + drawn <= r.y + r.h, `${at}: in its room`).toBe(true);
          const mark = tagsWithAttr(page, "data-pays-of").find((t) => t.includes(`data-pays-of="${stop.id}"`));
          if (mark === undefined) continue;
          expect(Math.abs(px(mark, "left") - sign.x), at).toBeLessThanOrEqual(0.5);
          expect(px(mark, "top"), `${at}: under its sign`).toBeGreaterThan(sign.y);
        }
      }
    }
  });

  // Regression (G2 r1 p1, looker-screen 1): "Harder" stood over its "+3" in a column, and at 1024 by 768 and 1280 by 720
  // the "+3" ran into the stop of the row below, so the rest under a harder fight read as the stop that paid the ore.
  it("keeps each mark clear of every stop under it, at every size of the grid", () => {
    for (const s of [...boards, harderNow]) {
      const map = obsOf(s).inner.run.map!;
      for (const [w, h] of SIZE_GRID) {
        const page = render(s, w, h), b = boxFor({ w, h });
        if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
        const high = markH(deskPlaces(map, mapBox({ w: b.box.size.w, h: b.box.size.h - BAR })).size);
        const stops = tagsWithAttr(page, "data-stop").map((t) => ({ id: /data-stop="([^"]+)"/.exec(t)![1]!, x: px(t, "left"), y: px(t, "top"), size: px(t, "width") }));
        for (const stop of paysAhead(map)) {
          const own = stops.find((x) => x.id === stop.id)!;
          const mark = tagsWithAttr(page, "data-pays-of").find((t) => t.includes(`data-pays-of="${stop.id}"`))!;
          const top = px(mark, "top");
          const cx = own.x + own.size / 2;
          expect(px(mark, "height"), `${w}x${h} ${stop.id}`).toBe(high);
          for (const o of stops.filter((x) => x.id !== stop.id && x.y > own.y && x.x < cx + 50 && x.x + x.size > cx - 50))
            expect(top + high, `${w}x${h}: ${stop.id}'s mark over ${o.id}`).toBeLessThanOrEqual(o.y);
        }
      }
    }
  });

  // Regressions (A1 r2 verifier finding 6: G03, G06, G07): the marks on stops already passed, the mark's place under an
  // open stop (drawn larger), and its tooltip's pay were held by no test.
  it("hangs a mark just under each fight still ahead that pays, open or not, its tooltip saying what it pays, and none on a stop behind", () => {
    for (const s of [harderNow, harderBehind]) {
      const o = obsOf(s);
      const map = o.inner.run.map!;
      const ahead = map.stops.filter((x) => (isHarder(x.kind) || stopPays(x).length > 0) && x.been === undefined);
      for (const [w, h] of SIZE_GRID) {
        const page = render(s, w, h);
        const at = `${w}x${h}`;
        const marks = tagsWithAttr(page, "data-pays-of").map((t) => /data-pays-of="([^"]+)"/.exec(t)![1]);
        expect(marks.sort(), at).toEqual(ahead.map((x) => x.id).sort());
        for (const stop of ahead) {
          const tag = tagsWithAttr(page, "data-stop").find((t) => t.includes(`data-stop="${stop.id}"`))!;
          const size = px(tag, "width");
          const centre = px(tag, "top") + size / 2;
          const mark = tagsWithAttr(page, "data-pays-of").find((t) => t.includes(`data-pays-of="${stop.id}"`))!;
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

  // 2026-12-23 (a first player: "The map shows what each room pays before you go in, but not who is in it").
  it("draws who waits in each hard room and with the boss while it is ahead, and says his name before what the room pays", () => {
    for (const s of [...boards, harderNow, harderBehind]) {
      const page = render(s);
      const map = obsOf(s).inner.run.map!;
      const hill = pictured(s);
      for (const [i, stop] of map.stops.entries()) {
        const from = page.indexOf(`data-stop="${stop.id}"`);
        const mark = page.slice(page.lastIndexOf("<", from), page.indexOf("data-stop=", from + 1) < 0 ? undefined : page.indexOf("data-stop=", from + 1));
        const who = waitingAt(game, s.run, s.run.map!.stops.find((x) => x.id === stop.id)!);
        // He stands in his room, in the picture, and no head of his on the sign.
        expect(hill.rooms[i]!.waits?.art, stop.id).toBe(who === null ? undefined : artOf(who.foe));
        expect(mark, stop.id).not.toContain("data-foe-head");
        // And he answers as his sign does while he stands there.
        expect(mark.includes("data-stop-reach"), stop.id).toBe(who !== null && ["next", "ahead"].includes(hill.rooms[i]!.state));
        // A room behind says its fight's own name (hard-rooms.ts `standsAt`).
        if (who === null || stop.been !== undefined) continue;
        const tag = mark.slice(0, mark.indexOf(">"));
        expect(/data-tip="([^"]*)"/.exec(tag)![1], stop.id).toBe(html(map.kinds[stop.kind]!));
        expect(/data-tip-line="([^"]*)"/.exec(tag)![1]!.startsWith(html([`${who.name}.`, stop.says === "" ? "" : `${stop.says[0]!.toUpperCase()}${stop.says.slice(1)}`].join(" ").trim())), stop.id).toBe(true);
      }
    }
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

  // Regression (A1 r2 verifier finding 6, G08): the map's mark of where the player stands names the game's hero. The
  // picture has her there (skin/hillmap.ts), and her name is the tooltip of whoever points at her.
  it("stands Wren in the last room she dug, her name its tooltip, and no word", () => {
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
    const { map } = o.inner.run, hill = pictured(harderBehind);
    expect(hill.at).toBe(map!.stops.findIndex((x) => x.id === map!.at));
    expect(hill.rooms[hill.at!]!.state).toBe("dug");
    expect(page).not.toContain(`>${hero}</span>`);
  });

  // The rooms' own boxes are in cells from the picture's foot, so a room's floor is its box's lower edge.
  it("walks her from where she stands to the edge of the room chosen, over no other room", () => {
    for (const s of [board, ...boards, harderBehind]) {
      const hill = pictured(s), seats = hill.rooms.map(roomSeat), next = hill.rooms.flatMap((r, i) => (r.state === "next" ? [i] : []));
      expect(next.length).toBeGreaterThan(0);
      for (const to of next) {
        const way = wayInto(hill, to), end = way.at(-1)!, room = seats[to]!;
        if (hill.at !== null) {
          const she = wrenIn(hill.rooms[hill.at]!);
          expect(way[0]).toEqual({ x: she.x + she.pic.w / 2, y: she.y });
        }
        expect(Math.max(room.x - end.x, end.x - room.x - room.w, room.y - 6 - end.y, end.y - room.y - room.h)).toBeLessThanOrEqual(1);
        way.slice(1).forEach((p, i) => {
          for (let t = 0; t <= 1; t += 0.05) {
            const x = way[i]!.x + (p.x - way[i]!.x) * t, y = way[i]!.y + (p.y - way[i]!.y) * t;
            const over = seats.findIndex((r, k) => k !== to && k !== hill.at && x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
            expect(over).toBe(-1);
          }
        });
      }
    }
  });

  it("names no place or foe of the old story", () => {
    for (const s of boards) expect(render(s)).not.toMatch(/\b(Fell|Salt|Noon|Stowe|Household|Noonm[ae]n|Maren|Hungry|splinter)\b|the sun\b/);
  });
});

describe("the run page as the place it is", () => {
  // Regression (G2 r1 p1, looker-rules 4; B5.27-run-page): below the meadow a flat band of the act's rock covered the
  // section's sky and house, over Act 1's own stair, windows and blocks, so Acts 2 and 3 read as Act 1 painted over.
  it("draws each act in its own rock, under the grass in Act 1 and under the act before in the others", () => {
    const grounds = [1, 2, 3].map((act) => /data-section="([^"]+)"/.exec(render(boards[act - 1]!))?.[1]);
    expect(grounds).toEqual([...PLACE]);
    for (const act of [1, 2, 3]) {
      const r = whole(hillMap(pictured(boards[act - 1]!))), sky = r.pixels.slice(0, r.w).filter((x) => x === GROUND.fell.sky).length;
      expect(sky > r.w / 2, `act ${act}`).toBe(act === 1);
    }
  });

  // The rock covers the page under the bar, and every room stands inside the page, clear of each other and of the forge at
  // its right, at every size of the grid (screen.clipping).
  it("covers the page with the rock, and keeps every room inside it, clear of the others and of the forge, at every size of the grid", () => {
    for (const s of boards) {
      const map = obsOf(s).inner.run.map!;
      for (const [w, h] of SIZE_GRID) {
        const b = boxFor({ w, h });
        if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
        const room = { w: b.box.size.w, h: b.box.size.h - BAR }, box = mapBox(room), at = `${w}x${h}`;
        const right = room.w - runForge(room).clear, rooms = [...deskPlaces(map, box).rooms];
        const section = tagsWithAttr(render(s, w, h), "data-section")[0]!;
        expect([px(section, "left"), px(section, "top"), px(section, "width"), px(section, "height")], at).toEqual([0, 0, room.w, room.h]);
        expect(box.w, at).toBeGreaterThanOrEqual(480);
        for (const [i, [id, r]] of rooms.entries()) {
          expect(r.x >= 0 && r.y >= box.y && r.x + r.w <= right && r.y + r.h <= room.h, `${at} ${id}`).toBe(true);
          for (const [other, q] of rooms.slice(i + 1)) expect(r.x + r.w <= q.x || q.x + q.w <= r.x || r.y + r.h <= q.y || q.y + q.h <= r.y, `${at} ${id} and ${other}`).toBe(true);
        }
      }
    }
  });

  // The picture is on a public page: it may show of a room ahead what the map says of it, and no more.
  it("shows of a room ahead its kind and who the map says waits there, and what lies in a room only once she has dug it", () => {
    for (const s of [...boards, harderBehind]) {
      const o = obsOf(s), map = o.inner.run.map!, hill = pictured(s), told = engine.observe({ inner: s, row: [] } satisfies DelveState).heads ?? {};
      for (const [i, stop] of map.stops.entries()) {
        const r = hill.rooms[i]!;
        expect(r.state === "dug", stop.id).toBe(stop.been === "taken");
        if (r.state === "dug") continue;
        expect([r.felled, r.event], stop.id).toEqual([[], undefined]);
        expect(r.waits === undefined, stop.id).toBe(told[stop.id] === undefined);
      }
    }
  });

  it("opens the rooms a step away, keeps those a way still leads to, and shuts the rest", () => {
    const stop = (id: string, row: number, been?: "taken") => ({ id, kind: "hollow", row, col: 0, says: "", ...(been === undefined ? {} : { been }) }) as never;
    const map = { stops: [stop("a", 0, "taken"), stop("b", 1), stop("c", 1), stop("d", 2), stop("e", 2), stop("f", 3)], paths: [["a", "b"], ["b", "d"], ["c", "e"], ["d", "f"], ["e", "f"]], at: "a", kinds: {} } as never;
    expect(Object.fromEntries(roomStates(map, { b: "travel:b" as ActionKey }))).toEqual({ a: "dug", b: "next", c: "passed", d: "ahead", e: "passed", f: "ahead" });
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
      { relic: "delve_relic_b" as RelicId, name: "A Keystone", text: "Your walls start healed." },
    ];
    const legal: Legal<Shape>[] = options.map((r) => ({ key: `takeRelic:${r.relic}` as ActionKey, action: { t: "inner", action: { t: "takeRelic", relic: r.relic } } }));
    const o: DelveObs = { ...reward, inner: { ...reward.inner, screen: { ...s, hub: [], choice: { choice: "bossRelic", options } } }, legal };
    const { cards, relics, skip, rest } = rewardParts(modelOf(o));
    expect(cards).toEqual([]);
    expect(skip).toBeNull();
    expect(rest).toEqual([]);
    expect(relics.map((r) => [r.relic, r.key])).toEqual(options.map((r) => [r.relic, `takeRelic:${r.relic}`]));
  });

  // Regression (2026-12-23): a tile's look named its ground as nothing, which took the button's own away, and each stood on the map as a yellow block with its name on it in pale ink.
  it("draws every forge offer on a ground its name is read on, on the map and in the won fight's room", () => {
    for (const s of [board, won])
      for (const [w, h] of [[1728, 934], [844, 390]] as const) {
        const tiles = [...render(s, w, h).matchAll(/<button[^>]*data-action-key="mech:course:raise:\d+"[^>]*>/g)].map((t) => t[0]);
        expect(tiles.length, `${w} by ${h}`).toBeGreaterThan(0);
        for (const t of tiles) expect(/style="([^"]*)"/.exec(t)?.[1], `${w} by ${h}`).toMatch(/background:(transparent|var\(--plate\))/);
      }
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
