// The tutorial's lesson as a player meets it: which step the page asks for, where its ticket stands, and when it says
// nothing; by a mouse and by a finger, on several seeds, though a player always has the same. What a run has of it: nothing.
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/lesson.test.tsx --maxWorkers 2

import { act as acting, createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import type { ActionKey, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { tutorialBegins } from "../engine.tsx";
import client from "../index.tsx";
import { aspectOf } from "../art.tsx";
import { intentRect, leverPlace, leverRows, meets } from "../layout.tsx";
import type { Step } from "../lesson.ts";
import { STEPS } from "../lesson.ts";
import { isPhoneLayout } from "../phone/fight.tsx";
import type { Model, Shape } from "../shape.tsx";
import { encounterOf, endsOf, laysOf, layoutOfModel, playsOf } from "../table.tsx";
import { boxAt, redraw } from "./page-at.tsx";

const DESK: Size = { w: 1728, h: 934 };
const PHONE: Size = { w: 844, h: 390 };

/** The game's page, its tutorial on a seed. */
function page(seed = 1): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => seed, strict: true, game: { ...client, guided: { begins: () => tutorialBegins(seed), own: true } }, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return store;
}
const modelOf = (s: Store<Shape>): Model => s.getSnapshot().model as unknown as Model;
const asked = (s: Store<Shape>): Step | null => modelOf(s).lesson?.step ?? null;
function act(s: Store<Shape>, key: ActionKey | null | undefined): void {
  const refused = key == null ? "nothing to press" : s.press(key);
  if (refused !== null) throw new Error(refused);
  s.settleNow();
}
/** The tutorial, on its first turn. */
function begun(seed = 1): Store<Shape> {
  const s = page(seed);
  expect(s.openTutorial()).toBe(true);
  s.settleNow();
  return s;
}
/** A run begun, its opening passed and Buck's first card taken, in its first fight. */
function aRun(s: Store<Shape>, seed: number): Store<Shape> {
  s.newRun("regular", { seed });
  s.closeIntro();
  s.settleNow();
  act(s, s.getSnapshot().legal.find((l) => (l.key as string).includes(":buck:"))!.key);
  if (encounterOf(modelOf(s).obs) === null) throw new Error("the run does not open on a fight");
  return s;
}
/** What the hand can do now: a card at a foe, on an empty carriage, anywhere else. */
function ways(s: Store<Shape>) {
  const { legal, obs } = modelOf(s);
  const uids = encounterOf(obs)?.hand.map((c) => c.uid as unknown as number) ?? [];
  const plays = uids.flatMap((u) => playsOf(legal, u));
  return { foe: plays.find((p) => p.target !== null)?.key, ground: plays.find((p) => p.target === null)?.key, lay: uids.flatMap((u) => laysOf(legal, u)).find((l) => l.over !== true)?.key, ...endsOf(legal) };
}
const fighting = (s: Store<Shape>): boolean => encounterOf(modelOf(s).obs) !== null && !s.guidedOver();
/** Nothing rides the train, and nothing is laid to. */
const bare = (s: Store<Shape>): boolean => modelOf(s).obs!.fight!.train.flatcars.every((f) => f.card === null) && modelOf(s).obs!.lays.length === 0;
/** How many carriages ride as the next turn begins, this one ended by that notch now; null where that ends the fight. */
function after(s: Store<Shape>, end: ActionKey): number | null {
  const on = s.currentSession()!.copy();
  on.act(end);
  const then = on.obs() as unknown as Model["obs"];
  return encounterOf(then) === null ? null : then!.fight!.train.flatcars.filter((f) => f.card !== null).length;
}


/** The fight played as each ticket asks; without one, any card, then END TURN. */
function follows(s: Store<Shape>, each: (step: Step) => void = () => undefined): readonly Step[] {
  const told: Step[] = [];
  for (let i = 0; i < 80 && fighting(s) && modelOf(s).lesson?.over !== true; i++) {
    const step = asked(s);
    if (step !== null && told.at(-1) !== step) (told.push(step), each(step));
    const w = ways(s);
    act(s, step === "foe" ? w.foe : step === "lay" ? w.lay : step === "highball" ? w.highball : (w.foe ?? w.lay ?? w.ground ?? w.endTurn));
  }
  return told;
}

/** The ticket on the page as drawn, or null. */
function ticket(s: Store<Shape>, size: Size, form: "desk" | "phone"): Rect | null {
  setInputKind(form === "phone" ? "touch" : "mouse", undefined);
  const { markup } = redraw(s, size, form);
  const style = /<div class="lesson" data-lesson="[a-z]+"[^>]* style="([^"]*)"/.exec(markup)?.[1];
  if (style === undefined) return null;
  const px = (name: string): number => Number(new RegExp(`(?:^|;)${name}:(-?[\\d.]+)px`).exec(style)?.[1]);
  return { x: px("left"), y: px("top"), w: px("width"), h: px("height") };
}
/** What a player needs to see or press in a fight, as the page lays it out. */
function needed(s: Store<Shape>, size: Size, form: "desk" | "phone"): readonly Rect[] {
  const m = modelOf(s);
  const l = layoutOfModel(m, redraw(s, size, form).box, aspectOf)!;
  const lever = isPhoneLayout(l) ? l.phone.lever : leverPlace(size);
  const counts = isPhoneLayout(l) ? [l.phone.tabs, l.phone.gauge, ...l.phone.piles] : [];
  return [l.bar, l.hero.plate, l.hero.box, l.heat, ...leverRows(lever), ...l.foes.flatMap((f) => [f.plate, intentRect(f.intent)]), ...l.cars.map((c) => c.box), ...counts];
}
/** Every card of the turn played and none laid, then END TURN. */
function laysNone(s: Store<Shape>): void {
  for (let w = ways(s); (w.foe ?? w.ground) !== undefined; w = ways(s)) act(s, w.foe ?? w.ground);
  act(s, ways(s).endTurn);
}

describe("the tutorial's lesson", () => {
  // The owner, 5.90: the tutorial is learnt in the fight itself; its ticket stood over what a player needs.
  it("leads through its six steps in the fight itself, each ticket clear of all a player needs", () => {
    const shown = new Set<Step>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const s = begun(seed);
      const told = follows(s, (step) => {
        shown.add(step);
        // The lay again only where the foes leave the train with nothing on it, or with one carriage.
        if (step === "lay") expect(bare(s) || after(s, ways(s).endTurn!)! < 2, `seed ${seed}`).toBe(true);
        // Of a pull that would activate nothing, every carriage with a foe on it, it says nothing.
        if (step === "highball" || step === "wide") expect(modelOf(s).obs!.fight!.train.flatcars.some((f) => f.card !== null && f.sits === null), `seed ${seed}, ${step}`).toBe(true);
        for (const [size, form] of [[DESK, "desk"], [PHONE, "phone"]] as const) {
          const at = ticket(s, size, form);
          expect(at, `seed ${seed}, ${step}, ${form}`).not.toBeNull();
          expect(needed(s, size, form).filter((r) => meets(r, at!)), `seed ${seed}, ${step}, ${form}, ${JSON.stringify(at)}`).toEqual([]);
        }
      });
      const others = told.filter((x) => x !== "lay");
      expect(new Set(others).size, told.join()).toBe(others.length);
      expect(told.slice(0, 3).sort(), `seed ${seed}`).toEqual(["end", "foe", "lay"]);
    }
    expect([...shown].sort()).toEqual([...STEPS].sort());
  });

  // 23 December, filmed: with nothing laid the ticket asked for END TURN, and the next said that the turn had gone wrong.
  it("asks for no turn's end with nothing on the train", () => {
    for (const seed of [1, 2, 3, 4]) {
      const s = begun(seed);
      for (let w = ways(s); (w.foe ?? w.ground) !== undefined; w = ways(s)) act(s, w.foe ?? w.ground);
      expect(asked(s), `seed ${seed}`).toBeNull();
    }
  });

  // A promise: the lesson is the tutorial's alone.
  it("begins at its first step however often it is opened, and is in no run: not in the first on a device, nor in one after it", () => {
    const s = begun();
    act(s, ways(s).lay);
    expect(s.leaveTutorial()).toBe(true);
    s.openTutorial();
    s.settleNow();
    expect(asked(s)).toBe("lay");
    s.leaveTutorial();
    for (const store of [page(), s])
      for (const seed of [1, 9]) {
        aRun(store, seed);
        laysNone(store);
        expect([modelOf(store).lesson, store.turnBack()]).toEqual([undefined, false]);
      }
  });
});

// A player by finger, 27 December: the tip on aiming lay over two of three foes, and came again turn after turn.
it("the tip on aiming goes with the turn it was read in, and on a phone lies over no foe", async () => {
  for (const name of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(name, () => 0);
  const s = aRun(page(), 1), box = boxAt(PHONE);
  // Clinker's word stands on the bar through the first turn.
  act(s, endsOf(modelOf(s).legal).endTurn);
  /** A card that hits, coupled: from then on it matters where the train aims. */
  const couples = async (): Promise<void> => {
    const hits = encounterOf(modelOf(s).obs)!.hand.find((c) => /damage/.test(String(c.text)))!;
    await acting(async () => act(s, laysOf(modelOf(s).legal, hits.uid as unknown as number).find((l) => l.over !== true)!.key));
  };
  const up = await mounted(createElement(StoreContext.Provider, { value: s as never }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  const tip = () => up.of("span").find((x) => x["data-taught"] === "sight");
  await couples();
  expect(tip()).toBeDefined();
  const at = up.styleOf("data-taught", "sight"), [x, y] = [Number.parseFloat(String(at["left"])), Number.parseFloat(String(at["top"]))];
  const lies: Rect = { x, y, w: Number.parseFloat(String(at["width"])), h: 34 };
  expect(layoutOfModel(modelOf(s), box, aspectOf)!.foes.filter((f) => meets(f.box, lies))).toEqual([]);
  // The turn is ended, and plays out on the page.
  s.setSettings({ speed: "normal" });
  await acting(async () => void s.press(endsOf(modelOf(s).legal).endTurn!));
  await acting(async () => s.settleNow());
  await couples();
  expect(tip()).toBeUndefined();
});
