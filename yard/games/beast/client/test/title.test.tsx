// The title, the lesson, the pictures between acts and the endings (KEPT.md B25, B27, B32, B33, R21, R22, R24).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/title.test.tsx

import { act, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DEALS_OFFERED, type GameEvent, type GameState, legalActions, NEW_PROFILE, newRun, observe, seed, step, type View } from "../../../../packages/core/src/index.ts";
import { RECORD_NOTICE } from "../../../../packages/protocol/src/runlog/words.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { useStarts } from "../../../../packages/shell/src/app/Starts.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { givesUpQuestion } from "../../../../packages/shell/src/app/starts.ts";
import { INERT_MS, sendOf, Store } from "../../../../packages/shell/src/app/store.ts";
import { type Block, type CoachedStep, type Committed, type DesignBox, type Difficulty, type Envelope, ENVELOPE_VERSION, type GameClient, type GameShape, KEY, type Size, storageKey, type TutorialSeen } from "../../../../packages/shell/src/game.ts";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { NO_PAST, type Past, withRun } from "../../../../packages/shell/src/session/past.ts";
import { type KeyValueStore, memoryStore, writeLast, writePast } from "../../../../packages/shell/src/session/save.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { textPx, type TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { CoachedLayer } from "../../../../packages/shell/src/wiki/Coached.tsx";
import { targetOf } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { foeId } from "../../content/act3/index.ts";
import { game } from "../../content/index.ts";
import { DEALS } from "../../deals/index.ts";
import { kindId, type KindKey } from "../../mechanics/cage/cards.ts";
import { DARE } from "../../mechanics/types.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { atAct, gameOf, packRun } from "../acts.ts";
import { audio } from "../audio.ts";
import { Cover, COVER_LINE } from "../cover.tsx";
import { TERMS } from "../deals.tsx";
import { beatsOf, CAPTION_LINES, CARRIED, DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { coached, firstTurn, secondTurn } from "../lesson.ts";
import { phoneTitleLayout } from "../phone/pages.tsx";
import { goesOn, LOST_DARE, runSaid } from "../ran.tsx";
import { type BeastObs, type BeastState, type BlockCell, CONTROL, type Model, type Shape, TAKES_THING } from "../shape.tsx";
import { CHALK } from "../skin.tsx";
import { slice } from "../slice.tsx";
import { cageOf, encounterOf } from "../table.tsx";
import { Ways } from "../title-ways.tsx";
import { AGAIN_WORDS, atTheScene, ENDING_TIPS, endingPagesOf, scenesNow, usePurseWaits, viewsOf, WON_WORDS } from "../views.tsx";
import { boxAt, inPage, plain, storeAt } from "./page.tsx";
import { script } from "./scripted.ts";
import { openDocument } from "./small-dom.ts";

// The title's ways to begin (title-ways.tsx; as asked, 2026-12-24): REGULAR, HARD and TUTORIAL, one press each, and
// CONTINUE before them over a run that waits; which one is lit; the question before a run is given up;
// and for a player who is offered his sponsors' contracts, those as the first page of a run on Hard (cover.tsx).
describe("the ways on the title", () => {
  /** As long as the words the built page has (a build writes them in: here the client's own are its id and none). */
  const TITLE = "Everybody Back In", HOOK = "You're the Beast of a video site, and a mass breach just ruined day 99 of \"100 Days Inside a Top-Secret Facility.\"";
  const DESK = boxFor({ w: 1440, h: 900 });
  const PHONE = boxOf({ w: 750, h: 340 }, ["phone"], undefined, true);

  const storeOn = (storage: KeyValueStore | null): Store<Shape> => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  /** A device that holds a run on its way, left on the title. */
  function withRun(difficulty: Difficulty = "regular"): Store<Shape> {
    const storage = memoryStore(), first = storeOn(storage);
    first.setSettings({ speed: "instant" });
    first.newRun(difficulty, { seed: 7 });
    first.settleNow();
    const store = storeOn(storage);
    store.toTitle();
    return store;
  }
  const drawn = (store: Store<Shape>, on: typeof DESK): string => {
    if (!on.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: on.box }, createElement(Page, { box: on.box }))));
  };
  const controls = (html: string): string[] => [...html.matchAll(/data-control="([^"]*)"/g)].map((m) => m[1]!);
  const words = (html: string): string => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, "\n").replace(/&#x27;/g, "'");

  /** The ways as the title has them, mounted, and what each press sends. */
  async function mountedOn(store: Store<Shape>) {
    const send = vi.spyOn(store, "send").mockImplementation(() => undefined as never);
    for (const what of ["addEventListener", "removeEventListener"]) vi.stubGlobal(what, () => undefined);
    const On = () => createElement(Ways, { starts: useStarts() });
    const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(On)));
    return { page, send, press: async (control: string) => (await page.point("data-control", control), page.click()) };
  }
  const litOn = (html: string): string[] => [...html.matchAll(/<button[^>]*data-lit[^>]*>/g)].map((m) => /data-control="([^"]*)"/.exec(m[0])![1]!);

  describe("the title's ways to begin", () => {
    it("light the tutorial for who never played, the run that waits, and else what was played last", () => {
      const storage = memoryStore(), store = storeOn(storage);
      store.toTitle();
      expect(litOn(drawn(store, DESK))).toEqual(["lesson"]);
      store.openTutorial();
      store.leaveTutorial();
      expect([store.getSnapshot().shell.screen, litOn(drawn(store, DESK))]).toEqual(["title", ["new-regular"]]);
      writeLast(storage, client.ns, "hard");
      const again = storeOn(storage);
      again.toTitle();
      expect(litOn(drawn(again, DESK))).toEqual(["new-hard"]);
      const waits = drawn(withRun(), DESK);
      expect([litOn(waits), controls(waits).slice(0, 4)]).toEqual([["continue"], ["continue", "new-regular", "new-hard", "lesson"]]);
    });

    it("begin a run by one press, on the one that is pressed", async () => {
      for (const [control, difficulty] of [["new-regular", "regular"], ["new-hard", "hard"]] as const) {
        const { send, press } = await mountedOn(storeOn(memoryStore()));
        await press(control);
        expect(send.mock.calls).toEqual([[expect.objectContaining({ kind: "newRun", difficulty })]]);
      }
    });

    it("over a run that waits, ask in the pressed one's own place before anything is given up", async () => {
      const store = withRun(), { page, send, press } = await mountedOn(store);
      const asks = () => page.of("button").filter((b) => "data-asking" in b).map((b) => b["data-control"]);
      expect(asks()).toEqual([]);
      await press("new-hard");
      expect([asks(), send.mock.calls]).toEqual([["new-hard"], []]);
      const Asked = () => {
        const starts = useStarts();
        return createElement(Ways, { starts: { ...starts, hard: { ...starts.hard, asking: true } } });
      };
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Asked)));
      expect(words(html).split("Press again to give it up")).toHaveLength(2);
    });
  });

  // As asked, 2026-12-24: what Hard does ran on under TUTORIAL and read as said of that, and his mouth was covered.
  describe("the ways on a phone", () => {
    const sizes = [[712, 331], [712, 353], [750, 340], [844, 340], [844, 390], [932, 430]] as const;

    // Regression (712 by 300, 2026-12-24): with the words at their largest what Hard does ran off the page's foot.
    it.each([[712, 300], ...sizes] as const)("at %i by %i have the words as large as the player wants, as far as all of them stay on the page", (w, h) => {
      for (const saved of [false, true])
        for (const ran of [false, true]) {
          const of = (text: TextSize) => phoneTitleLayout({ w, h }, { keys: [], ran, title: TITLE, hook: HOOK, saved, notice: ran || saved ? null : RECORD_NOTICE }, (px) => textPx(px, text));
          const way = (l: ReturnType<typeof of>) => l.parts.find((p) => p.name === "REGULAR")!.r, usual = way(of("normal"));
          for (const text of ["large", "largest"] as const) {
            const l = of(text), says = l.parts.filter((p) => ["title", "line", "hook"].includes(p.name));
            expect(Math.max(...l.parts.map((p) => p.r.y + p.r.h)), `${text}: the foot`).toBeLessThanOrEqual(h);
            expect(Math.max(...says.map((p) => p.r.y + p.r.h)), `${text}: over the ways`).toBeLessThanOrEqual(way(l).y);
            expect(way(l).w, `${text}: a way`).toBeGreaterThanOrEqual(usual.w * 0.85 - 1);
            expect(l.parts.find((p) => p.name === "hook")!.px!).toBeGreaterThanOrEqual(of("normal").parts.find((p) => p.name === "hook")!.px!);
          }
        }
    });
  });

  describe("the contracts before a run on Hard", () => {
    /** The title of a player who has won on Hard, with HARD pressed. */
    const signs = (on: typeof DESK, text: TextSize = "normal"): string => {
      const store = storeOn(memoryStore());
      store.setSettings({ text });
      store.toTitle();
      store.openDeals(true);
      store.openNewRun();
      return drawn(store, on);
    };

    it("are where HARD leads who is offered some, and nobody else", async () => {
      const store = storeOn(memoryStore());
      store.openDeals(true);
      const { send, press } = await mountedOn(store);
      await press("new-hard");
      expect(send.mock.calls).toEqual([[{ kind: "newRunPage", difficulty: "hard" }]]);
      // The page itself, asked for by one who is offered none, is the title.
      const none = storeOn(memoryStore());
      none.openNewRun();
      expect(controls(drawn(none, DESK)).slice(0, 3)).toEqual(["new-regular", "new-hard", "lesson"]);
    });

    it.each([["the desk", DESK], ["a phone", PHONE]] as const)("lie on %s each as a way to begin, and one with none beside them, with the way back and nothing to pick", (_, box) => {
      const html = signs(box), deals = client.engine.deals!.list.slice(0, DEALS_OFFERED).map((d) => `deal-${d.id}`);
      expect([...controls(html)].sort()).toEqual(["back", "start", ...deals].sort());
      expect(html).not.toContain("data-setting=");
      expect(words(html)).not.toMatch(/^\s*start\s*$/im);
    });

    // The coordinator, 2026-12-23: what each deal gives and takes is plain before the first press, in signs, a line of words each.
    it("says what each contract gives and what it takes, in signs and one short line each", () => {
      expect(Object.keys(TERMS)).toEqual(Object.keys(DEALS));
      for (const [id, terms] of Object.entries(TERMS)) for (const { signs: of, line } of [terms.gives, terms.takes]) expect([of.length > 1, line.length <= 32], `${id}: ${line}`).toEqual([true, true]);
      for (const box of [DESK, PHONE]) for (const side of ["gives", "takes"]) expect(signs(box).split(`data-side="${side}"`)).toHaveLength(DEALS_OFFERED + 1);
    });
  });
});

// The dress unit's tests (T7 r10, unit "dress"; round 1's, kept on the cage): beast's video dress (dress.tsx) is never a
// control nor drawn as one, each count on its bar anchors a tooltip (LN230), its lines said over a fight stand in twelve
// words, the end-turn control keeps its plain words, no ink of it is red or orange (LN24: nobody's site, no red; packet
// section 2), the Route has a part for each act of the run and the chapter names its place, on each of the three acts
// (the unit run, G2, 2026-12-17), and the cover (cover.tsx) keeps the shell's title controls, each with
describe("the dress", () => {
  /** A model on that page with the presented view at a turn (0: the fight's start not folded in yet). */
  const at = (o: BeastObs, turn: number) => ({ obs: o, shown: o, view: { encounter: { turn } } as unknown as View });

  const textOf = (html: string): string => html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");

  describe("the lines said over a fight", () => {
    // Regression (the G2 fixer, 2026-12-17): the meeting room's way in and the gate's are one sentence of four captions,
    // which stood four at once over the stage.
    it("say a sentence too long for the captions that stand at once in runs of its whole clauses, a run a turn", () => {
      const gate = "The Doorman's standing in the open gate with the town's lights behind him, and everything still loose in the Site is coming across the yard.";
      const beats = beatsOf("The Beast", gate);
      expect(beats.length).toBe(2);
      for (const b of beats) expect(b.length).toBeLessThanOrEqual(CAPTION_LINES);
      expect(beats.flat().map((l) => l.text).join(" ").replaceAll(`${CARRIED} ${CARRIED}`, ", ")).toBe(gate);
      expect(beats.map((b) => b[0]!.by)).toEqual(["The Beast", "The Beast"]);
      // Regression (G2 r1 p1, the looker-screen, 2026-12-17): the first run stood at rest ending on a bare comma ("with the
      // town's lights behind him,"), which read as cut text. It ends on a subtitle's "…", and the next begins on one.
      expect(beats[0]!.at(-1)!.text).not.toMatch(/,$/);
      expect(beats[0]!.at(-1)!.text).toMatch(new RegExp(`${CARRIED}$`));
      expect(beats[1]![0]!.text.startsWith(CARRIED)).toBe(true);
    });
  });

  // ---- the cover ------------------------------------------------------------------------------------------------------------

  /** A key-value store in memory, as a browser's storage holds a saved run. */
  function memory(): KeyValueStore {
    const m = new Map<string, string>();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
  }

  /**
   * The client, with its words' credits as given (the words unit wires the game's own; the cover reads whatever the client
   * holds). Loaded when a test of the cover runs, so the dress's tests above never wait on the whole client.
   */
  async function clientWith(credits: NonNullable<GameClient<Shape>["words"]["credits"]>): Promise<GameClient<Shape>> {
    const client = (await import("../index.tsx")).default;
    return { ...client, words: { ...client.words, credits } };
  }

  /** A store on the title page; with `saved`, one whose slot holds a run this build loads. */
  function titleStore(client: GameClient<Shape>, saved: boolean | "won" = false): Store<Shape> {
    const storage = saved ? memory() : null;
    const deps = { randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), replayer: fakeReplayer } as const;
    if (saved) {
      const first = new Store<Shape>({ ...deps, storage });
      first.setSettings({ speed: "instant" });
      first.newRun("regular", { seed: 7 });
      first.settleNow();
      const slot = storageKey(client.ns, KEY.save);
      if (saved === "won") storage!.setItem(slot, JSON.stringify({ ...JSON.parse(storage!.getItem(slot)!), won: true }));
    }
    const store = new Store<Shape>({ ...deps, storage });
    store.toTitle();
    store.settleNow();
    return store;
  }

  /** The cover, drawn on a store at a size of the grid. */
  function cover(store: Store<Shape>, w = 1440, h = 900): string {
    const b = boxFor({ w, h });
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    const send = sendOf(store as unknown as Store<GameShape>);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Cover, { box: b.box, model: store.getSnapshot().model, send })));
  }

  /** Each control the cover draws (as the tips test reads one): its name and whether it anchors a tooltip with words. */
  function controls(html: string): { readonly name: string; readonly tip: string }[] {
    return [...html.matchAll(/<button\b([^>]*)>/g)].map((m) => ({ name: /data-control="([^"]*)"/.exec(m[1]!)?.[1] ?? "", tip: /data-tip="([^"]*)"/.exec(m[1]!)?.[1] ?? "" }));
  }

  const CREDITS = [{ title: "Story", lines: [{ line: "A line of credit.", page: null }] }] as const;

  /** One of the title's videos, whole. */
  const video = (html: string, control: string): string => new RegExp(`<button\\b[^>]*data-control="${control}"[^>]*>[\\s\\S]*?</button>`).exec(html)![0];

  describe("the cover", () => {
    const lit = (html: string): string[] => [...html.matchAll(/<button[^>]*data-lit[^>]*>/g)].map((m) => /data-control="([^"]*)"/.exec(m[0])![1]!);
    it("says its tagline in his chalk, and the game's title and hook", async () => {
      const client = await clientWith(CREDITS);
      const html = cover(titleStore(client));
      expect(html).toContain(`color:${CHALK}`);
      expect(textOf(html)).toContain(COVER_LINE);
      // 2026-12-10, beast LN17 (the owner's example, built as given): the cover's line word for word. Regression (the
      // verifier, T7 r10, 2026-12-15): emptied, it passed every test, which read it through its own constant.
      expect(textOf(html)).toContain("Like & shut the door");
      expect(textOf(html)).toContain(client.words.title);
    });
    // Regression (the looker-screen, T7 r1 p1, 2026-12-11): with a run saved, the big disc said NEW RUN and CONTINUE was
    // the small button, so the plain press threw the run away for a new one.
    it("takes up a saved run from the first and lit of its videos, and says where it stands", async () => {
      const store = titleStore(await clientWith(CREDITS), true);
      expect(store.getSnapshot().shell.save.kind).toBe("ok");
      const html = cover(store);
      expect(controls(html).map((c) => c.name)).toEqual(["continue", "new-regular", "new-hard", "lesson", "settings", "credits"]);
      expect(lit(html)).toEqual(["continue"]);
      expect(textOf(video(html, "continue"))).toBe("Continue");
      expect(/data-region="goes-on"[^>]*>(.*?)</.exec(html)?.[1]).toMatch(/^Act 1, stop \d+ of \d+\. \d+ of \d+ health\.$/);
    });
    // Regression (T7 r10, dress): the shell's title reaches the credits (B5.26-licence), and round 1's cover, drawn in its
    // place, did not, so a player on the cover reached them only through the settings.
    it("reaches the credits for a game with credits, and draws no CREDITS control for a game with none", async () => {
      expect(controls(cover(titleStore(await clientWith(CREDITS)))).map((c) => c.name)).toContain("credits");
      expect(controls(cover(titleStore(await clientWith([])))).map((c) => c.name)).not.toContain("credits");
    });
  });
});

// The Beast's runs as the browser remembers them (ran.tsx; the shell's session/past.ts; the owner, 2026-12-22: "I want to
// try streaking on these runs."): what beat him on a lost run's pages, what the run did to his wins in a row, and the
// line and the marks by New Run on the cover.
describe("how it ran", () => {
  const DESK: Size = { w: 1440, h: 900 };
  const PHONE: Size = { w: 750, h: 340 };

  const past = (runs: string): Past => [...runs].reduce((p, x) => withRun(p, { won: x === "W", difficulty: "hard", at: null, where: null, by: null }).past, NO_PAST);

  /** A page over a browser that holds `kept` and, where given, a save. */
  function page(kept: Past, save: Envelope<Shape> | null = null) {
    const storage = memoryStore();
    writePast(storage, client.ns, kept);
    if (save !== null) storage.setItem(storageKey(client.ns, KEY.save), JSON.stringify(save));
    const clock = new ManualClock();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    return { store, clock };
  }

  function draw(store: Store<Shape>, size: Size): string {
    const b = boxFor(size, size.h < 500 ? "phone" : "desk");
    if (!b.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  }

  /** The markup from one mark on, up to another. */
  const between = (m: string, from: string, to: string): string => m.slice(m.indexOf(from), m.indexOf(to, m.indexOf(from)));
  const next = (store: Store<Shape>) => store.send({ kind: "local", msg: { t: "scene" } });

  /** A run on Hard with nothing played, every turn ended, until it is lost. */
  function lost(kept: Past) {
    const { store, clock } = page(kept);
    store.newRun("hard", { seed: 1, intro: false });
    for (let i = 0; i < 80 && store.getSnapshot().legal.length > 0; i++) {
      const s = store.getSnapshot();
      store.press((s.legal.find((l) => (l.key as string) === "endTurn:press") ?? s.legal[0]!).key);
      clock.advance(1_000);
    }
    expect(store.ended()?.won).toBe(false);
    return store;
  }

  describe("a lost run", () => {
    it("shows what beat him, by its picture and its name, and what it did to his wins in a row, over the picture of its first page", () => {
      const store = lost(past("WWWWWLWWW"));
      const by = store.ended()!.by!;
      expect(game.content.enemies[by.foe as never]).toBeDefined();
      for (const size of [DESK, PHONE]) {
        const pinned = between(draw(store, size), 'data-region="scene-picture"', "data-scene-lines=");
        expect(pinned).toContain('data-region="beat-by"');
        expect(pinned).toContain(`data-foe-picture="${by.foe}"`);
        expect(pinned).toContain(by.name);
        expect(pinned).toContain("Your 3 in a row ends here. Best 5.");
      }
    });

    it("calls a lost dare what beat him where its forfeit took the last of his health", () => {
      const o = engine.observe(engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh));
      const hurt = { e: "hp", unit: { unit: "player" }, delta: -4, after: 0, cause: "hit" };
      const end = (shown: unknown[]) => ({ before: o, after: o, shown }) as unknown as Committed<Shape>;
      expect(runSaid(o, end([{ block: "turnStart", label: "Turn 3", children: [{ e: "mech", by: DARE, ev: "forfeit", n: 4 }, hurt] }])).by).toEqual({ name: LOST_DARE, foe: null });
      const foe = o.screen.view === "encounter" ? o.screen.enemies[0]! : null;
      expect(runSaid(o, end([{ e: "mech", by: DARE, ev: "forfeit", n: 4 }, { block: "enemyAct", label: foe!.name, children: [hurt] }])).by).toEqual({ name: foe!.name, foe: foe!.enemy });
    });
  });

  // As asked, 2026-12-24, in these words.
  it("says under CONTINUE at which stop of how many he stands, and his health of how much, and says that place so before it gives the run up", () => {
    const o = engine.observe(engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh)), map = o.run.map!;
    const rows = Math.max(...map.stops.map((s) => s.row)) + 1;
    const at = (row: number | null) => ({ ...o, run: { ...o.run, act: 1, hp: 58, maxHp: 70, map: { ...map, at: row === null ? null : map.stops.find((s) => s.row === row)!.id } } }) as typeof o;
    expect([goesOn(at(3)), goesOn(at(null))]).toEqual([`Act 1, stop 4 of ${rows}. 58 of 70 health.`, "Act 1. 58 of 70 health."]);
    expect(givesUpQuestion({ where: runSaid(at(3), null).where, difficulty: "regular", ends: 0 })).toBe(`You have a run in act 1, stop 4 of ${rows} on Regular. Press again to give it up`);
  });

  describe("the ending's last page", () => {
    const frames = script(null).frames;
    const state = (id: string) => frames.find((f) => f.id === id)!.save as BeastState;
    const last = (s: BeastState, end: { readonly won: boolean }) => {
      const env: Envelope<Shape> = { v: ENVELOPE_VERSION, game: client.ns, schema: engine.schema, contentHash: engine.contentHash(null)!, variant: null, state: s, profile: engine.profiles.fresh, kept: null, rec: null, undo: null, ...(end.won ? { won: true } : {}), run: { difficulty: "hard", fought: true, end: { won: end.won, difficulty: "hard", row: 4, best: 4, wins: 9, record: end.won } } };
      const { store } = page(past("WWWW"), end.won ? env : null);
      if (end.won) store.continueRun();
      else store.loadFixture(s);
      for (let i = 1; i < endingPagesOf(engine.observe(s)).length; i++) next(store);
      return store;
    };

    it("says under a won run what it made of his wins in a row", () => {
      const store = last(state("ending-won"), { won: true });
      for (const size of [DESK, PHONE]) {
        const lines = draw(store, size).split("data-scene-lines=")[1]!;
        expect(lines.indexOf(WON_WORDS)).toBeGreaterThan(-1);
        expect(lines.indexOf("4 in a row on Hard. Your best yet.")).toBeGreaterThan(lines.indexOf(WON_WORDS));
      }
    });
  });

  describe("the cover", () => {
    it("says his wins in a row and marks his last runs by his ways to begin, and nothing to a browser that never finished one", () => {
      for (const size of [DESK, PHONE]) {
        const m = draw(page(past("WWWWWLWWW")).store, size);
        expect(m).toContain("3 in a row on Hard. Best 5.");
        expect(m.split('data-past-run="').length - 1).toBe(size === PHONE ? 4 : 9);
        expect(draw(page(NO_PAST).store, size)).not.toContain('data-region="past"');
      }
    });
  });
});

// The lesson (lesson.ts): its small fight played by the game's own engine as its sentences say, each step done by doing it;
// the wrong move of the last one bursts the cage; what each sentence points at is on both forms' pages.
describe("the lesson", () => {
  type Seen = TutorialSeen<Shape>;

  /** The lesson at a step, played by his plays, going from step to step as the shell does (packages/shell/src/wiki/Coached.tsx). */
  function lessonAt(id: string, state: BeastState) {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(state);
    const obs = (): BeastObs => store.getSnapshot().obs as BeastObs;
    let at = coached.steps.findIndex((s) => s.id === id);
    let from = obs();
    const seen = (input: Seen["input"] = "mouse"): Seen => ({ model: store.getSnapshot().model as Seen["model"], obs: obs(), page: "fight", step: store.lastStep() as Seen["step"], input });
    const step = (): CoachedStep<Shape> | undefined => coached.steps[at];
    const goOn = (): void => {
      while (step()?.done(seen(), from) === true) {
        at++;
        from = obs();
      }
    };
    const act = (key: string): void => {
      store.send({ kind: "act", key: key as never });
      goOn();
    };
    const uid = (k: KindKey): number => encounterOf(obs())!.hand.find((h) => h.card === kindId(k))!.uid as unknown as number;
    return {
      obs,
      seen,
      step: () => step()?.id ?? "end",
      says: () => step()!.says(seen()),
      points: () => targetOf(step()!, seen()),
      missed: () => step()!.missed(seen(), from),
      pick: (k: KindKey) => store.send({ kind: "local", msg: { t: "aim", card: uid(k) } }),
      drop: () => store.send({ kind: "local", msg: { t: "drop" } }),
      /** Plays a card of the kind, on the first thing it can go to. */
      play: (k: KindKey) => act(store.getSnapshot().model!.legal.find((l) => l.action.t === "play" && (l.action.card as unknown as number) === uid(k))!.key),
      endTurn: () => act("endTurn:press"),
      undo: () => store.undo(),
      page: (size: { readonly w: number; readonly h: number }, form?: "phone"): string => {
        const b = form === undefined ? boxFor(size) : boxFor(size, form);
        if (!b.ok) throw new Error("no box");
        return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
      },
    };
  }

  /** What a selector of the lesson's names, looked for in markup: its first part's attributes on one tag. */
  const drawn = (markup: string, selector: string): boolean =>
    selector.split(",").some((one) => {
      const attrs = [...one.trim().split(" ").at(-1)!.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]!);
      return [...markup.matchAll(/<[a-z][^>]*>/g)].some(([t]) => attrs.every((a) => t.includes(a)));
    });

  const SIZES = [[{ w: 1728, h: 934 }, undefined], [{ w: 844, h: 390 }, "phone"]] as const;

  describe("the lesson's fight", () => {
    it("goes through its first turn as its sentences say, each step done by doing it", () => {
      const l = lessonAt("aim", firstTurn());
      const rings = (what: string): void => {
        for (const [size, form] of SIZES) expect(drawn(l.page(size, form), l.points()), `${what}, ${size.w}x${size.h}: ${l.points()}`).toBe(true);
      };
      l.pick("put_up_bars");
      expect(l.says()).toBe("Now the cage.");
      l.drop();
      expect(l.says()).toBe("Click a card.");
      expect(l.points()).toContain(TAKES_THING);
      rings("a card");
      l.pick("surprise");
      expect(l.says()).toBe("Now the thing to frighten.");
      l.play("surprise");
      expect([l.step(), l.says()]).toEqual(["fill", "Frighten it until it runs into your cage."]);
      l.play("surprise");
      expect([l.step(), l.says()]).toEqual(["loud", "Loud frightens everything, even in your cage."]);
      rings("the Loud card");
      const before = cageOf(l.obs())!;
      l.pick("hello");
      expect(l.says()).toBe("Now the room: they all hear it.");
      l.play("hello");
      const after = cageOf(l.obs())!;
      // The rule nobody expects is on the page as the sentence said it: the caged one pushes harder.
      expect(after.push).toBeGreaterThan(before.push);
      expect([l.step(), l.says()]).toEqual(["bars", "It pushes 9. Put up 9 bars."]);
      rings("a card that puts up bars");
      l.play("put_up_bars");
      expect(l.says()).toBe("It pushes 9. Put up 3 more bars.");
      l.play("put_up_bars");
      expect([l.step(), l.says()]).toEqual(["door", "End the turn. The door shuts it in."]);
      expect(l.points()).toContain(CONTROL.endTurn);
      rings("END TURN");
      expect(l.missed()).toBe(false);
      l.endTurn();
      expect([l.step(), l.says()]).toEqual(["both", "Shut both in together. It pays double."]);
      const next = coached.steps.at(-1)!;
      expect(next.serves!(l.seen())).toBe(true);
      rings("the shout");
    });

    it("is won in its second turn by the shout and the bars, both in one cell, and lost by a scare first", () => {
      const won = lessonAt("both", secondTurn());
      for (const k of ["hello", "put_up_bars", "put_up_bars"] as const) won.play(k);
      expect(cageOf(won.obs())!.door).toMatchObject({ heads: 2, short: 0 });
      won.endTurn();
      expect(won.step()).toBe("end");
      const paid = won.obs().paid!.cells.map((c) => c.pays);
      expect(paid).toEqual([1, 4]);
      expect(coached.end!.says).toBe(`Two at once pay ${paid[1]}, not ${2 * paid[0]!}.`);
      const greedy = lessonAt("both", secondTurn());
      for (const k of ["surprise", "hello", "put_up_bars", "put_up_bars"] as const) greedy.play(k);
      greedy.endTurn();
      expect(greedy.step()).toBe("both");
      expect(greedy.missed()).toBe(true);
    });

    // Regression (2026-12-23): bars put up and the turn ended at the Loud sentence, it stood there again as it was, as if the press had been lost.
    it("says \"Again.\" before the sentence of a step begun over", () => {
      const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.openCoached();
      // It opens as a fight does, whose first press waits for the still moment after it (as asked, 2026-12-25).
      clock.advance(INERT_MS);
      const line = (): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(CoachedLayer, { page: "fight", covered: false, frame: null, box: { w: 1728, h: 934 } }))).split('data-words="line"')[1]!;
      const step = (): CoachedStep<Shape> => coached.steps[store.getSnapshot().shell.coached!.at]!;
      const seen = (): Seen => ({ model: store.getSnapshot().model as Seen["model"], obs: store.getSnapshot().obs as BeastObs, page: "fight", step: store.lastStep() as Seen["step"], input: "mouse" });
      const act = (key: string): void => void store.send({ kind: "act", key: key as never });
      const play = (k: KindKey): void => act(store.getSnapshot().model!.legal.find((l) => l.action.t === "play" && encounterOf(seen().obs)!.hand.some((h) => l.action.t === "play" && h.uid === l.action.card && h.card === kindId(k)))!.key);
      for (const k of ["surprise", "surprise"] as const) {
        play(k);
        while (step().done(seen(), store.coachedFrom() as BeastObs)) store.coachedNext(true);
      }
      expect(step().id).toBe("loud");
      expect(line()).not.toContain("Again.");
      play("put_up_bars");
      act("endTurn:press");
      expect(step().missed(seen(), store.coachedFrom() as BeastObs)).toBe(true);
      store.coachedBack();
      expect(line()).toContain("<b>Again. </b>Loud frightens everything, even in your cage.");
    });
  });
});

// Bug (seen on film, 2026-12-25): the Tutorial stood there finished, its bears in the hall and its cards in his hand, where
describe("the lesson opens", () => {
  /** What stands on the page as a fight opens, picture by picture, and how long it takes. */
  function opening(opens: (store: Store<Shape>) => void) {
    const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock, storage: null, replayer: createReplayer });
    opens(store);
    const seen = new Set<string>();
    let ms = 0;
    for (; ms < 9000 && store.replayer.busy(); ms += 10, clock.advance(10)) seen.add(((e) => `${e?.enemies.length ?? 0} and ${e?.hand.length ?? 0}`)(store.getSnapshot().model!.view!.encounter));
    return { seen: [...seen], ms };
  }

  it("opens the lesson as a fight: foes come into an empty hall, then cards, one by one, and no longer than in a run's first", () => {
    const lesson = opening((s) => s.openTutorial());
    expect(lesson.seen).toEqual(["0 and 0", "1 and 0", "2 and 0", "3 and 0", "3 and 1", "3 and 2", "3 and 3", "3 and 4", "3 and 5"]);
    expect(lesson.ms).toBeLessThanOrEqual(opening((s) => (s.newRun("regular"), s.closeIntro())).ms);
  });
});

// What a won fight pays is the end screen of his video (end-screen.tsx; as asked, 2026-12-23): the picture he won in stands
// still behind it as he won it, the cards are stills over it, SKIP stands at the lower right, and there is no headline.
describe("the end screen of a won fight", () => {
  /** Act 1's moths, all of them behind the bars: the door pressed next wins it. */
  function paid(clock = new ManualClock()): Store<Shape> {
    const frame = client.frames.scripted(null).find((x) => x.id === "encounter-beast_moths");
    const state = edit(structuredClone(frame!.save) as GameState, (es, c) => {
      c.bars = 90;
      for (const e of es.enc.enemies) putIn(es, c, e.uid);
    }, game);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(state as Shape["state"]);
    store.settleNow();
    expect(store.send({ kind: "act", key: "endTurn:press" as never })).toBeNull();
    store.settleNow();
    return store;
  }

  describe("the end screen of a won fight", () => {
    // Regression (filmed on a Mac, 2026-12-23): nothing played from the door that won the fight until a card was taken.
    it.each(["full", "reduced"] as const)("is quiet while its pay is counted, and has the act's music back once that has rung out: motion %s", async (motion) => {
      const clock = new ManualClock(), store = paid(clock);
      store.setSettings({ motion });
      const quiet = (): boolean => { const { model } = store.getSnapshot(); return audio.hush!("reward", model.obs, model) > 0; };
      expect(quiet()).toBe(true);
      const page = openDocument();
      const { createRoot } = await import("react-dom/client");
      const root = createRoot(page as never);
      const Purse = () => createElement("p", null, usePurseWaits(useSnap().model as Model) ? "as it was" : "paid");
      await act(async () => root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Purse))));
      const told: string[] = [];
      for (let ms = 0; ms <= 1500; ms += 50) {
        told.push(`${page.textContent}, ${quiet() ? "alone" : "with music"}`);
        await act(async () => clock.advance(50));
      }
      await act(async () => root.unmount());
      expect([...new Set(told)]).toEqual(motion === "reduced" ? ["paid, with music"] : ["as it was, alone", "paid, alone", "paid, with music"]);
    });
  });
});

// An act's seam (seam.ts; the unit run, G2, 2026-12-17): the step that ends an act tells its closing and the next act's
// opening (core `actEnded`, `actStarted`), and the page draws them as a row's scene is drawn, the closing's pictures
describe("between two acts", () => {
  /** An observation of the pack's first page, moved to `act` on `day` with `flags`, read with no client fields beyond these. */
  function obsAt(act: number, day: number, flags: readonly string[] = []): BeastObs {
    const o = observe(game, newRun(game, { seed: seed(11), difficulty: "regular", profile: NEW_PROFILE }));
    return { ...o, run: { ...o.run, act, day, flags: [...o.run.flags, ...flags] }, turn: null, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] } as unknown as BeastObs;
  }

  const event = (e: Record<string, unknown>): GameEvent => e as unknown as GameEvent;
  const block = (children: readonly unknown[]): Block<GameEvent> => ({ block: "turn", label: "", children }) as unknown as Block<GameEvent>;

  // ---- on the pack's three acts ------------------------------------------------------------------------------------------

  /** The step that ends Act 1: a run of the pack from its start, played by the greedy player, whom nothing in it can kill, until a step tells the act's end. */
  function actOneEnds(): { readonly before: GameState; readonly by: unknown; readonly after: GameState; readonly shown: readonly unknown[] } {
    const r0 = rand(3);
    const start = newRun(game, { seed: seed(70_003), difficulty: "regular", profile: NEW_PROFILE });
    let s: GameState = { ...start, run: { ...start.run, hp: 999, maxHp: 999 } };
    for (let i = 0; i < 4000; i++) {
      const g = gameOf(s);
      const legal = legalActions(g, s);
      const by = greedyPolicy(r0, legal, s, g).action;
      const r = step(g, s, by, { events: true });
      if (!r.ok) break;
      if (JSON.stringify(r.events).includes('"e":"actEnded"')) return { before: s, by, after: r.state, shown: r.events };
      s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
    }
    throw new Error("no step ended Act 1");
  }

  // As asked, 2026-12-23: a scene between acts plays by itself the first time a browser comes to it; after that the act's end
  // goes straight on, and THE STORY holds those seen.
  describe("a scene between acts, once a browser", () => {
    const store = (): Store<Shape> => {
      const s = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      s.setSettings({ speed: "instant" });
      return s;
    };
    const over = (s: Store<Shape>): string | null => client.views.over(s.getSnapshot().model!)?.name ?? null;

    it("plays as Act 1 ends, and not again once it was gone through", () => {
      const { before, by } = actOneEnds();
      const ends = (s: Store<Shape>): void => {
        const key = s.getSnapshot().legal.find((l) => JSON.stringify(l.action) === JSON.stringify(by))!.key;
        expect(s.press(key)).toBeNull();
        s.settleNow();
      };
      const first = store();
      first.loadFixture(JSON.parse(JSON.stringify(before)) as BeastState);
      ends(first);
      expect(over(first)).toBe("scene:1");
      const pictures = scenesNow(first.getSnapshot().model!).length;
      const closing = scenesNow(first.getSnapshot().model!)[0]!.picture!.replace("scene/", "");
      for (let i = 1; i < pictures; i++) first.send({ kind: "local", msg: { t: "scene" } });
      // Not seen until its last picture is gone on from.
      expect(first.getSnapshot().model!.history?.scenes).toBeUndefined();
      first.send({ kind: "local", msg: { t: "scene" } });
      expect(over(first) ?? "").not.toMatch(/^scene/);
      const kept = first.getSnapshot().model!.history!;
      expect(kept.scenes).toEqual([closing]);

      const again = store();
      again.loadFixture(JSON.parse(JSON.stringify(before)) as BeastState);
      again.send({ kind: "local", msg: { t: "history", history: kept } });
      ends(again);
      expect(scenesNow(again.getSnapshot().model!)).toEqual([]);
      expect(over(again) ?? "").not.toMatch(/^scene/);
      expect(again.getSnapshot().model!.obs!.run.act).toBe(2);
    });

    // Regression (2026-12-24, the bosses beaten one after another): every closing of an act was seen as the one, so whoever
    // had seen the Grey Man shut in never saw the page with SCP-939 in the cage.
    it("plays an act's end once for each boss it shuts in", () => {
      const o = obsAt(2, 1);
      const ends = (panel: string, scenes: readonly string[]) => {
        const ended = event({ e: "actEnded", act: 1, panels: [{ panel, lines: [{ name: "Ruth", says: "Out." }] }] });
        const local = slice.onStep!({ key: "x", action: { t: "endTurn" }, before: o, after: o, shown: [ended], lines: [], ended: null } as never, { ...slice.init(), history: { videos: [], book: [], scenes } });
        return { plays: local.seam !== undefined && local.seam !== null, seen: slice.update(local, { t: "scene", to: 1 }, o).history?.scenes };
      };
      expect(ends("scene/a1-close-939", ["a1-close"])).toEqual({ plays: true, seen: ["a1-close", "a1-close-939"] });
      expect(ends("scene/a1-close", ["a1-close-939"]).plays).toBe(true);
      expect(ends("scene/a1-close-939", ["a1-close", "a1-close-939"]).plays).toBe(false);
    });
  });

  // ---- the chapter the bar names while a seam plays -----------------------------------------------------------------------

  describe("a seam on a slow line", () => {
    // Regression (2026-12-22): the scene waited until its picture was decoded, so on a line of 75 KB a second the act's
    // close stood unseen for seconds, and the next act's first fight stood open under it with its cards to be pressed.
    it("stands over the page before its picture is here, its frame drawn in code", () => {
      vi.stubGlobal("Image", class {});
      try {
        const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
        store.loadFixture(JSON.parse(JSON.stringify(atAct(packRun({ seed: 7, difficulty: "regular", variant: null }), 2))) as BeastState);
        const seam = { ended: 1, began: 2, name: "The Offices", closing: 1, pictures: [{ picture: "scene/a1-close", lines: [] }] };
        const model = { ...store.getSnapshot().model, seam } as never;
        const b = boxFor({ w: 1440, h: 900 });
        if (!b.ok) throw new Error("no box at 1440 by 900");
        const over = client.views.over(model)!;
        expect(over.name).toMatch(/^scene/);
        const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(over.view as never, { model, send: () => {}, box: b.box } as never)));
        expect(page).toMatch(/data-move-on="scene"/);
        expect(page).toContain("scene/a1-close");
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });

  describe("a scene of more than one picture", () => {
    // Regression (a first-time player, 2026-12-22): the opening had a SKIP and the scenes after it had none.
    it("has a SKIP until its last picture, which leaves the whole scene", () => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.loadFixture(JSON.parse(JSON.stringify(atAct(packRun({ seed: 7, difficulty: "regular", variant: null }), 2))) as BeastState);
      const b = boxFor({ w: 1440, h: 900 });
      if (!b.ok) throw new Error("no box at 1440 by 900");
      const seam = { ended: 1, began: 2, name: "The Offices", closing: 1, pictures: ["scene/a1-close", "scene/a2-close"].map((picture) => ({ picture, lines: [] })) };
      const at = (scene: number) => ({ ...store.getSnapshot().model, seam, scene }) as never;
      const props = (scene: number) => ({ model: at(scene), send: () => {}, box: b.box }) as never;
      const html = (scene: number): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(client.views.over(at(scene))!.view as never, props(scene))));
      expect(html(0)).toContain('data-control="scene-skip"');
      expect(html(1)).not.toContain('data-control="scene-skip"');
      const { scene } = slice.update({ scene: 0 } as never, { t: "scene", to: scenesNow(at(0)).length }, null);
      expect(client.views.over(at(scene))).toBeNull();
    });
  });

  describe("the scene after the Doorman", () => {
    // Regression (seen on film, 2026-12-25): it lay over his last door from the press that shut it, and the slam was never seen.
    it("comes once the page has turned from his fight, and not while his last door is told", () => {
      const fight = { screen: { view: "encounter" }, run: {} } as never, after = { screen: { view: "board" }, run: { onward: "the-last-room" } } as never;
      expect(atTheScene({ obs: after, shown: fight })).toBe(false);
      expect(atTheScene({ obs: after, shown: after })).toBe(true);
    });

    // Regression (played, 2026-12-25): it stood on the page he left once he had chosen, and held what he had chosen behind it for good.
    it("goes as he chooses a way, though the page that is shown is still the one he left", () => {
      const after = { screen: { view: "board" }, run: { onward: "the-last-room" } } as never;
      for (const view of ["encounter", "over"]) expect(atTheScene({ obs: { screen: { view }, run: {} } as never, shown: after }), view).toBe(false);
    });
  });
});

// A won run's last page: what it was, the block of the very things he shut in, and the ways on.
describe("a won run", () => {
  const fight = newRun(game, { seed: seed(3), difficulty: "regular", profile: NEW_PROFILE }) as unknown as BeastState;
  const store = storeAt(fight), model = store.getSnapshot().model as Model;
  const BLOCK: readonly BlockCell[] = [
    { heads: 2, kinds: ["beast_moth", "beast_chair"], classes: ["safe", "safe"], days: 4, hundred: false },
    { heads: 1, kinds: ["beast_guard"], classes: ["euclid"], days: 103, hundred: true },
  ];
  const PANELS = [
    { panel: "scene/a3-end", lines: [{ name: "the Beast", says: "Everybody, this is SCP-3125.", narrated: true }] },
    { panel: "scene/a3-end-2", lines: [{ name: "SCP-3125", says: "Stop looking at me." }, { name: "the Beast", says: "Congratulations! You're famous.", narrated: true }] },
  ];
  const won = (block: readonly BlockCell[]) => ({ ...model.obs, screen: { view: "over", result: "won", ending: PANELS }, block, inCells: block.reduce((a, c) => a + c.heads, 0), legal: [] }) as unknown as BeastObs;
  const Ending = viewsOf(DRESS).ending!;
  const draw = (obs: BeastObs, scene = endingPagesOf(obs).length - 1) => plain(inPage(store, boxAt("desk"), <Ending box={boxAt("desk")} model={{ ...model, obs, shown: obs, legal: [], scene }} send={() => {}} />));

  // Regression (2026-12-17): what the run was stood small at the card's foot under an empty band; it stands in the band, once.
  it("ends a won run on the end card: what it was, his block pinned up, the next video and the title, each with what it does", () => {
    const card = draw(won(BLOCK));
    expect(card.slice(card.indexOf("data-scene-lines="))).toMatch(new RegExp(`^[^]*?data-caption[^>]*>[^]*?>${WON_WORDS}<`));
    expect(card.split(WON_WORDS)).toHaveLength(2);
    expect(card).toMatch(new RegExp(`data-tip="${AGAIN_WORDS.won}"[^>]*data-control="again"[^>]*>${AGAIN_WORDS.won}, on Regular<`));
    expect(card).toContain(`data-tip="${ENDING_TIPS.title.title}" data-tip-line="${ENDING_TIPS.title.line}"`);
    for (const control of ["new-hard", CONTROL.toTitle]) expect(card).toContain(`data-control="${control}"`);
    expect(card).not.toContain('data-control="ending-continue"');
    expect(card.split("data-block-cell=")).toHaveLength(BLOCK.length + 1);
    expect(card).toContain(`data-value-of="cell-days:1">${BLOCK[1]!.days}<`);
  });

  // As asked, 2026-12-23: the very things he shut in, each cell theirs, and not a picture that is the same for every run.
  it("shows a won run's last picture with the very things he shut in, and nobody who is elsewhere by then", () => {
    const caught = (block: readonly BlockCell[]) => [...draw(won(block), 2).matchAll(/data-caught="([a-z0-9_]+)"/g)].map((m) => m[1]!);
    // The Doorman holds the Beast's own door and SCP-3125 is in its room, so neither has a cell of the block.
    const elsewhere = (["gate_one", "gate_two", "gate_chains", "gate_fire", "scp_3125"] as const).map((e): BlockCell => ({ heads: 1, kinds: [foeId(e)], classes: ["keter"], days: 0, hundred: false }));
    for (const block of [BLOCK, [...BLOCK, ...elsewhere]]) expect(caught(block)).toEqual(BLOCK.flatMap((c) => c.kinds));
    expect(caught([])).toEqual([]);
    expect(draw(won([]), 2)).toContain('data-back-in="0"');
  });

  it("draws the deck in its drawer the same wherever a copy lies in a fight", () => {
    const moved = structuredClone(fight) as BeastState & { screen: { enc: { piles: { hand: { uid: number }[]; discard: number[] } } } };
    moved.screen.enc.piles.discard = moved.screen.enc.piles.hand.map((h) => h.uid);
    moved.screen.enc.piles.hand = [];
    const Deck = viewsOf(null).drawers["deck"]!;
    const drawer = (s: BeastState) => { const at = storeAt(s); return inPage(at, boxAt("desk"), <Deck box={boxAt("desk")} model={at.getSnapshot().model as Model} send={() => {}} />); };
    expect(drawer(moved)).toBe(drawer(fight));
  });
});
