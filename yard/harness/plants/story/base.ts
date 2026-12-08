// What the story plants share: each takes the game's bible (Four Dollars' when the game has none, so a plant can be
// made on any game), changes one thing, and hands the check that bible alone, so the red is the plant's.

import type { Line, Scene, Story } from "../../../packages/lint/src/story/index.ts";
import { bibleOf } from "../../checks/story/run.ts";
import type { StoryCtx } from "../../checks/story/run.ts";
import type { Ctx, Game } from "../../checks/types.ts";

export async function onBible(game: Game, ctx: Ctx, change: (s: Story) => Story): Promise<{ readonly game: Game; readonly ctx: Ctx }> {
  const bible = (await bibleOf(ctx.root, ctx.gameId)) ?? (await bibleOf(ctx.root, "four-dollars"));
  if (bible === null) throw new Error("no bible to plant into: games/four-dollars/bible/story.ts is missing");
  const planted: StoryCtx = { ...ctx, story: { bible: change(bible), content: null } };
  return { game, ctx: planted };
}

/** The story with one scene changed. */
export const withScene = (s: Story, key: string, f: (x: Scene) => Scene): Story => {
  if (!s.scenes.some((x) => x.key === key)) throw new Error(`no scene ${key} to plant into`);
  return { ...s, scenes: s.scenes.map((x) => (x.key === key ? f(x) : x)) };
};

export const addLine = (x: Scene, l: Line): Scene => ({ ...x, lines: [...(x.lines ?? []), l] });

/** A scene's states without these facts. */
export const unstate = (x: Scene, ...facts: readonly string[]): Scene => ({ ...x, states: (x.states ?? []).filter((f) => !facts.includes(f)) });
export const state = (x: Scene, ...facts: readonly string[]): Scene => ({ ...x, states: [...(x.states ?? []), ...facts] });
