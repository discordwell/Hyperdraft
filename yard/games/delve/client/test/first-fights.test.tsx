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
import client from "../index.tsx";
import type { DelveObs, DelveState, DelveView, Model, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { layoutOfModel } from "../table.tsx";

const SIZES = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;
const BOXES = ["desk", "phone"] as const;
type Box = (typeof BOXES)[number];

const laidOf = (f: FoeFight): DelveState => ({ inner: f.s, row: f.payload.split(",").filter((x) => x !== "").map((x) => ({ uid: Number(x.split("@")[0]), at: Number(x.split("@")[1]) })) });

/** The course of a page as it is drawn, at rest or at a moment of the Work being replayed. */
function drawn(obs: DelveObs, box: Box = "desk", replay: { readonly shown: DelveObs; readonly view: DelveView } | null = null): string {
  const m = { obs, shown: replay?.shown ?? null, view: replay?.view ?? null, aim: null } as unknown as Model;
  const b = boxFor(SIZES[box], box);
  if (!b.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const course = createElement(Course, { m, real: m, l: layoutOfModel(m, b.box), act: () => {}, say: (() => {}) as never, hands: { onDown: undefined, onTake: () => false, over: () => {} } });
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
  it.each(BOXES)("has no ore from the dig on, and no mark of the Work over the card that dug it, on a %s", (box) => {
    const s = laidOf(foeFight([{ key: "stone", hp: 200 }], ["swing", "pick"], { meadow: true, lit: true, len: 2, before: (_, c) => void Object.assign(c.seam, { ore: 1 }) }));
    const { shown, obs, views } = played(s);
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
    expect(says(seam([null, null, "pick", null], 4))).toEqual(["Hit 5", "or dig 2."]);
    expect(says(seam([null, null, null, "pick"], 0))).toEqual(["Hit 5", "or dig 2."]);
    // What it does as it digs stays, and so does the hit of the time that finds the seam empty.
    expect(says(seam([null, null, null, "drill"], 4))).toEqual(["Dig 2", "Give every foe 5 Cracks."]);
    expect(says(seam([null, null, "swing", "pick"], 2))).toEqual(["Dig 2", "Hit 5."]);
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

  // Found in a run by mouse (2026-12-24): "Hit 12 twice" stood over four hits, and nothing on the row said why both foes fell.
  it("wears it where its second go lands on another foe, since its number is the first one's", () => {
    const s = laidOf(foeFight([{ key: "noonman", hp: 10 }, { key: "noonman", hp: 200 }], ["swing", "hammer"], { meadow: true, lit: true, len: 4 })), o = engine.observe(s);
    expect([rowFace(o, s.row[1]!.uid)!.face.first, rowFace(o, s.row[1]!.uid)!.face.text, all(drawn(o), "data-fire-mark").length]).toEqual(["Hit 5", "twice.", 1]);
  });

  it("says what hits that differ come to, and not that twice", () => {
    const s = laidOf(foeFight([{ key: "adder", hp: 119 }], [{ kind: "hammer", tier: 2 }], { meadow: true, lit: true, len: 4 })), o = engine.observe(s), all = o.turn!.dealt[s.row[0]!.uid]!;
    // The piece over block 1 has 14, so of two hits of 8 the second takes what is left.
    expect([all.map((d) => d.amount), rowFace(o, s.row[0]!.uid)!.face.first, rowFace(o, s.row[0]!.uid)!.face.text]).toEqual([[8, 6], "Hit 14", ""]);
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
    const page = drawn(engine.observe(under([null, { stands: "wall" }])), box), crack = /data-foe-thing="crack"[^>]*style="([^"]*)"/.exec(page)![1]!;
    // The row of the wall's numbers, which a phone's block has no room to keep clear of the crack: it is drawn over it.
    const above = page.slice(0, page.indexOf('data-value-of="wall:1"')), row = above.slice(above.lastIndexOf('class="row"'));
    expect([Number(/z-index:(\d+)/.exec(row)?.[1]), /z-index/.test(crack)]).toEqual([1, false]);
  });
});
