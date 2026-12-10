// What the story plants share: each takes the game's bible (Four Dollars' when the game has none, so a plant can be
// made on any game), changes one thing, and hands the check that bible alone, so the red is the plant's.

import type { Line, Scene, Story } from "../../../packages/lint/src/story/index.ts";
import { bibleOf, contentOf } from "../../checks/story/run.ts";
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

/**
 * A plant on a game's built content, read as the checks read it (run.ts `contentOf`): the game with one change, or, when
 * the game holds nothing to change, the first game's (whose content has every part a plant changes). The bible is left
 * out, so the red is the content's.
 */
export async function onContent(game: Game, ctx: Ctx, change: (g: Game) => Game | null): Promise<{ readonly game: Game; readonly ctx: Ctx }> {
  let id = ctx.gameId;
  let changed = change(game);
  if (changed === null) {
    const { loadGame } = await import("../../cmd/check.ts");
    id = "four-dollars";
    changed = change(await loadGame(id));
    if (changed === null) throw new Error("no content to plant into: the first game's content has no part this plant changes");
  }
  const content = (await contentOf(changed, id, null)).story;
  const planted: StoryCtx = { ...ctx, story: { bible: null, content } };
  return { game: changed, ctx: planted };
}
