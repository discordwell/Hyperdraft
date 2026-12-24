// A run as the page holds it, for what only the page keeps: how far Undo goes back.

import type { GameState } from "../../../../packages/core/src/index.ts";

export type Session = { act(key: string): unknown; legal(): readonly { readonly key: string }[]; obs(): { readonly run: { readonly gold: number }; readonly screen: { readonly view: string } }; undoDepth(): number; undo(): boolean };
/** The run on the page. The client is no part of this project's types, so it is asked for by its address (as in music.test.ts). */
export async function onPage(state: GameState): Promise<Session> {
  const [{ Session: made }, { engine }] = await Promise.all(["../../../../packages/shell/src/session/session.ts", "../../client/engine.tsx"].map((at) => import(new URL(at, import.meta.url).href)));
  return made.fixture({ id: "moult", engine, ns: "moult" }, state, engine.profiles.fresh) as Session;
}
/** Does each of these, the first way that begins so, and says how many steps Undo reaches back after each. */
export const depths = (s: Session, ...all: readonly string[]): number[] => all.map((starts) => {
  const key = s.legal().find((l) => l.key.startsWith(starts))?.key;
  if (key === undefined) throw new Error(`no ${starts} among ${s.legal().map((l) => l.key).join(" ")}`);
  s.act(key);
  return s.undoDepth();
});
/** Takes back all that can be, and says how many steps that was. */
export const back = (s: Session): number => { let n = 0; while (s.undoDepth() > 0 && s.undo()) n++; return n; };
