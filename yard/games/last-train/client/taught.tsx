// What a fight says once, the first time it matters, in a line beside the thing itself: the lever, the first time it can
// be pulled past End turn, and the sight, the first time there are two foes to set it on. Each is kept on this device
// once it has been said for a turn, across runs, as the wiki keeps the furthest act; a fixture's page keeps nothing.

import type { CSSProperties } from "react";
import { useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";

export type Lesson = "lever" | "sight";
const LESSONS: readonly Lesson[] = ["lever", "sight"];

const keyOf = (ns: string): string => `${ns}.taught`;

/** What this device has been told; nothing where it keeps nothing. */
export function readTaught(kept: { getItem(key: string): string | null } | null, ns: string): readonly Lesson[] {
  try {
    const had: unknown = JSON.parse(kept?.getItem(keyOf(ns)) ?? "[]");
    return Array.isArray(had) ? LESSONS.filter((l) => had.includes(l)) : [];
  } catch {
    return [];
  }
}

/** The lessons told, and how one is marked told. `off`: a page that is no run of the player's says none. */
export function useTaught(): { readonly told: readonly Lesson[]; readonly tell: (l: Lesson) => void; readonly off: boolean } {
  const store = useStore();
  const [told, setTold] = useState(() => readTaught(store.deviceStore(), store.game.ns));
  const tell = (l: Lesson): void => {
    setTold((had) => (had.includes(l) ? had : [...had, l]));
    if (store.sessionMode() !== "run") return;
    try {
      const kept = store.deviceStore();
      const had = readTaught(kept, store.game.ns);
      if (!had.includes(l)) kept?.setItem(keyOf(store.game.ns), JSON.stringify([...had, l]));
    } catch {
      // A store that is blocked keeps it for this fight only.
    }
  };
  return { told, tell, off: store.sessionMode() !== "run" };
}

/** Where a line's pointer stands on its ticket: the side it leaves by, and how far along it. */
export type Points = { readonly side: "right" | "left" | "down"; readonly at: number };

/** A lesson's line on a bone ticket, its corner pointing at what it is about. */
export function Ticket(props: { readonly lesson: Lesson; readonly line: string; readonly rect: Rect; readonly points: Points; readonly px?: number }) {
  const { side, at: along } = props.points;
  const nib: CSSProperties =
    side === "right" ? { right: -8, top: along, transform: "rotate(45deg)" } : side === "down" ? { bottom: -8, left: along, transform: "rotate(135deg)" } : { left: -8, top: along, transform: "rotate(-135deg)" };
  return (
    <span data-lesson={props.lesson} data-words="line" style={{ ...at(props.rect, { height: undefined }), boxSizing: "border-box", padding: "7px 10px", borderRadius: 8, border: "2px solid var(--game-ink-plum)", background: "var(--paper)", color: "var(--on-paper)", fontSize: props.px ?? 15, fontWeight: 600, lineHeight: 1.28, textWrap: "balance", pointerEvents: "none", zIndex: "calc(var(--z-live) + 2)" } as CSSProperties}>
      {props.line}
      <i aria-hidden="true" style={{ position: "absolute", width: 12, height: 12, background: "inherit", border: "solid var(--game-ink-plum)", borderWidth: "2px 2px 0 0", ...nib }} />
    </span>
  );
}
