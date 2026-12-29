// The title before the script (2026-12-22: on the owner's line a game's script is five seconds and more on its way). The
// build draws it as the script will draw it (early-draw.tsx) at the sizes a window gives it, and writes that into the page
// with this file (node/early.ts), which stands the right one while the page is read: laid out for this window
// (layout/screens.ts `boxOf`, as the app has it) and for what this browser keeps of the game. A press on Continue,
// Regular, Hard or Tutorial is kept, and shown to be; when the script stands it makes the same press (main.tsx), so he
// finds his run begun. Every other button is dim, and a press on one is kept too. A page that came for a run asked for on
// the one before it (newest.ts) stands with that run's button pressed.
//
// A title that leads to a new-run page of the game's own (game.ts `Views.newRun`) has that page drawn behind it: NEW RUN,
// BACK and the two difficulties answer at once, and START is kept.
//
// Somebody new goes on from there to the opening story, a page at a time, before the script too (early-story.ts; 2026-12-24).
// That is in a file of its own, asked for once the title stands, with its first page's pictures.
//
// What only the script can say, his wins in a row, the marks of his last runs and the run a new one gives up, has its
// place kept and is drawn in it when the script comes. Where the title cannot be told from here (a save this build may not open, another skin, a page
// under test, a window that fits no form) the page says it is loading, as before (node/waiting.ts).
//
// Read with nothing else of the game here: no React, no engine. All it fetches is the title's own pictures, each to come
// over the small copy it stands in (`comingPictures`).

import type { DesignBox, Namespace } from "../game.ts";
import { KEY, openEnvelope, storageKey } from "../game.ts";
import type { Fills, Form } from "../layout/screens.ts";
import { boxOf } from "../layout/screens.ts";
import type { Size } from "../page.ts";
import { DIFFICULTIES, streakLine } from "../session/past.ts";
import type { KeyValueStore } from "../session/save.ts";
import { firstPast, playedBefore, readLast, readSettings, writeSettings } from "../session/save.ts";
import { levelOf } from "../stage/level.ts";
import { showText } from "../theme/text.ts";
import { fingerCanTouch } from "../theme/touch.ts";
import type { PressAt } from "../ui/again.ts";
import { isAgain } from "../ui/again.ts";
import type { Filling, Part, WayThere } from "../ui/press-fill.ts";
import { fillPress, shareHere, wayByScript } from "../ui/press-fill.ts";
import { DOWN } from "../ui/pressed.ts";
import { BUILD_FILE } from "./build.ts";
import type { EarlySounds } from "./early-sound.ts";
import { pressesHeard } from "./early-sound.ts";
import { watchScript } from "./lost.ts";
import { dropNext, nextRun } from "./newest.ts";
import { SIDEWAYS, playSideways } from "./sideways.ts";
import { SOUND_CONTROL, SOUND_KEY, sayMuted } from "./sound.ts";
import { START_CONTROL } from "./starts.ts";
import type { AtOnce } from "./turn.ts";
import { readWindow } from "./window.ts";

/** What a browser keeps that a title draws: a run to go on with or one that is won (going-on.ts), how many runs it finished, whether his wins say anything, and what the game keeps on the device (`EarlyTitles.device`, or null). */
export type Kept = { readonly save: boolean | "won"; readonly runs: number; readonly streak: boolean; readonly device: number | null };

export const keptName = (k: Kept): string => `${k.save === "won" ? "won " : k.save ? "save " : ""}${k.runs}${k.streak ? " streak" : ""}${k.device === null ? "" : ` device ${k.device}`}`;

/** What the new-run page is drawn for: the difficulty it stands on, and whether it says the run a new one gives up, his wins in a row on that difficulty, and that runs are recorded. */
export type Asked = { readonly hard: boolean; readonly save: boolean; readonly streak: boolean; readonly notice: boolean };

export const askedName = (a: Asked): string => `new-run${a.hard ? " hard" : ""}${a.save ? " save" : ""}${a.streak ? " streak" : ""}${a.notice ? " notice" : ""}`;

/** The box sizes a form's titles were drawn at: every width with every height, row by row. */
export type Grid = { readonly w: readonly number[]; readonly h: readonly number[] };

/** A number of the markup at every size of a grid (0 at a size where the title is laid out another way and has it not). */
export type Row = readonly number[];

/**
 * A row as the page has it written: its numbers, or, for one that follows the window as its form's others do (nearly
 * all), its shares of a one, of the grid's widths and of its heights, and then of the rows before it that `of` names. Regression
 * (measured at 60 KB a second, 2026-12-23): written in full, one title's numbers alone kept it from the screen a quarter
 * of a second.
 */
export type Told = Row | { readonly of: readonly number[]; readonly by: readonly number[] };

/** What a told row is made of, at every size of the grid: one, its width and its height in thousands, and the rows it names in hundreds, so that its shares are all as long as they are fine. */
export const partsOf = (of: readonly number[], rows: readonly Row[], { w, h }: Grid): readonly Row[] => [
  h.flatMap(() => w.map(() => 1)),
  h.flatMap(() => w.map((x) => x / 1000)),
  h.flatMap((y) => w.map(() => y / 1000)),
  ...of.map((n) => rows[n]!.map((x) => x / 100)),
];
export const madeOf = (parts: readonly Row[], by: readonly number[]): Row => parts[0]!.map((_, i) => parts.reduce((sum, part, k) => sum + part[i]! * by[k]!, 0));

/** A form's rows, each as its numbers. */
export function rowsOf(told: readonly Told[], grid: Grid): readonly Row[] {
  const rows: Row[] = [];
  for (const t of told) rows.push("by" in t ? madeOf(partsOf(t.of, rows, grid), t.by) : t);
  return rows;
}

/**
 * A title at every size of its form's grid. `texts`: its markup, one for each way it is laid out, with a mark in place
 * of each number that follows the size (`numberMark`) and of each drawing (`drawingMark`). `text`: by size, which of
 * them. `rows`: by text, its numbers in order, each a row of the table its form's pages share (`EarlyTitles.rows`).
 */
export type EarlyPage = { readonly texts: readonly string[]; readonly text: readonly number[]; readonly rows: readonly (readonly number[])[] };

export type EarlyTitles = {
  readonly ns: Namespace;
  readonly schema: number;
  /** The game's content hash as each variant plays it, by the variant's name ("" the engine's own word for none). */
  readonly contentHash: Readonly<Record<string, string | null>>;
  /** Whether the game carries a run over from an earlier build (engine.ts `migrateSave`): the title offers it here, and the script finds out the few it cannot. */
  readonly carries: boolean;
  /** The skin they were drawn in. */
  readonly skin: string;
  readonly forms: readonly Form[];
  /** As wide as the game's title is drawn (game.ts `titleFills`, `fillsWindow`). */
  readonly fills: Fills;
  readonly grid: Partial<Readonly<Record<Form, Grid>>>;
  /** The most runs a form's titles count (`Kept.runs` past it reads as it). */
  readonly runs: Partial<Readonly<Record<Form, readonly number[]>>>;
  /** What the text the game keeps on the device holds, by each way the title draws it (engine.ts `Slice.device`). */
  readonly device: readonly (readonly string[])[];
  /** Whether the title starts its runs itself (starts.ts `startsHere`): there is no new-run page behind it. */
  readonly starts: boolean;
  /** Whether the game lays deals out on the new-run page for one who has won on Hard, and whether this build records runs: both change that page. */
  readonly deals: boolean;
  readonly records: boolean;
  /** A page's place in `pages`: a title's by `<form> <keptName>`, a new-run page's by `<form> <askedName>`. */
  readonly at: Readonly<Record<string, number>>;
  readonly pages: readonly EarlyPage[];
  readonly rows: Partial<Readonly<Record<Form, readonly Told[]>>>;
  /**
   * What stands in for its pictures: a drawing as SVG, or the picture's own small copy as an address (art/coming.ts
   * `stillOf`); and by form, by drawing mark, one for each width of the grid, or one for all.
   */
  readonly drawings: readonly string[];
  readonly drawn: Partial<Readonly<Record<Form, readonly (readonly number[])[]>>>;
  /** The page of a phone held upright, a mark by its place in `drawings` for each; null for a game whose waiting page stands there. */
  readonly upright: string | null;
  /** The small copies among them, by the address the page has the picture itself at: the script's title stands in them too until it comes. */
  readonly stills: Readonly<Record<string, number>>;
  /** What each of those pictures weighs, KB. */
  readonly weighs: Readonly<Record<string, number>>;
  /** What says the game is on its way, over the title's foot. */
  readonly busy: string;
  /** The story a newcomer's run opens with; absent where there is none, or none was drawn. */
  readonly story?: EarlyStory;
  /** What its buttons and the story's are heard by; absent in a game without a sound for them. */
  readonly sounds?: EarlySounds;
};

/** Whether the game has such a story: a word the build writes in (node/early.ts `scriptOf`), and the page of one that has none is without all of this. */
declare const EARLY_STORY: boolean;
const STORY = typeof EARLY_STORY === "undefined" || EARLY_STORY;

/** A picture of the story: its address, what it weighs, KB, and whether a drawing holds it (art/held.ts). */
export type StoryPicture = readonly [url: string, kb: number, held?: 1];
/** The file that draws the story (early-story.ts), what it weighs, KB, and by form the pictures its first page waits for. */
export type EarlyStory = { readonly src: string; readonly kb: number; readonly first: Partial<Readonly<Record<Form, readonly StoryPicture[]>>> };
/** One of them on its way: once it can be painted, or false where it does not come; what a drawing holds as the file itself. */
export type Fetched = { readonly part: Part; readonly here: Promise<Blob | boolean>; readonly image: HTMLImageElement | null; readonly letGo: () => void };
/** The way he asked for a run: the button, the difficulty, and the press. */
export type StoryAsked = { readonly by: string; readonly hard: boolean; readonly at: PressAt };
/** Where he is in the story as the script comes: the screen he is on, whether he has pressed what leaves it, another control he pressed that only the script answers, and the last press that turned a page with when that page was drawn. */
export type StoryLeft = { readonly hard: boolean; readonly at: number; readonly goes: boolean; readonly kept: string | null; readonly turned: { readonly by: PressAt; readonly drawn: number } | null };
/** What the story's file does with the page (early-story.ts `standStory`). */
export type StoryStands = {
  readonly opens: (asked: StoryAsked | null) => void;
  readonly left: () => StoryLeft | null;
  /** The page he has pressed for, until its turn is over; and until it is put there, the pictures of the one after it asked for. */
  readonly turning: () => Promise<unknown> | null;
  readonly placing: () => Promise<unknown> | null;
  /** Comes as he next leaves it, or takes back the press that led to it. */
  readonly leaves: () => Promise<unknown>;
};
/** What the page before the script lends it. */
export type StoryLent = {
  readonly over: HTMLElement;
  readonly root: HTMLElement;
  readonly early: NonNullable<Leaves["yardEarly"]>;
  readonly still: boolean;
  readonly fetched: (of: StoryPicture) => Fetched;
  /** This button's press is kept, and it fills by `done`, or by how far the script is; null: none is. */
  readonly keeps: (button: string | null, done?: () => number) => void;
  /** The page is the story's from now on, and drawn anew by this. */
  readonly draws: (draw: () => void) => void;
  readonly upright: () => string | null;
  /** What says the game is on its way, for a window no page is drawn for. */
  readonly loading: string;
  /** He goes on to the run: the script's files wait for the story no more. */
  readonly leaves: () => void;
};
/** The story on its way (`storyComes`), for what orders the line. */
type StoryComes = {
  readonly ask: () => void;
  /** Once nothing he needs next is on its way, which the script's files not asked for yet wait for; null: nothing is. `soon`: or will be by the time an answer comes. */
  readonly coming: (soon: boolean) => Promise<unknown> | null;
  /** Once he reads no more of it, and whether he does. */
  readonly over: Promise<void>;
  readonly isOver: () => boolean;
  /** The story's file calls this as it is read. */
  readonly comes: (stand: (lent: StoryLent) => StoryStands) => void;
  readonly stands: () => StoryStands | null;
  /** The pictures of it that are here, and those on their way (`ComingPictures.left`). */
  readonly pictures: () => ReturnType<ComingPictures["left"]>;
};

export const EARLY = "data-early";
/** On it for one who set the game's motion off: nothing the title itself moves does (node/early.ts `EARLY_CSS`). */
export const STILL = "data-early-still";
/** On the root: the names of all that the game keeps in this browser, without its own before them (`[data-early-knows~="comic"]`). */
export const KNOWS = "data-early-knows";
const namesIn = (store: KeyValueStore, ns: Namespace): readonly string[] => { const own = storageKey(ns, ""); try { return Object.keys(store).flatMap((k) => (k.startsWith(own) ? [k.slice(own.length)] : [])); } catch { return []; } };
export const KEPT_PRESS = "data-kept-press";
/** On what holds it while it fades off the page that has come. */
export const GOES = "data-early-goes";
/** On a button that answers before the script has come. */
export const ANSWERS = "data-answers";
/** On the root while the page is this file's: the script takes it off as it takes the page over. */
export const STANDING = "data-early-title";
/** On a copy of a sheet of the game's own that these pages need, with the name the game gives its sheet: it goes as the script takes them over, and the game's own is there by then. */
export const SHEET = "data-early-sheet";
/** On the link that stands in the page for its script's own tag (node/early.ts), and on the template that holds it with the links of the script's parts: `startScript` puts them in the page, and starts the script. */
export const LATER = "data-early-script";
/** On each of those links: what its file weighs on the line, KB. */
export const WEIGHS = "data-kb";
/** On those among them that are no part of the page's own script: what a run's first page needs besides (game.ts `firstFiles`). */
export const BESIDES = "data-besides";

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

/** A number as the markup has it, as finely as a browser takes it: a picture 1960 px wide, drawn smaller by 0.3827 for 0.382653, ended a tenth of a px elsewhere, and its every edge changed as the script came (2026-12-25). */
export const rounded = (x: number): number => Math.round(x * 1e6) / 1e6;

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

/** The page drawn for this form and these stored things, or undefined where none was. */
function pageFor(t: EarlyTitles, of: Kept | Asked, form: Form): EarlyPage | undefined {
  const runs = t.runs[form];
  if (runs === undefined) return undefined;
  const counted = (n: number) => (n === 0 ? 0 : (runs.find((x) => x >= n) ?? runs.at(-1)!));
  return t.pages[t.at[`${form} ${"runs" in of ? keptName({ ...of, runs: counted(of.runs) }) : askedName(of)}`] ?? -1];
}

/**
 * The title or the new-run page for this box and this browser, in the box as the app draws it (App.tsx), or null where
 * none was drawn for them. The box is not named as the app's (`data-region`): what waits for the app waits for the script's.
 */
export function earlyMarkup(t: EarlyTitles, of: Kept | Asked, box: DesignBox): string | null {
  const form = box.form ?? "desk";
  const [page, grid] = [pageFor(t, of, form), t.grid[form]];
  if (page === undefined || grid === undefined) return null;
  const drawing = (n: number, w: number) => {
    const by = t.drawn[form]![n]!;
    return t.drawings[by[Math.min(w, by.length - 1)]!]!;
  };
  const style = `position:absolute;left:${box.offset.x}px;top:${box.offset.y}px;width:${box.size.w}px;height:${box.size.h}px;transform:scale(${box.scale});transform-origin:0 0;overflow:clip`;
  return `<div data-form="${form}"${t.fills === false ? "" : ' data-fills="true"'} style="${style}">${markupAt(page, rowsOf(t.rows[form]!, grid), grid, drawing, box.size)}</div>`;
}

/** The same for as long as the page comes that lies sideways over it (sideways.ts): its pictures are here already, and lie over their small copies. */
export const uprightUnder = (t: Pick<EarlyTitles, "upright" | "drawings" | "stills">): string | null => {
  const of = new Map(Object.entries(t.stills).map(([url, n]) => [String(n), url]));
  return t.upright === null ? null : earlyUpright({ ...t, upright: t.upright.replace(/url\((&quot;|")\ue001(\d+)\ue002\1\)/g, (all, q: string, n: string) => (of.has(n) ? `url(${q}${of.get(n)}${q}),${all}` : all)) });
};

/** The page of a phone held upright, which fills the window whatever its size, or null where the game's is not drawn early. */
export const earlyUpright = (t: Pick<EarlyTitles, "upright" | "drawings">): string | null => t.upright?.replace(/\ue001(\d+)\ue002/g, (_, n: string) => addressOf(t.drawings[Number(n)]!)) ?? null;

/** The save as the store opens it (app/store.ts). */
const slotOf = (t: EarlyTitles, storage: KeyValueStore) =>
  openEnvelope(storage.getItem(storageKey(t.ns, KEY.save)), { game: t.ns, schema: t.schema, contentHash: (variant) => t.contentHash[variant ?? ""] ?? null, ...(t.carries ? { migrateSave: (state) => state } : {}) });

/** What this browser keeps of the game, as the store reads it (app/store.ts); null where only the script can tell. */
export function keptNow(t: EarlyTitles, storage: KeyValueStore | null): Kept | null {
  if (storage === null) return { save: false, runs: 0, streak: false, device: null };
  const { skin } = readSettings(storage, t.ns);
  if (skin !== null && skin !== t.skin) return null;
  const slot = slotOf(t, storage);
  if (slot.kind === "stale") return null;
  // An ended run's save is its ending's. A won one is offered so, and a lost one where there is something left to do with it (store.ts `readSave`).
  const run = slot.kind === "ok" ? slot.envelope : null, ended = run?.run?.end !== undefined;
  const save = run !== null && (run.won === true || run.fights?.now?.lost === true || (ended && (run.undo !== null || run.rec !== null)) ? "won" : !ended);
  const past = firstPast(storage, t.ns);
  const device = storage.getItem(storageKey(t.ns, KEY.device)) ?? "";
  const holds = t.device.findIndex((parts) => parts.every((p) => device.includes(p)));
  return { save, runs: past.last.length, streak: DIFFICULTIES.some((d) => streakLine(past.streaks[d], d) !== null), device: holds < 0 ? null : holds };
}

/** Whether the line about recording is due, as `Store.recordNotice` has it. */
const noticeNow = (t: EarlyTitles, storage: KeyValueStore | null): boolean => t.records && readSettings(storage, t.ns).record && (storage?.getItem(storageKey(t.ns, KEY.player)) ?? null) === null;

function laidByLosses(t: EarlyTitles, storage: KeyValueStore | null): boolean {
  const slot = storage === null ? null : slotOf(t, storage);
  const profile = slot?.kind === "ok" ? (slot.envelope.profile as { readonly deals?: { readonly early?: number } } | null) : null;
  return (profile?.deals?.early ?? 0) > 0;
}

/**
 * The new-run page as this browser opens it, off the same stored things as the store and the run log read
 * (`Store.lastDifficulty`, `Store.recordNotice`); null where only the script can draw it: deals laid out for one who has
 * won on Hard, or whose lost runs laid some out (2026-12-23; core deals.ts `DealBook.early`).
 */
function askedNow(t: EarlyTitles, storage: KeyValueStore | null, kept: Kept): ((hard?: boolean) => Asked) | null {
  const { streaks } = firstPast(storage, t.ns);
  if (t.deals && (streaks.hard.wins > 0 || laidByLosses(t, storage))) return null;
  const last = readLast(storage, t.ns) === "hard";
  const notice = noticeNow(t, storage);
  return (hard = last) => {
    const d = hard ? "hard" : "regular";
    // A run that is won is over: a new one gives up nothing.
    return { hard, save: kept.save === true, streak: streakLine(streaks[d], d) !== null, notice };
  };
}

/** Addresses the title is not told for: a page under test, one that names its skin or its variant, and one that opens a start and never shows the title. */
const NAMED = ["hooks", "skin", "variant", "start"] as const;
/** What another page hangs on its link here: it asks the game for nothing. */
const LED = /^(utm_|mc_|fbclid$|gclid$|igsh|ref$)/;

/**
 * What this file leaves on the page for the script: the title's small copies by their pictures' whole addresses, the presses
 * that bring its page where he is on this file's, once no press is under way there (`released`), how far that page's moves
 * have got, what keeps his press for the page that comes where this one is loaded anew (`keepsPress`), and that page itself
 * (`standsOver`).
 */
type Leaves = {
  yardEarly?: { readonly stills: Record<string, string>; readonly pictures: ComingPictures; readonly presses: () => readonly string[]; readonly released: () => Promise<unknown> | null; moves: () => ReadonlyMap<string, number>; readonly keepsPress: () => void; over?: Over; story?: StoryComes; sounds?: ReturnType<typeof pressesHeard> };
  yardBuild?: Promise<Response>;
};

/** The page before the script, over the script's own, which is drawn under it (turn.ts `first`). */
export type Over = {
  readonly page: HTMLElement;
  /** Hears what the page under it still waits for (ui/press-fill.ts `WayThere`): the control he pressed fills by that. */
  readonly lacks: WayThere["lacks"];
  /** The page under it is whole: that control is whole again too. */
  readonly whole: () => void;
  /** Takes it off the glass, at once or fading for so many ms. */
  readonly off: (ms?: number) => void;
};

/**
 * What holds that page: a body of its own beside the page's, over all of it, from the first. It stays, alive, over the page
 * the script draws until that one is whole (the Mac, 2026-12-24: "Until then the page before it stays, with its pressed
 * button"), and a game's sheet asks of a page what stands on it (`body:has([data-region="intro"]) …`): under one body the
 * page to come would have changed the look of the one he is on.
 */
export function overPage(): HTMLElement {
  const over = document.createElement("body");
  for (const { name, value } of document.body.attributes) over.setAttribute(name, value);
  over.style.cssText = "position:absolute;left:0;top:0;width:100vw;height:100vh;height:100dvh;overflow:clip;z-index:2147483000;background:inherit";
  return over;
}

/** Takes that page off the glass, and `then` says so. While it fades a press already goes to the page under it (node/early.ts `EARLY_CSS`). */
export function goesOff(page: HTMLElement, ms = 0, then: () => void = () => {}): void {
  const gone = (): void => {
    page.remove();
    then();
  };
  if (ms === 0) return gone();
  page.setAttribute(GOES, "");
  page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-in-out", fill: "forwards" }).finished.then(gone, gone);
}

/** What stands over the script's page from now on: the page before the script, or where none was drawn the one that says the game is on its way. */
function standsOver(root: HTMLElement): Over {
  const early = (globalThis as Leaves).yardEarly?.over;
  if (early !== undefined && early.page.isConnected) return early;
  const page = overPage();
  page.append(...root.childNodes);
  document.documentElement.append(page);
  return { page, lacks: () => {}, whole: () => {}, off: (ms) => goesOff(page, ms) };
}

/** How far a thing may lie from where the page before the script has it, px: no eye sees it. */
const NEAR_PX = 0.5;
/** In how many frames more it is looked for where it is not at once. */
const LOOKS_AGAIN = 3;
/**
 * Whether everything one sees of the story's page lies where the one before the script has it, and what is laid in it by an
 * address too. What nobody sees may be there or not: a game had its next picture ready in it, unseen (2026-12-25). And so may
 * what the script alone sets moving, by none of the `moves` the page before it has. Regression (2026-12-25): a cow chews once the
 * script is there, and where she began with her mouth open the page before it stood on until he went on.
 */
function liesAs(mine: HTMLElement, its: HTMLElement, moves: ReadonlyMap<string, number>): boolean {
  const [a, b] = [mine, its].map((page) =>
    [...page.querySelectorAll<HTMLElement>('[data-region="intro"] :is(div, p, span, img, button)')].filter((e) => e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false).map((e) => {
      const { left, top, right, bottom } = e.getBoundingClientRect();
      const at = [left, top, right, bottom, ...(`${e.style.backgroundPosition} ${e.style.backgroundSize}`.match(/-?[\d.]+(?=px)/g) ?? []).map(Number)];
      return { at, alone: (e.getAnimations?.() ?? []).some((a) => "animationName" in a && !moves.has(a.animationName as string)) };
    }),
  ) as [{ readonly at: number[]; readonly alone: boolean }[], { readonly at: number[] }[]];
  let n = 0;
  const isNext = (at: readonly number[]): boolean => at.length === b[n]?.at.length && at.every((x, i) => Math.abs(x - b[n]!.at[i]!) < NEAR_PX);
  return a.every(({ at, alone }) => (isNext(at) ? ++n > 0 : alone)) && n === b.length;
}

/**
 * The page before the script goes off the glass, once nothing is seen of that. It was drawn at some sizes and is read
 * between them (node/early-story.ts), and a game that lays a page out in steps has a thing some px elsewhere in a window of a
 * size between: there this one stands on, over the script's, until he goes on or takes to the keys. A press on it goes to
 * the script's page (early-story.ts), and what that brings is another page.
 */
function offUnseen(root: HTMLElement, over: Over, moves: ReadonlyMap<string, number>): void {
  const unseen = (): boolean => document.documentElement.dataset["input"] === "keys" || liesAs(root, over.page, moves);
  if (unseen()) return over.off();
  const heard = new AbortController(), off = () => (heard.abort(), over.off());
  for (const kind of ["click", "keydown", "resize"]) addEventListener(kind, off, { signal: heard.signal });
  // What moves a browser may have where it painted it last, and it has not painted the script's yet (WebKit, 2026-12-25): painted together the two lie alike.
  let looks = LOOKS_AGAIN;
  const again = (): unknown => (heard.signal.aborted || looks-- === 0 ? undefined : unseen() ? off() : requestAnimationFrame(again));
  requestAnimationFrame(again);
}

/**
 * The script takes the page over: `draw` draws its own under the one that stood before it. Where he asked for a page there, or
 * goes on to one from the page he came by (`goesOn`), that one stands as he left it, his button filling, until the page he
 * asked for is whole (turn.ts `first`): drawn anew for a moment, it lost that light. Else the script's title is the one that
 * stood there, and nothing is seen of it.
 *
 * Of the opening story the script's page is the very one he is on (`tells` has it opened there), and that takes the place of
 * this one with its moves where they are.
 *
 * A press under way is let end first, and so is a page of the story he has pressed for. Regression (played on a loaded machine by the makers of one game, 2026-12-24): the
 * button went down before the script took the page over and came up after it, on another button than it went down on, so the
 * browser made no click of it. The button had answered, and nothing happened.
 *
 * `drawings`: what the script draws the story's pictures with, while that is on its way. The page before it has them all, so
 * it goes on being read there until then, or until he leaves the story.
 */
export async function giveOver(root: HTMLElement, first: AtOnce["first"], goesOn: () => boolean, draw: (page: HTMLElement) => void, tells: (story: StoryLeft) => void = () => {}, drawings: () => Promise<unknown> | null = () => null): Promise<void> {
  const early = (globalThis as Leaves).yardEarly, told = () => (STORY ? (early?.story?.stands() ?? null) : null), busy = () => early?.released() ?? told()?.turning() ?? null;
  const waits = () => {
    const released = early?.released() ?? null, its = released === null ? told() : null;
    const here = its?.turning() ?? (its?.left()?.goes === false ? drawings() : null);
    return here === null ? released : Promise.race([here, its!.leaves()]);
  };
  for (let its; (its = waits()) !== null; ) await its;
  const over = standsOver(root), story = early?.story?.stands()?.left() ?? null;
  if (story !== null) {
    // From here on the script has the story on this very page, and he is on that.
    tells(story);
    if (story.goes) return first(() => draw(over.page), over);
    const { kept } = story;
    // Both at one instant: a browser may have one of them where it painted it last, and a slow one paints twice a second (WebKit, 2026-12-25).
    const moves = () => ((from) => [root, over.page].forEach((page) => goOnMoving(page, from)))(early!.moves());
    return first(() => draw(over.page), over, { busy, moves, off: () => offUnseen(root, over, early!.moves()), stands: () => kept !== null && root.querySelector<HTMLElement>(kept)?.click() });
  }
  if (goesOn() || leaves(pressedSoFar())) return first(() => draw(over.page), over);
  try {
    draw(over.page);
  } finally {
    over.off();
  }
}
export const leftStills = (): Readonly<Record<string, string>> => (globalThis as Leaves).yardEarly?.stills ?? {};
/** The pictures that came while that page stood, by their whole addresses, which the script draws at once, and those it had asked for that are still on their way. */
export function leftPictures(): ReturnType<ComingPictures["left"]> {
  const { pictures, story } = (globalThis as Leaves).yardEarly ?? {}, [title, its] = [pictures?.left(), story?.pictures()];
  return { here: [...(title?.here ?? []), ...(its?.here ?? [])], coming: [...(title?.coming ?? []), ...(its?.coming ?? [])] };
}

/** The file that says which build stands at the page's address (build.ts), as this file asked for it beside the script: a run he asked for before the script stood waited for it a whole way there and back (2026-12-24). Undefined where it did not. */
export function leftBuild(): typeof fetch | undefined {
  const asked = (globalThis as Leaves).yardBuild;
  return asked === undefined ? undefined : () => asked;
}

/** How long a picture takes to come over its small copy, ms: it grows sharp, and no step is seen. */
const SHARPENS_MS = 240;

/** The pictures of the page before the script, on their way or here. */
type ComingPictures = {
  /** Puts every picture that is here in its place on the page as it was just drawn. The others it shows are asked for once they may be. */
  readonly show: (page: ParentNode) => void;
  /** They may be asked for from now on. */
  readonly ask: () => void;
  /** Asks for those it shows now, whatever may be asked for yet. */
  readonly now: () => void;
  /** The page he goes to has the line from now on: those still on their way are let go, and no more are asked for. */
  readonly stop: () => void;
  /** What those it shows weigh that are not here, KB. */
  readonly kb: () => number;
  readonly left: () => { readonly here: readonly string[]; readonly coming: readonly HTMLImageElement[] };
  /** Once each that was asked for is here, or will not come. */
  readonly settled: () => Promise<unknown>;
};

/**
 * Asks for the pictures whose small copies the page shows, at the word of what starts the page's scripts (`startScript`), and
 * has each come over its copy (`stills`: the copies by the pictures' addresses; `weighs`: the pictures' KB by them).
 * Regression (2026-12-24, as a newcomer told it: "slightly blurred, sharp in one step at 7 s"): the script asked for them, so
 * a title stood in its copy until 800 KB of script had come and run, two seconds on a line of 10 Mbit/s and four on one of 3.
 */
export function comingPictures(stills: Readonly<Record<string, string>>, weighs: Readonly<Record<string, number>> = {}): ComingPictures {
  const copyOf = new Map(Object.entries(stills).map(([url, still]) => [`url("${still}")`, url]));
  const asked = new Map<string, { readonly picture: HTMLImageElement; readonly over: Promise<void> }>();
  const [shown, here] = [new Set<string>(), new Set<string>()];
  let may = false, stopped = false;
  const frames = (page: ParentNode, url?: string) =>
    // Not the script's, once it has taken the page over.
    [...page.querySelectorAll<HTMLImageElement>(`[${EARLY}] img`)].flatMap((img) => {
      const of = copyOf.get(img.style.backgroundImage);
      return of === undefined || (url !== undefined && of !== url) ? [] : [[img, of] as const];
    });
  /** The picture itself, where its copy lay (art/use-coming.ts draws both). */
  const put = (img: HTMLImageElement, url: string) => {
    img.decoding = "sync";
    img.src = url;
    img.style.objectPosition = img.style.backgroundPosition;
    img.style.backgroundImage = "none";
  };
  const comeOver = (img: HTMLImageElement, url: string) => {
    // A browser that cannot draw one address into another turns from the first to the second half way.
    const over = img.animate([{ backgroundImage: img.style.backgroundImage }, { backgroundImage: `url("${url}")` }], { duration: SHARPENS_MS, fill: "forwards" });
    over.onfinish = () => {
      put(img, url);
      over.cancel();
    };
  };
  let page: ParentNode | null = null;
  const get = (now = may) => {
    for (const url of now && !stopped ? shown : []) {
      if (asked.has(url)) continue;
      const picture = new Image();
      picture.fetchPriority = "high";
      picture.src = url;
      const comes = () => {
        here.add(url);
        if (page !== null) for (const [frame] of frames(page, url)) comeOver(frame, url);
      };
      // One that does not come is asked for again by the script's page (art/again.ts).
      asked.set(url, { picture, over: picture.decode().then(comes, () => {}) });
    }
  };
  return {
    show: (now) => {
      page = now;
      shown.clear();
      for (const [img, url] of frames(page)) {
        shown.add(url);
        if (here.has(url)) put(img, url);
      }
      get();
    },
    ask: () => {
      may = true;
      get();
    },
    now: () => get(true),
    stop: () => {
      stopped = true;
      for (const [url, { picture }] of asked) {
        if (here.has(url)) continue;
        picture.removeAttribute("src");
        asked.delete(url);
      }
    },
    kb: () => [...shown].reduce((sum, url) => sum + (here.has(url) ? 0 : (weighs[url] ?? 0)), 0),
    left: () => ({ here: [...here], coming: [...asked].flatMap(([url, { picture }]) => (here.has(url) ? [] : [picture])) }),
    settled: () => Promise.all([...asked.values()].map(({ over }) => over)),
  };
}

const NEW_RUN = '[data-control="new-run"]';
const BACK = '[data-control="back"]';
export const START = '[data-control="start"]';
const REGULAR = '[data-setting="difficulty-regular"]';
const HARD = '[data-setting="difficulty-hard"]';
const named = (control: string): string => `[data-control="${control}"]`;
const BEGINS = { regular: named(START_CONTROL.regular), hard: named(START_CONTROL.hard) } as const;
const WAYS = Object.values(START_CONTROL).map(named);
/** Whether these presses begin a run, or ask first: the page is only gone through (main.tsx). */
export const beginsRun = (presses: readonly string[]): boolean => presses.some((p) => p === START || p === BEGINS.regular || p === BEGINS.hard);

/** Whether these presses lead away from the page they were made on. */
const leaves = (presses: readonly string[]): boolean => presses.some((p) => p === START || WAYS.includes(p));

/** A button as this file and the script both find it: by the control or the setting it is. */
export function nameOf(el: Element | null): string | null {
  const [control, setting] = [el?.getAttribute("data-control"), el?.getAttribute("data-setting")];
  return control != null ? named(control) : setting != null ? `[data-setting="${setting}"]` : null;
}

/** What moves on a page by a sheet's own @keyframes, by their name. */
export const moving = (page: Element): readonly (readonly [string, CSSAnimation])[] =>
  (document.getAnimations?.() ?? []).flatMap((a) => ("animationName" in a && page.contains((a.effect as KeyframeEffect).target) ? [[a.animationName as string, a as CSSAnimation] as const] : []));

/**
 * Has a page's moves go on from where those of that name had got: it was drawn anew, and looks the same. They are told when
 * they began, not how far they are: one told that stands there until its page is painted first, and as the script took a
 * story over what sways went back by as long as that frame took, a sixth of a second on a busy machine (seen 2026-12-25).
 */
export function goOnMoving(page: Element, from: ReadonlyMap<string, number>): void {
  const now = document.timeline.currentTime;
  for (const [name, a] of moving(page)) {
    const at = from.get(name);
    if (at === undefined) continue;
    if (now === null || a.playState === "paused") a.currentTime = at;
    else a.startTime = Number(now) - at;
  }
}

/** The button the keyboard is on, on that page. */
export const focused = (page: HTMLElement): string | null => (page.contains(document.activeElement) ? nameOf(document.activeElement) : null);

/** How far what a press on the page before the script waits for has come: the script's files (`startScript`), then what the script says (`Over.lacks`). */
const soFar = wayByScript(() => performance.now(), takes);

/** The longest a press is waited for, ms, from when it began: a finger may rest there. And how long after it was let go a browser still makes its click, where it looks for a second tap first. */
const HELD_MS = 3000, CLICKS_MS = 350;
/** Once the press that begins now has made its click, or makes none. */
const pressEnds = (): Promise<unknown> =>
  new Promise<unknown>((on) => {
    const once = { once: true, capture: false } as const;
    for (const kind of ["click", "pointercancel"]) addEventListener(kind, on, once);
    for (const kind of ["pointerup", "keyup"]) addEventListener(kind, () => setTimeout(on, CLICKS_MS), once);
    setTimeout(on, HELD_MS);
  });

/** The story on its way. `keeps` and `lent`: what of the page before the script it has. */
function storyComes(s: EarlyStory, form: () => Form | null, lent: Omit<StoryLent, "fetched" | "leaves">): StoryComes & { readonly opens: (asked: StoryAsked | null) => boolean; readonly drop: () => void } {
  const all = new Map<string, Fetched & { readonly since: number }>();
  let asked = false, dropped = false, goes = false, stands: StoryStands | null = null, press: StoryAsked | null = null;
  let leaves = (): void => {};
  const over = new Promise<void>((on) => (leaves = () => ((goes = true), on())));
  /** An answer's way there and back, and when all that is asked for so far will have come if it has the line to itself, ms. */
  const way = 2 * takes(1) - takes(2);
  let lands = 0;
  const put = (url: string, kb: number, here: Promise<Blob | boolean>, image: HTMLImageElement | null = null, letGo = () => {}): Fetched => {
    const part: Part = { kb, at: null };
    const comes = here.then(
      (it) => ((part.at = performance.now()), it),
      () => (all.delete(url), false),
    );
    const since = performance.now();
    lands = Math.max(lands, since + way) + takes(kb) - way;
    const one = { part, here: comes, image, since, letGo: () => void (part.at === null && (all.delete(url), letGo())) };
    all.set(url, one);
    return one;
  };
  const fetched = ([at, kb, held]: StoryPicture): Fetched => {
    const url = new URL(at, document.baseURI).href, had = all.get(url);
    if (had !== undefined) return had;
    if (held === 1) {
      const stop = new AbortController();
      return put(url, kb, fetch(url, { signal: stop.signal, priority: "high" }).then((r): Promise<Blob | boolean> => (r.ok ? r.blob() : Promise.resolve(false))), null, () => stop.abort());
    }
    const image = new Image();
    image.fetchPriority = "high";
    image.src = url;
    // Here once it can be painted, not once its bytes are (2026-12-24, one game's makers: "A story picture not yet painted stands dark with its CONTINUE on a very slow machine").
    return put(url, kb, image.decode().then(() => true), image, () => image.removeAttribute("src"));
  };
  const drop = () => {
    dropped = true;
    press = null;
    stands?.opens(null);
    leaves();
    for (const one of all.values()) one.letGo();
  };
  const left = () => [...all.values()].filter(({ part }) => part.at === null);
  const ask = () => {
    if (asked || dropped) return;
    asked = true;
    const script = document.createElement("script");
    script.src = s.src;
    script.fetchPriority = "high";
    put(s.src, s.kb, new Promise((on) => ((script.onload = () => on(true)), (script.onerror = () => on(false)))).then((is) => {
      if (is === true || press === null) return true;
      // It is lost: his press is kept as it is without a story.
      lent.keeps(press.by);
      drop();
      return true;
    }));
    document.head.append(script);
    for (const one of s.first[form()!] ?? []) fetched(one);
  };
  return {
    ask,
    drop,
    coming: (soon) => {
      // Until he has pressed for it he may as well go to the tutorial, or past it, and what every way needs is not held up for it.
      if (goes || press === null) return null;
      // Once the page he has pressed for is put there, the pictures of the one after it are asked for: seen on that line 2026-12-25, 300 KB of the
      // script's went out a moment before them, and the last page of a story came five seconds after his press.
      const now = performance.now(), on = left().filter(({ since }) => now - since < STORY_MS), next = stands?.placing() ?? null, until = soon && next === null ? lands - way : Infinity;
      if (on.length === 0) return next;
      if (until <= now) return null;
      return Promise.race([Promise.all(on.map(({ here }) => here)), over, new Promise((then) => setTimeout(then, Math.min(until, on[0]!.since + STORY_MS) - now))]);
    },
    over,
    isOver: () => goes,
    stands: () => stands,
    pictures: () => ({ here: [...all].flatMap(([url, { part }]) => (part.at === null || url === s.src ? [] : [url])), coming: left().flatMap(({ image }) => image ?? []) }),
    comes: (stand) => {
      stands = stand({ ...lent, fetched, leaves });
      if (press !== null) stands.opens(press);
    },
    opens: (now) => {
      if (dropped || (now !== null && press?.by === now.by)) return !dropped;
      press = now;
      stands?.opens(now);
      if (now === null || stands !== null) return true;
      ask();
      const parts = left().map(({ part }) => part), from = performance.now(), ms = takes(parts.reduce((kb, p) => kb + p.kb, 0));
      lent.keeps(now.by, () => shareHere(parts, from, performance.now(), ms));
      return true;
    },
  };
}

const LIES = named(SIDEWAYS), SOUND = named(SOUND_CONTROL);

/** A press the page before this one had when its script was lost and it was loaded anew (lost.ts): the button, and the difficulty its new-run page stood on. */
type Pressed = { readonly on: string; readonly hard: boolean | null };
/** How long such a press is his: later, he has come to the page for something else. */
const PRESSED_MS = 120_000;
function keepPress(tab: KeyValueStore | null, ns: Namespace, press: Pressed, now: number): void {
  try {
    tab?.setItem(storageKey(ns, KEY.pressed), JSON.stringify({ ...press, at: now }));
  } catch {
    // A browser that keeps nothing: he presses again.
  }
}
/** That press, said once, or null. */
function keptPress(tab: KeyValueStore | null, ns: Namespace, now: number): Pressed | null {
  try {
    const said = tab?.getItem(storageKey(ns, KEY.pressed)) ?? null;
    if (said === null) return null;
    tab!.removeItem(storageKey(ns, KEY.pressed));
    const { on, hard, at } = JSON.parse(said) as Pressed & { readonly at: number };
    return Math.abs(now - at) <= PRESSED_MS && (on === START || WAYS.includes(on)) ? { on, hard } : null;
  } catch {
    return null;
  }
}

/** Stands the title over the root, the new-run page as he turns to it, and each again as the window changes, until the script's page is on the glass. */
export function standEarly(t: EarlyTitles, root: HTMLElement): void {
  const asked = new URLSearchParams(location.search);
  if (NAMED.some((n) => asked.has(n))) return;
  let tab: KeyValueStore | null = null;
  try {
    tab = sessionStorage;
  } catch {
    // No run was left to begin.
  }
  const before = keptPress(tab, t.ns, Date.now()), next = nextRun(tab, t.ns, Date.now());
  /** The difficulty the new-run page stands on; null while the title stands. */
  let hard: boolean | null = next === null ? (before?.hard ?? null) : t.starts ? null : next.difficulty === "hard";
  /** The button whose press is kept for the script. */
  let pressed: string | null = next === null ? (before?.on ?? null) : t.starts ? BEGINS[next.difficulty] : START;
  let ask: ReturnType<typeof askedNow> = null;
  const presses = () => [...(hard === null ? [] : [NEW_RUN, ...(hard === ask!().hard ? [] : [hard ? HARD : REGULAR])]), ...(pressed === null ? [] : [pressed])];
  /** What began to move as the page was drawn, when that was, and which page. */
  let moved: { readonly names: readonly string[]; readonly at: number; readonly page: "title" | "new-run" | null } = { names: [], at: 0, page: null };
  const moves = () => {
    const page = leaves.over?.page, now = new Map(page === undefined ? [] : moving(page).map(([name, a]) => [name, Number(a.currentTime)]));
    // One that is over is not among them, and is not to begin again.
    return new Map(moved.names.map((name) => [name, now.get(name) ?? performance.now() - moved.at]));
  };
  const byWhole = <A, B>(by: Readonly<Record<string, A>>, of: (a: A) => B) => Object.fromEntries(Object.entries(by).map(([url, a]) => [new URL(url, document.baseURI).href, of(a)]));
  const stills = byWhole(t.stills, (n) => t.drawings[n]!);
  const pictures = comingPictures(stills, byWhole(t.weighs, (kb) => kb));
  // A run the page before this one left him to begin, or a press it lost its script under: the title is only gone through.
  if (pressed !== null) pictures.stop();
  let press: Promise<unknown> | null = null;
  /** In the story the press that led to it is the story's. */
  const keepsPress = (): void => {
    const told = leaves.story?.stands()?.left() ?? null, on = told === null ? pressed : t.starts ? BEGINS[told.hard ? "hard" : "regular"] : START;
    if (on !== null) keepPress(tab, t.ns, { on, hard }, Date.now());
  };
  const leaves: NonNullable<Leaves["yardEarly"]> = ((globalThis as Leaves).yardEarly = { stills, pictures, presses, released: () => press, moves, keepsPress });
  let storage: KeyValueStore | null = null;
  let kept: Kept | null = null;
  try {
    storage = localStorage;
  } catch {
    // A browser that keeps nothing: the title of someone new.
  }
  let goesOn: string | null = null;
  try {
    // What the game keeps here, by name, for its own style sheet: a title can stand otherwise from the first paint for whoever has not seen something yet.
    if (storage !== null) document.documentElement.setAttribute(KNOWS, namesIn(storage, t.ns).join(" "));
    kept = keptNow(t, storage);
    ask = kept === null ? null : askedNow(t, storage, kept);
    const slot = storage === null ? null : slotOf(t, storage);
    goesOn = slot?.kind === "ok" ? (slot.envelope.at ?? null) : null;
  } catch {
    return;
  }
  // His run is on its way, and the title is no page of it: where the new-run page cannot be drawn, the page waits.
  if (kept === null || (hard !== null && ask === null)) return;
  const known = kept;
  const { motion: still, text, sound, effects } = readSettings(storage, t.ns);
  showText(text);
  let heard = sound;
  sayMuted(heard);
  const loading = root.innerHTML, over = overPage();
  const button = (name: string | null) => (name === null ? null : over.querySelector<HTMLElement>(`[${EARLY}] ${name}`));
  let filling: Filling | null = null;
  /** How far what the pressed button waits for of the story has come. */
  let itsStory: (() => number) | undefined;
  const fill = () => {
    filling?.ends();
    filling = pressed === null ? null : fillPress(() => button(pressed), STORY ? (itsStory ?? soFar.done) : soFar.done);
  };
  leaves.over = {
    page: over,
    lacks: soFar.lacks,
    whole: () => filling?.whole(),
    off: (ms) => goesOff(over, ms, () => filling?.ends()),
  };
  const mark = () => {
    // Down for as long as it is kept, as ui/pressed.ts holds a control of the script's page: it came back up between his finger's release and the filling (one game's lead, 2026-12-25).
    for (const as of [KEPT_PRESS, DOWN]) {
      for (const el of over.querySelectorAll(`[${as}]`)) el.removeAttribute(as);
      button(pressed)?.setAttribute(as, "");
    }
    // The ways to begin take a press as they stand; once one has it, it alone is lit among them.
    if (t.starts) for (const way of WAYS) button(way)?.toggleAttribute(ANSWERS, pressed === null);
  };
  /** What a title says of this browser that a drawing cannot: the way that is lit (starts.ts `litOf`), and whether the line about recording is due. */
  const tell = () => {
    const last = readLast(storage, t.ns);
    const played = known.runs > 0 || (storage !== null && playedBefore(storage, t.ns));
    const lit = known.save === true ? named(START_CONTROL.continue) : !played && button(named(START_CONTROL.tutorial)) !== null ? named(START_CONTROL.tutorial) : BEGINS[last];
    for (const way of WAYS) button(way)?.toggleAttribute("data-lit", way === lit);
    const notice = over.querySelector<HTMLElement>(`[${EARLY}] [data-region="record-notice"]`);
    if (notice !== null) notice.style.visibility = noticeNow(t, storage) ? "visible" : "hidden";
  };
  /** The buttons that turn the page at once. */
  let turns: readonly string[] = [];
  /** Once the page that stands is the story's: how that is drawn anew. */
  let drawStory: (() => void) | null = null;
  const draw = () => {
    if (STORY && drawStory !== null) return drawStory();
    // Once the script has the root, this page is drawn anew only for as long as it stands over that one.
    const mine = root.hasAttribute(STANDING);
    if (!mine && !over.isConnected) return removeEventListener("resize", draw);
    const { w, h, insets } = readWindow();
    const fit = boxOf({ w, h }, t.forms, insets, t.fills);
    const page = fit.ok ? earlyMarkup(t, hard === null ? known : ask!(hard), fit.box) : fit.reason === "turn" && fingerCanTouch() ? earlyUpright(t) : null;
    if (page === null && !mine) return;
    const on = focused(over);
    const is = hard === null ? "title" : "new-run", again = moved.page === is ? { at: moved.at, moves: moves() } : null;
    over.innerHTML = page === null ? "" : `<div ${EARLY}=""${still === "reduced" ? ` ${STILL}=""` : ""} aria-busy="true">${page}${t.busy}</div>`;
    // One of the two stands: this page, or the one that says the game is on its way.
    if (mine) root.innerHTML = page === null ? loading : "";
    if (page === null) over.remove();
    else if (!over.isConnected) document.documentElement.append(over);
    pictures.show(over);
    turns = t.starts || !fit.ok || ask === null || pageFor(t, ask(), fit.box.form ?? "desk") === undefined ? [] : [NEW_RUN, BACK, REGULAR, HARD];
    for (const name of [...turns, LIES]) button(name)?.setAttribute(ANSWERS, "");
    for (const el of over.querySelectorAll(SOUND)) el.setAttribute(ANSWERS, "");
    if (t.starts) tell();
    mark();
    // Drawn for a run at its start: the save says where his stands.
    const place = goesOn === null ? null : over.querySelector<HTMLElement>(`[${EARLY}] [data-region="goes-on"]`);
    if (place !== null) {
      place.textContent = goesOn;
      place.style.visibility = "visible";
    }
    button(on)?.focus({ preventScroll: true });
    if (again !== null) goOnMoving(over, again.moves);
    moved = { names: moving(over).map(([name]) => name).concat(again === null ? [] : [...again.moves.keys()]), at: again?.at ?? performance.now(), page: is };
  };
  // The story is for somebody new, whose run opens with it (store.ts `told`); at another speed or with livelier moves the script draws it.
  // So it does at an address that asks for something: a game may lay its deals out there for somebody new, and their page comes first.
  const story =
    STORY && t.story !== undefined && next === null && [...asked.keys()].every((k) => LED.test(k)) && known.save === false && known.runs === 0 && readSettings(storage, t.ns).speed === "normal" && still !== "lively"
      ? storyComes(
          t.story,
          () => {
            const { w, h, insets } = readWindow(), fit = boxOf({ w, h }, t.forms, insets, t.fills);
            return fit.ok ? (fit.box.form ?? "desk") : null;
          },
          {
            over,
            root,
            early: leaves,
            still: levelOf(still) === "off",
            upright: () => earlyUpright(t),
            loading,
            keeps: (by, done) => {
              pressed = by;
              itsStory = done;
              fill();
              mark();
            },
            draws: (its) => void (drawStory = its),
          },
        )
      : null;
  if (STORY && story !== null) leaves.story = story;
  /** The last press that turned the page: its second, made where it was, was meant for what stood there before (ui/click.ts `swallowAgain`). */
  let turned: PressAt | null = null;
  root.setAttribute(STANDING, "");
  document.documentElement.dataset["skin"] = t.skin;
  addEventListener("resize", draw);
  // The speaker answers at once, on the title and on every page of the story, and the script reads what was set (main.tsx).
  const switches = (e: Event): void => {
    if (!root.hasAttribute(STANDING)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    heard = !heard;
    sayMuted(heard);
    writeSettings(storage, t.ns, { ...readSettings(storage, t.ns), sound: heard });
  };
  over.addEventListener("click", (e) => e.target instanceof Element && e.target.closest(SOUND) !== null && switches(e), true);
  addEventListener("keydown", (e) => e.key.toUpperCase() === SOUND_KEY && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && over.querySelector(`${SOUND}[aria-keyshortcuts]`) !== null && switches(e), true);
  if (t.sounds !== undefined) leaves.sounds = pressesHeard(t.sounds, over, () => (heard ? effects : 0), () => root.hasAttribute(STANDING), (control) => control.hasAttribute(KEPT_PRESS));
  for (const kind of ["pointerdown", "keydown"]) over.addEventListener(kind, () => (press ??= pressEnds().then(() => (press = null))));
  over.addEventListener("click", (e) => {
    if (root.hasAttribute(STANDING) && e.target instanceof Element && e.target.closest(LIES) !== null) return void playSideways(t.ns);
    if (STORY && drawStory !== null) return;
    const el = root.hasAttribute(STANDING) && e.target instanceof Element ? e.target.closest(`[${EARLY}] :is([data-control], [data-setting])`) : null;
    const name = nameOf(el);
    const at = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    // A key's click has no place, and is no second press.
    if (name === null || (e.detail !== 0 && turned !== null && isAgain(turned, at))) return;
    if (!turns.includes(name)) {
      if (STORY && story !== null) {
        const asks = name === BEGINS.hard || (name === START && hard === true);
        if ((asks || name === BEGINS.regular || name === START) && story.opens({ by: name, hard: asks, at })) return pictures.stop();
        itsStory = undefined;
        if (WAYS.includes(name)) story.drop();
      }
      const again = pressed === name;
      pressed = name;
      // The title goes: nothing of it is waited for any more.
      if (name === START || WAYS.includes(name)) pictures.stop();
      if (!again) fill();
      return mark();
    }
    if (STORY) story?.opens(null);
    pressed = null;
    fill();
    dropNext(tab, t.ns);
    turned = at;
    hard = name === BACK ? null : name === NEW_RUN ? ask!().hard : name === HARD;
    draw();
  });
  draw();
  // The story he was in comes at once, as it did at his press.
  if (STORY && before !== null && beginsRun([before.on])) story?.opens({ by: before.on, hard: before.on === BEGINS.hard || hard === true, at: { x: 0, y: 0, at: performance.now() } });
  fill();
}

/** How long the script waits for a browser that names no first picture, ms. */
const PICTURE_MS = 500;
/** How long the script's files leave the line to the title's own pictures at most, ms. */
export const FILES_MS = 4000;
/** How long they leave it to what somebody new sees next of the story, ms: one of its pictures that never comes does not keep the game away. */
const STORY_MS = 8000;
/** So many KB of the script's files are under way while he reads the story, more than such a line brings before the next is asked for: what he comes to next shares the line with no more. */
const LINE_KB = 100;
/** The title's own pictures come before the script's files where the line brings them within this, ms; else after them. */
export const PICTURES_MS = 600;
/** A line that brings so many KB, one picture, in more than that is a slow one. */
export const PICTURE_KB = 100;

/**
 * How long this line takes to bring so many KB, ms, as it brought the page itself: the way there and back, and then at the
 * speed of the page's own words. A page the browser had kept tells of the way alone; then as much as 64 KB is under way at once.
 */
export function takes(kb: number, page = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined, now = performance.now()): number {
  if (page === undefined || kb === 0) return 0;
  const way = page.responseStart - page.requestStart, size = page.encodedBodySize / 1024;
  return way + kb * (size > 0 && page.transferSize > page.encodedBodySize / 2 ? ((page.responseEnd || now) - page.responseStart) / size : way / 64);
}

/** A file the page asks for by a link: what is told of it, and once it is here. One that is lost is waited for no longer either. */
type Linked = { readonly it: HTMLLinkElement; readonly part: Part; readonly here: Promise<unknown> };
const weightOf = (files: readonly Linked[]): number => files.reduce((sum, { part }) => sum + part.kb, 0);

/** Files asked for together now: how much of them is here, 0 to 1. `knows`: the browser says of each when it is. */
function onTheWay(files: readonly Linked[], knows: boolean): { readonly kb: number; readonly here: () => number } {
  const from = performance.now(), kb = weightOf(files), ms = takes(kb), parts = knows ? files.map(({ part }) => part) : [{ kb, at: null }];
  return { kb, here: () => shareHere(parts, from, performance.now(), ms) };
}

/** Once no more than one of them is still on its way. */
const lastComes = (files: readonly Linked[]): Promise<void> =>
  new Promise((on) => {
    let left = files.length;
    if (left < 2) on();
    for (const { here } of files) void here.then(() => --left < 2 && on());
  });

/**
 * Starts the page's script, once the title is on the screen where one stands: begun before that, its reading held the
 * picture back that was already there, a quarter of a second at the middle and over a second on a busy machine (ADDENDUM-289).
 *
 * All files asked for at once share the line evenly, whatever each is worth, so what is needed first is asked for first. Where
 * the line is good the title's own pictures come first, and the script's files once they are here or as he first presses
 * something. Asked for together (measured, 2026-12-24), a picture of 140 KB came as slowly as the eight files of 850 KB beside
 * it: after 2.1 s on a line of 3 Mbit/s, and after 9.7 s on one of 0.64.
 *
 * On a slow line the files come first and the title stands in its small copies meanwhile (the Mac, 2026-12-24, on a line of
 * 130 KB a second: "The code for the run is on its way while the title stands, before the title's own large picture if it
 * must be"). There the title's pictures held them up by up to four seconds, and whoever pressed waited for both.
 *
 * On the page of a phone held upright nobody waits for the files: its picture comes before them on every line, and right
 * behind the page's letters. Regression (2026-12-25, a stranger's first seconds on a phone): asked for behind the files it stood
 * blurred for five seconds, and for eight on a line of 130 KB a second.
 */
export function startScript(root: HTMLElement): void {
  // The files are the page's last word (node/early.ts), and this runs just before it is read.
  if (document.readyState === "loading") return addEventListener("DOMContentLoaded", () => startScript(root), { once: true });
  const pictures = (globalThis as Leaves).yardEarly?.pictures;
  const story = STORY ? (globalThis as Leaves).yardEarly?.story : undefined;
  const first = takes(pictures?.kb() ?? 0) <= PICTURES_MS;
  const upright = document.querySelector(`[${EARLY}] [data-region="upright"]`) !== null;
  /** A title with no picture of its own says nothing of the line, and the story behind it has one. */
  const slow = STORY && story !== undefined && takes(PICTURE_KB) > PICTURES_MS;
  if (first && !upright) pictures?.ask();
  const files = document.querySelector<HTMLTemplateElement>(`template[${LATER}]`)?.content;
  const link = files?.querySelector<HTMLLinkElement>(`link[${LATER}]`);
  if (files === undefined || link == null) return;
  const all = [...files.querySelectorAll<HTMLLinkElement>("link")].map((it) => {
    const part: Part = { kb: Number(it.getAttribute(WEIGHS) ?? 0), at: null };
    // One that is lost is waited for no longer either.
    return { it, part, here: new Promise<unknown>((on) => (it.onload = it.onerror = on)).then(() => (part.at = performance.now())) };
  });
  const [parts, besides] = [false, true].map((is) => all.filter(({ it }) => it.hasAttribute(BESIDES) === is)) as [typeof all, typeof all];
  const knows = link.relList.supports("modulepreload");
  let [asks, begun] = [false, false];
  /** On a slow line the story, where there is one: what he looks at next of it comes before the script's files. */
  let behind: StoryComes | undefined;
  const ask = (): Promise<void> | undefined => {
    if (asks) return;
    asks = true;
    // The import map goes in by itself, first. Put in together with them, a script the browser has kept is read before the map
    // counts, and asks for its parts by names no file has: whoever came a second time had a title that answered nothing (2026-12-24).
    const map = files.querySelector('script[type="importmap"]');
    if (map !== null) document.head.append(map);
    let last: Promise<void> | undefined;
    const own = onTheWay(parts, knows);
    let rest = { kb: weightOf(besides), here: () => 0 };
    if (STORY && behind !== undefined) last = askBehind(behind);
    else {
      soFar.files(() => {
        const here = own.here();
        return rest.kb === 0 ? here : (here * own.kb + rest.here() * rest.kb) / (own.kb + rest.kb);
      });
      for (const { it } of besides) it.remove();
      document.head.append(files);
      // They come behind the script, which they would hold up, and are asked for while its last file is still on its way: after
      // that the line would have nothing to bring for as long as an answer takes.
      if (besides.length > 0)
        void (knows ? lastComes(parts) : Promise.resolve()).then(() => {
          rest = onTheWay(besides, true);
          document.head.append(...besides.map(({ it }) => it));
        });
    }
    // The letters of the pages after the title. Regression (measured on the owner's line, 2026-12-24): the script asked for the
    // last face of a game as it stood there, 16 KB, and waited 1.1 s for it before its first page.
    document.fonts.forEach((face) => face.status === "unloaded" && void face.load().catch(() => {}));
    const build = ((globalThis as Leaves).yardBuild = fetch(new URL(BUILD_FILE, document.baseURI), { cache: "no-store" }));
    // Without it the page does not know its build, and says so where it reads it.
    build.catch(() => {});
    return STORY ? last : undefined;
  };
  /**
   * On a slow line, where somebody new may read the story: the script's files are asked for a few at a time, and never fewer than
   * two where there are more: while one answer is on its way the other file comes, and the line is no more empty than with all
   * at once. Until he has pressed for the story its file and its first page's pictures come beside them; then what he looks at
   * next of it comes first, and those not asked for yet wait. Once he goes on to the run or to the tutorial they are all asked
   * for. (2026-12-25: with all of that first page before them the tutorial came 1 to 2.4 s later than without a story, and a run
   * he skipped it for up to 8 s.) Resolved as the last of the script's own is.
   */
  const askBehind = (comes: StoryComes): Promise<void> => {
    for (const { it } of all) it.remove();
    const flying = new Set<Linked>(), kb = weightOf(all), ms = takes(kb);
    let [here, last] = [0, performance.now()];
    soFar.files(() => (kb === 0 ? 0 : (here + Math.min(0.97 * weightOf([...flying]), ((performance.now() - last) * kb) / ms)) / kb));
    return new Promise<void>((asked) => {
      void (async () => {
        for (const [n, file] of [...parts, ...besides].entries()) {
          if (n === parts.length) asked();
          for (;;) {
            // With as good as nothing under way the next is asked for while his picture's last bytes come.
            const kb = weightOf([...flying]), its = comes.coming(kb < LINE_KB / 2), full = !comes.isOver() && flying.size > 1 && kb > LINE_KB;
            if (its === null && !full) break;
            await Promise.race([its ?? comes.over, ...[...flying].map((f) => f.here)]);
          }
          flying.add(file);
          document.head.append(file.it);
          void file.here.then(() => {
            flying.delete(file);
            [here, last] = [here + file.part.kb, performance.now()];
          });
        }
        asked();
      })();
    });
  };
  const begin = () => {
    if (begun) return;
    begun = true;
    void ask();
    const script = document.createElement("script");
    script.type = "module";
    script.crossOrigin = link.crossOrigin;
    script.src = link.href;
    watchScript(script, document, () => (globalThis as Leaves).yardEarly?.keepsPress());
    document.head.append(script);
  };
  // A page nobody looks at paints nothing, and a browser that does not know the link has fetched nothing yet.
  if (!root.hasAttribute(STANDING) || document.hidden || !knows) {
    if (upright) pictures?.now();
    if (STORY) story?.ask();
    return begin();
  }
  // Behind all that he comes to next.
  const sounds = () => (globalThis as Leaves).yardEarly?.sounds?.ask();
  const after = (ms: number) => new Promise<void>((on) => setTimeout(on, ms));
  /** Once the pictures asked for are here, or he does something first (`does`), or it takes too long. */
  const pictured = (does: readonly string[]) => Promise.race([pictures?.settled(), after(FILES_MS), new Promise((on) => does.forEach((kind) => addEventListener(kind, on, { once: true })))]);
  const next = (): Promise<unknown> | undefined => {
    if (first && !slow)
      return pictured(["pointerdown", "keydown"]).then(() => {
        void ask();
        if (STORY) story?.ask();
        sounds();
      });
    void Promise.all(parts.map(({ here }) => here)).then(() => pictures?.ask());
    if (STORY) behind = story;
    const last = ask();
    if (STORY) story?.ask();
    sounds();
    return last;
  };
  let asked: Promise<unknown> | undefined;
  if (upright) {
    // The letters come first, whole, and the files last. Each is asked for as the last bytes of what is before it set out, so the line is never empty.
    const setOut = (kb: number) => after(Math.max(0, takes(kb) - takes(1)));
    const letters = [...document.querySelectorAll<HTMLLinkElement>('link[as="font"]')].reduce((kb, it) => kb + Number(it.getAttribute(WEIGHS) ?? 0), 0);
    asked = setOut(letters)
      .then(() => {
        const kb = pictures?.kb() ?? 0;
        pictures?.now();
        // Turned, the page is the title.
        return Promise.race([setOut(kb), pictured(["pointerdown", "keydown", "resize"])]);
      })
      .then(() => {
        if (first) pictures?.ask();
        return next();
      });
  } else asked = next();
  const seen = new Promise<void>((on) => {
    new PerformanceObserver((list) => {
      if (list.getEntriesByName("first-contentful-paint").length > 0) on();
    }).observe({ type: "paint", buffered: true });
    setTimeout(on, PICTURE_MS);
  });
  void Promise.all([asked, seen]).then(begin);
}

/** What the page before the script was heard by, once he has pressed on it (audio/player.ts). */
export const leftContext = (): AudioContext | null => (globalThis as Leaves).yardEarly?.sounds?.context() ?? null;

/** What he has pressed on the page before the script so far. */
const pressedSoFar = (): readonly string[] => (globalThis as Leaves).yardEarly?.presses() ?? [];

/** What he did before the script stood: the presses it makes for him, in order, and the button the keyboard is on. */
export type Left = { readonly presses: readonly string[]; readonly on: string | null; readonly moves: ReadonlyMap<string, number> };

/** The script takes the root over: what stood before it (`page`) is no page to press on from now on. */
export function takeEarly(root: HTMLElement, page: HTMLElement): Left {
  const early = root.hasAttribute(STANDING) ? (globalThis as Leaves).yardEarly : undefined;
  const left = { presses: early?.story?.stands()?.left() != null ? [] : (early?.presses() ?? []), on: focused(page), moves: early?.moves() ?? new Map<string, number>() };
  root.removeAttribute(STANDING);
  for (const sheet of document.querySelectorAll(`style[${SHEET}]`)) sheet.remove();
  return left;
}

/**
 * The page is the script's: his presses are made on it, each on the page the one before brought (`flush` draws what a
 * press changed before it returns), then the keyboard goes back to where it was, and every move of the page to where it had
 * got.
 */
export function doLeft(root: HTMLElement, left: Left, flush: (press: () => void) => void, focus: (el: HTMLElement) => void): void {
  const at = (name: string) => root.querySelector<HTMLElement>(name);
  for (const name of left.presses) flush(() => at(name)?.click());
  const on = left.on === null ? null : at(left.on);
  if (on !== null) focus(on);
  goOnMoving(root, left.moves);
}
