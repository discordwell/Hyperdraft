// "A LOST RUN REWINDS: the picture stops at the blow that felled him, the tape runs back through this run's stops in two
// seconds and halts at the first cage, and SHOOT IT AGAIN goes on from there." (Asked for in these words, 2026-12-23;
// rewind.tsx, run-tape.ts.)
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/rewind.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape, MotionSetting, Speed } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { type TextSize, textPx } from "../../../../packages/shell/src/theme/text.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PATCHES } from "../../audio/patches.ts";
import { GATE_DECKS } from "../../content/gate-decks.ts";
import { game } from "../../content/index.ts";
import { CAGE } from "../../mechanics/types.ts";
import { look } from "../art.tsx";
import { beforeGate } from "../gate.ts";
import client from "../index.tsx";
import { tapeNow } from "../rewind.tsx";
import { stageScene } from "../room-behind.tsx";
import { TAPE_WAITS, WINDS, mayRun, openedIn, speedOf, tapeFrames, tapeOf, tapeTimes, timeAt, wound } from "../run-tape.ts";
import type { BeastObs, BlockCell, KeptPlan, Shape } from "../shape.tsx";
import { HERO } from "../shape.tsx";
import { lostIn } from "../slice.tsx";
import { turn } from "../turns.ts";
import { endingLines, route } from "../views.tsx";
import { script } from "./scripted.ts";

const DESK = boxOf(1728, 934), PHONE = boxOf(844, 390, "phone");
function boxOf(w: number, h: number, form: "desk" | "phone" = "desk"): DesignBox {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
}
const frames = script(null).frames;
/** A frame's run, with one cell in his block. */
function saved(id: string): GameState {
  const state = structuredClone(frames.find((x) => x.id === id)!.save) as GameState;
  const mech = { ...state.run.mech, [CAGE]: { ...(state.run.mech?.[CAGE] as object), cells: [{ heads: 1, kinds: ["beast_moth"], classes: [], row: 1, hundred: false }] } } as NonNullable<typeof state.run.mech>;
  return { ...state, run: { ...state.run, mech } };
}

/** A fight's state played on, with one health left, until something fells him. */
function fell(state: GameState, settings: { readonly speed: Speed; readonly motion?: MotionSetting } = { speed: "normal", motion: "full" }): Store<Shape> {
  state.run.hp = 1;
  const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings(settings);
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  for (let i = 0; i < 20 && store.obs()!.screen.view === "encounter"; i++) {
    const legal = store.obs()!.legal, end = legal.find((l) => l.key === "endTurn:press") ?? legal[0]!;
    expect(store.send({ kind: "act", key: end.key as never })).toBeNull();
    store.settleNow();
  }
  expect(store.obs()!.screen).toMatchObject({ view: "over", result: "lost" });
  return store;
}
const modelOf = (store: Store<Shape>) => store.getSnapshot().model;
const pageOf = (store: Store<Shape>, box = DESK): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
const controls = (markup: string): readonly string[] => [...markup.slice(markup.indexOf('data-region="scene"')).matchAll(/data-control="([^"]+)"/g)].map((x) => x[1]!);

const stop = (row: number, kind: string, name?: string, been: "taken" | "passed" = "taken") => ({ id: `${row}${been}`, kind, row, col: 0, been, ...(name === undefined ? {} : { name }) });
const plan = (act: number, ...stops: ReturnType<typeof stop>[]): KeptPlan => ({ act, map: { stops, paths: [], kinds: {}, at: null } });

describe("the stops on the tape", () => {
  const cell = (days: number, ...kinds: string[]): BlockCell => ({ heads: kinds.length, kinds, classes: [], days, hundred: false });
  // The third room of Act 2: rows 1 to 12 are Act 1's.
  const o = { run: { act: 2, day: 3 }, block: [cell(14, "beast_moth"), cell(13, "beast_moth", "beast_hands"), cell(3, "beast_last"), cell(1, "beast_guard")] } as unknown as Pick<BeastObs, "run" | "block">;
  const acts = [
    plan(1, stop(0, "open", "The Moth Catcher"), stop(1, "fight", "The Drain"), stop(1, "fight", "The Tenant", "passed"), stop(4, "rest"), stop(11, "last")),
    plan(2, stop(0, "open", "Nets"), stop(1, "odd", "The Post Room"), stop(2, "hard", "One to One")),
  ];

  it("run from the newest back, without the room he fell in and the run's first, which the stage draws, and without one he walked past", () => {
    expect(tapeOf(o, acts).map((s) => [s.act, s.kind])).toEqual([[2, "odd"], [2, "open"], [1, "last"], [1, "rest"], [1, "fight"]]);
  });

  it("say who stood there and who went into the cage, by the cells' days", () => {
    const [post, nets, boss, rest, drain] = tapeOf(o, acts);
    expect(post!.met.filter((x) => x.caught).map((x) => x.enemy)).toEqual(["beast_guard"]);
    // Nobody was shut in at Nets: everybody its fight began with stood outside.
    expect(nets!.met.length).toBeGreaterThan(0);
    expect(nets!.met.every((x) => !x.caught)).toBe(true);
    expect(boss!.met).toEqual([{ enemy: "beast_last", caught: true }]);
    expect(rest!.met).toEqual([]);
    expect(drain!.met.filter((x) => x.caught).map((x) => x.enemy)).toEqual(["beast_moth", "beast_hands"]);
  });

  it("are what is known, in a run an older build saved without the plan of an act", () => {
    expect(tapeOf(o, [acts[1]!]).map((s) => s.act)).toEqual([2, 2]);
    expect(tapeOf(o, [])).toEqual([]);
    expect(openedIn([acts[1]!])).toBeNull();
  });
});

describe("how the tape runs", () => {
  it("takes two seconds for a whole run at Normal, less for a short one, and a third of that at Fast", () => {
    expect(tapeTimes(34, "normal").runs).toBe(2000);
    expect(tapeTimes(3, "normal").runs).toBeLessThan(1000);
    for (const n of [0, 3, 34]) expect(tapeTimes(n, "fast").runs).toBeCloseTo(tapeTimes(n, "normal").runs / 3);
  });

  // A software browser took 21 s to build the first room, and both seconds went by unseen (2026-12-23).
  it("begins once the room it halts in is there, or its time for that is up, and never before it has stood still", () => {
    const { still } = tapeTimes(34, "normal");
    expect(mayRun(still - 1, still, true)).toBe(false);
    expect(mayRun(still, still, true)).toBe(true);
    expect(mayRun(TAPE_WAITS - 1, still, false)).toBe(false);
    expect(mayRun(TAPE_WAITS, still, false)).toBe(true);
    // The page itself stood still for as long as the room took: it is there by the next frame, and the tape has all of its time yet.
    expect(mayRun(21_000, still, true)).toBe(true);
  });

  it("goes only back, and its frames in the browser are where it is worked out to be", () => {
    let was = 0;
    for (let t = 0; t <= 1; t += 0.01) {
      expect(wound(t)).toBeGreaterThanOrEqual(was);
      expect(timeAt(wound(t))).toBeCloseTo(t, 1);
      was = wound(t);
    }
    for (const f of tapeFrames(-400, 1000)) expect(Number(/-?[\d.]+/.exec(String(f["transform"]))![0])).toBeCloseTo(-400 + 1000 * wound(f.offset!), 0);
  });

  it("is heard in stretches that run into each other, each short enough that a press which ends the tape ends its sound", () => {
    expect(PATCHES["tape.winds"].ms).toBeGreaterThan(WINDS);
    expect(PATCHES["tape.winds"].ms).toBeLessThan(350);
    expect([speedOf(0), speedOf(0.4), speedOf(1)]).toEqual([0, 1, 0]);
  });

  it("comes on with no turn of the page, and SHOOT IT AGAIN goes on with none", () => {
    expect(turn("fight", "ending:lost")).toBeNull();
    expect(turn("ending:lost", "fight")).toBeNull();
    expect(turn("fight", "ending")).not.toBeNull();
    expect(turn("ending:lost", "title")).not.toBeNull();
  });
});

describe("a lost run's ending", () => {
  const LOST = "encounter-beast_a3_dogs";

  it("stands on the fight's own picture as he fell in it, held still", () => {
    const store = fell(saved(LOST)), m = modelOf(store);
    expect(route(m)).toEqual({ view: "ending", part: "lost" });
    expect(tapeNow(m)).toBe("blow");
    const at = stageScene(m, DESK, "ending")!, was = stageScene({ ...m, ...m.lost! }, DESK)!;
    expect(at.quiet).toEqual({ alive: [] });
    expect({ backdrop: at.backdrop, rect: at.rect, who: at.figures.map((f) => f.id) }).toEqual({ backdrop: was.backdrop, rect: was.rect, who: was.figures.map((f) => f.id) });
  });

  for (const [name, settings] of [["at Instant", { speed: "instant", motion: "full" }], ["with motion reduced", { speed: "normal", motion: "reduced" }]] as const)
    it(`stands at the first cage at once ${name}`, () => {
      const store = fell(saved(LOST), settings);
      expect(tapeNow(modelOf(store))).toBe("first");
      expect(pageOf(store)).toContain('data-tape="halted"');
    });

  // Regression (2026-12-24): at the largest text the last lines of his report lay under the ways on, at every size of page.
  const picturesOf = (box: typeof DESK) => {
    const store = fell(saved(LOST), { speed: "instant" });
    return (text: TextSize) => {
      store.setSettings({ text });
      const page = pageOf(store, box);
      return { page, h: Number(/data-region="scene-picture" style="[^"]*height:([\d.]+)px/.exec(page)![1]) };
    };
  };
  it("gives its lines the room they take as large as the player has them on a desk", () => {
    const picture = picturesOf(DESK);
    for (const text of ["large", "largest"] as const) expect(picture("normal").h - picture(text).h, text).toBeGreaterThanOrEqual(4 * 1.3 * (textPx(20, text) - 20) - 1);
  });

  // Regression (712 by 300, 2026-12-24): there the picture gave that room, and the lines lay over the foot of the empty cage and its price.
  it("sets them closer on a phone, whose picture has no room to give: each row is as tall at every size, and holds its letters", () => {
    const picture = picturesOf(PHONE), was = picture("normal").h;
    for (const text of ["normal", "large", "largest"] as const) {
      const { page, h } = picture(text), row = Number(/\[data-lost-rows\] p\[data-caption\] \{ line-height: ([\d.]+)px/.exec(page)![1]);
      expect(h, text).toBe(was);
      expect(row, text).toBe(1.3 * 20);
      expect(row, text).toBeGreaterThan(textPx(20, text));
    }
  });

  // Regression (2026-12-23): a run opens in one of three rooms, and every tape halted in the one a player's first run opens
  // in. SHOOT IT AGAIN then goes on in the next of them.
  for (const [name, box] of [["desk", DESK], ["phone", PHONE]] as const)
    it(`halts in the very room that run opened in: ${name}`, () => {
      const { coldOpens } = game.content.acts[0], rooms = new Set<string>();
      for (const room of coldOpens) {
        const profile = { ...NEW_PROFILE, runsPlayed: 1, coldOpensSeen: coldOpens.filter((c) => c !== room) };
        const run = client.engine.newRun({ seed: 7, difficulty: "regular", variant: null }, profile);
        expect(run.screen).toMatchObject({ screen: "encounter", enc: { caseId: room } });
        const store = fell(structuredClone(run) as GameState, { speed: "instant" });
        const { quiet, ...halted } = stageScene(modelOf(store), box, "ending")!;
        expect(quiet).toEqual({ alive: [HERO] });
        store.loadFixture(run);
        const opens = stageScene(modelOf(store), box)!;
        // He is alone there: who runs in, who waits and who lies dead on the floor is another in every run. And he sits on that floor, till the next run has him up.
        expect(JSON.parse(JSON.stringify({ ...opens, figures: opens.figures.filter((f) => f.id === HERO), won: "sits" }))).toEqual(JSON.parse(JSON.stringify(halted)));
        rooms.add(halted.backdrop);
      }
      expect(rooms.size).toBe(coldOpens.length);
    });

  it("halts there in a later act too, by the plan of the first", () => {
    const m = modelOf(fell(saved(LOST), { speed: "instant" })), { coldOpens } = game.content.acts[0];
    const halts = (first: string) => stageScene({ ...m, plans: [plan(1, stop(0, "open", first))] }, DESK, "ending")!.backdrop;
    expect(coldOpens.map((c) => halts(game.content.cases[c]!.name))).toEqual(coldOpens.map((c) => look.backdrop(c)));
  });

  it("says every word it said and has every way on it had, on both its pages, at the desk and on a phone", () => {
    for (const box of [DESK, PHONE]) {
      const store = fell(saved(LOST));
      const page = pageOf(store, box);
      for (const l of endingLines(false)) expect(page).toContain(l.text);
      expect(controls(page)).toEqual(["ending-continue", "again"]);
      expect(store.send({ kind: "local", msg: { t: "scene" } })).toBeNull();
      const next = controls(pageOf(store, box));
      expect(next.at(-1)).toBe("again");
      expect(next).toContain("to-title");
    }
  });

  it("is as it was where the last room's script ends the run, from its open door on", () => {
    const start = beforeGate(11, GATE_DECKS[0]!), e = client.engine;
    const s = start as Shape["state"], first = e.legal(e.observe(s)).find((l) => (l.key as string).startsWith("travel:"))!;
    const r = e.step(s, first.key);
    if (!r.ok) throw new Error(r.reason);
    const store = fell(structuredClone(r.state) as GameState), m = modelOf(store);
    // Lost to the Doorman it runs back; the page he saw it from says how far the last room had come.
    expect(tapeNow(m)).toBe("blow");
    const before = m.lost!.shown!, at = (stage: string) => ({ ...before, turn: { ...before.turn!, cage: { ...before.turn!.cage, gate: { ...before.turn!.cage.gate!, stage } } } }) as unknown as BeastObs;
    for (const stage of ["one", "two"]) expect(lostIn({ before: at(stage), after: m.obs!, ended: "lost" }), stage).toBeDefined();
    for (const stage of ["door", "part", "script", "left", "done"]) {
      const lost = lostIn({ before: at(stage), after: m.obs!, ended: "lost" });
      expect(lost, stage).toBeUndefined();
      const scripted = { ...m, lost: null };
      expect(tapeNow(scripted)).toBeNull();
      expect(route(scripted)).toEqual({ view: "ending" });
      expect(stageScene(scripted, DESK, "ending")).toBeNull();
    }
  });

  // As asked, 2026-12-23: a press on the place where SHOOT IT AGAIN is about to stand counts from the blow that felled him on, and never before it.
  it("offers SHOOT IT AGAIN from the blow that felled him on", () => {
    const store = fell(saved(LOST)), m = modelOf(store), ahead = client.views.ahead!, health = (hp: number) => ({ ...m, view: { ...m.view!, hp } });
    expect(ahead(health(1))).toBeNull();
    expect(ahead(health(0))).toBe("again");
    expect(ahead(m)).toBe("again");
    for (const box of [DESK, PHONE]) expect(controls(pageOf(store, box))).toContain("again");
    expect(ahead({ ...health(0), lost: null }), "a run that goes on").toBeNull();
  });

  it("leaves a won run's ending alone", () => {
    const m = modelOf(fell(saved(LOST)));
    const won = { ...m, lost: null, obs: { ...m.obs!, screen: { ...m.obs!.screen, result: "won" } } as BeastObs, shown: { ...m.shown!, screen: { ...m.shown!.screen, result: "won" } } as BeastObs };
    expect(route(won)).toEqual({ view: "ending" });
    expect(stageScene(won, DESK, "ending")).toBeNull();
  });
});
