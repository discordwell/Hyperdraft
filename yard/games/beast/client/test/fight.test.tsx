// The fight unit's tests (table.tsx, fight.tsx, pen.tsx, gestures.tsx; the T7 fight unit, 2026-12-11): the layout holds
// three things and nine cards at every size of the grid with nothing over another and the tallest figure at least half
// the figure band; every legal action of the worked example's turns has a gesture whose target is on the page; a caged
// thing from `screen.caged` is drawn down where it stood, from a save too; each pen number on the page is the turn's;
// the play disc says "End turn" and is named by what the press will do; the stage and the page stand in one window.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/fight.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { CardId } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, gameForRun, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { FIGURE_LEAST } from "../../../../harness/checks/screen/figure-size.check.ts";
import { heldTo, saysIn } from "../../../../harness/checks/page/sweep.tsx";
import type { ActionKey, DesignBox, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { COUNTED, fightId, trophyId } from "../../content/keys.ts";
import { PIECES, pieceCaseId } from "../../content/fights.ts";
import { DARE } from "../../mechanics/types.ts";
import type { KindKey } from "../../mechanics/pen/cards.ts";
import { STARTER, kindId } from "../../mechanics/pen/cards.ts";
import { DRESS, MARK, TIMELINE_H } from "../dress.tsx";
import { RAT, RATS, STORY_URLS, art, pictureReady, warmPictures } from "../art.tsx";
import { script } from "../facts.tsx";
import { WON_WORDS, endingPages, viewsOf } from "../views.tsx";
import { story } from "../../bible/story.ts";
import { engine } from "../engine.tsx";
import { CAPTION_CLEAR, CAPTION_GAP, CAPTION_H, FigureTip, ForfeitNote, burstLetOut, calmerIn, figureLine, figureWidth, narrowChipsSmall, spineName, chipWhileFlying, forfeitLanded, captionRows, captionSpot, classLine, frightLine, deadLine, dealtTo, heldDoorWidth, ThingPlate, livePeek, stillPointed, unpointed, watchPointed, discTurn, dropKey, endTurnKey, fightKeys, keepPlaces, pressLine, previewKey } from "../fight.tsx";
import { gestures, handCard } from "../gestures.tsx";
import client from "../index.tsx";
import { DARE_W, HitsAfter, dareLine, ONE_DOOR_WORD, oneDoorWord, PenPlate, dareSaid, discTitle, metSaid, penDense, burstCostLine, doorTip, forecastLine, namesSaid, oneDoorWhy, scareLine, scaredIn, pushOnceScared, nextTurnLine, DOOR } from "../pen.tsx";
import type { BeastObs, BeastState, Model, PenShown, Shape, ThingLine } from "../shape.tsx";
import { ART, CONTROL, DROP, HERO, HERO_ART, KEY, VALUE, WHERE, ZONE, composeTag, thingFigure } from "../shape.tsx";
import { COVER_LINE } from "../cover.tsx";
import { CARD_WHOLE_LEAST, END_TURN_W, KIND_WORD, betOf, handSlots, revealed, cardGlyph, cardNumbers, thingShown, loudBesideTitle, LOUD_TITLE_MOST, faceOf, hitWhy, statusName, framedOf, intentOf, layoutOf, layoutOfModel, sceneOf, sceneWith, sizeOf, statusGlyph } from "../table.tsx";

// ---- states ----------------------------------------------------------------------------------------------------------

/** The worked example (synthesis 9): A Thousand Eyes, the starter and Last to Leave, on the seed whose first hand is its. */
const EXAMPLE_SEED = 2670;

/** A new run put into one of the pack's fights, its first turn (as the frames unit's `enter`). */
function enter(fight: Parameters<typeof fightId>[0], seedN: number, deck: readonly KindKey[] = STARTER): BeastState {
  const inner = newRun(game, { seed: seed(seedN), difficulty: "regular", deck: deck.map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 })) });
  if (inner.run.map !== undefined) delete inner.run.map.scenes;
  const id = fightId(fight);
  if (inner.screen.screen !== "encounter" || inner.screen.enc.caseId !== id) startEncounter({ game: gameForRun(game, inner.run), state: inner, log: createLog(false) }, { caseId: id, soured: false, street: null });
  if (inner.screen.screen !== "encounter" || inner.screen.enc.caseId !== id) throw new Error(`${id} does not open`);
  return { inner, door: "hold" };
}

const example = (): BeastState => enter("eyes", EXAMPLE_SEED, [...STARTER, "last_to_leave"]);

function press(s: BeastState, key: string): BeastState {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
}

/** Plays the hand card of that name, on the thing given. */
function play(s: BeastState, name: string, on: number | null = null): BeastState {
  const o = engine.observe(s);
  const enc = o.screen.view === "encounter" ? o.screen : null;
  const card = enc?.hand.find((h) => h.name === name);
  if (card === undefined) throw new Error(`no ${name} in hand: ${enc?.hand.map((h) => h.name).join(", ")}`);
  const l = engine.legal(o).find((x) => x.action.t === "play" && x.action.card === card.uid && (on === null || x.action.target === on));
  if (l === undefined) throw new Error(`${name} cannot be played${on === null ? "" : ` on ${on}`}`);
  return press(s, l.key);
}

/** The example's things by uid: the eyes, then the moth. */
function things(s: BeastState): readonly [number, number] {
  const o = engine.observe(s);
  if (o.screen.view !== "encounter") throw new Error("not a fight");
  const [eyes, moth] = o.screen.enemies.map((e) => e.uid as unknown as number);
  return [eyes!, moth!];
}

/**
 * Turn 1 of the example, part played (synthesis 9): Surprise! on the moth and two on the eyes take the moth to its nerve,
 * and Last to Leave puts ten bars up, so the moth runs in at the press, the pen holds it, and both doors are offered.
 */
function exampleTurn1(): BeastState {
  let s = example();
  const [eyes, moth] = things(s);
  s = play(play(play(play(s, "Surprise!", moth), "Surprise!", eyes), "Surprise!", eyes), "Last to Leave");
  return s;
}

/** The save of the frames' scripted frame of that id. */
function frameSave(id: string): BeastState {
  const f = script(null).frames.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f.save as BeastState;
}

// ---- the page as the shell renders it -----------------------------------------------------------------------------------

function boxAt(w: number, h: number): DesignBox {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
}

function storeOf(state: BeastState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  return store;
}

function render(state: BeastState, w = 1440, h = 900): { readonly markup: string; readonly model: Model; readonly box: DesignBox } {
  const store = storeOf(state);
  const box = boxAt(w, h);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box })));
  return { markup, model: store.getSnapshot().model as Model, box };
}

/** The opening tags in markup that carry every attribute given. */
const tagsWith = (markup: string, attrs: Readonly<Record<string, string>>): string[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

/** Whether the markup holds an element a selector of attribute tests (`[a="b"][c="d"]`) finds. */
function onPage(markup: string, selector: string): boolean {
  const attrs = Object.fromEntries([...selector.matchAll(/\[([a-z-]+)="([^"]*)"\]/g)].map((m) => [m[1]!, html(m[2]!)]));
  return tagsWith(markup, attrs).length > 0;
}

/** The number a `data-value-of` field is drawn with, or undefined. */
function drawn(markup: string, field: string): number | undefined {
  const m = new RegExp(`data-value-of="${field.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>(-?\\d+)<`).exec(markup);
  return m === null ? undefined : Number(m[1]);
}

const inside = (r: Rect, w: number, h: number): boolean => r.x >= 0 && r.y >= 0 && r.x + r.w <= w + 0.5 && r.y + r.h <= h + 0.5;
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const boxes = SIZE_GRID.map(([w, h]) => ({ name: `${w}x${h}`, box: boxAt(w, h) }));

// ---- the layout ------------------------------------------------------------------------------------------------------------

describe("the fight's layout", () => {
  const anyObs = engine.observe(example()) as unknown as Parameters<typeof framedOf>[2];
  for (const dressed of [true, false])
    for (const { name, box } of boxes)
      it(`holds three things and nine cards inside ${name}${dressed ? " in the video's window" : ""}, with nothing over another`, () => {
        const { w, h } = box.size;
        const l = layoutOf(box, [1, 2, 3], dressed ? framedOf(DRESS, box, anyObs) : null);
        const band = (r: Rect): Rect => ({ x: r.x + l.window.x, y: r.y + l.bandTop, w: r.w, h: r.h });
        const p = l.pen;
        const disc: Rect = { x: Math.min(p.disc.x, p.label.x), y: p.disc.y, w: Math.max(p.disc.w, p.label.w), h: p.label.y + p.label.h - p.disc.y };
        const parts: [string, Rect][] = [
          ...l.figures.map((f): [string, Rect] => [`plate of ${f.id}`, f.plate]),
          ...(l.dares.w > 0 ? [["dares", l.dares] as [string, Rect]] : []),
          ["piles", band(l.piles)],
          ["hand", l.hand],
          ["pen's plate", band(p.plate)],
          ["door", band(p.door)],
          ["play disc", band(disc)],
          ["hits", band(p.hits)],
          ["beside the disc", band(p.beside)],
          ["undo", band(p.undo)],
        ];
        // The END TURN chip's room: as wide as its words stand (the looker-screen, T7 r1 p1: wider than its control).
        expect(p.label.w).toBeGreaterThanOrEqual(END_TURN_W);
        const cards = l.slots(9).map((r, i): [string, Rect] => [`card ${i + 1}`, { x: r.x + l.hand.x, y: r.y + l.hand.y, w: r.w, h: r.h }]);
        for (const [what, r] of [...parts, ...cards]) expect(inside(r, w, h), `${what} ${JSON.stringify(r)} inside ${name}`).toBe(true);
        for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) expect(meet(parts[i]![1], parts[j]![1]), `${parts[i]![0]} and ${parts[j]![0]} overlap at ${name}`).toBe(false);
        for (const [what, r] of cards) expect(r.x >= l.hand.x && r.x + r.w <= l.hand.x + l.hand.w + 0.5, `${what} inside the hand's row`).toBe(true);
        // Each figure's intent stands under the line said over the stage, and its plate under the stage, over the band.
        for (const f of l.figures) {
          expect(f.intent.y - 34, `intent of ${f.id}`).toBeGreaterThanOrEqual(l.stage.y + 40);
          expect(f.plate.y + f.plate.h, `plate of ${f.id}`).toBeLessThanOrEqual(l.bandTop);
        }
      });

  // The starter's hand is five: at every size it stands side by side, each card's name in sight (a fan shows spines).
  for (const { name, box } of boxes)
    it(`stands a hand of five side by side at ${name}`, () => {
      const anyObs2 = engine.observe(example()) as unknown as Parameters<typeof framedOf>[2];
      const l = layoutOf(box, [1, 2, 3], framedOf(DRESS, box, anyObs2));
      expect(l.slots(5).filter((r) => r.spine)).toEqual([]);
    });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): at 1024 by 768 an open dare's slip ran under the first thing's plate,
  // and its pay "10" read "1".
  for (const { name, box } of boxes)
    it(`keeps an open dare's slip its whole width beside his plate, in a fight of three at ${name}`, () => {
      const l = layoutOf(box, [1, 2, 3], framedOf(DRESS, box, anyObs));
      expect(l.dares.w, name).toBeGreaterThanOrEqual(DARE_W);
      const hero = l.figures.find((f) => f.id === HERO)!;
      expect(hero.plate.w, name).toBeGreaterThanOrEqual(160);
      for (const f of l.figures) expect(meet(l.dares, f.plate), `${name}: the slip and the plate of ${f.id}`).toBe(false);
    });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): at 1024 by 768 a hand of six fanned and drew five cards as spines with
  // no name, though the row held six whole cards a little smaller. Hard's hand is six from the first turn.
  for (const { name, box } of boxes)
    it(`stands a hand of six side by side, every card whole and named, at ${name}`, () => {
      const l = layoutOf(box, [1, 2, 3], framedOf(DRESS, box, anyObs));
      const six = l.slots(6);
      expect(six.filter((r) => r.spine), name).toEqual([]);
      for (const r of six) expect(r.w, name).toBeGreaterThanOrEqual(CARD_WHOLE_LEAST);
      for (let i = 1; i < six.length; i++) expect(six[i]!.x, `${name}: card ${i + 1} clear of card ${i}`).toBeGreaterThanOrEqual(six[i - 1]!.x + six[i - 1]!.w);
      for (const r of six) expect(r.x >= 0 && r.x + r.w <= l.hand.w + 0.5 && r.y + r.h <= l.hand.h + 0.5, `${name}: inside the row`).toBe(true);
      // A hand past seven that does not stand whole at a card's size fans, so its names stay within the fight's word
      // budget (the frame fight-hand-9 read over it at 1440 by 900 when nine stood side by side).
      const nine = l.slots(9);
      if ((l.hand.w - 120) / 8 < 120) expect(nine.some((r) => r.spine), name).toBe(true);
    });

  // Regression (the lookers, T7 r6, 2026-12-12): at 1024 by 768 a hand of seven cut "SURPRISE!" to "SURPRI" beside its
  // Loud chip and "ROOM FOR ONE MORE" at its foot; in a hand of nine, Put Up Bars and Mixed Company, and Lean on It and
  // Hold the Door, each wore one spine. A spine shows its numbers under its glyph, and in a hand of seven its name across
  // what is in sight, at a size whose every word stands whole.
  it("draws each spine with its numbers, and its name whole across what is in sight in a hand of seven", () => {
    expect(spineName("Surprise!", 72, 60)).not.toBeNull();
    for (const t of ["Surprise!", "Room for One More", "Never Seen This Before", "And the Prize Is...", "Hello, Everybody!"]) {
      const n = spineName(t, 72, 60)!;
      expect(n, t).not.toBeNull();
      expect(Math.max(...t.split(" ").map((w) => w.length)) * 0.66 * n.px, t).toBeLessThanOrEqual(72);
      expect(n.px, t).toBeGreaterThanOrEqual(9);
    }
    expect(spineName("Never Seen This Before", 30, 60)).toBeNull();
    for (const [frame, named] of [["fight-hand-7", true], ["fight-hand-9", false]] as const) {
      const { markup, model } = render(frameSave(frame), 1024, 768);
      const o = (model.shown ?? model.obs)!;
      const hand = o.screen.view === "encounter" ? o.screen.hand : [];
      const marks = markup.split("data-spine-marks=").slice(1).map((m) => m.split("data-spine-marks")[0]!);
      const spines = hand.slice(0, -1);
      expect(marks.length, frame).toBe(spines.filter((h) => named || cardNumbers(o, h).length > 0).length);
      expect(marks.filter((m) => m.includes("data-card-number=")).length, frame).toBe(spines.filter((h) => cardNumbers(o, h).length > 0).length);
      expect(marks.filter((m) => m.includes("data-spine-name=")).length, frame).toBe(named ? spines.length : 0);
      // The shell's own spine name stands hidden: the name a spine shows is its marks'.
      expect(markup.match(/data-card-name="true"[^>]*>[^<]*<\/span>/g)?.length ?? 0).toBeGreaterThan(0);
    }
  });

  // Regression (the looker-screen, T7 r6, 2026-12-12): for about 2 s of a burst the plates read 4 of 8 while the pen
  // still read 17 and "→22", the held door over the first moth. Once a calm has folded, the pen is the press's after.
  it("reads a burst's pen as the press leaves it once a thing it let out has calmed on the page", () => {
    const inside = { fright: 11, line: { inside: true, fright: 11 } } as unknown as Parameters<typeof burstLetOut>[0][number];
    const calmed = { ...inside, fright: 4 } as typeof inside;
    const loose = { fright: 3, line: { inside: false, fright: 7 } } as unknown as typeof inside;
    expect(burstLetOut([calmed, loose], { bursts: true }, true)).toBe(true);
    expect(burstLetOut([inside, loose], { bursts: true }, true)).toBe(false);
    expect(burstLetOut([calmed], { bursts: false }, true)).toBe(false);
    expect(burstLetOut([calmed], { bursts: true }, false)).toBe(false);
    expect(burstLetOut([loose], { bursts: true }, true)).toBe(false);
    // Regression (the looker-screen, T7 r7, 2026-12-12): the Tenant's moth ran in at 11 of 8 and burst the pen with no
    // calm in the press; out at 4 of 8, the pen still read as before the burst.
    const runner = { fright: 4, line: { inside: false, runs: "frightened", fright: 11 } } as unknown as typeof inside;
    expect(burstLetOut([runner], { bursts: true }, true)).toBe(true);
    expect(burstLetOut([{ ...runner, fright: 11 } as typeof runner], { bursts: true }, true)).toBe(false);
    expect(burstLetOut([{ ...runner, line: { ...runner.line!, runs: null } } as typeof runner], { bursts: true }, true)).toBe(false);
  });

  // Regression (the lookers, T7 r6, 2026-12-12; LN26): the fight read as a game with counters. His channel's mark stands
  // faint in the picture's top right corner, dress with nothing to press, clear of the captions.
  it("stands his channel's mark in the picture's corner as dress, clear of the captions", () => {
    for (const [w, h] of [[1024, 768], [1440, 900]] as const) {
      const { markup, model, box } = render(frameSave("cells"), w, h);
      const mark = markup.split("data-channel-mark=")[1]!.split(">")[0]!;
      expect(markup.split("data-channel-mark=")[0]!.split("<").at(-1)).toContain('data-dress="item"');
      expect(mark).toContain("pointer-events:none");
      const o = (model.shown ?? model.obs)!;
      const l = layoutOfModel(model, box, framedOf(DRESS, box, o));
      const spot = captionSpot(l, l.figures, [{ by: "The Beast", text: "There are moths as big as dogs on my block, and they're going for every light, every one." }]);
      expect(Number(spot.left) + Number(spot.width)).toBeLessThanOrEqual(l.stage.x + l.stage.w - MARK.size - MARK.inset);
    }
  });

  // Regression (the first-timer, T7 r6, 2026-12-12): the Rat Swarm's heap is drawn some 430 px wide at 1440 by 900, and
  // took an aimed card on its middle 100 px alone; a click on the left-hand rats did nothing.
  it("takes the pointer, a click and a dropped card across the whole of a wide thing as drawn", () => {
    const rats = "beast_rats";
    expect(figureWidth(168, rats)).toBeGreaterThanOrEqual(Math.round(2 * sizeOf(rats).reach * 168));
    expect(figureWidth(168, rats)).toBeGreaterThan(Math.round(168 * 0.6) * 1.5);
    const { markup, model } = render(frameSave("encounter-beast_drains"), 1440, 900);
    const o = (model.shown ?? model.obs)!;
    const enc = o.screen.view === "encounter" ? o.screen : null;
    const swarm = enc!.enemies.find((e) => (e.enemy as string) === rats)!;
    const fig = thingFigure(swarm.uid as unknown as number);
    const tip = new RegExp(`data-figure-tip="${fig}"[^>]*width:(\\d+)px`).exec(markup) ?? new RegExp(`width:(\\d+)px[^>]*data-figure-tip="${fig}"`).exec(markup);
    expect(tip, "the swarm's figure tip").not.toBeNull();
    const drops = [...markup.matchAll(new RegExp(`data-drop="${DROP.thing(swarm.uid as unknown as number)}"[^>]*width:(\\d+)px`, "g"))].map((m) => Number(m[1]));
    expect(Math.max(...drops)).toBe(Number(tip![1]));
    expect(Number(tip![1])).toBeGreaterThan(200);
  });

  // Regression (the first-timer and the looker-screen, T7 r7, 2026-12-12): the heap's lowest rat stood right of its box's
  // middle, so the stage's feet (the shell measures them from the lowest alpha) stood right of the heap and the rats ran
  // 1.8 of its height to the left: its tip and drop zone took two thirds of it, and its held door half.
  it("stands the rats' heap round its feet, and its held door and cage over the whole of it", () => {
    const [bx, by, bw, bh] = RATS.box.split(" ").map(Number) as [number, number, number, number];
    const lowest = [...RATS.back, ...RATS.front].reduce((a, r) => (r[1] + RAT.foot * r[2] > a[1] + RAT.foot * a[2] ? r : a));
    expect(Math.abs(lowest[0] + RAT.feetX * lowest[2] - (bx + bw / 2)) / bh).toBeLessThan(0.05);
    for (const [x, y, s] of [...RATS.back, ...RATS.front]) {
      expect(x).toBeGreaterThanOrEqual(bx);
      expect(x + RAT.long * s).toBeLessThanOrEqual(bx + bw);
      expect(y + RAT.foot * s).toBeLessThanOrEqual(by + bh);
    }
    const reach = sizeOf("beast_rats").reach;
    expect(heldDoorWidth(168, "beast_rats")).toBeGreaterThanOrEqual(Math.round(2 * reach * 168));
    // A painted figure's door keeps its cap: the moth's canvas overstates its wings.
    expect(heldDoorWidth(100, "beast_moth")).toBeLessThanOrEqual(140);
  });

  // Three moths stood at their style height whatever their width: at 1024 by 768 each moth's wings covered its
  // neighbour's and the last ran past the window's edge (the verifier, 2026-12-11). Every fight of the pack, at every size.
  for (const { name, box } of boxes)
    it(`stands each thing whole in its own place, inside the stage, in every fight at ${name}`, () => {
      const fights = script(null).frames.filter((f) => f.tags.some((t) => t.startsWith("case:")));
      expect(fights.length).toBeGreaterThan(5);
      for (const f of fights) {
        const { model } = render(f.save as BeastState, box.size.w, box.size.h);
        const o = (model.shown ?? model.obs)!;
        const l = layoutOfModel(model, box, framedOf(DRESS, box, o));
        const enc = o.screen.view === "encounter" ? o.screen : null;
        const kinds = new Map([...(enc?.enemies ?? []), ...(enc?.caged ?? [])].map((e) => [thingFigure(e.uid as unknown as number), e.enemy as string]));
        const spans = l.figures
          .filter((p) => p.id !== HERO)
          .map((p) => {
            const reach = sizeOf(kinds.get(p.id)!).reach * p.height;
            return { id: p.id, from: p.feet.x - reach, to: p.feet.x + reach };
          })
          .sort((a, b) => a.from - b.from);
        for (const s of spans) expect(s.from >= l.stage.x && s.to <= l.stage.x + l.stage.w, `${f.id}: ${s.id} ${Math.round(s.from)} to ${Math.round(s.to)} inside the stage`).toBe(true);
        for (let i = 1; i < spans.length; i++) expect(spans[i]!.from, `${f.id}: ${spans[i - 1]!.id} and ${spans[i]!.id}`).toBeGreaterThanOrEqual(spans[i - 1]!.to - 0.5);
      }
    });

  // Regression (the looker-rules, T7 r1 p1, 2026-12-11): in his fight of three, the Counting Man ("huge, humped and
  // heavy", packet sections 5 and 7) stood shorter than the Beast; the furniture gives way, never an old thing (section 9).
  for (const { name, box } of boxes.filter((b) => b.box.size.w >= 1280))
    it(`stands the Counting Man as tall as the Beast in his fight at ${name}, the moths giving way`, () => {
      const { model } = render(frameSave("boss"), box.size.w, box.size.h);
      const o = (model.shown ?? model.obs)!;
      const l = layoutOfModel(model, box, framedOf(DRESS, box, o));
      const enc = o.screen.view === "encounter" ? o.screen : null;
      const boss = enc!.enemies.find((e) => (e.enemy as string) === "beast_counting")!;
      const hero = l.figures.find((f) => f.id === HERO)!;
      const him = l.figures.find((f) => f.id === thingFigure(boss.uid as unknown as number))!;
      expect(him.height, name).toBeGreaterThanOrEqual(hero.height * 0.98);
    });

  for (const { name, box } of boxes)
    it(`stands the tallest figure at least half the figure band at ${name}`, () => {
      const m = render(example(), box.size.w === 1280 ? 1280 : box.size.w, box.size.w === 1280 ? 720 : box.size.h).model;
      const scene = sceneWith(DRESS)(m, box);
      expect(scene).not.toBeNull();
      const tallest = Math.max(...scene!.figures.map((f) => f.height));
      expect(tallest / box.size.h).toBeGreaterThanOrEqual(FIGURE_LEAST);
    });
});

// ---- gestures --------------------------------------------------------------------------------------------------------------

describe("the fight's gestures", () => {
  const each = (s: BeastState, w: number, h: number) => {
    const { markup } = render(s, w, h);
    const o = engine.observe(s);
    const legal = engine.legal(o);
    expect(legal.length).toBeGreaterThan(0);
    for (const l of legal) {
      const g = gestures(l, o);
      const at = g.kind === "click" ? [g.at] : g.kind === "drag" ? [g.from, g.to] : [];
      for (const sel of at) expect(onPage(markup, sel), `${l.key}: ${sel} on the page at ${w}x${h}`).toBe(true);
    }
    return legal;
  };

  it("finds every legal action of the worked example's first turn on the page, at 1024 by 768 and 1440 by 900", () => {
    for (const [w, h] of [[1024, 768], [1440, 900]] as const) each(example(), w, h);
  });

  it("finds the door's other setting and the press once the moth will run in", () => {
    const s = exampleTurn1();
    const legal = each(s, 1024, 768);
    expect(legal.map((l) => l.key)).toContain(KEY.door("shut"));
    expect(legal.filter((l) => l.action.t === "endTurn").map((l) => l.key)).toEqual([KEY.press("hold")]);
    // Set to shut, the press is the shut and the switch offers the hold back.
    const shut = press(s, KEY.door("shut"));
    const after = each(shut, 1024, 768);
    expect(after.map((l) => l.key)).toContain(KEY.door("hold"));
    expect(endTurnKey(after)).toBe(KEY.press("shut"));
  });

  it("drags aimed cards onto things and untargeted cards onto the stage", () => {
    const s = example();
    const o = engine.observe(s);
    const legal = engine.legal(o);
    const [eyes] = things(s);
    const aimed = legal.find((l) => l.action.t === "play" && l.action.target === eyes)!;
    expect(gestures(aimed, o)).toEqual({ kind: "drag", from: handCard((aimed.action as { card: number }).card), to: `[data-drop="${DROP.thing(eyes)}"]` });
    const free = legal.find((l) => l.action.t === "play" && l.action.target === null)!;
    expect(gestures(free, o)).toEqual({ kind: "drag", from: handCard((free.action as { card: number }).card), to: '[data-drop="stage"]' });
    const end = legal.find((l) => l.action.t === "endTurn")!;
    expect(gestures(end, o)).toEqual({ kind: "click", at: `[data-control="${CONTROL.endTurn}"]` });
  });

  it("presses the play disc with E, and never while the introduction stands over the fight", () => {
    const s = exampleTurn1();
    const { model } = render(s, 1024, 768);
    const sent: unknown[] = [];
    const key = (k: string, mods: Partial<KeyboardEvent> = {}) => ({ key: k, ctrlKey: false, metaKey: false, altKey: false, ...mods }) as KeyboardEvent;
    expect(fightKeys(key("e"), model, (x) => sent.push(x))).toBe(true);
    expect(sent).toEqual([{ kind: "act", key: KEY.press("hold") }]);
    expect(fightKeys(key("e", { ctrlKey: true }), model, (x) => sent.push(x))).toBe(false);
    expect(fightKeys(key("e"), { ...model, shell: { ...model.shell, intro: true } }, (x) => sent.push(x))).toBe(false);
    expect(sent).toHaveLength(1);
  });

  // Regression (the looker-screen, T7 r1 p1, 2026-12-11): after a click play the hand closed up, the next card slid
  // under the pointer, and a second click played a card the player had not aimed at.
  it("keeps each hand card in its slot through the turn, a played card's slot left empty, and lays out a new turn afresh", () => {
    const t1 = keepPlaces(null, "moths:1", [11, 12, 13, 14, 15, 16]);
    expect([...t1.at.entries()]).toEqual([[11, 0], [12, 1], [13, 2], [14, 3], [15, 4], [16, 5]]);
    const played = keepPlaces(t1, "moths:1", [11, 12, 14, 15, 16]);
    for (const [uid, i] of [[14, 3], [15, 4], [16, 5]] as const) expect(played.at.get(uid), `${uid}`).toBe(i);
    // The last card played: the row stays six long, so the rest do not re-centre.
    const last = keepPlaces(played, "moths:1", [11, 12, 14, 15]);
    expect(Math.max(...last.at.values()) + 1).toBe(6);
    // Undone, a card takes its own slot back.
    expect(keepPlaces(last, "moths:1", [11, 12, 13, 14, 15]).at.get(13)).toBe(2);
    // A new turn lays its hand out afresh.
    expect([...keepPlaces(last, "moths:2", [21, 22]).at.entries()]).toEqual([[21, 0], [22, 1]]);
    // A card the turn draws later takes a slot no card has had this turn.
    expect(keepPlaces(played, "moths:1", [11, 12, 14, 15, 16, 17]).at.get(17)).toBe(6);
  });

  // Regression (the gate of T7 r1 p1, 2026-12-11): a hand of six stood side by side at 98 px at 1024 by 768, and Last to
  // Leave's rules were cut at its face's foot (screen.clipping). A card narrower than a card's size shows its name, its
  // Loud number and its glyph; its rules are on the peek, drawn whole above it while it is pointed at or picked up.
  it("draws a narrow hand card without its rules, and its whole face on the peek when it is picked up", () => {
    const s = enter("moths", EXAMPLE_SEED, [...STARTER, "last_to_leave", "bet_i_can"]);
    const o = engine.observe(s);
    const hand = o.screen.view === "encounter" ? o.screen.hand : [];
    expect(hand.length).toBe(6);
    const { markup } = render(s, 1024, 768);
    const rules = [...markup.matchAll(/data-card-zone="hand"[\s\S]*?data-words="rules"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => m[1]!.replace(/<[^>]+>/g, "").trim());
    expect(rules.length).toBe(6);
    expect(rules.filter((r) => r !== "")).toEqual([]);
    const surprise = hand.find((h) => h.name === "Surprise!")!;
    const store = storeOf(s);
    store.send({ kind: "local", msg: { t: "aim", card: surprise.uid as unknown as number } });
    const aimed = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1024, 768) })));
    const peek = aimed.split("data-peek")[1];
    expect(peek, "the peek is drawn").toBeDefined();
    expect(peek!.split('data-words="rules"')[1]!.split("</div>")[0]!.replace(/<[^>]+>/g, "")).toMatch(/Frighten/);
    // At a card's size the rules stay on the face.
    expect([...render(s, 1440, 900).markup.matchAll(/data-card-zone="hand"[\s\S]*?data-words="rules"[^>]*>([\s\S]*?)<\/div>/g)].some((m) => m[1]!.replace(/<[^>]+>/g, "").trim() !== "")).toBe(true);
  });

  // Regression (the three lookers, T7 r2, 2026-12-11): the Loud chip took 43 of a 98 px face's title bar, so the hand at
  // 1024 by 768 read "SURPRI / SE!" and "HELLO, EVERYB / ODY!", and "Room for One More" lost its last word.
  it("gives a narrow hand card's name the whole top of its face, and draws its Loud number in the room its rules leave", () => {
    const s = enter("moths", EXAMPLE_SEED, [...STARTER, "last_to_leave", "bet_i_can"]);
    const o = engine.observe(s);
    const hand = o.screen.view === "encounter" ? o.screen.hand : [];
    const { markup } = render(s, 1024, 768);
    const cards = markup.split("data-narrow-card=").slice(1);
    expect(cards.length).toBe(hand.length);
    let louds = 0;
    for (const c of cards) {
      const bar = c.split('class="card-bar"')[1]!.split('class="card-window"')[0]!;
      expect(bar, "no Loud chip in the title bar").not.toContain("data-loud");
      const own = c.split("data-narrow-loud")[1];
      if (own !== undefined && /data-loud="\d+"/.test(own)) louds++;
    }
    expect(louds).toBeGreaterThan(0);
    // Each card that has a Loud number shows it: as many chips as cards with one.
    expect(louds).toBe(hand.filter((h) => faceOf(h, h.uid as unknown as number, o).cost !== null).length);
    // At a card's size no face is narrow.
    expect(render(s, 1440, 900).markup).not.toContain("data-narrow-card");
  });

  // Regression (the first-timer, T7 r3, 2026-12-12): at 1024 by 768 a hand of six showed each card's name, glyph and Loud
  // chip and nothing else: Put Up Bars and Lean on It wore one bars glyph and neither said how many.
  it("shows on a narrow hand card the numbers its rules print, each by its glyph", () => {
    const s = enter("moths", EXAMPLE_SEED, [...STARTER, "last_to_leave", "bet_i_can"]);
    const o = engine.observe(s);
    const hand = o.screen.view === "encounter" ? o.screen.hand : [];
    const { markup } = render(s, 1024, 768);
    const cards = markup.split("data-narrow-card=").slice(1);
    expect(cards.length).toBe(hand.length);
    const shown = cards.map((c) => [...c.split("data-narrow-card")[0]!.matchAll(/data-card-number="([a-z]+)"[\s\S]*?<\/svg>(\d*)/g)].map((m) => `${m[1]} ${m[2]}`));
    const want = hand.map((h) => cardNumbers(o, h).map((x) => `${x.glyph} ${x.n ?? ""}`));
    expect(shown).toEqual(want);
    expect(cardNumbers(o, { card: kindId("lean") as never, tier: 0 })).toEqual([{ glyph: "block", n: 5 }, { glyph: "bars", n: 2 }]);
    expect(cardNumbers(o, { card: kindId("put_up_bars") as never, tier: 0 })).toEqual([{ glyph: "bars", n: 6 }]);
    expect(cardNumbers(o, { card: kindId("surprise") as never, tier: 0 })).toEqual([{ glyph: "scare", n: 5 }]);
    // Regression (the looker-screen, T7 r5, 2026-12-12): A Week Goes By's days, and a scaler's number, showed nowhere.
    expect(cardNumbers(o, { card: kindId("week") as never, tier: 0 }).map((x) => x.glyph)).toEqual(["bars", "block", "days"]);
    expect(cardNumbers(o, { card: kindId("head_count") as never, tier: 0 })).toEqual([{ glyph: "draw", n: 3, per: "held", scaled: true }]);
    expect(cardNumbers(o, { card: kindId("heard_prize") as never, tier: 0 })).toEqual([{ glyph: "scare", n: 2, per: "pot", scaled: true }]);
    // Regression (the looker-rules and the looker-screen, T7 r6, 2026-12-12): at 1024 Duck's narrow face showed its Block
    // alone, never its calm (LN153: the answer shown on the screen), and I Bet I Can's never its dare.
    expect(cardNumbers(o, { card: kindId("duck") as never, tier: 0 })).toEqual([{ glyph: "block", n: 6 }, { glyph: "calm", n: null }]);
    expect(cardNumbers(o, { card: kindId("bet_i_can") as never, tier: 0 })).toEqual([{ glyph: "bars", n: 8 }, { glyph: "dare", n: 2 }]);
    expect(want.flat()).toContain("calm ");
    // Regression (the looker-screen, T7 r7, 2026-12-12): at 1024 Hold the Door's narrow face and spine showed "5" alone,
    // never that nothing rattles; and Room for One More's chips wrapped up over its glyph's foot.
    expect(cardNumbers(o, { card: kindId("hold_door") as never, tier: 0 })).toEqual([{ glyph: "bars", n: 5 }, { glyph: "still", n: null }]);
    const room = cardNumbers(o, { card: kindId("room_for_one") as never, tier: 0 });
    expect(narrowChipsSmall(room, 1, 104)).toBe(true);
    expect(narrowChipsSmall(cardNumbers(o, { card: kindId("surprise") as never, tier: 0 }), 1, 104)).toBe(false);
    expect(narrowChipsSmall(room, 1, 136)).toBe(false);
  });

  // Regression (the first-timer, T7 r3, 2026-12-12): with a hand of six at 1440 by 900, the Loud chip left Megaphone a 49
  // px name box in its title bar, and the name broke "MEGAPH / ONE".
  it("takes the Loud chip off the title bar of a hand card whose name would not stand beside it", () => {
    expect(loudBesideTitle("Megaphone", 120)).toBe(false);
    expect(loudBesideTitle("Put Up Bars", 120)).toBe(true);
    const s = enter("moths", EXAMPLE_SEED, [...STARTER, "last_to_leave", "megaphone"]);
    const o = engine.observe(s);
    const hand = o.screen.view === "encounter" ? o.screen.hand : [];
    const { markup } = render(s, 1440, 900);
    const off = markup.split("data-loud-off=").slice(1);
    const crowded = hand.filter((h) => { const f = faceOf(h, h.uid as unknown as number, o); return f.cost !== null && !loudBesideTitle(f.title, 120); });
    expect(crowded.length).toBeGreaterThan(0);
    expect(off.length).toBe(crowded.length);
    for (const c of off) {
      const bar = c.split('class="card-bar"')[1]!.split('class="card-window"')[0]!;
      expect(bar).not.toContain("data-loud");
      expect(c.split("data-loud-off")[0]).toMatch(/data-loud="\d+"/);
      // Low in the picture, clear of a two-line title (Hello, Everybody!; the lookers, T7 r4): the chip's top below 0.4
      // of the card, where at a fifth it stood over the title's second line.
      const top = Number(/data-narrow-loud="" style="[^"]*top:(\d+)px/.exec(c)![1]);
      expect(top / 170).toBeGreaterThanOrEqual(0.4);
    }
  });

  // Regression (the first-timer, T7 r1 p1, 2026-12-11): with Surprise! picked up, a click on the moth's body showed its
  // tooltip and played nothing; only its plate took the card.
  it("plays a picked-up card on the thing whose figure is clicked, as on its plate", () => {
    const s = example();
    const [eyes, moth] = things(s);
    const o = engine.observe(s);
    const aimed = engine.legal(o).find((l) => l.action.t === "play" && l.action.target === eyes)!;
    const card = (aimed.action as { card: number }).card;
    const store = storeOf(s);
    store.send({ kind: "local", msg: { t: "aim", card } });
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1024, 768) })));
    for (const [uid, key] of [[eyes, aimed.key], [moth, engine.legal(o).find((l) => l.action.t === "play" && l.action.card === card && l.action.target === moth)!.key]] as const) {
      const fig = tagsWith(markup, { "data-figure-tip": thingFigure(uid) });
      expect(fig, `${uid}`).toHaveLength(1);
      expect(fig[0], `${uid}`).toContain(`data-action-key="${key}"`);
    }
    // At rest, with no card picked up, the figure is only its tooltip.
    expect(tagsWith(render(s, 1024, 768).markup, { "data-figure-tip": thingFigure(eyes) })[0]).not.toContain("data-action-key");
  });

  it("plays a card dropped where it lands: a free card anywhere on the stage, an aimed one on a loose thing, else says why", () => {
    const s = example();
    const o = engine.observe(s);
    const legal = engine.legal(o);
    const [eyes] = things(s);
    const aimed = legal.find((l) => l.action.t === "play" && l.action.target === eyes)!;
    const card = (aimed.action as { card: number }).card;
    expect(dropKey(legal, card, DROP.thing(eyes))).toEqual({ key: aimed.key });
    expect(dropKey(legal, card, "stage")).toHaveProperty("why");
    expect(dropKey(legal, card, null)).toBeNull();
    const free = legal.find((l) => l.action.t === "play" && l.action.target === null)!;
    expect(dropKey(legal, (free.action as { card: number }).card, DROP.thing(eyes))).toEqual({ key: free.key });
    expect(previewKey(legal, (free.action as { card: number }).card, null)).toBe(free.key);
    expect(previewKey(legal, card, eyes)).toBe(aimed.key);
  });
});

// ---- what the page draws ------------------------------------------------------------------------------------------------------

describe("the fight page", () => {
  it("draws each pen number and each thing's numbers as the turn holds them", () => {
    for (const s of [example(), exampleTurn1()]) {
      const { markup } = render(s, 1024, 768);
      const o = engine.observe(s) as BeastObs;
      const t = o.turn!;
      expect(t).not.toBeNull();
      const pen = t.pen;
      expect(drawn(markup, VALUE.bars)).toBe(pen.bars);
      expect(drawn(markup, VALUE.pushAtPress)).toBe(pen.pushAtPress);
      expect(drawn(markup, VALUE.days)).toBe(pen.days);
      for (const x of pen.things) {
        const fig = thingFigure(x.uid);
        expect(drawn(markup, VALUE.fright(fig)), `${fig} fright`).toBe(x.fright);
        expect(drawn(markup, VALUE.nerve(fig)), `${fig} nerve`).toBe(x.nerve);
        expect(drawn(markup, VALUE.thingPush(fig)), `${fig} push`).toBe(x.push);
        if (x.panic > 0) expect(drawn(markup, VALUE.panic(fig))).toBe(x.panic);
      }
      const plan = t.plans[t.door]!;
      expect(drawn(markup, VALUE.hitsPast)).toBe(plan.hits.afterBlock);
    }
  });

  // Regression (the looker-rules, T7 r3, 2026-12-12): the hits coming read "✱ 8 /14", a nerve bar's x/y form. They are
  // drawn as all of it, then what reaches his health by the health glyph.
  it("draws the hits coming as all of it, then what reaches his health, never as x/y", () => {
    const plan = (total: number, afterBlock: number) => ({ clears: false, hits: { total, afterBlock, unknown: false } }) as unknown as Parameters<typeof HitsAfter>[0]["plan"];
    const at = { x: 0, y: 0, w: 120, h: 34 };
    const chip = (total: number, afterBlock: number) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(example()) as unknown as Store<GameShape> }, createElement(HitsAfter, { plan: plan(total, afterBlock), spot: at })));
    const blocked = chip(14, 8);
    expect(blocked.replace(/<[^>]+>/g, "")).not.toContain("/");
    expect(blocked.indexOf(`data-value-of="${VALUE.hits}"`)).toBeLessThan(blocked.indexOf("data-hits-reach"));
    expect(blocked.split("data-hits-reach")[1]).toContain(`data-value-of="${VALUE.hitsPast}">8<`);
    const open = chip(9, 9);
    expect(open).toContain(`data-value-of="${VALUE.hitsPast}">9<`);
    expect(open).not.toContain("data-hits-reach");
    // Regression (the looker-screen, T7 r6, 2026-12-12): "✸ 0" with nothing coming, and "✚ −0" with Block stopping all.
    expect(chip(0, 0)).toBe("");
    const stopped = chip(12, 0);
    expect(stopped).toContain("data-hits-stopped");
    expect(stopped).not.toContain("data-hits-reach");
    expect(stopped.replace(/<[^>]+>/g, "")).not.toMatch(/−\s*0|\b0\b/);
  });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): Hard's Dead Air was drawn as a playable card, with Hello,
  // Everybody!'s speaker glyph and no word on why a click did nothing; and a card that frightens was labelled ATTACK.
  it("draws a card that can never be played faded, with why on its hover and a glyph of its own; a scare is a scare", () => {
    const inner = newRun(game, { seed: seed(EXAMPLE_SEED), difficulty: "regular", deck: [...STARTER.map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 })), ...Array.from({ length: 6 }, () => ({ card: "beast_dead_air" as CardId, upgraded: false, tier: 0 }))] });
    if (inner.run.map !== undefined) delete inner.run.map.scenes;
    if (inner.screen.screen !== "encounter") startEncounter({ game: gameForRun(game, inner.run), state: inner, log: createLog(false) }, { caseId: fightId("moths"), soured: false, street: null });
    const s: BeastState = { inner, door: "hold" };
    const o = engine.observe(s);
    const hand = o.screen.view === "encounter" ? o.screen.hand : [];
    const dead = hand.find((h) => h.name === "Dead Air");
    expect(dead, hand.map((h) => h.name).join(", ")).toBeDefined();
    const { markup } = render(s, 1440, 900);
    const before = markup.split(`data-card-uid="${dead!.uid as unknown as number}"`)[0]!;
    const wrap = [...before.matchAll(/<span\b[^>]*>/g)].map((m) => m[0]).reverse().find((t) => t.includes("data-unplayable"));
    expect(wrap, "the dead card's wrapper").toBeDefined();
    expect(markup.slice(markup.indexOf(wrap!), markup.indexOf(`data-card-uid="${dead!.uid as unknown as number}"`))).not.toContain("<button");
    expect(wrap).toContain('data-tip="Dead Air"');
    // Regression (the first-timer, T7 r7, 2026-12-12): faded by opacity, its neighbour showed through it in a fan.
    expect(wrap).not.toMatch(/opacity:0?\.\d/);
    expect(wrap).toContain("grayscale");
    expect(tagsWith(markup, { "data-unplayable": "never" }).length).toBe(hand.filter((x) => x.name === "Dead Air").length);
    expect(faceOf(dead!, dead!.uid as unknown as number, o).glyph).toBe("lost");
    expect(faceOf(dead!, dead!.uid as unknown as number, o).glyph).not.toBe(faceOf(hand.find((h) => h.name === "Hello, Everybody!") ?? hand.find((h) => h.name !== "Dead Air")!, 1, o).glyph === "loud" ? "loud" : "x");
    // A card that frightens names its kind as the game does.
    const scare = hand.find((h) => h.name === "Surprise!");
    if (scare !== undefined) expect(faceOf(scare, 1, o).kind).toBe("scare");
    expect(KIND_WORD["attack"]).toBe("scare");
  });

  // Regression (the gate, T7 r2, 2026-12-11): a way in said whole in stacked captions, centred over the stage, covered the
  // thousand eyes', the Counting Man's and the Hall Monitor's intents at 1024 and 1280 wide.
  // Regression (the looker-screen, T7 r3, 2026-12-12): three captions stacked on his side covered his crown and his raised
  // hand at 1024 (3C, 7A). Where their rows clear every intent and his head, they stand across the window's top.
  it("stands the lines said over a fight across the top where their rows clear every intent and his head, else on his side clear of every intent, at every size of the grid", () => {
    const fights = script(null).frames.filter((f) => f.tags.some((t) => t.startsWith("case:")) && f.save !== null);
    let read = 0;
    let across = 0;
    const overlaps = (a: Rect, b: Rect) => !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
    for (const { name, box } of boxes)
      for (const f of fights) {
        const { model } = render(f.save as BeastState, box.size.w, box.size.h);
        const o = (model.shown ?? model.obs)!;
        const l = layoutOfModel(model, box, framedOf(DRESS, box, o));
        const things = l.figures.filter((p) => p.id !== HERO);
        const hero = l.figures.find((p) => p.id === HERO)!;
        const said = DRESS.captions?.(model) ?? [];
        if (things.length === 0 || said.length === 0) continue;
        const spot = captionSpot(l, l.figures, said);
        read++;
        if (spot.flexDirection === "row") {
          across++;
          const w = spot.width as number;
          captionRows(said, w).forEach((rw, i) => {
            const row = { x: (spot.left as number) + (w - rw) / 2, y: (spot.top as number) + i * (CAPTION_H + CAPTION_GAP), w: rw, h: CAPTION_H };
            for (const t of things) expect(overlaps(row, { x: t.intent.x - 60, y: t.intent.y - 34, w: 120, h: 34 }), `${f.id} at ${name}: row ${i} clear of ${t.id}'s intent`).toBe(false);
            expect(overlaps(row, { x: hero.feet.x - hero.height * 0.25, y: hero.feet.y - hero.height, w: hero.height * 0.5, h: hero.height * 0.25 }), `${f.id} at ${name}: row ${i} clear of his head`).toBe(false);
          });
        } else {
          expect(spot.alignItems, `${f.id} at ${name}: on his side`).toBe("flex-start");
          for (const t of things) expect((spot.left as number) + (spot.width as number), `${f.id} at ${name}: clear of ${t.id}`).toBeLessThanOrEqual(t.intent.x - CAPTION_CLEAR);
        }
        expect(spot.textWrap, `${f.id} at ${name}: balanced`).toBe("balance");
      }
    expect(read).toBeGreaterThan(100);
    expect(across).toBeGreaterThan(0);
  });

  // Regression (the first-timer, T7 r2, 2026-12-11; LN26): the fight read as "a game with a site's counters", not a video:
  // no timeline ran under the stage.
  it("runs the video's timeline along the hand's band, played as far as the room is caged, as dress with no words", () => {
    const s = example();
    const o = engine.observe(s) as BeastObs;
    const pen = o.turn!.pen;
    const enemies = o.screen.view === "encounter" ? o.screen.enemies.length : 0;
    const { markup } = render(s, 1440, 900);
    const line = tagsWith(markup, { "data-timeline": (pen.caught / Math.max(1, pen.caught + enemies)).toFixed(2) });
    expect(line).toHaveLength(1);
    expect(line[0]).toContain('data-dress="item"');
    expect(line[0]).toContain("pointer-events:none");
    // Regression (the looker-rules and the first-timer, T7 r3, 2026-12-12; LN26): round 2's 5 px line read as one more
    // counter. The picture darkens toward its foot as a player's does, the bar is as thick as a video's, and what the pen
    // holds is loaded ahead of what is caged.
    expect(TIMELINE_H).toBeGreaterThanOrEqual(10);
    const foot = tagsWith(markup, { "data-player-foot": "" });
    expect(foot).toHaveLength(1);
    expect(foot[0]).toContain('data-dress="item"');
    expect(foot[0]).toContain("linear-gradient");
    const held = exampleTurn1();
    const after = press(play(play(held, "Lean on It"), "Put Up Bars"), KEY.press("hold"));
    const t = (engine.observe(after) as BeastObs).turn!;
    const inside = t.pen.things.filter((x) => x.inside).length;
    expect(inside).toBeGreaterThan(0);
    const total = t.pen.caught + ((engine.observe(after).screen as { enemies: readonly unknown[] }).enemies.length);
    expect(tagsWith(render(after, 1440, 900).markup, { "data-timeline-held": (inside / total).toFixed(2) })).toHaveLength(1);
  });

  // Regression (the looker-screen, T7 r2, 2026-12-11): a Rest passed on the way into a fight healed 45 to 66 with no word on
  // any page; and the run page's "+13" stood white on cream at 1.15:1.
  it("says on the fight what a Rest passed on the way there healed, on its own chip of paper", () => {
    const store = storeOf(example());
    const page = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1440, 900) })));
    expect(page()).not.toContain("data-rested");
    store.send({ kind: "local", msg: { t: "rested", heal: 21 } });
    const markup = page();
    const note = tagsWith(markup, { "data-rested": "21" });
    expect(note).toHaveLength(1);
    expect(note[0]).toContain("background:var(--chip)");
  });

  // Regression (the looker-screen, T7 r2, 2026-12-11): with the bars at two digits and the pot, Everybody Back In or the
  // bursts up, the pen's row ran 303 to 339 px wide in its 294 px plate.
  it("draws a crowded pen's counts smaller and lets them take two rows, and a plain pen's in one row at full size", () => {
    const pen = (more: Partial<PenShown>): PenShown => ({ ...engine.observe(example()).turn!.pen, pot: 0, potNamed: false, hype: 0, hypeNamed: false, megaphone: false, chain: 0, still: false, cells: 0, burstsSoFar: 0, ...more });
    expect(penDense(pen({}), false)).toBe(false);
    expect(penDense(pen({ pot: 3 }), true)).toBe(true);
    expect(penDense(pen({ chain: 1, burstsSoFar: 2 }), false)).toBe(true);
    const drawn = (p: PenShown) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(example()) as unknown as Store<GameShape> }, createElement(PenPlate, { pen: p, plan: null, preview: null, spot: { x: 0, y: 0, w: 294, h: 46 } })));
    const crowded = drawn(pen({ pot: 4, chain: 1, burstsSoFar: 2, cells: 1 }));
    expect(crowded).toContain("data-pen-dense");
    expect(crowded).toContain("flex-wrap:wrap");
    expect(drawn(pen({}))).not.toContain("data-pen-dense");
  });

  // Regression (the looker-rules, T7 r5, 2026-12-12): under the Ceiling, with the pen short, the switch said "Door stays
  // open" and the disc's forecast was titled "End turn: hold the door", and the forecast did not say what walks out.
  it("titles the play disc with the door as its switch says it, and says what a short pen does and what walks out", () => {
    const t = engine.observe(example()).turn!;
    const plan = t.plans[t.door]!;
    expect(discTitle(null)).toBe("End turn");
    expect(discTitle({ ...t, menu: ["hold", "shut"] })).toBe(plan.name);
    expect(discTitle({ ...t, door: "hold", menu: ["hold"], plans: { ...t.plans, hold: { ...plan, name: "End turn: hold the door", bursts: false } }, pen: { ...t.pen, bursts: false } })).toBe("End turn: the door stays open");
    expect(discTitle({ ...t, door: "hold", menu: ["hold"], plans: { ...t.plans, hold: { ...plan, bursts: true } } })).toBe("End turn: the pen bursts");
    // Regression (the looker-screen, T7 r7, 2026-12-12): under the Ceiling the disc's title said "the door stays open"
    // and its own name "End turn: hold the door". The name is the title.
    const one = { ...t, door: "hold" as const, menu: ["hold" as const], plans: { ...t.plans, hold: { ...plan, name: "End turn: hold the door", bursts: false } }, pen: { ...t.pen, short: true, bursts: false } };
    expect(engine.name({ ...engine.observe(example()), turn: one }, KEY.press("hold"))).toBe("End turn: the door stays open");
    expect(engine.name({ ...engine.observe(example()), turn: one }, KEY.press("hold"))).toBe(discTitle(one));
    expect(discTitle({ ...one, plans: { ...one.plans, hold: { ...one.plans.hold, name: "End turn" } } })).toBe("End turn");
    const short = { ...t.pen, short: true, holds: 2, pushAtPress: 18 };
    const said = forecastLine({ ...plan, bursts: false, runs: [], held: [], caught: [] }, { ...short, walksOut: true }, () => "Hall Moth");
    expect(said).toContain("can't hold: a push of 18 against 2 bars");
    expect(said).toContain("walks out, back down to half its nerve");
    expect(forecastLine({ ...plan, bursts: false, runs: [], held: [], caught: [] }, { ...short, walksOut: false }, () => "Hall Moth")).not.toContain("walks out");
  });

  // Regression (the looker-screen, T7 r3, 2026-12-12): with Surprise! held and the pointer on a guard's figure, both
  // guards' plates drew the "→6" each would have if aimed at, and the pen's forecast did not move: only a plate's hover
  // said which thing was pointed at.
  it("makes a thing's figure, pointed at, the thing a held card shows its play on, as its plate is", () => {
    const f = { id: thingFigure(1), feet: { x: 400, y: 400 }, height: 200, plate: { x: 340, y: 410, w: 120, h: 50 }, intent: { x: 400, y: 190 } };
    const seen: boolean[] = [];
    const handlersOf = (actionKey: ActionKey | null) => {
      let el: { readonly props: Record<string, unknown> } | undefined;
      function Probe() {
        el = FigureTip({ f, title: "Night Guard", line: "Loose.", actionKey, onOver: (on) => seen.push(on) }) as unknown as typeof el;
        return null;
      }
      renderToStaticMarkup(createElement(Probe));
      const props = el!.props;
      return (actionKey === null ? props : (props["tip"] as Record<string, unknown>)) as { onPointerEnter: (e: unknown) => void; onPointerLeave: (e: unknown) => void };
    };
    const ev = { pointerType: "mouse", currentTarget: { isConnected: true, closest: () => null } };
    for (const key of ["play:3:e1" as ActionKey, null]) {
      seen.length = 0;
      const h = handlersOf(key);
      h.onPointerEnter(ev);
      h.onPointerLeave(ev);
      expect(seen).toEqual([true, false]);
    }
    tips.clear();
  });

  // Regression (the looker-screen, T7 r2, 2026-12-11): a card's forecast stayed on screen after the card was played by a
  // click or taken back, and came back with it when it was drawn again.
  it("ends a card's pointing when it leaves the hand, so its forecast goes with it", () => {
    expect(livePeek(12, [{ uid: 11 }, { uid: 12 }])).toBe(12);
    expect(livePeek(12, [{ uid: 11 }])).toBeNull();
    expect(livePeek(null, [{ uid: 11 }])).toBeNull();
  });

  // Regression (the first-timer, T7 r4, 2026-12-12): as the turn's cards went to the discard pile, their Loud chips
  // hung in the empty hand band, read as something left to play.
  it("hides a Loud chip drawn beside its card while the card flies", () => {
    expect(chipWhileFlying(true)).toEqual({ visibility: "hidden" });
    expect(chipWhileFlying(false)).toEqual({});
  });

  // Regression (the looker-screen, T7 r4, 2026-12-12): Surprise! held over empty floor drew →6 on all three plates.
  it("with an aimed card held and no thing pointed at, draws on each plate what the card does to it aimed elsewhere", () => {
    const plays = [1, 2, 3].map((t) => ({ key: `play:9:e${t}` as ActionKey, target: t }));
    const previews: Record<string, { things: Record<string, number> }> = {
      "play:9:e1": { things: { "1": 6, "2": 1, "3": 1 } },
      "play:9:e2": { things: { "1": 1, "2": 6, "3": 1 } },
      "play:9:e3": { things: { "1": 1, "2": 1, "3": 6 } },
    };
    const of = (k: ActionKey) => previews[k as string] ?? null;
    expect([1, 2, 3].map((u) => unpointed(plays, u, of))).toEqual([1, 1, 1]);
    // Alone in the room, the one thing is the one it is aimed at.
    expect(unpointed(plays.slice(0, 1), 1, of)).toBe(6);
  });

  // Regression (the lookers, T7 r4, 2026-12-12): at 1024 by 768 a hand of seven kept the turn's first places, and its
  // cards stayed nameless spines as the cards over them were played.
  it("shows a fanned card's face once the cards over it are played, its whole card or a narrow one, in its own place", () => {
    const slots = handSlots(8, 620);
    expect(slots.filter((r) => r.spine).length).toBeGreaterThan(5);
    const all = revealed(slots, slots.map(() => true));
    expect(all).toEqual(slots);
    // Two cards left, in the first and the fourth places: the first has the gap up to the fourth, the fourth the rest.
    const two = revealed(slots, slots.map((_, i) => i === 0 || i === 3));
    expect([two[0]!.spine, two[3]!.spine]).toEqual([false, false]);
    expect(two[0]!.w).toBeGreaterThanOrEqual(CARD_WHOLE_LEAST);
    expect(two[0]!.x + two[0]!.w).toBeLessThanOrEqual(two[3]!.x);
    expect(two[3]!.w).toBe(slots[3]!.w);
    expect(two.map((r) => r.x)).toEqual(slots.map((r) => r.x));
    // Its neighbour still there, a card stays a spine, whatever room the fan's step leaves (a whole fan is the shell's).
    expect(revealed(slots, slots.map((_, i) => i <= 1))[0]!.spine).toBe(true);
    const wide = handSlots(9, 1000);
    expect(revealed(wide, wide.map(() => true))).toEqual(wide);
  });

  // Regression (the looker-screen, T7 r4, 2026-12-12): the Surprise! that Read Me the Rules drew stood raised with both
  // plates forecasting its play, nothing held, until the pointer went over it and off again.
  it("as the hand changes, keeps a card's pointing only while the pointer is over it or the keyboard's focus is in it", () => {
    const el = (hover: boolean, focused: boolean) => ({ matches: (q: string) => q === ":hover" && hover, querySelector: (q: string) => (q === ":focus-visible" && focused ? ({} as Element) : null) });
    expect(stillPointed(el(true, false))).toBe(true);
    expect(stillPointed(el(false, true))).toBe(true);
    expect(stillPointed(el(false, false))).toBe(false);
    expect(stillPointed(undefined)).toBe(false);
  });

  // Regression (the first-timer, T7 r5, 2026-12-12): at 1024 by 768 with three things, Duck's "→10" on a plate at 14/10
  // with its "+4" ran off the plate's edge and read "→1".
  it("puts a held card's number in the past-nerve chip's place on a plate past its nerve", () => {
    const o = engine.observe(example());
    const enc = o.screen.view === "encounter" ? o.screen : null;
    const e = enc!.enemies[0]!;
    const line = o.turn!.pen.things.find((x) => x.uid === (e.uid as unknown as number))!;
    const t = { ...thingShown(e, o.turn!.pen, null), fright: e.maxHp + 4, panic: 4 };
    const plate = (preview: { readonly fright: number; readonly push: number; readonly runs: null } | null) =>
      renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(example()) as unknown as Store<GameShape> }, createElement(ThingPlate, { t, rect: { x: 0, y: 0, w: 160, h: 66 }, actionKey: null, preview: preview as never, press: null, says: null, louder: 0, calmer: "Duck", scare: 0, onOver: () => {} })));
    expect(plate(null)).toContain("data-danger-chip");
    const held = plate({ fright: e.maxHp, push: line.push, runs: null });
    expect(held).not.toContain("data-danger-chip");
    expect(held).toContain(`→${e.maxHp}`);
  });

  // Regression (the looker-screen, T7 r5, 2026-12-12): in the Tenant's burst the moth's plate held "7/8" with "+3", the
  // calm's nerve given back with the panic the burst had already taken.
  it("draws no Fright past its nerve on a thing the replay has given nerve back to", () => {
    const o = engine.observe(example());
    const enc = o.screen.view === "encounter" ? o.screen : null;
    const e = enc!.enemies[0]!;
    const pen = { ...o.turn!.pen, things: o.turn!.pen.things.map((x) => (x.uid === (e.uid as unknown as number) ? { ...x, panic: 3 } : x)) };
    const at = (hp: number) => thingShown(e, pen, { enemies: [{ ...e, hp }] } as never);
    expect([at(4).fright, at(4).panic]).toEqual([e.maxHp - 4, 0]);
    expect([at(0).fright, at(0).panic]).toEqual([e.maxHp + 3, 3]);
  });

  // Regression (the looker-screen, T7 r5, 2026-12-12): a held Rat Swarm's bars stood over a third of the swarm, and a held
  // moth's wings stood outside its bars.
  it("draws the held door as wide as the thing it holds reaches", () => {
    for (const k of ["rats", "moth", "chair"] as const) {
      const enemy = `beast_${k}`;
      const reach = sizeOf(enemy).reach;
      expect(heldDoorWidth(200, enemy), k).toBeGreaterThanOrEqual(Math.min(Math.round(200 * 1.4), Math.round(2 * reach * 200)));
    }
    expect(heldDoorWidth(200, "beast_rats")).toBeGreaterThan(Math.round(200 * 0.72));
  });

  // Regression (gfx:input tip-open at 1024 by 768, T7 r5, 2026-12-12): the sixth card dealt re-laid the row under a still
  // pointer, so a card slid in under it, and the hover stayed with the card that had stood there.
  it("lays the hand's row, while a turn's hand is dealt, for the hand it is dealt to", () => {
    const o = engine.observe(example());
    const enc = o.screen.view === "encounter" ? o.screen : null;
    expect(dealtTo(o, enc!.turn)).toBe(enc!.hand.length);
    expect(dealtTo(o, enc!.turn + 1)).toBe(0);
    expect(dealtTo(null, 1)).toBe(0);
  });

  // Regression (the looker-screen, T7 r5, 2026-12-12): Steel Bars, dealt under where the plan's stop had been, stood raised
  // with its forecast after the pointer moved away twice: its enter came, and its leave never did.
  it("reads a pointed card again at each move of the pointer, and ends the pointing once the pointer is off it", () => {
    const win = new EventTarget();
    let over = true;
    let cleared = 0;
    const queued: (() => void)[] = [];
    const stop = watchPointed(win, () => over, () => cleared++, (f) => (queued.push(f), () => void queued.splice(queued.indexOf(f), 1)));
    win.dispatchEvent(new Event("pointermove"));
    queued.splice(0).forEach((f) => f());
    expect(cleared).toBe(0);
    over = false;
    win.dispatchEvent(new Event("pointermove"));
    queued.splice(0).forEach((f) => f());
    expect(cleared).toBe(1);
    stop();
    win.dispatchEvent(new Event("pointermove"));
    expect(queued).toEqual([]);
  });

  // Regression (the first-timer, T7 r2, 2026-12-11): with a thing held in the pen, every loose thing took a Fright at the
  // next turn's start and ran in at the next press, and no word on the screen said why.
  it("says on the forecast and the hold's tooltip that what is in the pen scares every loose thing at the next turn", () => {
    const held = script(null).frames.flatMap((f) => {
      if (f.save === null) return [];
      const o = engine.observe(f.save as BeastState);
      return o.turn !== null && o.turn.pen.scareNext > 0 && o.turn.plans.hold !== undefined ? [o] : [];
    });
    expect(held.length).toBeGreaterThan(0);
    for (const o of held) {
      const t = o.turn!;
      const plan = t.plans.hold!;
      const line = forecastLine(plan, t.pen, () => "a thing");
      if (!plan.clears && !plan.bursts) expect(line).toContain(`every loose thing takes ${t.pen.scareNext} Fright`);
      expect(doorTip("hold", t.pen).line).toContain(`every loose thing takes ${t.pen.scareNext} Fright`);
      expect(doorTip("shut", t.pen).line).not.toContain("scares the rest");
    }
    expect(scareLine({ scareNext: 0 })).toBeNull();
  });

  // Regression (the first-timer, T7 r2, 2026-12-11): with every thing in the pen, Surprise! said Dead Air's "This card
  // can't be played. It does nothing in your hand.", though it only lacked a loose thing to aim at that turn.
  it("says a card with nothing to aim at can't be played right now, and keeps never for junk", () => {
    expect(deadLine({ type: "junk", why: "Junk cannot be played" })).toEqual({ never: true, line: "This card can't be played. It does nothing in your hand." });
    expect(deadLine({ type: "attack", why: "it needs a target, and none can be aimed at now" })).toEqual({ never: false, line: "Nothing is loose to aim it at right now." });
    expect(deadLine({ type: "attack", why: "it targets an enemy and none is on the board" }).never).toBe(false);
    expect(deadLine({ type: "skill", why: "you have played 9 cards this turn" })).toEqual({ never: false, line: "You can't play another card this turn." });
    expect(deadLine({ type: "skill", why: null }).line).not.toMatch(/does nothing in your hand/);
  });

  // Regression (the first-timer, T7 r2, 2026-12-11): Read Me the Rules (draw 2, no Loud) and Megaphone wore Hello,
  // Everybody!'s speaker, and side by side in the hand read as the same kind of card.
  it("gives a card that draws, and each power, a face glyph of its own, the speaker kept for noise alone", () => {
    const glyph = (k: KindKey) => cardGlyph(null, { card: kindId(k) as CardId, tier: 0 });
    expect(glyph("hello")).toBe("loud");
    expect(glyph("read_rules")).toBe("draw");
    expect(glyph("megaphone")).toBe("megaphone");
    expect(glyph("pile_in")).toBe("chain");
  });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): a moth's hit went 5, 3, 6 and 10 while its tooltip only ever said
  // "Batter: it hits you for 10.": the screen never said that Shaken softens a hit and a burst riles it.
  it("says on a hit's chip why it lands at its number: Shaken softer, Riled harder by then", () => {
    const seen = new Set<string>();
    for (const s of [frameSave("burst-forecast"), exampleTurn1(), example()]) {
      const o = engine.observe(s) as BeastObs;
      const enc = o.screen.view === "encounter" ? o.screen : null;
      for (const e of enc?.enemies ?? []) {
        const hit = e.intent?.parts.find((p) => p.part === "hit");
        if (hit === undefined || hit.part !== "hit") continue;
        const chips = intentOf(e, null)!.chips;
        const tip = chips.find((c) => c.glyph === "hit")!.tip;
        for (const b of hit.byThen.filter((x) => x.on === "it" && x.stacks > 0)) {
          const name = statusName(b.status as string);
          seen.add(name);
          expect(tip, `${e.name}: ${tip}`).toContain(name);
        }
      }
    }
    expect([...seen].sort()).toEqual(expect.arrayContaining(["Riled"]));
    expect(hitWhy([{ status: "shaken", on: "it", stacks: 1 }])).toBe("Its Fright is at half its nerve, so it will be Shaken by then, and that takes a quarter off.");
    // Riled is said with its cause, the burst (the first-timer, T7 r2); a Shaken chip under it now is a reason too (the
    // lookers, T7 r2: "it hits you for 5" beside a Shaken chip said nothing of why).
    expect(hitWhy([{ status: "riled", on: "it", stacks: 3 }])).toBe("The pen bursts when you end the turn and it gets out Riled 3, and that adds 3 to each hit.");
    expect(hitWhy([], { shaken: 1 })).toBe("It's Shaken, and that takes a quarter off.");
    expect(hitWhy([{ status: "riled", on: "it", stacks: 5 }], { shaken: 1 })).toBe("It's Shaken, and that takes a quarter off. The pen bursts when you end the turn and it gets out Riled 5, and that adds 5 to each hit.");
    // Regression (the first-timer, T7 r3, 2026-12-12): "Patrol: it hits you for 21. ... it gets out Riled 14: each hit
    // lands 14 harder." read as 35. The number is said as the whole of it, and each reason as what it counts.
    const patrol = intentOf({ intentHidden: false, statuses: { shaken: 1 }, intent: { name: "Patrol", text: "", hesitate: false, parts: [{ part: "hit", perHit: 21, hits: 1, byThen: [{ status: "riled", on: "it", stacks: 14 }] }] } } as unknown as Parameters<typeof intentOf>[0], null)!;
    expect(patrol.chips[0]!.tip).toBe("Patrol: it hits you for 21 in all. It's Shaken, and that takes a quarter off. The pen bursts when you end the turn and it gets out Riled 14, and that adds 14 to each hit.");
    expect(hitWhy([], { shaken: 0 })).toBe("");
    // Regression (the looker-rules, T7 r4, 2026-12-12): "it hits you 2 times, for 2 each in all".
    const twice = intentOf({ intentHidden: false, statuses: { shaken: 1 }, intent: { name: "Gnaw", text: "", hesitate: false, parts: [{ part: "hit", perHit: 2, hits: 2, byThen: [] }] } } as unknown as Parameters<typeof intentOf>[0], null)!;
    expect(twice.chips[0]!.tip).toBe("Gnaw: it hits you 2 times, for 2 each: 4 in all. It's Shaken, and that takes a quarter off.");
    // Regression (the looker-rules, T7 r3, 2026-12-12): "Ready or Not: it gives itself 2 Counted." said nothing of what
    // Counted does. A status given is said with its note.
    const ready = intentOf({ intentHidden: undefined, intent: { name: "Ready or Not", text: "", hesitate: false, parts: [{ part: "status", status: COUNTED, on: "self", stacks: 2 }] } } as unknown as Parameters<typeof intentOf>[0], null)!;
    expect(ready.chips[0]!.tip).toBe("Ready or Not: it gives itself 2 Counted. Counted: every hit lands harder by the count, which never comes down.");
    expect(hitWhy([{ status: "riled", on: "you", stacks: 3 }])).toBe("");
    // The burst count says what the next burst costs, by the pen's rule (port.ts `rile`: half a hit more each burst).
    expect(burstCostLine(1)).toMatch(/Next time, each of them hits twice as hard\.$/);
    expect(burstCostLine(2)).toMatch(/two and a half times as hard\.$/);
    expect(burstCostLine(3)).toMatch(/three times as hard\.$/);
  });

  // Regression (the looker-rules, T7 r1 p1, 2026-12-11): "Night Guard and Night Guard run into the pen".
  it("names things of one name once, counted, in what the press will do", () => {
    expect(namesSaid(["Night Guard", "Night Guard"])).toBe("both Night Guards");
    // Some of several alike (the looker-rules, T7 r2): which of two moths was not said.
    expect(namesSaid(["Hall Moth"], new Map([["Hall Moth", 2]]))).toBe("one of the Hall Moths");
    expect(namesSaid(["Hall Moth", "Hall Moth"], new Map([["Hall Moth", 2]]))).toBe("both Hall Moths");
    expect(namesSaid(["Night Guard", "Night Guard"], new Map([["Night Guard", 3]]))).toBe("two of the Night Guards");
    expect(namesSaid(["Night Guard", "Hall Moth", "Night Guard"])).toBe("two Night Guards and the Hall Moth");
    expect(namesSaid(["Drain Hands", "Drain Hands"])).toBe("both Drain Hands");
    // Regression (the looker-screen, T7 r6, 2026-12-12): "Office Chair and two Hall Moths run into the pen".
    expect(namesSaid(["Hall Moth", "Office Chair"])).toBe("the Hall Moth and the Office Chair");
    expect(namesSaid(["Office Chair", "Hall Moth", "Hall Moth"], new Map([["Office Chair", 1], ["Hall Moth", 2]]))).toBe("the Office Chair and two Hall Moths");
    // Regression (all three lookers, T7 r7, 2026-12-12): "The The Counting Man runs into the pen."
    expect(namesSaid(["The Counting Man"])).toBe("the Counting Man");
    expect(namesSaid(["Hall Moth", "Hall Moth", "The Counting Man"])).toBe("two Hall Moths and the Counting Man");
    expect(namesSaid(["The Hall Monitor", "The Hall Monitor"])).toBe("both Hall Monitors");
    const plan = { runs: [1, 2], lured: [], held: [], caught: [], locks: false, bursts: false, clears: false, door: "hold", hits: { total: 0, afterBlock: 0, unknown: false }, dare: { won: [], lost: [], owed: [] } } as unknown as Parameters<typeof forecastLine>[0];
    expect(forecastLine({ ...plan, runs: [1], caught: [2] } as typeof plan, { bars: 10, holds: 10, pushAtPress: 8, short: false, forcedShut: false }, (u) => (u === 1 ? "The Counting Man" : "The Hall Monitor"))).toMatch(/^The Counting Man runs into the pen\..*The door shuts on the Hall Monitor\./);
    expect(forecastLine(plan, { bars: 10, holds: 10, pushAtPress: 8, short: false, forcedShut: false }, () => "Night Guard")).toMatch(/^Both Night Guards run into the pen\./);
    // Regression (the owner, T7 r4, 2026-12-12; LN156 (3)): the forecast of a burst said "everything in it gets out" and
    // not what the burst leaves: the bars at none, and what gets out back down to half its nerve.
    const burst = forecastLine({ ...plan, bursts: true } as typeof plan, { bars: 8, holds: 8, pushAtPress: 9, short: false, forcedShut: false }, () => "Hall Moth");
    expect(burst).toMatch(/The pen breaks open: a push of 9 against 8 bars\. The bars go to none, and everything in it gets out riled, back down to half its nerve\./);
    // Regression (the looker-screen and the first-timer, T7 r6, 2026-12-12): with one moth held and two at 7 of 8, the
    // hold's forecast said only "every loose thing takes 1 Fright"; the scare took both to their nerve, they ran in at the
    // next press, and the pen burst. The forecast names them, and each plate says it.
    const line = (uid: number, inside: boolean, frightAtRun: number) => ({ uid, name: "Hall Moth", cls: "safe", nerve: 8, fright: frightAtRun, panic: 0, strain: 6, took: 0, push: 6, inside, runs: null, frightAtRun, hidden: false, rattle: 1, porter: false }) as unknown as ThingLine;
    const held = { ...plan, runs: [], held: [1] } as typeof plan;
    const pen = { bars: 14, holds: 14, pushAtPress: 6, short: false, forcedShut: false, scareNext: 1, things: [line(1, true, 12), line(2, false, 7), line(3, false, 7)] };
    expect(scaredIn(pen, held).map((x) => x.uid)).toEqual([2, 3]);
    expect(forecastLine(held, pen, () => "Hall Moth", new Map([["Hall Moth", 3]]))).toContain("every loose thing takes 1 Fright. That takes two of the Hall Moths to their nerve, so they run in when you end that turn.");
    expect(forecastLine(held, { ...pen, things: [line(1, true, 12), line(2, false, 7), line(3, false, 3)] }, () => "Hall Moth", new Map([["Hall Moth", 3]]))).toContain("That takes one of the Hall Moths to its nerve, so it runs in when you end that turn.");
    expect(forecastLine(held, { ...pen, things: [line(1, true, 12), line(2, false, 3)] }, () => "Hall Moth")).not.toContain("to their nerve");
    // Regression (the first-timer, T7 r7, 2026-12-12): the hold named the moths the scare sends in, but the bars stood
    // "against a push of 9"; with them the next press pushed 21 against 20 and burst.
    const ahead = { ...pen, barsNext: 13, pushNext: 6, cutNext: 0, rattleNext: 1 };
    expect(pushOnceScared(ahead, held)).toBe(18);
    expect(pushOnceScared({ ...ahead, things: [line(1, true, 12), line(2, false, 7), line(3, false, 8)] }, held)).toBe(12);
    expect(forecastLine(held, ahead, () => "Hall Moth", new Map([["Hall Moth", 3]]))).toContain("so they run in when you end that turn, and the pen pushes 18 against 13 bars: enough to burst it, unless you put up more bars first.");
    expect(nextTurnLine(ahead as unknown as Parameters<typeof nextTurnLine>[0], held)).toBe("If you hold the door, 13 bars will stand at your next turn (1 rattled off, with a day chalked for each), against a push of 6, and 18 once the things the pen scares run in, enough to burst it.");
    expect(nextTurnLine(ahead as unknown as Parameters<typeof nextTurnLine>[0], null)).toMatch(/against a push of 6\.$/);
    expect(frightLine({ fright: 7, nerve: 8, panic: 0, stand: "loose" }, 0, "Duck", 1)).toBe("Fright 7 out of 8. At 8 it runs into the pen. At your next turn, what's in the pen scares it 1 more, to 8, so it runs in when you end that turn.");
    expect(frightLine({ fright: 3, nerve: 8, panic: 0, stand: "loose" }, 0, "Duck", 1)).toMatch(/scares it 1 more\.$/);
    expect(frightLine({ fright: 7, nerve: 8, panic: 0, stand: "held" }, 0, "Duck", 1)).not.toMatch(/scares it/);
    // Regression (the looker-rules, T7 r7, 2026-12-12): a held moth's plate said "At 8 it runs into the pen".
    expect(frightLine({ fright: 8, nerve: 8, panic: 0, stand: "held" }, 0, "Duck", 1)).toBe("Fright 8 out of 8. It's in the pen, behind the door.");
    // Regression (the looker-screen, T7 r7, 2026-12-12): a moth 4 past its nerve, running in, said "Frighten it to its nerve".
    expect(figureLine({ stand: "loose", line: line(2, false, 12) })).toBe("Loose. Frighten it to its nerve and it runs into the pen.");
    expect(figureLine({ stand: "loose", line: { ...line(2, false, 12), runs: "frightened" } })).toBe("Loose. It runs into the pen when you end the turn.");
    expect(figureLine({ stand: "held", line: line(2, true, 8) })).toMatch(/^Behind the door, held\./);
    // Regression (the looker-screen, T7 r6, 2026-12-12): at 10 health END TURN said only "Then they hit you for 24.", and
    // the press ended the run.
    const hits = { ...plan, runs: [], hits: { total: 24, afterBlock: 24, unknown: false } } as typeof plan;
    expect(forecastLine(hits, { bars: 0, holds: 0, pushAtPress: 0, short: false, forcedShut: false }, () => "Hall Moth", new Map(), false, undefined, null, 10)).toMatch(/Then they hit you for 24\. That takes all your health, and the run ends\./);
    expect(forecastLine(hits, { bars: 0, holds: 0, pushAtPress: 0, short: false, forcedShut: false }, () => "Hall Moth", new Map(), false, undefined, null, 30)).not.toMatch(/run ends/);
  });

  // Regression (the first-timer and the looker-screen, T7 r3, 2026-12-12): END TURN said "they hit you for 21, and 11 gets
  // past your Block", and two dares lost at that press took 17 more; on 7A it said "That clears the room." and clearing
  // the room lost a dare, its forfeit owed at the next fight.
  it("says on the play disc what the press does to the dares: each forfeit a lost one lands, and one owed as the room clears", () => {
    let s = enter("moths", EXAMPLE_SEED, [...STARTER, "last_to_leave", "bet_i_can"]);
    s = play(s, "Last to Leave");
    s = press(s, KEY.press("hold"));
    const o = engine.observe(s) as BeastObs;
    const t = o.turn!;
    expect(t.dare.open.length).toBe(1);
    const open = t.dare.open[0]!;
    expect(open.turns).toBe(0);
    const plan = t.plans.hold!;
    expect(plan.dare.lost).toEqual([open.forfeit]);
    const enc = o.screen.view === "encounter" ? o.screen : null;
    const names = new Map((enc?.enemies ?? []).map((e) => [e.uid as unknown as number, e.name]));
    const said = pressLine({ ...t, door: "hold" }, t.pen, (u) => names.get(u) ?? "a thing");
    expect(said).toContain(`You lose the dare: a forfeit of ${open.forfeit} health lands at the start of your next turn.`);
    // As the room clears, owed at the next fight; two forfeits said as two; a won dare's pay; the Stunt Mat's.
    expect(dareSaid({ won: [], lost: [], owed: [7] })).toEqual(["Clearing the room loses the dare: a forfeit of 7 health is owed at your next fight."]);
    // Regression (the first-timer, T7 r6, 2026-12-12): with the Mat, "a forfeit of 10 health lands ... The Stunt Mat takes
    // the first." and nothing was lost: what the Mat takes is said first, and what is left after it.
    expect(dareSaid({ won: [], lost: [7, 10], owed: [] }, true)).toEqual(["You lose two dares: the Stunt Mat takes the first forfeit, and 10 health lands at the start of your next turn."]);
    expect(dareSaid({ won: [], lost: [10], owed: [] }, true)).toEqual(["You lose the dare, but the Stunt Mat takes its forfeit of 10 health."]);
    expect(dareSaid({ won: [10], lost: [], owed: [] })).toEqual(["You win the dare: 10 prize money."]);
  });

  // Regression (the looker-rules and the first-timer, T7 r5, 2026-12-12): with the Stunt Mat held the chip said "You lose
  // 7 health" and the forecast "a forfeit of 7 health is owed at your next fight"; on the run's last fight it named a
  // next fight that does not exist.
  // Regression (the looker-rules, T7 r5, 2026-12-12): a press that shut the door on two moths met I Bet I Can, and the
  // forecast said nothing of the dare.
  it("says a press meets an open dare due next turn when the door it shuts catches as many as the bet", () => {
    const d = { bet: 2, forfeit: 7, pays: 10, turns: 1, met: false };
    expect(metSaid([d], "gold", { caught: [1, 2], clears: false })).toBe("That meets the dare: you get 10 prize money at the end of next turn.");
    expect(metSaid([d], "gold", { caught: [1], clears: false })).toBeNull();
    expect(metSaid([{ ...d, met: true }], "gold", { caught: [1, 2], clears: false })).toBeNull();
    expect(metSaid([{ ...d, turns: 0 }], "gold", { caught: [1, 2], clears: false })).toBeNull();
    expect(metSaid([d], "gold", { caught: [1, 2], clears: true })).toBeNull();
  });

  it("says what a forfeit costs as the rules land it: the Stunt Mat takes the first each fight, and the last fight owes none", () => {
    expect(dareSaid({ won: [], lost: [], owed: [7] }, false, { matHeld: true, ahead: true })).toEqual(["Clearing the room loses the dare, but the Stunt Mat takes its forfeit of 7 health at your next fight."]);
    expect(dareSaid({ won: [], lost: [], owed: [7, 9] }, false, { matHeld: true, ahead: true })).toEqual(["Clearing the room loses two dares: at your next fight the Stunt Mat takes the first forfeit, and you pay 9 health."]);
    expect(dareSaid({ won: [], lost: [], owed: [7] }, false, { matHeld: false, ahead: false })).toEqual(["Clearing the room loses the dare, but the run ends with this fight, so no forfeit is paid."]);
    const d = { bet: 2, forfeit: 7, pays: 10, turns: 1, met: false };
    expect(dareLine(d, "gold", 1, true).line).toMatch(/The Stunt Mat takes the first forfeit each fight\.$/);
    expect(dareLine(d, "gold", 2, false).line).toMatch(/The Stunt Mat takes the first forfeit each fight\.$/);
    expect(dareLine(d, "gold", 2, null).line).not.toContain("Stunt Mat");
  });

  // Regression (the looker-rules, T7 r3, 2026-12-12): with nothing in the pen the disc was named "End turn: hold the
  // door" while the pen said "Door stays open": one setting with two names, and nothing to hold.
  // Regression (the first-timer, T7 r3, 2026-12-12): I Bet I Can ("shut the door on two") was taken in a room of one, and
  // nothing said it could not be won; its forfeit landed at the next fight.
  it("marks a dare card whose bet the room can no longer meet, and an open dare the room can no longer meet", () => {
    // The Tenant's room: one moth (content/fights.ts).
    const tenant = PIECES.find((x) => x.things.length === 1)!;
    const inner = newRun(game, { seed: seed(EXAMPLE_SEED), difficulty: "regular", deck: [...STARTER, "bet_i_can", "bet_i_can", "bet_i_can", "bet_i_can", "bet_i_can", "bet_i_can"].map((k) => ({ card: kindId(k as KindKey) as CardId, upgraded: false, tier: 0 })) });
    if (inner.run.map !== undefined) delete inner.run.map.scenes;
    startEncounter({ game: gameForRun(game, inner.run), state: inner, log: createLog(false) }, { caseId: pieceCaseId(tenant), soured: false, street: null });
    const s: BeastState = { inner, door: "hold" };
    const o = engine.observe(s);
    const hand = o.screen.view === "encounter" ? o.screen.hand : [];
    const bets = hand.filter((h) => betOf(o, h) === 2);
    expect(bets.length).toBeGreaterThan(0);
    const { markup } = render(s, 1440, 900);
    expect(tagsWith(markup, { "data-dare-no-win": "2" }).length).toBe(bets.length);
    // In a room of two, nothing is marked.
    const two = render(enter("moths", EXAMPLE_SEED, [...STARTER, "bet_i_can", "bet_i_can", "bet_i_can", "bet_i_can", "bet_i_can", "bet_i_can"]), 1440, 900).markup;
    expect(two).not.toContain("data-dare-no-win");
    expect(dareLine({ bet: 2, forfeit: 7, pays: 10, turns: 1, met: false }, "gold", 1)).toEqual({ title: "Dare: shut the door on two", line: "Only one thing is left in the room, so this dare can't be won. You lose 7 health when it ends." });
    expect(dareLine({ bet: 2, forfeit: 7, pays: 10, turns: 1, met: false }, "gold", 2).line).toMatch(/^Do it/);
    // Regression (the looker-rules, T7 r4, 2026-12-12): a dare of one met by a door shut on two said "on one".
    expect(dareLine({ bet: 1, forfeit: 7, pays: 10, turns: 0, met: true }, "gold").line).toMatch(/^You shut the door on one or more\./);
  });

  // Regression (the first-timer, T7 r3, 2026-12-12): a forfeit owed from a dare lost as a room cleared landed at the next
  // fight's first turn, 55 health became 48, and nothing on the screen said why.
  it("says by his plate, on a fight's first turn, the forfeit owed from the last fight that landed as it began", () => {
    const inner = newRun(game, { seed: seed(EXAMPLE_SEED), difficulty: "regular", deck: STARTER.map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 })) });
    if (inner.run.map !== undefined) delete inner.run.map.scenes;
    inner.run.mech = { ...(inner.run.mech ?? {}), [DARE]: { owed: [7] } };
    startEncounter({ game: gameForRun(game, inner.run), state: inner, log: createLog(false) }, { caseId: fightId("moths"), soured: false, street: null });
    const s: BeastState = { inner, door: "hold" };
    const o = engine.observe(s) as BeastObs;
    expect(o.owed).toEqual([7]);
    expect(o.run.hp).toBe(o.run.maxHp - 7);
    const { markup } = render(s, 1440, 900);
    expect(tagsWith(markup, { "data-forfeit-landed": "7" })).toHaveLength(1);
    expect(forfeitLanded(o, 1)!.line).toBe("The forfeit of the dare you lost last fight landed as this fight began: 7 health.");
    expect(forfeitLanded(o, 2)).toBeNull();
    expect(forfeitLanded({ ...o, owed: [] }, 1)).toBeNull();
    // Regression (the looker-screen, T7 r6, 2026-12-12): with the Stunt Mat taking the one owed, the chip read "−0".
    const mat = JSON.parse(JSON.stringify(inner)) as typeof inner;
    mat.run.relics = [...mat.run.relics, trophyId("stunt_mat")];
    const sm: BeastState = { inner: mat, door: "hold" };
    const om = engine.observe(sm) as BeastObs;
    if (om.turn?.dare.mat === false) {
      expect(forfeitLanded(om, 1)!.n).toBe(0);
      const chip = render(sm, 1440, 900).markup.split('data-forfeit-landed="0"')[1]!.split("</span></span>")[0]!;
      expect(chip.replace(/<[^>]+>/g, "")).not.toContain("−0");
    }
    expect(renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(example()) as unknown as Store<GameShape> }, createElement(ForfeitNote, { landed: { n: 0, line: "The Stunt Mat took it." } }))).replace(/<[^>]+>/g, "")).not.toContain("−0");
  });

  it("names the press plain End turn when nothing is in the pen or running in, and by the door once something is", () => {
    const t0 = (engine.observe(example()) as BeastObs).turn!;
    expect(t0.pen.things.some((x) => x.inside)).toBe(false);
    expect(t0.plans.hold!.runs).toEqual([]);
    expect(t0.plans.hold!.name).toBe("End turn");
    const t1 = (engine.observe(exampleTurn1()) as BeastObs).turn!;
    expect(t1.plans.hold!.runs.length).toBeGreaterThan(0);
    expect(t1.plans.hold!.name).toBe("End turn: hold the door");
  });

  it("says End turn on the play disc and names it by what the press will do", () => {
    const s = exampleTurn1();
    const { markup } = render(s, 1024, 768);
    const t = (engine.observe(s) as BeastObs).turn!;
    const disc = tagsWith(markup, { "data-control": CONTROL.endTurn });
    expect(disc).toHaveLength(1);
    expect(disc[0]).toContain(`data-action-key="${KEY.press(t.door)}"`);
    expect(disc[0]).toContain(`aria-label="${html(t.plans[t.door]!.name)}"`);
    const after = markup.split(disc[0]!)[1]!.split("</button>")[0]!;
    expect(after).toContain(">END TURN<");
    // The joke stands by the disc and outside it (LN27).
    expect(after).not.toContain("data-dress");
    expect(markup).toContain('data-region="by-end-turn"');
  });

  // Regression (the looker-screen, T7 r1 p1, 2026-12-11): pressed and left under the pointer, the play disc's tooltip
  // said the next turn's forecast ("Then they hit you for 23") while the screen still played this turn's hits.
  it("names the play disc by the turn the page shows while the press plays out, not the next one", () => {
    const s = exampleTurn1();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "normal" });
    store.loadFixture(s);
    const before = (engine.observe(s) as BeastObs).turn!;
    store.send({ kind: "act", key: KEY.press(before.door) as ActionKey });
    const m = store.getSnapshot().model as Model;
    const shown = (m.shown as BeastObs | null)?.turn ?? null;
    const now = (m.obs as BeastObs | null)?.turn ?? null;
    expect(now, "the press has a next turn").not.toBeNull();
    expect(shown, "the page still shows the pressed turn").not.toBeNull();
    const name = () => "a thing";
    const shownLine = pressLine(shown, shown!.pen, name);
    expect(shownLine).not.toBe(pressLine(now, now!.pen, name));
    expect(discTurn(m)).toBe(shown);
    expect(pressLine(discTurn(m), shown!.pen, name)).toBe(shownLine);
  });

  it("draws the door's two settings once two are offered, the one in force taking nothing", () => {
    const { markup } = render(exampleTurn1(), 1024, 768);
    expect(tagsWith(markup, { "data-door": "hold", "data-door-set": "" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-door": "shut", "data-action-key": KEY.door("shut") })).toHaveLength(1);
  });

  it("draws one setting plain, with its reason behind a hover, when one is offered", () => {
    // Nothing is in the pen or running in at the fight's start.
    const s = example();
    const { markup } = render(s, 1024, 768);
    const t = (engine.observe(s) as BeastObs).turn!;
    expect(t.menu).toEqual(["hold"]);
    const one = tagsWith(markup, { "data-door": "hold", "data-door-set": "" });
    expect(one).toHaveLength(1);
    expect(one[0]).toContain(html(oneDoorWhy("hold", t.pen, t.plans.hold ?? null)));
    // Said as a state, never as an order a button would give (the looker-screen, T7 r1 p1, 2026-12-11: a lone "Hold
    // door" read as a button that did nothing).
    expect(markup.split(one[0]!)[1]!.split('data-region="')[0]).toContain(`>${ONE_DOOR_WORD.hold}<`);
    expect(markup.split(one[0]!)[1]!.split('data-region="')[0]).not.toContain(">Hold door<");
    // Regression (the looker-rules, T7 r4, 2026-12-12): its tooltip was titled "Hold the door" over "Door stays open",
    // and over a press that bursts the pen it still said the door stays open.
    expect(one[0]).not.toContain("Hold the door");
    expect(oneDoorWord("hold", true)).toEqual({ words: "Pen will burst", glyph: "burst" });
    expect(oneDoorWord("hold", false).words).toBe(ONE_DOOR_WORD.hold);
  });

  it("marks the moth that will run in at the press, and says so on the disc's hover", () => {
    const s = exampleTurn1();
    const { markup } = render(s, 1024, 768);
    const [, moth] = things(s);
    const plate = markup.split(`data-plate-of="${thingFigure(moth)}"`)[1]!.split('data-plate-of="')[0]!;
    expect(plate).toContain('data-press-tick="runs"');
    const t = (engine.observe(s) as BeastObs).turn!;
    expect(forecastLine(t.plans.hold!, t.pen, () => "the moth")).toMatch(/runs into the pen/);
  });

  // Regression (the looker-screen, T7 r3, 2026-12-12): with Indoor Voice held, a moth at 7 of 8 wore the runs-in mark while
  // its plate said "At 8 it runs into the pen", and Drain Hands at 14 of 10 pushed 12 while its tip said "7 for its kind,
  // 4 more": the Fright Indoor Voice lands on every loose thing as the turn ends was on the forecast alone.
  it("says on a thing's plate and push the Fright Indoor Voice lands as the turn ends, so its numbers add up to the press's", () => {
    const inner = cloneState(encounterState(game, { caseId: fightId("moths"), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: [trophyId("indoor")], flags: [], hp: 70 }, 4));
    let s: BeastState = { inner, door: "hold" };
    const pen0 = (engine.observe(s) as BeastObs).turn!.pen;
    expect(pen0.louder).toBe(0);
    const o0 = engine.observe(s);
    const first = engine.legal(o0).find((l) => l.action.t === "play")!;
    s = press(s, first.key);
    expect((engine.observe(s) as BeastObs).turn!.pen.louder).toBe(1);
    expect(frightLine({ fright: 7, nerve: 8, panic: 0, stand: "loose" }, 1, "Duck")).toBe("Fright 7 out of 8. At 8 it runs into the pen. As you end the turn, Indoor Voice frightens it 1 more, to 8, so it runs into the pen.");
    expect(frightLine({ fright: 3, nerve: 8, panic: 0, stand: "loose" }, 1, "Duck")).toMatch(/Indoor Voice frightens it 1 more\.$/);
    expect(frightLine({ fright: 3, nerve: 8, panic: 0, stand: "held" }, 1, "Duck")).not.toMatch(/Indoor Voice/);
    expect(frightLine({ fright: 3, nerve: 8, panic: 0, stand: "loose" }, 0, "Duck")).toBe("Fright 3 out of 8. At 8 it runs into the pen.");
    // Regression (the owner, T7 r4, 2026-12-12; LN153): nothing on the screen offered a way to deal with a thing
    // frightened past its nerve. Its plate names Duck, which calms it back down, loose or behind the door.
    expect(frightLine({ fright: 44, nerve: 34, panic: 10, stand: "loose" }, 0, "Duck")).toBe("Fright 44 out of 34: it's 10 past its nerve, and pushes that much harder in the pen. Duck calms it back down to its nerve.");
    expect(frightLine({ fright: 44, nerve: 34, panic: 10, stand: "held" }, 0, "Duck")).toMatch(/Duck calms it back down to its nerve\.$/);
    expect(frightLine({ fright: 34, nerve: 34, panic: 0, stand: "loose" }, 0, "Duck")).not.toMatch(/Duck/);
    // Regression (the looker-rules, T7 r6, 2026-12-12): with Duck taken out at Nan's hatch, every plate past its nerve
    // still named it. The plate names the deck's own card that calms, and none when the deck holds none.
    expect(calmerIn(STARTER.map((k) => ({ card: kindId(k) as string })))).toBe("Duck");
    expect(calmerIn(STARTER.filter((k) => k !== "duck").map((k) => ({ card: kindId(k) as string })))).toBeNull();
    expect(frightLine({ fright: 44, nerve: 34, panic: 10, stand: "loose" }, 0, calmerIn(STARTER.filter((k) => k !== "duck").map((k) => ({ card: kindId(k) as string }))))).not.toMatch(/Duck/);
    const hands = { inside: false, runs: "frightened", push: 12, strain: 7, panic: 4, took: 0, rattle: 1 } as unknown as Parameters<typeof classLine>[0];
    expect(classLine(hands, 1)).toContain("That's 7 for its kind, 4 more for being frightened past its nerve, and 1 more from Indoor Voice as you end the turn.");
    expect(classLine({ ...hands, push: 11 } as typeof hands, 0)).not.toContain("Indoor Voice");
    // Regression (the first-timer, T7 r7, 2026-12-12): the chip's tip was titled "Safe", read as harmless, and its line
    // said "knocks 1 bar off" where Hold the Door says "Nothing rattles". It says the rattle, and no class's word (B5.22).
    expect(classLine({ ...hands, cls: "safe" } as typeof hands, 0)).toMatch(/While you hold the door, it rattles 1 bar off each turn\.$/);
    expect(classLine({ ...hands, cls: "keter", rattle: 4 } as typeof hands, 0)).toMatch(/While you hold the door, it rattles 4 bars off each turn\.$/);
    for (const cls of ["safe", "euclid", "keter"]) expect(classLine({ ...hands, cls } as typeof hands, 0)).not.toMatch(/Safe|Euclid|Keter/);
  });

  // Regression (the first-timer, T7 r7, 2026-12-12): the plates said a held thing "knocks" bars off, and Hold the Door
  // "Nothing rattles": two words for one thing. Every line says rattle.
  it("says a held thing rattles bars off, in every line that tells it, as Hold the Door does", () => {
    const pen = { bars: 13, holds: 14, pushNext: 6, barsNext: 12, cutNext: 0, rattleNext: 1, scareNext: 0, things: [] } as unknown as Parameters<typeof nextTurnLine>[0];
    const said = [DOOR.hold.tip.line, nextTurnLine(pen) ?? "", forecastLine({ runs: [], lured: [], held: [], caught: [], locks: false, bursts: false, clears: false, door: "hold", hits: { total: 0, afterBlock: 0, unknown: false }, dare: { won: [], lost: [], owed: [] } } as unknown as Parameters<typeof forecastLine>[0], { bars: 4, holds: 4, pushAtPress: 9, short: true, forcedShut: false }, () => "Hall Moth")];
    for (const s of said) expect(s).not.toMatch(/knock/);
    expect(said.join(" ")).toMatch(/rattle/);
  });

  // Regression (the looker-rules, T7 r3, 2026-12-12): with the door set to Shut, two held moths still showed the rattle
  // ("it does nothing but knock 1 bar off, and you chalk a day on the door"), while the press caged them and chalked none.
  it("shows the cage as the intent of a thing the press with the door in force will catch, on the page and in its facts", () => {
    let s = exampleTurn1();
    s = play(play(s, "Lean on It"), "Put Up Bars");
    s = press(s, KEY.press("hold"));
    const [, moth] = things(s);
    const chipsOf = (state: BeastState) => {
      const o = engine.observe(state) as BeastObs;
      const { markup } = render(state, 1440, 900);
      const row = markup.split(`data-intent-of="${thingFigure(moth)}"`)[1]!.split("data-intent-of=")[0]!;
      const fact = client.facts!.figures!(o).find((f) => f.figure === thingFigure(moth))!;
      return { page: [...row.matchAll(/data-chip-glyph="([^"]+)"/g)].map((m) => m[1]), facts: fact.intent?.chips.map((c) => c.glyph) };
    };
    // Held, the door held: it rattles.
    expect(chipsOf(s)).toEqual({ page: ["rattle"], facts: ["rattle"] });
    // The door set to Shut: the press cages it, so its intent is the cage.
    const shut = press(s, KEY.door("shut"));
    expect((engine.observe(shut) as BeastObs).turn!.plans.shut!.caught).toContain(moth);
    expect(chipsOf(shut)).toEqual({ page: ["cage"], facts: ["cage"] });
    expect(intentOf({ intent: null }, null, true)!.chips[0]!.tip).toMatch(/caught in a cell/);
  });

  it("draws a caged thing down where it stood, from a save too", () => {
    // The example's turns 1 and 2 (synthesis 9): the moth held, then shut in a cell of one.
    let s = exampleTurn1();
    s = play(play(s, "Lean on It"), "Put Up Bars");
    s = press(s, KEY.press("hold"));
    const [eyes] = things(s);
    s = play(play(play(play(s, "Surprise!", eyes), "Lean on It"), "Hello, Everybody!"), "Put Up Bars");
    s = press(s, KEY.door("shut"));
    s = press(s, KEY.press("shut"));
    const o = engine.observe(s) as BeastObs;
    const caged = o.screen.view === "encounter" ? (o.screen.caged ?? []) : [];
    expect(caged).toHaveLength(1);
    const uid = caged[0]!.uid as unknown as number;
    // A save loaded cold (as a reload, or a frame) draws the cage from the first frame.
    const { markup, model, box } = render(JSON.parse(JSON.stringify(s)) as BeastState, 1024, 768);
    const scene = sceneOf(model, box)!;
    const fig = scene.figures.find((f) => f.id === thingFigure(uid));
    expect(fig?.kind).toBe("down");
    // Its cage carries its cell's days as one chalk tally (2.8, ask T3-pen-cage): the pen's view gives each cell shut.
    const cells = o.turn!.pen.cellsShut;
    expect(cells.map((c) => c.heads)).toEqual([1]);
    expect(onPage(markup, `[data-cage-of="${thingFigure(uid)}"][data-cage-days="${cells[0]!.days}"]`)).toBe(true);
    // It stands where it stood: the moth's place, right of the eyes', as the fight began.
    const eyesFig = scene.figures.find((f) => f.id === thingFigure(eyes))!;
    expect(fig!.feet.x).toBeGreaterThan(eyesFig.feet.x);
    expect(scene.figures.find((f) => f.id === HERO)?.kind).toBe("fighter");
  });

  // Regression (the first-timer, T7 r1 p1, 2026-12-11): with the NAMES setting on, only the intents and statuses were
  // named; the pen's row, the class marks and the ticks stayed glyphs a newcomer could not read.
  it("names every glyph of the pen and a thing's plate under it when the NAMES setting is on, and none when it is off", () => {
    const s = exampleTurn1();
    const store = storeOf(s);
    store.setSettings({ labels: true });
    const on = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1440, 900) })));
    const named = new Set([...on.matchAll(/data-label-of="([a-z-]+)"/g)].map((m) => m[1]!));
    for (const g of ["bars", "push", "days", "runs"]) expect(named.has(g), `${g} named`).toBe(true);
    // The piles, the cards played and the hits coming too (the lookers, T7 r2, 2026-12-11).
    for (const g of ["draw", "discard", "played", "hit"]) expect(named.has(g), `${g} named`).toBe(true);
    const t = (engine.observe(s) as BeastObs).turn!;
    for (const x of t.pen.things) expect(named.has(x.cls), `${x.cls} named`).toBe(true);
    // Regression (the first-timer, T7 r6, 2026-12-12): a thing's push chip was named by its class ("Safe 6" under a moth
    // that hits for 5 read as harmless); it is named by what its number is.
    for (const x of t.pen.things) if (!x.porter) expect(on.split(`data-label-of="${x.cls}"`)[1]!.split(">")[1]!.split("<")[0]).toBe("Push");
    const off = render(s, 1440, 900).markup;
    expect([...off.matchAll(/data-label-of="(bars|push|days|draw|discard|played|hit)"/g)]).toEqual([]);
    // Regression (the looker-screen, T7 r3, 2026-12-12): "CARDS PLAYED THIS TURN" ran under the first hand card at 1024,
    // its count under the card. Each pile's name is one word, no wider than the piles' column at the names' 11 px.
    const small = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1024, 768) })));
    for (const g of ["draw", "discard", "played"]) {
      const name = small.split(`data-label-of="${g}"`)[1]!.split(">")[1]!.split("<")[0]!;
      expect([g, name.split(" ").length, name.length <= 7]).toEqual([g, 1, true]);
    }
    // Regression (the looker-screen, T7 r7, 2026-12-12): at 1024 "DISCARD" pushed its count right, under the ring of the
    // hand's first card picked up. The name stands under the glyph and the count together.
    for (const [zone, field, g] of [[ZONE.draw, VALUE.draw, "draw"], [ZONE.discard, VALUE.discard, "discard"], [ZONE.played, VALUE.played, "played"]] as const) {
      const pile = small.split(`data-zone="${zone}"`)[1]!;
      const count = pile.indexOf(`data-value-of="${field}"`);
      expect(count, g).toBeGreaterThanOrEqual(0);
      expect(count, g).toBeLessThan(pile.indexOf(`data-label-of="${g}"`));
    }
    // Regression (the looker-screen, T7 r5, 2026-12-12): the chips of a narrow hand card (Frighten, Loud, bars, Block) had
    // no names: a hand of eight at 1024 by 768 under NAMES.
    const six = storeOf(enter("moths", EXAMPLE_SEED, [...STARTER, "last_to_leave", "bet_i_can"]));
    six.setSettings({ labels: true });
    const narrow = renderToStaticMarkup(createElement(StoreContext.Provider, { value: six as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1024, 768) })));
    const cards = narrow.split("data-narrow-card=").slice(1).join("");
    expect(cards.length).toBeGreaterThan(0);
    const inHand = new Set([...cards.matchAll(/data-label-of="([a-z-]+)"/g)].map((m) => m[1]!));
    for (const g of ["loud", "scare", "bars"]) expect(inHand.has(g), `${g} named in the hand`).toBe(true);
    // Regression (the looker-screen, T7 r6, 2026-12-12): the names stood inside their chips, over the glyphs, and the Loud
    // chip's name was drawn in the page's light ink on the card's paper.
    for (const chip of cards.split("data-card-number=").slice(1)) expect(chip.split("</span>")[0]).not.toContain("data-label-of");
    for (const row of narrow.split("data-narrow-loud=").slice(1)) expect(row.split(">")[0]).toContain("color:var(--on-card)");
  });

  // Regression (the looker-rules, T7 r1 p1, 2026-12-11): a burst coming, the push past the bars and a thing's panic were
  // drawn in his pink, which packet section 16 keeps for what he has done; danger is a small hazard-yellow chip.
  it("draws a burst coming, the push that bursts and a thing's panic as hazard-yellow chips, not in his pink", () => {
    const s = frameSave("burst-forecast");
    const o = engine.observe(s) as BeastObs;
    expect(o.turn!.plans[o.turn!.door]!.bursts).toBe(true);
    const { markup } = render(s, 1024, 768);
    const danger = tagsWith(markup, { "data-danger-chip": "" });
    expect(danger.some((t) => t.includes('data-at-press="burst"'))).toBe(true);
    // The tag that holds a number: the last tag opened before it that is not closed before it.
    const holder = (field: string): string => {
      const before = markup.split(`data-value-of="${field}"`)[0]!;
      const open: string[] = [];
      for (const m of before.matchAll(/<(\/?)span\b[^>]*>/g)) if (m[1] === "/") open.pop(); else open.push(m[0]);
      return open.at(-1) ?? "";
    };
    expect(holder(VALUE.pushAtPress)).toContain("data-danger-chip");
    const panicked = o.turn!.pen.things.filter((x) => x.panic > 0);
    expect(panicked.length).toBeGreaterThan(0);
    for (const x of panicked) expect(holder(VALUE.panic(thingFigure(x.uid)))).toContain("data-danger-chip");
    for (const t of danger) expect(t).toContain("background:var(--hot)");
  });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): a caged thing with no painted caged pose (the Office Chair, a
  // stand-in) stood in the room like a fighter, with no cage and no tag.
  it("draws a shut cage over a caged thing whose caged pose is not painted, and none over one painted in its cage", () => {
    let s = exampleTurn1();
    s = play(play(s, "Lean on It"), "Put Up Bars");
    s = press(s, KEY.press("hold"));
    const [eyes] = things(s);
    s = play(play(play(play(s, "Surprise!", eyes), "Lean on It"), "Hello, Everybody!"), "Put Up Bars");
    s = press(s, KEY.door("shut"));
    s = press(s, KEY.press("shut"));
    const o = engine.observe(s) as BeastObs;
    const uid = (o.screen.view === "encounter" ? o.screen.caged ?? [] : [])[0]!.uid as unknown as number;
    const fig = thingFigure(uid);
    // The moth is painted sat in its cage: no cage is drawn over it.
    expect(onPage(render(JSON.parse(JSON.stringify(s)) as BeastState, 1024, 768).markup, `[data-cage-drawn="${fig}"]`)).toBe(false);
    // The same cell with an Office Chair in it, whose stand-in has no caged pose: the cage is drawn over it.
    const chair = JSON.parse(JSON.stringify(s)) as BeastState & { inner: { screen: { enc: { defeated: { enemy: string; caged?: number }[]; enemies: { uid: number; def: string }[] } } } };
    for (const d of chair.inner.screen.enc.defeated) if (d.caged === uid) d.enemy = "beast_chair";
    const markup = render(chair, 1024, 768).markup;
    expect(onPage(markup, `[data-cage-drawn="${fig}"]`)).toBe(true);
  });

  // The loop's scene frames read 42 to 52 words over the run page's 40 while the plan's key stood under the scene (the
  // integrator, 2026-12-11): the scene's lines are what is read then.
  it("drops the plan's key while a scene plays over the run page, and keeps it on the plan at rest", () => {
    const all = script(null).frames;
    const scene = all.find((f) => f.id === "scene-a1-home")!;
    const plain = all.find((f) => f.tags.includes(composeTag("run")))!;
    const views = viewsOf(DRESS);
    const playing = render(scene.save as BeastState);
    expect(views.over(playing.model)).not.toBeNull();
    expect(playing.markup).toContain('data-region="run"');
    expect(playing.markup).not.toContain('data-region="map-key"');
    const atRest = render(plain.save as BeastState);
    expect(views.over(atRest.model)).toBeNull();
    expect(atRest.markup).toContain('data-region="map-key"');
  });

  // Regression (the looker-screen, T7 r7, 2026-12-12): at the boss's shut the act's close drew its lines and CONTINUE over
  // an empty panel, and its picture came about 125 ms later. The panel waits for its picture, which the page decodes early.
  it("draws a scene's panel only once its picture is decoded, never its lines over an empty panel", async () => {
    const save = frameSave("ending-won");
    const plain = render(save).markup;
    expect(plain).toContain('data-region="scene"');
    const was = (globalThis as { Image?: unknown }).Image;
    const decodes: (() => void)[] = [];
    (globalThis as { Image?: unknown }).Image = class {
      decoding = "";
      src = "";
      decode(): Promise<void> {
        return new Promise((r) => decodes.push(r));
      }
    };
    try {
      const url = art.picture("panel/act1_close")!;
      const scene = (markup: string) => markup.split('data-region="scene"')[1]!.split(">")[0]!;
      expect(pictureReady(url)).toBe(false);
      expect(scene(render(save).markup)).toContain("visibility:hidden");
      const warm = warmPictures([url]);
      for (const d of decodes) d();
      await warm;
      expect(pictureReady(url)).toBe(true);
      expect(scene(render(save).markup)).not.toContain("visibility:hidden");
      expect(STORY_URLS).toContain(url);
    } finally {
      (globalThis as { Image?: unknown }).Image = was;
    }
  });

  it("stands the stage and the page in one window: each plate under its figure", () => {
    const { model, box } = render(example(), 1024, 768);
    const o = model.shown ?? model.obs;
    const scene = sceneOf(model, box)!;
    const l = layoutOfModel(model, box, framedOf(DRESS, box, o!));
    expect(scene.rect).toEqual(l.stage);
    for (const f of scene.figures) {
      const p = l.figures.find((x) => x.id === f.id)!;
      expect(f.feet.x + scene.rect.x).toBeCloseTo(p.plate.x + p.plate.w / 2, 0);
    }
  });

  // The input loop's start spec read the pen's plate as the plate of a figure "pen" that no stage draws (the integrator,
  // 2026-12-11): a plate marked as a figure's is one of the stage's figures, and the pen is none.
  it("marks as a figure's plate only the plates of the figures the stage stands", () => {
    const { markup, model, box } = render(example(), 1024, 768);
    const ids = new Set(sceneOf(model, box)!.figures.map((f) => f.id as string));
    const plated = [...markup.matchAll(/data-plate-of="([^"]+)"/g)].map((m) => m[1]!);
    expect(plated.length).toBeGreaterThan(0);
    expect(plated.filter((id) => !ids.has(id))).toEqual([]);
  });

  // The input loop's start spec at motion off read the first thing's plate over a figure that then moved (the
  // integrator, 2026-12-11): its place was laid for the things folded in so far, not for the fight.
  it("gives each thing its place for the whole fight from the first frame the replay folds it in", () => {
    const { model, box } = render(example(), 1024, 768);
    const v = model.view!.encounter!;
    const first = v.enemies[0]!;
    const early: Model = { ...model, view: { ...model.view!, encounter: { ...v, enemies: [first] } } };
    const at = (m: Model) => layoutOfModel(m, box).figures.find((f) => f.id === thingFigure(first.uid as unknown as number))!.feet;
    expect(v.enemies.length).toBeGreaterThan(1);
    expect(at(early)).toEqual(at(model));
    // Only the things folded in are drawn.
    expect(sceneOf(early, box)!.figures.filter((f) => f.id !== HERO).map((f) => f.id)).toEqual([thingFigure(first.uid as unknown as number)]);
  });

  // screen.clipping cut "Never Seen This Before" in Nan's hatch at 1024 by 768: three lines of title beside the
  // Loud number (the integrator, 2026-12-11).
  it("leaves a long title the card's whole top, and says its Loud number in its text", () => {
    const inner = newRun(game, { seed: seed(3), difficulty: "regular", deck: (["never_seen", "heard_prize", "surprise"] as const).map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 })) });
    const deck = engine.observe({ inner, door: "hold" }).run.deck;
    const face = (name: string) => faceOf(deck.find((c) => c.name === name)!, 1);
    for (const name of ["Never Seen This Before"]) {
      expect(face(name).title.length, name).toBeGreaterThan(LOUD_TITLE_MOST);
      expect(face(name).cost, name).toBeNull();
      expect(face(name).text, name).toMatch(/Loud \d/);
    }
    // "You Haven't Heard the Prize!" is "And the Prize Is..." since T7 r6 (four words at most), short enough for its chip.
    expect(face("And the Prize Is...").title.length).toBeLessThanOrEqual(LOUD_TITLE_MOST);
    expect(face("And the Prize Is...").cost).toBe(1);
    expect(face("Surprise!").cost).toBe(1);
  });

  it("names each figure on the stage behind a hover", () => {
    const s = example();
    const { markup } = render(s, 1024, 768);
    expect(tagsWith(markup, { "data-figure-tip": HERO, "data-tip": "The Beast" })).toHaveLength(1);
    const o = engine.observe(s);
    for (const e of o.screen.view === "encounter" ? o.screen.enemies : []) expect(tagsWith(markup, { "data-figure-tip": thingFigure(e.uid as unknown as number), "data-tip": html(e.name) })).toHaveLength(1);
  });

  // The pen's count of this fight's bursts is S21's one sign on the screen that each burst costs more than the last (LN43).
  // The verifier took it off the plate and every test, the frames and the gate still passed: it named no field (the fixer,
  // 2026-12-11).
  it("draws the bursts so far on the pen's plate after a burst, as a number the facts hold", () => {
    const s = frameSave("burst-after");
    const o = engine.observe(s) as BeastObs;
    expect(o.turn?.pen.burstsSoFar).toBe(1);
    const { markup } = render(s, 1024, 768);
    expect(drawn(markup, VALUE.bursts)).toBe(1);
    expect(client.facts.truth(o)[VALUE.bursts]).toBe(1);
  });

  // A press that shuts claims each thing it catches leaves (LN116, "such as a cage"). The generated sweep never reaches a
  // press that shuts, so the verifier dropped the claim and the sweep and page.says-true still passed (the fixer,
  // 2026-12-11): each press of the worked example that shuts is held to the engine's own step here.
  it("claims at a press that shuts that each thing it catches leaves, and the engine's step holds it", () => {
    for (const id of ["example-2-laid", "example-4-laid"]) {
      const s = frameSave(id);
      const before = engine.observe(s) as BeastObs;
      const plan = before.turn!.plans[before.turn!.door]!;
      expect(plan.caught.length, id).toBeGreaterThan(0);
      const claims = saysIn(render(s, 1024, 768).markup);
      expect(claims.filter((c) => "bad" in c), id).toEqual([]);
      const leaves = claims.flatMap((c) => ("bad" in c || c.what !== "leaves" ? [] : [c]));
      expect(leaves.map((c) => c.of).sort(), id).toEqual(plan.caught.map((u) => WHERE.thing(u)).sort());
      const after = engine.observe(press(s, KEY.press(before.turn!.door)));
      for (const c of leaves) {
        expect(c.on, id).toEqual([KEY.press(before.turn!.door)]);
        expect(heldTo(client, c, before, after), `${id}: ${c.of}`).toBeNull();
      }
    }
  });

  // Statuses stand under their owner (L74). The verifier took the status row off a thing's plate and every client test
  // still passed; only the gate's truth caught it (the fixer, 2026-12-11).
  it("draws each status a thing holds as a chip under it, with its count", () => {
    let seen = 0;
    for (const id of ["burst-after", "example-2"]) {
      const s = frameSave(id);
      const o = engine.observe(s);
      const { markup } = render(s, 1024, 768);
      for (const e of o.screen.view === "encounter" ? o.screen.enemies : []) {
        const fig = thingFigure(e.uid as unknown as number);
        for (const [status, n] of Object.entries(e.statuses as Readonly<Record<string, number>>)) {
          if (n === 0) continue;
          seen++;
          const chip = tagsWith(markup, { "data-status-of": fig, "data-status": statusGlyph(status) });
          expect(chip, `${id}: ${fig} ${status}`).toHaveLength(1);
          const after = markup.split(chip[0]!)[1]!;
          expect(Number(/>(\d+)</.exec(after)?.[1]), `${id}: ${fig} ${status}`).toBe(n);
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  // After a few plays two or three dashed wells stood in the hand and read as missing cards (the verifier, 2026-12-11).
  it("draws nothing where a played card was: the hand shows its cards only", () => {
    const s = exampleTurn1();
    const o = engine.observe(s);
    const hand = o.screen.view === "encounter" ? o.screen.hand.length : -1;
    const { markup } = render(s, 1024, 768);
    const zone = markup.split(`data-zone="hand"`)[1]!.split('data-region="')[0]!;
    expect(hand).toBeLessThan(5);
    expect(tagsWith(zone, { "data-fan": "hand" })).toHaveLength(hand);
    expect(zone).not.toContain("dashed");
  });

  it("draws a held thing's rattle where its intent was, and a status by the glyph the facts read it by", () => {
    const line = { inside: true, rattle: 4 } as Parameters<typeof intentOf>[1];
    expect(intentOf({ intent: null }, line)?.chips.map((c) => [c.glyph, c.n])).toEqual([["rattle", 4]]);
    expect(intentOf({ intent: null, intentHidden: true }, null)).toEqual({ chips: [], unread: true });
    expect(statusGlyph("grit")).toBe("counted");
    expect(statusGlyph("shaken")).toBe("shaken");
  });
});

// Regression (the fight unit, 2026-12-11): dress.tsx reads table.tsx's BAR_H as it loads, so a table.tsx that imported
// the dress made a cycle in which whichever file loads second reads the other's constants before they exist (in the
// build, "Cannot access 'BAR_H' before initialization" in any graph that reaches table.tsx first: a test of the fight, the
// pages' views). The stage reads the dress through fight.tsx (`stageDress`); table.tsx takes only the dress's type.
describe("the client's files load in any order", () => {
  it("keeps table.tsx free of any value the dress exports", () => {
    const src = readFileSync(join(import.meta.dirname, "../table.tsx"), "utf8");
    const fromDress = src.split("\n").filter((line) => /from "\.\/dress\.tsx"/.test(line));
    expect(fromDress.length).toBeGreaterThan(0);
    for (const line of fromDress) expect(line, line).toMatch(/^import type /);
  });

  it("stands the stage in the game's dress once the fight page has loaded", () => {
    const { model, box } = render(example(), 1024, 768);
    const o = (model.shown ?? model.obs)!;
    expect(sceneOf(model, box)!.rect).toEqual(sceneWith(DRESS)(model, box)!.rect);
    expect(sceneOf(model, box)!.rect).not.toEqual(layoutOfModel(model, box, null).stage);
    expect(framedOf(DRESS, box, o)).not.toBeNull();
  });
});

// ---- his video: the cover, and his camera on the fight ----------------------------------------------------------------------

// The fight did not read as a video at a glance (LN26), and the title was the shell's own, a dark page with no picture
// (the verifier, 2026-12-11): packet section 2 gives his camera set down in the room and the title as his video's cover.
describe("his video", () => {
  it("opens on his video's cover: his block's hall, the Beast waving, the cover's line in his chalk, and a play disc that starts a run", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    for (const [w, h] of SIZE_GRID) {
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(w, h) })));
      expect(markup, `${w}x${h}`).toContain('data-region="cover"');
      expect(markup).toContain(`data-art="${ART.home}"`);
      expect(markup).toContain(`data-art="char/${HERO_ART}/idle"`);
      expect(markup).toContain(`>${html(COVER_LINE)}<`);
      const run = tagsWith(markup, { "data-control": "new-run" });
      expect(run).toHaveLength(1);
      const disc = markup.split(run[0]!)[1]!.split("</button>")[0]!;
      expect(disc).toContain("<svg");
      expect(disc).toContain(">NEW RUN<");
      expect(tagsWith(markup, { "data-control": "settings" })).toHaveLength(1);
    }
  });

  // Regression (the looker-screen, T7 r1 p1, 2026-12-11): with a run saved, the cover's big play disc still said NEW
  // RUN, and CONTINUE was the small plain button.
  it("puts the run a save holds on the cover's play disc, and a new run on a plain button beside it", () => {
    const kept = new Map<string, string>();
    const storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    store.send({ kind: "title" });
    expect(store.getSnapshot().shell.save.kind).toBe("ok");
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1440, 900) })));
    const on = (control: string): string => {
      const tag = tagsWith(markup, { "data-control": control });
      expect(tag, control).toHaveLength(1);
      return markup.split(tag[0]!)[1]!.split("</button>")[0]!;
    };
    expect(on("continue")).toContain("<svg");
    expect(on("continue")).toContain(">CONTINUE<");
    expect(on("new-run")).not.toContain("<svg");
  });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): "The Beast is back in his cell. This time it has a lock." stood over
  // his block with the door wide open and no Beast.
  // Regression (the looker-rules and the first-timer, T7 r2, 2026-12-11): the won ending said one line over his empty
  // block, never said the run was won, and dropped Act 1's close, its painting and its exchange (LN19).
  it("ends a lost run on him locked in his cell, and a won one on Act 1's close, painted, with its exchange and the run won", () => {
    const lost = render(frameSave("ending-lost")).markup;
    expect(lost).toContain(`data-art="${ART.lost}"`);
    expect(lost).not.toContain(WON_WORDS);
    const drawn = art.standIn(ART.lost)({ w: 800, h: 450 });
    expect(drawn).toContain('data-who="player"');
    expect(drawn).toContain("data-lock");
    // The won ending's pages, gone through as a scene's: the close two lines a page, then the run won and the title.
    const store = storeOf(frameSave("ending-won"));
    const page = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1440, 900) })));
    const pages: string[] = [];
    for (let k = 0; k < endingPages(true).length; k++) {
      pages.push(page());
      store.send({ kind: "local", msg: { t: "scene" } });
    }
    expect(pages.length).toBe(3);
    for (const p of pages) expect(p).toContain(`data-art="${ART.close(1)}"`);
    expect(art.picture(ART.close(1))).not.toBeNull();
    const close = story.scenes.find((x) => x.key === "a1-close")!.lines!;
    close.forEach((l, i) => expect(pages[Math.floor(i / 2)], l.text).toContain(html(l.text)));
    expect(pages[0]).toContain(">Ruth<");
    expect(pages[1]).toContain(">The Thing from the Bottom<");
    expect(pages[0]).toContain('data-control="ending-continue"');
    expect(pages[0]).not.toContain(WON_WORDS);
    expect(pages[2]).toContain(`>${WON_WORDS}<`);
    expect(pages[2]).toContain(`data-control="${CONTROL.toTitle}"`);
  });

  // Regression (the lookers, T7 r1 p1, 2026-12-11): the ending's "Locked up: 9 cells" stood beside the bell's "13
  // subscribed", two counts of one thing that disagreed.
  it("says at the ending how many he locked up by the bell's own count, then in how many cells", () => {
    const s = frameSave("ending-won");
    const o = engine.observe(s) as BeastObs;
    expect(o.inCells).toBeGreaterThan(0);
    // Said on the ending's last page, after the act's close.
    const store = storeOf(s);
    for (let k = 1; k < endingPages(true).length; k++) store.send({ kind: "local", msg: { t: "scene" } });
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1440, 900) })));
    expect(markup).toMatch(new RegExp(`>Locked up: ${o.inCells}, in \\d+ cells?`));
    expect(drawn(markup, VALUE.inCells)).toBe(o.inCells);
  });

  it("sets his camera down on the floor at his left in every fight, pointed at him, over no plate and no control", () => {
    const fights = script(null).frames.filter((f) => f.tags.some((t) => t.startsWith("case:")));
    for (const { name, box } of boxes)
      for (const f of fights) {
        const { markup, model } = render(f.save as BeastState, box.size.w, box.size.h);
        const o = (model.shown ?? model.obs)!;
        const l = layoutOfModel(model, box, framedOf(DRESS, box, o));
        const hero = l.figures.find((p) => p.id === HERO)!;
        expect(tagsWith(markup, { "data-camera": "" }), `${f.id} at ${name}`).toHaveLength(1);
        expect(l.camera.w, name).toBeGreaterThan(40);
        expect(l.camera.y + l.camera.h, name).toBe(hero.feet.y);
        expect(l.camera.x, name).toBeGreaterThanOrEqual(l.window.x);
        expect(l.camera.x + l.camera.w, name).toBeLessThan(hero.feet.x - hero.height * 0.15);
        for (const p of l.figures) expect(meet(l.camera, p.plate), `${name}: camera and the plate of ${p.id}`).toBe(false);
      }
  });
});
