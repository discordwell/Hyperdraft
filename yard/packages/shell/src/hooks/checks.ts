// What only a page under test reads of its game: the frames its checks draw, and what the game says of its own pages
// (game.ts `FrameSource`, `FactsTable`). A built page has in place of each the function that fetches it (node/checks.ts),
// so no player waits for them.

import type { FactsTable, FrameSource, GameClient, GameShape } from "../game.ts";

export type Checks<G extends GameShape> = { readonly frames: FrameSource<G>; readonly facts: FactsTable<G> };

type Late<T> = T | (() => Promise<T>);
const given = <G extends GameShape>(game: GameClient<G>): { readonly frames: Late<FrameSource<G>>; readonly facts: Late<FactsTable<G>> } => game;

/** The two where the client carries them; null in a built page, which has yet to fetch them (`fetchChecks`). */
export function checksOf<G extends GameShape>(game: GameClient<G>): Checks<G> | null {
  const { frames, facts } = given(game);
  return typeof frames === "function" || typeof facts === "function" ? null : { frames, facts };
}

export async function fetchChecks<G extends GameShape>(game: GameClient<G>): Promise<Checks<G>> {
  const { frames, facts } = given(game);
  const [a, b] = await Promise.all([typeof frames === "function" ? frames() : frames, typeof facts === "function" ? facts() : facts]);
  return { frames: a, facts: b };
}
