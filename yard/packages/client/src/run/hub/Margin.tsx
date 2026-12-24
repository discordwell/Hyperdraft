// First-time teaching (office-and-city.md §8): the first time a player meets each new thing, one pencil note in the
// margin with a pencil arrow to it, one plain sentence, once a profile (`ClientProfile.taught`). The words build
// (BUILD-WORDS W10, 2026-12-09) took away the note's 8-word limit: WORDS.md rule 6 budgets the screen, never the
// sentence, and one note shows at a time. It goes once the player acts on that thing or after 6 s. The guided cellar
// teaches the fight itself, so the notes are off while it runs; a returning player sees none. The layer finds each
// thing on the page by its mark, so no screen carries teaching code.
// A note stands where it is read (tidy, 2026-12-06, from the earlier looks): inside the window, its size measured
// ("Spend a card for its symbols instead." ran off the right edge at 1024), beside its thing and over none of the
// screen's own words, faces and numbers (note-place.ts), and only over a thing the player can reach: a thing under a
// look or a dialog is inert, or mostly under a page or a panel, so its note waits (the office's and the map's notes
// stood over the day off's look drawn over them).

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Snapshot } from "../../shared/app/store.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { useHold } from "./parts.tsx";
import type { Box, Point } from "./note-place.ts";
import { COVERS, FACES, KEEP_CLEAR, RULE, coveredShare, faceOf, placeNote, tiltOf, union } from "./note-place.ts";
import type { TellView, Tuning } from "@yard/core";
import { HUNCH_SHOWN, WINDOW_SHOWN, demoOwed, knows, notesWanted } from "./teaching.ts";

export type Note = {
  readonly id: string;
  /** One plain sentence, in the game's own words (VOICE.md rule 7); one with a rule's number in it reads the rule. */
  readonly line: string | ((t: Tuning, s: Snapshot) => string);
  readonly on: (s: Snapshot) => boolean;
  /** The thing it points at: the first element matching, its closest button if it is inside one. */
  readonly at: string;
};

const onHub = (at: Snapshot["hub"]["at"]) => (s: Snapshot) => s.screen === "board" && s.hub.at === at && !s.resting;
// A fight's notes wait for the first fight's showing (encounter/Demo.tsx), and then say what it showed.
const inFight = (s: Snapshot) => s.screen === "encounter" && !s.busy && !demoOwed(s);

const afterShowing = (id: string) => (s: Snapshot) => inFight(s) && knows(s, id);
/** Whoever the sign at the door says comes in next turn, or null. */
const told = (s: Snapshot) => s.encounter?.scene.tell ?? null;
const count = (n: number): string => ["no", "one", "two", "three", "four", "five"][n] ?? String(n);

/** How many the sign tells, in words: "Two more come in next turn." */
export function comeNext(tell: TellView | null): string {
  const n = tell?.arrivals.reduce((sum, a) => sum + a.count, 0) ?? 1;
  if (n === 1) return "Another one comes in next turn.";
  const more = `${count(n)} more come in next turn.`;
  return tell!.upTo !== null ? `Up to ${more}` : `${more.charAt(0).toUpperCase()}${more.slice(1)}`;
}

/** §8's table, in the order a run meets them. */
export const NOTES: readonly Note[] = [
  // Not on a day whose one way on is the door (hub/way-on.ts): the map takes nobody out that day (the Her Mark 4c look,
  // finding 6), so the note waits for a day it does.
  { id: "office", line: "Press the map to go out.", on: onHub("office"), at: '[data-region="office"]:not([data-way-on-day]) [data-thing="wall_map"]' },
  { id: "beat", line: "No leads today. Go out anyway and you'll find a case.", on: onHub("office"), at: "[data-walk-door]" },
  // A lead on its last day is taught first: it is gone tomorrow, and the map's first note took the whole first visit (the
  // words build's lookers, 2026-12-09: "This one goes cold after today." never showed, with the Fire Bell on its last day).
  { id: "last-day", line: "This one goes cold after today.", on: onHub("map"), at: '[data-pin][data-last-day="true"]' },
  { id: "map", line: "Each pin is a lead. You can follow one a day.", on: onHub("map"), at: "[data-pin]" },
  { id: "red-pencil", line: "Leads ringed in red are harder and pay a relic.", on: onHub("map"), at: '[data-pin][data-elite="true"]' },
  { id: "soured", line: "This lead went sour. It's harder now and pays no card.", on: onHub("map"), at: '[data-pin][data-soured="true"]' },
  { id: "red-string", line: "Both pins lead to the same case, so you can only follow one.", on: onHub("map"), at: '[data-pin][data-route="0"]' },
  // The last act's kit (Her Mark 4c, K4): the first piece a profile sees land on the run bar, on whatever screen it lands.
  { id: "kit", line: "These help in the last case, and you can carry four.", on: (s) => !s.busy && !demoOwed(s) && ((s.shown ?? s.obs)?.run.kit?.length ?? 0) > 0, at: "[data-region=kit] [data-kit-piece], [data-blotter-piece]" },
  // At an open day off: the office's cot and lamp, or the map's SHOP. It looked for `data-action-key`, which no day off's
  // sign carries, so it never showed (the words build's lookers, 2026-12-09).
  { id: "day-off", line: "Instead of a case today, you can rest, study or shop.", on: (s) => onHub("map")(s) || onHub("office")(s), at: '[data-region="office"] button[data-ask-off]:not([data-closed]), [data-dayoff]:not([data-closed]) > button[data-ask-off]' },
  { id: "step", line: "Fill the steps to close the case.", on: inFight, at: '[data-beat-state="open"] [data-step-key]' },
  { id: "spend", line: "Drag a card here to spend it instead of playing it.", on: inFight, at: '[data-region="clip"]' },
  // At the waiting figure, never a bystander: "[data-stander]" alone found the landlady in Dot's Room, who stands nearer
  // the page's top (the words build's look, 2026-12-09). At a wave's tail, never the room's: "[data-way-tail]" found the
  // Roof's at Section Four, where nobody comes in (the Her Mark 4b look, for the maintainer).
  // As many as the sign at the door has. Regression (a player, 2026-12-24): "Another one comes in next turn." beside a door and a 2.
  { id: "wave", line: (_, s) => comeNext(told(s)), on: (s) => inFight(s) && told(s) !== null, at: '[data-wave-tail="tell"], [data-stander="waiting"][data-due="true"]' },
  { id: "rival", line: "Close the case before this fills.", on: inFight, at: '[data-region="rival"]' },
  { id: "optional", line: "Extra pay, if you fill it. Press it and it goes first.", on: inFight, at: '[data-optional="true"]' },
  // Each after its showing (encounter/Lessons.tsx), and says what it showed.
  { id: "hunch", line: ({ hunch }) => `Spend ${count(hunch.threshold)} different symbols in one turn and you get ${hunch.wilds === 1 ? "a wild, which fits" : `${count(hunch.wilds)} wilds, which fit`} any step.`, on: afterShowing(HUNCH_SHOWN), at: '[data-region="clip"]' },
  { id: "window", line: "Your window is the cards you have seen on top of your draw pile.", on: afterShowing(WINDOW_SHOWN), at: '[data-region="window"], [data-pile="draw"]' },
];

/** How long a note stands if the player does not act on its thing (§8). */
export const NOTE_MS = 6000;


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

/** A note of more letters than this takes two lines on a phone (style.ts). */
const LONG_NOTE = 36;

type Placed = { readonly n: Note; readonly line: string; readonly el: HTMLElement; readonly note: Box; readonly from: Point; readonly to: Point };

const same = (a: Placed, b: Placed) =>
  a.n.id === b.n.id && a.el === b.el && [a.note.x - b.note.x, a.note.y - b.note.y, a.note.w - b.note.w, a.from.x - b.from.x, a.from.y - b.from.y, a.to.x - b.to.x, a.to.y - b.to.y].every((d) => Math.abs(d) < 0.5);

export function Margin() {
  const store = useStore();
  const snap = useSnap();
  const [placed, setPlaced] = useState<Placed | null>(null);
  // The note's own size, measured once it is drawn, so it is placed whole.
  const box = useRef<HTMLDivElement>(null);
  // Between two acts the whole page is a picture's, a heal's or an act card's (App.tsx): a note is about what is under it.
  // Regression (a player's log, 2026-12-22): the kit's note lay on Act 2's closing painting, its arrow at nothing.
  const away = snap.seam !== null || snap.cutscene !== null;
  const off = away || snap.mode !== "run" || snap.prologue !== null || snap.caseName !== null || snap.drawer !== null || !notesWanted();
  useLayoutEffect(() => {
    if (off) {
      setPlaced(null);
      return;
    }
    const app = document.querySelector<HTMLElement>('[data-region="app"]');
    const base = app?.getBoundingClientRect() ?? { left: 0, top: 0 };
    const scale = app === null ? 1 : app.getBoundingClientRect().width / (app.offsetWidth || 1);
    const appW = app?.offsetWidth ?? globalThis.innerWidth;
    const appH = app?.offsetHeight ?? globalThis.innerHeight;
    const boxOf = (e: Element): Box => {
      const r = e.getBoundingClientRect();
      return { x: (r.left - base.left) / scale, y: (r.top - base.top) / scale, w: r.width / scale, h: r.height / scale };
    };
    // A label that waits for the pointer is not there to point at: on a phone the arrow stopped at the map's, short of the map.
    const shown = (e: Element) => e.closest("[inert]") === null && e.getBoundingClientRect().width > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
    for (const n of NOTES) {
      if (knows(snap, n.id) || !n.on(snap)) continue;
      const el = find(n.at);
      if (el === null) continue;
      const apart = (e: Element) => !e.contains(el) && !el.contains(e) && e !== box.current;
      // A thing with its own label hanging off it (an office plaque, a pin's tag) is read with the label.
      const thing = [...el.querySelectorAll(".hot-label, [data-pin-tag]")].filter(shown).map(boxOf).reduce(union, boxOf(el));
      const covers = [...document.querySelectorAll(COVERS)].filter((e) => apart(e) && shown(e)).map(boxOf);
      if (coveredShare(thing, covers) > 0.5) continue;
      const keep = [...document.querySelectorAll(KEEP_CLEAR)].filter((e) => apart(e) && shown(e)).map(boxOf);
      const line = typeof n.line === "string" ? n.line : n.line(store.game.content.tuning, snap);
      const w = box.current?.offsetWidth || line.length * 8 + 24;
      const tilt = tiltOf(w);
      const size = { w, h: (box.current?.offsetHeight || 30) + tilt };
      const faces = [...document.querySelectorAll(FACES)].filter(shown).map((e) => faceOf(boxOf(e)));
      const rule = [...document.querySelectorAll(RULE)].filter(shown).map(boxOf);
      const at = placeNote(thing, size, keep, { x: EDGE, y: EDGE, w: appW - 2 * EDGE, h: appH - 2 * EDGE }, [...covers, ...faces, ...rule]);
      if (at === null) continue;
      // The arrow starts at the paper's edge, which the turn puts higher at its right end and lower at its left.
      const off = tilt / 2 - tiltOf(at.from.x - (at.note.x + w / 2));
      const from = at.from.y === at.note.y ? { ...at.from, y: at.from.y + off } : at.from.y === at.note.y + size.h ? { ...at.from, y: at.from.y - tilt + off } : at.from;
      const next: Placed = { n, line, el, ...at, from, note: { ...at.note, y: at.note.y + tilt / 2 } };
      setPlaced((was) => (was !== null && same(was, next) ? was : next));
      return;
    }
    setPlaced(null);
  });
  // Acting on the thing teaches it.
  useEffect(() => {
    if (placed === null) return;
    const el = placed.el;
    const id = placed.n.id;
    const done = () => store.markTaught(id);
    el.addEventListener("pointerdown", done);
    return () => el.removeEventListener("pointerdown", done);
  }, [placed?.el, placed?.n.id, store]);
  useHold(NOTE_MS, () => placed !== null && store.markTaught(placed.n.id), placed?.n.id ?? null);
  if (placed === null) return null;
  const { from, to } = placed;
  // A pencil arrow, bowed a little, with its head on the thing's edge.
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const ux = (to.x - from.x) / len;
  const uy = (to.y - from.y) / len;
  const bow = { x: (from.x + to.x) / 2 - uy * 10, y: (from.y + to.y) / 2 + ux * 10 };
  const head = (turn: number) => `L ${to.x - 10 * (ux * Math.cos(turn) - uy * Math.sin(turn))} ${to.y - 10 * (uy * Math.cos(turn) + ux * Math.sin(turn))}`;
  return (
    <>
      <div ref={box} className="margin-note" data-region="margin-note" data-note={placed.n.id} data-note-at={placed.n.at} data-long={placed.line.length > LONG_NOTE ? "true" : undefined} style={{ left: placed.note.x, top: placed.note.y }}>
        {placed.line}
      </div>
      <svg className="margin-arrow" style={{ left: 0, top: 0, width: 1, height: 1 }} aria-hidden="true">
        <path d={`M${from.x} ${from.y} Q ${bow.x} ${bow.y} ${to.x} ${to.y} ${head(0.5)} M ${to.x} ${to.y} ${head(-0.5)}`} />
      </svg>
    </>
  );
}
