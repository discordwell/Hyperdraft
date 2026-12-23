// The lesson inside the engine: its six steps are states the game opens by itself (`Engine.starts`), so nothing of them is
// saved, counted or recorded and the run in the slot waits. In a step only what it leaves open is legal.

import type { Action, GameState, Observation } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Engine, Legal, ModelInput } from "../../../../packages/shell/src/game.ts";
import type { Shape, Tried } from "../engine.tsx";
import { MOULT_KEY } from "../stage/keys.ts";
import type { Asks, Deed, Ends } from "./steps.ts";
import { STEPS, SHUT, cardOf, isEnd, nowIn } from "./steps.ts";

/** She has pointed at the moult for as long as it takes to read: a deed of its own, so that what is open after it is the state's to say. */
export const LOOK = "lesson:look" as ActionKey;
export const startOf = (n: number): string => `step-${n}`;

/** A step as it will begin, reckoned before it is asked for (`readies`), and what is seen of it. */
const ready = new Map<string, Taught>(), known = new WeakMap<GameState, Observation>();
/** Whoever opens a step after these opens it at once: on the press that closes the opening it took a tenth of a second (2026-12-23). Each a thing by itself, for none is to hold the page long; what ending the turn costs is counted once for a state (engine.tsx `endsOf`). */
export const readies = (engine: Engine<Shape>, name: string): readonly (() => void)[] => [
  () => void ready.set(name, engine.starts![name]!(0) as Taught),
  () => { const state = ready.get(name); if (state !== undefined) known.set(state, engine.observe(state)); },
  ...[null, [MOULT_KEY as ActionKey]].map((about) => () => { const state = ready.get(name); if (state !== undefined) (known.get(state) as Tried | undefined)?.ends?.(about); }),
];

/** What is known of a step that is ready, for a page that draws it beforehand. */
export function comingAs(engine: Engine<Shape>, name: string): Pick<ModelInput<Shape>, "obs" | "shown" | "view" | "legal"> | null {
  const state = ready.get(name), obs = state === undefined ? undefined : known.get(state);
  return state === undefined || obs === undefined ? null : { obs, shown: obs, view: engine.present(state), legal: engine.legal(obs) };
}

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

function taken(name: string): Taught | undefined {
  const had = ready.get(name);
  ready.delete(name);
  return had;
}

export const withLesson = (inner: Engine<Shape>): Engine<Shape> => {
  const observe = (state: Taught): Observation => {
    const had = known.get(state);
    if (had !== undefined) return had;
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
    starts: { ...inner.starts, ...Object.fromEntries(STEPS.map((s, i) => [startOf(i + 1), (): Taught => taken(startOf(i + 1)) ?? { ...s.begins(), lesson: { n: i + 1, looked: false } }])) },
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
