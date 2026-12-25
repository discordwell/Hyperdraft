// Beast's pages between fights (grid.tsx, behind.ts, views.tsx), on the cage: the run on the Site's plan has a stop for
// each way on and draws every kind by a glyph of the client's own; a Hard room walked past is marked and counted; each
// stop's words are the game's (prize money, a trophy) and true to the core's numbers; a Rest room is one thing or the
// other, chosen on the run page; his block between fights is the bar's count, whose words list each cell and its days; and every legal
// action of the reward (a trophy's too, and the opening's three things), the shop and Ruth's page has a control. Each page's
// model is built from the pack's own run, played by the quick player (walker.ts), as the contract types it (shape.tsx `BeastObs`).
// Ported from round 1's (beast-v0.5, d6710594b) less the pen (T7 round 10, the pages unit, 2026-12-15).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Game, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { ASLEEP_SAYS } from "../../mechanics/cage/hard-rooms.ts";
import { LAST_STOP, NEW_PROFILE, UNKNOWN_STOP, gameForRun, goldBounds, legalAction, newRun, observe, rewardCards, seed, step } from "../../../../packages/core/src/index.ts";
import type { Rect, ActionKey, DesignBox, GameShape, Input, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { publicModel } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { CAGE } from "../../mechanics/types.ts";
import { CLIMBS, behindOf, behindTip, leavingKinds, walksPast, walksPastLine } from "../behind.ts";
import { RUTH_HELD, atAct, packRun, gameOf } from "../acts.ts";
import { firstLike, gestures } from "../gestures.tsx";
import {
  SitePlan, courseNow, eitherSays, layerOf, mapGlyphs, planKey, planOf, plotCourse, stopSays, unknownSays,
} from "../grid.tsx";
import { bossPageOf, deskPlanGeometry, sheetOf, stripPlanGeometry } from "../plan-lies.ts";
import { phonePlanGeometry, phonePlanOver } from "../phone/pages.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, BlockCell, Model, Msg, Shape } from "../shape.tsx";
import { GLYPHS } from "../shape.tsx";
import { TROPHY_SLOT, trophiesShown } from "../fight.tsx";
import { faceOf } from "../table.tsx";
import { nowOf } from "../study.tsx";
import { thingName, trayName } from "../trays.tsx";
import {
  OPEN_TAKE_OUT, OWN_SHELF, RESTED_WORDS, SHOP_HEADING, SHUT_TAKE_OUT, TAKE_OUT_WORDS, deckGroups, endingLines, endingPagesOf, keptWhy, offerWords, overOf, lockerSign, rewardHeading, rewardParts, route, shopParts, cardsWord, finishWords, studyHeading, studyLabel, studyParts, studyTip, studyPlaces, takeOutOfferTip, takenOutWords, viewsOf,
} from "../views.tsx";
import { walker } from "./walker.ts";

const html2text = (x: string): string => x.replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const html = (x: string): string => x.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

/** The pack's observation as the client's contract types it, off a fight: no turn, nobody fallen, `block` as given. */
const obsOf = (s: GameState, block: readonly BlockCell[] = []): BeastObs => ({ ...observe(gameForRun(game, s.run), s), turn: null, block, inCells: block.reduce((a, c) => a + c.heads, 0), bosses: [], wonLast: null, owed: [], fallen: [] });
const legalOf = (o: Observation): Legal<Shape>[] => o.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: l.action }));
const modelOf = (o: BeastObs): Model => ({ obs: o, shown: o, view: null, legal: legalOf(o), aim: null, rest: null, scene: 0, shell: {} as ShellState });
const keysOf = (xs: readonly (ActionKey | null)[]): string[] => xs.map((k) => k as string).sort();

/** A store holding a run's state, as the shell's. */
function storeOf(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  return store;
}

function boxAt(w: number, h: number): DesignBox {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box as DesignBox;
}

/** A run's state drawn as the shell draws it, at a size of the grid, once the player's own inputs `sent` are made. */
function renderPage(state: GameState, w = 1440, h = 900, sent: readonly Input<Msg>[] = []): string {
  const store = storeOf(state);
  for (const i of sent) store.send(i);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(w, h) })));
}

/** A run's state with prize money to spare. */
const richOf = (x: GameState): GameState => ({ ...x, run: { ...x.run, gold: 999 } });

/** His deck opened over the Shop, as a press on its take-out offer opens it (LN539). */
const OPENED: readonly Input<Msg>[] = [{ kind: "local", msg: OPEN_TAKE_OUT }];

/** The uids of the cards a page's opened take-out lets him pick, and of those that can go, in order. */
const picks = (markup: string): readonly number[] => [...markup.matchAll(/data-control="pick-out:(\d+)"/g)].map((x) => Number(x[1])).sort((a, b) => a - b);
const taken = (parts: ReturnType<typeof shopParts>): readonly number[] => parts.remove.flatMap((r) => (r.k === null ? [] : [r.uid as number])).sort((a, b) => a - b);

/** A view of the client's drawn alone with a model of its own, in the store of `state`. */
function renderView(state: GameState, View: (p: never) => unknown, m: Model, w = 1440, h = 900): string {
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(state) as unknown as Store<GameShape> }, createElement(View as never, { model: m, send: () => {}, box: boxAt(w, h) } as never)));
}

/** The plan's place on the run's page. */
const PAGE_PLAN = deskPlanGeometry(12, { w: 1645, h: 824 }, { side: 56 });
/** Drops the scenes the run plays now. */
const bare = (x: GameState): GameState => {
  const c = JSON.parse(JSON.stringify(x)) as GameState;
  if (c.run.map !== undefined) delete (c.run.map as { scenes?: unknown }).scenes;
  return c;
};

/** A page the run came to, by what it is. */
type Seen = "board" | "card" | "opening" | "eliteRelic" | "prizeRelic" | "fence" | "choice" | "study" | "walkedHard" | "boss" | "cells";

/**
 * Seeds' runs played by the quick player on Regular (walker.ts: only the pages are read, not how well he plays), taking each kind of stop it has not taken yet where the plan
 * offers one, and Ruth's page at the first Rest room, until every page of `want` has been met: the first state of each. A
 * page a one-hand room paid is not hers: it makes one card better and has no way back. A Rest room's two are of a run
 * without Reading Glasses, which make one card more better there.
 */
function pagesOf(want: readonly Seen[]): ReadonlyMap<Seen, GameState> {
  const found = new Map<Seen, GameState>();
  for (let n = 1; n <= 16 && want.some((w) => !found.has(w)); n++) {
    const bot = walker();
    let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    const taken = new Set<string>();
    for (let i = 0; i < 800 && s.screen.screen !== "over" && want.some((w) => !found.has(w)); i++) {
      const g = gameForRun(game, s.run);
      const o = observe(g, s);
      const v = o.screen.view;
      const choosing = v === "board" && o.legal.some((l) => l.action.t === "offDuty");
      // Ruth's page goes back to the Rest room's choice; a "?" room's prize opens a page of the same view that does not.
      const ruths = o.screen.view === "study" && o.screen.back === true;
      const seen: Seen | null =
        v === "reward" ? (o.screen.opening === true ? "opening" : o.screen.choice.choice === "card" ? "card" : o.screen.choice.choice === "prizeRelic" ? "prizeRelic" : "eliteRelic") : choosing ? "choice" : v === "board" || v === "fence" ? v : ruths ? "study" : null;
      const glasses = (seen === "choice" || seen === "study") && s.run.relics.includes(trophyId("reading_glasses"));
      if (seen !== null && !glasses && !found.has(seen)) found.set(seen, s);
      // Not the Rest room's choice: it is a page of its own, which draws no plan (2026-12-23).
      if (v === "board" && !choosing && !found.has("walkedHard") && o.run.map?.stops.some((x) => x.kind === "hard" && x.been === "passed")) found.set("walkedHard", s);
      if (v === "board" && !found.has("cells") && !choosing && ((s.run.mech?.[CAGE] as { cells?: unknown[] } | undefined)?.cells?.length ?? 0) >= 3) found.set("cells", s);
      if (v === "encounter" && !found.has("boss") && o.run.map?.stops.some((x) => x.kind === LAST_STOP && x.been === "taken")) found.set("boss", s);
      const travel = o.legal.flatMap((l) => (l.action.t === "travel" ? [{ l, kind: o.run.map?.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind ?? "" }] : []));
      const fresh = travel.find((t) => ["stores", "shop", "rest", "hard"].includes(t.kind) && !taken.has(t.kind));
      const study = o.legal.find((l) => l.action.t === "offDuty" && l.action.what === "study" && !taken.has("study"));
      const key = fresh !== undefined ? fresh.l.key : study !== undefined ? study.key : bot.decide(o, publicModel(g, s)).key;
      if (fresh !== undefined) taken.add(fresh.kind);
      if (fresh === undefined && study !== undefined) taken.add("study");
      const a = legalAction(g, s, key);
      if (a === null) throw new Error(`seed ${n}: ${key} is not legal`);
      const r = step(g, s, a.action);
      if (!r.ok) throw new Error(`seed ${n}: ${key} was refused`);
      s = r.state;
    }
  }
  const missing = want.filter((w) => !found.has(w));
  if (missing.length > 0) throw new Error(`no run of seeds 1 to 16 came to ${missing.join(", ")}`);
  return found;
}

const PAGES = pagesOf(["board", "card", "opening", "eliteRelic", "prizeRelic", "fence", "choice", "study", "walkedHard", "boss", "cells"]);
const page = (p: Seen): BeastObs => obsOf(PAGES.get(p)!);

/** A block of cells as the engine reads it from the cage's run state (engine.tsx `blockOf`), for a page drawn alone. */
const BLOCK: readonly BlockCell[] = [
  { heads: 2, kinds: ["beast_moth", "beast_chair"], classes: ["safe", "safe"], days: 4, hundred: false },
  { heads: 1, kinds: ["beast_guard"], classes: ["euclid"], days: 103, hundred: true },
  { heads: 3, kinds: ["beast_rats", "beast_rats", "beast_moth"], classes: ["euclid", "euclid", "safe"], days: 0, hundred: false },
];

describe("the hard rooms walked past, in the bar", () => {
  // Regression (the looker-screen, T7 r4, 2026-12-12): after the run was won, the tip said what got out "is waiting further on".
  // Regression (the looker-rules, T7 r5, 2026-12-12): on the run's last fight, the Counting Man's, it still said so.
  // Regression (G2 r2 p0, the first-timer 4, 2026-12-17): the bar, an open room's hover and a room walked past said what
  // got out "waits further on", where the game's own flag says where: the front gate.
  it("says where what got out of a Hard room walked past goes, as the game's flag for it says", () => {
    const hard = Object.values(game.content.map?.passed ?? {});
    expect(hard.length).toBeGreaterThan(0);
    // A4 (2026-12-19): every act's flag says it in one phrase, the Yard having no stairs.
    expect(CLIMBS).toBe("waits for you with the Doorman");
    for (const f of hard) expect(game.content.flags[f]?.meaning, f).toContain(`, and it ${CLIMBS}, if he comes with everything you walked past.`);
    expect(walksPastLine(2, "Hard fight")).toContain(`what is in them ${CLIMBS}.`);
    expect(behindTip(1, true).line).toContain(CLIMBS);
  });
});

describe("a course plotted on the plan (LN22, LN23)", () => {
  // A plan of two ways: 1a to 2a or 2b; 2a to 3a; 2b to 3b; 3a and 3b to 4a.
  const stops = ["1a", "2a", "2b", "3a", "3b", "4a"].map((id) => ({ id, kind: id === "3b" ? "unknown" : "fight", row: Number(id[0]) - 1 }));
  const paths: [string, string][] = [["1a", "2a"], ["1a", "2b"], ["2a", "3a"], ["2b", "3b"], ["3a", "4a"], ["3b", "4a"]];
  const map = { stops, paths, kinds: { fight: "Fight", unknown: "Unknown" }, at: "1a" };

  it("is kept by the plan's rooms and corridors, not their kinds, so it lasts through an Unknown dealt and a fight won", () => {
    // Regression (the lookers, T7 r4, 2026-12-12): the course was keyed by each room's kind too, and was lost when the
    // Unknown he entered was dealt, and after every fight.
    const dealt = { ...map, stops: stops.map((x) => (x.id === "3b" ? { ...x, kind: "odd" } : x)), at: "2b" };
    expect(planKey(dealt)).toBe(planKey(map));
    expect(courseNow(dealt, ["2b", "3b", "4a"])).toEqual(["3b", "4a"]);
  });

  it("is a walkable chain: a room off it is reached by the corridors from the furthest room that reaches it, and a room on it cuts it there", () => {
    // Regression (the first-timer, T7 r4, 2026-12-12): 3C, then 4A, then 5A were taken with no corridor from 3C to 4A.
    expect(plotCourse(map, [], "3a")).toEqual(["2a", "3a"]);
    expect(plotCourse(map, ["2a", "3a"], "4a")).toEqual(["2a", "3a", "4a"]);
    // 3b is not reached from 2a or 3a: the course starts again from where he stands.
    expect(plotCourse(map, ["2a", "3a"], "3b")).toEqual(["2b", "3b"]);
    expect(plotCourse(map, ["2a", "3a", "4a"], "3a")).toEqual(["2a"]);
    // A course that no longer follows from where he stands is drawn only as far as it does.
    expect(courseNow({ ...map, at: "2b" }, ["2a", "3a"])).toEqual([]);
    // Regression (the looker-screen, T7 r6, 2026-12-12): a room plotted in the row of one on the course, joined to the
    // rooms before and after it, dropped the rooms after it; it takes that room's place and keeps them.
    const wide = { ...map, paths: [...paths, ["2a", "3b"]] as [string, string][] };
    expect(plotCourse(wide, ["2a", "3a", "4a"], "3b")).toEqual(["2a", "3b", "4a"]);
    expect(plotCourse(wide, ["2a", "3a", "4a"], "2b")).toEqual(["2b"]);
  });
});

describe("the run on the Site's plan", () => {
  it("draws every kind of stop by a glyph of the client's own", () => {
    const glyphs = mapGlyphs();
    const kinds = [...Object.keys(game.content.map!.kinds), LAST_STOP, UNKNOWN_STOP];
    for (const k of kinds) expect(GLYPHS, k).toContain(glyphs[k]);
    for (const s of page("board").run.map!.stops) expect(GLYPHS, s.kind).toContain(glyphs[s.kind]);
    // The guards' marks by what a room does (packet section 4): the spine's rooms are fights, the Unknown a question
    // mark, the Rest room (one thing or the other, LN125) two bunks.
    expect([glyphs["fight"], glyphs["hard"], glyphs["odd"], glyphs["open"], glyphs["post"], glyphs["rest"], glyphs["shop"], glyphs["stores"], glyphs[LAST_STOP], glyphs[UNKNOWN_STOP]]).toEqual(["fight", "hard", "unknown", "fight", "fight", "rest", "shop", "stores", "boss", "unknown"]);
  });

  // Regression (the G2 verifier's break behind-any-act, 2026-12-17): a stop walked past is matched to its case by name,
  // and the acts may share a name; matched in any act, a flag Act 1 left marked Act 2's room of that name, with every
  // test and check passing.
  it("matches a stop walked past to a case of its own act alone, where another act has a case of the same name", () => {
    const s2 = atAct(packRun({ seed: 7, difficulty: "regular", variant: null }), 2);
    const fx = gameOf(s2);
    const o = observe(fx, s2);
    const passed = fx.content.map!.passed!;
    const own = Object.keys(passed).map((id) => fx.content.cases[id as keyof typeof fx.content.cases]!).find((c) => c.act === 2)!;
    const other = Object.keys(passed).map((id) => fx.content.cases[id as keyof typeof fx.content.cases]!).find((c) => c.act === 1)!;
    const stop = o.run.map!.stops.find((x) => x.kind === "hard")!;
    // Act 1's hard room renamed as Act 2's, its flag held, Act 2's not; Act 2's room of that name walked past.
    const g = { ...fx, content: { ...fx.content, cases: { ...fx.content.cases, [other.id]: { ...other, name: own.name } } } } as Game;
    const walked = (flags: readonly string[]): Observation => ({ ...o, run: { ...o.run, flags: [...o.run.flags, ...flags] as never, map: { ...o.run.map!, stops: o.run.map!.stops.map((x) => (x.id === stop.id ? { ...x, been: "passed" as const, name: own.name } : x)) } } });
    expect(behindOf(g, walked([passed[other.id]!])).left).not.toContain(stop.id);
    expect(behindOf(g, walked([passed[own.id]!])).left).toContain(stop.id);
  });

  it("says what each stop ahead holds and pays in the game's words, with the core's numbers", () => {
    const o = page("board");
    const plan = planOf(o)!;
    for (const s of plan.stops) {
      expect(s.says ?? "", s.id).not.toMatch(/\bgold\b|\brelic\b|\b0 /);
      if (s.been !== undefined) expect(s.says, s.id).toBe("");
    }
    const ahead = (kind: string) => plan.stops.filter((s) => s.kind === kind && s.been === undefined);
    // A Hard fight pays its tier's prize money on top of its cells (LN540; test/tier-pay.test.ts), said before the fight
    // as the range it is drawn from. Regression (A5): the plan said the range's middle as if it were the pay.
    const { min, max } = goldBounds(game.content.economy.gold.elite);
    expect(min).toBeLessThan(max);
    for (const s of ahead("hard")) expect(s.says).toBe(`win a trophy, a card and ${min} to ${max} prize money on top of what your cage pays`);
    // Regression (a fresh player on Hard, 2026-12-22, shots 0120 and 0137): a plain fight said "a card" alone, and its cells pay too.
    for (const s of ahead("fight")) expect(s.says).toBe("win a card on top of what your cage pays");
    for (const s of ahead(UNKNOWN_STOP)) expect(s.says).toBe(unknownSays());
    for (const s of ahead("odd-fight")) expect(s.says).toBe("win a card on top of what your cage pays");
    for (const s of ahead("odd-asleep")) expect(s.says).toBe(ASLEEP_SAYS);
    // A Rest room's heal and Ruth's cards are the core's own numbers (its words: "heal 21 at most, or make 1 card
    // better"), each said once, with "or" between.
    const core = new Map(o.run.map!.stops.map((s) => [s.id, s.says] as const));
    expect(ahead("rest").length).toBeGreaterThan(0);
    for (const s of ahead("rest")) {
      const [heal, cards] = [...core.get(s.id)!.matchAll(/\d+/g)].map((x) => Number(x[0]));
      expect(s.says).toBe(`sleep, and heal up to ${heal}, or make ${["no", "one", "two", "three"][cards!]} of your cards better`);
    }
    // Act 1's boss ends the act; the last act's, the run (A4: three acts in the pack).
    expect(stopSays(o, { id: "x", kind: LAST_STOP })).toBe("the last fight of the act");
    expect(plan.stops.find((s) => s.kind === LAST_STOP)!.says).toMatch(/^the last fight of the act; win .* prize money on top of what your cage pays$/);
    expect(stopSays({ ...o, run: { ...o.run, act: 3 } } as typeof o, { id: "x", kind: LAST_STOP })).toBe("the last fight; win it and the run is won");
  });

  // The run's page on a wide desk and a narrow one, a past video's, the map opened over a page of each, and a phone's page and its drawer.
  const PLANS = { page: PAGE_PLAN, narrow: deskPlanGeometry(12, { w: 1180, h: 824 }, { side: 56 }), video: deskPlanGeometry(12, { w: 1370, h: 700 }, { side: 4, top: 48 }), drawer: stripPlanGeometry(12, { w: 356, h: 764 }), strip: stripPlanGeometry(12, { w: 320, h: 632 }), phone: phonePlanGeometry(12, { x: 12, y: 54, w: 820, h: 324 }), least: phonePlanGeometry(12, { x: 12, y: 54, w: 616, h: 254 }), over: phonePlanOver(12, { w: 844, h: 390 }), small: phonePlanOver(12, { w: 712, h: 353 }) };

  it("lays every room on the sheet from left to right, or from the foot up where it stands, clear of every other and of the boss's page, on every page that has the plan", () => {
    for (let n = 1; n <= 12; n++) {
      const map = planOf(obsOf(newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE })))!;
      for (const [on, geometry] of Object.entries(PLANS)) {
        const sheet = sheetOf(map, geometry), rooms = [...sheet.rooms.values()];
        expect(rooms.map((r) => r.id).sort()).toEqual(map.stops.map((s) => s.id).sort());
        for (const r of rooms) expect(r.box.x >= 0 && r.box.y >= 0 && r.box.x + r.box.w <= sheet.paper.w && r.box.y + r.box.h <= sheet.paper.h, `${on}, seed ${n}: ${r.id} on the sheet`).toBe(true);
        const apart = (a: Rect, b: Rect): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
        for (const a of rooms) for (const b of rooms) if (a.id < b.id) expect(apart(a.box, b.box), `${on}, seed ${n}: ${a.id} and ${b.id}`).toBe(true);
        const byRow = new Map(map.stops.map((s) => [s.id, s.row ?? 0] as const));
        for (const a of rooms) for (const b of rooms) if (byRow.get(a.id)! < byRow.get(b.id)!) expect(sheet.stands ? b.cy < a.cy : a.cx < b.cx, `${on}: ${a.id} before ${b.id}`).toBe(true);
        const last = sheet.rooms.get(map.stops.find((s) => s.kind === LAST_STOP)!.id)!;
        for (const name of ["The Grey Man", "The Counting Man", "SCP-3125"]) {
          const page = bossPageOf(sheet, last, name, !["page", "narrow", "video", "drawer", "strip"].includes(on));
          expect(page.picture, `${on}: ${name}'s picture`).toBeGreaterThanOrEqual(on === "small" ? 32 : 40);
          expect(page.x + page.w).toBeLessThanOrEqual(sheet.paper.w);
          for (const r of rooms) expect(apart(page, r.box), `${on}, seed ${n}: ${name}'s page and ${r.id}`).toBe(true);
        }
      }
    }
  });

  // What a room pays is in its words and on no corner of it: a Hard room's is its title's.
  it("says a trophy in the words of every room ahead that pays one, and chalks every room he has been by", () => {
    const board = PAGES.get("board")!;
    const paying = planOf(obsOf(board))!.stops.filter((s) => s.been === undefined && s.kind === "hard");
    expect(paying.length).toBeGreaterThan(0);
    expect(paying.every((s) => s.pays?.relic === true)).toBe(true);
    const markup = renderPage(bare(board));
    for (const s of paying) expect(markup).toMatch(new RegExp(`<[^>]*(data-stop="${s.id}"[^>]*data-tip="[^"]*pays a trophy|data-tip="[^"]*pays a trophy[^>]*data-stop="${s.id}")`));
    const walked = planOf(obsOf(PAGES.get("walkedHard")!))!;
    const drawn = renderPage(bare(PAGES.get("walkedHard")!));
    // Regression (the verifier, T7 r10, 2026-12-15): with no bar under a room walked past every test passed. His bar under every room walked past, his tally on every room cleared (here between
    // fights, the room he stands in too).
    for (const s of walked.stops) {
      const mark = drawn.match(new RegExp(`data-chalk="(\\w+)" data-chalk-of="${s.id}"`))?.[1] ?? null;
      expect(mark, s.id).toBe(s.been === "passed" ? "passed" : s.been === "taken" ? "cleared" : null);
    }
    expect(walked.stops.some((s) => s.been === "passed")).toBe(true);
  });
});

describe("a Rest room, one thing or the other (LN125, LN126)", () => {
  // Regression (G2 r1 integrator, 2026-12-17): while Ruth is held in Act 2 (story 6.4) the plan's tooltip still said she
  // made the card better.
  it("never says Ruth does it, while she is held or before", () => {
    const o = page("board");
    const held = { ...o, run: { ...o.run, act: 2, flags: [...o.run.flags, RUTH_HELD] } } as BeastObs;
    const said = eitherSays(held, ["rest", "study"]);
    expect(said).toBe(eitherSays(o, ["rest", "study"]));
    expect(said).not.toMatch(/Ruth/);
  });
});

describe("a way on that walks past a Hard room", () => {
  // Regression (G2 r1 p1, the first-timer, 2026-12-17): choosing the shop at row 7 walked past two Hard rooms, whose
  // doors that choice shut, and only the bar said so, after it was made.
  it("says on the room it opens, before it is taken, how many Hard rooms it walks past and what that costs", () => {
    expect([...leavingKinds(game, { ...obsOf(PAGES.get("board")!).run.map! } as MapFacts)]).toEqual(["hard"]);
    const o = page("board");
    const real = o.run.map!;
    const stop = (id: string, kind: string, row: number, col: number) => ({ id, kind, row, col });
    const map = { ...real, at: "a", stops: [stop("a", "fight", 0, 1), stop("b", "fight", 1, 0), stop("c", "shop", 1, 2), stop("h", "hard", 2, 0), stop("d", "fight", 2, 2), stop("e", "fight", 3, 1)], paths: [["a", "b"], ["a", "c"], ["b", "h"], ["c", "d"], ["h", "e"], ["d", "e"]], scenes: [] } as unknown as typeof real;
    expect(walksPast(game, map, "c")).toEqual(["h"]);
    expect(walksPast(game, map, "b")).toEqual([]);
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(PAGES.get("board")!) as unknown as Store<GameShape> }, createElement(SitePlan, { map, open: { b: "travel:b" as ActionKey, c: "travel:c" as ActionKey }, geometry: PAGE_PLAN, act: 1, game })));
    const tipOf = (id: string): string => html2text(/data-tip-line="([^"]*)"/.exec(new RegExp(`<button[^>]*data-stop="${id}"[^>]*>`).exec(markup)?.[0] ?? "")?.[1] ?? "");
    expect(tipOf("c")).toContain(walksPastLine(1, "Hard fight"));
    expect(tipOf("b")).not.toContain("walks past");
  });
});

// LN125, LN126: the run's own first choice, after the first fight's rewards. BRIEF 5.108 (2026-12-23): it lies in three
// open lockers of a storeroom nobody guards, and the Shop is a machine nobody stands at; neither page says a line.
describe("the storeroom and the machine", () => {
  const taps = (markup: string): readonly string[] => [...markup.matchAll(/<button[^>]*data-control="take-([^"]+)"/g)].map((m) => m[1]!);

  it("says nothing over the three things: what the page is named to a reader of it is on no line of it", () => {
    const o = page("opening");
    const words = "Low security storeroom: take one";
    expect(rewardHeading(o)).toEqual({ glyph: "trophy", words });
    const markup = renderPage(PAGES.get("opening")!);
    expect(markup).toContain(`aria-label="${words}"`);
    expect(markup).not.toContain(`>${words}<`);
    expect(markup).not.toContain("data-story-line");
    expect(rewardHeading(page("prizeRelic"))?.words).toMatch(/^The Lockers/);
  });

  it("stands every trophy that is offered in lockers under the sign of their place: the Lockers', a Hard fight's", () => {
    for (const [p, sign] of [["opening", "LOW SECURITY"], ["prizeRelic", "THE LOCKERS"], ["eliteRelic", "HIGH SECURITY"]] as const) {
      const o = page(p);
      expect(lockerSign(o), p).toBe(sign);
      expect(renderPage(PAGES.get(p)!).split("data-locker=").length - 1, p).toBe(rewardParts(modelOf(o)).trophies.length);
    }
  });

  // Regression (a player on Hard, 2026-12-23): "Shop and rest: one press buys or improves at once. I thought I was only looking."
  it("stands every tray, every card on Ruth's page and the bunk in what a first press takes up (the shell's `useTaken`)", () => {
    for (const [page, acts] of [["fence", ["buyCard", "buyRelic"]], ["study", ["upgrade"]], ["choice", ["offDuty"]]] as const) {
      const markup = renderPage(PAGES.get(page)!), keys = obsOf(PAGES.get(page)!).legal.filter((l) => (acts as readonly string[]).includes(l.action.t) && !(l.action.t === "offDuty" && l.action.what !== "rest")).map((l) => l.key as string);
      const drawn = keys.filter((k) => markup.includes(`data-goods="${k}"`));
      expect(drawn.length, page).toBeGreaterThan(0);
      // No other control stands between the place and the button in it.
      for (const k of drawn) expect(markup.slice(0, markup.indexOf(`data-goods="${k}"`)).split("data-takes-up=").at(-1)!.split("<button").length - 1, `${page}: ${k}`).toBe(1);
      expect(markup, `${page}: nothing is taken up as it opens`).not.toContain("data-taken-up");
    }
  });
});

describe("the trophies in the bar", () => {
  // Regression (G2 r1 p1, the looker-screen, 2026-12-17): the bar's trophies were one row that never wrapped, so at 1024
  // by 768 a seventh pushed Settings off the window's edge, a tenth the map, and fifteen the deck and the cells.
  it("draws each where all fit, and folds the rest into one chip that takes a trophy's room", () => {
    const width = (n: number): number => n * TROPHY_SLOT - 4;
    expect(trophiesShown(6, width(6))).toBe(6);
    expect(trophiesShown(7, width(6))).toBe(5);
    expect(trophiesShown(15, 0)).toBe(0);
    for (const total of [1, 2, 7, 15, 30])
      for (const room of [0, 23, 24, 52, 168, 400, 1000]) {
        const n = trophiesShown(total, room);
        const drawn = n + (n < total ? 1 : 0);
        expect(n, `${total} in ${room}`).toBeLessThanOrEqual(total);
        if (room >= TROPHY_SLOT) expect(width(drawn), `${total} in ${room}`).toBeLessThanOrEqual(room);
        if (width(total) <= room) expect(n, `${total} in ${room}`).toBe(total);
      }
  });
});

describe("Ruth's page, which makes more than one card better", () => {
  // Regression (beast-wiki, 2026-12-20): with Reading Glasses held, Read makes one card more (the engine's
  // `economyValue`), and the Rest room's choice and the plan's tooltip still said the pack's three.
  it("counts Reading Glasses in how many she makes, on the choice and on the plan", () => {
    const choice = PAGES.get("choice")!;
    const glasses: GameState = { ...choice, run: { ...choice.run, relics: [...choice.run.relics, trophyId("reading_glasses")] } };
    const all = game.content.economy.studyUpgrades + 1;
    const b = /<button[^>]*data-control="choose-study"[^>]*>[\s\S]*?<\/button>/.exec(renderPage(glasses))?.[0] ?? "";
    expect(html2text(b)).toContain(`>${studyLabel(all)}<`);
    expect(eitherSays(obsOf(glasses), ["rest", "study"])).toContain(`make ${cardsWord(all).split(" ")[0]} of your cards better`);
  });

  // Regression (G2 r1 p1, the looker-rules and the first-timer, 2026-12-17): the plan said "Ruth makes three of your cards
  // better", and the Rest room's choice said "Pick one card of your deck", the page was headed "Make one card better" all
  // three times, and after one card SKIP still said "Leave without making a card better". A player who believed the page
  // pressed SKIP and gave up two.
  it("says how many she makes on the choice and the page, then how many are left, and that SKIP gives up the rest", () => {
    const all = game.content.economy.studyUpgrades;
    expect(all).toBeGreaterThan(1);
    const w = offerWords("study", 10);
    expect(w.label).toBe(studyLabel(all));
    expect(w.label).toContain(cardsWord(all));
    expect(w.tip.line).toContain(cardsWord(all));
    expect(w.tip.line).not.toMatch(/\bone card\b/);
    const choice = PAGES.get("choice")!;
    const b = /<button[^>]*data-control="choose-study"[^>]*>[\s\S]*?<\/button>/.exec(renderPage(choice))?.[0] ?? "";
    expect(html2text(b)).toContain(`>${studyLabel(all)}<`);
    // As asked, 2026-12-23: a mark and its number stand on the page, and the sentence is behind the pointer.
    expect(b).toContain(`data-betters="${all}"`);
    expect(b.replace(/<[^>]*>/g, " ")).not.toContain(w.tip.line);
    expect(b).toContain(w.tip.line);

    const state = PAGES.get("study")!;
    const first = renderPage(state);
    // As asked, 2026-12-23: what is picked, how far he is beside it as it goes, and the sentence behind the pointer.
    const head = (markup: string): string => html2text(/<h2[^>]*data-heading[\s\S]*?<\/h2>/.exec(markup)?.[0] ?? "");
    expect(head(first)).toContain(`>Make ${all} better<`);
    expect(head(first)).toContain(`data-tip-line="${studyTip(all).line}"`);
    expect(head(first)).not.toContain("data-gone");
    // One card made better: the page stays, and its finish says it gives up the rest.
    const parts = studyParts(modelOf(obsOf(state)));
    const up = parts.cards.find((c) => c.k !== null)!;
    const g = gameForRun(game, state.run);
    const r = step(g, state, legalAction(g, state, up.k! as never)!.action);
    expect(r.ok).toBe(true);
    const after = (r as { state: GameState }).state;
    const o = obsOf(after);
    expect(o.screen.view).toBe("study");
    const left = o.screen.view === "study" ? o.screen.left : -1;
    expect(left).toBe(all - 1);
    const markup = renderPage(after);
    expect(head(markup)).toContain(`>Make ${all} better<`);
    expect(head(markup)).toContain(`>1 of ${all}<`);
    const finish = finishWords(left, all)!;
    const fb = /<button[^>]*data-action-key="[^"]*finishStudy[^"]*"[^>]*>[\s\S]*?<\/button>/.exec(markup)?.[0] ?? "";
    expect(fb).toContain(`>${finish.label}<`);
    expect(html2text(fb)).toContain(`data-tip="${finish.tip.title}"`);
    // The visible tooltip is the client's; the engine's own name for the action (its aria-label) is the pack's words,
    // asked of gameplay (G2-finish-word).
    expect(html2text(/data-tip-line="([^"]*)"/.exec(fb)?.[1] ?? "")).toBe(finish.tip.line);
    expect(finishWords(all, all)).toBeNull();
  });
});

describe("the pages between fights", () => {
  /** Every legal action of the page has exactly one control: its own part, or a plain button. */
  const each = (drawn: readonly (ActionKey | null)[], plain: readonly Legal<Shape>[], m: Model) => {
    const keys = [...drawn.filter((k) => k !== null), ...plain.map((l) => l.key)];
    expect(keysOf(keys)).toEqual(keysOf(m.legal.map((l) => l.key)));
    expect(new Set(keys).size).toBe(keys.length);
  };

  // Ask beast T7-rest-seen (harness HX-c, the template's): a Rest the run went straight on from stands over the page it
  // came to, pressed to go on. Round 1 drew a chip on the reward and the shop; the over covers every page but the run's,
  // which draws its own heal over the plan.
  it("stands what a Rest healed over every page the run went straight on to, and draws it on the run page itself", () => {
    for (const p of ["prizeRelic", "fence", "card"] as const) expect(overOf({ ...modelOf(page(p)), rest: { heal: 21, by: "rest" as const } }), p).toBe("rested");
    expect(client.views.over({ ...modelOf(page("prizeRelic")), rest: { heal: 21, by: "rest" as const } })?.name).toBe("rested");
    // On the run page with no scene playing, nothing stands over it: the page draws the heal itself.
    expect(overOf({ ...modelOf(obsOf(bare(PAGES.get("board")!))), rest: { heal: 21, by: "rest" as const } })).toBeNull();
    expect(overOf(modelOf(page("fence")))).toBeNull();
    const m = { ...modelOf(page("board")), rest: { heal: 13, by: "rest" as const } };
    expect(route(m)).toEqual({ view: "run" });
    expect(layerOf(m).map).toBeDefined();
    const run = renderView(PAGES.get("board")!, viewsOf(null).run as never, m);
    expect(run).toContain('aria-label="Healed 13"');
    // Regression (the audit of the signs, 2026-12-23): the plan's chip had nothing behind it, on a desk or a phone.
    expect(run).toMatch(/data-tip-line="The Rest room healed 13\."[^>]*data-rested="13"/);
    const over = client.views.over({ ...modelOf(page("fence")), rest: { heal: 21, by: "rest" as const } })!;
    const drawn = renderView(PAGES.get("fence")!, over.view as never, { ...modelOf(page("fence")), rest: { heal: 21, by: "rest" as const } });
    expect(drawn).toContain(`aria-label="${RESTED_WORDS.label(21)}"`);
    expect(drawn).toContain("+21<");
    // Regression (T7 r10 p1, looker-first-timer 15, 2026-12-15): the way on is drawn as a control, not left unseen.
    expect(drawn).toMatch(new RegExp(`data-go-on=""[^>]*>${RESTED_WORDS.go}<`));
    // Regression (G2 r1 p1, the looker-rules, 2026-12-17): the panel covered the bar and drew no health.
    const fo = page("fence");
    expect(drawn).toMatch(new RegExp(`data-rested-health=""[\\s\\S]*?>${fo.run.hp}/${fo.run.maxHp}<`));
  });

  // Regression (the first-timer, T7 r1 p1, 2026-12-11): a card he could not afford looked like one he could, and a click
  // on it did nothing and said nothing.
  it("fades a tray he cannot afford, with why behind its hover, and leaves one he can as it is", () => {
    const broke = JSON.parse(JSON.stringify(PAGES.get("fence")!)) as GameState & { run: { gold: number } };
    broke.run.gold = 0;
    const markup = renderPage(broke);
    const parts = shopParts(modelOf(obsOf(broke)));
    const n = parts.trays.filter((t) => !t.sold).length;
    expect(n).toBeGreaterThan(0);
    // And her take-out offer, out of reach (LN539).
    expect(markup).toContain('data-take-out="short"');
    expect([...markup.matchAll(/data-not-now=""/g)].length).toBe(1);
    const drawn = markup.split(" data-tray=").slice(1);
    expect(drawn.filter((x) => x.slice(0, x.indexOf("<button")).includes('data-short=""')).length).toBe(n);
    for (const x of drawn.slice(0, n)) expect(x.slice(0, x.indexOf("</button>"))).toMatch(/filter:grayscale/);
    // Regression (the looker-rules and the first-timer, T7 r6, 2026-12-12): what a thing does is said on one he cannot pay
    // for too; why he cannot is its tag's to say.
    for (const t of parts.trays) expect(markup, trayName(t)).toContain(`data-tip="${t.price} short" data-tip-line="${html(`It costs ${t.price} prize money, and you have 0.`)}"`);
    const rich = JSON.parse(JSON.stringify(PAGES.get("fence")!)) as GameState & { run: { gold: number } };
    rich.run.gold = 999;
    expect(renderPage(rich)).not.toContain('data-not-now=""');
    expect(renderPage(rich)).not.toMatch(/data-tray="[^"]*"[^>]*data-short/);
  });

  it("gives every legal action of the shop a control: its trays, each card she would take out, and leaving", () => {
    const m = modelOf(page("fence"));
    const parts = shopParts(m);
    expect(parts.trays.length).toBe(5);
    each([...parts.trays.map((t) => t.k), ...parts.remove.map((r) => r.k)], parts.plain, m);
    expect(parts.plain.map((l) => l.action.t)).toEqual(["leaveFence"]);
    if (parts.removal !== null) expect(parts.remove.length).toBe(m.obs!.run.deck.length);
  });

  // The Shop's trays (BRIEF 5.103, 2026-12-22): two things on each, bought whole by one control, one tag a tray.
  // LN538 (2026-12-19; the owner: a shop's cards "a wider and different selection worth paying for"): two hold a card no
  // fight offers.
  it("lays five trays in the machine's hatches, two things on each, one price and one control a tray, two with a card only it holds, which their price says when pointed at", () => {
    const rich = richOf(PAGES.get("fence")!);
    const o = obsOf(rich);
    if (o.screen.view !== "fence") throw new Error("not the shop");
    const { trays } = shopParts(modelOf(o));
    expect(trays.map((t) => t.things.length)).toEqual([2, 2, 2, 2, 2]);
    expect(trays.map((t) => t.things[0]!.on)).toEqual(["trophy", "trophy", "trophy", "card", "card"]);
    const fights = new Set(rewardCards(game).map((c) => c.id as string));
    const own = trays.flatMap((t) => t.things.flatMap((x) => (x.on === "card" && x.own ? [x] : [])));
    expect(own.length).toBe(2);
    for (const c of own) expect(fights.has(c.card.card as string), c.card.name).toBe(false);
    const markup = renderPage(rich);
    // What only the machine has, its price says when pointed at; no words stand beside it (2026-12-24).
    const tags = [...markup.matchAll(/<span data-tag=""[^>]*>/g)].map((m) => m[0]);
    expect(tags.map((tag) => tag.includes(`data-tip="${html(OWN_SHELF.title)}" data-tip-line="${html(OWN_SHELF.line)}"`))).toEqual(trays.map((t) => t.things.some((x) => x.on === "card" && x.own)));
    for (const [i, t] of trays.entries()) if (!t.things.some((x) => x.on === "card" && x.own)) expect(tags[i]).toContain(`data-tip="${t.price} prize money" data-tip-line="It buys both things on the tray${t.full === undefined ? "" : ", at half price"}."`);
    expect(markup).not.toContain(`>${html(OWN_SHELF.title)}<`);
    const drawn = markup.split(" data-tray=").slice(1);
    expect(drawn.length).toBe(5);
    for (const [i, t] of trays.entries()) {
      const at = drawn[i]!;
      expect(t.k, trayName(t)).not.toBeNull();
      expect(at.match(/data-(?:action-key|goods)="buy[^"]*"/g), trayName(t)).toEqual([`data-goods="${t.k as string}"`]);
      expect([...at.matchAll(/data-tag=""/g)].length, trayName(t)).toBe(1);
      expect(at, trayName(t)).toContain(`<span>${t.price}</span>`);
      for (const x of t.things) expect(at, thingName(x)).toContain(x.on === "card" ? `data-card="${html(faceOf(x.card, x.uid, o).title)}` : `data-trophy-of="${x.relic}"`);
    }
  });

  // LN538, LN541 (2026-12-19; Spire's shop puts one card on sale): one tray at half price, its full price struck out
  // before its price, and said so in the words its control carries.
  it("marks the one tray at half price, its full price struck out, and no other", () => {
    const rich = richOf(PAGES.get("fence")!);
    const { trays } = shopParts(modelOf(obsOf(rich)));
    const half = trays.filter((t) => t.full !== undefined);
    expect(half.map((t) => t.price)).toEqual([Math.floor(half[0]!.full! / 2)]);
    const markup = renderPage(rich);
    expect([...markup.matchAll(/<s data-full-price=""[^>]*>(\d+)<\/s>/g)].map((m) => Number(m[1]))).toEqual([half[0]!.full]);
    // What a reader takes from it: the struck price is drawn for the eye alone.
    const text = html2text(markup.replace(/<s [^>]*aria-hidden="true"[^>]*>\d+<\/s>/g, "").replace(/<[^>]+>/g, ""));
    expect(text).toContain(`${trayName(half[0]!)}, half price, for ${half[0]!.price}, not ${half[0]!.full}`);
    // Bought, the tray stands empty and marked sold, and nothing on the page is at half price.
    const sold = JSON.parse(JSON.stringify(rich)) as GameState;
    if (sold.screen.screen !== "fence") throw new Error("not the shop");
    for (const t of [...sold.screen.stock.relics, ...sold.screen.stock.secondShelf!]) if (t.full !== undefined) t.sold = true;
    const after = renderPage(sold);
    expect(after).not.toContain("data-full-price");
    expect([...after.matchAll(/data-sold=""/g)].length).toBe(1);
  });

  // Regression (the first-timer, T7 r1 p1, 2026-12-11): each card of the deck at the Shop was the button that took
  // it out, so one click to look at a card deleted it.
  it("takes a card of the deck out only once it is picked; no single click does", () => {
    const rich = richOf(PAGES.get("fence")!);
    const m = modelOf(obsOf(rich));
    const parts = shopParts(m);
    expect(parts.removal).not.toBeNull();
    const markup = renderPage(rich, 1440, 900, OPENED);
    const removals = new Set(parts.remove.flatMap((r) => (r.k === null ? [] : [r.k as string])));
    expect(removals.size).toBeGreaterThan(0);
    // No control on the page sends a removal before a card is picked, and what to press is said over the deck.
    const keysOnPage = [...markup.matchAll(/data-action-key="([^"]+)"/g)].map((x) => x[1]!);
    expect(keysOnPage.filter((k) => removals.has(k))).toEqual([]);
    expect(markup).toContain(`>${TAKE_OUT_WORDS.ask}<`);
    // Each card of the deck that can go is picked in its list, where equal ones stand once.
    const once = [...new Set(taken(parts).map((uid) => firstLike(m.obs!, uid)))];
    expect(picks(markup)).toEqual(once);
    // A removal's gesture opens the deck by the Shop's offer, picks its card, then presses the take-out control, which then
    // carries its key (gestures.tsx); never a single click on the card.
    for (const l of m.legal.filter((x) => x.action.t === "removeCard")) {
      const uid = firstLike(m.obs!, (l.action as { card: number }).card);
      expect(once).toContain(uid);
      expect(gestures(l, m.obs!)).toEqual({ kind: "click", at: `[data-action-key="removeCard:${uid}"]`, via: [`[data-control="${TAKE_OUT.open}"]`, `[data-control="${TAKE_OUT.pick(uid)}"]`] });
    }
  });

  // LN539 (2026-12-19; the owner: "card removal (should only show your deck when you click and should allow you to back
  // out)"). Regression: his whole deck was laid out under the Shop's shelves at every visit, its first click a pick for
  // the take-out, with no way to look at the shop without it.
  it("draws his deck at the Shop only once its take-out offer is pressed, and Back or Escape shuts it with nothing taken", () => {
    const rich = richOf(PAGES.get("fence")!);
    const parts = shopParts(modelOf(obsOf(rich)));
    const rest = renderPage(rich);
    expect(rest).not.toContain('data-card-zone="remove"');
    expect(rest).not.toContain('data-control="pick-out:');
    expect(rest).not.toContain('data-region="take-out"');
    // The offer stands with the wares, its price apart from its words, and opens the deck.
    expect(rest).toContain('data-take-out="open"');
    const offer = /<button[^>]*data-control="take-out-open"[^>]*>/.exec(rest)?.[0] ?? "";
    expect(offer).not.toBe("");
    expect(offer).not.toContain("disabled");
    expect(html2text(/data-tip-line="([^"]*)"/.exec(offer)?.[1] ?? "")).toBe(takeOutOfferTip("open", parts.removal!, 999).line);
    const open = renderPage(rich, 1440, 900, OPENED);
    expect(open).toContain('data-region="take-out"');
    expect(picks(open)).toEqual([...new Set(taken(parts).map((uid) => firstLike(obsOf(rich), uid)))]);
    expect(open).toContain(`data-control="${WAY_BACK}"`);
    // The Shop stands under it, out of reach of a click or a key, until it shuts.
    expect(open).toMatch(/<div[^>]*inert=""[^>]*aria-hidden="true"/);
    // Back, and Escape, shut it: his deck as it was, his prize money as it was, the offer there to open again.
    for (const shut of [{ kind: "local", msg: SHUT_TAKE_OUT }, { kind: "cancel" }] as const) {
      const store = storeOf(rich);
      store.send(OPENED[0]!);
      store.send(shut);
      const after = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1440, 900) })));
      expect(after, shut.kind).not.toContain('data-region="take-out"');
      expect(after, shut.kind).toContain('data-take-out="open"');
      expect(after, shut.kind).not.toMatch(/<div[^>]*inert=""/);
    }
    // A shut deck spends nothing: no step was taken, his deck and prize money as they were.
    const store = storeOf(rich);
    const was = store.getSnapshot();
    store.send(OPENED[0]!);
    expect((store.getSnapshot().model as Model).removing).toBe(true);
    store.send({ kind: "cancel" });
    const now = store.getSnapshot();
    expect((now.model as Model).removing).toBe(false);
    expect(now.shell.revision).toBe(was.shell.revision);
    expect(store.obs()!.run.gold).toBe(999);
    expect(store.obs()!.run.deck.length).toBe(parts.remove.length);
  });

  // LN169 (1), LN185 (2) (ask T7-keep-answer, answered: core `CardCommon.kept`): the last Put Up Bars, Duck
  // or Hello, Everybody! never goes, and the Shop says why it is not on the take-out list. Played to a shop. Since T5 r5
  // (LN255) the last copy of each stays and a copy beside another goes, so which cards are greyed is read from the
  // deck on the page and not held here.
  it("greys the cards that stay in the take-out row, says why behind each and once at rest, and never on a card that can go", () => {
    const rich = JSON.parse(JSON.stringify(PAGES.get("fence")!)) as GameState & { run: { gold: number } };
    rich.run.gold = 999;
    const o = obsOf(rich);
    const parts = shopParts(modelOf(o));
    const anyOut = parts.remove.some((r) => r.k !== null);
    expect(anyOut).toBe(true);
    const kept = parts.remove.filter((r) => keptWhy(r.card, r.k, anyOut) !== null);
    const names = new Set(kept.map((r) => r.card.name));
    const copies = (n: string): number => parts.remove.filter((r) => r.card.name === n).length;
    for (const n of ["Put Up Bars", "Duck", "Hello, Everybody!"]) expect([n, names.has(n)]).toEqual([n, copies(n) === 1]);
    expect(kept.length).toBeGreaterThan(0);
    // Each one that stays is one the engine offers no removal for, and each one with a removal is never marked kept.
    for (const r of parts.remove) expect(keptWhy(r.card, r.k, anyOut) !== null, r.card.name).toBe(r.k === null);
    expect(keptWhy({ card: kindId("duck") }, null, true)).toBe("Every deck needs a way to calm a thing that's too scared, even if it only calms it halfway.");
    expect(keptWhy({ card: kindId("put_up_bars") }, null, true)).toBe("Every deck needs bars for the cage.");
    expect(keptWhy({ card: kindId("hello") }, null, true)).toMatch(/frighten the whole room\.$/);
    // Regression (a first-time player, 2026-12-22): Hard's Buffering, which nobody can take out, was one "every deck needs".
    expect(keptWhy({ card: game.content.hardJunk! }, null, true)).toBe("It stays in your deck for good.");
    // While nothing can go (the take-out not affordable), nothing is greyed as kept.
    expect(keptWhy({ card: kindId("duck") }, null, false)).toBeNull();
    const markup = renderPage(rich, 1440, 900, OPENED);
    const grey = markup.split('data-region="take-out-deck"')[1]!.split('data-stays-in=""').slice(1);
    expect(grey.length).toBe(kept.length);
    // Pointed at, it stands large with why under it (packages/shell/test/take-out.test.tsx); its button says both to a reader.
    for (const r of kept) expect(html2text(markup), r.card.name).toContain(`Read ${faceOf(r.card, r.uid, o).title}. ${faceOf(r.card, r.uid, o).text} ${keptWhy(r.card, r.k, anyOut)}`);
  });

  // A room one hand long pays a card out of his deck on the same page (seen 2026-12-22: it read "Make one more better" over
  // nine buttons that said REMOVECARD).
  it("draws the page that takes a card out of his deck as one: its heading, each card its own button, and his deck kept", () => {
    const state = structuredClone(PAGES.get("study")!);
    // As a room's prize opens it (core run/rewards.ts), with no way back: the page this state came from may be a Rest's, which has one.
    (state as { screen: unknown }).screen = { screen: "study", left: 1, does: "remove" };
    const m = modelOf(obsOf(state));
    const parts = studyParts(m);
    expect(parts.cards.length).toBeGreaterThan(0);
    each(parts.cards.map((c) => c.k), parts.plain, m);
    const markup = renderPage(state);
    expect(markup).toContain(">Take 1 out<");
    expect(markup).toContain(">KEEP THEM ALL<");
    expect(markup).not.toMatch(/better<|REMOVECARD/);
    // His whole deck stands there. Regression (2026-12-23): the last Hello, Everybody! was left off the page, and nothing said why.
    expect(parts.cards.map((c) => c.uid).sort()).toEqual(obsOf(state).run.deck.map((c) => c.uid).sort());
    const kept = parts.cards.filter((c) => c.k === null);
    expect(kept.map((c) => c.card.name)).toContain("Hello, Everybody!");
    for (const c of kept) expect(html2text(markup)).toContain(`${c.card.name}. ${keptWhy(c.card, null, true)}`);
  });

  // Regression (a first-time player, 2026-12-22, shots 0143 and 0144): a card made better left the row, and the cards after
  // it slid along, so a second press at the same spot made another card better.
  it("keeps every card's place on Ruth's page while cards are made better, the made one marked and no longer a control", () => {
    const state = PAGES.get("study")!;
    const before = studyParts(modelOf(obsOf(state)));
    const first = before.cards.map((c) => c.uid);
    const picked = before.cards[1]!;
    const r = step(gameForRun(game, state.run), state, { t: "upgrade", card: picked.uid } as never);
    expect(r.ok).toBe(true);
    const o = obsOf((r as { state: GameState }).state);
    const after = studyPlaces(first, studyParts(modelOf(o)).cards, o);
    expect(after.map((c) => c.uid)).toEqual(first);
    expect(after.filter((c) => c.made).map((c) => [c.uid, c.k, c.card.name])).toEqual([[picked.uid, null, picked.card.name]]);
    expect(after.filter((c) => !c.made).every((c) => c.k !== null)).toBe(true);
  });

  // Regression (the lookers, T7 r2, 2026-12-11): Ruth's page drew each card only as it would be, with no heading and no
  // "was"; the reward pages had no heading; the Lockers read as the last fight's bonus.
  it("heads each page between fights by what it offers, and says on Ruth's page what each card is now", () => {
    expect(rewardHeading(page("card"))?.words).toBe("Pick a card");
    expect(rewardHeading(page("eliteRelic"))?.words).toBe("Pick a trophy");
    const stores = page("prizeRelic");
    const offered = stores.screen.view === "reward" ? stores.screen.choice.options.length : 0;
    expect(rewardHeading(stores)?.words).toBe(offered === 1 ? "The Lockers: a trophy" : "The Lockers: pick a trophy");
    // Regression (the looker-rules, T7 r4, 2026-12-12): "The Lockers: pick a trophy" over one trophy.
    const one = { ...stores, screen: { ...stores.screen, choice: { choice: "prizeRelic", options: [{ relic: "x", name: "x", text: "" }] } } } as never;
    expect(rewardHeading(one)?.words).toBe("The Lockers: a trophy");
    const two = { ...stores, screen: { ...stores.screen, choice: { choice: "eliteRelic", options: [{ relic: "x", name: "x", text: "" }, { relic: "y", name: "y", text: "" }] } } } as never;
    expect(rewardHeading(two)?.words).toBe("Pick a trophy");
    const study = PAGES.get("study")!;
    const o = page("study");
    const parts = studyParts(modelOf(o));
    for (const c of parts.cards) expect(nowOf(o, c.uid)!.title, String(c.uid)).toBe(o.run.deck.find((d) => d.uid === c.uid)!.name);
    const markup = renderPage(study);
    expect(markup).toContain(`>${studyHeading(game.content.economy.studyUpgrades)}<`);
    expect(markup.split('data-card-zone="study"').length - 1).toBe(deckGroups(parts.cards.map((c) => ({ ...c.card, uid: c.uid }))).length);
    expect(markup).not.toContain(">DONE<");
  });

  // Regression (the looker-screen and the first-timer, T7 r3, 2026-12-12): the shop had no heading, while every other page
  // between fights had one; and a card bought faded exactly as one he could not afford, its hover alone saying "Sold."
  it("heads the shop, and leaves a card bought as an empty space marked sold, never as one he cannot afford", () => {
    const fence = PAGES.get("fence")!;
    const before = renderPage(fence);
    expect(before).toContain(`>${SHOP_HEADING}<`);
    const o = page("fence");
    const buy = o.legal.find((l) => l.action.t === "buyCard");
    expect(buy).toBeDefined();
    const r = step(gameForRun(game, fence.run), fence, buy!.action);
    expect(r.ok).toBe(true);
    const after = renderPage((r as { state: GameState }).state);
    expect(after).toContain(`>${SHOP_HEADING}<`);
    expect(after.split("data-sold=").length - 1).toBe(1);
    // What he cannot afford stays faded with why behind its hover: never the sold mark.
    expect(after.split("data-sold=")[1]!.split(">")[0]).not.toContain("data-not-now");
  });

  // Regression (the looker-screen, T7 r5, 2026-12-12): after TAKE A CARD OUT the take-out and the deck row went, LEAVE
  // jumped 370 px up at 1024 by 768, and nothing said a card had gone. Since LN539 the offer keeps its place and its size.
  it("keeps the take-out's place once a card is out: that it is done, at the offer's size, and no deck to open again", () => {
    const fence = richOf(PAGES.get("fence")!);
    const out = obsOf(fence).legal.find((l) => l.action.t === "removeCard")!;
    const after = (step(gameForRun(game, fence.run), fence, out.action) as { state: GameState }).state;
    const boxOf = (m: string): string => /<span[^>]*data-take-out="[^"]*"[^>]*style="(width:[^;]*;height:[^;]*)/.exec(m)?.[1] ?? "none";
    const html0 = renderPage(fence, 1024, 768);
    const html1 = renderPage(after, 1024, 768);
    expect(html1).toContain('data-take-out="used"');
    expect(html1).toContain("data-taken-out");
    expect(html1).toContain(`>${takenOutWords(null)}<`);
    expect(boxOf(html1)).toBe(boxOf(html0));
    expect(boxOf(html1)).not.toBe("none");
    expect(shopParts(modelOf(obsOf(after))).removal).toBeNull();
    // Pressed once it is used, nothing opens: one card a visit goes.
    expect(renderPage(after, 1024, 768, OPENED)).not.toContain('data-region="take-out"');
    expect(takeOutOfferTip("used", 15, 999, "Duck")).toEqual({ title: "Duck is taken out", line: "One card a visit goes down the chute." });
    // Regression (the looker-screen, T7 r6, 2026-12-12): "A card is taken out" said not which.
    expect(takenOutWords("Duck")).toBe("Duck is taken out");
    expect(takenOutWords(null)).toBe("A card is taken out");
  });

  // Regression (T7 r11, 2026-12-15): a lost run that had caged something said its report, his line and "Locked up: 3, in
  // 2 cells" on one page, 32 and 33 words against the ending's 30. The frames had only ever drawn a loss with nothing
  // caged; the drawing loop failed it at round 10's end, when the frames' own run lost with cells.
  it("says a lost run's report on one page and what it locked up on the next, and keeps one page where nothing was caged", () => {
    const lost = { screen: { view: "over", result: "lost", ending: [] } } as const;
    expect(endingPagesOf({ ...lost, block: [] })).toHaveLength(1);
    const pages = endingPagesOf({ ...lost, block: BLOCK });
    expect(pages).toHaveLength(2);
    expect([pages[0]!.lines.length, pages[1]!.lines.length]).toEqual([endingLines(false).length, 0]);
  });
});

