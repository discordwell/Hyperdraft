// What is said or shown once on this device in a run, beside the tutorial's lesson (lesson.ts), and kept across runs, as the wiki
// keeps the furthest act; a fixture's page keeps nothing. In words, the sight: the first time there are two foes to set it
// on, in a line beside one of them, told once it has stood for a turn.
// That a press hurries a long turn on is shown without words, on the lever, and is kept once the player has done it; so
// is that a press marks a stop on the act's chart, which every stop ahead says until then (chart.tsx `stopSaid`).

import type { CSSProperties } from "react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";

/** `lever` is told no more: a device that has it fought before the lesson was there. `plays`: a fight has been fought here, and how a card is played and laid is known. */
export type Taught = "lever" | "sight" | "hurry" | "mark" | "plays";
const TAUGHT: readonly Taught[] = ["lever", "sight", "hurry", "mark", "plays"];

/** The turn of a fight by which its player has played cards enough to be told no more how. */
export const PLAYS_BY = 3;

const keyOf = (ns: string): string => `${ns}.taught`;

/** What this device has been told; nothing where it keeps nothing. */
function readTaught(kept: { getItem(key: string): string | null } | null, ns: string): readonly Taught[] {
  try {
    const had: unknown = JSON.parse(kept?.getItem(keyOf(ns)) ?? "[]");
    return Array.isArray(had) ? TAUGHT.filter((l) => had.includes(l)) : [];
  } catch {
    return [];
  }
}

/** The lessons told, and how one is marked told. `off`: a page that is no run of the player's says none. */
export function useTaught(): { readonly told: readonly Taught[]; readonly tell: (l: Taught) => void; readonly off: boolean } {
  const store = useStore();
  const [told, setTold] = useState(() => readTaught(store.deviceStore(), store.game.ns));
  const tell = (l: Taught): void => {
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

/**
 * A turn that plays at least this `long` is worth hurrying (ms), which one with a carriage and a foe in it does. Its mark
 * comes on `after` that much of it, as soon as a press hurries (App.tsx `TWICE_MS`), and goes with `left` still to play. A press before
 * `meant` is the second half of a double click on the lever, and teaches nothing.
 */
export const HURRY = { long: 1200, after: 500, left: 350, meant: 400 } as const;

/** Whether the mark stands on the lever at `t` of a turn of `total` ms. */
const hurryShows = ({ t, total }: { readonly t: number; readonly total: number }): boolean => total >= HURRY.long && t >= HURRY.after && total - t >= HURRY.left;

/**
 * Whether the lever shows now that a press hurries the turn on: in every turn it ended that is long enough for it to be
 * worth knowing, until the player has hurried one. `playing`: a replay runs.
 */
export function useHurry(taught: ReturnType<typeof useTaught>, playing: boolean): boolean {
  const store = useStore();
  const [on, setOn] = useState(false);
  const known = taught.off || taught.told.includes("hurry");
  useEffect(() => {
    if (known) return setOn(false);
    const look = (): void => {
      const press = store.hurriedAt;
      if (press !== null && press.total >= HURRY.long && press.t >= HURRY.meant) return taught.tell("hurry");
      const p = playing ? store.replayer.progress() : null;
      setOn(p !== null && hurryShows(p) && (store.lastStep()?.key as string | undefined)?.startsWith("endTurn") === true);
    };
    look();
    if (!playing) return;
    const timer = setInterval(look, 100);
    return () => (clearInterval(timer), look());
  }, [known, playing]);
  return on;
}

/** Where a line's pointer stands on its ticket: the side it leaves by, and how far along it. */
export type Points = { readonly side: "right" | "left" | "down"; readonly at: number };

/**
 * The sight's line on a bone ticket, its corner pointing at the foe where it stands by one; without, it lies on the run bar
 * (chart.tsx `BAR_LAYER`). It gives way while a foe's own tooltip is open: the two
 * stand in one place and say the same, and the tooltip is the one asked for.
 */
export function Ticket(props: { readonly line: string; readonly rect: Rect; readonly points: Points | null; readonly px: number }) {
  const read = useSyncExternalStore(tips.subscribe, tips.get, tips.get);
  if (read !== null && read.el.closest("[data-control=aim-sight]") !== null) return null;
  const nibOf = ({ side, at: along }: Points): CSSProperties =>
    side === "right" ? { right: -8, top: along, transform: "rotate(45deg)" } : side === "down" ? { bottom: -8, left: along, transform: "rotate(135deg)" } : { left: -8, top: along, transform: "rotate(-135deg)" };
  return (
    <span data-taught="sight" data-words="line" style={{ ...at(props.rect, { height: undefined }), boxSizing: "border-box", padding: "7px 10px", borderRadius: 8, border: "2px solid var(--game-ink-plum)", background: "var(--paper)", color: "var(--on-paper)", fontSize: props.px, fontWeight: 600, lineHeight: 1.28, textWrap: "balance", pointerEvents: "none", zIndex: props.points === null ? "calc(var(--z-flight) + 2)" : "calc(var(--z-live) + 2)" } as CSSProperties}>
      {props.line}
      {props.points !== null && <i aria-hidden="true" style={{ position: "absolute", width: 12, height: 12, background: "inherit", border: "solid var(--game-ink-plum)", borderWidth: "2px 2px 0 0", ...nibOf(props.points) }} />}
    </span>
  );
}
