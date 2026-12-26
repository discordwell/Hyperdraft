// What whoever you have pinned it on (Pin It on Him) will put on the steps as he falls: drawn there as a promise, from the
// moment the card is held over him until he is down.

import type { StepKey } from "@yard/core";
import { useRef } from "react";
import type { Session } from "../shared/session/session.ts";

type Owed = { readonly on: ReadonlyMap<StepKey, number>; readonly men: readonly number[] };
const NOBODY: Owed = { on: new Map(), men: [] };

/** `session`: null while a deed is still shown, when the promise stands as it was until one of the men is down. `key`: the play that would pin it on one more. */
export function useOwed(session: Session | null, key: string | null, standing: readonly { readonly uid: number; readonly hp: number }[]): ReadonlyMap<StepKey, number> {
  const was = useRef<Owed>(NOBODY);
  if (session === null) return was.current.men.every((uid) => standing.some((e) => e.uid === uid && e.hp > 0)) ? was.current.on : NOBODY.on;
  const screen = session.obs().screen;
  const men = screen.view === "encounter" ? screen.enemies.filter((e) => e.pinned !== undefined).map((e) => e.uid) : [];
  const rest = men.length === 0 ? NOBODY.on : session.pinsOwe(null);
  was.current = { on: rest, men };
  return key === null ? rest : session.pinsOwe(key);
}
