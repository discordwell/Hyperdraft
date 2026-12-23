// How a player makes an action on the page now (page.ts `ShellHooks.gesture`), read by the page's hooks and by the
// checks that draw a page in Node: a look's answer is made on the shell's shared look (ui/sort.ts `sortGesture`), any
// order of its cards listed or not; every other legal action by the game's own gesture table (game.ts `Gestures`).

import type { GameClient, GameShape, Legal, ObsOf } from "../game.ts";
import type { Gesture } from "../page.ts";
import { lookIn, sortGesture } from "../ui/sort.ts";

export function gestureFor<G extends GameShape>(game: Pick<GameClient<G>, "gestures" | "sort">, key: string, legal: readonly Legal<G>[], obs: ObsOf<G> | null): Gesture | null {
  const look = lookIn(game, obs);
  if (look !== null) return sortGesture(look, key);
  const l = legal.find((x) => (x.key as string) === key);
  return obs === null || l === undefined ? null : game.gestures(l, obs);
}
