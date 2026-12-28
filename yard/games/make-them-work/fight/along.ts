// Who comes along. After every fight that is won one of those who signed in it may sit down on a chair of his; there are three, and
// in the next building they are in his row from the first day, on the first step. The order of the chairs is the order they work
// in, and he can change it on the map before any stop.

import type { PageRules } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { canCome } from "./door.ts";

export const CHAIRS = 3;

/** The page of the three chairs. `from`: who may sit down on one of them now, each kind once; nobody where he only looks at them, or once one of them sits. */
export type ChairsAsk = { readonly ask: "chairs"; readonly from: readonly string[]; /** Who has just sat down. */ readonly came: string | null };
/** `come`: on a free place in the order the others go aside, and with all chairs taken whoever sits there goes home. */
export type ChairsAct = { readonly do: "come"; readonly who: string; readonly at: number } | { readonly do: "move"; readonly from: number; readonly to: number } | { readonly do: "home"; readonly from: number } | { readonly do: "chairs" };

/** Who may come along of those who signed, the last first, each kind once. */
export const mayCome = (signed: readonly string[]): readonly string[] => [...new Set([...signed].reverse().filter(canCome))];

/** The row with somebody new on a chair. */
export const seated = (along: readonly string[], who: string, at: number): readonly string[] => (along.length < CHAIRS ? along.toSpliced(at, 0, who) : along.with(at, who));
export const moved = (along: readonly string[], from: number, to: number): readonly string[] => along.toSpliced(from, 1).toSpliced(to, 0, along[from]!);

export const CHAIRS_PAGE: PageRules<ChairsAsk, Mine> = {
  legal(_book, { own: { along, bears } }, { from }) {
    const places = Math.min(CHAIRS, along.length + 1), all = along.map((_, i) => i);
    return [
      ...from.flatMap((who) => Array.from({ length: places }, (_, at) => ({ key: `come:${who}@${at}`, do: "come" as const, who, at }))),
      ...all.flatMap((i) => all.flatMap((j) => (i === j ? [] : [{ key: `move:${i}@${j}`, do: "move" as const, from: i, to: j }]))),
      ...(bears === true ? all.map((i) => ({ key: `home:${i}`, do: "home" as const, from: i })) : []),
      { key: "done", do: "done" as const },
    ];
  },
  act(w, a) {
    const { own, asks } = w.s;
    if (a.do === "come") {
      own.along = [...seated(own.along, a.who, a.at)];
      asks[0] = { ask: "chairs", from: [], came: a.who };
    } else if (a.do === "move") own.along = [...moved(own.along, a.from, a.to)];
    else if (a.do === "home") own.along = own.along.toSpliced(a.from, 1);
    else asks.shift();
  },
};
