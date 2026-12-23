// What a fight says once, the first time it matters, in a line beside the thing itself: that a card can be laid, over an
// empty train; the lever, the first time it can be pulled past End turn; and the sight, the first time there are two foes
// to set it on. The last two are kept on this device once each has been said for a turn, across runs, as the wiki keeps
// the furthest act; a fixture's page keeps nothing. The first is said on every bare train until the lever's has been,
// which waits for a carriage: a player who only plays cards has not learnt it yet.
// That a press hurries a long turn on is shown without words, on the lever, and is kept once the player has done it; so
// is that a press marks a stop on the act's chart, which every stop ahead says until then (chart.tsx `stopSaid`).

import type { CSSProperties } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";

export type Lesson = "lever" | "sight" | "hurry" | "mark";
const LESSONS: readonly Lesson[] = ["lever", "sight", "hurry", "mark"];
/** The lessons a fight says in words. `lay` is none this device keeps: it is over once the lever's is told. */
export type Spoken = Exclude<Lesson, "hurry" | "mark"> | "lay";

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

/**
 * A turn that plays at least this `long` is worth hurrying (ms). Its mark comes on `after` that much of it and goes with
 * `left` still to play. A press before `meant` is the second half of a double click on the lever, and teaches nothing.
 */
export const HURRY = { long: 5000, after: 1200, left: 1500, meant: 400 } as const;

/**
 * Whether the lever shows now that a press hurries the turn on: in the first turn of a fight long enough for it to be
 * worth knowing, and in no fight once the player has hurried one. `playing`: a replay runs.
 */
export function useHurry(taught: ReturnType<typeof useTaught>, playing: boolean): boolean {
  const store = useStore();
  const [on, setOn] = useState(false);
  /** The one replay of this fight it is shown in. */
  const shown = useRef<number | null>(null);
  const known = taught.off || taught.told.includes("hurry");
  useEffect(() => {
    if (known) return setOn(false);
    const look = (): void => {
      const press = store.hurriedAt;
      if (press !== null && press.total >= HURRY.long && press.t >= HURRY.meant) return taught.tell("hurry");
      const p = playing ? store.replayer.progress() : null;
      const now = p !== null && p.total >= HURRY.long && p.t >= HURRY.after && p.total - p.t >= HURRY.left && (shown.current ?? p.replay) === p.replay;
      if (now) shown.current = p.replay;
      setOn(now);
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

/** What each line is about, as the page marks it. */
const ABOUT: { readonly [L in Spoken]: string } = { lay: "[data-free-flatcar]", lever: ".lever", sight: "[data-control=aim-sight]" };

/**
 * A lesson's line on a bone ticket, its corner pointing at what it is about. It gives way while that thing's own tooltip
 * is open: the two stand in one place and say the same, and the tooltip is the one asked for. (A notch's lay over the
 * lever's line and left its foot showing: played, 2026-12-22.)
 */
export function Ticket(props: { readonly lesson: Spoken; readonly line: string; readonly rect: Rect; readonly points: Points; readonly px?: number }) {
  const read = useSyncExternalStore(tips.subscribe, tips.get, tips.get);
  if (read !== null && read.el.closest(ABOUT[props.lesson]) !== null) return null;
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
