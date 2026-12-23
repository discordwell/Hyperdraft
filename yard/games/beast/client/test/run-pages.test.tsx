// Beast's pages between fights (grid.tsx, behind.ts, views.tsx), on the cage: the run on the Site's plan has a stop for
// each way on and draws every kind by a glyph of the client's own; a Hard room walked past is marked and counted; each
// stop's words are the game's (prize money, a trophy) and true to the core's numbers; a Rest room is one thing or the
// other, chosen on the run page; his block between fights stands beside the plan with each cell's days; and every legal
// action of the reward (a trophy's too, and the opening's three things), the shop and Ruth's page has a control. Each page's
// model is built from the pack's own run, played by the quick player (walker.ts), as the contract types it (shape.tsx `BeastObs`).
// Ported from round 1's (beast-v0.5, d6710594b) less the pen (T7 round 10, the pages unit, 2026-12-15).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Game, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, UNKNOWN_STOP, gameForRun, goldBounds, legalAction, newRun, observe, rewardCards, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameShape, Input, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { CAPTION_WORDS, WAY_BACK } from "../../../../packages/shell/src/page.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { publicModel } from "../../../../packages/sim/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { CAGE, DARE } from "../../mechanics/types.ts";
import { CLIMBS, WALK_PAST, behindCount, behindOf, behindTip, doorsNote, leavingKinds, moreAhead, walksPast, walksPastLine } from "../behind.ts";
import { RUTH_HELD, atAct, packRun, gameOf } from "../acts.ts";
import { DRESS } from "../dress.tsx";
import { gestures } from "../gestures.tsx";
import {
  BLOCK_W,
  KEY_ROW_CHARS,
  CHOOSING_LINE,
  KEY_WORDS,
  PLAN_COLS,
  PLAN_ROWS,
  PlanAcross,
  SitePlan,
  TALLY_MOST,
  blockFit,
  LOCKED_UP,
  cellTip,
  corridorWidths,
  corridorsOf,
  courseNow,
  eitherSays,
  faceAt,
  keyKinds,
  keyMarks,
  layerOf,
  mapGlyphs,
  planKey,
  planOf,
  plotCourse,
  reachOf,
  roomLine,
  roomState,
  sheetOf,
  sidesOf,
  stopSays,
  titleBlockOf,
  toldAt,
  unknownSays,
} from "../grid.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, BlockCell, Model, Msg, Shape } from "../shape.tsx";
import { FRAME, GLYPHS, VALUE } from "../shape.tsx";
import { art } from "../art.tsx";
import { Lockers } from "../low-security.tsx";
import { TROPHY_SLOT, moreTrophiesTip, trophiesShown } from "../fight.tsx";
import { faceOf } from "../table.tsx";
import { nowOf } from "../study.tsx";
import { thingName, trayName } from "../trays.tsx";
import {
  aheadNow,
  HALF_PRICE,
  OPEN_TAKE_OUT,
  OWN_SHELF,
  NARROW_FACE,
  RESTED_WORDS,
  SHOP_BODY,
  SHOP_HEADING,
  SHUT_TAKE_OUT,
  TAKE_OUT_WORDS,
  TAKE_TIP,
  choiceParts,
  DECK_HEAD,
  DECK_LEAST,
  deckFit,
  deckGroups,
  endingLines,
  endingPagesOf,
  evenRow,
  fitCards,
  keptWhy,
  offerWords,
  overOf,
  owedNow,
  lockerSign,
  rewardHeading,
  rewardParts,
  route,
  scenePictures,
  shopParts,
  small,
  cardsWord,
  finishWords,
  studyHeading,
  studyLabel,
  studyParts,
  studyPlaces,
  takeOutOffer,
  takeOutOfferTip,
  takenOutWords,
  viewsOf,
} from "../views.tsx";
import { walker } from "./walker.ts";
import { script } from "./scripted.ts";

const html2text = (x: string): string => x.replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const html = (x: string): string => x.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

/** The pack's observation as the client's contract types it, off a fight: no turn, nobody fallen, `block` as given. */
const obsOf = (s: GameState, block: readonly BlockCell[] = []): BeastObs => ({ ...observe(gameForRun(game, s.run), s), turn: null, block, inCells: block.reduce((a, c) => a + c.heads, 0), wonLast: null, owed: [], fallen: [] });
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

/** Drops the scenes the run plays now, so the plan's key and his block stand beside it. */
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

describe("the prize money in the bar", () => {
  // Regression (the G2 verifier, 2026-12-17; LN294): the run bar drew the money on its right, and the deck drawer, which
  // opens on the page's right (the shell's Drawer), covered it at every size (deck-run, deck-raised). The fight bar drew
  // it on its left, so fight-deck showed it.
  it("stands among the bar's left items on every page between fights, where a drawer opened on the right never covers it", () => {
    for (const p of ["board", "card", "fence", "study"] as const) {
      const html = renderPage(bare(PAGES.get(p)!));
      const bar = html.slice(html.indexOf('data-region="run-bar"'));
      const gold = bar.indexOf(`data-value-of="${VALUE.prize}"`);
      expect(gold, p).toBeGreaterThan(0);
      // The bar's left items stand before its first spacer (the shell's RunBar), its right items after it.
      expect(gold, p).toBeLessThan(bar.indexOf('style="flex:1"'));
    }
  });
});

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
    for (const f of hard) expect(game.content.flags[f]?.meaning, f).toMatch(/, and it waits for you with the Doorman\.$/);
    expect(walksPastLine(2, "Hard fight")).toContain(`what is in them ${CLIMBS}.`);
    expect(behindTip(1, true).line).toContain(CLIMBS);
  });

  it("says what got out waits further on while a fight is to come, and only that it got out at the last fight and after", () => {
    expect(moreAhead(game, page("board"))).toBe(true);
    // Act 1's boss has two acts after it (A4); the last act's last fight has none.
    expect(moreAhead(game, page("boss"))).toBe(true);
    const lastAct = game.content.acts.at(-1)!.act;
    const gate: BeastObs = { ...page("boss"), run: { ...page("boss").run, act: lastAct } };
    expect(moreAhead(game, gate)).toBe(false);
    expect(moreAhead(game, { ...page("board"), screen: { view: "over", result: "won", ending: [] } } as never)).toBe(false);
    expect(behindTip(2, moreAhead(game, page("board"))).line).toBe("What was in them got out, and waits for you with the Doorman.");
    expect(behindTip(1, moreAhead(game, gate)).line).toBe("What was in it got out.");
  });
});

describe("a card won", () => {
  // Regression (the looker-rules, T7 r5, 2026-12-12): its tooltip read "TAKE TAKE COVER", the engine's name for the take.
  it("names itself once in its tooltip, and says a click adds it to the deck", () => {
    const markup = renderPage(PAGES.get("card")!);
    const parts = rewardParts(modelOf(page("card")));
    expect(parts.cards.length).toBeGreaterThan(0);
    for (const c of parts.cards) {
      const f = faceOf(c.card, c.uid, page("card"));
      expect(markup).toContain(`data-tip="${html(f.title)}" data-tip-line="${html(TAKE_TIP(f).line)}"`);
    }
    expect(markup).not.toMatch(/data-tip="Take /);
  });
});

describe("a room's tooltip", () => {
  // Regression (the lookers, T7 r5, 2026-12-12): "Win a card. The Night Shift's Lockers Click to plot your course
  // through it.", and room 10a titled "Guard post" under the fight's cross, a word the key does not have.
  it("says a room's name as a sentence of its own, and gives each mark of the plan one word", () => {
    expect(roomLine({ id: "6a", kind: "middle", row: 6, col: 0, name: "The Night Shift's Lockers", says: "win a card" } as never, "Click to plot your course through it.")).toBe("The Night Shift's Lockers. Win a card. Click to plot your course through it.");
    expect(roomLine({ id: "2a", kind: "fight", row: 2, col: 0, been: "passed" } as never, "")).toBe("Walked past.");
    // Two kinds drawn with one mark carry one word, so a room's title is the key's word for its mark.
    const glyphs = mapGlyphs(game);
    const byMark = new Map<string, Set<string>>();
    for (const [k, d] of Object.entries(game.content.map!.kinds)) byMark.set(glyphs[k] ?? k, new Set([...(byMark.get(glyphs[k] ?? k) ?? []), d.word]));
    for (const [mark, words] of byMark) expect([mark, [...words]]).toEqual([mark, [[...words][0]]]);
  });
});

describe("the plan's key", () => {
  // Regression (the looker-screen, T7 r4, 2026-12-12): "Got out, waits ahead" ran 13 px past its row at every size.
  it("names each mark in words short enough to stand on its row beside the mark", () => {
    for (const w of Object.values(KEY_WORDS)) expect(w.length, w).toBeLessThanOrEqual(KEY_ROW_CHARS);
    for (const k of keyKinds(page("board").run.map!)) expect(k.word.length, k.word).toBeLessThanOrEqual(KEY_ROW_CHARS);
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
  it("has a stop for each way on, each the stop the action goes to", () => {
    const m = modelOf(page("board"));
    const travels = m.legal.filter((l) => l.action.t === "travel");
    expect(travels.length).toBeGreaterThan(1);
    const layer = layerOf(m);
    expect(keysOf(layer.open.map((x) => x.key))).toEqual(keysOf(travels.map((l) => l.key)));
    for (const x of layer.open) expect(x.key).toBe(`travel:${x.place.id}`);
    // Every stop of the plan is on the layer's map, and the stops he stood on are the layer's passed, by row.
    expect(layer.map?.stops.map((x) => x.id)).toEqual(m.obs!.run.map!.stops.map((x) => x.id));
    expect(layer.passed.map((x) => x.id)).toEqual(m.obs!.run.map!.stops.filter((x) => x.been === "taken").map((x) => x.id));
    // Regression (the looker-screen, T7 r6, 2026-12-12): an open room's tooltip said what it pays and not that a click
    // goes there.
    const markup = renderPage(PAGES.get("board")!);
    const open = [...markup.matchAll(/<button[^>]*data-stop-been="next"[^>]*>/g)].map((x) => x[0]);
    expect(open.length).toBe(travels.length);
    for (const b of open) expect(html2text(/data-tip-line="([^"]*)"/.exec(b)?.[1] ?? "")).toMatch(/Click to go there\.$/);
  });

  it("draws every kind of stop by a glyph of the client's own", () => {
    const glyphs = mapGlyphs();
    const kinds = [...Object.keys(game.content.map!.kinds), LAST_STOP, UNKNOWN_STOP];
    for (const k of kinds) expect(GLYPHS, k).toContain(glyphs[k]);
    for (const s of page("board").run.map!.stops) expect(GLYPHS, s.kind).toContain(glyphs[s.kind]);
    // The guards' marks by what a room does (packet section 4): the spine's rooms are fights, the Unknown a question
    // mark, the Rest room (one thing or the other, LN125) two bunks.
    expect([glyphs["fight"], glyphs["hard"], glyphs["odd"], glyphs["open"], glyphs["post"], glyphs["rest"], glyphs["shop"], glyphs["stores"], glyphs[LAST_STOP], glyphs[UNKNOWN_STOP]]).toEqual(["fight", "hard", "unknown", "fight", "fight", "rest", "shop", "stores", "boss", "unknown"]);
  });

  it("marks a Hard room walked past and counts it in the bar, its thing waiting in the front gate's queue", () => {
    const o = page("walkedHard");
    const walked = o.run.map!.stops.filter((s) => s.kind === "hard" && s.been === "passed");
    expect(walked.length).toBeGreaterThan(0);
    const plan = planOf(o)!;
    for (const s of walked) {
      const drawn = plan.stops.find((x) => x.id === s.id)!;
      expect(drawn.left?.says, s.id).toBe("Walked past. It waits at the Front Gate.");
    }
    // Only the walked-past rooms whose flag the run holds; a room he stood in is never marked.
    for (const s of plan.stops.filter((x) => x.left !== undefined)) expect(s.been).toBe("passed");
    expect(behindCount(game, o)).toBe(behindOf(game, o).left.length);
    expect(behindCount(game, o)).toBeGreaterThanOrEqual(walked.length);
    // The front gate reads every Hard room's flag by its queue (behind.ts `byFlags`), so each is read, not only named.
    expect(Object.values(behindOf(game, o).why).every((w) => w === "read")).toBe(true);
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

  it("lays every room of the plan on the sheet, inside its grid and clear of every other, at the window's sizes and in the drawer", () => {
    const map = planOf(page("walkedHard"))!;
    // The plan's room at 1024 by 768 and 1440 by 900 (the window less the key and the body's padding), and the drawer's.
    for (const [w, h] of [[758, 662], [1176, 794], [320, 628]] as const) {
      const sheet = sheetOf(map, w, h);
      expect(sheet.paper.w, `${w}x${h}`).toBeLessThanOrEqual(w);
      const rooms = [...sheet.rooms.values()];
      expect(rooms.map((r) => r.id).sort()).toEqual(map.stops.map((s) => s.id).sort());
      const g = sheet.grid;
      for (const r of rooms) {
        expect(r.box.x, `${r.id} at ${w}x${h}`).toBeGreaterThanOrEqual(g.x);
        expect(r.box.x + r.box.w, `${r.id} at ${w}x${h}`).toBeLessThanOrEqual(g.x + g.w);
        expect(r.box.y, `${r.id} at ${w}x${h}`).toBeGreaterThanOrEqual(g.y);
        expect(r.box.y + r.box.h, `${r.id} at ${w}x${h}`).toBeLessThanOrEqual(g.y + g.h);
      }
      for (const a of rooms)
        for (const b of rooms) {
          if (a.id >= b.id) continue;
          const apart = a.box.x + a.box.w <= b.box.x || b.box.x + b.box.w <= a.box.x || a.box.y + a.box.h <= b.box.y || b.box.y + b.box.h <= a.box.y;
          expect(apart, `${a.id} and ${b.id} at ${w}x${h}`).toBe(true);
        }
      // The title block in the corner stands clear of every room (it stood over row 2's corner room once row 0 was gone).
      const tb = titleBlockOf(sheet);
      for (const r of rooms) expect(r.box.x + r.box.w <= tb.x || r.box.y + r.box.h <= tb.y, `${r.id} clear of the title block at ${w}x${h}`).toBe(true);
      // Rows climb the sheet: a later row stands higher.
      const byRow = new Map(map.stops.map((s) => [s.id, s.row ?? 0] as const));
      for (const a of rooms) for (const b of rooms) if (byRow.get(a.id)! < byRow.get(b.id)!) expect(a.cy).toBeGreaterThan(b.cy);
    }
    expect([PLAN_ROWS, PLAN_COLS]).toEqual([12, 7]);
  });

  // Regressions (the first-timer): T7 r2, 2026-12-11, every corridor between two rows ran across one middle line; T7 r3,
  // 2026-12-12, a corridor run straight from door to door lay within a few pixels of its neighbours across the gap between
  // two rows, so C7's two corridors and E7's read as one band, and E7 seemed to reach rooms it does not.
  it("draws each corridor from a door of its own to a door of its own, never along another, on every seed's plan at every size", () => {
    type P = readonly [number, number];
    /** The distance from a point to a polyline. */
    const dist = (p: P, pts: readonly P[]): number =>
      Math.min(
        ...pts.slice(1).map((q, i) => {
          const a = pts[i]!;
          const dx = q[0] - a[0], dy = q[1] - a[1];
          const t = dx === 0 && dy === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
          return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
        }),
      );
    const segsOf = (pts: readonly P[]): [P, P][] => pts.slice(1).map((q, i) => [pts[i]!, q]);
    /** How long two segments run side by side within `sep` of each other: nearly parallel (within 20 degrees), their overlap along the first. */
    const alongside = (a: [P, P], b: [P, P], sepPx: number): number => {
      const ux = a[1][0] - a[0][0], uy = a[1][1] - a[0][1];
      const la = Math.hypot(ux, uy);
      const lb = Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]);
      if (la < 0.5 || lb < 0.5) return 0;
      const cos = Math.abs(ux * (b[1][0] - b[0][0]) + uy * (b[1][1] - b[0][1])) / (la * lb);
      if (cos < Math.cos((20 * Math.PI) / 180)) return 0;
      const t = (p: P) => ((p[0] - a[0][0]) * ux + (p[1] - a[0][1]) * uy) / la;
      const lo = Math.max(0, Math.min(t(b[0]), t(b[1]))), hi = Math.min(la, Math.max(t(b[0]), t(b[1])));
      if (hi <= lo) return 0;
      // Side by side where a point of the first in the overlap stands within `sep` of the second.
      const steps = Math.max(1, Math.ceil((hi - lo) * 2));
      let n = 0;
      for (let k = 0; k <= steps; k++) {
        const s = lo + ((hi - lo) * k) / steps;
        if (dist([a[0][0] + (ux * s) / la, a[0][1] + (uy * s) / la], b) < sepPx) n++;
      }
      return ((hi - lo) * n) / (steps + 1);
    };
    /** Points along a polyline, half a pixel apart. */
    const along = (pts: readonly P[]): P[] =>
      pts.slice(1).flatMap((q, i) => {
        const a = pts[i]!;
        const n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) * 2));
        return Array.from({ length: n }, (_, k) => [a[0] + ((q[0] - a[0]) * k) / n, a[1] + ((q[1] - a[1]) * k) / n] as const);
      });
    let pairs = 0;
    for (let n = 1; n <= 24; n++) {
      const map = planOf(obsOf(newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE })))!;
      for (const [w, h] of [[758, 662], [1176, 794], [320, 628]] as const) {
        const sheet = sheetOf(map, w, h);
        const lines = corridorsOf(map, sheet);
        const cw = corridorWidths(lines);
        // On the run page two corridors stand further apart than their print is wide; in the drawer's column, never on
        // each other.
        const sep = w > 320 ? cw.print + 1 : 2;
        const drawn = map.paths.map(([a, b]) => ({ a, b, pts: lines.get(`${a}>${b}`)! }));
        for (const c of drawn) {
          expect(c.pts, `seed ${n} at ${w}x${h}: ${c.a}>${c.b} drawn`).toBeDefined();
          const ra = sheet.rooms.get(c.a)!, rb = sheet.rooms.get(c.b)!;
          // From the lower room's top edge to the upper room's foot, through no other room.
          expect([c.pts[0]![1], c.pts.at(-1)![1]]).toEqual([ra.box.y, rb.box.y + rb.box.h]);
          for (const r of sheet.rooms.values()) {
            if (r.id === c.a || r.id === c.b) continue;
            const inside = along(c.pts).some(([x, y]) => x > r.box.x && x < r.box.x + r.box.w && y > r.box.y && y < r.box.y + r.box.h);
            expect(inside, `seed ${n} at ${w}x${h}: ${c.a}>${c.b} through ${r.id}`).toBe(false);
          }
        }
        for (const x of drawn)
          for (const y of drawn) {
            if (`${x.a}>${x.b}` >= `${y.a}>${y.b}`) continue;
            pairs++;
            const name = `seed ${n} at ${w}x${h}: ${x.a}>${x.b} and ${y.a}>${y.b}`;
            // A door of its own: no two corridors leave or enter by one point.
            for (const p of [x.pts[0]!, x.pts.at(-1)!]) for (const q of [y.pts[0]!, y.pts.at(-1)!]) expect(Math.hypot(p[0] - q[0], p[1] - q[1]) >= sep, `${name}: one door`).toBe(true);
            // Never along each other: where two run side by side closer than `sep`, they read as one corridor. A square
            // crossing is not alongside.
            const near = segsOf(x.pts).reduce((n, a) => n + segsOf(y.pts).reduce((m, b) => m + alongside(a, b, sep), 0), 0);
            expect(near, `${name}: ${near.toFixed(1)} px alongside`).toBeLessThanOrEqual(1);
          }
      }
    }
    expect(pairs).toBeGreaterThan(1000);
  });

  it("draws the rooms open now, ahead, stood in and shut as the plan's key says", () => {
    const o = page("walkedHard");
    const map = planOf(o)!;
    const open = new Set(layerOf(modelOf(o)).open.map((x) => x.place.id));
    const reach = reachOf(map);
    const states = new Map(map.stops.map((s) => [s.id, roomState(s, open, reach)] as const));
    for (const s of map.stops) {
      if (open.has(s.id)) expect(states.get(s.id), s.id).toBe("open");
      else if (s.been === "taken") expect(states.get(s.id), s.id).toBe("taken");
      else if (s.been === "passed") expect(states.get(s.id), s.id).toBe("shut");
    }
    // Every room ahead is reached from where he stands; a room not reached and not stood in is shut.
    for (const s of map.stops.filter((x) => states.get(x.id) === "ahead")) expect(reach.has(s.id), s.id).toBe(true);
    expect([...states.values()]).toContain("shut");
  });

  // Regression (the first-timer, T7 r7, 2026-12-12): every corridor's print was drawn under every corridor's tint, so two
  // that crossed ran together as one, and a fight read as leading to the Rest above it. Each is drawn whole in turn over a
  // margin of the sheet's paper, wider than its print, the shut ones first.
  it("draws each corridor whole in turn over a margin of paper, so a crossing never reads as a join", () => {
    const markup = renderPage(PAGES.get("board")!);
    const svg = markup.split('data-region="map"')[1]!;
    const tags = [...svg.matchAll(/<(g|polyline)\b[^>]*>/g)].map((m) => m[0]);
    const corridors = tags.map((t, i) => [t, i] as const).filter(([t]) => t.includes('data-corridor="'));
    const map = planOf(page("board"))!;
    expect(corridors.length).toBe(map.paths.length);
    for (const [g, i] of corridors) {
      const key = /data-corridor="([^"]+)"/.exec(g)![1]!.replaceAll("&gt;", ">");
      const [casing, print, tint] = [tags[i + 1]!, tags[i + 2]!, tags[i + 3]!];
      expect(casing).toContain("data-corridor-casing");
      expect(tint).toContain(`data-path="${key.replace(">", "&gt;")}"`);
      const width = (t: string) => Number(/stroke-width="([\d.]+)"/.exec(t)![1]);
      expect(width(casing)).toBeGreaterThan(width(print));
      expect(width(print)).toBeGreaterThan(width(tint));
    }
  });

  // The key gave the fight's cross two names, "Fight" and "Guard post" (the verifier, 2026-12-11): one line a mark.
  it("names each mark on the plan once in the key, with one word, in the plan's own order, the stair last", () => {
    const map = planOf(page("board"))!;
    const key = keyKinds(map);
    const glyphs = mapGlyphs();
    expect(new Set(key.map((k) => k.word)).size).toBe(key.length);
    expect(new Set(key.map((k) => glyphs[k.kind])).size).toBe(key.length);
    for (const s of map.stops) expect(key.map((k) => glyphs[k.kind]), s.kind).toContain(glyphs[s.kind]);
    expect(map.stops.some((s) => s.kind === "post")).toBe(true);
    expect(key.map((k) => k.word)).not.toContain("Guard post");
    expect(key[key.length - 1]!.kind).toBe(LAST_STOP);
    expect(key[0]!.word).toBe("Fight");
    // Regression (the looker-screen, T7 r7, 2026-12-12): "Unknown" stood seventh while its rooms were hidden, and third
    // once one was stood on. Its line keeps one place, hidden or stood on.
    const hidden = { ...map, stops: map.stops.map((s) => (s.kind === "odd" ? { ...s, kind: UNKNOWN_STOP } : s)) };
    const stood = { ...map, stops: [...map.stops.filter((s) => s.kind !== "odd"), { ...map.stops.find((s) => s.kind === "odd" || s.kind === UNKNOWN_STOP)!, kind: "odd" }] };
    const at = (m: typeof map) => keyKinds(m).findIndex((k) => k.word === "Unknown");
    expect(at(hidden)).toBeGreaterThanOrEqual(0);
    expect(at(hidden)).toBe(at(stood));
  });

  // Regression (the looker-rules, T7 r2, 2026-12-11): a Hard room showed its ringed cross and nothing else, its pay in
  // its tooltip alone; and the lookers: the key named neither the pink underline, the arrow nor the tally.
  it("draws a trophy on every room ahead that pays one, and names in the key each mark the plan draws", () => {
    const board = PAGES.get("board")!;
    const map = planOf(obsOf(board))!;
    const paying = map.stops.filter((s) => s.been === undefined && s.kind === "hard");
    expect(paying.length).toBeGreaterThan(0);
    expect(paying.every((s) => s.pays?.relic === true)).toBe(true);
    const markup = renderPage(bare(board));
    expect(markup.split('data-stop-pays="trophy"').length - 1).toBe(paying.length);
    expect(keyMarks(map).pays).toBe(true);
    expect(markup).toContain('data-key-mark="pays"');
    expect(markup).toContain(">Pays a trophy<");
    const walked = planOf(obsOf(PAGES.get("walkedHard")!))!;
    expect(keyMarks(walked)).toMatchObject({ passed: true, cleared: true });
    const drawn = renderPage(bare(PAGES.get("walkedHard")!));
    expect(drawn).toContain('data-key-mark="passed"');
    expect(drawn).toContain('data-key-mark="cleared"');
    expect(keyMarks(walked).left).toBe(walked.stops.some((s) => s.left !== undefined));
    // Regression (the verifier, T7 r10, 2026-12-15): with no bar under a room walked past, while the key still named
    // the bar, every test passed. His bar under every room walked past, his tally on every room cleared (here between
    // fights, the room he stands in too).
    for (const s of walked.stops) {
      const mark = drawn.match(new RegExp(`data-chalk="(\\w+)" data-chalk-of="${s.id}"`))?.[1] ?? null;
      expect(mark, s.id).toBe(s.been === "passed" ? "passed" : s.been === "taken" ? "cleared" : null);
    }
    expect(walked.stops.some((s) => s.been === "passed")).toBe(true);
  });

  // Regression (T7 r10 p1, looker-screen 8, 2026-12-15): the way taken, his solid chalk, had no line in the key and read
  // as the key's "Walked past" bar; and his face on a room in column A covered its row's number in the map drawer.
  it("keys the way taken apart from a room walked past, and pins his face clear of the row numbers", () => {
    const drawn = renderPage(bare(PAGES.get("walkedHard")!));
    expect(drawn).toContain('data-key-mark="taken"');
    expect(drawn).toContain(`>${KEY_WORDS.taken}<`);
    expect(drawn).toContain('data-key-mark="route"');
    const grid = { x: 30, y: 24, w: 300, h: 600 };
    const colA = { x: 34, y: 100, w: 40, h: 20 };
    expect(faceAt(colA, grid, 26).x).toBeGreaterThanOrEqual(grid.x);
    const colC = { x: 120, y: 100, w: 40, h: 20 };
    expect(faceAt(colC, grid, 26)).toEqual({ x: 120 - 13, y: 100 - 13 });
  });

  it("says what an Unknown room may hold, from the act's own Unknown rooms", () => {
    expect(unknownSays()).toMatch(/^one hand to win something with, or a fight with (one|two|three)( or (two|three|four))? things? in it; you find out which when you get there$/);
  });
});

describe("a Rest room, one thing or the other (LN125, LN126)", () => {
  // Regression (the pages unit, T7 r10, 2026-12-15): round 1's sentence for a stop of either kind joined its things with
  // "and" and swapped the first " and " for "or", the one inside "sleep, and heal": "sleep, or heal up to 21 and make one
  // of your cards better". Round 1's plan had no such stop; the trunk's Rest room is one.
  it("says each thing it offers once, with 'or' before the last", () => {
    const o = page("board");
    const said = eitherSays(o, ["rest", "study"]);
    // How many cards it makes better is the pack's (economy `studyUpgrades`: three since T5 r9), so no count is held here.
    expect(said).toMatch(/^sleep, and heal up to \d+, or make \w+ of your cards better$/);
    expect(said).not.toMatch(/sleep, or/);
    expect(eitherSays(o, ["rest", "study", "fence"])).toMatch(/^sleep, and heal up to \d+, make \w+ of your cards better, or buy a tray of two things, or pay to take a card out$/);
  });

  // Regression (G2 r1 integrator, 2026-12-17): while Ruth is held in Act 2 (story 6.4) the plan's tooltip still said she
  // made the card better.
  it("never says Ruth does it, while she is held or before", () => {
    const o = page("board");
    const held = { ...o, run: { ...o.run, act: 2, flags: [...o.run.flags, RUTH_HELD] } } as BeastObs;
    const said = eitherSays(held, ["rest", "study"]);
    expect(said).toBe(eitherSays(o, ["rest", "study"]));
    expect(said).not.toMatch(/Ruth/);
  });

  it("is a page of its own with a control for each thing, its heal the core's, and no room of the plan until one is taken", () => {
    const state = PAGES.get("choice")!;
    const o = obsOf(state);
    const m = modelOf(o);
    const parts = choiceParts(m);
    expect(parts.things.map((t) => t.what).sort()).toEqual(["rest", "study"]);
    expect(parts.plain).toEqual([]);
    expect(layerOf(m).open).toEqual([]);
    // Every legal action of the page is one of its choices.
    expect(keysOf(parts.things.map((t) => t.k))).toEqual(keysOf(m.legal.map((l) => l.key)));
    expect(route(m)).toEqual({ view: "rest" });
    const markup = renderPage(state);
    const heal = o.screen.view === "board" ? o.screen.restHeals : -1;
    for (const t of parts.things) {
      const w = offerWords(t.what, heal);
      const b = new RegExp(`<button[^>]*data-control="choose-${t.what}"[^>]*>`).exec(markup)?.[0] ?? "";
      expect(b, t.what).toContain(`data-action-key="${t.k}"`);
      expect(html2text(/data-tip="([^"]*)"/.exec(b)?.[1] ?? ""), t.what).toBe(w.tip.title);
    }
    expect(markup).toMatch(new RegExp(`\\+<span data-value-of="rest-heal">${heal}<`));
    expect(html2text(markup)).toContain(`${o.run.hp} → ${o.run.hp + heal}/${o.run.maxHp}`);
    expect(markup).not.toContain('data-region="map"');
  });

  // Regression (G2 r1 p1, the looker-rules, 2026-12-17): the Rest room he stood in said "Done." behind its hover while
  // its choice was still open.
  it("says the room he stands in waits on his choice, never that it is done, while the choice is open", () => {
    const state = PAGES.get("choice")!;
    const o = obsOf(state);
    // The plan is a press of the bar's button away.
    const markup = renderView(state, client.views.drawers["map"]! as never, modelOf(o));
    const here = new RegExp(`<[^>]*data-stop="${o.run.map!.at}"[^>]*>`).exec(markup)?.[0] ?? "";
    expect(here).not.toBe("");
    const line = html2text(/data-tip-line="([^"]*)"/.exec(here)?.[1] ?? "");
    expect(line).toContain(CHOOSING_LINE);
    expect(line).not.toMatch(/\bDone\./);
    expect(roomLine({ ...o.run.map!.stops.find((x) => x.id === o.run.map!.at)!, been: "taken" }, "")).toContain("Done.");
  });

  // Regression (a fresh player, 2026-12-23): the "+21" of his sleep took a row over the plan, so
  // every room moved down and up again, and a click where one had just been fell on nothing.
  it("keeps the plan and every room on it where they are while what he healed stands on it, and after", () => {
    const state = bare(PAGES.get("choice")!);
    const m = modelOf(obsOf(state));
    const slept = step(gameForRun(game, state.run), state, state.screen.screen === "board" ? m.legal.find((l) => l.key === choiceParts(m).things.find((t) => t.what === "rest")!.k)!.action : { t: "endTurn" } as never);
    expect(slept.ok).toBe(true);
    const next = bare((slept as { state: GameState }).state);
    const on = next.screen.screen === "board" ? next : bare(PAGES.get("board")!);
    const placed = (tag: string): string => [...tag.matchAll(/(?:^|[;"])(left|top|width|height):([^;"]+)/g)].map((x) => `${x[1]} ${x[2]}`).sort().join(" ");
    for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900], [1728, 934]] as const) {
      const at = (x: GameState, more: Partial<Model>): string => {
        const html = renderView(x, viewsOf(null).run as never, { ...modelOf(obsOf(x)), ...more }, w, h);
        const over = html.indexOf("data-over-plan"), sheet = html.indexOf('data-region="map"');
        expect(over < 0 || over > sheet, "said on the sheet, not over it").toBe(true);
        return [/<div data-region="map"[^>]*>/.exec(html)![0], ...[...html.matchAll(/<[^>]*data-stop="([^"]*)"[^>]*>/g)].map((t) => t[0])].map(placed).join("\n");
      };
      const heal = { heal: 21, by: "rest" as const };
      const still = at(on, {});
      expect(still.split("\n").length).toBeGreaterThan(10);
      expect(at(on, { rest: heal }), `${w}x${h}: healed`).toBe(still);
      // A scene over the page takes the cards beside the sheet away and not their room.
      const told = { ...on, run: { ...on.run, map: { ...on.run.map!, scenes: PAGES.get("board")!.run.map!.scenes } } } as GameState;
      expect(at(told, {}), `${w}x${h}: told`).toBe(still);
    }
  });

  it("opens Ruth's page with BACK while no card is made better, and BACK goes back to the choice", () => {
    const state = PAGES.get("study")!;
    const o = obsOf(state);
    expect(o.screen.view === "study" && o.screen.back).toBe(true);
    const m = modelOf(o);
    const parts = studyParts(m);
    expect(parts.cards.length).toBeGreaterThan(0);
    expect(parts.plain.map((l) => l.action.t)).toEqual(["finishStudy"]);
    const markup = renderPage(state);
    expect(markup).toContain(">BACK<");
    expect(markup).not.toContain(">SKIP<");
    const r = step(gameForRun(game, state.run), state, parts.plain[0]!.action);
    expect(r.ok).toBe(true);
    const back = obsOf((r as { state: GameState }).state);
    expect(choiceParts(modelOf(back)).things.map((t) => t.what).sort()).toEqual(["rest", "study"]);
  });
});

describe("a way on that walks past a Hard room", () => {
  // Regression (G2 r1 p1, the first-timer, 2026-12-17): choosing the shop at row 7 walked past two Hard rooms, whose
  // doors that choice shut, and only the bar said so, after it was made.
  it("says on the room it opens, before it is taken, how many Hard rooms it walks past and what that costs", () => {
    expect([...leavingKinds(game)]).toEqual(["hard"]);
    const o = page("board");
    const real = o.run.map!;
    const stop = (id: string, kind: string, row: number, col: number) => ({ id, kind, row, col });
    const map = { ...real, at: "a", stops: [stop("a", "fight", 0, 1), stop("b", "fight", 1, 0), stop("c", "shop", 1, 2), stop("h", "hard", 2, 0), stop("d", "fight", 2, 2), stop("e", "fight", 3, 1)], paths: [["a", "b"], ["a", "c"], ["b", "h"], ["c", "d"], ["h", "e"], ["d", "e"]], scenes: [] } as unknown as typeof real;
    expect(walksPast(game, map, "c")).toEqual(["h"]);
    expect(walksPast(game, map, "b")).toEqual([]);
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(PAGES.get("board")!) as unknown as Store<GameShape> }, createElement(SitePlan, { map, open: { b: "travel:b" as ActionKey, c: "travel:c" as ActionKey }, w: 900, h: 600, act: 1, game })));
    const tipOf = (id: string): string => html2text(/data-tip-line="([^"]*)"/.exec(new RegExp(`<button[^>]*data-stop="${id}"[^>]*>`).exec(markup)?.[0] ?? "")?.[1] ?? "");
    expect(tipOf("c")).toContain(walksPastLine(1, "Hard fight"));
    expect(tipOf("b")).not.toContain("walks past");
  });

  // The Hard tuning (2026-12-22): only hovers said what walking past a Hard room does, and no page before the last fight
  // named what a run had walked past.
  it("says it at the Hard room's own door, and beside the plan with who is behind the Doorman's doors already", () => {
    const o = page("board");
    const stop = (id: string, kind: string, row: number, col: number) => ({ id, kind, row, col });
    const map = { ...o.run.map!, at: "a", stops: [stop("a", "fight", 0, 1), stop("b", "fight", 1, 0), stop("h", "hard", 1, 2), stop("d", "fight", 2, 1)], paths: [["a", "b"], ["a", "h"], ["b", "d"], ["h", "d"]] } as unknown as MapFacts;
    const at = (flags: readonly string[]): BeastObs => ({ ...o, run: { ...o.run, map, flags } }) as never;
    const flags = Object.values(game.content.map!.passed!).slice(0, 2) as string[];
    const hard = `Walk past the Hard fight, and it ${CLIMBS}.`;
    expect(doorsNote(game, at([]), ["b"])).toBeNull();
    expect(doorsNote(game, at([]), ["b", "h"])).toBe(hard);
    expect(doorsNote(game, at(flags), ["d"])).toBe("Behind the Doorman's doors, mostly frightened already: SCP-096 and SCP-173.");
    expect(doorsNote(game, at(flags), ["b", "h"])).toBe(`${hard} Behind his doors, mostly frightened already: SCP-096 and SCP-173.`);
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(PAGES.get("board")!) as unknown as Store<GameShape> }, createElement(SitePlan, { note: hard, map, open: { b: "travel:b" as ActionKey, h: "travel:h" as ActionKey }, w: 1200, h: 800, act: 1, game })));
    expect(html2text(markup)).toContain(hard);
    expect(html2text(/data-tip-line="([^"]*)"/.exec(/<button[^>]*data-stop="h"[^>]*>/.exec(markup)![0])![1]!)).toContain(WALK_PAST);
  });
});

describe("a room a tip has named", () => {
  // Regression (a first-time player, 2026-12-22): No Such Department's tip said "The Meeting" in the log, nothing on the
  // map said where that was, and he pointed at rooms one at a time until he found it.
  it("wears its name on the map, on both plans, and no room he was not told of does", () => {
    const stop = (id: string, kind: string, row: number, col: number, more: object = {}) => ({ id, kind, row, col, ...more });
    const real = page("board").run.map!;
    const stops = [stop("a", "fight", 0, 1, { been: "taken", name: "Hall Moths" }), stop("b", "fight", 1, 0), stop("c", "fight", 1, 2, { name: "The Meeting" }), stop("h", "hard", 2, 0), stop("d", "fight", 2, 2)];
    const map = { ...real, at: "a", stops, paths: [["a", "b"], ["a", "c"], ["b", "h"], ["c", "d"]], scenes: [] } as unknown as MapFacts;
    const open = { b: "travel:b" as ActionKey, c: "travel:c" as ActionKey };
    for (const plan of [createElement(SitePlan, { map, open, w: 900, h: 600, act: 1, game }), createElement(PlanAcross, { map, open, box: { x: 0, y: 0, w: 690, h: 220 }, geometry: { pitch: { x: 60, y: 50 }, at: (row, col) => ({ x: row * 60, y: col * 50, w: 48, h: 48 }), drawnAt: (row, col) => ({ x: row * 60 + 6, y: col * 50 + 12, w: 36, h: 24 }) }, act: 1, game })]) {
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(PAGES.get("board")!) as unknown as Store<GameShape> }, plan));
      expect([...markup.matchAll(/data-stop-told="([^"]*)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]])).toEqual([["c", "The Meeting"]]);
    }
  });

  // Regression (my own phone picture, 2026-12-22): on a phone, whose next column stands half a room lower, the name at the
  // room's foot lay over half the Rest sign beside it.
  it("lies over no other room", () => {
    const room = (id: string, x: number, y: number) => ({ id, box: { x, y, w: 36, h: 30 }, cx: x + 18, cy: y + 15, wide: false });
    const sheet = { x: 0, y: 0, w: 690, h: 190 };
    const own = room("own", 354, 131);
    expect(toldAt("The Meeting", own, [own, room("below", 354, 180)], sheet).y).toBe(159);
    const leans = toldAt("The Moth Catcher", own, [own, room("a", 412, 106), room("b", 412, 155)], sheet);
    expect(leans).toMatchObject({ x: 354 + 36 - 119, y: 159 });
    // With one on each side, it lies across its own.
    expect(toldAt("The Moth Catcher", own, [own, room("b", 412, 155), room("c", 296, 155)], sheet).y).toBe(137);
    expect(toldAt("The Night Shift's Lockers", room("edge", 68, 131), [], sheet).x).toBe(68);
    // The room where the course narrows stands across the way it would lie: it leans the other way, on the sheet.
    const top = room("top", 183, 8);
    expect(toldAt("The Night Shift's Lockers", top, [top, { ...room("wide", 298, 56), box: { x: 298, y: 0, w: 36, h: 140 } }], sheet)).toMatchObject({ x: 201 - 90, y: 36 });
  });
});

// LN125, LN126: the run's own first choice, after the first fight's rewards. BRIEF 5.108 (2026-12-23): it lies in three
// open lockers of a storeroom nobody guards, and the Shop is a machine nobody stands at; neither page says a line.
describe("the storeroom and the machine", () => {
  const taps = (markup: string): readonly string[] => [...markup.matchAll(/<button[^>]*data-control="take-([^"]+)"/g)].map((m) => m[1]!);

  it.each([[1024, 768], [1440, 900]] as const)("stands each of the opening's three things in a locker of its own, with its words and its TAKE, at %i by %i", (w, h) => {
    const things = rewardParts(modelOf(page("opening"))).trophies;
    const markup = renderPage(PAGES.get("opening")!, w, h);
    expect(markup.split("data-locker=").length - 1).toBe(things.length);
    expect(things.length).toBe(3);
    expect(taps(markup)).toEqual(things.map((t) => t.relic));
    for (const [i, t] of things.entries()) {
      const mine = html2text(markup.split("data-locker=")[i + 1]!);
      expect(mine).toContain(`>${t.name}<`);
      expect(mine.replace(/<[^>]+>/g, "").replace(/\s+/g, " ")).toContain(t.text);
    }
  });

  it("says nothing over the three things: what the page is named to a reader of it is on no line of it", () => {
    const o = page("opening");
    const words = "Low security storeroom: take one";
    expect(rewardHeading(o)).toEqual({ glyph: "trophy", words });
    const markup = renderPage(PAGES.get("opening")!);
    expect(markup).toContain(`aria-label="${words}"`);
    expect(markup).not.toContain(`>${words}<`);
    expect(markup).not.toContain("data-story-line");
    expect(rewardHeading(page("prizeRelic"))?.words).toMatch(/^The Stores/);
  });

  it("stands every trophy that is offered in lockers under the sign of their place: the Stores', a Hard fight's", () => {
    for (const [p, sign] of [["opening", "LOW SECURITY"], ["prizeRelic", "THE STORES"], ["eliteRelic", "HIGH SECURITY"]] as const) {
      const o = page(p);
      expect(lockerSign(o), p).toBe(sign);
      expect(renderPage(PAGES.get(p)!).split("data-locker=").length - 1, p).toBe(rewardParts(modelOf(o)).trophies.length);
    }
  });

  it("drops the shutters of the others as he takes one, and none before", () => {
    const shutters = (taken: number | null): readonly string[] => [...renderToStaticMarkup(createElement(Lockers, { sign: "LOW SECURITY", w: 1000, h: 500, taken, children: [1, 2, 3].map((k) => createElement("i", { key: k })) })).matchAll(/data-shutter="([a-z]+)"/g)].map((m) => m[1]!);
    expect(shutters(null)).toEqual(["up", "up", "up"]);
    expect(shutters(1)).toEqual(["down", "up", "down"]);
  });

  it("draws the Shop as the machine, with nobody at it and no line said in any act", () => {
    const markup = renderPage(PAGES.get("fence")!);
    expect(markup).toContain("data-machine");
    expect(markup).toContain("data-chute");
    expect(markup).not.toMatch(/data-who=|data-story-line/);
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

  // Regression (G2 r2 p0, the looker-screen 5, 2026-12-17): the folded chip's hover joined every trophy's name and words
  // into one paragraph with no break, fourteen of them on `shelf-run` at 1024 by 768.
  it("names each folded trophy on a line of its own behind the chip's hover", () => {
    const rest = [
      { relic: "a", name: "The Biscuit Tin", text: "You start each fight with 2 Hype." },
      { relic: "b", name: "Ring Light", text: "Every door gives you 1 Hype." },
    ];
    const tip = moreTrophiesTip(rest, 9);
    expect(tip.title).toBe("2 more trophies (9 in all)");
    expect(tip.line).not.toContain("Biscuit");
    const list = renderToStaticMarkup(createElement("div", null, tip.extra!.node));
    expect(list.split("data-held-more-of=").length - 1).toBe(2);
    for (const r of rest) expect(html2text(list)).toContain(`>${r.name}</span> ${r.text}<`);
    // Regression (2026-12-23): every trophy's hover at 1728 by 934 stood in one column, 2,318 px tall in a window of 934.
    const every = moreTrophiesTip(Array.from({ length: 29 }, (_, i) => ({ ...rest[0]!, relic: `r${i}` })), 58).extra!;
    expect(renderToStaticMarkup(createElement("div", null, every.node))).toContain("column-count:4");
    expect(every.wide).toBe(4 * tip.extra!.wide!);
  });

  it("is scripted with every trophy held on the plan, the reward and a fight, where the gate reads the bar whole", () => {
    const frames = script().frames;
    for (const id of [FRAME.shelfRun, FRAME.shelfReward, FRAME.shelfFight]) {
      const f = frames.find((x) => x.id === id);
      expect(f, id).toBeDefined();
      expect((f!.save as BeastState).run.relics.length, id).toBeGreaterThan(10);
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

    const state = PAGES.get("study")!;
    const first = renderPage(state);
    expect(first).toContain(`>${studyHeading(all, all)}<`);
    expect(studyHeading(all, all)).toBe(`Make ${cardsWord(all)} better`);
    // One card made better: the page stays, headed by what is left, and its finish says it gives up the rest.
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
    expect(markup).toContain(`>${studyHeading(left, all)}<`);
    expect(markup).not.toContain(`>${studyHeading(all, all)}<`);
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

describe("his block between fights (synthesis 5, 12.3; LN171, LN181)", () => {
  it("stands beside the plan on the run page, each cell's heads and days drawn as the facts give them", () => {
    const state = bare(PAGES.get("cells")!);
    const markup = renderPage(state);
    const o = client.engine.observe(state) as BeastObs;
    expect(o.block.length).toBeGreaterThanOrEqual(3);
    expect(markup).toContain('data-region="block"');
    for (const [i, c] of o.block.entries()) {
      expect(markup, `cell ${i}`).toContain(`data-value-of="${VALUE.cellHeads(i)}"`);
      expect(new RegExp(`data-value-of="${VALUE.cellDays(i)}"[^>]*>${c.days}<`).test(markup), `cell ${i}'s days`).toBe(true);
    }
    // The run line's "cells N", with what it is behind its hover, read against the facts' `cells` on the run page.
    expect(markup).toContain(`aria-label="Cells: ${o.block.length}"`);
    expect(markup).toMatch(new RegExp(`data-value-of="${VALUE.cells}"[^>]*>(<[^>]*>)*${o.block.length}<`));
  });

  // Regression (T7 r10 p1, looker-first-timer 9 and looker-rules 4, 2026-12-15): the hover said the days were "for the
  // video, and changes nothing in a fight", the line LN207 bars for the fallen, said of the days; what they are for is
  // the mechanic's (ask T7-days-job).
  it("says what a cell's days are and what raises them, and never that they do nothing", () => {
    const [plain, hundred] = [cellTip(BLOCK[0]!), cellTip(BLOCK[1]!)];
    expect(plain.title).toBe("Hall Moth and Office Chair");
    expect(plain.line).toBe("Locked up 4 days. You chalk one on its door for each row of the plan you climb: they are your record of how long it has been in.");
    // Regression (a fresh player on Hard, 2026-12-22, shot 0050): a new cell's 0 said how days are chalked, and not what for.
    for (const t of [plain, hundred, cellTip({ ...BLOCK[0]!, days: 0 }), LOCKED_UP]) expect(t.line).toMatch(/your record/);
    for (const t of [plain, hundred]) expect(t.line).not.toMatch(/changes? nothing|no purpose|does nothing|for the video/i);
    expect(hundred.line).toMatch(/^Locked up 103 days\. A Hundred Days chalked a hundred on its door/);
    // No word of the workshop: a day is said as a day, never as a count, a tally or a row number.
    for (const t of [plain, hundred]) expect(`${t.title} ${t.line}`).not.toMatch(/\btally\b|\bcount\b|\brow \d/);
    // A day is drawn as his chalk up to TALLY_MOST, and as a number after it.
    expect(TALLY_MOST).toBeGreaterThanOrEqual(5);
  });

  it("is drawn only between fights: never on the map opened in a fight, never on a page with nothing shut", () => {
    const m = { ...modelOf(page("board")), obs: { ...page("board"), block: BLOCK }, shown: { ...page("board"), block: BLOCK } };
    const MapDrawer = client.views.drawers["map"]!;
    expect(renderView(PAGES.get("board")!, MapDrawer as never, m)).not.toContain('data-region="block"');
    // His first rows: no door shut yet, so no card and no count.
    const first = renderPage(bare(newRun(game, { seed: seed(1), difficulty: "regular", profile: NEW_PROFILE })));
    expect(first).not.toContain('data-region="block"');
    expect(first).not.toContain('aria-label="Cells:');
  });

  it("fits beside the plan at every size of the grid, the sheet keeping its height, the rest counted on its last chip", () => {
    for (const [w, h] of SIZE_GRID) {
      // The plan's room on the run page: the dress's window less the body's padding (views.tsx `Page`), and a row of
      // choices over it.
      const win = DRESS.frame.window(boxAt(w, h));
      const room = { w: win.w - 32, h: win.h - 32 - 64 };
      const sides = sidesOf(room.w, room.h, 196, 12);
      expect(sides, `${w}x${h}`).toEqual({ key: true, block: true });
      const fit = blockFit(40, room.h);
      expect(fit.shown, `${w}x${h}`).toBeLessThan(40);
      expect(fit.shown).toBeGreaterThan(0);
    }
    expect(blockFit(3, 600).shown).toBe(3);
    expect(BLOCK_W).toBeLessThanOrEqual(196);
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

  // Regression (T7 r10 p1, looker-rules 9, 2026-12-15): he slept at 9B, the next row's scene played, and only then the
  // Rest said its own: the Rest happened first, so it is said first, and the scene after it.
  it("says the Rest first when a scene of the next row plays too, then the scene", () => {
    const base = modelOf(page("fence"));
    const scenes = [{ id: "a3-home", panels: [{ panel: "scene/a3-home", lines: [{ name: "The Grey Man", says: "Is he gone?" }] }] }];
    const withScene = (o: Observation | null) => (o === null ? null : ({ ...o, run: { ...o.run, map: { ...(o.run.map ?? {}), scenes } } } as unknown as Observation));
    const m = { ...base, obs: withScene(base.obs), shown: withScene(base.shown) } as typeof base;
    expect(overOf(m)).toBe("scene");
    expect(overOf({ ...m, rest: { heal: 21, by: "rest" as const } })).toBe("rested");
  });

  it("gives every legal action of a reward with a trophy a control, a Hard fight's, a Stores room's and the opening's three things", () => {
    for (const p of ["eliteRelic", "prizeRelic", "opening"] as const) {
      const m = modelOf(page(p));
      const parts = rewardParts(m);
      expect(parts.trophies.length, p).toBeGreaterThan(0);
      for (const t of parts.trophies) expect(t.k, t.name).not.toBeNull();
      each(parts.trophies.map((t) => t.k), parts.plain, m);
    }
    // A Stores room's trophy may be left: its leave is the one plain button.
    expect(rewardParts(modelOf(page("prizeRelic"))).plain.map((l) => l.action.t)).toEqual(["leaveRelic"]);
  });

  // Regression (the first-timer, T7 r1 p1, 2026-12-11): at the Shop, 128 px wide, the Loud chip left the name too
  // little room: "EVERYBOD / Y BACK IN" and "MEGAPHO / NE". A narrow face off the hand keeps its title bar to its name.
  it("draws a card offered off the hand narrower than a hand card with its whole name", () => {
    const face = { uid: 1, title: "Everybody Back In", text: "Loud 2.", kind: "skill", rarity: "common", art: null, glyph: "loud", cost: 2, upgraded: false } as unknown as Parameters<typeof small>[0];
    expect(small(face, 128).cost).toBeNull();
    expect(small(face, NARROW_FACE).cost).toBe(2);
    const markup = renderPage(PAGES.get("fence")!, 1024, 768);
    const shop = markup.split('data-zone="shop"')[1]!;
    expect(shop).toContain("data-card=");
  });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): I Bet I Can's rules were cut at the foot of its narrow face in the
  // deck drawer and in the Shop's take-out row: no size the shell draws holds them there.
  it("draws a narrow face off the hand with its name and its rules behind its hover, never its rules cut", () => {
    const markup = renderPage(richOf(PAGES.get("fence")!), 1440, 900, OPENED);
    const row = markup.split('data-region="take-out-deck"')[1]!;
    const deck = page("fence").run.deck;
    const hovers = [...row.matchAll(/<span[^>]*data-rules-hover=""[^>]*>/g)].map((m) => m[0]);
    expect(hovers.length).toBe(deck.length);
    for (const c of deck) expect(row).toContain(`data-card="${html(c.name)}`);
    // The face's rules box holds no words: they are the hover's.
    const rules = [...row.matchAll(/data-words="rules"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => m[1]!.replace(/<[^>]+>/g, "").trim());
    expect(rules.filter((r) => r !== "")).toEqual([]);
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
    expect([...markup.matchAll(/data-not-now=""/g)].length).toBe(n + 1);
    const after = markup.split('data-not-now=""')[1]!;
    expect(after.slice(0, after.indexOf("</button>"))).toMatch(/filter:grayscale/);
    // Regression (the looker-rules and the first-timer, T7 r6, 2026-12-12): the shell opens the innermost tooltip under
    // the pointer, and the button inside said only "Not enough prize money.": what each thing does is said there too.
    const buttons = markup.split('data-not-now=""').slice(1).map((x) => x.slice(x.indexOf("<button"), x.indexOf(">", x.indexOf("<button")) + 1));
    const lineOf = (b: string): string => html2text(/data-tip-line="([^"]*)"/.exec(b)?.[1] ?? "");
    expect(buttons.map(lineOf).filter((l) => l === "")).toEqual([]);
    for (const t of parts.trays) for (const x of t.things) if (x.on === "trophy") expect(markup, x.name).toContain(`data-tip-line="${html(`It costs ${t.price} prize money, and you have 0. ${x.text}`)}"`);
    const rich = JSON.parse(JSON.stringify(PAGES.get("fence")!)) as GameState & { run: { gold: number } };
    rich.run.gold = 999;
    expect(renderPage(rich)).not.toContain('data-not-now=""');
  });

  // Regression (the cold read, T7 r10, 2026-12-15): a trophy's name ran into its price in the words a reader takes from
  // its button, "The Old Padlock50", and so did the take-out's, "Take a card out15".
  it("says each price apart from what it buys, in the words its control carries", () => {
    const broke = JSON.parse(JSON.stringify(PAGES.get("fence")!)) as GameState & { run: { gold: number } };
    broke.run.gold = 0;
    // The struck full price is hidden from a reader, who hears it after the price.
    const text = html2text(renderPage(broke).replace(/<s [^>]*aria-hidden="true"[^>]*>.*?<\/s>/g, "").replace(/<[^>]+>/g, ""));
    const parts = shopParts(modelOf(obsOf(broke)));
    for (const t of parts.trays) expect(text).toContain(`${trayName(t)}, ${t.full === undefined ? "for" : "half price, for"} ${t.price}`);
    expect(text).toMatch(/Take a card out, for \d+/);
  });

  // Regression (the looker-screen, T7 r1 p1, 2026-12-11): a forfeit was owed between fights with nothing on any page.
  it("shows a forfeit owed in the bar between fights, and none when nothing is owed", () => {
    const board = PAGES.get("board")!;
    const owing = JSON.parse(JSON.stringify(board)) as GameState & { run: { mech?: Record<string, unknown> } };
    owing.run.mech = { ...(owing.run.mech ?? {}), [DARE]: { owed: [7] } };
    expect(renderPage(owing)).toContain('aria-label="Forfeit owed: 7 health"');
    expect(renderPage(board)).not.toContain("Forfeit owed");
    // Regression (the looker-rules and the first-timer, T7 r5, 2026-12-12): the Stunt Mat takes the first to land at the
    // next fight, and the won ending's bar kept "Forfeit owed: 7 health" for a fight that never comes.
    const owes = (owed: number[], relics: readonly string[] = []) => ({ ...obsOf(board), owed, run: { ...obsOf(board).run, relics: relics.map((r) => ({ relic: r, name: r, text: "" })) } }) as unknown as BeastObs;
    expect(owedNow(owes([7]))).toEqual({ n: 7, line: "A dare was lost as the room cleared. You take 7 at the start of your next fight's first turn." });
    expect(owedNow(owes([7], [trophyId("stunt_mat") as string]))?.n).toBe(0);
    expect(owedNow(owes([7, 9], [trophyId("stunt_mat") as string]))?.n).toBe(9);
    expect(owedNow({ ...owes([7]), screen: { view: "over", result: "won", ending: [] } } as never)).toBeNull();
  });

  // The cards round, 2026-12-22: Last to Leave's better face leaves bars for the next fight.
  it("shows the bars a won dare left for the next fight beside it, and none where none wait or no fight comes", () => {
    const board = PAGES.get("board")!;
    const waiting = JSON.parse(JSON.stringify(board)) as GameState & { run: { mech?: Record<string, unknown> } };
    waiting.run.mech = { ...(waiting.run.mech ?? {}), [DARE]: { owed: [], ahead: 14 } };
    expect(renderPage(waiting)).toContain('aria-label="14 bars for your next fight"');
    expect(renderPage(board)).not.toContain("bars for your next fight");
    expect(aheadNow({ ...obsOf(board), ahead: 14, screen: { view: "over", result: "won", ending: [] } } as never)).toBe(0);
  });

  // 2026-12-23, the coordinator: "NO LINE BEFORE OR AFTER A FIGHT."
  it("says no line of the story over the page after a fight", () => {
    expect(PAGES.get("card")!.run.lastEncounter!.result).toBe("victory");
    expect(renderPage(PAGES.get("card")!)).not.toContain("data-story-line");
  });

  it("gives every legal action of a card reward a control, and skip its own button", () => {
    const m = modelOf(page("card"));
    const parts = rewardParts(m);
    expect(parts.cards.length).toBeGreaterThan(0);
    each(parts.cards.map((c) => c.k), parts.plain, m);
    expect(parts.plain.map((l) => l.action.t)).toEqual(["skipCard"]);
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
  // fight offers, under its caption.
  it("lays five trays in the machine's hatches, two things on each, one price and one control a tray, two with a card only it holds", () => {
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
    expect([...markup.matchAll(/data-own-caption=""/g)].length).toBe(2);
    expect(markup).toContain(`>${html(OWN_SHELF.title)}<`);
    const drawn = markup.split(" data-tray=").slice(1);
    expect(drawn.length).toBe(5);
    for (const [i, t] of trays.entries()) {
      const at = drawn[i]!;
      expect(t.k, trayName(t)).not.toBeNull();
      expect(at.match(/data-action-key="buy[^"]*"/g), trayName(t)).toEqual([`data-action-key="${t.k as string}"`]);
      expect([...at.matchAll(/data-tag=""/g)].length, trayName(t)).toBe(1);
      expect(at, trayName(t)).toContain(`<span>${t.price}</span>`);
      for (const x of t.things) expect(at, thingName(x)).toContain(x.on === "card" ? `data-card="${html(faceOf(x.card, x.uid, o).title)}` : `data-trophy-of="${x.relic}"`);
    }
  });

  // LN538, LN541 (2026-12-19; Spire's shop puts one card on sale): one tray at half price, marked so on the page, its full
  // price struck out before its price, and said so in the words its control carries.
  it("marks the one tray at half price, its full price struck out, and no other", () => {
    const rich = richOf(PAGES.get("fence")!);
    const { trays } = shopParts(modelOf(obsOf(rich)));
    const half = trays.filter((t) => t.full !== undefined);
    expect(half.map((t) => t.price)).toEqual([Math.floor(half[0]!.full! / 2)]);
    const markup = renderPage(rich);
    expect([...markup.matchAll(/data-half-price=""/g)].length).toBe(1);
    expect(markup).toContain(`>${HALF_PRICE}<`);
    expect([...markup.matchAll(/<s data-full-price=""[^>]*>(\d+)<\/s>/g)].map((m) => Number(m[1]))).toEqual([half[0]!.full]);
    // What a reader takes from it: the struck price is drawn for the eye alone.
    const text = html2text(markup.replace(/<s [^>]*aria-hidden="true"[^>]*>\d+<\/s>/g, "").replace(/<[^>]+>/g, ""));
    expect(text).toContain(`${trayName(half[0]!)}, half price, for ${half[0]!.price}, not ${half[0]!.full}`);
    // Bought, the tray stands empty and marked sold, and nothing on the page is at half price.
    const sold = JSON.parse(JSON.stringify(rich)) as GameState;
    if (sold.screen.screen !== "fence") throw new Error("not the shop");
    for (const t of [...sold.screen.stock.relics, ...sold.screen.stock.secondShelf!]) if (t.full !== undefined) t.sold = true;
    const after = renderPage(sold);
    expect(after).not.toContain("data-half-price");
    expect([...after.matchAll(/data-sold=""/g)].length).toBe(1);
  });

  // LN538, LN541 (2026-12-19): every tray stands with its price whether or not he can pay it; one out of reach has lost
  // its colours and says what it costs and what he has, and what its trophy does.
  it("tells a tray he can pay for from one he cannot at a glance, and says what that one costs and what he has", () => {
    const fence = PAGES.get("fence")!;
    const prices = shopParts(modelOf(obsOf(fence))).trays.map((t) => t.price).sort((a, b) => a - b);
    const gold = prices[2]!;
    const at = { ...fence, run: { ...fence.run, gold } } as GameState;
    const { trays } = shopParts(modelOf(obsOf(at)));
    const markup = renderPage(at);
    const drawn = markup.split(" data-tray=").slice(1);
    for (const [i, t] of trays.entries()) {
      const mine = drawn[i]!.slice(0, 200 + drawn[i]!.indexOf("<button"));
      expect(t.k === null, trayName(t)).toBe(t.price > gold);
      expect(mine.includes('data-short=""'), trayName(t)).toBe(t.price > gold);
      expect(drawn[i]!.includes("grayscale"), trayName(t)).toBe(t.price > gold);
      if (t.price <= gold) continue;
      const short = `It costs ${t.price} prize money, and you have ${gold}.`;
      expect(markup, trayName(t)).toContain(`data-tip="${html(trayName(t))}" data-tip-line="${html(short)}"`);
      for (const x of t.things) if (x.on === "trophy") expect(markup, x.name).toContain(`data-tip-line="${html(`${short} ${x.text}`)}"`);
    }
    expect(trays.some((t) => t.k === null)).toBe(true);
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
    // Each card of the deck that can go is picked by its own control.
    expect(picks(markup)).toEqual(taken(parts));
    // A removal's gesture opens the deck by the Shop's offer, picks its card, then presses the take-out control, which then
    // carries its key (gestures.tsx); never a single click on the card.
    for (const l of m.legal.filter((x) => x.action.t === "removeCard")) {
      const uid = (l.action as { card: number }).card;
      expect(gestures(l, m.obs!)).toEqual({ kind: "click", at: `[data-action-key="${l.key as string}"]`, via: [`[data-control="${TAKE_OUT.open}"]`, `[data-control="${TAKE_OUT.pick(uid)}"]`] });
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
    expect(picks(open)).toEqual(taken(parts));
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

  // LN539: the offer says why it cannot be opened, and once used, which card went.
  it("says on the take-out offer why it is shut, out of reach or with no card that can go, and once used which card went", () => {
    const fence = PAGES.get("fence")!;
    const o = obsOf(fence);
    if (o.screen.view !== "fence") throw new Error("not the shop");
    const price = o.screen.removalPrice;
    const broke = { ...fence, run: { ...fence.run, gold: price - 1 } };
    const parts = shopParts(modelOf(obsOf(broke)));
    expect(takeOutOffer(obsOf(broke).screen as typeof o.screen, parts, price - 1)).toBe("short");
    const shortPage = renderPage(broke, 1440, 900, OPENED);
    expect(shortPage).toContain('data-take-out="short"');
    // Pressed while out of reach, nothing opens.
    expect(shortPage).not.toContain('data-region="take-out"');
    expect(/<button[^>]*data-control="take-out-open"[^>]*>/.exec(shortPage)?.[0]).toMatch(/\sdisabled=""/);
    expect(takeOutOfferTip("short", price, price - 1).line).toBe(`It costs ${price} prize money, and you have ${price - 1}. One card of your deck goes out for good.`);
    expect(takeOutOffer(o.screen, { remove: parts.remove.map((r) => ({ ...r, k: null })) }, 999)).toBe("none");
    expect(takeOutOfferTip("none", price, 999).line).toMatch(/^No card in your deck/);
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
    // Why stands behind the face itself, the innermost thing pointed at, after what the card does.
    const whys = grey.map((x) => html2text(/data-tip-line="([^"]*)"[^>]*data-rules-hover/.exec(x)?.[1] ?? ""));
    for (const [i, r] of kept.entries()) expect(whys[i], r.card.name).toBe(`${faceOf(r.card, r.uid, o).text} ${keptWhy(r.card, r.k, anyOut)}`);
    expect(markup).toContain(`>${html(TAKE_OUT_WORDS.stays)}<`);
  });

  it("gives every legal action of Ruth's page a control", () => {
    const m = modelOf(page("study"));
    const parts = studyParts(m);
    expect(parts.cards.length).toBeGreaterThan(0);
    each(parts.cards.map((c) => c.k), parts.plain, m);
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
    expect(markup).toContain(">Take one card out of your deck<");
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
  // "was"; the reward pages had no heading; the Stores read as the last fight's bonus.
  it("heads each page between fights by what it offers, and says on Ruth's page what each card is now", () => {
    expect(rewardHeading(page("card"))?.words).toBe("Pick a card");
    expect(rewardHeading(page("eliteRelic"))?.words).toBe("Pick a trophy");
    const stores = page("prizeRelic");
    const offered = stores.screen.view === "reward" ? stores.screen.choice.options.length : 0;
    expect(rewardHeading(stores)?.words).toBe(offered === 1 ? "The Stores: a trophy" : "The Stores: pick a trophy");
    // Regression (the looker-rules, T7 r4, 2026-12-12): "The Stores: pick a trophy" over one trophy.
    const one = { ...stores, screen: { ...stores.screen, choice: { choice: "prizeRelic", options: [{ relic: "x", name: "x", text: "" }] } } } as never;
    expect(rewardHeading(one)?.words).toBe("The Stores: a trophy");
    const two = { ...stores, screen: { ...stores.screen, choice: { choice: "eliteRelic", options: [{ relic: "x", name: "x", text: "" }, { relic: "y", name: "y", text: "" }] } } } as never;
    expect(rewardHeading(two)?.words).toBe("Pick a trophy");
    const study = PAGES.get("study")!;
    const o = page("study");
    const parts = studyParts(modelOf(o));
    for (const c of parts.cards) expect(nowOf(o, c.uid)!.title, String(c.uid)).toBe(o.run.deck.find((d) => d.uid === c.uid)!.name);
    const markup = renderPage(study);
    expect(markup).toContain(`>${studyHeading(game.content.economy.studyUpgrades, game.content.economy.studyUpgrades)}<`);
    expect(markup.split("data-was=").length - 1).toBe(parts.cards.length);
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

  // Regression (T7 r4, 2026-12-12): the looker-screen's shelf dropped 180 px when the take-out row went. Since LN539 his
  // deck is drawn only once her take-out offer is pressed, over her page, so no buy and no take-out moves her wares.
  it("stands the shop from its top", () => {
    expect(SHOP_BODY.justifyContent).toBe("flex-start");
    const fence = PAGES.get("fence")!;
    const html0 = renderPage(fence, 1024, 768);
    expect(html0).toMatch(/data-region="fence"[^>]*justify-content:flex-start/);
  });

  // Regression (the resize sweep, T7 r10, 2026-12-14): dragging the window across the width where the Shop's deck row takes a
  // card more or fewer moved LEAVE 141 to 169 px in one frame (screen.resize-sweep, B5.13-resize). Every control that
  // moves on from a page between fights stands in a row the shell glides on such a step (ui/glide.ts `[data-glide] > *`).
  it("glides LEAVE and SKIP to their places when the window crosses a step, never jumps them", () => {
    for (const p of ["fence", "card"] as const) {
      const markup = renderPage(PAGES.get(p)!, 1024, 768);
      const moveOns = [...markup.matchAll(/<button\b[^>]*data-move-on="([^"]+)"/g)].map((m) => m[1]);
      expect(`${p}: ${moveOns.length}`).not.toBe(`${p}: 0`);
      const glided = [...markup.matchAll(/<div[^>]*data-glide=""[^>]*>(?:<span[^>]*>(?:(?!<\/span>)[\s\S])*<\/span>)*<button\b[^>]*data-move-on="([^"]+)"/g)].map((m) => m[1]);
      expect(`${p}: ${glided.join(" ")}`).toBe(`${p}: ${moveOns.join(" ")}`);
    }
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

  // Regression (G2 r1 p1, the looker-screen, 2026-12-17): at 1280 by 800 the Shop's deck row laid twelve cards and left Lean In
  // Hard alone under them.
  it("lays a row of cards as evenly as its count lets it, no card alone under a full row", () => {
    expect(evenRow(13, 12)).toBe(7);
    expect(evenRow(12, 12)).toBe(12);
    expect(evenRow(25, 12)).toBe(9);
    expect(evenRow(3, 12)).toBe(3);
    expect(evenRow(0, 12)).toBe(0);
    for (let n = 1; n <= 40; n++)
      for (const most of [1, 5, 7, 12, 13]) {
        const per = evenRow(n, most);
        const rows = Math.ceil(n / per);
        expect(per, `${n} in ${most}`).toBeLessThanOrEqual(most);
        expect(rows, `${n} in ${most}`).toBe(Math.ceil(n / most));
        // The last row is short of the others by fewer cards than there are rows above it.
        if (rows > 1) expect(per - (n - (rows - 1) * per), `${n} in ${most}`).toBeLessThan(rows);
      }
  });

  it("lays any deck the shop shows inside the room it has, never wider than asked", () => {
    for (const n of [1, 10, 20, 30, 40]) {
      const f = fitCards(n, 972, 373, 96);
      const rows = Math.ceil(n / f.perRow);
      expect(f.w).toBeLessThanOrEqual(96);
      expect(f.perRow * (f.w + 8) - 8).toBeLessThanOrEqual(972);
      expect(rows * f.h + (rows - 1) * 8, `${n} cards`).toBeLessThanOrEqual(373);
    }
  });

  // The deck drawer's fifth row ran past the window's foot at 1024 by 768 (screen.clipping, the integrator 2026-12-11).
  it("stands a whole deck in the deck drawer's column at every height of the grid", () => {
    for (const [, h] of SIZE_GRID)
      for (const n of [10, 17, 30]) {
        const f = deckFit(n, h);
        const rows = Math.ceil(n / f.perRow);
        expect(f.perRow * (f.w + 6) - 6, `${n} at ${h}`).toBeLessThanOrEqual(320);
        // Whole in the column, or as small as a face is read at, and the drawer scrolls.
        if (f.w > DECK_LEAST) expect(rows * f.h + (rows - 1) * 6, `${n} at ${h}`).toBeLessThanOrEqual(Math.max(240, h - DECK_HEAD));
        expect(f.w, `${n} at ${h}`).toBeGreaterThanOrEqual(DECK_LEAST);
      }
  });

  // Regression (the looker-screen, T7 r2, 2026-12-11): the starter's twenty faces stood at 72 px in the deck drawer at
  // 1024 by 768, where "EVERYBODY" broke mid-word.
  it("shows each card of the deck once in the drawer, with its copies, at a face wide enough for its name", () => {
    const deck = page("board").run.deck;
    const groups = deckGroups(deck);
    expect(groups.reduce((a, g) => a + g.n, 0)).toBe(deck.length);
    expect(new Set(groups.map((g) => `${g.card.card}:${g.card.tier}`)).size).toBe(groups.length);
    expect(groups.length).toBeLessThan(deck.length);
    for (const [, h] of SIZE_GRID) expect(deckFit(groups.length, h).w, `at ${h}`).toBeGreaterThanOrEqual(96);
  });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): a scene dropped the Beast's name from his lines, so "I told him
  // to go first." read as nobody's, or as the one beside him's; the intro and the fight's captions name him.
  it("names the Beast on his own lines in a scene and at the ending, as every other speaker is named", () => {
    const o = { run: { map: { scenes: [{ id: "a3-home", panels: [{ panel: "scene/a3-home", lines: [{ name: "The Grey Man", says: "Is he gone?" }, { name: "the Beast", says: "No. I live here.", narrated: true }] }] }] } } } as unknown as Observation;
    expect(scenePictures(o)[0]!.lines).toEqual([
      { by: "The Grey Man", text: "Is he gone?" },
      { by: "The Beast", text: "No. I live here." },
    ]);
    expect(endingLines(false).at(-1)!.by).toBe("The Beast");
    expect(endingLines(true)[0]!.by).toBe("The Beast");
    expect(endingLines(false).slice(0, -1).every((l) => l.by === null)).toBe(true);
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

  it("ends on the story's own words: the Site's report and his line when lost", () => {
    const said = new Map((story.strings ?? []).map((x) => [x.path, x.text] as const));
    // Lost: the report a sentence a line, each within a line's twelve words (screen.dress), and his line.
    const lost = endingLines(false).map((l) => l.text);
    const words = (s: string) => s.toLowerCase().replace(/[^a-z' ]/g, "").split(" ").filter((w) => w !== "" && w !== "and");
    expect(words(lost.slice(0, -1).join(" "))).toEqual(words(said.get("loss/report")!));
    expect(lost.at(-1)).toBe(said.get("loss/line"));
    for (const l of lost) expect(l.split(" ").length, l).toBeLessThanOrEqual(CAPTION_WORDS);
    // Won: Act 1's close as the bible writes it, line by line.
    const close = story.scenes.find((x) => x.key === "a1-close")!;
    expect(endingLines(true).map((l) => l.text)).toEqual(close.lines!.map((l) => l.text));
    expect(endingLines(true).map((l) => l.by)).toEqual(["The Beast", "Ruth", "The Thing from the Bottom", "The Beast"]);
  });
});

// Regression (the looker-screen, T7 r3, 2026-12-12): opened mid-fight, the map drawer drew the room being fought with
// the cleared tally before the fight was won.
describe("the map drawer in a fight", () => {
  it("marks the room being fought as where he is, not as cleared, and every room he won as cleared", () => {
    const board = PAGES.get("board")!;
    const o = obsOf(board);
    const go = o.legal.find((l) => l.action.t === "travel" && o.run.map?.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind === "fight");
    expect(go).toBeDefined();
    const r = step(gameForRun(game, board.run), board, go!.action);
    expect(r.ok).toBe(true);
    const inner = (r as { state: GameState }).state;
    expect(inner.screen.screen).toBe("encounter");
    const at = observe(gameForRun(game, inner.run), inner).run.map!.at!;
    const MapDrawer = client.views.drawers["map"]!;
    const markup = renderView(inner, MapDrawer as never, modelOf(obsOf(inner)));
    expect(markup).toContain(`data-stop="${at}"`);
    expect(markup).not.toContain(`data-chalk="cleared" data-chalk-of="${at}"`);
    // On the plan between fights, the room he came from is cleared.
    const before = o.run.map!.at;
    if (before !== null) expect(renderPage(board)).toContain(`data-chalk="cleared" data-chalk-of="${before}"`);
  });
});
