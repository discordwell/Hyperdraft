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
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { BLOCK, DROP, FIG, ZONE, layKey } from "../shape.tsx";
import { laysOf, playsOf } from "../table.tsx";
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
