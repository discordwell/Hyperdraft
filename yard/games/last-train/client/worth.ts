// Which of the places a card in hand can go to does more there than at another: a carriage where it activates twice or keeps
// its card, a foe it fells.
//
// The owner, 2026-12-24: "What is picked up shows every place that takes it." Every place is marked, and one that matters
// more than another just now is marked another way (place-mark.tsx). Where they are all alike none is.

import { useEffect, useState } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { PlayAhead, TurnAhead } from "../mechanics/train/forecast.ts";
import type { FightObs, Model } from "./shape.tsx";
import { aheadWith } from "./ahead.tsx";
import { DROP } from "./shape.tsx";
import { laysOf, playsOf } from "./table.tsx";

/** What a turn leaves, each number the better the larger it is. */
type Worth = readonly number[];
const worthOf = (a: TurnAhead): Worth => [
  a.won ? 1 : 0,
  -Object.values(a.foes).reduce((n, f) => n + (f.falls === null ? f.n : 0), 0),
  Object.values(a.foes).filter((f) => f.falls !== null).length,
  a.daisy.falls ? 0 : a.daisy.n,
  a.next.draw,
  a.next.energy,
  a.heat.n,
  -a.acts.reduce((n, x) => n + x.loses.length, 0),
  -a.sitsOut.length,
];

const beats = (a: Worth, b: Worth): boolean => a.every((n, i) => n >= b[i]!) && a.some((n, i) => n > b[i]!);

/** Those that leave more than some other place does, and no less than any: none where all are alike. Pure. */
export function worthMore<K>(places: ReadonlyMap<K, Worth>): ReadonlySet<K> {
  const all = [...places];
  return new Set(all.filter(([, w]) => all.some(([, v]) => beats(w, v)) && !all.some(([, v]) => beats(v, w))).map(([k]) => k));
}

/** A way the card can go: laid on a carriage, or played on a foe. */
export type Goes = { readonly place: string } & ({ readonly lay: number } | { readonly play: ActionKey; readonly foe: number });

/** Every carriage and every foe a card can go to now. The open ground is one place, and no other is like it. */
export const goesOf = (legal: Model["legal"], card: number): readonly Goes[] => [
  ...laysOf(legal, card).map((x) => ({ place: DROP.flatcar(x.flatcar), lay: x.flatcar })),
  ...playsOf(legal, card).flatMap((x) => (x.target === null ? [] : [{ place: DROP.foe(x.target), play: x.key, foe: x.target }])),
];

/** The places among `goes` that matter more now. */
export function placesWorth(fight: FightObs, card: number, goes: readonly Goes[]): ReadonlySet<string> {
  const read = reading(fight, card, goes);
  while (!read.next());
  return read.found();
}

/** The same a place at a time, for a page that is to answer the press first. */
function reading(fight: FightObs, card: number, goes: readonly Goes[]) {
  const [lays, falls, left] = [new Map<string, Worth>(), new Set<string>(), [...goes]];
  return {
    /** Reads one more; whether that was the last. */
    next: (): boolean => {
      const g = left.shift();
      if (g === undefined) return true;
      const a = aheadWith(fight, { lever: "end", ...("lay" in g ? { lay: { card, flatcar: g.lay } } : { play: g.play }) });
      if (a === null) return false;
      if ("lay" in g) lays.set(g.place, worthOf(a));
      else {
        const him = (a as PlayAhead).now.foes[String(g.foe)];
        if (him !== undefined && him.sure && him.n === 0) falls.add(g.place);
      }
      return false;
    },
    found: (): ReadonlySet<string> => new Set([...worthMore(lays), ...falls]),
  };
}

const NONE: ReadonlySet<string> = new Set();

/** The places of the card in hand or in the air that matter more, once they are read: each takes 3 ms at a desk and more on a phone, so the marks themselves stand before it. */
export function usePlacesWorth(fight: FightObs | null, card: number | null, legal: Model["legal"]): ReadonlySet<string> {
  const [had, setHad] = useState<{ readonly fight: FightObs; readonly card: number; readonly found: ReadonlySet<string> } | null>(null);
  useEffect(() => {
    const goes = fight === null || card === null ? [] : goesOf(legal, card);
    if (fight === null || card === null || goes.length === 0) return;
    const read = reading(fight, card, goes);
    let timer = setTimeout(function go() {
      if (read.next()) setHad({ fight, card, found: read.found() });
      else timer = setTimeout(go, 0);
    }, 0);
    return () => clearTimeout(timer);
    // What a card can do is the fight's as it stands.
  }, [fight, card]);
  return had !== null && had.fight === fight && had.card === card ? had.found : NONE;
}
