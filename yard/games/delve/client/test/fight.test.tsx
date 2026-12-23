// The fight unit's tests (table.tsx, gestures.tsx): the fight's layout holds a full course (8 blocks) and a full hand
// (10 cards) at every size of the grid with nothing clipped and no part over another (T3-course-screen-r2); every lay
// is a drag onto the block its drop resolves to, and every other action a click; each block's tier and fire count are
// the forecast's; a card's face shows its width and its numbers at its tier; a hit's words for walls are
// chips on the intent; a foe in the Fell's dark says that its hits pass Guard. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/fight.test.tsx

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState, IntentView, Observation, Statuses } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, gameForRun, newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { LIMITS, PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import type { ActionKey, Legal, Log, LogEntry, Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CLASS } from "../../../../packages/shell/src/stage/classes.ts";
import { FIGURE_LEAST } from "../../../../packages/shell/gfx/page-reads.ts";
import { sel } from "../../../../packages/shell/src/page.ts";
import { NAME_PX } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { game } from "../../content/index.ts";
import { forecast } from "../../mechanics/course/forecast.ts";
import type { CourseOp, TodayOp } from "../../mechanics/types.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { cardData, cardWidth } from "../../mechanics/course/data.ts";
import { courseText } from "../../mechanics/course/words.ts";
import { temperStep, temperTiers } from "../../mechanics/course/standing.ts";
import { rise } from "../../mechanics/course/ops/counts.ts";
import { magnitudeAt, sizeAt } from "../../mechanics/course/tiers.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { figureAspect, look } from "../art.tsx";
import { gestures, handCard } from "../gestures.tsx";
import type { CourseTurn, DelveEvent, DelveObs, DelveState, Model, NoiseView, Shape, Spot } from "../shape.tsx";
import { CONTROL, DROP, HERO, KEY, foeFigure } from "../shape.tsx";
import { TOLD_CHIP_H as PHONE_TOLD_H, TOLD_LINE_H } from "../phone/fight.tsx";
import { pinnedOf } from "../skin.tsx";
import { COURSE_SPAN, HAND_STRIP, HAND_WIDEST, HIT_REACH, handFull, LINE_GAP, LINE_U, chipNamePx, headOf, NIGHT_ROW, NOTHING_LINE, TOLD_CHIP_H, besideSlots, chipHeight, hpRowWidth, plateScale, cellAt, chipItem, chipWidth, faceFor, faceLine, markItem, marksByBlock, opLine, windowGlyph, fightLayout, fireMarks, fireWords, foePlate, handSlots, heroPlate, intentOf, layFor, nextInDark, darkNextLine, UNREAD_LINE, layoutOfModel, lightFired, lineScale, lookOfData, marksOf, metByWalls, reachingMoves, rowShown, sceneOf, standing, statusChips, statusLine, tallOf, waitingOf, HAND_LEAST } from "../table.tsx";
import { engine } from "../engine.tsx";
import type { Refusal } from "../fight.tsx";
import type { LineSign } from "../fight.tsx";
import { AWAY_LINE, LINE_LEAST, READ_SCALE, afterLine, foeLineHeld, nextLine, awayWords, dropper, figureBox, foeLineItems, foeWords, handCardBox, lineRoom, openingBox, openingRoom, openingShares, openingSky, refuser, waitingWords, watchAway } from "../fight.tsx";
import type { DragState } from "../../../../packages/shell/src/ui/drag.ts";
import { DragStore } from "../../../../packages/shell/src/ui/drag.ts";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { workPressed } from "../course.tsx";
import { blockCss } from "../blocks.ts";
import type { Mark, Waiting } from "../table.tsx";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { views } from "../views.tsx";
import { glyphs as glyphTable } from "../glyphs.tsx";
import { firstFight as startFight, intoFirstFight } from "./first-fight.tsx";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { CAPTION_WORDS } from "../../../../packages/shell/src/page.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import { DRAWER, FRAME } from "../shape.tsx";
import { PEEK_LINE, READ, faceOf, foeSaid, heroSaid, raisesTo, wakeWords, wakesOf, wavesCameIn } from "../table.tsx";
import { laidWords } from "../course.tsx";
import { openingOf } from "../slice.tsx";
import { wholeSentence } from "../turn.tsx";
import { peekToldBy } from "../hints.tsx";
import { masonSpeaks } from "./boss-speaks.ts";
import { script } from "./scripted.ts";

const inside = (r: Rect, w: number, h: number): boolean => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The design box of each window size of the grid. */
const boxAt = ([w, h]: readonly [number, number]) => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return { name: `${w}x${h}`, box: b.box };
};
const boxes = SIZE_GRID.map(boxAt);

describe("the fight's layout", () => {
  for (const { name, box } of boxes) {
    it(`holds 8 blocks, Work and 10 cards inside ${name} with no part over another`, () => {
      const { w, h } = box.size;
      const l = fightLayout(box, [1, 2, 3], 2, 8);
      const cells = Array.from({ length: 8 }, (_, at) => cellAt(l.course, at));
      const hand = handSlots(l, Array<number>(10).fill(1)).map((r) => ({ ...r, x: r.x + l.hand.x, y: r.y + l.hand.y }));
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

  // As asked, 2026-12-23: UNDO stood 390 px from Work.
  it("sets UNDO beside Work, level with it, where the window has room past Work", () => {
    for (const { name, box } of [...boxes, boxAt([1728, 934])]) {
      const { work, undo } = fightLayout(box, [1, 2, 3], 2, 8);
      if (work.x + work.w + 58 > box.size.w - 16) continue;
      expect([undo.x - work.x - work.w, undo.y + undo.h / 2], name).toEqual([10, work.y + work.h / 2]);
    }
  });

  // Regression (G2 r2, LN191; looker-screen 1, 3 and 4): with Names on at 1024 by 768 and 1280 by 720 a hand card was
  // 96 px, so its marks' names took two to four lines and its picture gave them its height (Mattock, Hone, Cairn and
  // Sledge a strip; Drive Home, Temper and Raise the Fold none), and a face at the edge of the shell's last two picture
  // steps blanked the page. With Names on every hand card is laid out at its widest, the size the window then only scales.
  for (const { name, box } of boxes)
    it(`lays out every hand card at its widest with Names on, and holds 8 blocks, Work and 10 cards inside ${name}`, () => {
      const { w, h } = box.size;
      const l = fightLayout(box, [1, 2, 3], 2, 8, 8, {}, 0, 3, true);
      expect(l.card).toEqual({ w: HAND_WIDEST, h: Math.round(HAND_WIDEST * 1.4) });
      const hand = handSlots(l, Array<number>(10).fill(1)).map((r) => ({ ...r, x: r.x + l.hand.x, y: r.y + l.hand.y }));
      const parts: [string, Rect][] = [...Array.from({ length: 8 }, (_, at): [string, Rect] => [`block ${at + 1}`, cellAt(l.course, at)]), ["work", l.work], ...l.figures.map((f): [string, Rect] => [`plate of ${f.id}`, f.plate]), ["hand", l.hand], ["undo", l.undo]];
      for (const [what, r] of [...parts, ...hand.map((r, i): [string, Rect] => [`card ${i + 1}`, r])]) expect(inside(r, w, h), `${what} inside ${w}x${h}`).toBe(true);
      for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) expect(meet(parts[i]![1], parts[j]![1]), `${parts[i]![0]} and ${parts[j]![0]} overlap`).toBe(false);
      // Names off keeps the size the window gives.
      expect(fightLayout(box, [1, 2, 3], 2, 8).card.w).toBe(h >= 900 ? HAND_WIDEST : Math.round(96 + ((HAND_WIDEST - 96) * Math.max(0, h - 768)) / 132));
      // A crowded hand is laid out no wider than keeps a glyph's name at the text floor once scaled to its slot (pnpm
      // gfx:input's names spec on hall-8 at 1024 by 768: ten cards of 80 px laid out at 112 drew names at 7.85 px).
      const floor = LIMITS["screen.text-floor"].value[SIZE_GRID.findIndex(([gw, gh]) => `${gw}x${gh}` === name)]!;
      for (let n = 1; n <= 10; n++)
        for (const slot of handSlots(l, Array<number>(n).fill(1))) {
          const full = handFull(slot, true);
          expect(NAME_PX * (slot.w / full.w) * box.scale, `${n} cards`).toBeGreaterThanOrEqual(floor - 0.01);
        }
    });

  // T7 integrator, 2026-12-09: every foe stood at a person's height whatever its figure, so the Fell's two wolves (each
  // twice as wide as tall) overlapped by most of a wolf at every size and read as one beast. A foe's drawn width now
  // fits its place, give or take the pack's spread, and a tall foe keeps its full height.
  for (const { name, box } of boxes)
    it(`stands two or three wolves apart at ${name}, each at most a little wider than its place`, () => {
      const wolf = figureAspect(look.figureArt("delve_wolf"));
      // The voxel wolf stands 1.32 times as wide as it is tall (the print's stood twice as wide).
      expect(wolf).toBeGreaterThan(1);
      for (const k of [2, 3]) {
        const l = fightLayout(box, [1, 2, 3].slice(0, k), 0, 4, 8, { foes: Array(k).fill(wolf) });
        const foes = l.figures.slice(1);
        const spans = foes.map((f) => ({ from: f.feet.x - (f.height * wolf) / 2, to: f.feet.x + (f.height * wolf) / 2 }));
        for (let i = 1; i < spans.length; i++) {
          const place = foes[i]!.feet.x - foes[i - 1]!.feet.x;
          expect(spans[i - 1]!.to - spans[i]!.from).toBeLessThanOrEqual(place * 0.2);
        }
        for (const sp of spans) expect(sp.to).toBeLessThanOrEqual(box.size.w);
      }
      // Stowe, a boss, stands at full height alone (a common foe stands at its pack's size: "a foe's size" below).
      const stowe = fightLayout(box, [1], 0, 6, 8, { foes: [figureAspect(look.figureArt("delve_stowe"))], heavy: [true] }).figures[1]!;
      expect(stowe.height).toBe(fightLayout(box, [1], 0, 6, 8, { heavy: [true] }).figures[1]!.height);
    });

  // T7 r1 p1 fixer, 2026-12-09 (looker-first-timer F7): a foe was sized to its share of the foes standing, so on Hard
  // the third wolf of Wolves at the Fold came in alone at twice the size of the two it replaced.
  it("keeps a foe's size when the others fall", () => {
    const s = startFight(1, "hard");
    if (s.inner.screen.screen !== "encounter") throw new Error("the run does not open on a fight");
    const enc = s.inner.screen.enc;
    const alone: typeof s = { ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...enc, enemies: enc.enemies.slice(-1) } } } };
    const height = (st: typeof s) => {
      const o = engine.observe(st);
      return layoutOfModel({ obs: o, shown: null, view: null }, boxes[0]!.box).figures.find((f) => f.id === foeFigure(enc.enemies.at(-1)!.uid as unknown as number))!.height;
    };
    expect(enc.enemies.length).toBeGreaterThan(1);
    expect(height(alone)).toBe(height(s));
  });

  it("keeps a block's size and Wren's place when the course widens", () => {
    const box = boxes[0]!.box;
    const four = fightLayout(box, [1, 2], 0, 4);
    const five = fightLayout(box, [1, 2], 0, 5);
    expect(cellAt(five.course, 3)).toEqual(cellAt(four.course, 3));
    expect(five.figures).toEqual(four.figures);
  });

  // Regression (a fresh player, 2026-12-23): "WORK button moves when the row has 5 blocks."
  for (const { name, box } of boxes)
    it(`holds Work in one place at ${name} whatever the row's length, clear of the row`, () => {
      const at = (len: number) => fightLayout(box, [1, 2], 0, len, 0);
      const lens = [3, 4, 5, 6, 8, 10, 12];
      expect(new Set(lens.map((n) => JSON.stringify(at(n).work))).size).toBe(1);
      for (const n of lens) {
        const l = at(n), last = cellAt(l.course, n - 1);
        expect(last.x + last.w, `${n} blocks`).toBeLessThan(l.work.x);
      }
    });
});

/**
 * The first fight of a run (Wolves at the Door): its state and the pack's observation of it, with the first hand's
 * first cards made `kinds`, each keeping its uid (LN109's starter holds no Cairn, Read the Grain or Swing Through).
 */
function firstFight(s = 1, kinds: readonly KindKey[] = []): { readonly state: GameState; readonly obs: ReturnType<typeof observe> } {
  // The run's first choice left (LN122): its first fight is the cold open.
  let state = intoFirstFight(game, newRun(game, { seed: seed(s), difficulty: "regular", profile: NEW_PROFILE }));
  if (state.screen.screen !== "encounter") throw new Error("the run does not open on a fight");
  const hand = state.screen.enc.piles.hand;
  kinds.forEach((k, i) => {
    const uid = hand[i]!.uid;
    state = { ...state, run: { ...state.run, deck: { ...state.run.deck, [uid]: { ...state.run.deck[uid]!, card: kindId(k) } } } };
  });
  return { state, obs: observe(gameForRun(game, state.run), state) };
}

describe("the forecast over each block", () => {
  it("draws each block's tier and fire count from the forecast of the row as laid", () => {
    // LN109's starter holds no Cairn and no Read the Grain: the first hand's first four cards are made them, a Pick and a Brace.
    const { state, obs } = firstFight(1, ["cairn", "grain", "pick", "brace"]);
    expect(obs.screen.view).toBe("encounter");
    const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
    const uid = (name: string) => hand.find((c) => c.name === name)!.uid as unknown as number;
    // A Cairn lifts every card to its right by a tier. Read the Grain lifts the second card to its right by one, the third by
    // two: the Pick right beside it gains nothing from it, the one after that does.
    const payload = `${uid("Cairn")}@0,${uid("Read the Grain")}@1,${uid("Pick")}@2,${uid("Brace")}@3`;
    const fires = forecast(game, state, payload);
    expect(fires).not.toBeNull();
    const marks = marksByBlock(fireMarks(fires!));
    const own = hand.find((c) => c.name === "Pick")!.tier;
    expect(marks.get(0)).toMatchObject({ tier: own, times: 1 });
    expect(marks.get(1)).toMatchObject({ tier: own + 1, times: 1 });
    expect(marks.get(2)).toMatchObject({ tier: own + 1, times: 1 });
    expect(marks.get(3)).toMatchObject({ tier: own + 2, times: 1 });
    expect(marks.has(4)).toBe(false);
  });

  it("counts a thing that fires twice, and gives it the tier of its last fire", () => {
    const marks = fireMarks([
      { at: 0, uid: 5, tier: 1, times: 1 },
      { at: 1, uid: 9, tier: 1, times: 1 },
      { at: 1, uid: 9, tier: 2, times: 2 },
    ]);
    expect(marks.get(5)).toEqual({ tier: 1, times: 1, uid: 5, first: 1, at: 0 });
    expect(marks.get(9)).toEqual({ tier: 2, times: 2, uid: 9, first: 1, at: 1 });
    expect(marksByBlock(marks).get(1)).toEqual(marks.get(9));
  });

  // Ask T5-beside-marks (T5 r9 looker-screen V4): a Lampstone, Temper and Light the Room beside the course all fire at
  // -1, and keyed by where they fire they were one mark reading "fires it 3 times", left of the window's edge.
  it("keeps three things that fire beside the course three marks, none of them a block's", () => {
    const marks = fireMarks([
      { at: -1, uid: 21, tier: 1, times: 1 },
      { at: -1, uid: 22, tier: 2, times: 1 },
      { at: -1, uid: 23, tier: 1, times: 1 },
      { at: 0, uid: 5, tier: 1, times: 1 },
    ]);
    expect([21, 22, 23].map((u) => marks.get(u)?.times)).toEqual([1, 1, 1]);
    expect([...marksByBlock(marks).keys()]).toEqual([0]);
  });

  // T7 r2 fixer, 2026-12-09 (looker-first-timer F7): "Fires once" stood over the mark's large tier digit, and two fires
  // both at bluesilver read "the last at bluesilver".
  it("names the tier its number shows, and says when every fire is at it", () => {
    // T7 r3 fixer, 2026-12-09 (looker-first-timer F8): by the number the mark shows, the metal after it, and what a tier
    // does; the metal's name alone came before the game had shown its ladder.
    const more = " The higher the tier, the bigger its numbers.";
    expect(fireWords({ tier: 2, times: 1, uid: 1, first: 2 })).toEqual({ title: "Fires at tier 2", line: `This Work fires it once, at tier 2 (bluesilver).${more}` });
    expect(fireWords({ tier: 2, times: 2, uid: 1, first: 2 }).line).toBe(`This Work fires it 2 times, each at tier 2 (bluesilver).${more}`);
    expect(fireWords({ tier: 3, times: 2, uid: 1, first: 2 }).line).toBe(`This Work fires it 2 times, the last at tier 3 (lake-iron).${more}`);
  });
});

/** A turn's spots: a one-wide card 1 lays on blocks 0 to 3 but 2 (frozen); a two-wide card 2 lays on 0 to 2. */
const turnOf = (): Pick<CourseTurn, "spots" | "moves" | "widths"> => {
  const spot = (uid: number, at: number, why: string | null): Spot => (why === null ? { key: KEY.lay(uid, at) } : { why });
  return {
    widths: { 1: 1, 2: 2 },
    moves: {},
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
  const obs = { turn: turnOf() } as unknown as DelveObs;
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
      const width = obs.turn?.widths[l.action.card] ?? 1;
      expect(gestures(l, obs)).toEqual({ kind: "drag", from: handCard(l.action.card), to: sel.drop(DROP.block(l.action.at + Math.floor((width - 1) / 2))) });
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
  /** A face line as it reads: its no-break spaces plain. */
  const plain = (line: string) => line.replaceAll("\u00a0", " ");

  it("shows its width as blocks where it takes more than one, and its numbers at its tier", () => {
    // A Pick at slate hits 5 and digs 2 (its words: "Edge. Hit the front foe for 5. Digs 2.").
    const pick = plain(faceLine(data("Pick"), 1, 1, t));
    expect(glyphs(pick, "width")).toBe(0);
    expect(pick).toContain("{glyph:hit}5");
    expect(pick).toContain("{glyph:digs}2");
    // A Mattock is two blocks wide.
    expect(glyphs(faceLine(data("Mattock"), 1, 2, t), "width")).toBe(2);
    // A Drystone Wall at slate stands with 10 health and gains 5 at each later Work.
    expect(plain(faceLine(data("Drystone Wall"), 1, 1, t))).toContain("{glyph:wall}10 +5");
  });

  // T7 r6 fixer, 2026-12-09 (looker-rules 1): the width glyph drew two blocks, and a face repeats it once per block of
  // width, so a Pick showed two blocks, a Mattock four and a Sledge six (rule 2.2: a card takes as many blocks as its width).
  it("draws as many blocks for its width as the card is wide", () => {
    // One width glyph a block: the look's glyph draws one block, and look.test.tsx holds its drawing.
    for (const def of Object.values(game.content.cards)) {
      const d = cardData(game, def.id);
      if (d === null) continue;
      const width = cardWidth(def, d, t);
      // Its first group, and none for a single block (2026-12-23); a card's own words may name blocks too (Set a Prop's "+1").
      const first = faceLine(d, 1, width, t).split(" ")[0]!;
      expect(/^(\{glyph:width\})+$/.test(first) ? glyphs(first, "width") : 1, def.name).toBe(Math.max(1, width));
    }
    // Set a Prop's "+1" names one block.
    expect(glyphs(plain(faceLine(data("Set a Prop"), 1, 1, t)).split(" ").find((g) => g.startsWith("+1"))!, "width")).toBe(1);
  });

  // T7 r6 fixer, 2026-12-09 (looker-first-timer F10): the screen reader named the Chisel's picture "Passes walls" and
  // Topple's "Batters walls": the card window wore a foe's intent glyphs, whose names say what a foe's hit does to you.
  it("wears no foe's intent glyph in its picture window", () => {
    const foeWords = new Set(["reach", "batter", "snap", "arrive", "flee", "act", "unread", "waits", "ravenous"]);
    for (const def of Object.values(game.content.cards)) {
      const d = cardData(game, def.id);
      if (d === null) continue;
      expect(foeWords.has(windowGlyph(d)), `${def.name}: ${windowGlyph(d)}`).toBe(false);
    }
    expect(glyphTable[windowGlyph(data("Chisel"))].title).toBe("Farthest foe");
  });

  // Regression (G2 r2, looker-first-timer F5, F6): the forge's tiles draw each card by its picture glyph, and Drystone
  // Wall and Raise the Fold were one stack of blocks side by side, the Sledge, Drive Home and Dazzle one pick-head; the
  // Mattock wore the lump of ore, read as a card about ore and its tile as ore for sale.
  // A3 r1's pool, met at the merge of the trunk into A3's lane (2026-12-14): the kinds this was written over, the pack
  // before the pool (mechanics/course/kinds.ts `TODAY`), still wear a picture each. The pool's own are held below.
  const BEFORE_POOL: readonly KindKey[] = ["pick", "mattock", "sledge", "chisel", "drive", "brace", "swing", "grain", "prop", "wall", "lamp", "cairn", "hone", "topple", "dazzle", "pail", "muffle", "burst", "temper", "fold", "lightroom", "lode"];
  /** The cards of `defs` the forge raises (their words change with the tier), by the glyph each wears; no two may wear one. */
  const picturesOf = (defs: readonly (typeof game.content.cards)[keyof typeof game.content.cards][]): Map<string, string> => {
    const raised = new Map<string, string>();
    for (const def of defs) {
      const d = cardData(game, def.id);
      if (d === null || ![1, 2, 3].some((k) => courseText(d, k + 1, t) !== courseText(d, k, t))) continue;
      const glyph = windowGlyph(d);
      expect(raised.get(glyph), `${def.name} and ${raised.get(glyph)} wear ${glyph}`).toBeUndefined();
      raised.set(glyph, def.name);
    }
    return raised;
  };

  it("gives every card the forge raises a picture of its own, and the Mattock no lump of ore", () => {
    const raised = picturesOf(BEFORE_POOL.map((k) => game.content.cards[kindId(k)]!));
    expect(raised.size).toBeGreaterThan(5);
    expect(windowGlyph(data("Mattock"))).not.toBe("ore");
    for (const name of new Set(raised.keys())) expect(glyphTable[name as keyof typeof glyphTable], name).toBeDefined();
  });

  // Not so yet, and no merge makes it so: the pool's cards wear the stand-ins drawn for the pack before it, 41 cards the
  // forge raises on 12 glyphs, 16 of them the one pick-head (Landslide beside Drive Home is the first met). Each needs a
  // picture of the art run or a stand-in of its own, which is new content. Marked failing until then: the day it holds,
  // this test goes red and the mark comes off.
  it.fails("gives every card of A3's pool the forge raises a picture of its own", () => {
    picturesOf(Object.values(game.content.cards));
  });

  // Regression (off a film, 2026-12-23): every card began with the same two small signs, its width of one and its tier.
  // The width's blocks are a group of their own, and only where they are two or more; the tier is the frame's notches.
  it("begins with what the card does, or with a width of two and more", () => {
    for (const def of Object.values(game.content.cards)) {
      const d = cardData(game, def.id);
      if (d === null) continue;
      const width = cardWidth(def, d, t);
      const [first, second = ""] = faceLine(d, 1, width, t).split(" ");
      if (width > 1) expect(first, def.name).toBe("{glyph:width}".repeat(width));
      expect(`${width > 1 ? second : first}`, def.name).not.toMatch(/^$|^(\{glyph:width\})+$|glyph:tier\}\d/);
    }
  });

  // T7 r11 fixer, 2026-12-11 (looker-screen 4): a group a line could not break inside held two kinds of mark, so with
  // Names on False Dawn's "Turned to stone Night thing" ran 30 to 50 px past its face and its "Hit 10" fell outside it,
  // and Drive Home's "Cairn" after "Hit 5/10/20" was cut to "Cai". With Names on a group holds one kind of mark; with
  // Names off a mark stays with what it multiplies or names.
  it("holds one kind of mark to a group with Names on, and keeps an op whole with Names off", () => {
    const kindsIn = (group: string) => new Set([...group.matchAll(/\{glyph:([^}]+)\}/g)].map((m) => m[1]));
    const faceOfData = (d: NonNullable<ReturnType<typeof data>>, width: number, tier: number) => ({ uid: 0, title: "", text: faceLine(d, tier, width, t), kind: "skill" as const, rarity: "common" as const, art: null, glyph: null, cost: null, upgraded: false, pinned: pinnedOf(tier, 150) });
    for (const def of Object.values(game.content.cards)) {
      const d = cardData(game, def.id);
      if (d === null) continue;
      const width = cardWidth(def, d, t);
      // G2 r2 (LN191): the tier and a width past one are written as their words, "tier 1" and "Width 2", with no mark.
      const said = width > 1 ? 2 : 1;
      const groups = (tier: number) => faceFor(faceOfData(d, width, tier), true).text.split(" ");
      for (const tier of [1, 3]) for (const group of groups(tier).slice(said)) expect(kindsIn(group).size, `${def.name}: ${group}`).toBe(1);
      // G2 (the gate's screen.clipping on names-faces, 2026-12-12): one mark a group, a run of one mark cut too.
      for (const group of groups(1).slice(said)) expect([...group.matchAll(/\{glyph:/g)].length, `${def.name}: ${group}`).toBe(1);
      expect(groups(1).slice(0, said), def.name).toEqual(["tier\u00a01", ...(width > 1 ? [`Width\u00a0${width}`] : [])]);
    }
    const named = (n: string) => faceFor(faceOfData(data(n)!, 1, 1), true).text.split(" ");
    expect(named("False Dawn")).toEqual(expect.arrayContaining(["{glyph:stone}", "{glyph:night}"]));
    expect(named("Drive Home")).toContain("{glyph:cairn}");
    // Sledge's three width blocks and Raise the Fold's walls stood 55 and 37 px past a hand card at 1024 by 768 with Names
    // on, "Width Width Width" and "Wall +5/15/30 Wall" each held whole.
    // G2 r2 (LN191): its width is one group of words, "Width 3".
    const sledge = faceFor(faceOfData(data("Sledge")!, 3, 1), true).text.split(" ");
    expect(sledge[1]).toBe("Width\u00a03");
    expect(sledge.join(" ")).not.toContain("{glyph:width}");
    expect(named("Raise the Fold").filter((g) => g === "{glyph:wall}")).toHaveLength(1);
    // Names off: as faceLine holds it.
    const plain = faceOfData(data("False Dawn")!, 1, 1);
    expect(faceFor(plain, false)).toBe(plain);
    expect(faceLine(data("Drive Home")!, 1, 1, t).split(" ").some((g) => g.includes("{glyph:hit}") && g.includes("{glyph:cairn}"))).toBe(true);
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-screen 3): a face line broke at any space, so Drystone Wall's "+5" and Chisel's
  // "far" stood alone on a line. It breaks only between its groups; a glyph and its number are the shell's to hold
  // together (ask T7-glyph-break).
  it("breaks a line only between its groups", () => {
    for (const def of Object.values(game.content.cards)) {
      const d = cardData(game, def.id);
      if (d === null) continue;
      // Every group a line may break before carries its glyph: no "+5", "far" or arrow stands as a group of its own.
      for (const group of faceLine(d, 2, 1, t).split(" ")) expect(group, def.name).toContain("{glyph:");
    }
    expect(faceLine(data("Drystone Wall"), 1, 1, t).split(" ")).toContain("{glyph:wall}10\u00a0+5");
    expect(faceLine(data("Chisel"), 1, 1, t).split(" ").some((g) => /\u00a0far$/.test(g))).toBe(true);
    // Two acts of one op are two groups. Regression (2026-12-22): held as one, Landslide's stood 98 px wide in the 86 of a
    // card in Tansy's list, cut at both sides at the smallest type, and Rebuild's 89.
    expect(faceLine(data("Landslide"), 1, 1, t).split(" ")).toEqual(expect.arrayContaining(["{glyph:topple}{glyph:cairn}", "{glyph:hit}10×1/3/6{glyph:cairn}\u00a0all"]));
    expect(faceLine(data("Rebuild"), 1, 1, t).split(" ")).toContain("←{glyph:topple}{glyph:hit}");
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-first-timer F8): Cairn, Read the Grain, Swing Through and Muffle wore one bar
  // chart, and Mattock and Drive Home one pick. A card wears its sign until its picture is drawn.
  it("gives each card of the starter a sign of its own", () => {
    const starter = [...new Set(game.content.starterDeck)];
    const signs = starter.map((id) => windowGlyph(cardData(game, id)));
    expect(new Set(signs).size, signs.join(" ")).toBe(starter.length);
    const named = ["Cairn", "Read the Grain", "Swing Through", "Muffle"].map((n) => windowGlyph(data(n)));
    expect(new Set(named).size).toBe(4);
    expect(windowGlyph(data("Mattock"))).not.toBe(windowGlyph(data("Drive Home")));
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-rules 5): Cairn and Read the Grain wore one face, and only a hover said which stays.
  it("marks a card that stands, beside a wall's own mark", () => {
    expect(faceLine(data("Cairn"), 1, 1, t)).toContain("{glyph:stands}");
    expect(faceLine(data("Read the Grain"), 1, 1, t)).not.toContain("{glyph:stands}");
    expect(faceLine(data("Drystone Wall"), 1, 1, t)).not.toContain("{glyph:stands}");
  });
});

describe("a foe's intent and marks", () => {
  const hit = (flags: readonly string[]): IntentView => ({ action: "a" as never, name: "Batter", text: "Batter 9", hesitate: false, nothing: null, parts: [{ part: "hit", how: null, hits: 1, perHit: 9, byThen: [], flags }] });

  it("marks a hit that batters walls beside it, and one that passes them by its own sign, with its number", () => {
    const i = intentOf(hit(["batter", "reach"]), false)!;
    expect(i.chips.map((c) => [c.glyph, c.n])).toEqual([
      ["reach", 9],
      ["batter", null],
    ]);
    // Held to the walls by a card on the course (Get Behind the Wall), it is a plain hit.
    expect(intentOf(metByWalls(hit(["batter", "reach"])), false)!.chips.map((c) => [c.glyph, c.n])).toEqual([["hit", 9], ["batter", null]]);
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-screen 1 and 6, looker-rules 8, looker-first-timer F5): a foe's marks stood in one
  // row with its intent over its head. With three wolves at 1024 by 768 the front wolf's row ran over the next wolf's
  // and a chip hid its "snaps back 6", and the snap's number read as a second hit. The head holds the intent alone; the
  // marks stand after the statuses in the plate, under the foe, at a scale that keeps them inside it.
  for (const { name, box } of boxes)
    it(`keeps a foe's intent inside its place and its statuses and marks inside its plate at ${name}, two to four foes`, () => {
      // The shell's ChipFace and IntentRow at u 1: a hit of 2×12 with one flag beside it.
      const intent = chipWidth(1, 2) + 2 * 0.7 * 18 * 0.62 + chipWidth(1, 0) + 6;
      for (const k of [2, 3, 4]) {
        const l = fightLayout(box, Array.from({ length: k }, (_, i) => i + 1), 0, 4, 8, {}, k);
        const foes = l.figures.slice(1);
        expect(intent, `${k} foes`).toBeLessThanOrEqual(foes[1]!.feet.x - foes[0]!.feet.x);
        // The widest line: a status, then the front mark, the dark, a night thing, "snaps back 12" and what the row as
        // laid leaves of it ("→12"). Four foes stand only when an arrival joins a pack of three: no tag is counted there.
        const widest = [chipItem(1), markItem(0), markItem(0), markItem(0), markItem(2), ...(k < 4 ? [chipItem(2)] : [])];
        const plate = foes[0]!.plate;
        const line = statusLine(plate);
        const u = lineScale(widest, line);
        expect(u, `${k} foes`).toBeGreaterThanOrEqual(0.5);
        expect(line.x + line.w).toBeLessThanOrEqual(plate.x + plate.w);
        expect(line.y + line.h).toBeLessThanOrEqual(l.course.y);
        for (const f of widest) expect(f(u)).toBeLessThanOrEqual(line.w);
      }
    });

  // T7 r4 fixer, 2026-12-09 (LN37 (3)): the shell's unread stamp draws delve's unread glyph and carries it for the
  // checks, so a hidden intent is the stamp again. (looker-first-timer F5): the dark mark spoke of a Guard the starter
  // never gives.
  it("stamps a hidden intent unread, and on the Fell says beside it that only a wall stops its hits", () => {
    expect(intentOf(null, true)).toEqual({ chips: [], unread: true });
    const dark = marksOf({ uid: 2, name: "Starving Wolf", front: false, lit: false, night: true, snaps: 6 }, "fell");
    expect(dark.map((k) => k.glyph)).toEqual(["dark", "night", "snap"]);
    expect(dark[0]!.tip.line).toContain("only a wall stops its hits");
    expect(dark[2]!.n).toBe(6);
  });

  // T7 r4 fixer, 2026-12-09 (looker-first-timer F5): no mark speaks of Guard, which the starter never gives, or puts an
  // eel to sleep, or has a stone bite.
  it("words every mark in what a newcomer has been shown", () => {
    for (const place of ["fell", "salt", "hall"] as const)
      for (const lit of [true, false])
        for (const k of marksOf({ uid: 2, name: "Risen Stone", front: true, lit, night: true, snaps: 6 }, place, { laid: true, lost: false })) {
          expect(k.tip.line, `${place} ${k.glyph}`).not.toMatch(/Guard|sleep|bites/);
        }
  });
});

describe("the row during a Work's replay", () => {
  /** A log's events in the order the shell's replay folds them: depth first, blocks skipped. */
  const flat = (log: Log<DelveEvent>): DelveEvent[] => log.flatMap((x: LogEntry<DelveEvent>): DelveEvent[] => ("children" in x ? flat(x.children) : [x]));

  // The motion unit's finding 1 (T7 integrator, 2026-12-09): a laid card discarded as the Work's turn ends and drawn
  // again as the next turn starts was back in the presented hand, so the page drew it on its block again until the
  // replay settled, while its draw flew to a hand that did not show it.
  it("draws no laid card on its block once the Work's turn has ended", () => {
    let drawnAgain = 0;
    for (const s of [1, 2, 3, 4, 5, 6, 7, 8]) {
      let st = startFight(s, "regular");
      for (let n = 0; n < 3; n++) {
        const lay = engine.observe(st).legal.find((l) => l.action.t === "lay");
        const r = lay === undefined ? null : engine.step(st, lay.key);
        if (r === null || !r.ok) break;
        st = r.state;
      }
      const before = engine.observe(st);
      const r = engine.step(st, KEY.work);
      if (!r.ok || before.inner.screen.view !== "encounter") continue;
      const workTurn = before.inner.screen.turn;
      const after = engine.observe(r.state);
      let view = engine.present(st);
      // Every event but the last, the row's clearing, which empties the row whatever came before it.
      for (const e of flat(engine.shown(r.log, before, after)).slice(0, -1)) {
        view = engine.fold(view, e);
        const enc = view.inner.encounter;
        if (enc === null || enc.turn === workTurn) continue;
        if (before.row.some((l) => enc.hand.some((h) => (h.uid as unknown as number) === l.uid))) drawnAgain++;
        expect(rowShown({ obs: after, shown: before, view }).laid).toEqual([]);
      }
    }
    // The case the finding names happened on some seed: a laid card was in the hand again before the replay ended.
    expect(drawnAgain).toBeGreaterThan(0);
  });
});

describe("a fight's start", () => {
  // T7 integrator, 2026-12-09 (gfx:input's start spec, motion off): the layout counted only the foes the replay had
  // brought in, so the first wolf stood alone at the middle and slid aside when the second came in, while its plate
  // already stood at its last place.
  it("keeps each foe's place while the others walk in", () => {
    const st = startFight(1, "regular");
    const obs = engine.observe(st);
    const full = engine.present(st);
    const enc = full.inner.encounter!;
    expect(enc.enemies.length).toBeGreaterThan(1);
    const box = boxes[2]!.box;
    const at = (k: number) => {
      const view = { ...full, inner: { ...full.inner, encounter: { ...enc, enemies: enc.enemies.slice(0, k) } } };
      return layoutOfModel({ obs, shown: obs, view }, box).figures;
    };
    const first = foeFigure(enc.enemies[0]!.uid as unknown as number);
    const alone = at(1).find((f) => f.id === first)!;
    const all = at(enc.enemies.length).find((f) => f.id === first)!;
    expect(alone.feet).toEqual(all.feet);
    expect(alone.plate).toEqual(all.plate);
  });
});

describe("an arrival coming in during a Work", () => {
  // T7 r3 fixer, 2026-12-09 (looker-screen 1): the page laid the fight out from the page the Work started on, so the wolf
  // the noise called in was no foe of the page while the Work played: it stood there at once when the page came to rest,
  // the foes standing jumped to centre the new count while their figures walked after them, and the told wolf at the
  // rim drifted out past the window's edge as it left.
  /** The first Work that brings in who waited with the boss: the states before and after. */
  function arrivalStep(): { readonly before: DelveState; readonly after: DelveState; readonly uid: number } {
    let s = frameState(FRAME.fightWaits);
    for (let i = 0; i < 8; i++) {
      const o = engine.observe(s);
      if (o.turn === null) break;
      const told = o.turn.noise?.told.length ?? 0;
      const r = engine.step(s, KEY.work);
      if (!r.ok) throw new Error(r.reason);
      const was = new Set((o.inner.screen.view === "encounter" ? o.inner.screen.enemies : []).map((e) => e.uid as unknown as number));
      const now = r.state.inner.screen.screen === "encounter" ? r.state.inner.screen.enc.enemies : [];
      const came = now.find((e) => !was.has(e.uid as unknown as number));
      if (came !== undefined && told > 0) return { before: s, after: r.state, uid: came.uid as unknown as number };
      s = r.state;
    }
    throw new Error("no Work brought in an arrival");
  }
  const modelOf = (obs: DelveObs, shown: DelveObs | null, st: DelveState): Model => ({ obs, shown, view: engine.present(st), legal: obs.legal, aim: null, dug: [], raised: null, shell: { settings: { labels: false } } }) as unknown as Model;

  for (const { name, box } of [boxes[0]!, boxes[2]!])
    it(`walks him in while the Work plays, in front of the others, who make room for him then, at ${name}`, () => {
      const { before, after, uid } = arrivalStep();
      const ob = engine.observe(before);
      const oa = engine.observe(after);
      const rest0 = modelOf(ob, null, before);
      // Mid-replay: the page the Work started on is presented, the newest is the next turn's, and the view has folded the arrival in.
      const playing = modelOf(oa, ob, after);
      const rest1 = modelOf(oa, null, after);
      const fig = foeFigure(uid);
      expect(sceneOf(playing, box)!.figures.map((f) => f.id), "the arrival stands on the stage before the page is at rest").toContain(fig);
      expect(standing(playing).map((e) => e.uid as unknown as number)).toContain(uid);
      // He steps in front, and every foe stands where the fight goes on once he is in: none keeps the place he takes, and
      // none is moved again as the page comes to rest. One size throughout.
      const at = (m: Model) => new Map(layoutOfModel(m, box).figures.map((f) => [f.id, [f.feet.x, f.height]] as const));
      const [a, b, c] = [at(rest0), at(playing), at(rest1)];
      expect([...b]).toEqual([...c]);
      for (const [id, x] of a) if (id !== HERO && c.has(id)) expect(c.get(id), id).toEqual([expect.toSatisfy((to: number) => to > x[0]), x[1]]);
      expect(b.get(fig)![0]).toBeLessThan(Math.min(...[...a].filter(([id]) => id !== HERO).map(([id]) => b.get(id)![0])));
      // The wolf that waited and came in no longer waits past the light while the Work plays.
      expect(waitingOf(playing).length).toBe(waitingOf(rest0).length - 1);
      // A waiting figure that leaves slides 30 px (at 1440) toward the window's edge: it stands short of it by that.
      for (const f of layoutOfModel(rest0, box).told) {
        const half = (f.height * figureAspect(look.figureArt("delve_wolf"))) / 2;
        expect(f.feet.x + half + (30 * box.size.w) / 1440, f.id).toBeLessThanOrEqual(box.size.w);
      }
    });
});

describe("the press of Work", () => {
  // Regression (G2 r2, looker-screen 2): the layout counted what waits off the newest page, which while a Work plays is
  // the Work's end. An arrival of the Work's own noise made the foes jump to a smaller line-up at the press, their
  // plates, statuses and intents blinking out, before the replay reached the tell.
  const modelOf = (obs: DelveObs, shown: DelveObs | null, st: DelveState): Model => ({ obs, shown, view: engine.present(st), legal: obs.legal, aim: null, dug: [], raised: null, shell: { settings: { labels: false } } }) as unknown as Model;
  /** The Works pressed from seven frames, six from each: the page before each as it stands and at the press. Played once for both sizes. */
  let works: readonly { readonly where: string; readonly woke: boolean; readonly rest: Model; readonly press: Model }[] | null = null;
  const worked = () => (works ??= play());
  function play() {
    const out: { where: string; woke: boolean; rest: Model; press: Model }[] = [];
    for (const id of ["fight", "fell-lit", "fell-woken", "beside", "salt-row", "hall-row", "tor"]) {
      let s = frameState(id);
      for (let i = 0; i < 6; i++) {
        // Each card laid on the furthest block that takes it, so the seam is dug and its noise wakes who sleeps by it.
        for (let k = 0; k < 10; k++) {
          const lays = engine.observe(s).legal.filter((l) => l.key.startsWith("lay:"));
          if (lays.length === 0) break;
          const far = lays.reduce((a, b) => (Number(b.key.split("@")[1]) > Number(a.key.split("@")[1]) ? b : a));
          const laid = engine.step(s, far.key);
          if (!laid.ok) break;
          s = laid.state;
        }
        const ob = engine.observe(s);
        if (ob.turn === null) break;
        const r = engine.step(s, KEY.work);
        if (!r.ok) throw new Error(r.reason);
        const oa = engine.observe(r.state);
        if (oa.turn === null) break;
        const woke = ob.turn.noise?.next !== null && oa.turn.noise?.next === null;
        // At the press: the page the Work started on is presented, the newest is the Work's end, nothing folded yet.
        out.push({ where: `${id} Work ${i + 1}`, woke, rest: modelOf(ob, null, s), press: modelOf(oa, ob, s) });
        s = r.state;
      }
    }
    return out;
  }
  for (const { name, box } of [boxes[0]!, boxes[2]!])
    it(`keeps every foe standing at rest in its place at the press, at ${name}`, () => {
      for (const w of worked()) {
        const press = layoutOfModel(w.press, box);
        for (const f of layoutOfModel(w.rest, box).figures) {
          const p = press.figures.find((x) => x.id === f.id);
          expect([p?.feet, p?.plate, p?.height], `${w.where}: ${f.id}`).toEqual([f.feet, f.plate, f.height]);
        }
      }
      // The case the finding names happened: a Work woke who slept by the seam.
      expect(worked().some((w) => w.woke)).toBe(true);
    });
});

describe("what waits past the light", () => {
  // T7 r3 fixer, 2026-12-09 (looker-first-timer F5): two told wolves stood 24 px apart, their 45 px chips one over the
  // other and the two silhouettes one wolf with eight legs.
  const wolf = figureAspect(look.figureArt("delve_wolf"));
  for (const { name, box } of boxes)
    it(`stands two or three apart, their chips clear of each other, at ${name}`, () => {
      for (const told of [2, 3]) {
        const l = fightLayout(box, [1, 2], told, 4, 8, { foes: [wolf, wolf], told: Array(told).fill(wolf) });
        const chips = l.told.map((f) => ({ x: f.intent.x - chipWidth(0.8, 2) / 2, y: f.intent.y - TOLD_CHIP_H, w: chipWidth(0.8, 2), h: TOLD_CHIP_H }));
        for (let i = 0; i < told; i++) for (let j = i + 1; j < told; j++) expect(meet(chips[i]!, chips[j]!), `${told} told: chips ${i} and ${j}`).toBe(false);
        for (let i = 1; i < told; i++) {
          const w = l.told[i]!.height * wolf;
          expect(l.told[i - 1]!.feet.x - l.told[i]!.feet.x, `${told} told: figure ${i}`).toBeGreaterThanOrEqual(w * 0.45);
        }
        for (const c of chips) expect(c.y, `${told} told`).toBeGreaterThanOrEqual(l.bar.y + l.bar.h);
      }
    });

  // Regression (a player's notes on a Hard run, 2026-12-22): a Mender of the second wave stood behind the wolf the noise
  // woke, and the wolf's chip, lifted by its place, lay on the Mender's.
  for (const { name, box } of boxes)
    it(`keeps a tall figure's chip clear of a short one's in front of it, at ${name}`, () => {
      const kinds = ["delve_tender", "delve_wolf"].map((k) => figureAspect(look.figureArt(k)));
      for (const told of [kinds, [...kinds].reverse()]) {
        const l = fightLayout(box, [1, 2], 2, 4, 8, { foes: [wolf, wolf], told });
        const [a, b] = l.told.map((f) => ({ x: f.intent.x - 60, y: f.intent.y - TOLD_CHIP_H, w: 120, h: TOLD_CHIP_H }));
        expect(meet(a!, b!)).toBe(false);
        // Each stands at its own figure's head, or over the chip that stands there.
        for (const f of l.told) expect(f.intent.y).toBeLessThanOrEqual(f.feet.y - f.height);
        expect(Math.max(...l.told.map((f) => f.intent.y + f.height - f.feet.y))).toBeGreaterThanOrEqual(-10);
      }
    });

  // Regression (2026-12-23, off a still of four of Act 3's widest): of two who wait, the short one's "then 108" stood at its own
  // head, which was on the tall one's body.
  for (const { name, box } of [...boxes, ...PHONE_GRID.map(([w, h]) => ({ name: `a phone of ${w}x${h}`, box: { size: { w, h }, form: "phone" as const } }))])
    it(`stands no chip of theirs on a body of theirs, at ${name}`, () => {
      const kinds = ["delve_climber", "delve_crawler", "delve_wolf"].map((k) => figureAspect(look.figureArt(k)));
      for (const told of [kinds.slice(0, 2), kinds.slice(0, 2).reverse(), kinds]) {
        const l = fightLayout(box, [1, 2], told.length, 5, 8, { foes: [wolf, wolf], told });
        for (const chip of l.told) for (const [i, body] of l.told.entries()) expect(chip.intent.y, `${told.length} told: a chip and body ${i}`).toBeLessThanOrEqual(figureBox(body, told[i]!).y);
        const ys = l.told.map((f) => f.intent.y).sort((x, y) => x - y);
        for (let i = 1; i < ys.length; i++) expect(ys[i]! - ys[i - 1]!, `${told.length} told`).toBeGreaterThanOrEqual(box.form === "phone" ? PHONE_TOLD_H : TOLD_CHIP_H);
      }
    });

  // Regression (2026-12-23, found on the page of an Act 2 middle on Hard): of two who join on turn two, the front one's name
  // and chip lay over the other's on a phone, which said neither who he is nor when he comes.
  for (const { name, box } of [...boxes, ...PHONE_GRID.map(([w, h]) => ({ name: `a phone of ${w}x${h}`, box: { size: { w, h }, form: "phone" as const } }))])
    it(`keeps two with a line over their chips clear of each other and of the run bar, at ${name}`, () => {
      const kinds = ["delve_climber", "delve_crawler"].map((k) => figureAspect(look.figureArt(k)));
      const h = (box.form === "phone" ? PHONE_TOLD_H : 26 * 0.8) + TOLD_LINE_H;
      const l = fightLayout(box, [1, 2], 2, 5, 8, { foes: [wolf, wolf], told: kinds, lined: true });
      const [a, b] = l.told.map((f) => f.intent.y).sort((x, y) => x - y);
      expect(b! - a!).toBeGreaterThanOrEqual(h);
      expect(a! - h).toBeGreaterThanOrEqual(l.bar.y + l.bar.h);
    });

  // T7 r3 fixer, 2026-12-09 (looker-first-timer F6): Wolves at the Fold's wave came in at the first Work's end with
  // nothing on the screen to say so, beside a wolf the dig had told.
  it("holds the foes of a wave the fight's tell says come in at this turn's end", () => {
    let s = startFight(1000290, "regular");
    for (let i = 0; i < 3 && engine.observe(s).inner.screen.view === "encounter"; i++) {
      const o = engine.observe(s);
      const tell = o.inner.screen.view === "encounter" ? o.inner.screen.scene.tell : null;
      if (tell !== null && tell.arrivals.length > 0) {
        const m = modelOfObs(o, s);
        const waves = waitingOf(m).filter((w) => w.from === "wave");
        expect(waves.length).toBe(tell.arrivals.reduce((n, a) => n + a.count, 0));
        expect(sceneOf(m, boxes[2]!.box)!.figures.filter((f) => f.kind === "waiting").map((f) => f.id)).toEqual(expect.arrayContaining(waves.map((w) => w.id)));
        return;
      }
      const r = engine.step(s, KEY.work);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
    }
    throw new Error("no wave was told");
  });
});

describe("a waiting figure's words", () => {
  const wolf: Waiting = { id: "told0", enemy: "delve_wolf", name: "Starving Wolf", hp: 20, rise: 0, turns: 1, from: "noise", waited: null };
  // T7 r3 fixer, 2026-12-09 (looker-rules 2): on a row that wins the fight, a told arrival's chip still said it comes in
  // next turn or the turn after; a won fight cancels it (2.10).
  // 2026-12-22 (noise/waits.ts): what waits still goes on to the act's boss.
  it("says who a row that ends the fight sends on to the boss, and what waited steps in front of him", () => {
    expect(waitingWords(wolf, true, false, null, false, "the Great Tor")).toBe("The course as laid ends the fight first, so it goes on ahead and waits with the Great Tor, with 20 health.");
    expect(waitingWords({ ...wolf, from: "cleared" }, true, false, null, false, "the Great Tor")).toBe("The course as laid ends the fight, so it never comes in.");
    // One waits with the boss already: what goes on makes him heavier, and no second one waits (a fresh player, 2026-12-23).
    const eel = (hp: number, rise: number) => ({ kind: "delve_eel", name: "Lake Eel", level: 1, hp, rise, hit: 14 + rise });
    const joins = { was: eel(196, 4), who: eel(213, 6) };
    const heavier = "The Lake Eel waiting with the Mason comes with 213 health, not 196, and each hit 6 harder, not 4.";
    expect(waitingWords(wolf, true, false, null, false, "the Mason", joins)).toBe(`The course as laid ends the fight first, so it goes on ahead. ${heavier}`);
    const woke = { kind: "delve_crawler", name: "Crawler", level: 1, hp: 84, rise: 0 };
    const after = (j: typeof joins | null) => wakesOf({ won: true, noise: { woke, ahead: "the Mason", owed: woke, joins: [j] } as unknown as NoiseView });
    expect(wakeWords(after(joins)!).line).toBe(`A Crawler (84 health) is awake as the fight is won, so it goes on ahead. ${heavier}`);
    expect(wakeWords(after(null)!).line).toBe("A Crawler (84 health) is awake as the fight is won, so it goes on ahead and waits with the Mason.");
    expect(waitingWords({ ...wolf, waited: "boss", rise: 2 }, false)).toBe("It has waited here for you, and it steps in front of him next turn, with 20 health, each hit 2 harder.");
    // 2026-12-23: or as soon as the boss is down to his notch, which the row as laid may bring him to.
    const low = { ...wolf, waited: "boss" as const, low: { foe: 1, hp: 61 } };
    expect(waitingWords(low, false)).toBe("It has waited here for you, and it steps in front of him next turn, or as soon as he is down to 61 health, with 20 health.");
    const came = { uid: 2, enemy: "delve_wolf", hp: 8, block: 0, down: false, struck: 12 };
    expect(waitingWords(low, false, false, came)).toBe("This Work takes the boss down to 61 health or less, so it steps in front of him then, with 20 health, and the rest of the Work hits it for 12: 8 health left.");
    expect(waitingWords(low, false, false, { ...came, hp: 0, struck: 36, down: true })).toBe("This Work takes the boss down to 61 health or less, so it steps in front of him then, with 20 health, and the rest of the Work fells it too.");
    expect(waitingWords(low, false, false, { ...came, hp: 20, struck: 0 })).toBe("This Work takes the boss down to 61 health or less, so it steps in front of him then, with 20 health. It does not act this turn.");
    expect(waitingWords(low, true, false, came, false, null)).toBe("This Work takes the boss down to 61 health or less, so it steps in front of him then, and the fight ends as he falls.");
    expect(waitingWords({ ...wolf, waited: "next" }, false)).toBe("It has waited here for you, and it comes in next turn, with 20 health.");
    expect(waitingWords({ ...wolf, waited: "boss", turns: 2 }, false, false, null, true)).toBe("Held back a turn, it steps in front of him in 2 turns, with 20 health.");
  });
  it("the row as laid shows him where he steps in: what the rest of the Work leaves of him, on his figure past the light", () => {
    const o = { run: { difficulty: "regular", tuning: null } } as unknown as Observation;
    const enc = { mech: { noise: { told: [{ kind: "delve_wolf", waited: "boss" }] } }, scene: {}, enemies: [], case: { id: "" }, ifCleared: null } as unknown as EncounterView;
    const wolfIn = { uid: 2, enemy: "delve_wolf", hp: 8, block: 0, down: false, struck: 12 };
    expect([...wavesCameIn(o, enc, { came: [wolfIn], noise: { forward: 2 } as unknown as NoiseView })]).toEqual([["told0", wolfIn]]);
    // One another foe calls in is none of his.
    expect([...wavesCameIn(o, enc, { came: [wolfIn], noise: { forward: null } as unknown as NoiseView })]).toEqual([]);
  });
  it("says a row that ends the fight keeps out what waits", () => {
    for (const w of [wolf, { ...wolf, id: "wave0", from: "wave" as const }, { ...wolf, id: "wave0", from: "cleared" as const }]) {
      expect(waitingWords(w, true)).toBe("The course as laid ends the fight, so it never comes in.");
      expect(waitingWords(w, false)).toMatch(/comes in/);
    }
  });
});

describe("Names on a foe's plate", () => {
  // T7 r3 fixer, 2026-12-09 (looker-screen 2, looker-first-timer F4): with Names on, "Snaps back" and "Night thing" fell
  // under the plate at every size, in the plate's ink on the dark ground (1.08:1), and on the Salt at 1024 they ran into
  // the seam's chip: the line's scale counted each glyph and number, not the name printed under it.
  for (const { name, box } of boxes)
    it(`keeps every mark, status, name and after tag inside the plate at ${name}`, () => {
      for (const id of ["fight", "fell-woken", "fell-broken", "tor-stood", "salt-row", "hall-row"]) {
        const st = frameState(id);
        const o = engine.observe(st);
        const m = { ...modelOfObs(o, st), shell: { settings: { labels: true } } } as unknown as Model;
        const l = layoutOfModel(m, box);
        const course = o.turn?.course ?? null;
        const place = course?.place ?? "fell";
        for (const e of standing(m)) {
          const f = l.figures.find((x) => x.id === foeFigure(e.uid as unknown as number))!;
          const plate = f.plate;
          const line = statusLine(plate);
          const next = o.turn?.after.foes.find((x) => x.uid === (e.uid as unknown as number)) ?? null;
          const after = next === null ? null : { hp: next.hp, block: next.block, down: next.down, lost: next.lost, hit: next.hit, back: next.back };
          const marks = marksOf(course?.foes.find((x) => x.uid === (e.uid as unknown as number)), place, null, false, { moves: reachingMoves(o.inner, e.enemy), held: false });
          const held = foeLineHeld([...statusChips(e.statuses).map((chip) => ({ chip })), ...marks.map((mark) => ({ mark }))], after, line, true);
          const items = foeLineItems(held, true);
          const { u } = held;
          // Laid left to right in rows, each row a chip and a name under it: the rows stand inside the line.
          const widths = items.map((f) => f(u));
          let rows = 1;
          let used = 0;
          for (const w of widths) {
            if (used > 0 && used + LINE_GAP + w > line.w) {
              rows++;
              used = w;
            } else used += (used > 0 ? LINE_GAP : 0) + w;
          }
          const row = chipHeight(u) + chipNamePx(u);
          expect(Math.max(...widths), `${id} ${e.name} at ${u}`).toBeLessThanOrEqual(line.w);
          expect(rows * row + (rows - 1) * LINE_GAP, `${id} ${e.name} at ${u}: ${rows} rows`).toBeLessThanOrEqual(line.h);
          expect(line.y + line.h, `${id} ${e.name}`).toBeLessThanOrEqual(plate.y + plate.h);
        }
      }
      // The taller plates still stand under the stage and over the course, and an intent under the run bar.
      const l = fightLayout(box, [1, 2, 3], 2, 8, 8, {}, 3, 3, true);
      for (const f of l.figures) {
        expect(f.plate.y >= l.ground && f.plate.y + f.plate.h <= l.course.y, f.id).toBe(true);
        expect(f.intent.y - 40, f.id).toBeGreaterThanOrEqual(l.bar.y + l.bar.h);
      }
    });
});

const modelOfObs = (o: DelveObs, st: DelveState): Model => ({ obs: o, shown: null, view: engine.present(st), legal: o.legal, aim: null, dug: [], raised: null, shell: { settings: { labels: false } } }) as unknown as Model;

// Script every encounter once per suite. Give each layout test its own
// isolated save, including tests that exercise several widths of the same fight.
let frames: ReturnType<typeof script>["frames"] | undefined;

/** A scripted frame's saved state. */
function frameState(id: string): DelveState {
  const f = (frames ??= script(null).frames).find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return structuredClone(f.save) as DelveState;
}

// ---- T7 r1 fixer, 2026-12-09 ------------------------------------------------------------------------------------------
// The verifier's finding 1: each of these breaks of the fight passed every test, loop and check. Each test below fails
// with its break (M-numbers are the verifier's).

describe("an arrival told, past the light", () => {
  // The verifier's finding 3: sized to twice the rim and centred on it, a told wolf stood half off the window and over
  // the last foe, at every size.
  const wolf = figureAspect(look.figureArt("delve_wolf"));
  for (const { name, box } of boxes)
    it(`stands inside the rim and the window at ${name}, one, two or three of them`, () => {
      for (const told of [1, 2, 3]) {
        const l = fightLayout(box, [1, 2, 3], told, 4, 8, { foes: [wolf, wolf, wolf], told: Array(told).fill(wolf) });
        expect(l.told).toHaveLength(told);
        for (const f of l.told) {
          const half = (f.height * wolf) / 2;
          expect(f.feet.x - half, `${told} told`).toBeGreaterThanOrEqual(l.rim.x - 0.5);
          expect(f.feet.x + half, `${told} told`).toBeLessThanOrEqual(l.rim.x + l.rim.w + 0.5);
          expect(f.intent.x).toBeLessThanOrEqual(box.size.w - 16);
          expect(f.height).toBeGreaterThan(0);
        }
      }
    });
});

describe("a foe's marks, intent and statuses", () => {
  it("marks the front foe first (M20)", () => {
    const front = marksOf({ uid: 1, name: "Starving Wolf", front: true, lit: true, night: true, snaps: 0 }, "fell");
    expect(front.map((k) => k.glyph)).toEqual(["front", "lit", "night"]);
    expect(front[0]!.tip.title).toBe("The front foe");
  });

  // 2026-12-23, as asked: "Above a head only what the foe is about to do (its blow and number, or its one sign)".
  it("wears its blow over its head, or its one sign, and leaves the rest of its move for its feet", () => {
    const chip = (glyph: string, n: number | null = null) => ({ glyph, n, times: 1, tip: `${glyph}.` });
    const at = (...chips: ReturnType<typeof chip>[]) => {
      const { over, rest } = headOf({ chips, unread: false });
      return [over!.chips.map((c) => c.glyph), rest.map((k) => k.glyph), rest.filter((k) => k.now === true).map((k) => k.glyph)];
    };
    expect(at(chip("hit", 14), chip("batter"), chip("guard", 8), chip("rise", 2))).toEqual([["hit"], ["batter", "guard", "rise"], ["batter"]]);
    // One that passes walls says so there, with its number (2026-12-23), and beside one that does not as a second.
    expect(at(chip("reach", 26), chip("rise", 2))).toEqual([["reach"], ["rise"], []]);
    expect(at(chip("hit", 9), chip("reach", 5))).toEqual([["hit", "reach"], [], []]);
    // From the front and from behind her: two numbers of one blow. Told by the order alone: that it hits, and how hard cannot be seen.
    expect(at(chip("hit", 9), chip("behind", 5))).toEqual([["hit", "behind"], [], []]);
    expect(at(chip("hit"), chip("unread"))).toEqual([["hit", "unread"], [], []]);
    expect(at(chip("guard", 8), chip("rise", 2))).toEqual([["guard"], ["rise"], []]);
    // One just in waits, and what it does after that changes nothing yet.
    expect(at(chip("waits"), chip("reach", 14))).toEqual([["waits"], ["reach"], []]);
    expect(headOf({ chips: [], unread: true })).toEqual({ over: { chips: [], unread: true }, rest: [] });
    expect(headOf(null)).toEqual({ over: null, rest: [] });
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-rules 2, looker-first-timer F4): a wolf that shied from a light read "Turned to
  // stone. Hesitate: it loses this move." The chip names no cause the screen cannot know, and no move's name.
  it("shows a foe that loses its move as the lost-move chip, never its move or a cause (M46)", () => {
    const shy: IntentView = { action: "a" as never, name: "Hesitate", text: "Hesitate", hesitate: true, nothing: null, parts: [{ part: "hit", how: null, hits: 1, perHit: 8, byThen: [], flags: [] }] };
    const chips = intentOf(shy, false)!.chips;
    expect(chips.map((c) => [c.glyph, c.n])).toEqual([["lost", null]]);
    expect(chips[0]!.tip).not.toMatch(/Hesitate|stone/i);
    expect(glyphTable.lost.title).not.toMatch(/stone/i);
  });

  // T7 r3 fixer, 2026-12-09 (looker-rules 3, looker-first-timer F1): a wolf that what stands would fell before it acts
  // read "Hit 0", and its hover "Bite: hits you for 0.": the pack zeroes such a move's numbers and says why in
  // `nothing`, which the client never read.
  // T7 r7 fixer, 2026-12-10 (looker-rules 4): such a move wore the lost-move chip, titled "Loses its move", which a
  // player has learned means a light or a Pail took it; nothing took it, so it is a chip of its own.
  it("shows a move that will do nothing as its own chip with its reason, never a hit of 0 and never a lost move", () => {
    const bite = (nothing: IntentView["nothing"]): IntentView => ({ action: "a" as never, name: "Bite", text: "Bite 8", hesitate: false, nothing, parts: [{ part: "hit", how: "bite", hits: 1, perHit: nothing === null ? 8 : 0, byThen: [], flags: [] }] });
    for (const why of ["falls", "closes", "noEffect"] as const) {
      const chips = intentOf(bite(why), false)!.chips;
      expect(chips.map((c) => [c.glyph, c.n]), why).toEqual([["void", null]]);
      expect(glyphTable[chips[0]!.glyph as keyof typeof glyphTable].title).not.toMatch(/loses/i);
      expect(chips[0]!.tip, why).toBe(NOTHING_LINE[why]);
      const line = foeWords("Starving Wolf", 5, 20, bite(why), false).line;
      expect(line, why).not.toMatch(/for 0|\b0\b/);
      expect(line, why).toContain(NOTHING_LINE[why]);
    }
    expect(NOTHING_LINE.falls).toMatch(/falls/);
    // A move that does something keeps its glyphs and numbers.
    expect(intentOf(bite(null), false)!.chips.map((c) => [c.glyph, c.n])).toEqual([["hit", 8]]);
  });

  it("words a status's chip by the game's note on it, never its id (M26)", () => {
    const chips = statusChips({ rise: 2 } as unknown as Statuses);
    // The note under the title that names it: its own words as a sentence, not "Rise: ..." again (T7 r2 fixer,
    // 2026-12-09, looker-rules 7).
    // The words are the game's own note (content/statuses.ts), read here and never pinned: the pool rewords a note and
    // the chip follows (A3 r3, 2026-12-18; LN426).
    const note = game.statuses!.find((d) => d.id === "rise")!.note!;
    const own = note.slice("Rise: ".length);
    expect(note.startsWith("Rise: ")).toBe(true);
    expect(chips).toEqual([{ glyph: "rise", n: 2, tip: `${own[0]!.toUpperCase()}${own.slice(1)}.` }]);
    expect(chips[0]!.tip).not.toMatch(/^rise\b/i);
  });

  // T7 r2 fixer, 2026-12-09 (looker-first-timer F7): the run's first intent, "Howl: 2 Rise on itself", left Rise
  // unexplained until the chip came under the wolf's plate.
  it("says what a status does on the intent that brings it", () => {
    const i = { name: "Howl", text: "", hesitate: false, parts: [{ part: "status", status: "rise", stacks: 2, on: "self" }] } as unknown as IntentView;
    // In whole sentences with a verb (T7 r7 fixer, 2026-12-10, looker-rules 1: "Howl: 2 Rise on itself." had none).
    // What Rise does is the game's own note on it, said of the status by name (A3 r3, 2026-12-18; LN426).
    const does = game.statuses!.find((d) => d.id === "rise")!.note!.slice("Rise: each point ".length);
    expect(intentOf(i, false)!.chips[0]!.tip).toBe(`Howl: it gives itself 2 Rise. Each point of Rise ${does}.`);
  });

  it("puts Wren's statuses under her and a foe's under it, as the replay has folded them (M27, M28)", () => {
    const st = startFight(1, "regular");
    const o = engine.observe(st);
    const e = (o.inner.screen.view === "encounter" ? o.inner.screen.enemies : [])[0]!;
    expect(heroPlate(70, 70, { rise: 1 } as unknown as Statuses).statuses.map((c) => [c.glyph, c.n])).toEqual([["rise", 1]]);
    expect(foePlate(e, { hp: e.hp, statuses: { ravenous: 3 } as unknown as Statuses }, false).statuses.map((c) => [c.glyph, c.n])).toEqual([["ravenous", 3]]);
  });

  it("draws a foe that stands unlit on the Fell in the dark, and the front one lit (M30)", () => {
    const st = startFight(1, "regular");
    const o = engine.observe(st);
    const course = o.turn!.course;
    expect(course.place).toBe("fell");
    const m = { obs: o, shown: o, view: engine.present(st), legal: o.legal, aim: null, dug: [], shell: {} } as unknown as Model;
    const scene = sceneOf(m, boxes[2]!.box)!;
    const unlit = course.foes.filter((f) => !f.lit);
    expect(unlit.length).toBeGreaterThan(0);
    for (const f of course.foes) expect(scene.figures.find((x) => x.id === foeFigure(f.uid))!.dark, f.name).toBe(!f.lit);
  });
});

describe("a light laid in the Work being replayed", () => {
  // T7 r6 fixer, 2026-12-09 (looker-first-timer F8): on the Bread Store the Lampstone fired on block 2, and Noonman 2
  // stayed a dark silhouette with "?" for the rest of the Work as it walked in and struck, lit only when the next turn
  // began; its mark said nothing of the light reaching it.
  it("lights the dark foes from its fire on, shows the move it brings to view, and says so before Work", () => {
    // The opening, its first hand holding the starter's Lampstone, a wolf in the dark behind the front one (the frame
    // "fell-told", now "fell-woken", of round 7 had it; round 9's lays it on the first Work).
    const told = frameState("fight");
    const o0 = engine.observe(told);
    const lamp = (o0.inner.screen as { readonly hand: readonly { readonly uid: unknown; readonly name: string }[] }).hand.find((h) => h.name === "Lampstone")!;
    const r = engine.step(told, KEY.lay(lamp.uid as unknown as number, 2));
    if (!r.ok) throw new Error(r.reason);
    const st = r.state;
    const o = engine.observe(st);
    const dark = o.turn!.course.foes.filter((f) => !f.lit);
    expect(dark.length, "a foe stands dark before the Work").toBeGreaterThan(0);
    // The move the light brings to view, for a foe hidden now.
    let checked = 0;
    for (const f of dark) {
      const e = (o.inner.screen as { readonly enemies: readonly { readonly uid: unknown; readonly intentHidden?: true }[] }).enemies.find((x) => (x.uid as unknown as number) === f.uid)!;
      const after = o.turn!.after.foes.find((x) => x.uid === f.uid)!;
      if (e.intentHidden !== true || after.down) continue;
      expect(after.seen, f.name).not.toBeNull();
      checked++;
    }
    expect(checked, "a hidden foe the light brings to view").toBeGreaterThan(0);
    const k = o.turn!.fires.findIndex((f) => f.uid === (lamp.uid as unknown as number));
    expect(k).toBeGreaterThanOrEqual(0);
    const at = (fired: number) => ({ obs: o, shown: o, view: { ...engine.present(st), fired }, legal: o.legal, aim: null, dug: [], shell: {} }) as unknown as Model;
    const darkIn = (m: Model) => sceneOf(m, boxes[2]!.box)!.figures.filter((x) => x.kind === "fighter" && x.dark).map((x) => x.id);
    expect(lightFired(at(k))).toBe(false);
    expect(darkIn(at(k)).length, "dark before the lamp fires").toBeGreaterThan(0);
    expect(lightFired(at(k + 1))).toBe(true);
    expect(darkIn(at(k + 1)), "lit once it has fired").toEqual([]);
    // Before Work, a dark foe's mark says the light laid lights it.
    expect(marksOf(dark[0], "fell", { laid: true, lost: false }).find((x) => x.glyph === "dark")!.tip.line).toContain("The light on your course lights it when it fires.");
    expect(marksOf(dark[0], "fell", null).find((x) => x.glyph === "dark")!.tip.line).not.toContain("The light on your course");
  });
});

describe("the hand's fan", () => {
  // T7 r1 p1 fixer, 2026-12-09 (looker-screen 13): ten cards at 1024 by 768 overlap, and a card under the pointer stayed
  // under its right neighbour, its name and numbers hidden.
  it("brings the card under the pointer over every other card of the fan", () => {
    const l = fightLayout(boxes[0]!.box, [1, 2], 0, 4);
    const slots = handSlots(l, Array<number>(10).fill(1));
    expect(slots[1]!.x + slots[1]!.w).toBeLessThanOrEqual(slots[2]!.x);
    const z = (i: number, over: boolean) => Number(handCardBox(slots[i]!, i + 1, false, over).zIndex);
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if (i !== j) expect(z(i, true)).toBeGreaterThan(z(j, false));
    expect(handCardBox(slots[3]!, 4, false, true).top).toBe(slots[3]!.y);
  });
});

describe("a full hand", () => {
  // T7 r2 fixer, 2026-12-09 (looker-screen 2): ten cards at 1024 by 768 stood 78 px apart, so each card's right 18 px,
  // where its numbers end, lay under the next card at rest. T7 r4 fixer, 2026-12-09 (looker-rules 2, LN37 (5)): laid
  // over its neighbour's frame by 5 px, each card of the ten still lay partly under the next.
  for (const { name, box } of boxes)
    it(`lays no card over its neighbour at ${name}`, () => {
      const l = fightLayout(box, [1, 2], 0, 8);
      // A3 r1 caps 1 and 2 (bold B8): the hand has no top. Up to the hand a turn draws at the eight blocks the page is
      // drawn for (COURSE_SPAN, 10 cards) no card lies over another; past it the cards keep their least width and
      // overlap, each still showing a strip, all inside the hand's band.
      const drawn = COURSE_SPAN + courseTuning(game).drawOver;
      for (let n = 1; n <= drawn + 14; n++) {
        const slots = handSlots(l, Array<number>(n).fill(1));
        if (n <= drawn) for (let i = 1; i < n; i++) expect(slots[i - 1]!.x + slots[i - 1]!.w - slots[i]!.x, `${n} cards, card ${i + 1}`).toBeLessThanOrEqual(0);
        else for (let i = 1; i < n; i++) expect(slots[i]!.x - slots[i - 1]!.x, `${n} cards, card ${i + 1}'s strip`).toBeGreaterThanOrEqual(HAND_STRIP);
        for (const r of slots) {
          expect(r.x >= 0 && r.x + r.w <= l.hand.w && r.y >= 0 && r.y + r.h <= l.hand.h, `${n} cards: ${JSON.stringify(r)}`).toBe(true);
          expect(r.w, `${n} cards`).toBeGreaterThanOrEqual(HAND_LEAST);
        }
      }
    });
});

describe("a foe's size", () => {
  // T7 r2 fixer, 2026-12-09 (looker-first-timer F3, looker-rules 9): the wolf the noise called into the Ice Cave stood
  // 415 px long beside the Thaw, 112 health to its 20, and grew to 465 px once the Thaw fell; in a pack of three it stood
  // 276 px.
  for (const { name, box } of boxes)
    it(`keeps a common foe's size whatever stands beside it, and lets an elite fill its place, at ${name}`, () => {
      const wolf = 2;
      const alone = fightLayout(box, [1], 0, 4, 8, { foes: [wolf], heavy: [false] }, 1).figures[1]!.height;
      const beside = fightLayout(box, [1, 2], 0, 4, 8, { foes: [0.6, wolf], heavy: [true, false] }, 1).figures[2]!.height;
      const pack = fightLayout(box, [1, 2, 3], 0, 4, 8, { foes: [wolf, wolf, wolf], heavy: [false, false, false] }, 3).figures[1]!.height;
      expect(alone).toBe(pack);
      expect(beside).toBe(pack);
      const elite = fightLayout(box, [1], 0, 4, 8, { foes: [wolf], heavy: [true] }, 1).figures[1]!.height;
      expect(elite).toBeGreaterThan(alone);
    });
});

describe("a foe's plate", () => {
  // T7 r2 fixer, 2026-12-09 (looker-screen 4): at 1024 by 768, three foes and a wave stood in places 122 px wide, and a
  // plate's "250/250" and its bar ran 16 px past the plate's right edge.
  for (const { name, box } of boxes)
    for (const pack of [3, 4])
      it(`holds a health of 999 of 999 and its bar inside, ${pack} foes at ${name}`, () => {
        const l = fightLayout(box, Array.from({ length: pack }, (_, i) => i + 1), 0, 8, 8, {}, pack);
        for (const f of l.figures.slice(1)) {
          const w = f.plate.w;
          const u = plateScale(w, 999, 999);
          expect(hpRowWidth(u, 999, 999, true), `${f.id}: ${w} px at ${u}`).toBeLessThanOrEqual(w);
          expect(u, f.id).toBeGreaterThanOrEqual(0.7);
        }
        // The foes' plates stand clear of Wren's.
        const hero = l.figures[0]!.plate;
        for (const f of l.figures.slice(1)) expect(f.plate.x, f.id).toBeGreaterThanOrEqual(hero.x + hero.w);
      });

});

describe("a fight's opening", () => {
  // T7 r4 fixer, 2026-12-09 (looker-screen 1, looker-rules 6, looker-first-timer F6): "ACT TWO / THE SALT" stood over
  // the front eel's intent at every size, and "THE GREAT TOR" over the Tor's "26", for the 3.2 s of the turn the player
  // plans against it.
  const openings = [
    { over: "Act two", title: "The Salt" },
    { over: "Act three", title: "The Noon Hall" },
    { over: null, title: "The Great Tor" },
    { over: null, title: "Aldous Stowe" },
  ];
  for (const { name, box } of boxes)
    it(`stands under every foe's intent and over every plate, clear of the rim, at ${name}`, () => {
      for (const names of [false, true])
        for (const k of [1, 2, 3, 4])
          for (const told of [0, 1, 3])
            for (const heavy of [false, true]) {
              const l = fightLayout(box, Array.from({ length: k }, (_, i) => i + 1), told, 6, 8, { heavy: Array.from({ length: k }, () => heavy) }, k, k, names);
              for (const o of openings) {
                const b = openingBox(l, o);
                const at = `${o.title}, ${k} foes, ${told} told, names ${names}`;
                for (const f of l.figures.slice(1)) expect(b.y, `${at}: ${f.id}'s intent`).toBeGreaterThanOrEqual(f.intent.y);
                for (const f of l.figures) expect(b.y + b.h, `${at}: ${f.id}'s plate`).toBeLessThanOrEqual(f.plate.y);
                expect(b.x, at).toBeGreaterThanOrEqual(0);
                expect(b.x + b.w, at).toBeLessThanOrEqual(l.rim.x);
                expect(b.px, at).toBeGreaterThanOrEqual(18);
                // In the sky it is over every foe's marks, a row of them 40 px tall with their names on.
                const bodies = l.figures.map((f) => figureBox(f, 1)), sky = openingSky(l, o, bodies);
                if (sky !== null) {
                  expect(sky.y, at).toBeGreaterThanOrEqual(l.stage.y);
                  // Over his marks, or beside him and them.
                  for (const [i, f] of l.figures.entries()) if (i > 0) expect(sky.y + sky.h <= f.intent.y - 40 || sky.x + sky.w <= Math.min(bodies[i]!.x, f.intent.x - 60) || sky.x >= Math.max(bodies[i]!.x + bodies[i]!.w, f.intent.x + 60), `${at}: ${f.id} and his marks`).toBe(true);
                }
                // With a line at the room's foot it stands at the top, clear of it, or the line waits for it to go
                // (2026-12-22, 1728 by 934: the first fight's line lay over "Wolves at the Door").
                if (openingShares(l, o)) {
                  const over = openingBox(l, o, true);
                  expect(over.y, at).toBe(openingRoom(l).y);
                  expect(over.y + over.h + 120, `${at}: the line's room`).toBeLessThanOrEqual(openingRoom(l).y + openingRoom(l).h);
                }
              }
            }
      // Where it stood: centred near the stage's top, it met the front foe's intent.
      // Reproduce the old collision with tall actors. A square placeholder
      // now shrinks to clear the next figure and misses the old opening.
      const tall = figureAspect(look.figureArt("delve_tender"));
      const l = fightLayout(box, [1, 2], 0, 5, 8, { foes: [tall, tall] }, 2);
      expect(l.stage.y + l.stage.h * 0.16 + 60).toBeGreaterThan(Math.min(...l.figures.slice(1).map((f) => f.intent.y - 30)));
      expect(openingRoom(l).y).toBeGreaterThan(Math.max(...l.figures.slice(1).map((f) => f.intent.y)));
    });
});

describe("an after tag's words", () => {
  // T7 r4 fixer, 2026-12-09 (looker-rules 1): a light changed each of an eel's two bites from 9 to 6, and the tag said
  // "Its move then hits you for 12"; (looker-rules 5) a row that ends the fight said "The foes act after that."
  it("says a move of several hits as its hits, and a winning row as the fight's end", () => {
    const a = { hp: 50, block: 0, down: false, lost: false, hit: [{ n: 6, times: 2 }], back: [] };
    expect(afterLine(a)).toBe("50 health left. Its move then hits you 2 times for 6.");
    const foe = { hp: 47, block: 0, down: false, lost: false, hit: null, back: [] };
    expect(afterLine(foe, true)).not.toContain("foes act");
    expect(afterLine(foe, true)).toContain("This Work ends the fight.");
    expect(afterLine({ ...foe, hp: 0, down: true }, true)).not.toContain("foes act");
    expect(afterLine(foe, false)).toContain("The foes act after that.");
    // Wren's tag (ADDENDUM-13 item 1): a winning row says the fight ends, and never that the foes act.
    const hero = { hp: 47, block: 0, snapped: 1, struck: 0, hits: 0, next: 47, kept: 0 };
    expect(nextLine(hero, 0, true)).not.toContain("foes");
    expect(nextLine(hero, 0, true)).toContain("This Work ends the fight.");
  });
});

describe("a night thing's words on the Fell, with a light in the row", () => {
  // T7 r4 fixer, 2026-12-09 (looker-first-timer F1): with Wall, Cairn, Drive Home, Lampstone, the mark promised the
  // wolf behind the front a lost move, and it bit the wall: Drive Home felled the front wolf first.
  it("says whether the light laid takes its move", () => {
    const dark = { uid: 2, name: "Starving Wolf", front: false, lit: false, night: true, snaps: 0 };
    const line = (light: { readonly laid: boolean; readonly lost: boolean } | null) => marksOf(dark, "fell", light).find((k) => k.glyph === "night")!.tip.line;
    expect(line(null)).toContain("while it is still in the dark");
    expect(line({ laid: true, lost: true })).toContain(NIGHT_ROW.lost);
    expect(line({ laid: true, lost: false })).toContain(NIGHT_ROW.kept);
    expect(line({ laid: false, lost: false })).not.toContain("your row");
  });
});

describe("a drop and a key", () => {
  it("lays a card dropped on a block that takes it, says the course's words where it refuses, and does nothing off the course (M31, M50)", () => {
    const acted: string[] = [];
    const said: [string, number][] = [];
    const drop = dropper(() => turnOf() as CourseTurn, (k) => acted.push(k), (why, at) => said.push([why, at]));
    const held = (over: string | null) => ({ uid: 1, over, x: 10, grab: { x: 10 }, w: 100 });
    expect(drop(held("block:1"))).toBe("taken");
    expect(acted).toEqual([KEY.lay(1, 1)]);
    expect(drop(held("block:2"))).toBe("none");
    expect(said).toEqual([["block 3 is frozen", 2]]);
    expect(drop(held("hand"))).toBe("none");
    expect(drop(held(null))).toBe("none");
    expect(acted).toHaveLength(1);
    expect(said).toHaveLength(1);
  });

  // T7 r11 fixer, 2026-12-11 (looker-first-timer F6): at 1024 by 768 the block's tooltip, opened as the card was dragged
  // over it and saying the same, stood over the refusal's line and left "...ock 1" of it. The refusal shuts it.
  it("shuts the tooltip open over the block as it says why the block refuses a card", () => {
    tips.show(tips.id(), { title: "Block 1", line: "Drystone Wall is already on block 1" }, {} as HTMLElement, false);
    expect(tips.get()).not.toBeNull();
    let shown: Refusal | null = null;
    refuser((f) => (shown = f(shown)))("Drystone Wall is already on block 1", 0);
    expect(tips.get()).toBeNull();
    // Each said as a whole sentence (ask A1-refusal-stop).
    expect(shown).toEqual({ why: "Drystone Wall is already on block 1.", at: 0, n: 1 });
    refuser((f) => (shown = f(shown)))("block 3 is frozen", 2);
    expect(shown).toEqual({ why: "Block 3 is frozen.", at: 2, n: 2 });
  });

  // ADDENDUM-12 part 4 (2026-12-19; ADDENDUM-11's gap): a card dragged off the hand and let go away from every block flew
  // back with no word (the shell never asks the page about a drop on no target, drag.ts `startDrag`). It says why where
  // it was let go; a drop a block refused says the block's words alone, and a card put back on the hand says nothing.
  it("says why a card let go away from every block flies back, where it was let go", () => {
    const store = new DragStore();
    const said: [number, { readonly x: number; readonly y: number }][] = [];
    const hand: Rect = { x: 200, y: 600, w: 800, h: 160 };
    const stop = watchAway(store, () => hand, (uid, point) => said.push([uid, point]));
    const card = (over: string | null, x: number, y: number): DragState => ({ uid: 7, from: "hand", x, y, grab: { x: 10, y: 10 }, w: 96, h: 134, over });
    const letGo = (s: DragState, back: boolean) => {
      store.set(s);
      store.set(null);
      if (back) store.springBack(s);
    };
    letGo(card(null, 640, 240), true);
    expect(said).toEqual([[7, { x: 640, y: 240 }]]);
    // Put back on the hand, refused by a block, laid on one: no word here.
    letGo(card(null, 400, 680), true);
    letGo(card("block:2", 520, 420), true);
    letGo(card("block:1", 480, 420), false);
    expect(said).toHaveLength(1);
    // Another card from the course, not the hand: not this page's hand card.
    letGo({ ...card(null, 640, 240), from: "block:0" }, true);
    expect(said).toHaveLength(1);
    stop();
    letGo(card(null, 640, 240), true);
    expect(said).toHaveLength(1);
    // Its words: where it goes, or the course's own where it can be laid on no block this turn.
    expect(awayWords(turnOf() as CourseTurn, 1)).toBe(AWAY_LINE);
    expect(awayWords({ ...turnOf(), spots: { 1: [{ why: "It can't be laid this turn" }] } } as unknown as CourseTurn, 1)).toBe("It can't be laid this turn");
    // Said as a refusal is, a whole sentence, its line over the point it was let go at.
    let shown: Refusal | null = null;
    refuser((f) => (shown = f(shown)))(AWAY_LINE, 0, { x: 640, y: 240 });
    expect(shown).toEqual({ why: AWAY_LINE, at: 0, n: 1, point: { x: 640, y: 240 } });
  });

  it("works the row on W while Work is legal, and only then (M32)", () => {
    const st = startFight(1, "regular");
    const o = engine.observe(st);
    const m = { obs: o, shown: o, view: engine.present(st), legal: o.legal, aim: null, dug: [], shell: {} } as unknown as Model;
    const sent: unknown[] = [];
    const key = (k: string, mods: Partial<KeyboardEvent> = {}) => ({ key: k, ctrlKey: false, metaKey: false, altKey: false, ...mods }) as KeyboardEvent;
    // T7 r11 fixer, 2026-12-11 (looker-screen 5): a Work pressed shuts the tooltip open over it, by W as by a press.
    tips.show(tips.id(), { title: "Work", line: "Everything on the course fires." }, {} as HTMLElement, false);
    expect(views.keys!(key("w"), m, (x) => sent.push(x))).toBe(true);
    expect(tips.get()).toBeNull();
    tips.show(tips.id(), { title: "Work", line: "Everything on the course fires." }, {} as HTMLElement, false);
    workPressed();
    expect(tips.get()).toBeNull();
    expect(sent).toEqual([{ kind: "act", key: KEY.work }]);
    expect(views.keys!(key("W"), m, (x) => sent.push(x))).toBe(true);
    expect(views.keys!(key("w", { metaKey: true }), m, (x) => sent.push(x))).toBe(false);
    expect(views.keys!(key("w"), { ...m, legal: m.legal.filter((l) => l.key !== KEY.work) }, (x) => sent.push(x))).toBe(false);
    expect(sent).toHaveLength(2);
  });
});

describe("Wren hit hard", () => {
  // T7 r5 fixer, 2026-12-09 (looker-screen 2): at 1024 by 768 a foe's two blows knocked Wren 43 px back, and her hit pose
  // carried her pick and hand past the window's left edge. Her hit pose reaches HIT_REACH of her height behind her feet
  // (art-runs/yard-delve/final/print/char.player.hit.png, leaning 12 degrees); the third of three blows in a row knocks a
  // medium figure twice its class's knock at Light (the shell's director, `react`).
  for (const { name, box } of boxes)
    it(`keeps her hit pose inside the window at ${name}, with Names off and on, beside one to four foes`, () => {
      const s = box.size.w / 1440;
      for (const names of [false, true])
        for (const n of [1, 2, 3, 4]) {
          const foes = Array.from({ length: n }, (_, i) => i + 1);
          const hero = fightLayout(box, foes, 0, 4, 8, {}, n, n, names).figures[0]!;
          const left = hero.feet.x - HIT_REACH * hero.height - 2 * CLASS.medium.knock * s - CLASS.medium.shake * s;
          expect(left, `${n} foes, Names ${names ? "on" : "off"}`).toBeGreaterThanOrEqual(0);
        }
    });
});

// ---- T7 r9 fight unit, 2026-12-11 ----------------------------------------------------------------------------------------

describe("the figures on the stage", () => {
  // L57-figure-size (screen.figure-size): the tallest figure the stage stands is at least half the figure band a
  // composed screen is read by, at every size of the grid.
  for (const { name, box } of boxes)
    it(`stand the tallest at least ${Math.round(FIGURE_LEAST * 1000) / 10}% of the screen's height at ${name}, Names off and on`, () => {
      for (const names of [false, true])
        for (const k of [1, 2, 3, 4]) {
          const foes = Array.from({ length: k }, (_, i) => i + 1);
          const l = fightLayout(box, foes, 0, 6, 8, { tall: foes.map(() => tallOf("delve_wolf")) }, k, k, names);
          const tallest = Math.max(...l.figures.map((f) => f.height));
          expect(tallest / box.size.h, `${k} foes, Names ${names}`).toBeGreaterThanOrEqual(FIGURE_LEAST);
        }
    });

  // The voxel finals' heights (final/voxel/manifest.json): the King stands over his folk, and a crawler at Wren's knee.
  for (const { name, box } of boxes)
    it(`stand each built figure at its height beside Wren's, and no taller than leaves its intent under the run bar, at ${name}`, () => {
      const folk = tallOf("delve_household")!;
      const king = tallOf("delve_stowe")!;
      const crawler = tallOf("delve_crawler")!;
      expect(king).toBeGreaterThan(folk);
      expect(crawler).toBeLessThan(1);
      const l = fightLayout(box, [1, 2], 0, 6, 8, { tall: [king, crawler], heavy: [true, false], foes: [0.5, 1.4] }, 2);
      const [hero, k, c] = l.figures;
      expect(k!.height).toBeGreaterThan(hero!.height);
      expect(c!.height).toBeLessThan(hero!.height);
      for (const f of l.figures) expect(f.intent.y - 40, f.id).toBeGreaterThanOrEqual(l.bar.y + l.bar.h);
      // A figure with no final stands at a foe's height, as before.
      expect(tallOf("delve_no_such_foe")).toBeUndefined();
    });
});

describe("things beside the course", () => {
  // Asks T4-beside, T5-beside-marks: three things there were drawn as one, left of the window's edge.
  for (const { name, box } of boxes)
    it(`stand one to three in slots of their own inside the window, clear of the course and Wren's plate, at ${name}`, () => {
      for (const names of [false, true]) {
        const l = fightLayout(box, [1, 2, 3], 0, 8, 8, {}, 3, 3, names);
        for (const n of [1, 2, 3]) {
          const slots = besideSlots(l, n);
          expect(slots).toHaveLength(n);
          for (const r of slots) {
            expect(inside(r, box.size.w, box.size.h), `${n}: ${JSON.stringify(r)}`).toBe(true);
            expect(r.x >= l.beside.x && r.x + r.w <= l.beside.x + l.beside.w && r.y >= l.beside.y && r.y + r.h <= l.beside.y + l.beside.h, `${n} in the column`).toBe(true);
            expect(meet(r, cellAt(l.course, 0)), `${n}: block 1`).toBe(false);
            expect(meet(r, l.figures[0]!.plate), `${n}: Wren's plate`).toBe(false);
            expect(r.w, `${n}: a thing a person can make out`).toBeGreaterThanOrEqual(30);
          }
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) expect(meet(slots[i]!, slots[j]!), `${n}: ${i} and ${j}`).toBe(false);
        }
      }
    });

  // LN108: the light that grows is never the Lampstone, nor the crystal of Temper or Struck Lode.
  it("draws each built thing as itself, and Light the Room never as the Lampstone", () => {
    const look = (name: string) => lookOfData(cardData(game, Object.values(game.content.cards).find((c) => c.name === name)!.id));
    expect(["Lampstone", "Light the Room", "Temper", "Struck Lode", "Raise the Fold", "Drystone Wall", "Turf Wall", "Gate Hurdle", "Cairn"].map(look)).toEqual(["lamp", "light-room", "temper", "lode", "wall", "wall", "turf", "hurdle", "stands"]);
    const glyph = (name: string) => windowGlyph(cardData(game, Object.values(game.content.cards).find((c) => c.name === name)!.id));
    expect(glyph("Light the Room")).toBe("light-room");
    expect(glyph("Lampstone")).toBe("lamp");
  });
});

describe("a card's line of glyphs, op by op", () => {
  // LN107: Drive Home's op had no line, and the page went blank whenever Drive Home was drawn. Every op has one, and tsc
  // holds the table below whole (a Record over every op the course fired before the pool; a pool op's line is its
  // family's, client/ops/index.tsx, whose type holds it whole, A3 r1).
  const one = { m: 1, plus: 0 };
  const sample: { readonly [K in TodayOp["op"]]: Extract<CourseOp, { readonly op: K }> } = {
    hit: { op: "hit", who: "front", size: one },
    hitStanding: { op: "hitStanding", who: "front", size: one, count: "cairn", base: 1 },
    hitPer: { op: "hitPer", who: "every", count: "own", per: 5 },
    guard: { op: "guard", size: one },
    tier: { op: "tier", at: "next", n: 1 },
    twice: { op: "twice", at: "next" },
    widen: { op: "widen", n: 1 },
    muffle: { op: "muffle", at: "right" },
    topple: { op: "topple", who: "front", again: 0 },
    stone: { op: "stone", who: "night", size: one },
    light: { op: "light" },
    edgeTier: { op: "edgeTier", count: "edges" },
    foldMend: { op: "foldMend", who: "front", count: "wall", from: 2 },
    loose: { op: "loose", n: 1 },
    oreHits: { op: "oreHits", who: "every", per: 3 },
  };
  const t = courseTuning(game);
  it("draws every op as glyphs, and the three roads as a size and their count", () => {
    for (const op of Object.values(sample) as CourseOp[]) {
      const line = opLine(op, 1, t);
      expect(line, op.op).toContain("{glyph:");
    }
    expect(opLine(sample.hitStanding, 1, t)).toContain("{glyph:cairn}");
    expect(opLine(sample.foldMend, 1, t)).toMatch(/\{glyph:card\}\+\d+\/\d+\/\d+\{glyph:wall\}/);
    expect(opLine(sample.edgeTier, 1, t)).toContain("{glyph:edge}");
    // Laid, Drive Home says its size and the hits it makes (A3 r1, bold B2: separate hits; faceOf passes the hits).
    expect(opLine(sample.hitStanding, 1, t, 4)).toBe("{glyph:hit}5×4");
  });
  // T7 r9 p1 fixer, 2026-12-11 (looker-first-timer F4): Drive Home's face read "5×" and a Cairn, as 5 for each Cairn (5,
  // 10, 15), where its words say 10 with one and 20 with two; Light the Room's face drew a straight 5, 10, 15 by the same
  // sign. The Fold's "+5×" and Temper's "+2×" read the same way wrong. Each road's face says its first steps as the
  // module counts them, and no "×".
  // A3 r1 (bold B2): Drive Home's hits are separate, so its face is one hit's size times the hits it makes with none,
  // one and two Cairns (1, 2, 4), as its words say them; the Fold and Temper still draw their steps with no "×".
  it("draws each road's count as the steps the module counts: Drive Home its size and its hits, the Fold and Temper their steps", () => {
    const drive = cardData(game, kindId("drive"))!;
    const fold = cardData(game, kindId("fold"))!;
    const temper = cardData(game, kindId("temper"))!;
    const op = <K extends CourseOp["op"]>(d: typeof drive, k: K) => d.ops.find((o): o is Extract<CourseOp, { readonly op: K }> => o.op === k)!;
    const stoneM = sizeAt(t, { m: 1, plus: 0 }, 1);
    for (const tier of [1, 2]) {
      const d = op(drive, "hitStanding");
      const hits = (k: number) => d.base + rise(k);
      expect(opLine(d, tier, t), `Drive Home at ${tier}`).toContain(`${sizeAt(t, d.size, tier)}×${hits(0)}/${hits(1)}/${hits(2)}`);
    }
    // Drive Home's words at stone: 5 a hit, once with none, twice with one, four times with two.
    expect(opLine(op(drive, "hitStanding"), 1, t)).toContain(`${stoneM}×1/2/4`);
    const f = op(fold, "foldMend");
    expect(opLine(f, 1, t)).toContain(`+${[1, 3, 6].map((k) => k * magnitudeAt(t, 1)).join("/")}`);
    // 2026-12-23: Temper's face says what its first Work gives and, by the sign of what grows, what each Work adds, both at its own metal;
    // laid, this Work's.
    for (const own of [1, 2, 3, 4]) for (const sign of ["tier", "spike"]) expect(faceLine(temper, own, 1, t), `Temper at ${own}`).toContain(`{glyph:${sign}}+${temperStep(t, 1, own)}`);
    expect(opLine(op(temper, "edgeTier"), 1, t, temperTiers(t, 2, false, 2, 1))).toContain("+3");
    for (const d of [fold, temper]) for (const o of d.ops) expect(opLine(o, 1, t), o.op).not.toContain("×");
  });

  it("draws every card of the pack, Drive Home among them", () => {
    for (const def of Object.values(game.content.cards)) {
      const d = cardData(game, def.id);
      if (d === null) continue;
      // At salt-iron, where no count of a card's own metal is still nothing or nothing any more (2026-12-22).
      for (const op of d.ops) expect(opLine(op, 3, t), `${def.name} ${op.op}`).toContain("{glyph:");
    }
  });
});

// ---- G2 (the fight unit, 2026-12-12) ---------------------------------------------------------------------------------

/** A store on a state, its page drawn by the shell. */
function storeOf(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  return store;
}
function pageOf(store: Store<Shape>): string {
  const b = boxes[2]!.box;
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b })));
}
const scripted = frameState;

// Regression (a fresh player, 2026-12-22): the Risen Stone's eight signs and numbers stood in one row at half their size, and
// could not be read at 1728 by 934.
describe("a foe's crowded line", () => {
  const STONE = foeFight([{ key: "stone" }], ["pick", null, null, null], { hard: true, lit: true, meadow: true, before: (es, c) => {
    const e = es.enc.enemies[0]!;
    e.statuses = { cracks: 2, rise: 4 } as never;
    c.foes = { [e.uid]: { ask: "stone", n: 1 } } as never;
  } });
  const page = (row: DelveState["row"], w = 1728, h = 934) => {
    const b = boxFor({ w, h });
    if (!b.ok) throw new Error("no box");
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf({ inner: STONE.s, row }) as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
    const at = html.indexOf(`data-marks-of="${foeFigure(STONE.foes[0]!)}"`);
    return { html, line: html.slice(at, html.indexOf("</div>", at)) };
  };
  const mark = (glyph: Mark["glyph"], n: number | null = null, now = true): LineSign => ({ mark: { glyph, n, now, tip: { title: glyph, line: "" } } });
  const status = (glyph: string, n: number): LineSign => ({ chip: { glyph, n, tip: "" } });
  const glyphOf = (x: LineSign): string => ("mark" in x ? x.mark.glyph : "chip" in x ? x.chip.glyph : "sign");
  const left = { hp: 36, block: 0, down: false, lost: false, hit: null, back: [] };

  // 2026-12-23, as asked: "under its feet health and at most the marks that change something this turn; everything else opens
  // with a press or the pointer on the foe".
  it("draws the signs that change something this turn and counts the rest, however much room there is", () => {
    const held = foeLineHeld([status("rise", 4), status("cracks", 2), mark("front", null, false), mark("lit", null, false), mark("stuck", 1)], null, { w: 900, h: 32 }, false);
    expect(held.shown.map(glyphOf)).toEqual(["cracks", "stuck"]);
    expect(held.folded.map(glyphOf)).toEqual(["rise", "front", "lit"]);
    expect(held.u).toBe(LINE_U);
  });

  it("leaves more of them to the count where they would not be read at their size, and never what the row leaves of it", () => {
    const signs = [status("cracks", 12), status("ravenous", 3), mark("snap", 6), mark("reach"), mark("closing", 3), mark("stuck", 2)];
    for (const [w, phone] of [[208, false], [150, false], [94, true], [74, true]] as const) {
      const held = foeLineHeld(signs, { ...left, bite: 12, hit: [{ n: 6, times: 2, glyph: "hit" } as never] }, { w, h: phone ? 22 : 32 }, false, () => true, phone);
      expect(held.u, `${w} wide`).toBeGreaterThanOrEqual(phone ? LINE_U : READ_SCALE);
      expect(held.after!.hp).toBe(36);
      expect(held.folded.length, `${w} wide`).toBeGreaterThan(0);
      // "6 more" in words, but on the narrowest plates of a small phone.
      expect(held.brief === true, `${w} wide`).toBe(w === 74);
      expect([...held.shown, ...held.folded].map(glyphOf).sort()).toEqual(signs.map(glyphOf).sort());
      const row = foeLineItems(held, false, () => true, phone).map((f) => f(held.u, phone ? 0 : READ));
      expect(row.reduce((a, x) => a + x + LINE_GAP, -LINE_GAP), `${w} wide`).toBeLessThanOrEqual(w);
    }
  });

  // Regression (a fresh player, 2026-12-22): the Mason's Rise, his Cracks and "→ 545, 16, −144" stood on his plate at half
  // the size of the others'.
  it("reads a boss's line at its size at 1728 by 934, his Cracks and what the row leaves of him", () => {
    const b = boxFor({ w: 1728, h: 934 });
    if (!b.ok) throw new Error("no box");
    const plate = fightLayout(b.box, [1, 2], 0, 5, 8, { heavy: [false, true] }, 2).figures[2]!.plate;
    const line = foeLineHeld([status("rise", 3), status("cracks", 144), mark("front", null, false), mark("stuck", 8), mark("reach")], { hp: 545, block: 16, down: false, lost: false, hit: null, back: [], bite: 144 }, statusLine(plate), false);
    expect(line.u).toBeGreaterThanOrEqual(READ_SCALE);
    expect(line.shown.map(glyphOf)).toContain("stuck");
  });

  it("keeps its numbers and what the row laid makes of it, says how many signs it leaves out, and lists them in its hover and in the figure's", () => {
    const laid = page([{ uid: STONE.uids[0]! as unknown as number, at: 0 }] as never);
    expect(laid.line).toContain('data-status="cracks"');
    // The Pick takes nothing off stone, and what its Cracks take is on their own sign: "→ 40" under a foe of 40 said nothing.
    expect(laid.line).not.toContain("→");
    const folded = /data-lists="([^"]*)"[^>]*data-folded/.exec(laid.line)?.[1]?.split(" | ") ?? [];
    for (const [glyph, mark] of [["front", "The front foe"], ["lit", "Lit"]] as const) expect(laid.line.includes(`data-mark="${glyph}"`) !== folded.includes(mark), mark).toBe(true);
    // 2026-12-23, as asked: "nothing hides behind dots: a small number says how many more there are".
    expect(laid.html).not.toContain("…");
    if (folded.length > 0) expect(laid.line).toMatch(new RegExp(`data-folded[^>]*>${folded.length}<span[^>]*>more</`));
    // Its cards are seen in it, and not counted under it (2026-12-23).
    expect([laid.line.includes('data-mark="stuck"'), folded]).toEqual([false, expect.arrayContaining(["1 of 3 cards stuck"])]);
    const size = /font-size:([\d.]+)px/.exec(laid.line.slice(laid.line.indexOf('data-status="cracks"')))![1];
    expect(Number(size)).toBeGreaterThanOrEqual(READ);
  });
});

describe("a refused lay (ask A1-refusal-stop)", () => {
  // The course words a refusal as a clause, as every refusal in the engine is, and the page drew it as it came: "Mattock
  // is 2 blocks wide, so from block 4 it runs past the course's 4 blocks" with no stop, on the block's tooltip and in the
  // refusal's line.
  it("is said as a whole sentence on every block that refuses a card", () => {
    let seen = 0;
    for (const seed of [1, 2, 3, 1000009]) {
      const o = engine.observe(startFight(seed, "regular"));
      for (const spots of Object.values(o.turn!.spots))
        for (const sp of spots)
          if ("why" in sp) {
            seen++;
            expect(sp.why).toMatch(/^[A-Z].*[.!?]$/);
          }
    }
    expect(seen, "the first fights hold a refusal").toBeGreaterThan(0);
  });

  it("makes a clause whole and leaves a sentence as it is", () => {
    expect(wholeSentence("block 3 is frozen")).toBe("Block 3 is frozen.");
    expect(wholeSentence("Cairn stands on block 2")).toBe("Cairn stands on block 2.");
    expect(wholeSentence("Rubble is never laid.")).toBe("Rubble is never laid.");
  });
});

describe("a plate's tooltip (LN158)", () => {
  it("says what its figure's hover says: Wren's health, a foe's health, move and moves in order", () => {
    const o = engine.observe(startFight(1, "regular"));
    const enc = o.inner.screen;
    if (enc.view !== "encounter") throw new Error("no fight");
    expect(heroPlate(41, 70, {} as Statuses).tip).toBe(heroSaid(41, 70).line);
    expect(heroSaid(41, 70).line).toBe("You have 41 of 70 health.");
    let lines = 0;
    for (const e of enc.enemies) {
      const tip = foePlate(e, null, false).tip!;
      expect(tip).toBe(foeWords(e.name, e.hp, e.maxHp, e.intent, e.intentHidden === true, e.justIn, e.moves, "", e.enemy).line);
      expect(tip).toBe(foeSaid(e.name, e.hp, e.maxHp, e.intent, e.intentHidden === true, e.justIn, e.moves, "", e.enemy).line);
      // Its moves in order, lit or in the dark (the first fight holds a foe in the dark).
      if (e.moves !== undefined) {
        lines++;
        expect(tip, e.name).toMatch(/opens with|go in order|every turn|at random/);
      }
    }
    expect(lines).toBeGreaterThan(0);
    expect(enc.enemies.some((e) => e.intentHidden === true)).toBe(true);
    // As the replay folds a foe's health, the plate's words say it.
    const e = enc.enemies[0]!;
    expect(foePlate(e, { hp: 3, statuses: e.statuses }, false).tip).toContain(`It has 3 of ${e.maxHp} health.`);
  });
});

describe("a card's peek on the fight's page (G2; L118, L143)", () => {
  // 2026-12-23, as asked: every card said it everywhere.
  it("says how to see a card raised once a run: on the first card of the first hand that has a raise", () => {
    const o = engine.observe(startFight(1, "regular"));
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const none = { ...hand[0]!, upgrade: null };
    expect(peekToldBy(hand, o.inner)).toBe(hand.find(raisesTo));
    expect(peekToldBy([none, ...hand], o.inner)).toBe(hand.find(raisesTo));
    expect(peekToldBy([none], o.inner)).toBeNull();
    const at = (turn: number, act: number) => ({ ...o.inner, run: { ...o.inner.run, act }, screen: { ...o.inner.screen, turn } }) as typeof o.inner;
    expect(peekToldBy(hand, at(2, 1))).toBeNull();
    expect(peekToldBy(hand, at(1, 2))).toBeNull();
    for (const c of o.inner.run.deck) {
      const { said } = faceOf(c, c.uid as unknown as number, o.inner);
      expect(said.line, c.name).not.toContain(PEEK_LINE);
      expect(laidWords(o, c.uid as unknown as number, said).line, c.name).not.toContain(PEEK_LINE);
    }
  });

  it("wraps every hand card and every laid card in its peek", () => {
    const s = startFight(1, "regular");
    const lay = engine.observe(s).legal.find((l) => l.action.t === "lay")!;
    const r = engine.step(s, lay.key);
    if (!r.ok) throw new Error(r.reason);
    const page = pageOf(storeOf(r.state));
    const o = engine.observe(r.state);
    const enc = o.inner.screen;
    if (enc.view !== "encounter") throw new Error("no fight");
    for (const h of enc.hand) expect(page, h.name).toContain(`data-peekable="${h.uid as unknown as number}"`);
    expect(page).toContain(`data-peekable="${(lay.action as { readonly card: number }).card}"`);
  });

  // L143 (the owner: "it shouldn't move cards that I've placed in the ... symbol box back into the main deck"): opening
  // a card's peek, the deck drawer or the statistics drawer with cards laid leaves the row as laid.
  it("leaves the cards laid where they are when a peek or a drawer opens", () => {
    const store = storeOf(startFight(1, "regular"));
    for (const n of [0, 1]) {
      const lay = store.obs()!.legal.find((l) => l.action.t === "lay" && (n === 0 || l.action.at > store.obs()!.row.at(-1)!.at))!;
      expect(store.press(lay.key), `lay ${n + 1}`).toBeNull();
      store.settleNow();
    }
    const row = store.obs()!.row;
    expect(row).toHaveLength(2);
    const legal = store.obs()!.legal.map((l) => l.key);
    const hand = store.obs()!.inner.screen;
    const inHand = hand.view === "encounter" ? hand.hand.map((h) => h.uid as unknown as number).find((u) => !row.some((l) => l.uid === u))! : 0;
    const opens: (() => void)[] = [
      () => store.send({ kind: "local", msg: { t: "peek", card: inHand } }),
      () => store.send({ kind: "local", msg: { t: "peek", card: row[0]!.uid } }),
      () => store.send({ kind: "drawer", open: DRAWER.deck }),
      () => store.send({ kind: "drawer", open: DRAWER.stats }),
    ];
    for (const open of opens) {
      open();
      expect(store.obs()!.row).toEqual(row);
      expect(store.obs()!.legal.map((l) => l.key)).toEqual(legal);
      pageOf(store);
      store.send({ kind: "drawer", open: null });
      store.send({ kind: "local", msg: { t: "peek", card: null } });
      expect(store.obs()!.row).toEqual(row);
    }
  });
});

describe("a fight's opening (G2: the Event screen; LN46)", () => {
  // 2026-12-23, as asked: a fight says nothing as it opens, and its room's name stays.
  it("opens any fight with its room's name, whether its stage holds a line or none", () => {
    const fight = engine.observe(startFight(1, "regular"));
    const board = engine.observe(scripted("run"));
    expect(board.inner.screen.view).toBe("board");
    const enc = fight.inner.screen;
    if (enc.view !== "encounter") throw new Error("no fight");
    const held = enc.stage.line;
    expect(held).toBeNull();
    const said: DelveObs = { ...fight, inner: { ...fight.inner, screen: { ...enc, stage: { ...enc.stage, line: { who: { by: "narrator" } as never, name: "Marl", says: "Your pick breaks into an old tunnel." } } } } };
    expect(openingOf({ before: board, after: said, shown: [] })).toEqual({ over: null, title: enc.case.name });
    expect(openingOf({ before: board, after: fight, shown: [] })).toEqual({ over: null, title: enc.case.name });
  });

  // The G2 gate (screen.dress at every size): the King's opening, 12 words, read 14 with his name inside the caption.
  it("captions the line alone, its speaker on a tab over it, inside the caption's words", () => {
    const s = masonSpeaks(scripted(FRAME.bossWay));
    const enc = engine.observe(s).inner.screen;
    if (enc.view !== "encounter" || enc.stage.line === null) throw new Error("no boss line");
    const page = pageOf(storeOf(s));
    const by = page.indexOf("data-stage-by");
    expect(by).toBeGreaterThan(0);
    expect(page.slice(by, page.indexOf("</span>", by))).toContain(enc.stage.line.name);
    const at = page.indexOf("data-caption");
    const caption = page.slice(at, page.indexOf("</p>", at));
    expect(caption).not.toContain(enc.stage.line.name);
    // Every boss's line, as its fight's caption holds it, is inside the caption's words: the King's among them.
    for (const kase of Object.values(game.content.cases)) {
      const line = kase.opening;
      if (line === null) continue;
      expect(line.says.split(/\s+/).filter((t) => /\p{L}/u.test(t)).length, kase.name).toBeLessThanOrEqual(CAPTION_WORDS);
    }
  });

  // Regression (G2 r1 p1, looker-rules 10; L61): Work was the same mustard button as Skip, Leave and Continue, larger and
  // nothing else; the control a player touches most is drawn in the game's own character, its word kept.
  it("draws Work as a block of the game's world, its glyph by its plain word", () => {
    const page = pageOf(storeOf(scripted("fight")));
    const at = page.indexOf(`data-control="${CONTROL.work}"`);
    const open = page.lastIndexOf("<button", at);
    const work = page.slice(open, page.indexOf("</button>", at));
    expect(work).toContain("data-work-look");
    expect(work).toContain('data-glyph="work"');
    expect(work).toContain(">WORK");
    expect(work).not.toContain("background");
    expect(blockCss()).toMatch(/data-work-look[^}]*--side: 7px/);
  });

  // Regression (G2 r1 p1, looker-rules 6): on the Menders' opening turn a hidden foe's hover said "You can't see what it
  // will do from where you stand." and then "Next is Hammer.", and its chip "Its next move is hidden.", while the pack
  // marks the first move all the same (content firstMoveShown, LN94). Regression (a fresh player, 2026-12-23): over the
  // Shield-bearer stood a closed eye alone, and his tip said both what Set the Shield does and "In the dark you can't see
  // what it does."
  it("says a foe in the dark whose next move the pack marks by that move, and never that it cannot be seen", () => {
    const o = engine.observe(scripted("hall-elders"));
    if (o.inner.screen.view !== "encounter") throw new Error("no fight");
    const marked = o.inner.screen.enemies.filter((e) => e.intentHidden === true && e.moves?.next !== undefined);
    expect(marked.length).toBeGreaterThan(0);
    for (const e of marked) {
      const plate = foePlate(e, null, false);
      const next = nextInDark(e.enemy, e.moves)!;
      expect(plate.tip, e.name).not.toContain(UNREAD_LINE);
      expect(plate.tip, e.name).toContain(darkNextLine(next));
      expect((plate.tip ?? "").split(`Next is ${next.name}`).length - 1, e.name).toBe(1);
      expect(next.hits, e.name).toBe(true);
      expect(plate.tip, e.name).not.toContain("can't see what");
      expect(plate.intent, e.name).toEqual({ chips: ["hit", "unread"].map((glyph) => ({ glyph, n: null, times: 1, tip: darkNextLine(next) })), unread: false });
    }
    // One whose next move is no hit has nothing the dark hides: the Horn-blower calls.
    const horn = "delve_hornblower" as (typeof marked)[number]["enemy"];
    const calls = nextInDark(horn, { ...marked[0]!.moves!, opener: [], then: { kind: "cycle", order: ["Sound the Horn"] }, next: 0 })!;
    expect([calls.hits, darkNextLine(calls)]).toEqual([false, "Next is Sound the Horn."]);
    // A foe in the dark with no move marked still says it cannot be seen.
    const { next: _next, ...unmarked } = marked[0]!.moves!;
    const bare = { ...marked[0]!, moves: unmarked };
    expect(foePlate(bare, null, false).tip).toContain(UNREAD_LINE);
    expect(foePlate(bare, null, false).intent).toEqual({ chips: [], unread: true });
  });

  // Regression (G2 r1 p1, looker-screen 4): the line stood at the foot of the opening's room, centred, and the Mason's
  // and the King's lines stood across their own lower legs at every size.
  /** Whether frame `id`'s line stands clear of every figure at the grid's size `name`: what is wrong, or nothing. */
  function lineClear(id: string, only?: string): string[] {
    const wrong: string[] = [];
    const s = scripted(id);
    const o = engine.observe(s);
    if (o.inner.screen.view !== "encounter" || o.inner.screen.stage.line === null) throw new Error(`${id} holds no line`);
    const enc = o.inner.screen;
    for (const { name, box } of boxes) {
      if (only !== undefined && name !== only) continue;
      const l = layoutOfModel({ obs: o, shown: o, view: engine.present(s) }, box);
      const figure = (id2: string) => l.figures.find((f) => f.id === id2)!;
      const bodies = [figureBox(figure(HERO), figureAspect("hero")), ...enc.enemies.map((e) => figureBox(figure(foeFigure(e.uid as unknown as number)), figureAspect(look.figureArt(e.enemy))))];
      const r = lineRoom(l, bodies);
      if (r.w < LINE_LEAST) wrong.push(`${id} at ${name}: no stretch clear of every figure`);
      for (const b of bodies) if (!(r.x >= b.x + b.w || r.x + r.w <= b.x)) wrong.push(`${id} at ${name}: the line stands across a figure`);
    }
    return wrong;
  }

  it("stands a boss's line where no figure stands, at every size of the grid", () => {
    const withLine = ["salt-mason", "encounter-delve_fight_14", "encounter-delve_fight_20"];
    expect(withLine.flatMap((id) => lineClear(id))).toEqual([]);
  });

  it("stands the King's line clear of his rank at 1024x768 (ask A4-king-line-room)", () => {
    expect(lineClear("encounter-delve_fight_20", "1024x768")).toEqual([]);
  });

  // 2026-12-23, as asked: nothing stands over a fight but its room's name. The Great Tor is a rock and says nothing; the
  // King says one line, under his own name.
  it("draws no line over a fight that says nothing, the Great Tor's too, and the King's under his name", () => {
    for (const id of [FRAME.piece, "encounter-delve_fight_7"]) expect(pageOf(storeOf(scripted(id))), id).not.toContain("data-stage-line");
    const king = pageOf(storeOf(scripted("encounter-delve_fight_20")));
    expect(king).toContain("data-stage-line");
    expect(king.slice(king.indexOf("data-stage-by"))).toMatch(/^[^<]*>The King</);
  });
});
