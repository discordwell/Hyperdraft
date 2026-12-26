// The numbers of a word at this moment, under what it means.

import type { Fight, Rules } from "../fight/seam.ts";
import { handsOn } from "../fight/seam.ts";
import { NOW } from "./words.ts";

/** What the numbers of a word are now, for a card that lies in a fight. */
export type Moment = (word: string) => readonly string[];
const moments = new WeakMap<Fight, Moment>();
/** The numbers of the fight as it is shown: how much of each ship's pull is held, and what has a hand on it. One fight, one moment: another is another. */
export function momentOf(rules: Pick<Rules, "pull" | "gripOn" | "caught" | "who" | "tell">, f: Fight): Moment {
  let it = moments.get(f);
  if (it === undefined) moments.set(f, (it = numbers(rules, f)));
  return it;
}
function numbers(rules: Pick<Rules, "pull" | "gripOn" | "caught" | "who" | "tell">, f: Fight): Moment {
  return (word) => {
    if (word === "caught" || word === "pull") {
      const lines = new Map<string, { readonly who: string; readonly say: (who: string) => string; n: number }>();
      // Those that are being held come first.
      for (const x of [...f.foes].sort((a, b) => rules.gripOn(f, b.id) - rules.gripOn(f, a.id))) {
        const pull = rules.pull(f, x), grip = rules.gripOn(f, x.id), who = rules.who(x.kind);
        if (pull === null) continue;
        const say = (name: string): string => NOW.caught(name, grip, pull, rules.caught(f, x)), had = lines.get(say(who));
        if (had === undefined) lines.set(say(who), { who, say, n: 1 }); else had.n += 1;
      }
      return [...lines.values()].map(({ who, say, n }) => say(NOW.times(who, n)));
    }
    if (word !== "held") return [];
    const ids = [...new Set(f.arms.flatMap((a) => (a.on === null ? [] : [a.on, ...(a.also ?? [])])))];
    return ids.length === 0 ? [NOW.none] : ids.map((id) => { const foe = f.foes.find((x) => x.id === id); return NOW.held(foe === undefined ? (rules.tell(f, id)?.title ?? "") : rules.who(foe.kind), handsOn(f, id).length); });
  };
}
