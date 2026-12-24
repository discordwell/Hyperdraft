// The tutorial's lesson as a player meets it: which step the page asks for, where its ticket stands, and when it says
// nothing; by a mouse and by a finger, on several seeds, though a player always has the same. What a run has of it: nothing.
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/lesson.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import type { ActionKey, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { tutorialBegins } from "../engine.tsx";
import client from "../index.tsx";
import { aspectOf } from "../art.tsx";
import { intentRect, leverPlace, leverRows, meets } from "../layout.tsx";
import { audio } from "../audio.ts";
import type { Step } from "../lesson.ts";
import { STEPS, punched } from "../lesson.ts";
import { isPhoneLayout } from "../phone/fight.tsx";
import type { Model, Shape } from "../shape.tsx";
import { encounterOf, endsOf, laysOf, layoutOfModel, playsOf } from "../table.tsx";
import { redraw } from "./page-at.tsx";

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
/** The holes in the ticket's stub. */
const holes = (s: Store<Shape>): readonly Step[] => punched(modelOf(s).lesson!);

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

describe("the tutorial's lesson", () => {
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

  it("stands in no way of a player who does something else, and asks for no step twice but the empty carriage's", () => {
    for (const seed of [11, 12, 13, 14]) {
      const s = begun(seed);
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

  // Regression (a stranger's look, 2026-12-24): with one carriage, and the dog about to break it, the ticket said it would
  // activate twice next turn.
  it("asks for Wide open only where a carriage lives to its second turn, and else for another carriage", () => {
    const came = { wide: 0, lay: 0 };
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const s = begun(seed);
      for (let i = 0; i < 80 && fighting(s) && asked(s) !== "wide"; i++) {
        const step = asked(s);
        const w = ways(s);
        if (step === "lay" && !bare(s)) came.lay++;
        act(s, step === "highball" ? w.highball : step === "lay" ? w.lay : (w.foe ?? w.lay ?? w.ground ?? w.endTurn));
      }
      if (!fighting(s)) continue;
      came.wide++;
      expect(after(s, ways(s).wide!), `seed ${seed}`).not.toBe(0);
    }
    expect(Math.min(came.wide, came.lay), JSON.stringify(came)).toBeGreaterThan(0);
  });

  // Regression (a stranger's look, 2026-12-24): somebody who spent all his energy on cards was never told of HIGHBALL.
  it("speaks of HIGHBALL while its energy is left, to somebody who plays cards at the dogs and lays none", () => {
    for (const seed of [1, 2, 3, 4]) {
      const s = begun(seed);
      act(s, ways(s).lay);
      while (ways(s).foe !== undefined) act(s, ways(s).foe);
      act(s, ways(s).endTurn);
      const told: (Step | null)[] = [];
      for (; encounterOf(modelOf(s).obs)!.energy > 0; act(s, ways(s).foe ?? ways(s).ground)) told.push(asked(s));
      expect(told, `seed ${seed}`).toEqual(["after", "lay", "highball"]);
    }
  });

  // Regression (filmed, 2026-12-23): with the energy spent on the dogs and nothing laid, the ticket asked for END TURN, the
  // pull was punched, and the next ticket said that the turn had gone wrong.
  it("asks for no turn's end with nothing on the train, and punches a hole only for what was done", () => {
    for (const seed of [1, 2, 3, 4]) {
      const s = begun(seed);
      for (let w = ways(s); (w.foe ?? w.ground) !== undefined; w = ways(s)) act(s, w.foe ?? w.ground);
      expect(asked(s), `seed ${seed}`).toBeNull();
    }
    const s = begun(1);
    act(s, ways(s).lay);
    expect([asked(s), holes(s)]).toEqual(["foe", ["lay"]]);
    const from = modelOf(s);
    act(s, ways(s).endTurn);
    // One carriage is too short a train for Wide open: the lay is to be done once more.
    expect(holes(s)).toEqual(["end"]);
    const heard = [audio.model!(from, modelOf(s))].flat().map((a) => (a === null || typeof a === "string" ? a : a.sound));
    expect(heard).toContain("lesson.ticket");
    expect(heard).not.toContain("lesson.punch");
    // Passed over, it is not asked for again, and its hole comes once a card is played at a foe.
    act(s, ways(s).lay ?? ways(s).ground);
    expect(asked(s)).not.toBe("foe");
    act(s, ways(s).foe);
    expect(holes(s)).toContain("foe");
  });

  // Regression (played, 2026-12-23): the one card laid on the second turn was knocked off as it ended, and the third began
  // with an empty train and no word.
  it("asks for the lay again in a turn that begins with everything knocked off the train, or with less on it than Wide open wants, and once more in no other", () => {
    let lost = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const s = begun(seed);
      laysNone(s);
      act(s, ways(s).lay);
      while (ways(s).foe !== undefined) act(s, ways(s).foe);
      act(s, ways(s).endTurn);
      if (!fighting(s)) continue;
      lost += bare(s) ? 1 : 0;
      const lays = bare(s) || (asked(s) !== "wide" && after(s, ways(s).endTurn!)! < 2);
      expect(asked(s) === "lay", `seed ${seed}`).toBe(lays);
      if (lays) act(s, ways(s).lay);
      expect(asked(s)).not.toBe("lay");
    }
    expect(lost).toBeGreaterThan(0);
  });

  // Regression (filmed, 2026-12-23): with the game's own Motion off the ticket slid in and its light went on breathing.
  it("stands still with motion off: the ticket only comes and goes, and its light is steady", () => {
    const moves = (motion: "reduced" | "lively") => {
      const s = begun(1);
      s.setSettings({ motion });
      const last = new Map([...redraw(s, DESK, "desk").markup.matchAll(/@keyframes (lesson-[a-z]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)].map((m) => [m[1]!, m[2]!]));
      return { slides: [...last.values()].some((k) => k.includes("transform")), breathes: new Set((last.get("lesson-lit") ?? "").match(/opacity:[\d.]+/g)).size > 1 };
    };
    expect(moves("lively")).toEqual({ slides: true, breathes: true });
    expect(moves("reduced")).toEqual({ slides: false, breathes: false });
  });

  it("goes back a step with UNDO, and on again with the card", () => {
    const s = begun(3);
    expect(asked(s)).toBe("lay");
    act(s, ways(s).lay);
    expect([asked(s), holes(s)]).toEqual(["foe", ["lay"]]);
    s.undo();
    expect([asked(s), holes(s)]).toEqual(["lay", []]);
    act(s, ways(s).lay);
    expect([asked(s), holes(s)]).toEqual(["foe", ["lay"]]);
  });

  it("begins at its first step however often it is opened, and is in no run: not in the first on a device, nor in one after it", () => {
    const s = begun();
    act(s, ways(s).lay);
    expect(s.leaveTutorial()).toBe(true);
    s.openTutorial();
    s.settleNow();
    expect([asked(s), holes(s)]).toEqual(["lay", []]);
    s.leaveTutorial();
    for (const store of [page(), s])
      for (const seed of [1, 9]) {
        aRun(store, seed);
        laysNone(store);
        expect([modelOf(store).lesson, store.turnBack()]).toEqual([undefined, false]);
      }
  });
});

/** The turn as it stands and what its end would bring: every pile in its order, every die still to be thrown. */
function stands(s: Store<Shape>): unknown {
  const on = s.currentSession()!.copy();
  const now = on.obs();
  on.act(ways(s).endTurn!);
  return [now, on.obs()];
}
const missed = (s: Store<Shape>): string | null => modelOf(s).lesson?.missed ?? null;
const pressesAgain = (s: Store<Shape>): string | null => (s.send({ kind: "turnBack" }), s.settleNow(), missed(s));
/** Every card of the turn played and none laid, then END TURN. */
function laysNone(s: Store<Shape>): void {
  for (let w = ways(s); (w.foe ?? w.ground) !== undefined; w = ways(s)) act(s, w.foe ?? w.ground);
  act(s, ways(s).endTurn);
}

describe("a turn of the lesson that comes again", () => {
  it("is the turn it was, to the last card of the draw pile and the last number on the page, after a turn with nothing laid", () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const s = begun(seed);
      const began = stands(s);
      const pages = [redraw(s, DESK, "desk").markup, redraw(s, PHONE, "phone").markup];
      laysNone(s);
      expect(missed(s), `seed ${seed}`).toBe("lay");
      for (const [size, form] of [[DESK, "desk"], [PHONE, "phone"]] as const) {
        const at = ticket(s, size, form);
        expect(at, `seed ${seed}, ${form}`).not.toBeNull();
        expect(needed(s, size, form).filter((r) => meets(r, at!)), `seed ${seed}, ${form}, ${JSON.stringify(at)}`).toEqual([]);
      }
      expect(stands(s)).not.toEqual(began);
      expect(pressesAgain(s)).toBeNull();
      expect(stands(s), `seed ${seed}`).toEqual(began);
      expect([redraw(s, DESK, "desk").markup, redraw(s, PHONE, "phone").markup], `seed ${seed}`).toEqual(pages);
      // Played as the ticket asks, it is offered no more.
      expect(asked(s)).toBe("lay");
      act(s, ways(s).lay);
      while (ways(s).foe !== undefined) act(s, ways(s).foe);
      act(s, ways(s).endTurn);
      expect(missed(s), `seed ${seed}`).toBeNull();
    }
  });

  it("is offered once the turn has played out, not while it plays", () => {
    const s = begun(2);
    s.setSettings({ speed: "normal" });
    expect(s.press(ways(s).endTurn!)).toBeNull();
    expect([s.getSnapshot().shell.busy, missed(s)]).toEqual([true, null]);
    s.settleNow();
    expect(missed(s)).toBe("lay");
  });

  // Regression (filmed, 2026-12-23): the second turn came back asking what health Daisy will have, and so did the page
  // where the offer was passed over; the card on a carriage, which the turn was offered again for, was asked for only then.
  it("asks for the card on a carriage, on the second turn too, and where the player went on instead", () => {
    for (const goesOn of [false, true]) {
      const s = begun(1);
      laysNone(s);
      act(s, ways(s).endTurn);
      expect([encounterOf(modelOf(s).obs)!.turn, missed(s)]).toEqual([3, "lay"]);
      if (goesOn) act(s, ways(s).foe ?? ways(s).ground);
      else pressesAgain(s);
      expect([encounterOf(modelOf(s).obs)!.turn, asked(s)]).toEqual([goesOn ? 3 : 2, "lay"]);
      act(s, ways(s).lay);
      expect(asked(s)).toBe("after");
    }
  });

  it("is heard as two hands changing places, one card after another, and not at all with motion off", () => {
    for (const motion of ["lively", "reduced"] as const) {
      const s = begun(1);
      s.setSettings({ speed: "normal", motion });
      laysNone(s);
      const from = modelOf(s);
      pressesAgain(s);
      const drawn = [audio.model!(from, modelOf(s))].flat().flatMap((a) => (a !== null && typeof a !== "string" && a.sound === "card.draw" ? [a.after] : []));
      const [was, now] = [from, modelOf(s)].map((m) => encounterOf(m.obs)!.hand.map((h) => h.uid));
      expect(drawn.length).toBe(motion === "reduced" ? 0 : now!.filter((u) => !was!.includes(u)).length);
      expect(drawn).toEqual([...new Set(drawn)].sort((a, b) => a! - b!));
    }
  });

  it("is offered for energy left while a card could still be played at a foe", () => {
    const s = begun(1);
    act(s, ways(s).lay);
    expect([asked(s), encounterOf(modelOf(s).obs)!.energy > 0]).toEqual(["foe", true]);
    act(s, ways(s).endTurn);
    expect(missed(s)).toBe("foe");
    pressesAgain(s);
    expect(asked(s)).toBe("lay");
  });

  it("stands as it was played once the player goes on or has had two turns", () => {
    for (const goes of ["play", "end"] as const) {
      const s = begun(4);
      laysNone(s);
      if (goes === "play") act(s, ways(s).foe ?? ways(s).ground);
      else act(s, ways(s).endTurn);
      // Of the second turn, ended the same way, it is offered; the first is gone.
      expect(missed(s), goes).toBe(goes === "end" ? "lay" : null);
      if (goes !== "end") continue;
      s.send({ kind: "turnBack" });
      expect(encounterOf(modelOf(s).obs)!.turn).toBe(2);
      act(s, ways(s).endTurn);
      act(s, ways(s).endTurn);
      expect([encounterOf(modelOf(s).obs)!.turn, missed(s)]).toEqual([4, null]);
      const now = stands(s);
      s.send({ kind: "turnBack" });
      expect(stands(s)).toEqual(now);
    }
  });
});
