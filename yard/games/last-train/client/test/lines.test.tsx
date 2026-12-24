// A carriage doing its card's Play line on the page (Milk It, Go Down Swinging), and a carriage moved by hand (Moove Over):
// what nobody can call off is shown beforehand, on the carriage that will do it; and as it is done the line is told from the
// carriage, while that still stands. What the line then comes to is held to the engine in test/play-lines.test.ts. The fight
// is the start of the three (content/starts.ts `milk`). Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/lines.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { card } from "../../content/keys.ts";
import { startState } from "../../content/starts.ts";
import { movePayload } from "../../mechanics/train/lays.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import { Fight, markedLine } from "../fight.tsx";
import { givesOf } from "../gives.ts";
import { client } from "../index.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { BLOCK, DROP, FIG, ZONE, layKey, liftKey } from "../shape.tsx";
import { laysOf, playsOf, waitsForHerTurn } from "../table.tsx";
import { cues } from "../beats.tsx";
import { elements } from "./elements.ts";

const desk = boxFor({ w: 1728, h: 934 }, "desk", true);
const box = desk.ok ? desk.box : null!;
const START: LtState = { inner: startState(game, "milk", 7), seam: [] };

/** The one card of this name in the hand, or on the train. */
function cardOf(s: LtState, name: CardKey, on: "hand" | "train" = "hand"): number {
  const o = engine.observe(s);
  const deck = new Map(Object.values(s.inner.run.deck).map((c) => [c.uid as number, c.card]));
  const uids = on === "hand" ? o.inner.screen.view === "encounter" ? o.inner.screen.hand.map((h) => h.uid as number) : [] : o.fight!.train.flatcars.flatMap((f) => (f.card === null ? [] : [f.card.uid]));
  return uids.find((uid) => deck.get(uid as never) === card(name))!;
}
const step = (s: LtState, key: string) => {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  return { state: r.state, before: engine.observe(s), after: engine.observe(r.state), log: r.log, shown: engine.shown!(r.log, engine.observe(s), engine.observe(r.state)) };
};

/** The fight's page, with a card of the hand or a coupled carriage held over a place. */
function page(s: LtState) {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  const m = store.getSnapshot().model as Model;
  const drawn = () => elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: m, send: sendOf(store) }))));
  return {
    /** Each Play line shown: whose, when, and its signs with their numbers. */
    lines: () => drawn().flatMap((e) => ("data-line" in e.attrs ? [{ of: Number(e.attrs["data-line-of"]), when: e.attrs["data-line"], signs: e.kids.flatMap((k) => ("data-line-sign" in k.attrs ? [`${k.attrs["data-line-sign"]} ${k.text}`] : [])), says: e.attrs["aria-label"] }] : [])),
    /** The places a foe's blow is drawn at. */
    struck: () => drawn().flatMap((e) => ("data-struck" in e.attrs ? [Number(e.attrs["data-struck"])] : [])),
    /** The carriages drawn torn: gone before her next turn. */
    torn: () => new Set(drawn().flatMap((e) => ("data-torn" in e.attrs ? [Number(e.attrs["data-torn"])] : []))),
    /** The carriages marked as ones that can be moved, by card, and whether they activate as they are. */
    canMove: () => drawn().flatMap((e) => ("data-moves" in e.attrs ? e.kids.flatMap((k) => ("data-can-move" in k.attrs ? [[Number(e.attrs["data-moves"]), k.attrs["data-can-move"]]] : [])) : [])),
    about: () => drawn().flatMap((e) => ("data-about" in e.attrs ? [e.attrs["data-about"]] : [])),
    hold: (uid: number, over: string) => {
      const ways = [...laysOf(m.legal, uid).map((l) => ({ on: DROP.flatcar(l.flatcar), key: l.key })), ...playsOf(m.legal, uid).map((x) => ({ on: x.target === null ? DROP.stage : DROP.foe(x.target), key: x.key }))];
      drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over });
      handNow.set({ uid, by: "drag", over, key: ways.find((w) => w.on === over)?.key ?? null, marked: [] });
    },
    lift: (uid: number, from: number, to: number) => drags.set({ uid, from: ZONE.car(from), x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over: `carriage:${to}` }),
  };
}
afterEach(() => (drags.set(null), handNow.set(null)));

describe("a Play line nobody can call off", () => {
  it("stands on each carriage a foe is going for, while one coupled answers to its loss", () => {
    const named = engine.observe(START).fight!.train.named;
    const on = engine.observe(START).fight!.train.flatcars;
    expect(named.length).toBeGreaterThan(0);
    const lines = page(START).lines();
    expect(lines.map((x) => [x.of, x.when])).toEqual(named.map((f) => [on[f - 1]!.card!.uid, "lost"]));
    expect(lines[0]!.says).toMatch(/^If it is destroyed it does its Play line: \S/);
  });

  it("stands on the back carriage while Go Down Swinging is held over the ground, as often as it will be done: twice, and once more for the one coupled", () => {
    const p = page(START);
    p.hold(cardOf(START, "go_down_swinging"), DROP.stage);
    expect(p.lines().filter((x) => x.when === "now")).toEqual([{ of: cardOf(START, "powder_car", "train"), when: "now", signs: ["hit 6×3"], says: expect.stringMatching(/^It does its Play line 3 times: /) }]);
  });

  it("stands on the card held over a carriage after Milk It, and on it once it is laid there", () => {
    const milked = step(START, `play:${cardOf(START, "milk_it")}`).state;
    const buckshot = cardOf(milked, "buckshot");
    const p = page(milked);
    expect(p.lines().filter((x) => x.when === "laid")).toEqual([]);
    p.hold(buckshot, DROP.flatcar(5));
    const held = p.lines().filter((x) => x.when === "laid");
    expect(held.map((x) => x.of)).toEqual([buckshot]);
    expect(held[0]!.signs.length).toBeGreaterThan(0);
    drags.set(null), handNow.set(null);
    expect(page(step(milked, layKey({ card: buckshot, flatcar: 5 })).state).lines().filter((x) => x.when === "laid")).toEqual(held);
  });

  // Regression (a stranger's look, 2026-12-24): the back carriage stood whole and unmarked, and the turn destroyed it.
  it("stands on a carriage her own laid card destroys as the turn ends, which is drawn torn; and that one's card is not the foes' to destroy", () => {
    const milked = step(START, `play:${cardOf(START, "milk_it")}`).state;
    const laid = step(milked, layKey({ card: cardOf(milked, "go_down_swinging"), flatcar: 5 })).state;
    const powder = cardOf(START, "powder_car", "train");
    const p = page(laid);
    expect(p.torn().has(powder)).toBe(true);
    const line = p.lines().filter((x) => x.of === powder);
    expect(line.map((x) => [x.when, x.says])).toEqual([["ends", expect.stringMatching(/^It is destroyed as this turn ends, and does its Play line \S/)]]);
  });

  it("marks whom the foes go for once a carriage held stands where it is held", () => {
    const moves = step(START, `play:${cardOf(START, "moove_over")}`).state;
    const front = cardOf(moves, "buffalo_wings", "train");
    // Over a free place, and over the back carriage, which then comes to the front.
    for (const flatcar of [6, 4]) {
      const p = page(moves);
      p.lift(front, 1, flatcar);
      const then = step(moves, `mech:${TRAIN}:${movePayload({ card: front, flatcar })}`).after.fight!.train.named;
      expect(p.about(), String(flatcar)).toEqual(then.map((f) => `carriage:${f}`));
      expect(p.struck(), String(flatcar)).toEqual(then);
    }
  });
});

// Regression (a stranger's look, 2026-12-24): Milk It and Moove Over, once played, left no sign on the page that anything
// waited for a card or a carriage, nor that it was used up.
describe("what holds for this turn", () => {
  const text = (s: LtState, uid: number): string => {
    const { screen } = engine.observe(s).inner;
    return screen.view === "encounter" ? screen.hand.find((h) => (h.uid as number) === uid)!.text : "";
  };
  const couples = (s: LtState, uid: number): string => givesOf(text(s, uid))[1].signs.map((x) => `${x.glyph} ${x.text ?? ""}`.trim()).join(", ");

  it("Milk It played: each card of the hand says on its COUPLE half that it does its Play line, until one is laid", () => {
    const headbutt = cardOf(START, "headbutt"), buckshot = cardOf(START, "buckshot");
    expect(couples(START, headbutt)).toBe("hit 2");
    const milked = step(START, `play:${cardOf(START, "milk_it")}`).state;
    expect([couples(milked, headbutt), couples(milked, buckshot).split(", ")[0]]).toEqual(["play-line, hit 2", "play-line"]);
    // Go Down Swinging has the same sign of its own for what it answers to: both stand.
    expect(couples(milked, cardOf(START, "go_down_swinging"))).toBe("play-line, play-line");
    const laid = step(milked, layKey({ card: buckshot, flatcar: 5 })).state;
    expect(couples(laid, headbutt)).toBe("hit 2");
    expect(couples(step(laid, liftKey(buckshot)).state, headbutt)).toBe("play-line, hit 2");
  });

  it("Moove Over played: every carriage that can be moved is marked, and none before it or once the turn is over", () => {
    expect(page(START).canMove()).toEqual([]);
    const moves = step(START, `play:${cardOf(START, "moove_over")}`).state;
    const on = engine.observe(moves).fight!.train.flatcars.flatMap((f) => (f.card === null ? [] : [f.card.uid]));
    expect(page(moves).canMove()).toEqual(on.map((uid) => [uid, "stands"]));
    expect(page(step(moves, "endTurn:").state).canMove()).toEqual([]);
  });

  it("Moove Over coupled: from the next turn on each carriage says that it activates, until one has; and laid this turn, that it waits for that", () => {
    const uid = cardOf(START, "moove_over");
    const laid = step(START, layKey({ card: uid, flatcar: 5 })).state;
    expect(page(laid).canMove()).toEqual([]);
    expect([waitsForHerTurn("moove_over", 0), waitsForHerTurn("milk_it", 1), waitsForHerTurn("headbutt", 0), waitsForHerTurn("go_down_swinging", 0)]).toEqual([true, true, false, false]);
    expect(markedLine("You can move your carriages.", "mouse", null, true)).toContain("It works from your next turn.");
    const next = step(laid, "endTurn:").state;
    const marks = page(next).canMove();
    expect(marks.length).toBeGreaterThan(1);
    expect(new Set(marks.map(([, how]) => how))).toEqual(new Set(["activates"]));
    const moved = step(next, engine.legal(engine.observe(next)).find((l) => (l.key as string).startsWith(`mech:${TRAIN}:move:`))!.key as string).state;
    expect(new Set(page(moved).canMove().map(([, how]) => how))).toEqual(new Set(["stands"]));
  });
});

describe("a Play line as it is done", () => {
  const LINE = (x: unknown): x is { readonly ev: string; readonly n: number } => (x as { readonly e?: unknown }).e === "mech" && (x as { readonly by?: unknown }).by === TRAIN;
  /** What is told of the train, in order: each Play line in its carriage's block, and each carriage gone. */
  const told = (xs: readonly unknown[]): string[] =>
    xs.flatMap((x) => {
      const b = x as { readonly block?: string; readonly label?: string; readonly children?: readonly unknown[] };
      if (b.children === undefined) return LINE(x) && x.ev === "loose" ? ["loose"] : [];
      const lines = b.children.filter((y) => LINE(y) && y.ev === "lined").length;
      return b.block === BLOCK.car && lines > 0 ? [`line on ${b.label}`, ...told(b.children)] : told(b.children);
    });

  it("is told on its carriage while that stands, and the carriage goes after it", () => {
    const { shown } = step(START, `play:${cardOf(START, "go_down_swinging")}`);
    expect(told(shown)).toEqual(["line on 4", "line on 4", "line on 4", "loose"]);
  });

  it("strikes from its carriage, and so does what its loss sets off: the Powder Car blows up there too", () => {
    const { shown, before, after } = step(START, `play:${cardOf(START, "go_down_swinging")}`);
    const { cues: laid } = layoutReplay<Shape>(engine.present(START), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal");
    const shots = laid.flatMap((c, i) => c.beats.flatMap((b) => (b.beat === "attack" ? [{ i, who: b.who }] : [])));
    const gone = laid.findIndex((c) => c.cue.t === "event" && LINE(c.cue.event) && c.cue.event.ev === "loose");
    expect(shots.filter((x) => x.i < gone).map((x) => x.who)).toEqual([FIG.car(4), FIG.car(4), FIG.car(4), FIG.car(4)]);
  });
});
