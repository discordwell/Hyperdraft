// Fixtures for the test hooks and screenshots (SPEC §14.2 FixtureSpec): a
// seeded new run, a wiki example after some of its actions, or the wine cellar
// with its first N stated shuffles and then empty ends of turn. Fixture
// sessions never write the save unless asked.

import type { Example, Game } from "@yard/core";
import { actionKey, buildExampleState } from "@yard/core";
import { examples, wineCellarExample } from "@yard/content-noir";
import { Session } from "../session/session.ts";
import { NEW_CLIENT_PROFILE } from "../session/profile.ts";
import { exampleAction } from "../../run/teach/guided.ts";

export type FixtureSpec =
  | { readonly newRun: { readonly seed: number; readonly difficulty: "regular" | "hard"; readonly coldOpen?: string } }
  | { readonly example: string; readonly at: "start" | "end" | number }
  | { readonly cellar: { readonly shuffles: number; readonly emptyTurns: number } };

function act(s: Session, key: string): void {
  const r = s.act(key);
  if (!r.ok) throw new Error(`fixture action ${key} refused: ${r.reason}`);
}

/** The wine cellar with only its first `shuffles` stated shuffles, then `emptyTurns` ends of turn with nothing spent (SPEC §5.3's fixture). */
export function cellarSession(game: Game, spec: { readonly shuffles: number; readonly emptyTurns: number }): Session {
  const setup = { ...wineCellarExample.setup, shuffles: wineCellarExample.setup.shuffles.slice(0, spec.shuffles) };
  const s = new Session(game, buildExampleState(game, setup), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
  for (let i = 0; i < spec.emptyTurns; i++) act(s, actionKey({ t: "endTurn", spend: [], optionalFirst: false }));
  return s;
}

/** An executable example after `at` of its actions. Only content's examples are reachable until request K9 exports the wiki's. */
export function exampleSession(game: Game, id: string, at: "start" | "end" | number): Session {
  const ex: Example | undefined = examples.find((e) => e.id === id);
  if (ex === undefined) throw new Error(`example ${id} is not reachable from the client yet (request K9)`);
  const s = new Session(game, buildExampleState(game, ex.setup), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
  const actions = ex.script.flatMap((st) => ("act" in st ? [st.act] : []));
  const n = at === "start" ? 0 : at === "end" ? actions.length : at;
  for (const a of actions.slice(0, n)) act(s, actionKey(exampleAction(ex.setup, a)));
  return s;
}
