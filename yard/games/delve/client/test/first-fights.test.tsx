// What a stranger's round of the first fights by mouse found wrong on the row (2026-12-23), each on the page itself.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/first-fights.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { Course, rowFace, stoppedOn } from "../course.tsx";
import { engine } from "../engine.tsx";
import { CHIPS_H } from "../foe-things.tsx";
import { hintsAfter, saysDark } from "../hints.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, DelveView, HintId, Model, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { cellAt, layoutOfModel } from "../table.tsx";

const SIZES = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;
const BOXES = ["desk", "phone"] as const;
type Box = (typeof BOXES)[number];

const laidOf = (f: FoeFight): DelveState => ({ inner: f.s, row: f.payload.split(",").filter((x) => x !== "").map((x) => ({ uid: Number(x.split("@")[0]), at: Number(x.split("@")[1]) })) });

/** The course of a page as it is drawn, at rest or at a moment of the Work being replayed. */
function drawn(obs: DelveObs, box: Box = "desk", replay: { readonly shown: DelveObs; readonly view: DelveView } | null = null): string {
  const m = { obs, shown: replay?.shown ?? null, view: replay?.view ?? null, aim: null } as unknown as Model;
  const b = boxFor(SIZES[box]);
  if (!b.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const course = createElement(Course, { m, real: m, l: layoutOfModel(m, b.box), act: () => {}, say: (() => {}) as never, hands: { onDown: undefined, over: () => {} } });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, course));
}

/** The Work as the page plays it: the page at rest, and at each of its cues. */
function played(s: DelveState) {
  const r = engine.step(s, KEY.work);
  if (!r.ok) throw new Error(r.reason);
  const [shown, obs] = [engine.observe(s), engine.observe(r.state)];
  const laid = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, shown, obs), panels: [] }, { engine: { fold: engine.fold }, cues, obs, before: shown, timing: { level: "light", reach: () => 0 } } as never, "normal").cues;
  return { shown, obs, views: laid.map((c) => c.view) };
}

const all = (page: string, attr: string): readonly string[] => [...page.matchAll(new RegExp(`${attr}="([^"]*)"`, "g"))].map((x) => x[1]!);

describe("the last block, dug", () => {
  it.each(BOXES)("has no ore from the dig on, and no mark of the Work over a card that is gone, on a %s", (box) => {
    const s = laidOf(foeFight([{ key: "stone", hp: 200 }], ["swing", "pick"], { meadow: true, lit: true, len: 2, before: (_, c) => void Object.assign(c.seam, { ore: 1 }) }));
    const { shown, obs, views } = played(s);
    const rest = drawn(shown, box);
    expect(all(rest, "data-fire-mark")).toEqual(["1"]);
    const dug = views.filter((v) => v.seam !== undefined), pages = dug.map((view) => drawn(obs, box, { shown, view }));
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages) expect(all(page, "data-seam-ore"), "the ore is out").toEqual([]);
    expect(all(pages.at(-1)!, "data-fire-mark"), "the Pick has gone").toEqual([]);
  });
});

describe("a card laid on the seam", () => {
  const seam = (row: Parameters<typeof foeFight>[1], ore: number) => laidOf(foeFight([{ key: "stone", hp: 200 }], row, { meadow: true, lit: true, len: row.length, before: (_, c) => void Object.assign(c.seam, { ore }) }));
  const says = (s: DelveState) => s.row.map(({ uid }) => { const { first, text } = rowFace(engine.observe(s), uid)!.face; return [first, text]; }).at(-1);

  it("says what it digs there, and no hit that it will not make", () => {
    expect(says(seam([null, null, null, "pick"], 4))).toEqual(["Dig 2", ""]);
    // Off the seam it hits; on one with nothing left it hits too.
    expect(says(seam([null, null, "pick", null], 4))).toEqual(["Hit 5", "Or dig 2."]);
    expect(says(seam([null, null, null, "pick"], 0))).toEqual(["Hit 5", "Or dig 2."]);
    // What it does as it digs stays, and so does the hit of the time that finds the seam empty.
    expect(says(seam([null, null, null, "drill"], 4))).toEqual(["Dig 2", "Give every foe 5 Cracks."]);
    expect(says(seam([null, null, "swing", "pick"], 2))).toEqual(["Dig 2", "Hit 10."]);
  });

  it("has no other sign of the dig over it on a desk, and the ore it takes on a phone, whose tile holds no words", () => {
    const o = engine.observe(seam([null, null, null, "pick"], 4));
    expect(all(drawn(o, "desk"), "data-marks-at")).toEqual([]);
    expect(all(drawn(o, "phone"), "data-marks-at")).toEqual(["3"]);
  });
});

describe("a card that activates twice", () => {
  it("wears no ×2 where its number counts both times", () => {
    const over = (card: "pick" | "brace") => {
      const s = laidOf(foeFight([{ key: "stone", hp: 200 }], ["swing", card], { meadow: true, lit: true, len: 4 })), o = engine.observe(s);
      return [rowFace(o, s.row[1]!.uid)!.face.first, all(drawn(o), "data-fire-mark")];
    };
    expect(over("pick")).toEqual([expect.stringMatching(/^Hit \d+×2$/), []]);
    expect(over("brace")).toEqual([expect.stringMatching(/^Guard \d+$/), []]);
  });
});

describe("the Great Digger under the ground", () => {
  const under = (row: Parameters<typeof foeFight>[1]) =>
    laidOf(foeFight([{ key: "delver", move: "Break Ground" }], row, { meadow: true, lit: true, len: 4, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { under: true, at: 1 }) }));

  it("has the hit it is out of reach of struck through, as any hit a foe stops, and the rest of the card as it is", () => {
    const s = under(["pick", null, "chisel"]), o = engine.observe(s);
    expect(s.row.map((x) => stoppedOn(o, x.uid))).toEqual(["hit", "hit"]);
    const [pick, chisel] = s.row.map((x) => rowFace(o, x.uid)!.face);
    expect([pick!.first, pick!.stopped, chisel!.first, chisel!.stopped, chisel!.text]).toEqual(["Hit 5", true, "Hit 5", true, expect.stringContaining("The next card gains a level.")]);
  });

  it("says when it comes up, at which block, and that a card there activates first", () => {
    expect(engine.observe(under([])).turn!.course.foes[0]!.says).toBe("It is under block 2, out of reach. On its next move it comes up there, after your Work, so a card you lay there activates first.");
  });

  it.each(BOXES)("is under the numbers of the wall it lies under, not over them, on a %s", (box) => {
    const page = drawn(engine.observe(under([null, { stands: "wall" }])), box);
    const crack = /data-foe-thing="crack"[^>]*style="([^"]*)"/.exec(page)!, top = Number(/top:(-?[\d.]+)px/.exec(crack[1]!)?.[1]);
    // On a phone it is in the row of marks over the block, with no place of its own.
    if (box === "phone") return expect(page).toMatch(/data-marks-at="1"[\s\S]*data-foe-thing="crack"/);
    const m = { obs: engine.observe(under([null, { stands: "wall" }])), shown: null, view: null } as unknown as Model, b = boxFor(SIZES.desk);
    if (!b.ok) throw new Error("no box");
    expect(top).toBeGreaterThanOrEqual(cellAt(layoutOfModel(m, b.box).course, 1).y + CHIPS_H);
  });
});

describe("a foe in the dark", () => {
  const dark = (row: Parameters<typeof foeFight>[1] = [], done: readonly HintId[] = ["lay", "work", "dig"], opts: Parameters<typeof foeFight>[2] = { meadow: true }) => {
    const s = laidOf(foeFight([{ key: "wolf" }, { key: "wolf" }], row, opts));
    return { obs: engine.observe(s), shown: null, view: null, hintsDone: done };
  };

  it("has what the dark does said once in this browser, until a card is laid", () => {
    expect(saysDark(dark())).toBe(true);
    expect(saysDark(dark(["pick"]))).toBe(false);
    const before = dark(["pick"]).obs, open = { ...before, row: [] };
    const lays = { action: { t: "lay", card: before.row[0]!.uid, at: 0 } as const, shown: [], before: open };
    expect(hintsAfter(lays, ["lay", "work", "dig"])).toContain("dark");
    expect(hintsAfter({ ...lays, action: { t: "work" } }, ["lay", "work", "dig"])).not.toContain("dark");
    expect(saysDark(dark([], ["lay", "work", "dig", "dark"]))).toBe(false);
  });

  it("says nothing of it where all stand in the light, nor in the caves, whose dark does another thing", () => {
    expect([saysDark(dark([], [], { meadow: true, lit: true })), saysDark(dark([], [], {}))]).toEqual([false, false]);
  });
});
