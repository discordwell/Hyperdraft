// The first-time hints (the G2 fight unit, 2026-12-12; hints.tsx; screens.json, First-time hints: "Hints inside the
// first night's fight and the first dig. Each goes when done"). Each hint is one plain sentence, shows at its moment
// only (lay and Work in the run's first fight, the dig at the first chance to dig), goes once its action is done, and
// keeps the fight's page inside the owner's word budget. The shell's guide draws them (client/wiki.tsx `tutorial`), and
// where it stands is the shell's to hold (delve-wiki, 2026-12-21). Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/hints.test.tsx

import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape, Log, TutorialSeen } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { stepAt } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { SIZE_GRID, TARGETS } from "../../../../harness/targets.ts";
import { COURSE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import { HINTS, digWords, firstFightOf, hintNow, hintsAfter } from "../hints.tsx";
import client from "../index.tsx";
import type { DelveEvent, DelveState, HintId, Model, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { GUIDE_CSS, tutorial } from "../wiki.tsx";
import { firstFight } from "./first-fight.tsx";

/** The design box of each window size of the grid. */
const boxes = SIZE_GRID.map(([w, h]) => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return { name: `${w}x${h}`, w, h, box: b.box };
});

function storeOn(s: DelveState, replayer: typeof fakeReplayer | typeof createReplayer = fakeReplayer): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  return store;
}

function pageOf(store: Store<Shape>, w = 1440, h = 900): string {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/**
 * The step the shell's guide shows on a store's page from its first step, by id, or null (client/wiki.tsx `tutorial`;
 * the shell's wiki/Tutorial.tsx `stepAt`): the page draws no hint of its own since the guide took them (delve-wiki,
 * 2026-12-21).
 */
function guideOf(store: Store<Shape>): string | null {
  const snap = store.getSnapshot();
  const seen: TutorialSeen<Shape> = { model: snap.model, obs: snap.obs, page: "fight", step: store.lastStep(), input: "mouse", again: false };
  const step = tutorial[stepAt(tutorial, 0, seen)];
  return step === undefined || (step.when !== undefined && !step.when(seen)) ? null : step.id;
}

/** A model of a state at rest, with the hints done given. */
function modelOf(s: DelveState, hintsDone: readonly HintId[] = []): Pick<Model, "obs" | "shown" | "view" | "hintsDone"> {
  const o = engine.observe(s);
  return { obs: o, shown: o, view: engine.present(s), hintsDone };
}

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/**
 * The words a fight shows at rest, read off its markup as the screen checks count them (shell gfx/facts.ts `kindOf`,
 * `wordsProblems`: the screen's words and the cards'): a line said over the stage and a tooltip are not counted. Counted
 * from the markup, a word that a figure's fade still hides counts too, so the count is never under the checks'.
 */
function wordsAtRest(markup: string): string[] {
  const out: string[] = [];
  const skip: boolean[] = [];
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      if (!skip.some(Boolean)) out.push(...m[5].replaceAll("&#x27;", "'").replaceAll("&amp;", "&").split(/\s+/).filter((t) => /\p{L}/u.test(t)));
      continue;
    }
    const [, close, tag, attrs, self] = m;
    if (close === "/") {
      skip.pop();
      continue;
    }
    if (VOID.has(tag!.toLowerCase()) || self === "/") continue;
    skip.push(/\sdata-words=/.test(attrs!) || /role="tooltip"/.test(attrs!) || tag === "svg" || tag === "title" || tag === "style");
  }
  return out;
}

describe("the hints' words", () => {
  // A fight at rest shows no block of five words (L74; the shell's gfx/facts.ts `wordsProblems`): the first drawing's
  // "Drag a card from your hand onto a block." failed the frames at 1024 by 768, 1280 by 720 and 1440 by 900.
  it("are each one short plain sentence, under the fight's block of five words, and the dig names the card that digs", () => {
    for (const [id, { words: w }] of Object.entries(HINTS)) {
      expect(w, id).toMatch(/^[A-Z][^.!?]*\.$/);
      expect(w.split(/\s+/).filter((t) => /\p{L}/u.test(t)).length, id).toBeLessThan(5);
    }
    expect(digWords("Pick")).toBe("Dig with a Pick.");
    expect(digWords("Mattock")).toBe("Dig with a Mattock.");
  });
});

describe("when a hint shows", () => {
  it("lays first, then Works, in the run's first fight, and digs once those are done", () => {
    const s = firstFight(1);
    expect(firstFightOf(engine.observe(s).inner)).toBe(true);
    expect(hintNow(modelOf(s))?.id).toBe("lay");
    // A card laid: the lay hint's moment is gone, and Work's has come.
    const o = engine.observe(s);
    const lay = o.legal.find((l) => l.action.t === "lay")!;
    const r = engine.step(s, lay.key);
    if (!r.ok) throw new Error(r.reason);
    // Regression (a stranger, 2026-12-23): it told him to press Work after one card. Nothing is said till two lie, or no other fits.
    expect(hintNow(modelOf(r.state, ["lay"]))).toBeNull();
    const both = engine.step(r.state, engine.observe(r.state).legal.find((l) => l.action.t === "lay")!.key);
    if (!both.ok) throw new Error(both.reason);
    expect(hintNow(modelOf(both.state, ["lay"]))?.id).toBe("work");
    const one = { ...modelOf(r.state, ["lay"]) }, full = { ...one.obs!, legal: one.obs!.legal.filter((l) => l.action.t !== "lay") };
    expect(hintNow({ ...one, obs: full, shown: full })?.id).toBe("work");
    // Both done: the dig, while a card in the hand digs the face laid alone; it names that card.
    const course = o.turn!.course;
    expect(course.reach.length).toBeGreaterThan(0);
    const dig = hintNow(modelOf(s, ["lay", "work"]));
    expect(dig?.id).toBe("dig");
    expect(course.reach.map((x) => digWords(x.name))).toContain(dig!.words);
    expect(hintNow(modelOf(s, ["lay", "work", "dig"]))).toBeNull();
  });

  it("names a card laid on the face itself before a wide one laid from the block before", () => {
    // Seed 1000009's first hand holds Picks and the Mattock, the Mattock reaching the face from block 3.
    const s = firstFight(1000009);
    const course = engine.observe(s).turn!.course;
    expect(course.reach.some((x) => x.name === "Mattock") && course.reach.some((x) => x.name === "Pick")).toBe(true);
    expect(hintNow(modelOf(s, ["lay", "work"]))?.words).toBe(digWords("Pick"));
  });

  it("shows no dig hint once a card laid lies on the face", () => {
    const s = firstFight(1000009);
    const o = engine.observe(s);
    const face = o.turn!.course.blocks.find((b) => b.face)!.at;
    const onFace = o.legal.find((l) => l.action.t === "lay" && l.action.at === face)!;
    const r = engine.step(s, onFace.key);
    if (!r.ok) throw new Error(r.reason);
    expect(hintNow(modelOf(r.state, ["lay", "work"]))).toBeNull();
  });

  it("shows none in any fight but the run's first", () => {
    const s = firstFight(1);
    const o = engine.observe(s);
    const map = o.inner.run.map!;
    const later = map.stops.find((x) => x.row === 1)!;
    const moved = { ...o, inner: { ...o.inner, run: { ...o.inner.run, map: { ...map, at: later.id } } } };
    expect(firstFightOf(moved.inner)).toBe(false);
    expect(hintNow({ obs: moved, shown: moved, view: engine.present(s), hintsDone: [] })).toBeNull();
  });

  it("shows no hint to lay or to press Work past the first fight's first turn, whatever the save kept", () => {
    const s = firstFight(1);
    const r = engine.step(s, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    const o = engine.observe(r.state);
    expect(o.turn, "the fight goes on after an empty Work").not.toBeNull();
    const h = hintNow(modelOf(r.state));
    expect(h === null || h.id === "dig").toBe(true);
  });

  it("shows none while a Work plays, and none off a fight's turn", () => {
    const s = firstFight(1);
    const m = modelOf(s);
    expect(hintNow({ ...m, view: { ...m.view!, fired: 1 } })).toBeNull();
    expect(hintNow({ ...m, obs: { ...m.obs!, turn: null }, shown: { ...m.shown!, turn: null } })).toBeNull();
  });
});

describe("a hint goes once its action is done", () => {
  const step = (action: Shape["action"], shown: Log<DelveEvent> = []) => ({ action, shown });
  const dug: DelveEvent = { e: "mech", by: COURSE, ev: "dug" } as unknown as DelveEvent;
  it("by the step that does it, and stays done", () => {
    expect(hintsAfter(step({ t: "lay", card: 1, at: 0 }), [])).toEqual(["lay"]);
    expect(hintsAfter(step({ t: "lift", card: 1 }), ["lay"])).toEqual(["lay"]);
    expect(hintsAfter(step({ t: "work" }), ["lay"])).toEqual(["lay", "work"]);
    expect(hintsAfter(step({ t: "work" }, [{ block: "work", children: [dug] } as never]), [])).toEqual(["work", "dig"]);
  });

  it("in a played first fight: the lay hint, then Work's, then neither", () => {
    const store = storeOn(firstFight(1), createReplayer);
    expect(guideOf(store)).toBe("lay");
    const press = (key: string) => {
      expect(store.press(key)).toBeNull();
      store.settleNow();
    };
    const lay = () => press(store.obs()!.legal.find((l) => l.action.t === "lay")!.key);
    lay();
    expect(guideOf(store)).toBeNull();
    lay();
    expect(guideOf(store)).toBe("work");
    press(KEY.work);
    const m = store.getSnapshot().model as unknown as Model;
    expect(m.hintsDone).toEqual(expect.arrayContaining(["lay", "work"]));
    expect(["lay", "work"]).not.toContain(guideOf(store));
  });
});

// G2 verifier, finding 5: break M24 made a reload forget every hint done, and every test passed. A reload is the shell's
// continue from the save, which keeps what the slice writes (Slice.kept).
describe("a hint done stays done over a reload", () => {
  it("as the save keeps it: the lay hint done before the reload is not shown after it", () => {
    const storage = memoryStore();
    const fresh = () => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      return store;
    };
    const store = fresh();
    store.newRun("regular", { seed: 1 });
    store.closeIntro();
    store.leaveBoards();
    const press = (key: string) => {
      expect(store.press(key)).toBeNull();
      store.settleNow();
    };
    const skip = store.obs()!.legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard");
    if (skip !== undefined) press(skip.key);
    expect(store.obs()!.inner.screen.view).toBe("encounter");
    expect(guideOf(store)).toBe("lay");
    press(store.obs()!.legal.find((l) => l.action.t === "lay")!.key);
    expect((store.getSnapshot().model as unknown as Model).hintsDone).toEqual(["lay"]);
    const again = fresh();
    expect(again.send({ kind: "continue" })).toBeNull();
    again.settleNow();
    expect(again.obs()!.row).toEqual(store.obs()!.row);
    expect((again.getSnapshot().model as unknown as Model).hintsDone).toEqual(["lay"]);
    // The card laid is lifted back: the lay hint, done before the reload, does not come back.
    const lift = again.obs()!.legal.find((l) => l.action.t === "lift")!;
    expect(again.press(lift.key)).toBeNull();
    again.settleNow();
    expect(again.obs()!.row).toEqual([]);
    expect(guideOf(again)).not.toBe("lay");
  });
});

// The join of block world's two lines (2026-12-13; ask G2-device-flags, answered by harness HV-c, dfadb46ca): the hints
// done rode the save, which a new run replaces, so every new run showed every first-fight hint again. They are the
// device's now (Slice.device).
describe("a hint done stays done on the device", () => {
  it("in the next run: the lay hint done in one run is not shown in the next run's first fight", () => {
    const storage = memoryStore();
    const fresh = () => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      return store;
    };
    const toFirstFight = (store: Store<Shape>, seed: number) => {
      store.newRun("regular", { seed });
      store.closeIntro();
      store.leaveBoards();
      const skip = store.obs()!.legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard");
      if (skip !== undefined) expect(store.press(skip.key)).toBeNull();
      store.settleNow();
      expect(store.obs()!.inner.screen.view).toBe("encounter");
    };
    const first = fresh();
    toFirstFight(first, 1);
    expect(guideOf(first)).toBe("lay");
    expect(first.press(first.obs()!.legal.find((l) => l.action.t === "lay")!.key)).toBeNull();
    first.settleNow();
    expect((first.getSnapshot().model as unknown as Model).hintsDone).toEqual(["lay"]);
    // Another page on this device, a new run: its first fight does not show the lay's hint again.
    const next = fresh();
    toFirstFight(next, 2);
    expect((next.getSnapshot().model as unknown as Model).hintsDone).toEqual(["lay"]);
    expect(guideOf(next)).not.toBe("lay");
  });
});

describe("the fight's words at rest with a hint", () => {
  const budget = TARGETS["screen.words-at-rest-fight"].value;
  for (const { name, w, h } of boxes)
    it(`stay inside the owner's budget at ${name}, with Names on and off`, () => {
      for (const labels of [false, true]) {
        const store = storeOn(firstFight(1));
        store.setSettings({ labels });
        const page = pageOf(store, w, h);
        // The guide's line stands over the page (the shell's App draws it): its words count with the page's.
        expect(guideOf(store)).toBe("lay");
        const words = [...wordsAtRest(page), ...HINTS.lay.words.split(/\s+/)];
        expect(words.length, words.join(" ")).toBeLessThanOrEqual(budget);
      }
    });
});

describe("the guide's words as a fight opens", () => {
  // Regression (played by finger on a phone, 2026-12-23): as the first fight opened the guide's words lay on the first
  // foe's plate as he came in, and jumped to their place a second or two later.
  it("is unseen, words and ring, until the table stands still", () => {
    const shell = readFileSync(new URL("../../../../packages/shell/src/wiki/Tutorial.tsx", import.meta.url), "utf8");
    for (const part of ['data-region="guide"', "data-guide-ring"]) {
      expect(shell, part).toContain(part);
      expect(GUIDE_CSS.split("\n")[1], part).toContain(`[${part}]`);
    }
    expect(GUIDE_CSS.split("\n")[1]).toMatch(new RegExp(`^body\\[${ATTR.busy}="true"\\].*visibility: hidden !important`));
  });
});
