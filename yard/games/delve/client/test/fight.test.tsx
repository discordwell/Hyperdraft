// The fight unit's tests (table.tsx, gestures.tsx): the fight's layout holds a full course (8 blocks) and a full hand
// (10 cards) at every size of the grid with nothing clipped and no part over another (T3-course-screen-r2); every lay
// is a drag onto the block its drop resolves to, and every other action a click; each block's tier and fire count are
// the forecast's; a card's face shows its width and its numbers at its tier; a hit's words for walls and rime are
// chips on the intent; a foe in the Fell's dark says that its hits pass Guard. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/fight.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState, IntentView } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, gameForRun, newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { ActionKey, Legal, Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { sel } from "../../../../packages/shell/src/page.ts";
import { game } from "../../content/index.ts";
import { forecast } from "../../mechanics/course/forecast.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { gestures, handCard } from "../gestures.tsx";
import type { CourseTurn, DelveObs, Shape, Spot } from "../shape.tsx";
import { CONTROL, DROP, KEY } from "../shape.tsx";
import { cellAt, faceLine, fightLayout, fireMarks, handSlots, intentOf, layFor, marksOf } from "../table.tsx";

const inside = (r: Rect, w: number, h: number): boolean => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The design box of each window size of the grid. */
const boxes = SIZE_GRID.map(([w, h]) => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return { name: `${w}x${h}`, box: b.box };
});

describe("the fight's layout", () => {
  for (const { name, box } of boxes) {
    it(`holds 8 blocks, Work and 10 cards inside ${name} with no part over another`, () => {
      const { w, h } = box.size;
      const l = fightLayout(box, [1, 2, 3], 2, 8);
      const cells = Array.from({ length: 8 }, (_, at) => cellAt(l.course, at));
      const hand = handSlots(l, 10).map((r) => ({ ...r, x: r.x + l.hand.x, y: r.y + l.hand.y }));
      const parts: [string, Rect][] = [
        ...cells.map((r, at): [string, Rect] => [`block ${at + 1}`, r]),
        ["work", l.work],
        ["beside", l.beside],
        ...l.figures.map((f): [string, Rect] => [`plate of ${f.id}`, f.plate]),
        ["hand", l.hand],
        ["draw", l.piles.draw],
        ["discard", l.piles.discard],
        ["exhausted", l.piles.exhausted],
        ["undo", l.undo],
      ];
      for (const [what, r] of [...parts, ...hand.map((r, i): [string, Rect] => [`card ${i + 1}`, r])]) expect(inside(r, w, h), `${what} ${JSON.stringify(r)} inside ${w}x${h}`).toBe(true);
      for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) expect(meet(parts[i]![1], parts[j]![1]), `${parts[i]![0]} and ${parts[j]![0]} overlap`).toBe(false);
      // Every card of the hand is inside the hand's rect, and the plates stand under the stage, above the course.
      for (const r of hand) expect(r.x >= l.hand.x && r.x + r.w <= l.hand.x + l.hand.w).toBe(true);
      for (const f of l.figures) expect(f.plate.y >= l.ground && f.plate.y + f.plate.h <= l.course.y).toBe(true);
      // A foe's intent stands below the run bar.
      for (const f of l.figures) expect(f.intent.y - 40).toBeGreaterThanOrEqual(l.bar.y + l.bar.h);
    });
  }

  it("keeps a block's size and Wren's place when the course widens: only Work moves", () => {
    const box = boxes[0]!.box;
    const four = fightLayout(box, [1, 2], 0, 4);
    const five = fightLayout(box, [1, 2], 0, 5);
    expect(cellAt(five.course, 3)).toEqual(cellAt(four.course, 3));
    expect(five.figures).toEqual(four.figures);
    expect(five.work.x).toBeGreaterThan(four.work.x);
  });
});

/** The first fight of a run (Wolves at the Fold): its state and the pack's observation of it. */
function firstFight(s = 1): { readonly state: GameState; readonly obs: ReturnType<typeof observe> } {
  const state = newRun(game, { seed: seed(s), difficulty: "regular", profile: NEW_PROFILE });
  return { state, obs: observe(gameForRun(game, state.run), state) };
}

describe("the forecast over each block", () => {
  it("draws each block's tier and fire count from the forecast of the row as laid", () => {
    const { state, obs } = firstFight();
    expect(obs.screen.view).toBe("encounter");
    const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
    const uid = (name: string) => hand.find((c) => c.name === name)!.uid as unknown as number;
    // A Cairn (every card to its right gains a tier), Read the Grain (the same, for this Work), then a Pick.
    const payload = `${uid("Cairn")}@0,${uid("Read the Grain")}@1,${uid("Pick")}@2`;
    const fires = forecast(game, state, payload);
    expect(fires).not.toBeNull();
    const marks = fireMarks(fires!);
    const own = hand.find((c) => c.name === "Pick")!.tier;
    expect(marks.get(0)).toMatchObject({ tier: own, times: 1 });
    expect(marks.get(1)).toMatchObject({ tier: own + 1, times: 1 });
    expect(marks.get(2)).toMatchObject({ tier: own + 2, times: 1 });
    expect(marks.has(3)).toBe(false);
  });

  it("counts a block that fires twice, and gives it the tier of its last fire", () => {
    const marks = fireMarks([
      { at: 0, uid: 5, tier: 1, times: 1 },
      { at: 1, uid: 9, tier: 1, times: 1 },
      { at: 1, uid: 9, tier: 2, times: 2 },
    ]);
    expect(marks.get(0)).toEqual({ tier: 1, times: 1, uid: 5 });
    expect(marks.get(1)).toEqual({ tier: 2, times: 2, uid: 9 });
  });
});

/** A turn's spots: a one-wide card 1 lays on blocks 0 to 3 but 2 (frozen); a two-wide card 2 lays on 0 to 2. */
const turnOf = (): Pick<CourseTurn, "spots" | "widths"> => {
  const spot = (uid: number, at: number, why: string | null): Spot => (why === null ? { key: KEY.lay(uid, at) } : { why });
  return {
    widths: { 1: 1, 2: 2 },
    spots: {
      1: [spot(1, 0, null), spot(1, 1, null), spot(1, 2, "block 3 is frozen"), spot(1, 3, null)],
      2: [spot(2, 0, null), spot(2, 1, null), spot(2, 2, null), spot(2, 3, "Mattock does not fit there")],
    },
  };
};

describe("a drop on a block", () => {
  it("lays the card on that block when it takes it, and a wide card dropped on its last block from the block before", () => {
    const t = turnOf();
    expect(layFor(t, 1, 0)).toEqual({ key: KEY.lay(1, 0) });
    expect(layFor(t, 2, 1)).toEqual({ key: KEY.lay(2, 1) });
    expect(layFor(t, 2, 3)).toEqual({ key: KEY.lay(2, 2) });
  });

  it("says the course's own words when the block refuses it", () => {
    expect(layFor(turnOf(), 1, 2)).toEqual({ why: "block 3 is frozen" });
  });
});

describe("the gesture table", () => {
  const obs = null as unknown as DelveObs;
  const legal: Legal<Shape>[] = [
    { key: KEY.lay(7, 0), action: { t: "lay", card: 7, at: 0 } },
    { key: KEY.lay(7, 2), action: { t: "lay", card: 7, at: 2 } },
    { key: KEY.lift(9), action: { t: "lift", card: 9 } },
    { key: KEY.work, action: { t: "work" } },
    { key: "follow:delve_lead_1" as ActionKey, action: { t: "inner", action: { t: "follow", lead: "delve_lead_1" } as never } },
  ];

  it("drags every lay from the hand card onto the block its drop lays it on", () => {
    const t = turnOf();
    for (const l of legal) {
      if (l.action.t !== "lay") continue;
      expect(gestures(l, obs)).toEqual({ kind: "drag", from: handCard(l.action.card), to: sel.drop(DROP.block(l.action.at)) });
      // The drop the gesture makes resolves to the same lay (for a card the turn above holds).
      if (t.spots[l.action.card] !== undefined) expect(layFor(t, l.action.card, l.action.at)).toEqual({ key: l.key });
    }
  });

  it("clicks every other action: a lift on its card's key, Work on its control, the pack's on its key", () => {
    for (const l of legal) {
      const g = gestures(l, obs);
      if (l.action.t === "lay") continue;
      expect(g.kind).toBe("click");
      expect(g).toEqual({ kind: "click", at: l.action.t === "work" ? sel.control(CONTROL.work) : sel.action(l.key) });
    }
  });
});

describe("a card's face", () => {
  const t = courseTuning(game);
  const data = (name: string) => cardData(game, Object.values(game.content.cards).find((c) => c.name === name)!.id)!;
  const glyphs = (line: string, name: string) => line.split(`{glyph:${name}}`).length - 1;

  it("shows its width as blocks, its tier, and its numbers at its tier", () => {
    // A Pick at slate hits 5 and digs 2 (its words: "Width 1. Hit 5. Laid on the seam's face, it digs 2 ore instead.").
    const pick = faceLine(data("Pick"), 1, 1, t);
    expect(glyphs(pick, "width")).toBe(1);
    expect(pick).toContain("{glyph:tier}1");
    expect(pick).toContain("{glyph:hit}5");
    expect(pick).toContain("{glyph:seam}2");
    // A Mattock is two blocks wide.
    expect(glyphs(faceLine(data("Mattock"), 1, 2, t), "width")).toBe(2);
    // A Drystone Wall at slate stands with 10 health and gains 5 at each later Work.
    expect(faceLine(data("Drystone Wall"), 1, 1, t)).toContain("{glyph:wall}10 +5");
  });
});

describe("a foe's intent and marks", () => {
  const hit = (flags: readonly string[]): IntentView => ({ action: "a" as never, name: "Batter", text: "Batter 9", hesitate: false, nothing: null, parts: [{ part: "hit", how: null, hits: 1, perHit: 9, byThen: [], flags }] });

  it("marks a hit that batters walls, passes them or leaves rime, each a chip with its own words", () => {
    const i = intentOf(hit(["batter", "reach", "rime:2"]), false)!;
    expect(i.chips.map((c) => [c.glyph, c.n])).toEqual([
      ["hit", 9],
      ["batter", null],
      ["reach", null],
      ["rime", 2],
    ]);
    expect(i.chips[3]!.tip).toContain("2 free blocks");
  });

  it("stamps a hidden intent unread, and on the Fell says beside it that its hits pass Guard", () => {
    expect(intentOf(null, true)).toEqual({ chips: [], unread: true });
    const dark = marksOf({ uid: 2, name: "Starving Wolf", front: false, lit: false, night: true, snaps: 6 }, "fell");
    expect(dark.map((k) => k.glyph)).toEqual(["dark", "night", "snap"]);
    expect(dark[0]!.tip.line).toContain("get past your Guard");
    expect(dark[2]!.n).toBe(6);
  });
});
