// First-time teaching (office-and-city.md §8): the first time a player meets each new thing, one pencil note in the
// margin with a pencil arrow to it, at most 8 words, once a profile (`ClientProfile.taught`). It goes once the player
// acts on that thing or after 6 s. The guided cellar teaches the fight itself, so the notes are off while it runs; a
// returning player sees none. The layer finds each thing on the page by its mark, so no screen carries teaching code.
// A note stands where it is read (tidy, 2026-12-06, from the earlier looks): inside the window, its width measured
// ("Spend a card for its symbols instead." ran off the right edge at 1024), and only over a thing the player can
// reach: a thing under a look or a dialog is inert, so its note waits (the office's and the map's notes stood over
// the day off's look drawn over them).

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Snapshot } from "../../shared/app/store.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { useHold } from "./parts.tsx";

export type Note = {
  readonly id: string;
  /** At most 8 words (§8). */
  readonly line: string;
  readonly on: (s: Snapshot) => boolean;
  /** The thing it points at: the first element matching, its closest button if it is inside one. */
  readonly at: string;
};

const onHub = (at: Snapshot["hub"]["at"]) => (s: Snapshot) => s.screen === "board" && s.hub.at === at && !s.resting;
const inFight = (s: Snapshot) => s.screen === "encounter" && !s.busy;

/** §8's table, in the order a run meets them. */
export const NOTES: readonly Note[] = [
  { id: "office", line: "The map is the way out.", on: onHub("office"), at: '[data-thing="wall_map"]' },
  { id: "beat", line: "No lead open: walk the beat.", on: onHub("office"), at: "[data-walk-door]" },
  { id: "map", line: "Each pin is a lead. One a day.", on: onHub("map"), at: "[data-pin]" },
  { id: "last-day", line: "Last day. Tomorrow it goes cold.", on: onHub("map"), at: '[data-pin][data-last-day="true"]' },
  { id: "red-pencil", line: "Red pencil: a hard case. Pays a relic.", on: onHub("map"), at: '[data-pin][data-elite="true"]' },
  { id: "soured", line: "Gone sour: harder, and no card.", on: onHub("map"), at: '[data-pin][data-soured="true"]' },
  { id: "red-string", line: "One case, two ways in. Follow one.", on: onHub("map"), at: '[data-pin][data-route="0"]' },
  { id: "day-off", line: "A day off: rest, study or shop.", on: (s) => onHub("map")(s) || onHub("office")(s), at: "[data-dayoff]:not([data-closed]) button[data-action-key], [data-thing][data-action-key]" },
  { id: "day-off-closed", line: "Days off are earned: close a case first.", on: (s) => onHub("map")(s) || onHub("office")(s), at: '[data-dayoff][data-closed], [data-thing][data-closed="true"]' },
  { id: "step", line: "Fill the lit step with these symbols.", on: inFight, at: '[data-beat-state="open"] [data-step-key]' },
  { id: "spend", line: "Spend a card for its symbols instead.", on: inFight, at: '[data-region="clip"]' },
  { id: "wave", line: "More are coming. Here, next turn.", on: inFight, at: "[data-way-tail], [data-stander]" },
  { id: "rival", line: "If this fills first, it costs you.", on: inFight, at: '[data-region="rival"]' },
  { id: "optional", line: "Optional. Fill it for a bonus.", on: inFight, at: '[data-optional="true"]' },
  { id: "choice", line: "Choose where this card goes.", on: (s) => s.screen === "encounter", at: '[data-region="choice-banner"], [data-region="scry-tray"]' },
];

/** How long a note stands if the player does not act on its thing (§8). */
export const NOTE_MS = 6000;

/** Whether the page asks for the notes on a frozen picture (`?teach=1`); a frozen page shows none otherwise. */
function notesWanted(): boolean {
  const q = new URLSearchParams(globalThis.location?.search ?? "");
  return q.get("teach") === "1" || !q.has("frozen");
}

/** The thing a note points at, or null when it is not on the page or a look or dialog covers it (it is inert). */
function find(sel: string): HTMLElement | null {
  const el = document.querySelector<HTMLElement>(sel);
  if (el === null || el.closest("[inert]") !== null) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return el.closest<HTMLElement>("button") ?? el.parentElement;
  return el;
}

/** The margin a note keeps from the window's edges. */
const EDGE = 12;

export function Margin() {
  const store = useStore();
  const snap = useSnap();
  const [note, setNote] = useState<{ readonly n: Note; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly el: HTMLElement; readonly appW: number } | null>(null);
  // The note's own width, measured once it is drawn, so it is held inside the window.
  const box = useRef<HTMLDivElement>(null);
  const [noteW, setNoteW] = useState(0);
  useLayoutEffect(() => {
    const w = box.current?.offsetWidth ?? 0;
    if (w !== noteW) setNoteW(w);
  });
  const off = snap.mode !== "run" || snap.prologue !== null || snap.intro !== null || snap.drawer !== null || !notesWanted();
  const taught = snap.profile.taught;
  useLayoutEffect(() => {
    if (off) {
      setNote(null);
      return;
    }
    const app = document.querySelector<HTMLElement>('[data-region="app"]');
    const base = app?.getBoundingClientRect() ?? { left: 0, top: 0 };
    const scale = app === null ? 1 : app.getBoundingClientRect().width / (app.offsetWidth || 1);
    const appW = app?.offsetWidth ?? globalThis.innerWidth;
    for (const n of NOTES) {
      if (taught.includes(n.id) || !n.on(snap)) continue;
      const el = find(n.at);
      if (el === null) continue;
      const r = el.getBoundingClientRect();
      setNote((was) => (was?.n.id === n.id && was.el === el && was.appW === appW ? was : { n, el, appW, x: (r.left - base.left) / scale, y: (r.top - base.top) / scale, w: r.width / scale, h: r.height / scale }));
      return;
    }
    setNote(null);
  });
  // Acting on the thing teaches it.
  useEffect(() => {
    if (note === null) return;
    const el = note.el;
    const done = () => store.markTaught(note.n.id);
    el.addEventListener("pointerdown", done);
    return () => el.removeEventListener("pointerdown", done);
  }, [note, store]);
  useHold(NOTE_MS, () => note !== null && store.markTaught(note.n.id), note?.n.id ?? null);
  if (note === null) return null;
  // The note sits above its thing, or below it near the top, inside the window; the arrow runs from the note's edge
  // nearest the thing to the thing's edge.
  const above = note.y > 90;
  const mid = note.x + note.w / 2;
  const nx = Math.max(EDGE, Math.min(mid - 120, note.appW - noteW - EDGE));
  const ny = above ? note.y - 74 : note.y + note.h + 44;
  const tipY = above ? note.y - 4 : note.y + note.h + 4;
  const fromX = Math.max(nx + 30, Math.min(mid, nx + Math.max(60, noteW - 30)));
  return (
    <>
      <div ref={box} className="margin-note" data-region="margin-note" data-note={note.n.id} style={{ left: nx, top: ny }}>
        {note.n.line}
      </div>
      <svg className="margin-arrow" style={{ left: 0, top: 0, width: 1, height: 1 }} aria-hidden="true">
        <path d={`M${fromX} ${above ? ny + 30 : ny} Q ${fromX - 20} ${(ny + tipY) / 2} ${mid} ${tipY} m -8 ${above ? -10 : 10} l 8 ${above ? 10 : -10} l 9 ${above ? -7 : 7}`} />
      </svg>
    </>
  );
}
