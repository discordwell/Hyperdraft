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
import { useSnap, useStore } from "../../shared/app/context.tsx";
import type { Snapshot } from "../../shared/app/store.ts";
import { ownStage } from "../../../../shell/src/cinema/available.ts";
import { stageReach, stageStands } from "../../stage/reach.ts";
import { useHold } from "./parts.tsx";
import type { Box, Point } from "./note-place.ts";
import { COVERS, FACES, HIS, KEEP_CLEAR, NoteSizes, OFFERED, PRESSES, RULE, SIGNS, coveredShare, cross, faceOf, placeNote, tiltOf, union } from "./note-place.ts";
import type { Note } from "./notes.ts";
import { NOTES } from "./notes.ts";
import { knows, notesWanted } from "./teaching.ts";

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

/** How often a note that stands looks whether its thing is still where it was, and one that is not shown yet. */
const LOOKS_MS = 200;
const COMES_LOOKS_MS = 80;
/** How long its thing has lain in one place before a note about it is shown, and how long it is waited for: a thing that beats never does. */
const STANDS_MS = 160;
const WAITS_MS = 1000;

/** A note of more letters than the first takes two lines on a phone, of more than the second on a desk too (style.ts). */
const LONG_NOTE = 36;
const VERY_LONG_NOTE = 52;

/** How large a note will be about, before it has been drawn once: its letters, in as many lines as its style gives them (style.ts). */
function guess(line: string, phone: boolean): { readonly w: number; readonly h: number } {
  const long = line.length * 8 + 24;
  const most = line.length > VERY_LONG_NOTE || (phone && line.length > LONG_NOTE) ? (phone ? 232 : 360) : long;
  return { w: Math.min(long, most), h: 14 + 16 * Math.ceil((long - 24) / (Math.min(long, most) - 24)) };
}

type Placed = { /** The thing's own box, and the note's size, as it was put there for. */ readonly by: string; readonly n: Note; readonly line: string; readonly el: HTMLElement; readonly note: Box; readonly from: Point; readonly to: Point };

const same = (a: Placed, b: Placed) =>
  a.n.id === b.n.id && a.el === b.el && [a.note.x - b.note.x, a.note.y - b.note.y, a.note.w - b.note.w, a.from.x - b.from.x, a.from.y - b.from.y, a.to.x - b.to.x, a.to.y - b.to.y].every((d) => Math.abs(d) < 0.5);

/** Whether the page is free for a note. `people`: a fight's stand there, or no stage of ours draws them. */
export function free(snap: Snapshot, people: boolean): boolean {
  // Between two acts the whole page is a picture's, a heal's or an act card's (App.tsx): a note is about what is under it.
  // Regression (a player's log, 2026-12-22): the kit's note lay on Act 2's closing painting, its arrow at nothing.
  if (snap.seam !== null || snap.cutscene !== null) return false;
  // Nor before a fight's people stand there. Regression (a stranger with a phone, 2026-12-24): the kit's note came up in the
  // middle of the last case's empty stage, before its arrow.
  if (snap.screen === "encounter" && !people) return false;
  // Nor over the case's name, nor while Augie says the run's hook (encounter/hook.ts): one line over the picture at a time.
  return snap.mode === "run" && snap.prologue === null && snap.caseName === null && !snap.hook && snap.drawer === null;
}

export function Margin() {
  const store = useStore();
  const snap = useSnap();
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [, look] = useState(0);
  /** The note that is shown: one whose thing has stood. */
  const [seen, setSeen] = useState<string | null>(null);
  // A note's own size, measured once it is drawn, so it is placed whole.
  const box = useRef<HTMLDivElement>(null);
  const [sizes] = useState(() => new NoteSizes());
  const people = stageStands(store);
  useEffect(() => people.heard(() => look((k) => k + 1)), [people]);
  const off = !free(snap, !ownStage() || people.get()) || !notesWanted();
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
    if (placed !== null && box.current !== null) sizes.drawn(placed.line, appW, { w: box.current.offsetWidth, h: box.current.offsetHeight });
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
      const parts = [boxOf(el), ...[...el.querySelectorAll(".hot-label, [data-pin-tag]")].filter(shown).map(boxOf)];
      const thing = parts.reduce(union);
      const covers = [...document.querySelectorAll(COVERS)].filter((e) => apart(e) && shown(e)).map(boxOf);
      if (coveredShare(thing, covers) > 0.5) continue;
      const keep = [...document.querySelectorAll(KEEP_CLEAR)].filter((e) => apart(e) && shown(e)).map(boxOf);
      const line = typeof n.line === "string" ? n.line : n.line(store.game.content.tuning, snap);
      const { w, h } = sizes.of(line, appW) ?? guess(line, el.closest('[data-form="phone"]') !== null);
      const tilt = tiltOf(w);
      const size = { w, h: h + tilt, tilt };
      const faces = [...document.querySelectorAll(FACES)].filter(shown).map((e) => faceOf(boxOf(e))).concat(stageReach(store).get()?.face() ?? []);
      const rule = [...document.querySelectorAll(RULE)].filter(shown).map(boxOf);
      const presses = [...document.querySelectorAll(`${PRESSES}, ${OFFERED}, ${HIS}`)].filter((e) => apart(e) && shown(e)).map(boxOf);
      // A row of signs is as large as the signs in it, which stand out of it on either side.
      const signs = [...document.querySelectorAll(SIGNS)].filter(apart).flatMap((e) => [...e.querySelectorAll("*")].filter(shown).map(boxOf));
      const never = [...covers, ...faces, ...rule, ...presses, ...signs];
      const by = [n.id, thing.x, thing.y, thing.w, thing.h, size.w, size.h].map((v) => (typeof v === "number" ? Math.round(v) : v)).join(" ");
      // Where it stands it stays, while its thing does and nothing has come under it: it does not hop as labels come and go.
      if (placed !== null && placed.by === by && placed.el === el && placed.line === line && !never.some((k) => cross(placed.note, k))) return;
      const at = placeNote(thing, size, keep, { x: EDGE, y: EDGE, w: appW - 2 * EDGE, h: appH - 2 * EDGE }, never, parts);
      if (at === null) continue;
      const next: Placed = { by, n, line, el, ...at, note: { ...at.note, y: at.note.y + tilt / 2 } };
      setPlaced((was) => (was !== null && same(was, next) ? was : next));
      return;
    }
    setPlaced(null);
  });
  // Its thing may still be on its way when it is first found: it is looked for again, and the note shown once its thing
  // stands. Regressions (2026-12-24, a first player on a phone, and a film of it): the map's first note was put there while
  // the map was still growing, its line at bare roofs beside the pin; and put right after, it hopped across the map.
  const stands = placed !== null;
  const shows = stands && seen === placed.n.id;
  useEffect(() => {
    if (!stands) return;
    const id = setInterval(() => look((k) => k + 1), shows ? LOOKS_MS : COMES_LOOKS_MS);
    return () => clearInterval(id);
  }, [stands, shows]);
  useEffect(() => {
    if (placed === null) return setSeen(null);
    if (shows) return;
    const id = setTimeout(() => setSeen(placed.n.id), STANDS_MS);
    return () => clearTimeout(id);
  }, [placed?.by, placed?.n.id, shows]);
  useEffect(() => {
    if (placed === null) return;
    const id = setTimeout(() => setSeen(placed.n.id), WAITS_MS);
    return () => clearTimeout(id);
  }, [placed?.n.id]);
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
      <div key={placed.n.id} ref={box} className="margin-note" data-comes={shows ? undefined : "true"} data-region="margin-note" data-note={placed.n.id} data-note-at={placed.n.at} data-long={placed.line.length > VERY_LONG_NOTE ? "very" : placed.line.length > LONG_NOTE ? "true" : undefined} style={{ left: placed.note.x, top: placed.note.y }}>
        {placed.line}
      </div>
      <svg key={`${placed.n.id} line`} className="margin-arrow" data-comes={shows ? undefined : "true"} style={{ left: 0, top: 0, width: 1, height: 1 }} aria-hidden="true">
        <path pathLength={1} d={`M${from.x} ${from.y} Q ${bow.x} ${bow.y} ${to.x} ${to.y} ${head(0.5)} M ${to.x} ${to.y} ${head(-0.5)}`} />
      </svg>
    </>
  );
}
