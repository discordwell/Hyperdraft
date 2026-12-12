// Beast's pages between fights (grid.tsx, behind.ts, views.tsx): the run on the Site's plan has a stop for each way on
// and draws every kind by a glyph of the client's own; a Hard room walked past is marked and counted; each stop's words
// are the game's (prize money, a trophy) and true to the core's numbers; and every legal action of the reward (a
// trophy's too), the shop and Ruth's page has a control. Each page's model is built from the pack's own run, played by
// the sim's expert (a greedy player loses the first fight), as the contract types it (shape.tsx `BeastObs`).

import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, UNKNOWN_STOP, gameForRun, legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { CAPTION_WORDS } from "../../../../packages/shell/src/page.ts";
import { makeBot, parseFlags, publicModel } from "../../../../packages/sim/src/index.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { behindCount, behindOf, behindTip, moreAhead } from "../behind.ts";
import { roomLine } from "../grid.tsx";
import { KEY_ROW_CHARS, KEY_WORDS, PLAN_COLS, PLAN_ROWS, corridorWidths, corridorsOf, courseNow, titleBlockOf, keyKinds, keyMarks, layerOf, mapGlyphs, planKey, planOf, plotCourse, reachOf, roomState, sheetOf, stopSays, unknownSays } from "../grid.tsx";
import type { BeastObs, Model, Shape } from "../shape.tsx";
import { GLYPHS } from "../shape.tsx";
import { NARROW_FACE, SHOP_BODY, takenOutWords, takeOutTip, SHOP_HEADING, deckFit, shopDeckSize, deckGroups, endingLines, fitCards, owedNow, rewardHeading, rewardParts, route, TAKE_TIP, wasOf, scenePictures, shopParts, small, studyParts, takeOutKey, viewsOf } from "../views.tsx";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import { gestures } from "../gestures.tsx";
import { DROP } from "../shape.tsx";
import { faceOf, loudFace } from "../table.tsx";
import type { BeastState } from "../shape.tsx";
import { FIGHT_CLOSES, closing } from "../dress.tsx";
import { loudFoot } from "../fight.tsx";
import { DARE } from "../../mechanics/types.ts";

const html2text = (x: string): string => x.replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const html = (x: string): string => x.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");
import { SIZE_GRID } from "../../../../harness/targets.ts";

/** The pack's observation as the client's engine gives it off a fight: the door held, no turn. */
const obsOf = (s: GameState): BeastObs => ({ ...observe(gameForRun(game, s.run), s), door: "hold", turn: null, inCells: 0, wonLast: null, owed: [] });
const legalOf = (o: Observation): Legal<Shape>[] => o.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: l.action }));
const modelOf = (o: BeastObs): Model => ({ obs: o, shown: o, view: null, legal: legalOf(o), aim: null, rest: null, scene: 0, shell: {} as ShellState });
const keysOf = (xs: readonly (ActionKey | null)[]): string[] => xs.map((k) => k as string).sort();

/** A store holding a run's state, as the shell's. */
function storeOf(inner: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner: JSON.parse(JSON.stringify(inner)) as GameState, door: "hold" } as BeastState);
  return store;
}

function boxAt(w: number, h: number): DesignBox {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box as DesignBox;
}

/** A run's state drawn as the shell draws it, at a size of the grid. */
function renderPage(inner: GameState, w = 1440, h = 900): string {
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(inner) as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(w, h) })));
}

/** A page the run came to, by what it is. */
type Seen = "board" | "card" | "eliteRelic" | "prizeRelic" | "fence" | "study" | "walkedHard" | "boss";

/**
 * Seeds' runs played by the sim's expert on Regular, taking each kind of stop it has not taken yet where the plan
 * offers one, until every page of `want` has been met: the first state of each.
 */
function pagesOf(want: readonly Seen[]): ReadonlyMap<Seen, GameState> {
  const found = new Map<Seen, GameState>();
  const spec = parseFlags(["--skill", "expert", "--game", "beast"]).spec;
  for (let n = 1; n <= 16 && want.some((w) => !found.has(w)); n++) {
    const bot = makeBot(game, spec);
    bot.reset();
    let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    const taken = new Set<string>();
    for (let i = 0; i < 600 && s.screen.screen !== "over"; i++) {
      const g = gameForRun(game, s.run);
      const o = observe(g, s);
      const v = o.screen.view;
      const seen: Seen | null = v === "reward" ? o.screen.choice.choice === "card" ? "card" : o.screen.choice.choice === "eliteRelic" || o.screen.choice.choice === "bossRelic" ? "eliteRelic" : "prizeRelic" : v === "board" || v === "fence" || v === "study" ? v : null;
      if (seen !== null && !found.has(seen)) found.set(seen, s);
      if (v === "board" && !found.has("walkedHard") && o.run.map?.stops.some((x) => x.kind === "hard" && x.been === "passed")) found.set("walkedHard", s);
      if (v === "encounter" && !found.has("boss") && o.run.map?.stops.some((x) => x.kind === LAST_STOP && x.been === "taken")) found.set("boss", s);
      const travel = o.legal.flatMap((l) => (l.action.t === "travel" ? [{ l, kind: o.run.map?.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind ?? "" }] : []));
      const fresh = travel.find((t) => ["stores", "shop", "page", "hard"].includes(t.kind) && !taken.has(t.kind));
      const key = fresh !== undefined ? fresh.l.key : bot.decide(o, publicModel(g, s)).key;
      if (fresh !== undefined) taken.add(fresh.kind);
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

const PAGES = pagesOf(["board", "card", "eliteRelic", "prizeRelic", "fence", "study", "walkedHard", "boss"]);
const page = (p: Seen): BeastObs => obsOf(PAGES.get(p)!);

describe("the hard rooms walked past, in the bar", () => {
  // Regression (the looker-screen, T7 r4, 2026-12-12): after the run was won, the tip said what got out "is waiting further on".
  // Regression (the looker-rules, T7 r5, 2026-12-12): on the run's last fight, the Counting Man's, it still said so.
  it("says what got out waits further on while a fight is to come, and only that it got out at the last fight and after", () => {
    expect(moreAhead(game, page("board"))).toBe(true);
    expect(moreAhead(game, page("boss"))).toBe(false);
    expect(moreAhead(game, { ...page("board"), screen: { view: "over", result: "won", ending: [] } } as never)).toBe(false);
    expect(behindTip(2, moreAhead(game, page("board"))).line).toBe("What was in them got out, and is waiting further on.");
    expect(behindTip(1, moreAhead(game, page("boss"))).line).toBe("What was in it got out.");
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
    // The guards' marks by what a room does (packet section 4): the spine's rooms are fights, the Unknown a question mark.
    expect([glyphs["fight"], glyphs["hard"], glyphs["odd"], glyphs["open"], glyphs["post"], glyphs[LAST_STOP], glyphs[UNKNOWN_STOP]]).toEqual(["fight", "hard", "unknown", "fight", "fight", "boss", "unknown"]);
  });

  it("marks a Hard room walked past and counts it in the bar, though no fight of the act reads its flag yet", () => {
    const o = page("walkedHard");
    const walked = o.run.map!.stops.filter((s) => s.kind === "hard" && s.been === "passed");
    expect(walked.length).toBeGreaterThan(0);
    const plan = planOf(o)!;
    for (const s of walked) {
      const drawn = plan.stops.find((x) => x.id === s.id)!;
      expect(drawn.left?.says, s.id).toBe("Walked past. What was in it is loose up ahead now.");
    }
    // Only the walked-past rooms whose flag the run holds; a room he stood in is never marked.
    for (const s of plan.stops.filter((x) => x.left !== undefined)) expect(s.been).toBe("passed");
    expect(behindCount(game, o)).toBe(behindOf(game, o).left.length);
    expect(behindCount(game, o)).toBeGreaterThanOrEqual(walked.length);
    // The template's rule marked nothing here: none of the act's fights reads a Hard room's flag.
    expect(Object.values(behindOf(game, o).why).every((w) => w === "named")).toBe(true);
  });

  it("says what each stop ahead holds and pays in the game's words, with the core's numbers", () => {
    const o = page("board");
    const plan = planOf(o)!;
    for (const s of plan.stops) {
      expect(s.says ?? "", s.id).not.toMatch(/\bgold\b|\brelic\b|\b0 /);
      if (s.been !== undefined) expect(s.says, s.id).toBe("");
    }
    const ahead = (kind: string) => plan.stops.filter((s) => s.kind === kind && s.been === undefined);
    for (const s of ahead("hard")) expect(s.says).toBe("win a trophy and a card");
    for (const s of ahead("fight")) expect(s.says).toBe("win a card");
    for (const s of ahead(UNKNOWN_STOP)) expect(s.says).toBe(unknownSays());
    // A Rest's heal and a Read's cards are the core's own numbers (its words: "heal 21 at most", "make 1 cards better").
    const core = new Map(o.run.map!.stops.map((s) => [s.id, s.says] as const));
    for (const s of ahead("rest")) expect(s.says).toContain(/\d+/.exec(core.get(s.id)!)![0]);
    for (const s of ahead("page")) expect(s.says).toBe(`make ${["no", "one", "two", "three"][Number(/\d+/.exec(core.get(s.id)!)![0])]} of your cards better`);
    expect(stopSays(o, { id: "x", kind: LAST_STOP })).toBe("the last fight; win it and the run is won");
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
    const corridors = tags.map((t, i) => [t, i] as const).filter(([t]) => t.includes("data-corridor=\""));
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
    // The key stands beside the plan once no scene plays over it.
    const bare = (x: GameState): GameState => {
      const c = JSON.parse(JSON.stringify(x)) as GameState;
      if (c.run.map !== undefined) delete (c.run.map as { scenes?: unknown }).scenes;
      return c;
    };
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
  });

  it("says what an Unknown room may hold, from the act's own Unknown rooms", () => {
    expect(unknownSays()).toMatch(/^a fight with (one|two|three)( or (two|three|four))? things? in it; you find out which when you get there$/);
  });
});

describe("the pages between fights", () => {
  /** Every legal action of the page has exactly one control: its own part, or a plain button. */
  const each = (drawn: readonly (ActionKey | null)[], plain: readonly Legal<Shape>[], m: Model) => {
    const keys = [...drawn.filter((k) => k !== null), ...plain.map((l) => l.key)];
    expect(keysOf(keys)).toEqual(keysOf(m.legal.map((l) => l.key)));
    expect(new Set(keys).size).toBe(keys.length);
  };

  // Regression (the looker-screen, T7 r1 p1, 2026-12-11): the core went on through a one-way Rest to the Stores, and the
  // Stores' page said nothing of the 21 health it healed.
  it("says on a reward or Nan's hatch what a Rest passed on the way there healed", () => {
    for (const p of ["prizeRelic", "fence"] as const) {
      const m = { ...modelOf(page(p)), rest: { heal: 21 } };
      const views = viewsOf(null);
      const View = p === "fence" ? views.services["fence"]! : views.reward;
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(PAGES.get(p)!) as unknown as Store<GameShape> }, createElement(View, { model: m, send: () => {}, box: boxAt(1440, 900) } as never)));
      expect(markup, p).toContain('data-rested="21"');
    }
  });

  it("shows a Rest just slept on the run page, where the plan's map is declared", () => {
    // The shell declares the act's map on the run page alone (hooks.ts facts); a page of its own that drew the plan's
    // rooms would fail screen.map-undeclared.
    const m = { ...modelOf(page("board")), rest: { heal: 13 } };
    expect(route(m)).toEqual({ view: "run" });
    expect(viewsOf(null).rest).toBeNull();
    expect(layerOf(m).map).toBeDefined();
  });

  it("gives every legal action of a reward with a trophy a control, a Hard fight's and a Stores room's", () => {
    for (const p of ["eliteRelic", "prizeRelic"] as const) {
      const m = modelOf(page(p));
      const parts = rewardParts(m);
      expect(parts.trophies.length, p).toBeGreaterThan(0);
      for (const t of parts.trophies) expect(t.k, t.name).not.toBeNull();
      each(parts.trophies.map((t) => t.k), parts.plain, m);
    }
    // A Stores room's trophy may be left: its leave is the one plain button.
    expect(rewardParts(modelOf(page("prizeRelic"))).plain.map((l) => l.action.t)).toEqual(["leaveRelic"]);
  });

  // Regression (the first-timer, T7 r1 p1, 2026-12-11): in Nan's hatch, 128 px wide, the Loud chip left the name too
  // little room: "EVERYBOD / Y BACK IN" and "MEGAPHO / NE". A narrow face off the hand keeps its title bar to its name.
  // Regression (the looker-screen, T7 r5, 2026-12-12): it then wore no Loud chip at all, on the Read page at 1024 by 768
  // nor anywhere on And the Prize Is...; its chip stands off the title, over the picture.
  it("draws a card for sale with its whole name, and a narrow face's Loud chip off its title", () => {
    const markup = renderPage(PAGES.get("fence")!, 1024, 768);
    const shop = markup.split('data-zone="shop"')[1]!.split('data-region="options"')[0]!;
    expect(shop).toContain("data-card=");
    const bars = [...shop.matchAll(/class="card-bar"[\s\S]*?<\/div>/g)].map((m) => m[0]);
    expect(bars.length).toBeGreaterThan(0);
    for (const b of bars) expect(b).not.toMatch(/data-loud=/);
    const loud = shopParts(modelOf(obsOf(PAGES.get("fence")!))).cards.filter((c) => faceOf(c.card, c.uid, obsOf(PAGES.get("fence")!)).loud !== null);
    expect([...shop.matchAll(/data-narrow-loud=""/g)].length).toBe(loud.length);
    // A title too long to share its bar with the chip: the chip off its title, at any width.
    const prize = { uid: 1, title: "And the Prize Is...", text: "Loud 1.", kind: "skill", rarity: "common", art: null, glyph: "loud", cost: null, loud: 1, upgraded: false } as const;
    expect(loudFace(prize).cost).toBe(1);
    const face = { uid: 1, title: "Everybody Back In", text: "Loud 2.", kind: "skill", rarity: "common", art: null, glyph: "loud", cost: 2, upgraded: false } as unknown as Parameters<typeof small>[0];
    expect(small(face, 128).cost).toBeNull();
    expect(small(face, NARROW_FACE).cost).toBe(2);
  });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): I Bet I Can's rules were cut at the foot of its narrow face in the
  // deck drawer and in Nan's take-out row: no size the shell draws holds them there.
  it("draws a narrow face off the hand with its name and its rules behind its hover, never its rules cut", () => {
    const markup = renderPage(PAGES.get("fence")!);
    const row = markup.split('data-zone="remove"')[1]!;
    const deck = page("fence").run.deck;
    const hovers = [...row.matchAll(/<span[^>]*data-rules-hover=""[^>]*>/g)].map((m) => m[0]);
    expect(hovers.length).toBe(deck.length);
    for (const c of deck) expect(row).toContain(`data-card="${html(c.name)}`);
    // The face's rules box holds no words: they are the hover's.
    const rules = [...row.matchAll(/data-words="rules"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => m[1]!.replace(/<[^>]+>/g, "").trim());
    expect(rules.filter((r) => r !== "")).toEqual([]);
  });

  // Regression (the looker-rules, T7 r6, 2026-12-12): on the 84 px faces of the hatch's deck row at 1024 by 768 the
  // off-title Loud chip covered the right half of each glyph and ran past the picture's right edge. A face whose rules are
  // its hover's stands the chip at its foot, centred, in the room its rules leave empty.
  it("stands a rules-less small face's Loud chip at its foot, clear of its glyph", () => {
    const markup = renderPage(PAGES.get("fence")!, 1024, 768);
    const row = markup.split('data-zone="remove"')[1]!;
    const chips = [...row.matchAll(/data-narrow-loud=""[^>]*style="([^"]*)"/g)].map((m) => m[1]!);
    expect(chips.length).toBeGreaterThan(0);
    const faces = [...row.matchAll(/data-loud-off=""[^>]*style="[^"]*height:(\d+)px/g)].map((m) => Number(m[1]));
    for (const [i, c] of chips.entries()) {
      expect(c).toContain("left:50%");
      expect(Number(/top:(\d+)px/.exec(c)?.[1])).toBe(loudFoot(faces[i]!));
    }
  });

  // Regression (the first-timer, T7 r1 p1, 2026-12-11): a card he could not afford looked like one he could, and a click
  // on it did nothing and said nothing.
  it("fades a card for sale he cannot afford, with why behind its hover, and leaves one he can as it is", () => {
    const broke = JSON.parse(JSON.stringify(PAGES.get("fence")!)) as GameState & { run: { gold: number } };
    broke.run.gold = 0;
    const markup = renderPage(broke);
    const parts = shopParts(modelOf(obsOf(broke)));
    const n = parts.cards.filter((c) => !c.sold).length;
    expect(n).toBeGreaterThan(0);
    // A trophy he cannot afford says why too (the first-timer, T7 r2, 2026-12-11).
    const t = parts.trophies.filter((x) => !x.sold).length;
    expect([...markup.matchAll(/data-not-now=""/g)].length).toBe(n + t);
    // The shell's tooltip carries its line as an attribute too (ATTR.tipLine, harness HU-c), between the two.
    for (const x of parts.trophies.filter((y) => !y.sold)) expect(markup).toMatch(new RegExp(`data-tip="${html(`${x.name}: ${x.price} prize money`).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*data-not-now=""`));
    const after = markup.split('data-not-now=""')[1]!;
    expect(after.slice(0, after.indexOf("</button>"))).toMatch(/<button[^>]*opacity:0.5/);
    // Regression (the looker-rules and the first-timer, T7 r6, 2026-12-12): the shell opens the innermost tooltip under
    // the pointer, and the button inside said only "Not enough prize money.": what each thing does is said there too.
    const buttons = markup.split('data-not-now=""').slice(1).map((x) => x.slice(x.indexOf("<button"), x.indexOf(">", x.indexOf("<button")) + 1));
    const lineOf = (b: string): string => html2text(/data-tip-line="([^"]*)"/.exec(b)?.[1] ?? "");
    for (const x of parts.trophies.filter((y) => !y.sold)) expect(buttons.map(lineOf)).toContain(`Not enough prize money. ${x.text}`);
    const sale = parts.cards.filter((c) => !c.sold);
    for (const c of sale) expect(buttons.map(lineOf).some((l) => l.startsWith("Not enough prize money.") && l.length > "Not enough prize money.".length + 2)).toBe(true);
    expect(buttons.map(lineOf).filter((l) => l === "Not enough prize money." || l === "")).toEqual([]);
    const rich = JSON.parse(JSON.stringify(PAGES.get("fence")!)) as GameState & { run: { gold: number } };
    rich.run.gold = 999;
    expect(renderPage(rich)).not.toContain('data-not-now=""');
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
    // Regression (the looker-screen, T7 r6, 2026-12-12): with the Stunt Mat and one forfeit owed, the bar read "Forfeit
    // owed: 0 health". Nothing to pay stands nowhere.
    const matOwing = JSON.parse(JSON.stringify(owing)) as { run: { relics: string[] } };
    matOwing.run.relics = [...matOwing.run.relics, trophyId("stunt_mat") as string];
    expect(renderPage(matOwing as unknown as GameState)).not.toContain("Forfeit owed");
  });

  // Regression (the looker-rules, T7 r1 p1, 2026-12-11): no fight's way out was ever on the screen.
  it("says the way out of the fight just won over its reward page", () => {
    const won = PAGES.get("card")!;
    const last = won.run.lastEncounter!;
    expect(last.result).toBe("victory");
    const close = FIGHT_CLOSES.get(last.case as string);
    expect(close, last.case).toBeDefined();
    const markup = renderPage(won);
    // Said whole, in one line by its speaker: cut in two captions, its first half read as a line of its own (the cold read).
    expect(markup).toContain(`>${html(close!.map((l) => l.text).join(" "))}<`);
    expect(markup).toContain("data-story-line");
  });

  it("gives every legal action of a card reward a control, and skip its own button", () => {
    const m = modelOf(page("card"));
    const parts = rewardParts(m);
    expect(parts.cards.length).toBeGreaterThan(0);
    each(parts.cards.map((c) => c.k), parts.plain, m);
    expect(parts.plain.map((l) => l.action.t)).toEqual(["skipCard"]);
  });

  it("gives every legal action of the shop a control: its cards, its trophies, each card she would take out, and leaving", () => {
    const m = modelOf(page("fence"));
    const parts = shopParts(m);
    expect(parts.trophies.length).toBeGreaterThan(0);
    each([...parts.cards.map((c) => c.k), ...parts.trophies.map((t) => t.k), ...parts.remove.map((r) => r.k)], parts.plain, m);
    expect(parts.plain.map((l) => l.action.t)).toEqual(["leaveFence"]);
    if (parts.removal !== null) expect(parts.remove.length).toBe(m.obs!.run.deck.length);
  });

  // Regression (the first-timer, T7 r1 p1, 2026-12-11): each card of the deck in Nan's hatch was the button that took
  // it out, so one click to look at a card deleted it.
  it("takes a card of the deck out only once it is picked, or dragged onto the take-out control; no single click does", () => {
    const m = modelOf(page("fence"));
    const parts = shopParts(m);
    expect(parts.removal).not.toBeNull();
    const markup = renderPage(PAGES.get("fence")!);
    const removals = new Set(parts.remove.map((r) => r.k as string));
    // No control on the page sends a removal before a card is picked: the take-out control waits, empty.
    const keysOnPage = [...markup.matchAll(/data-action-key="([^"]+)"/g)].map((x) => x[1]!);
    expect(keysOnPage.filter((k) => removals.has(k))).toEqual([]);
    expect(markup).toMatch(new RegExp(`<button[^>]*data-drop="${DROP.takeOut}"[^>]*disabled`));
    // Each card of the deck is picked by its own control, and the take-out control then sends that card's removal.
    expect([...markup.matchAll(/data-control="pick-out:(\d+)"/g)].map((m) => Number(m[1])).sort((a, b) => a - b)).toEqual(parts.remove.map((r) => r.uid).sort((a, b) => a - b));
    for (const r of parts.remove) expect(takeOutKey(parts.remove, r.uid)).toBe(r.k);
    expect(takeOutKey(parts.remove, null)).toBeNull();
    // A removal's gesture is a drag of its card onto the take-out control, never a click on the card.
    for (const l of m.legal.filter((x) => x.action.t === "removeCard")) {
      const g = gestures(l, m.obs!);
      expect(g.kind).toBe("drag");
      if (g.kind === "drag") expect(g.to).toBe(`[data-drop="${DROP.takeOut}"]`);
    }
  });

  it("gives every legal action of Ruth's page a control", () => {
    const m = modelOf(page("study"));
    const parts = studyParts(m);
    expect(parts.cards.length).toBeGreaterThan(0);
    each(parts.cards.map((c) => c.k), parts.plain, m);
  });

  // Regression (the lookers, T7 r2, 2026-12-11): Ruth's page drew each card only as it would be, with no heading and no
  // "was", and its DONE read as finishing; the reward pages had no heading; the Stores read as the last fight's bonus.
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
    expect(closing({ ...page("prizeRelic"), wonLast: "beast_moths" })).toBeNull();
    const study = PAGES.get("study")!;
    const o = page("study");
    const parts = studyParts(modelOf(o));
    for (const c of parts.cards) {
      const was = wasOf(o, c.uid)!;
      expect(was.title, String(c.uid)).toBe(`Now: ${o.run.deck.find((d) => d.uid === c.uid)!.name}`);
    }
    const markup = renderPage(study);
    expect(markup).toContain(">Make one card better<");
    expect(markup.split("data-was=").length - 1).toBe(parts.cards.length);
    expect(markup).toContain(">SKIP<");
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

  // Regressions (T7 r4, 2026-12-12): the looker-screen's shelf dropped 180 px when the take-out row went; the
  // first-timer's deck row had no word, and a buy wrapped it and moved the page up by 84 px.
  it("stands the shop from its top, names his deck's row, and sizes that row so a buy never wraps it", () => {
    expect(SHOP_BODY.justifyContent).toBe("flex-start");
    const fence = PAGES.get("fence")!;
    const html0 = renderPage(fence, 1024, 768);
    expect(html0).toMatch(/data-region="fence"[^>]*justify-content:flex-start/);
    expect(html0).toMatch(/data-deck-row=""[^>]*>Your deck</);
    const before = shopParts(modelOf(page("fence")));
    const buy = page("fence").legal.find((l) => l.action.t === "buyCard")!;
    const after = obsOf((step(gameForRun(game, fence.run), fence, buy.action) as { state: GameState }).state);
    const parts = shopParts(modelOf(after));
    expect(parts.remove.length).toBe(before.remove.length + 1);
    expect(shopDeckSize(parts, 972, 240)).toEqual(shopDeckSize(before, 972, 240));
  });

  // Regression (the looker-screen, T7 r5, 2026-12-12): after TAKE A CARD OUT the take-out and the deck row went, LEAVE
  // jumped 370 px up at 1024 by 768, and nothing said a card had gone.
  it("keeps the take-out's place once a card is out: that it is done, and the deck row at its size", () => {
    const fence = PAGES.get("fence")!;
    const before = shopParts(modelOf(page("fence")));
    const out = page("fence").legal.find((l) => l.action.t === "removeCard")!;
    const after = (step(gameForRun(game, fence.run), fence, out.action) as { state: GameState }).state;
    const html1 = renderPage(after, 1024, 768);
    expect(html1).toContain("data-taken-out");
    expect(html1).toMatch(/data-deck-row=""[^>]*>Your deck</);
    const row = html1.split('data-zone="remove"')[1]!;
    expect([...row.matchAll(/data-rules-hover=""/g)].length).toBe(obsOf(after).run.deck.length);
    const parts = shopParts(modelOf(obsOf(after)));
    expect(parts.removal).toBeNull();
    expect(shopDeckSize(parts, 972, 240, obsOf(after).run.deck.length + 1)).toEqual(shopDeckSize(before, 972, 240));
    // Regression (the looker-screen, T7 r6, 2026-12-12): "A card is taken out" said not which.
    expect(takenOutWords("Duck")).toBe("Duck is taken out");
    expect(takenOutWords(null)).toBe("A card is taken out");
    // Regression (the looker-screen, T7 r7, 2026-12-12): with a card picked, the button said "Take out Surprise!" and
    // its tip still said "Pick a card of your deck, then take it out here."
    expect(takeOutTip(null, 15).line).toMatch(/^Pick a card of your deck/);
    expect(takeOutTip("Surprise!", 15)).toEqual({ title: "Take out Surprise! for 15 prize money", line: "Click to take Surprise! out of your deck for good, or pick another card first." });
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
        expect(rows * f.h + (rows - 1) * 6, `${n} at ${h}`).toBeLessThanOrEqual(Math.max(240, h - 150));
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

  // Regression (the lookers, T7 r1 p1, 2026-12-11): a scene dropped the Beast's name from his lines, so in Cell One "I
  // told him to go first." read as nobody's, or as Nan's; the intro and the fight's captions name him.
  it("names the Beast on his own lines in a scene and at the ending, as every other speaker is named", () => {
    const o = { run: { map: { scenes: [{ id: "a1-home", panels: [{ panel: "scene/a1-home", lines: [{ name: "the Beast", says: "I told him to go first.", narrated: true }, { name: "Nan", says: "Take one." }] }] }] } } } as unknown as Observation;
    expect(scenePictures(o)[0]!.lines).toEqual([
      { by: "The Beast", text: "I told him to go first." },
      { by: "Nan", text: "Take one." },
    ]);
    expect(endingLines(false).at(-1)!.by).toBe("The Beast");
    expect(endingLines(true)[0]!.by).toBe("The Beast");
    expect(endingLines(false).slice(0, -1).every((l) => l.by === null)).toBe(true);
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
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(inner) as unknown as Store<GameShape> }, createElement(MapDrawer, { model: modelOf(obsOf(inner)), send: () => {}, box: boxAt(1440, 900) })));
    expect(markup).toContain(`data-stop="${at}"`);
    expect(markup).not.toContain(`data-chalk="cleared" data-chalk-of="${at}"`);
    // On the plan between fights, the room he came from is cleared.
    const before = o.run.map!.at;
    if (before !== null) expect(renderPage(board)).toContain(`data-chalk="cleared" data-chalk-of="${before}"`);
  });
});
