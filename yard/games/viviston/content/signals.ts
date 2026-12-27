// The signals are the story's (story/signals.ts): what each says, its choices, and what they cost and give, in the verbs of
// the run. The parts they give by name are the pool's (parts/found.ts).

import type { Signal } from "../rules/types.ts";
import { type SignalId, SIGNALS as TALES } from "../story/signals.ts";
import { GIVEN } from "./parts/found.ts";
import type { RunUse } from "./verbs.ts";

type S = Signal<RunUse>;
const given: Readonly<Record<string, Readonly<Record<string, string>>>> = GIVEN;

/** A part that is given by name comes beside whatever else a choice gives, and stands in for the one the story has there. */
const gives = (signal: string, c: S["choices"][number]): S["choices"][number] => {
  const id = given[signal]?.[c.id];
  if (id === undefined) return c;
  return { ...c, gain: [...c.gain.filter((u) => u.v !== "card"), { v: "card", id }] };
};

export const SIGNALS = Object.fromEntries(Object.entries<S>(TALES).map(([id, s]) => [id, { ...s, choices: s.choices.map((c) => gives(id, c)) }])) as Record<string, S> as Readonly<Record<SignalId, S>>;
