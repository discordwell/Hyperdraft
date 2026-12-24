// Past videos and the Site's book (the G2 history unit, 2026-12-17; screens.json "Run history and compendium"): what a
// device keeps across runs, as the slice moves it on with each step and as a later page reads it back; and the two
// drawers that draw it, with no stop or path attribute on a past plan (screen.map-shows-ahead reads those as the act's
// map ahead). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/history.test.tsx
import { createElement } from "react";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { engine } from "../engine.tsx";
import { endingLost } from "../facts.tsx";
import { deskPlanGeometry } from "../plan-lies.ts";
import { Book, NO_HISTORY, PastPlan, bookFit, SEED_UNREAD, Videos, doorShut, historyAfter, historyOf, keepPlan, moveLine, movesOf, plansAfter, readHistory, readPlans, videoOf, writeHistory } from "../history.tsx";
import client from "../index.tsx";
import { slice } from "../slice.tsx";
import type { BeastObs, History, KeptPlan, Local, Shape } from "../shape.tsx";
import { DRAWER, VIDEOS_KEPT } from "../shape.tsx";
import { game } from "../../content/index.ts";
import { finished } from "./scripted.ts";

type Step = Parameters<typeof videoOf>[0];

/** An observation of `o` as it would read in act `act`. */
const inAct = (o: BeastObs, act: number): BeastObs => ({ ...o, run: { ...o.run, act: act as BeastObs["run"]["act"] } });

/** The observation a finished run ended on. */
const lostObs = (): BeastObs => engine.observe(finished("lost"));
const wonObs = (): BeastObs => engine.observe(finished("won"));

/** A step that ends a run on `o`. */
const ending = (o: BeastObs, ended: "won" | "lost"): Step => ({ before: o, after: o, ended });

/** A store on `storage`, the shell's own, its replays instant. */
function storeOn(storage: ReturnType<typeof memoryStore> | null): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return store;
}

/** A drawer's markup on the title, over a device holding `history`, with `video` open where given. */
function drawn(view: ComponentType<ViewProps<Shape>>, history: History, video: number | null = null, size = { w: 1024, h: 768 }): string {
  const store = storeOn(null);
  store.toTitle();
  store.send({ kind: "local", msg: { t: "history", history } });
  if (video !== null) store.send({ kind: "local", msg: { t: "video", n: video } });
  const b = boxFor(size);
  if (!b.ok) throw new Error(`no box at ${size.w} by ${size.h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(view, { box: b.box, model: store.getSnapshot().model, send: sendOf(store as unknown as Store<GameShape>) })));
}

/** The page contract's attributes the map's checks read as the act's map ahead (page.ts ATTR). */
const MAP_AHEAD = /data-(stop|stop-kind|stop-been|path|path-shut|stop-lifted|stop-mark|mark-of|mark-n)=/;

describe("a run's plans", () => {
  it("keeps the act's plan as it was left when a step leaves the act, and nothing on a step inside one", () => {
    const o = lostObs();
    const act1 = keepPlan(o)!;
    expect(act1.act).toBe(1);
    // What the run page says ahead of a room (its pay and its words) is not kept: a past plan draws none of it.
    expect(act1.map.stops.some((s) => s.says !== undefined || s.pays !== undefined)).toBe(false);
    expect(act1.map.stops.find((s) => s.id === act1.map.at)?.been).toBe("taken");
    expect(plansAfter([], { before: o, after: o })).toEqual([]);
    const left = plansAfter([], { before: o, after: inAct(o, 2) });
    expect(left).toEqual([act1]);
    // The same act left again (a save read back) holds one plan for it; a later act's goes after it.
    expect(plansAfter(left, { before: o, after: inAct(o, 2) })).toEqual([act1]);
    const two = plansAfter(left, { before: inAct(o, 2), after: inAct(o, 3) });
    expect(two.map((p) => p.act)).toEqual([1, 2]);
  });
});

describe("a run's end", () => {
  it("adds one video and its kinds to the book", () => {
    const o = wonObs();
    const before = { ...o, block: o.block.slice(0, -1) };
    const h = historyAfter(NO_HISTORY, { before, after: o, ended: "won" }, []);
    expect(h.videos).toHaveLength(1);
    const v = h.videos[0]!;
    expect(v).toMatchObject({ n: 1, result: "won", difficulty: "regular", seed: SEED_UNREAD, caged: ["beast_moth", "beast_scp_173"] });
    // The won run ended at the front gate, in Act 3 (facts.ts `endingWon`): its own plan is Act 3's.
    expect(v.plans.map((p) => p.act)).toEqual([3]);
    expect(h.book).toEqual(["beast_moth", "beast_scp_173"]);
    // A step that ends nothing adds no video, and leaves a history with nothing new as it was.
    expect(historyAfter(h, { before: o, after: o, ended: null }, [])).toBe(h);
  });

  it("puts a kind in the book once a fight that shut it in closes, before the run ends", () => {
    const o = wonObs();
    const h = historyAfter(NO_HISTORY, { before: { ...o, block: [] }, after: { ...o, block: o.block.slice(0, 1) }, ended: null }, []);
    expect(h).toEqual({ videos: [], book: ["beast_moth"] });
  });

  it("numbers the videos on from the last, and a thirteenth drops the oldest", () => {
    let h: History = NO_HISTORY;
    for (let i = 0; i < VIDEOS_KEPT + 1; i++) h = historyAfter(h, ending(lostObs(), "lost"), []);
    expect(h.videos).toHaveLength(VIDEOS_KEPT);
    expect(h.videos.map((v) => v.n)).toEqual(Array.from({ length: VIDEOS_KEPT }, (_, i) => i + 2));
  });

  it("keeps a lost video's last room unshut, and every other room he went through shut", () => {
    const v = videoOf(ending(lostObs(), "lost"), [], 1)!;
    const plan = v.plans[0]!;
    const at = plan.map.stops.find((s) => s.id === plan.map.at)!;
    expect(doorShut(at, plan, "lost", true)).toBe(false);
    expect(doorShut(at, plan, "won", true)).toBe(true);
    expect(doorShut(at, plan, "lost", false)).toBe(true);
  });

  it("is kept on the device by the slice, as the run is played, and read back on another page", () => {
    const storage = memoryStore();
    const store = storeOn(storage);
    store.newRun("regular", { seed: 7 });
    store.closeIntro();
    // A browser's first run opens the lesson over it, a fight of its own that no video is made of; the run waits under it.
    store.endCoached();
    expect(store.sessionMode()).toBe("run");
    // The run's first fight begins as the lesson ends, and no press is taken until it has.
    store.settleNow();
    for (let i = 0; i < 60 && store.obs()?.screen.view !== "over"; i++) {
      expect(store.press("endTurn:press")).toBeNull();
      store.settleNow();
    }
    expect(store.obs()?.screen.view).toBe("over");
    const kept = [...storage.data.entries()].find(([k]) => k.endsWith("device"));
    expect(kept).toBeDefined();
    const h = readHistory(JSON.parse(kept![1]));
    expect(h.videos.map((v) => [v.n, v.result, v.difficulty])).toEqual([[1, "lost", "regular"]]);
    expect(h.videos[0]!.plans.map((p) => p.act)).toEqual([1]);
    // Another page on this device, at the title: the history is read in.
    const next = storeOn(storage);
    next.toTitle();
    expect(next.getSnapshot().model.history).toEqual(h);
  });

  it("is made for the frames from finished runs, oldest first, with the plans they kept", () => {
    const lost = finished("lost");
    const won = finished("won");
    const act1 = keepPlan(engine.observe(lost))!;
    const h = historyOf([lost, { state: won, plans: [act1] }]);
    expect(h.videos.map((v) => [v.n, v.result, v.seed])).toEqual([[1, "lost", lost.run.seed], [2, "won", won.run.seed]]);
    expect(h.book).toEqual(["beast_moth", "beast_scp_173"]);
    expect(() => historyOf([engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh)])).toThrow(/has not ended/);
  });
});

describe("what a device stored", () => {
  const good = (): History => historyOf([finished("lost"), finished("won")]);

  it("reads back as it was written", () => {
    const h = good();
    expect(readHistory(JSON.parse(JSON.stringify(writeHistory(h))))).toEqual(h);
  });

  it("reads as none where it is not a history", () => {
    for (const raw of [null, undefined, 3, "videos", [], { videos: "x", book: 2 }]) expect(readHistory(raw)).toBe(NO_HISTORY);
  });

  it("drops each video, plan and page that does not read whole, and keeps the rest", () => {
    const h = good();
    const raw = JSON.parse(JSON.stringify(h)) as { videos: Record<string, unknown>[]; book: unknown[] };
    const broken = structuredClone(raw.videos[0]!);
    broken["result"] = "drawn";
    const strayPath = structuredClone(raw.videos[0]!) as { plans: { map: { paths: unknown[] } }[] };
    strayPath.plans[0]!.map.paths.push(["1a", "nowhere"]);
    raw.videos = [broken, strayPath, ...raw.videos];
    raw.book = [7, ...raw.book, "beast_moth", null];
    expect(readHistory(raw)).toEqual(h);
  });

  // Regressions (the G2 verifier's breaks read-uncapped and read-any-been, 2026-12-17): a stored history read with every
  // video it held, and a stored stop with any `been`, passed every test and check.
  it("reads at most the videos a device keeps, the newest, and drops a plan whose stop was neither taken nor passed", () => {
    const h = good();
    const raw = JSON.parse(JSON.stringify(writeHistory(h))) as { videos: { n: number; plans: { map: { stops: Record<string, unknown>[] } }[] }[]; book: unknown[] };
    const many = Array.from({ length: VIDEOS_KEPT + 3 }, (_, i) => ({ ...structuredClone(raw.videos[0]!), n: i + 1 }));
    const read = readHistory({ ...raw, videos: many });
    expect(read.videos.map((v) => v.n)).toEqual(many.slice(-VIDEOS_KEPT).map((v) => v.n));
    const odd = structuredClone(raw.videos[0]!);
    odd.plans[0]!.map.stops[0]!["been"] = "skipped";
    expect(readHistory({ ...raw, videos: [odd] })).toEqual(readHistory({ ...raw, videos: [] }));
    expect(readPlans([{ act: 1, map: odd.plans[0]!.map }])).toEqual([]);
  });

  it("over a reload, keeps the run's plans that read whole (Slice.kept)", () => {
    const plan = keepPlan(lostObs())!;
    const local: Local = { aim: null, rest: null, scene: 0, told: null, plans: [plan] };
    const saved = JSON.parse(JSON.stringify(slice.kept!.write(local)));
    expect(slice.kept!.read(saved)?.plans).toEqual([plan]);
    expect(readPlans([plan, { act: 0, map: plan.map }, { act: 2, map: { ...plan.map, at: "nowhere" } }, "x"])).toEqual([plan]);
    expect(slice.kept!.read("garbled")?.plans).toEqual([]);
  });
});

describe("the drawers", () => {
  const h = (): History => {
    const lost = finished("lost");
    const plan2: KeptPlan = { ...keepPlan(engine.observe(lost))!, act: 2 };
    return historyOf([lost, { state: finished("won"), plans: [keepPlan(engine.observe(lost))!, plan2] }]);
  };

  // Regression (the G2 verifier's break drawer-words-gone, 2026-12-17): without the game's words for the two new
  // drawers, the shell titled them by their keys ("VIDEOS", "BOOK") and every test and check passed.
  it("are titled in the game's own words, every drawer a page opens", () => {
    const titled: Readonly<Record<string, string | undefined>> = client.words.drawers;
    for (const k of Object.keys(client.views.drawers)) expect(titled[k]?.trim() ?? "", k).not.toBe("");
    expect(Object.keys(client.views.drawers)).toEqual(expect.arrayContaining([DRAWER.videos, DRAWER.book]));
  });

  it("list each video newest first, each a control with a tooltip", () => {
    const html = drawn(Videos, h());
    expect([...html.matchAll(/data-video="(\d+)"/g)].map((m) => m[1])).toEqual(["2", "1"]);
    for (const b of html.match(/<button[^>]*>/g) ?? []) expect(b).toMatch(/data-tip="[^"]+"/);
    expect(html).not.toMatch(MAP_AHEAD);
  });

  it("name the sponsor a video was shot under, after a reload too, and none on a video with none", () => {
    const deal = engine.deals!.list[0]!;
    const kept = (o: BeastObs) => readHistory(JSON.parse(JSON.stringify(writeHistory(historyAfter(NO_HISTORY, ending(o, "lost"), [])))));
    const said = (h: History, video: number | null = null) => drawn(Videos, h, video).replaceAll("&#x27;", "'");
    const under = kept(engine.observe(endingLost(deal.tuning)));
    expect(said(under)).toContain(`with ${deal.name}.`);
    expect(said(under, 0)).toContain(`${deal.name}: ${deal.face}`);
    expect(said(kept(lostObs()))).not.toContain(" with ");
    expect(said(kept(lostObs()), 0)).not.toContain("data-run-deal");
  });

  it("open a video as its plans, with his route and the doors he shut, and no stop or path attribute", () => {
    const html = drawn(Videos, h(), 1);
    expect(html).toContain('data-past-video="2"');
    // Act 1's plan first, a sheet tab for each act it reached.
    expect(html).toContain('data-past-plan="1"');
    expect(html).toContain('data-control="sheet-1"');
    expect(html).toContain('data-control="sheet-2"');
    expect(html).toMatch(/data-past-door="/);
    expect(html).not.toMatch(MAP_AHEAD);
    for (const b of html.match(/<button[^>]*>/g) ?? []) expect(b).toMatch(/data-tip="[^"]+"/);
    // What it caught: each kind's picture, named in its tooltip.
    expect(html).toContain('data-tip="SCP-173"');
  });

  // Regression (G2 r1 integrator, 2026-12-17): a video that reached a later act drew its sheets on a game of one act,
  // so the three-act video's Act 1 sheet read "SHEET 1 OF 1". A4: every run's game has three acts, so a run lost in Act
  // 1 reads its sheet as the first of three, as its run page did.
  it("number a video's sheets by the game's three acts", () => {
    const sheet = (html: string) => decodeURIComponent(/src="data:image\/svg\+xml;charset=utf-8,([^"]+)"/.exec(html)?.[1] ?? "");
    expect(sheet(drawn(Videos, h(), 1))).toContain("SHEET 1 OF 3");
    expect(sheet(drawn(Videos, h(), 0))).toContain("SHEET 1 OF 3");
  });

  it("give a lost video of one act no sheet tabs: a page of one plan offers no choice", () => {
    const html = drawn(Videos, h(), 0);
    expect(html).toContain('data-past-plan="1"');
    expect(html).not.toContain('data-control="sheet-');
  });

  it("give the book a page for each kind shut in, in the order first caught, its moves behind a hover", () => {
    const html = drawn(Book, h());
    expect([...html.matchAll(/data-book-page="([^"]+)"/g)].map((m) => m[1])).toEqual(["beast_moth", "beast_scp_173"]);
    const statue = game.content.enemies["beast_scp_173" as keyof typeof game.content.enemies]!;
    for (const m of movesOf(statue)) expect(html).toContain(`data-tip="${m.name}"`);
    expect(html).toContain('data-book-class="euclid"');
    expect(html).not.toMatch(MAP_AHEAD);
  });

  // Regression (G2 r2 p0, the looker-rules 2, 2026-12-17): the book gave a move that cuts the bars as "It hits for 9." and
  // left out the bars it cuts, which the fight's intent says.
  it("say every move's work in the book as the fight's intent says it, the bars a move cuts with its hit", () => {
    const old = game.content.enemies["beast_a2_scp_106" as keyof typeof game.content.enemies]!;
    expect(moveLine(movesOf(old).find((m) => m.name === "Out of the Wall")!)).toBe("It hits for 12, and cuts 2 bars off the cage.");
    const guard = game.content.enemies["beast_guard" as keyof typeof game.content.enemies]!;
    expect(moveLine(movesOf(guard).find((m) => m.name === "Baton")!)).toBe("It hits for 6.");
    expect(moveLine({ name: "Call", hit: 0, times: 0, does: ["calls one more in"] })).toBe("It calls one more in.");
  });

  it("draw a past plan with his chalk down every corridor he walked, a tally on every door he shut, his arrow by a hard room walked past", () => {
    const p1 = keepPlan(lostObs())!;
    // A route walked up the plan past the last hard room's row, every room below it walked past, the hard rooms among them
    // leaving something.
    const hardTop = Math.max(...p1.map.stops.filter((s) => s.kind === "hard").map((s) => s.row ?? 0));
    const route = [p1.map.at!];
    while ((p1.map.stops.find((s) => s.id === route.at(-1))!.row ?? 0) <= hardTop) route.push(p1.map.paths.filter(([a]) => a === route.at(-1)).map(([, b]) => b)[0]!);
    const top = Math.max(...route.map((id) => p1.map.stops.find((s) => s.id === id)!.row ?? 0));
    const stops = p1.map.stops.map((s) => (route.includes(s.id) ? { ...s, been: "taken" as const } : (s.row ?? 0) <= top ? { ...s, been: "passed" as const, ...(s.kind === "hard" ? { left: { says: "Walked past." } } : {}) } : s));
    const plan: KeptPlan = { act: 1, map: { ...p1.map, at: route.at(-1)!, stops } };
    const store = storeOn(null);
    store.toTitle();
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PastPlan, { plan, result: "lost", last: true, geometry: deskPlanGeometry(12, { w: 1300, h: 700 }, { side: 4 }) })));
    const walked = plan.map.paths.filter(([a, b]) => route.includes(a) && route.includes(b)).map(([a, b]) => `${a}>${b}`);
    expect([...html.matchAll(/data-past-walked="([^"]+)"/g)].map((m) => m[1]!.replaceAll("&gt;", ">")).sort()).toEqual([...walked].sort());
    // Every room of the route but the one the video ends in has his tally on its door.
    expect([...html.matchAll(/data-past-door="([^"]+)"/g)].map((m) => m[1]).sort()).toEqual(route.slice(0, -1).sort());
    const left = stops.filter((s) => s.left !== undefined).map((s) => s.id);
    // Regression (the G2 verifier's break past-left-gone, 2026-12-17): no hard room was walked past on this route, so the
    // arrow went undrawn with every test passing. The route leaves at least one.
    expect(left.length).toBeGreaterThan(0);
    expect([...html.matchAll(/data-past-left="([^"]+)"/g)].map((m) => m[1]).sort()).toEqual(left.sort());
    expect(html).toMatch(/data-tip-line="[^"]*The video ends here\."/);
    expect(html).not.toMatch(MAP_AHEAD);
  });

  // Regression (G2 r1 integrator, 2026-12-17): the book's nine pages at full size ran past the drawer's foot at 1024 by
  // 768 and 1280 by 720 (screen.clipping, frame book), so the last pages' moves stood out of sight.
  it("stand every page of a full book in the drawer at every height of the grid", () => {
    const nine = ["beast_moth", "beast_chair", "beast_hands", "beast_guard", "beast_monitor", "beast_rats", "beast_counting", "beast_eyes", "beast_fx_scp3125"];
    for (const h of [768, 900]) {
      const f = bookFit(nine.length, h);
      expect(nine.length * f.page + (nine.length - 1) * f.gap, `at ${h}`).toBeLessThanOrEqual(h - 80);
      expect(f.picture).toBeGreaterThanOrEqual(40);
    }
    expect(bookFit(2, 768)).toMatchObject({ page: 79, compact: false });
    const html = drawn(Book, { videos: [], book: nine });
    const f = bookFit([...html.matchAll(/data-book-page="/g)].length, 768);
    expect([...html.matchAll(/data-book-page="[^"]+" style="[^"]*height:(\d+)px/g)].map((m) => Number(m[1]))).toEqual(Array.from({ length: [...html.matchAll(/data-book-page="/g)].length }, () => f.page));
  });

  it("draw a kind an older build kept and this one has no thing for as nothing", () => {
    const html = drawn(Book, { videos: [], book: ["beast_moth", "beast_gone"] });
    expect([...html.matchAll(/data-book-page="([^"]+)"/g)].map((m) => m[1])).toEqual(["beast_moth"]);
  });
});
