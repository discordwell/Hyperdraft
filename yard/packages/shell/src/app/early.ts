// The title before the script (2026-12-22: on the owner's line a game's script is five seconds and more on its way). The
// build draws the title page as the script will draw it (early-draw.tsx) at the sizes a window gives it, and writes that
// into the page with this file (node/early.ts), which stands the right one while the page is read: laid out for this
// window (layout/screens.ts `boxOf`, as the app has it) and for what this browser keeps of the game. Its buttons are
// dim, and a press on one is kept and done when the script stands (main.tsx).
//
// What only the script can say, his wins in a row and the marks of his last runs, has its place kept and is drawn in it
// when the script comes. Where the title cannot be told from here (a save this build may not open, another skin, a page
// under test, a window that fits no form) the page says it is loading, as before (node/waiting.ts).
//
// Read with nothing else of the game here: no React, no engine, nothing fetched.

import type { DesignBox, Namespace } from "../game.ts";
import { KEY, openEnvelope, storageKey } from "../game.ts";
import type { Form } from "../layout/screens.ts";
import { boxOf } from "../layout/screens.ts";
import type { Size } from "../page.ts";
import { DIFFICULTIES, streakLine } from "../session/past.ts";
import type { KeyValueStore } from "../session/save.ts";
import { firstPast, readSettings } from "../session/save.ts";
import { readWindow } from "./window.ts";

/** What a browser keeps that a title draws: a run to go on with, how many runs it finished, whether his wins say anything, and what the game keeps on the device (`EarlyTitles.device`, or null). */
export type Kept = { readonly save: boolean; readonly runs: number; readonly streak: boolean; readonly device: number | null };

export const keptName = (k: Kept): string => `${k.save ? "save " : ""}${k.runs}${k.streak ? " streak" : ""}${k.device === null ? "" : ` device ${k.device}`}`;

/** The box sizes a form's titles were drawn at: every width with every height, row by row. */
export type Grid = { readonly w: readonly number[]; readonly h: readonly number[] };

/** A number of the markup at every size of a grid (0 at a size where the title is laid out another way and has it not). */
export type Row = readonly number[];

/**
 * A title at every size of its form's grid. `texts`: its markup, one for each way it is laid out, with a mark in place
 * of each number that follows the size (`numberMark`) and of each drawing (`drawingMark`). `text`: by size, which of
 * them. `rows`: by text, its numbers in order, each a row of the table every page shares (`EarlyTitles.rows`).
 */
export type EarlyPage = { readonly texts: readonly string[]; readonly text: readonly number[]; readonly rows: readonly (readonly number[])[] };

export type EarlyTitles = {
  readonly ns: Namespace;
  readonly schema: number;
  /** The game's content hash as each variant plays it, by the variant's name ("" the engine's own word for none). */
  readonly contentHash: Readonly<Record<string, string | null>>;
  /** The skin they were drawn in. */
  readonly skin: string;
  readonly forms: readonly Form[];
  readonly fills: boolean;
  readonly grid: Partial<Readonly<Record<Form, Grid>>>;
  /** The most runs a form's titles count (`Kept.runs` past it reads as it). */
  readonly runs: Partial<Readonly<Record<Form, readonly number[]>>>;
  /** What the text the game keeps on the device holds, by each way the title draws it (engine.ts `Slice.device`). */
  readonly device: readonly (readonly string[])[];
  /** By `<form> <keptName>`, a page's place in `pages`. */
  readonly at: Readonly<Record<string, number>>;
  readonly pages: readonly EarlyPage[];
  readonly rows: readonly Row[];
  /**
   * What stands in for its pictures: a drawing as SVG, or the picture's own small copy as an address (art/coming.ts
   * `stillOf`); and by form, by drawing mark, one for each width of the grid, or one for all.
   */
  readonly drawings: readonly string[];
  readonly drawn: Partial<Readonly<Record<Form, readonly (readonly number[])[]>>>;
  /** The small copies among them, by the address the page has the picture itself at: the script's title stands in them too until it comes. */
  readonly stills: Readonly<Record<string, number>>;
  /** What says the game is on its way, over the title's foot. */
  readonly busy: string;
};

export const EARLY = "data-early";
export const KEPT_PRESS = "data-kept-press";
/** On the root while the page is this file's: the script takes it off as it takes the page over. */
export const STANDING = "data-early-title";

const [OPEN_NUMBER, OPEN_DRAWING, CLOSE] = ["\ue000", "\ue001", "\ue002"] as const;
export const numberMark = (n: number): string => `${OPEN_NUMBER}${n}${CLOSE}`;
export const drawingMark = (n: number): string => `${OPEN_DRAWING}${n}${CLOSE}`;

/** Where a value stands between a grid's lines: the line before it, and how far on to the next. */
function along(lines: readonly number[], v: number): readonly [number, number] {
  const last = lines.length - 1;
  const next = lines.findIndex((x) => x >= v);
  if (next <= 0) return next === 0 ? [0, 0] : [last, 0];
  return [next - 1, (v - lines[next - 1]!) / (lines[next]! - lines[next - 1]!)];
}

/** A number as the markup has it: a ten-thousandth is less than a pixel of the widest box, a scale's too. */
export const rounded = (x: number): number => Math.round(x * 1e4) / 1e4;

/** A page's markup at a size: its numbers read between the four sizes round it, or off the nearest where those are laid out another way. */
export function markupAt(page: EarlyPage, rows: readonly Row[], grid: Grid, drawing: (n: number, w: number) => string, size: Size): string {
  const [i, x] = along(grid.w, size.w);
  const [j, y] = along(grid.h, size.h);
  const at = (di: number, dj: number) => Math.min(j + dj, grid.h.length - 1) * grid.w.length + Math.min(i + di, grid.w.length - 1);
  const nearest = at(Math.round(x), Math.round(y));
  const text = page.text[nearest]!;
  const round = ([[at(0, 0), (1 - x) * (1 - y)], [at(1, 0), x * (1 - y)], [at(0, 1), (1 - x) * y], [at(1, 1), x * y]] as const).filter(([, share]) => share > 0);
  const between = round.every(([k]) => page.text[k] === text);
  const value = (row: Row) => (between ? round.reduce((sum, [k, share]) => sum + row[k]! * share, 0) : row[nearest]!);
  return page.texts[text]!
    .replace(/\ue000(\d+)\ue002/g, (_, n: string) => String(rounded(value(rows[page.rows[text]![Number(n)]!]!))))
    .replace(/\ue001(\d+)\ue002/g, (_, n: string) => addressOf(drawing(Number(n), nearest % grid.w.length)));
}

/** A stand-in's address: a drawing's is made here, a small copy is one already. */
const addressOf = (drawing: string): string => (drawing.startsWith("<") ? `data:image/svg+xml,${encodeURIComponent(drawing).replace(/'/g, "%27")}` : drawing);

/**
 * The title for this box and this browser, in the box as the app draws it (App.tsx), or null where none was drawn for
 * them. The box is not named as the app's (`data-region`): what waits for the app waits for the script's.
 */
export function earlyMarkup(t: EarlyTitles, kept: Kept, box: DesignBox): string | null {
  const form = box.form ?? "desk";
  const [grid, runs] = [t.grid[form], t.runs[form]];
  if (grid === undefined || runs === undefined) return null;
  const counted = kept.runs === 0 ? 0 : (runs.find((n) => n >= kept.runs) ?? runs.at(-1)!);
  const page = t.pages[t.at[`${form} ${keptName({ ...kept, runs: counted })}`] ?? -1];
  if (page === undefined) return null;
  const drawing = (n: number, w: number) => {
    const by = t.drawn[form]![n]!;
    return t.drawings[by[Math.min(w, by.length - 1)]!]!;
  };
  const style = `position:absolute;left:${box.offset.x}px;top:${box.offset.y}px;width:${box.size.w}px;height:${box.size.h}px;transform:scale(${box.scale});transform-origin:0 0;overflow:clip`;
  return `<div data-form="${form}"${t.fills ? ' data-fills="true"' : ""} style="${style}">${markupAt(page, t.rows, grid, drawing, box.size)}</div>`;
}

/** What this browser keeps of the game, as the store reads it (app/store.ts); null where only the script can tell. */
export function keptNow(t: EarlyTitles, storage: KeyValueStore | null): Kept | null {
  if (storage === null) return { save: false, runs: 0, streak: false, device: null };
  const { skin } = readSettings(storage, t.ns);
  if (skin !== null && skin !== t.skin) return null;
  const slot = openEnvelope(storage.getItem(storageKey(t.ns, KEY.save)), { game: t.ns, schema: t.schema, contentHash: (variant) => t.contentHash[variant ?? ""] ?? null });
  if (slot.kind === "stale") return null;
  // A lost run's save is its ending's, and the title does not offer it.
  const save = slot.kind === "ok" && (slot.envelope.run?.end === undefined || slot.envelope.won === true);
  const past = firstPast(storage, t.ns);
  const device = storage.getItem(storageKey(t.ns, KEY.device)) ?? "";
  const holds = t.device.findIndex((parts) => parts.every((p) => device.includes(p)));
  return { save, runs: past.last.length, streak: DIFFICULTIES.some((d) => streakLine(past.streaks[d], d) !== null), device: holds < 0 ? null : holds };
}

/** Addresses the title is not told for: a page under test, one that names its skin or its variant, and one that opens a start and never shows the title. */
const NAMED = ["hooks", "skin", "variant", "start"] as const;

/** Where this file leaves the title's small copies for the script, by their pictures' whole addresses. */
type Leaves = { yardStills?: Readonly<Record<string, string>> };
export const leftStills = (): Readonly<Record<string, string>> => (globalThis as Leaves).yardStills ?? {};

/** Stands the title in the root, and again as the window changes, until the script takes the page over. */
export function standEarly(t: EarlyTitles, root: HTMLElement): void {
  const asked = new URLSearchParams(location.search);
  if (NAMED.some((n) => asked.has(n))) return;
  (globalThis as Leaves).yardStills = Object.fromEntries(Object.entries(t.stills).map(([url, n]) => [new URL(url, document.baseURI).href, t.drawings[n]!]));
  let storage: KeyValueStore | null = null;
  let kept: Kept | null = null;
  try {
    storage = localStorage;
  } catch {
    // A browser that keeps nothing: the title of someone new.
  }
  try {
    kept = keptNow(t, storage);
  } catch {
    return;
  }
  if (kept === null) return;
  const known = kept;
  const loading = root.innerHTML;
  let pressed: string | null = null;
  const control = (name: string | null) => (name === null ? null : root.querySelector(`[${EARLY}] [data-control="${name}"]`));
  const mark = () => {
    for (const el of root.querySelectorAll(`[${KEPT_PRESS}]`)) el.removeAttribute(KEPT_PRESS);
    control(pressed)?.setAttribute(KEPT_PRESS, "");
  };
  const draw = () => {
    if (!root.hasAttribute(STANDING)) return removeEventListener("resize", draw);
    const { w, h, insets } = readWindow();
    const fit = boxOf({ w, h }, t.forms, insets, t.fills);
    const title = fit.ok ? earlyMarkup(t, known, fit.box) : null;
    root.innerHTML = title === null ? loading : `<div ${EARLY}="" aria-busy="true">${title}${t.busy}</div>`;
    mark();
  };
  root.setAttribute(STANDING, "");
  document.documentElement.dataset["skin"] = t.skin;
  addEventListener("resize", draw);
  root.addEventListener("click", (e) => {
    const name = root.hasAttribute(STANDING) && e.target instanceof Element ? e.target.closest(`[${EARLY}] [data-control]`)?.getAttribute("data-control") : null;
    if (name == null) return;
    pressed = name;
    mark();
  });
  draw();
}

/** What he did on the title before the script stood: the control he pressed last, and the one the keyboard is on. */
export type Left = { readonly pressed: string | null; readonly on: string | null };

const nameOf = (el: Element | null): string | null => el?.getAttribute("data-control") ?? null;

/** The script takes the page over: nothing of this file draws in it from now on. */
export function takeEarly(root: HTMLElement): Left {
  const left = { pressed: nameOf(root.querySelector(`[${KEPT_PRESS}]`)), on: root.contains(document.activeElement) ? nameOf(document.activeElement) : null };
  root.removeAttribute(STANDING);
  return left;
}

/** The title is the script's: what he pressed is pressed now, else the keyboard goes back to where it was. */
export function doLeft(root: HTMLElement, left: Left): void {
  const at = (name: string) => root.querySelector<HTMLElement>(`[data-control="${name}"]`);
  if (left.pressed !== null) at(left.pressed)?.click();
  else if (left.on !== null) at(left.on)?.focus({ preventScroll: true });
}
