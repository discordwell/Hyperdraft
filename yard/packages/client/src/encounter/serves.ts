// What of the hand serves the case now: a card with a symbol for the open step stands up in the row by itself, and that
// symbol is yellow on its foot (frame.md 3: "what serves the case stands up"). With two or more steps open nearly every
// card would stand, which says nothing: then only the symbols say it.

import type { CardSymbol, CardView, EncounterView, HandCardView, StepKey, StepView } from "@yard/core";
import { openKeys, stepsOf } from "./beats.ts";
import { openBeatIndex } from "@yard/core";

export type Serves = {
  /** The symbols an open step takes, and the optional one, the wild with them. */
  readonly lit: ReadonlySet<CardSymbol>;
  /** The cards that stand up. */
  readonly up: ReadonlySet<number>;
};

type ShownBeats = readonly { readonly steps: readonly { readonly key: StepKey; readonly filled: boolean }[] }[];

/** `shown`: the steps as presented, so a card sinks as the symbols that close its step land. */
export function servesOf(enc: EncounterView, shown: ShownBeats, hand: readonly number[], faceOf: (uid: number) => CardView | HandCardView | null): Serves {
  const at = openBeatIndex(shown);
  const open = at < shown.length && enc.beats[at]?.nextTurn !== true ? openKeys(shown) : new Set<StepKey>();
  const takes = (steps: readonly Pick<StepView, "goals">[]): Set<CardSymbol> => {
    const all = new Set<CardSymbol>(steps.flatMap((s) => s.goals.flatMap((g) => (g.goal === "symbols" ? g.accepts : []))));
    return all.size > 0 ? all.add("wild") : all;
  };
  const asks = stepsOf(enc.beats).filter((s) => open.has(s.key));
  const main = takes(asks);
  // Regression (a newcomer on Hard, 2026-12-25): a book lay dark on Sleeve Card and filled the chalk marks. It lights, and the card stays down.
  const lit = takes([...asks, ...(enc.optional === null || enc.optional.filled ? [] : [enc.optional])]);
  const up = hand.filter((uid) => {
    const face = faceOf(uid);
    if (face === null) return false;
    const dead = "deadSymbols" in face && face.deadSymbols.length > 0;
    return dead ? main.size > 0 && enc.drinking.relief.deadSpendsWild : face.symbols.some((s) => main.has(s));
  });
  return { lit, up: new Set(open.size > 1 && up.length >= Math.max(2, hand.length - 1) ? [] : up) };
}
