// An act's seam (seam.ts; the unit run, G2, 2026-12-17): the step that ends an act tells its closing and the next act's
// opening (core `actEnded`, `actStarted`), and the page draws them as a row's scene is drawn, the closing's pictures
// first. A frame opened on that step's state reads the same seam from the observation (`seamAt`). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/seam.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ActDef, EndingSlot, Game, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { HERO, NEW_PROFILE, flagId, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import type { Block, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { DRESS } from "../dress.tsx";
import { atAct, gameOf, packRun } from "../acts.ts";
import client from "../index.tsx";
import { between, chapterAct, playing, seamActAt, seamAt, seamOf, seamPictures, storySince } from "../seam.ts";
import { slice } from "../slice.tsx";
import { scenesNow } from "../views.tsx";
import type { BeastObs, BeastState, Msg, Shape } from "../shape.tsx";

const RUTH = Object.values(game.content.people)[0]!;
const HELD = flagId("seam_test_held");

/** A slot of one picture, its line by `who`; a second choice of it where the run holds `HELD`. */
const slot = (panel: string, says: string, who = HERO): EndingSlot => [
  { when: [{ cond: "flag", flag: HELD, set: true }], panel: `${panel}-held`, says: { who, says: `${says} (held)` } },
  { when: [], panel, says: { who, says } },
];

/** The pack with a second act: Act 1 closes on two pictures, Act 2 opens on one, each line said by Ruth or by him. */
function twoActs(): Game {
  const one = game.content.acts[0];
  const closing = [slot("scene/a1-close-1", "That's the last of them on this floor."), slot("scene/a1-close-2", "Up we go.", { by: "person", person: RUTH.id })];
  const two: ActDef = { ...one, act: 2, name: "The Offices", opening: [slot("scene/a2-open", "Somebody's left the lights on.")] };
  return { ...game, content: { ...game.content, acts: [{ ...one, closing }, two] } };
}

/** An observation of the pack's first page, moved to `act` on `day` with `flags`, read with no client fields beyond these. */
function obsAt(act: number, day: number, flags: readonly string[] = []): BeastObs {
  const o = observe(game, newRun(game, { seed: seed(11), difficulty: "regular", profile: NEW_PROFILE }));
  return { ...o, run: { ...o.run, act, day, flags: [...o.run.flags, ...flags] }, turn: null, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] } as unknown as BeastObs;
}

const event = (e: Record<string, unknown>): GameEvent => e as unknown as GameEvent;
const block = (children: readonly unknown[]): Block<GameEvent> => ({ block: "turn", label: "", children }) as unknown as Block<GameEvent>;

describe("the seam a step tells", () => {
  const ended = event({ e: "actEnded", act: 1, panels: [{ panel: "scene/a1-close-1", lines: [{ name: "the Beast", says: "That's the last of them." }] }, { panel: "scene/a1-close-2", lines: [{ name: "Ruth", says: "Up we go." }] }] });
  const started = event({ e: "actStarted", act: 2, name: "The Offices", panels: [{ panel: "scene/a2-open", lines: [{ name: "the Beast", says: "I'm narrating.", narrated: true }] }] });

  it("draws the closing's pictures, then the opening's, each line by who says it, his own by his name", () => {
    const seam = seamOf([event({ e: "flag", flag: "x" }), block([ended, block([started])])]);
    expect(seam).toEqual({
      ended: 1,
      began: 2,
      name: "The Offices",
      closing: 2,
      pictures: [
        { picture: "scene/a1-close-1", lines: [{ by: "the Beast", text: "That's the last of them." }] },
        { picture: "scene/a1-close-2", lines: [{ by: "Ruth", text: "Up we go." }] },
        { picture: "scene/a2-open", lines: [{ by: "The Beast", text: "I'm narrating." }] },
      ],
    });
    expect(seamPictures(seam)).toBe(seam!.pictures);
  });

  // Regression (the G2 verifier's break slice-seam-dropped, 2026-12-17): the frames open a seam by `seamAt`, so with
  // the slice's onStep dropping the step's seam every test and check passed, and a real run never played an act's seam.
  it("is kept by the slice from the step that tells it, over the page that step came to, from its first picture", () => {
    const shown = [ended, block([started])];
    const before = obsAt(1, 1);
    const kept = slice.onStep!({ key: "x", action: { t: "endTurn" }, before, after: before, shown, lines: [], ended: null } as never, { ...slice.init(), scene: 3 });
    expect(kept.seam).toEqual(seamOf(shown));
    expect(kept.scene).toBe(0);
    // A step that tells no seam leaves the one kept until the player goes on from it.
    const next = slice.onStep!({ key: "y", action: { t: "endTurn" }, before, after: before, shown: [], lines: [], ended: null } as never, kept);
    expect(next.seam).toBeUndefined();
  });

  it("is none on a step that ends no act, and none where the seam has no picture to draw", () => {
    expect(seamOf([event({ e: "flag", flag: "x" })])).toBeNull();
    expect(seamOf([event({ e: "actEnded", act: 1, panels: [] }), event({ e: "actStarted", act: 2, name: "The Offices", panels: [] })])).toBeNull();
    expect(seamPictures(null)).toEqual([]);
    expect(seamPictures(undefined)).toEqual([]);
  });
});

describe("the seam that began the act a frame stands in", () => {
  const g = twoActs();

  it("is the act before's closing and this act's opening, by the run's flags now, on the act's first row", () => {
    const seam = seamAt(obsAt(2, 1), g);
    expect(seam?.pictures.map((p) => p.picture)).toEqual(["scene/a1-close-1", "scene/a1-close-2", "scene/a2-open"]);
    expect(seam?.pictures.map((p) => p.lines.map((l) => l.by))).toEqual([["the Beast"], [RUTH.name], ["the Beast"]]);
    expect([seam?.ended, seam?.began, seam?.name]).toEqual([1, 2, "The Offices"]);
    expect(seamAt(obsAt(2, 1, [HELD]), g)?.pictures.map((p) => p.picture)).toEqual(["scene/a1-close-1-held", "scene/a1-close-2-held", "scene/a2-open-held"]);
  });

  it("is none in the first act, once the act's first row is behind him, and off a run", () => {
    expect(seamAt(obsAt(1, 1), g)).toBeNull();
    expect(seamAt(obsAt(2, 2), g)).toBeNull();
    expect(seamAt(null, g)).toBeNull();
    // The pack's first act has no seam before it.
    expect(seamAt(obsAt(1, 1))).toBeNull();
  });
});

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

describe("the seam on the pack's acts", () => {
  it("is the same told by the step that ends Act 1 as read from the state it leaves", () => {
    const { after, shown } = actOneEnds();
    const told = seamOf(shown as never);
    expect(told).not.toBeNull();
    expect(told!.pictures.length).toBeGreaterThan(0);
    const o = { ...observe(gameOf(after), after), turn: null, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] } as unknown as BeastObs;
    expect(seamAt(o)).toEqual(told);
  });
});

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

  it("plays what is new of an act's end alone, and is kept by the device with its videos and its book", () => {
    const ended = event({ e: "actEnded", act: 2, panels: [{ panel: "scene/a2-close", lines: [{ name: "Ruth", says: "Out." }] }] });
    const started = event({ e: "actStarted", act: 3, name: "The Yard", panels: [{ panel: "scene/a3-open", lines: [{ name: "Ruth", says: "Look." }] }] });
    const o = obsAt(3, 1);
    const seen = { videos: [], book: ["warden"], scenes: ["a2-close"] };
    const local = slice.onStep!({ key: "x", action: { t: "endTurn" }, before: o, after: o, shown: [ended, started], lines: [], ended: null } as never, { ...slice.init(), history: seen });
    expect(local.seam).toMatchObject({ closing: 0, pictures: [{ picture: "scene/a3-open" }] });
    const gone = slice.update(local, { t: "scene", to: 1 }, o);
    expect(gone.history).toEqual({ ...seen, scenes: ["a2-close", "a3-open"] });
    const device = slice.device!;
    expect(device.read(JSON.parse(JSON.stringify(device.write(gone))), slice.init()).history).toEqual(gone.history);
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

  it("plays no scene that has nothing to show in this run, and keeps it for a run that has", () => {
    const o = obsAt(3, 1);
    const at = { ...o, run: { ...o.run, map: { ...o.run.map, scenes: [{ id: "a3-home", panels: [] }] } } } as unknown as BeastObs;
    expect(playing(null, at)).toEqual({ pictures: 0, ids: [] });
  });

  it("leaves a row's scene out once it was seen", () => {
    const o = obsAt(3, 1);
    const at = { ...o, run: { ...o.run, map: { ...o.run.map, scenes: [{ id: "a3-home", panels: [{ panel: "scene/a3-home", lines: [{ name: "Ruth", says: "Home." }] }] }] } } } as unknown as BeastObs;
    const model = (scenes: readonly string[]) => ({ obs: at, shown: at, seam: null, scene: 0, history: { videos: [], book: [], scenes } }) as never;
    expect(scenesNow(model([])).map((p) => p.picture)).toEqual(["scene/a3-home"]);
    expect(scenesNow(model(["a3-home"]))).toEqual([]);
  });

  it("is in THE STORY once seen, in the story's order, and nothing not seen yet nor of the ending is", () => {
    const all = between(game).map((x) => x.id);
    expect(all).toEqual(["a1-close", "a1-close-939", "a1-close-2006", "a2-close", "a2-close-1471", "a2-close-3199", "a3-open", "a3-home"]);
    expect(storySince([])).toEqual([]);
    const of = (seen: readonly string[]) => [...new Set(storySince(seen).map((x) => x.picture))];
    expect(of(["a3-open", "a1-close"])).toEqual(["scene/a1-close", "scene/a3-open"]);
    expect(of(["a1-close-939", "a2-close-3199"])).toEqual(["scene/a1-close-939", "scene/a2-close-3199"]);
    expect(of(["a1-close", "a2-close"])).toEqual(["scene/a1-close", "scene/a2-close", "scene/a2-close-book"]);
    expect(of(all)).toEqual(["a1-close", "a1-close-939", "a1-close-2006", "a2-close", "a2-close-book", "a2-close-1471", "a2-close-1471-lens", "a2-close-3199", "a3-open", "a3-home"].map((x) => `scene/${x}`));
    expect(storySince(all).every((x) => x.lines.length > 0)).toBe(true);
  });
});

// ---- the chapter the bar names while a seam plays -----------------------------------------------------------------------

/** The page a state draws at 1440 by 900, after the local messages `msgs`, as the shell draws it. */
function pageAfter(state: GameState, msgs: readonly { readonly t: string }[]): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  for (const msg of msgs) store.send({ kind: "local", msg } as never);
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box at 1440 by 900");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

/** The chapter's wide words on a drawn page: "Act 2: The Offices". */
const chapterOn = (html: string): string | null => /<span data-chapter-wide="">([^<]*)<\/span>/.exec(html)?.[1] ?? null;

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
  it("has the opening's SKIP until its last picture, and the press leaves the whole scene", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture(JSON.parse(JSON.stringify(atAct(packRun({ seed: 7, difficulty: "regular", variant: null }), 2))) as BeastState);
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box at 1440 by 900");
    const seam = { ended: 1, began: 2, name: "The Offices", closing: 1, pictures: ["scene/a1-close", "scene/a2-open"].map((picture) => ({ picture, lines: [] })) };
    const at = (scene: number) => ({ ...store.getSnapshot().model, seam, scene }) as never;
    const sent: { readonly msg: Msg }[] = [];
    const props = (scene: number) => ({ model: at(scene), send: (x: never) => sent.push(x), box: b.box }) as never;
    const html = (scene: number): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(client.views.over(at(scene))!.view as never, props(scene))));
    const skip = (page: string): string => /<span[^>]*>(?=<button[^>]*data-control="scene-skip")/.exec(page)![0];
    expect(skip(html(0))).not.toContain("hidden");
    const last = scenesNow(at(0)).length - 1;
    expect(last).toBeGreaterThan(0);
    expect(skip(html(last))).toContain("visibility:hidden");
    type Drawn = { readonly type: (p: unknown) => Drawn; readonly props: { readonly onSkip?: () => void } };
    // Drawn inside a component of its own, since the views call hooks: the panel's own `onSkip` is what the press calls.
    let panel: Drawn | null = null;
    const Probe = (): null => {
      const over = (client.views.over(at(0))!.view as unknown as (p: unknown) => Drawn)(props(0));
      panel = over.type(over.props);
      return null;
    };
    renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Probe)));
    panel!.props.onSkip!();
    expect(client.views.over(at(slice.update({ scene: 0 } as never, sent[0]!.msg, null).scene))).toBeNull();
  });
});

describe("the chapter while a seam plays", () => {
  // Regression (the G2 integrator and verifier, 2026-12-17): the step that ends Act 1 is already in Act 2, so the bar
  // read "ACT 2: THE OFFICES" over Act 1's closing pictures (seam-1-2), and "ACT 3" over Act 2's (seam-2-3).
  it("names the act that ended through its closing's pictures, then the act begun, then the page's own act", () => {
    const seam = { ended: 1, began: 2, name: "The Offices", closing: 2, pictures: [0, 1, 2].map((i) => ({ picture: `p${i}`, lines: [] })) };
    expect([0, 1, 2].map((n) => seamActAt(seam, n))).toEqual([1, 1, 2]);
    expect([0, 1, 2, 3].map((scene) => chapterAct({ seam, scene }))).toEqual([1, 1, 2, undefined]);
    expect(chapterAct({ seam: null, scene: 0 })).toBeUndefined();
    expect(chapterAct({ scene: 0 })).toBeUndefined();
  });

  it("draws the bar's chapter by that act over the seams, on the page each seam stands over", () => {
    const start = packRun({ seed: 7, difficulty: "regular", variant: null });
    for (const act of [2, 3] as const) {
      const s = atAct(start, act);
      const o = { ...observe(gameOf(s), s), turn: null, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] } as unknown as BeastObs;
      const seam = seamAt(o)!;
      expect(seam.closing, `act ${act}`).toBeGreaterThan(0);
      const place = (a: number): string => gameOf(s).content.acts.find((x) => x.act === a)!.name;
      const scene = Array.from({ length: seam.closing }, () => ({ t: "scene" }));
      expect(chapterOn(pageAfter(s, [{ t: "seamAt" }])), `act ${act}, the closing`).toBe(`Act ${act - 1}: ${place(act - 1)}`);
      expect(chapterOn(pageAfter(s, [{ t: "seamAt" }, ...scene])), `act ${act}, past the closing`).toBe(`Act ${act}: ${place(act)}`);
      expect(chapterOn(pageAfter(s, [])), `act ${act}, no seam`).toBe(`Act ${act}: ${place(act)}`);
      expect(renderToStaticMarkup(createElement("div", null, DRESS.middle!(o, act - 1)))).toContain(`Act ${act - 1}: ${place(act - 1)}`);
    }
  });
});
