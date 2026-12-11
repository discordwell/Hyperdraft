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
import type { CardId } from "../../../../packages/core/src/index.ts";
import { createLog, gameForRun, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { FIGURE_LEAST } from "../../../../harness/checks/screen/figure-size.check.ts";
import type { ActionKey, DesignBox, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/pen/cards.ts";
import { STARTER, kindId } from "../../mechanics/pen/cards.ts";
import { DRESS } from "../dress.tsx";
import { script } from "../facts.tsx";
import { viewsOf } from "../views.tsx";
import { engine } from "../engine.tsx";
import { dropKey, endTurnKey, fightKeys, previewKey } from "../fight.tsx";
import { gestures, handCard } from "../gestures.tsx";
import client from "../index.tsx";
import { forecastLine, oneDoorWhy } from "../pen.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";
import { CONTROL, DROP, HERO, KEY, VALUE, composeTag, thingFigure } from "../shape.tsx";
import { LOUD_TITLE_MOST, faceOf, framedOf, intentOf, layoutOf, layoutOfModel, sceneOf, sceneWith, statusGlyph } from "../table.tsx";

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

  it("drags an aimed card onto its thing, and clicks a card with one play, the door and the press", () => {
    const s = example();
    const o = engine.observe(s);
    const legal = engine.legal(o);
    const [eyes] = things(s);
    const aimed = legal.find((l) => l.action.t === "play" && l.action.target === eyes)!;
    expect(gestures(aimed, o)).toEqual({ kind: "drag", from: handCard((aimed.action as { card: number }).card), to: `[data-drop="${DROP.thing(eyes)}"]` });
    const free = legal.find((l) => l.action.t === "play" && l.action.target === null)!;
    expect(gestures(free, o)).toEqual({ kind: "click", at: `[data-action-key="${free.key}"]` });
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

  // screen.clipping cut "Never Seen Anything Like It" in Nan's hatch at 1024 by 768: three lines of title beside the
  // Loud number (the integrator, 2026-12-11).
  it("leaves a long title the card's whole top, and says its Loud number in its text", () => {
    const inner = newRun(game, { seed: seed(3), difficulty: "regular", deck: (["never_seen", "heard_prize", "surprise"] as const).map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 })) });
    const deck = engine.observe({ inner, door: "hold" }).run.deck;
    const face = (name: string) => faceOf(deck.find((c) => c.name === name)!, 1);
    for (const name of ["Never Seen Anything Like It", "You Haven't Heard the Prize!"]) {
      expect(face(name).title.length, name).toBeGreaterThan(LOUD_TITLE_MOST);
      expect(face(name).cost, name).toBeNull();
      expect(face(name).text, name).toMatch(/Loud \d/);
    }
    expect(face("Surprise!").cost).toBe(1);
  });

  it("names each figure on the stage behind a hover", () => {
    const s = example();
    const { markup } = render(s, 1024, 768);
    expect(tagsWith(markup, { "data-figure-tip": HERO, "data-tip": "The Beast" })).toHaveLength(1);
    const o = engine.observe(s);
    for (const e of o.screen.view === "encounter" ? o.screen.enemies : []) expect(tagsWith(markup, { "data-figure-tip": thingFigure(e.uid as unknown as number), "data-tip": html(e.name) })).toHaveLength(1);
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
