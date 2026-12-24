// The first fight's lesson as a player meets it: which step the page asks for, where its ticket stands, and when it says
// nothing. Every seed's first hand, either opening, any of Buck's cards, by a mouse and by a finger.
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/lesson.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import type { ActionKey, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { storageKey } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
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
/** Nothing rides the train, and nothing is laid to. */
const bare = (s: Store<Shape>): boolean => modelOf(s).obs!.fight!.train.flatcars.every((f) => f.card === null) && modelOf(s).obs!.lays.length === 0;
/** The holes in the ticket's stub. */
const holes = (s: Store<Shape>): readonly Step[] => punched(modelOf(s).lesson!);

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
        // The lay again only where a foe has knocked everything off the train.
        if (step === "lay") expect(bare(s), `seed ${seed}`).toBe(true);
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

  // Regression (filmed, 2026-12-23): with the energy spent on the dogs and nothing laid, the ticket asked for END TURN, the
  // pull was punched, and the next ticket said that the turn had gone wrong.
  it("asks for no turn's end with nothing on the train, and punches a hole only for what was done", () => {
    for (const seed of [1, 2, 3, 4]) {
      const s = begun(page(memoryStore()), seed);
      for (let w = ways(s); (w.foe ?? w.ground) !== undefined; w = ways(s)) act(s, w.foe ?? w.ground);
      expect(asked(s), `seed ${seed}`).toBeNull();
    }
    const s = begun(page(memoryStore()), 1);
    act(s, ways(s).lay);
    expect([asked(s), holes(s)]).toEqual(["foe", ["lay"]]);
    const from = modelOf(s);
    act(s, ways(s).endTurn);
    expect(holes(s)).toEqual(["lay", "end"]);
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
  it("asks for the lay again in a turn that begins with everything knocked off the train, and once more in no other", () => {
    let lost = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const s = begun(page(memoryStore()), seed);
      laysNone(s);
      act(s, ways(s).lay);
      while (ways(s).foe !== undefined) act(s, ways(s).foe);
      act(s, ways(s).endTurn);
      if (!fighting(s)) continue;
      lost += bare(s) ? 1 : 0;
      expect(asked(s) === "lay", `seed ${seed}`).toBe(bare(s));
      if (bare(s)) act(s, ways(s).lay);
      expect(asked(s)).not.toBe("lay");
    }
    expect(lost).toBeGreaterThan(0);
  });

  // Regression (filmed, 2026-12-23): with the game's own Motion off the ticket slid in and its light went on breathing.
  it("stands still with motion off: the ticket only comes and goes, and its light is steady", () => {
    const moves = (motion: "reduced" | "lively") => {
      const s = begun(page(memoryStore()), 1);
      s.setSettings({ motion });
      const last = new Map([...redraw(s, DESK, "desk").markup.matchAll(/@keyframes (lesson-[a-z]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)].map((m) => [m[1]!, m[2]!]));
      return { slides: [...last.values()].some((k) => k.includes("transform")), breathes: new Set((last.get("lesson-lit") ?? "").match(/opacity:[\d.]+/g)).size > 1 };
    };
    expect(moves("lively")).toEqual({ slides: true, breathes: true });
    expect(moves("reduced")).toEqual({ slides: false, breathes: false });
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

/** The run's state as the browser keeps it: every pile in its order, every die still to be thrown. */
const stateIn = (storage: KeyValueStore): unknown => (JSON.parse(storage.getItem(storageKey(client.ns, "save"))!) as { readonly state: unknown }).state;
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
      const storage = memoryStore();
      const s = begun(page(storage), seed, seed % 4);
      if (seed % 2 === 0) begun(s, seed, seed % 4);
      const began = stateIn(storage);
      const pages = [redraw(s, DESK, "desk").markup, redraw(s, PHONE, "phone").markup];
      laysNone(s);
      expect(missed(s), `seed ${seed}`).toBe("lay");
      for (const [size, form] of [[DESK, "desk"], [PHONE, "phone"]] as const) {
        const at = ticket(s, size, form);
        expect(at, `seed ${seed}, ${form}`).not.toBeNull();
        expect(needed(s, size, form).filter((r) => meets(r, at!)), `seed ${seed}, ${form}, ${JSON.stringify(at)}`).toEqual([]);
      }
      expect(stateIn(storage)).not.toEqual(began);
      expect(pressesAgain(s)).toBeNull();
      expect(stateIn(storage), `seed ${seed}`).toEqual(began);
      expect([redraw(s, DESK, "desk").markup, redraw(s, PHONE, "phone").markup], `seed ${seed}`).toEqual(pages);
      // Played as the ticket asks, it is offered no more.
      expect(asked(s)).toBe("lay");
      act(s, ways(s).lay);
      while (ways(s).foe !== undefined) act(s, ways(s).foe);
      act(s, ways(s).endTurn);
      expect(missed(s), `seed ${seed}`).toBeNull();
    }
  });

  it("comes again after the page was closed on it, in the turn and past its end", () => {
    const storage = memoryStore();
    const began = ((s) => (act(s, ways(s).foe), s))(begun(page(storage), 3));
    began.undo();
    const state = stateIn(storage);
    act(began, ways(began).foe);
    const second = page(storage);
    second.continueRun();
    laysNone(second);
    const third = page(storage);
    third.continueRun();
    expect(missed(third)).toBe("lay");
    expect(pressesAgain(third)).toBeNull();
    expect(stateIn(storage)).toEqual(state);
    expect(asked(third)).toBe("lay");
    const fourth = page(storage);
    fourth.continueRun();
    expect([asked(fourth), missed(fourth)]).toEqual(["lay", null]);
  });

  it("is offered once the turn has played out, not while it plays", () => {
    const s = begun(page(memoryStore()), 2);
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
      const s = begun(page(memoryStore()), 1);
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
      const s = begun(page(memoryStore()), 1);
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
    const s = begun(page(memoryStore()), 1);
    act(s, ways(s).lay);
    expect([asked(s), encounterOf(modelOf(s).obs)!.energy > 0]).toEqual(["foe", true]);
    act(s, ways(s).endTurn);
    expect(missed(s)).toBe("foe");
    pressesAgain(s);
    expect(asked(s)).toBe("lay");
  });

  it("stands as it was played once the player goes on, skips the lesson or has had two turns", () => {
    for (const goes of ["play", "end", "skip"] as const) {
      const storage = memoryStore();
      const s = begun(page(storage), 4);
      laysNone(s);
      if (goes === "play") act(s, ways(s).foe ?? ways(s).ground);
      else if (goes === "skip") s.send({ kind: "local", msg: { t: "lesson", to: "skip" } });
      else act(s, ways(s).endTurn);
      // Of the second turn, ended the same way, it is offered; the first is gone.
      expect(missed(s), goes).toBe(goes === "end" ? "lay" : null);
      if (goes !== "end") continue;
      s.send({ kind: "turnBack" });
      expect(encounterOf(modelOf(s).obs)!.turn).toBe(2);
      act(s, ways(s).endTurn);
      act(s, ways(s).endTurn);
      expect([encounterOf(modelOf(s).obs)!.turn, missed(s)]).toEqual([4, null]);
      const now = stateIn(storage);
      s.send({ kind: "turnBack" });
      expect(stateIn(storage)).toEqual(now);
    }
  });

  it("is in no run past a device's first, where the lesson says nothing", () => {
    const storage = memoryStore();
    const s = begun(page(storage), 9);
    for (let i = 0; i < 80 && s.getSnapshot().legal.length > 0 && fighting(s); i++) act(s, ways(s).endTurn);
    s.toTitle();
    begun(s, 10);
    laysNone(s);
    expect(modelOf(s).lesson).toBeUndefined();
    expect(s.turnBack()).toBe(false);
  });
});
