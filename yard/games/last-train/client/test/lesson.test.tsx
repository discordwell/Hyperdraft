// The first fight's lesson as a player meets it: which step the page asks for, where its ticket stands, and when it says
// nothing. Every seed's first hand, either opening, any of Buck's cards, by a mouse and by a finger.
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/lesson.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import type { ActionKey, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import { aspectOf } from "../art.tsx";
import { intentRect, leverPlace, leverRows, meets } from "../layout.tsx";
import type { Step } from "../lesson.ts";
import { STEPS } from "../lesson.ts";
import { isPhoneLayout } from "../phone/fight.tsx";
import type { Model, Shape } from "../shape.tsx";
import { encounterOf, endsOf, laysOf, layoutOfModel, playsOf } from "../table.tsx";
import { redraw } from "./page-at.tsx";

const DESK: Size = { w: 1728, h: 934 };
const PHONE: Size = { w: 844, h: 390 };

/** The game's page opened on what a browser keeps. */
function page(storage: KeyValueStore, seed = 1): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => seed, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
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
/** A run begun, its opening passed and Buck's `buck`th card taken (0: none), in its first fight. */
function begun(s: Store<Shape>, seed: number, buck = 1): Store<Shape> {
  s.newRun("regular", { seed });
  s.closeIntro();
  s.settleNow();
  const his = s.getSnapshot().legal.map((l) => l.key as string).filter((k) => k.includes(":buck:"));
  act(s, (buck === 0 ? his.find((k) => k.endsWith(":pass")) : his.filter((k) => !k.endsWith(":pass"))[buck - 1]) as ActionKey);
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
const fighting = (s: Store<Shape>): boolean => encounterOf(modelOf(s).obs) !== null;

/** The first fight played as each ticket asks; without one, any card, then END TURN. */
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

describe("the first fight's lesson", () => {
  it("leads through its six steps in the fight itself, whatever the hand, the opening and Buck's card, each ticket clear of all a player needs", () => {
    const shown = new Set<Step>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const storage = memoryStore();
      // The second of two runs left at once opens on the other fight.
      const s = begun(page(storage), seed, seed % 4);
      if (seed % 2 === 0) begun(s, seed, seed % 4);
      const told = follows(s, (step) => {
        shown.add(step);
        // Of a pull that would activate nothing, every carriage with a foe on it, it says nothing.
        if (step === "highball" || step === "wide") expect(modelOf(s).obs!.fight!.train.flatcars.some((f) => f.card !== null && f.sits === null), `seed ${seed}, ${step}`).toBe(true);
        for (const [size, form] of [[DESK, "desk"], [PHONE, "phone"]] as const) {
          const at = ticket(s, size, form);
          expect(at, `seed ${seed}, ${step}, ${form}`).not.toBeNull();
          expect(needed(s, size, form).filter((r) => meets(r, at!)), `seed ${seed}, ${step}, ${form}, ${JSON.stringify(at)}`).toEqual([]);
        }
      });
      expect(new Set(told).size, told.join()).toBe(told.length);
      expect(told.slice(0, 3).sort(), `seed ${seed}`).toEqual(["end", "foe", "lay"]);
    }
    expect([...shown].sort()).toEqual([...STEPS].sort());
  });

  it("stands in no way of a player who does something else, and asks for no step twice but the empty carriage's", () => {
    for (const seed of [11, 12, 13, 14]) {
      const s = begun(page(memoryStore()), seed);
      const told: Step[] = [];
      for (let i = 0; i < 60 && fighting(s); i++) {
        const step = asked(s);
        if (step !== null && told.at(-1) !== step) told.push(step);
        const w = ways(s);
        // Never lays a card, and pulls the lever only to END TURN.
        act(s, step === "foe" ? (w.ground ?? w.endTurn) : step === "lay" ? (w.ground ?? w.endTurn) : w.endTurn);
      }
      const others = told.filter((x) => x !== "lay");
      expect(new Set(others).size, told.join()).toBe(others.length);
      expect(told).not.toContain("highball");
    }
  });

  it("goes on where it was when the page is opened again, and UNDO asks for no step twice", () => {
    const storage = memoryStore();
    const s = begun(page(storage), 3);
    expect(asked(s)).toBe("lay");
    act(s, ways(s).lay);
    expect(asked(s)).toBe("foe");
    s.undo();
    expect(asked(s)).toBe("foe");
    const again = page(storage);
    expect(again.continueRun()).toBe(true);
    again.settleNow();
    expect(asked(again)).toBe("foe");
  });

  it("ends for good at SKIP, and comes again from its first step when the rules are asked for it, on the title too", () => {
    const storage = memoryStore();
    const s = begun(page(storage), 5);
    s.send({ kind: "local", msg: { t: "lesson", to: "skip" } });
    expect(asked(s)).toBeNull();
    const next = page(storage);
    expect(asked(begun(next, 6))).toBeNull();
    next.toTitle();
    next.send({ kind: "local", msg: client.wiki!.front!.msg });
    expect(asked(begun(page(storage), 7))).toBe("lay");
    // In the middle of a fight it begins at once.
    s.send({ kind: "local", msg: client.wiki!.front!.msg });
    expect(asked(s)).toBe("lay");
  });

  it("says nothing in a second run", () => {
    const storage = memoryStore();
    const s = begun(page(storage), 9);
    for (let i = 0; i < 80 && s.getSnapshot().legal.length > 0 && fighting(s); i++) act(s, ways(s).endTurn);
    expect(modelOf(s).obs?.inner.screen.view).toBe("over");
    s.toTitle();
    expect(modelOf(begun(s, 10)).lesson).toBeUndefined();
  });
});
