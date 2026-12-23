// The lesson inside the engine: its six steps are states the game opens by itself (`Engine.starts`), so nothing of them is
// saved, counted or recorded and the run in the slot waits. In a step only what it leaves open is legal.

import type { Action, GameState, Observation } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Engine, Legal } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../engine.tsx";
import { MOULT_KEY } from "../stage/keys.ts";
import type { Asks, Deed, Ends } from "./steps.ts";
import { STEPS, SHUT, cardOf, isEnd, nowIn } from "./steps.ts";

/** She has pointed at the moult for as long as it takes to read: a deed of its own, so that what is open after it is the state's to say. */
export const LOOK = "lesson:look" as ActionKey;
export const startOf = (n: number): string => `step-${n}`;

/** Which step a state is of, and whether she has looked. */
type Mark = { readonly n: number; readonly looked: boolean };
type Taught = GameState & { readonly lesson?: Mark };
/** A step as the page draws it. */
export type Lesson = { readonly n: number; readonly name: string; readonly now: Asks | Ends };

export const lessonOf = (o: Observation | null): Lesson | null => (o as { readonly lesson?: Lesson } | null)?.lesson ?? null;

const openIn = (l: Lesson): readonly Deed[] => (isEnd(l.now) ? [] : [...l.now.does, ...(l.now.open ?? [])]);
/** What an action of the fight is to the lesson. */
function deedOf(o: Observation, l: Legal<Shape>): string | null {
  const a = l.action;
  if (a.t === "endTurn") return "end";
  if (l.key === MOULT_KEY) return "moult";
  const card = a.t === "play" && o.screen.view === "encounter" ? o.screen.hand.find((c) => c.uid === a.card) : undefined;
  return card === undefined ? null : cardOf(card);
}

export const withLesson = (inner: Engine<Shape>): Engine<Shape> => {
  const observe = (state: Taught): Observation => {
    const o = inner.observe(state);
    if (state.lesson === undefined || o.screen.view !== "encounter") return o;
    const { n, looked } = state.lesson, lesson: Lesson = { n, name: STEPS[n - 1]!.name, now: nowIn(n, o, looked) }, open = openIn(lesson) as readonly string[];
    const hand = o.screen.hand.map((c) => (open.includes(cardOf(c)) ? c : { ...c, why: c.why ?? SHUT }));
    return { ...o, screen: { ...o.screen, hand }, lesson } as Observation;
  };
  const legal = (o: Observation): readonly Legal<Shape>[] => {
    const lesson = lessonOf(o);
    if (lesson === null) return inner.legal(o);
    const open = openIn(lesson) as readonly (string | null)[];
    const look: readonly Legal<Shape>[] = open.includes("look") ? [{ key: LOOK, action: { t: "look" } as unknown as Action }] : [];
    return [...inner.legal(o).filter((l) => open.includes(deedOf(o, l))), ...look];
  };
  return {
    ...inner,
    starts: { ...inner.starts, ...Object.fromEntries(STEPS.map((s, i) => [startOf(i + 1), (): Taught => ({ ...s.begins(), lesson: { n: i + 1, looked: false } })])) },
    observe,
    legal,
    step: (state: Taught, key) => {
      const { lesson } = state;
      if (lesson === undefined) return inner.step(state, key);
      const l = legal(observe(state)).find((x) => x.key === key);
      if (l === undefined) return { ok: false, reason: SHUT };
      if (key === LOOK) return { ok: true, state: { ...state, lesson: { ...lesson, looked: true } } as Taught, action: l.action, log: [] };
      const r = inner.step(state, key);
      return r.ok ? { ...r, state: { ...r.state, lesson } as Taught } : r;
    },
    name: (o, key) => (key === LOOK ? "Read Moult" : inner.name(o, key)),
  };
};
