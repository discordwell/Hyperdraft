// The opening story before the script (as asked for every game by the Mac, 2026-12-24: "the page before the script goes on past
// START to the story's first words and its picture, made at the build"). On the owner's line, 350 ms away and 130 KB a second,
// a newcomer pressed REGULAR three seconds after the title stood and looked at a filling button for seven more, for a page of
// one picture and three sentences: it was drawn by the last of 760 KB of script.
//
// The build draws each page of the story as the script will (early-draw.tsx `storyOf`, node/early-story.ts) and writes them into
// a file of their own with this one, which the title asks for once it stands (early.ts `storyComes`). Here a press on REGULAR
// or HARD goes to the first page, and CONTINUE to the next, each once its pictures can be painted, or after five seconds with
// their small copies in the places of those that are not here. SKIP and the last CONTINUE lead into the run, which only the
// script can draw: they are kept, and fill. The script takes the story over on the very page he is on (main.tsx).
//
// Read with nothing else of the game here: no React, no engine.

import { heldIn } from "../art/held-file.ts";
import { svgUrl } from "../art/seed.ts";
import type { DesignBox } from "../game.ts";
import type { Fills, Form } from "../layout/screens.ts";
import { boxOf, withBleed } from "../layout/screens.ts";
import type { Size } from "../page.ts";
import { fingerCanTouch } from "../theme/touch.ts";
import type { PressAt } from "../ui/again.ts";
import { isAgain } from "../ui/again.ts";
import { shareHere } from "../ui/press-fill.ts";
import { PHONE_SCENE_SHARES, PLACE, wholeBeside } from "../ui/scene-place.ts";
import type { EarlyPage, Fetched, Grid, Row, StoryAsked, StoryLent, StoryPicture, StoryStands, Told } from "./early.ts";
import { ANSWERS, EARLY, STANDING, STILL, focused, goOnMoving, goesOff, markupAt, moving, nameOf, overPage, rowsOf, takes } from "./early.ts";
import { browserTurns } from "./turn-world.ts";
import { readWindow } from "./window.ts";

/** How far the window reaches past a page's box all round moves its numbers: by the row, per design px on the left, the right, above and below. */
export type Bled = readonly [left: number, right: number, top: number, bottom: number];

/** A page of the story at every size of its form's grid (`EarlyPage`; a drawing's mark is a picture's or a drawing's place in `StoryData`), and what it waits for: the pictures by their places. */
export type StoryPage = EarlyPage & { readonly waits: readonly number[] };

/** A drawing made in code for the size its place came out at: its markup by its height for its width, between these. */
export type StoryDrawing = { readonly shapes: readonly number[]; readonly page: EarlyPage; readonly rows: readonly Told[] };

export type StoryForm = {
  /** A page that reaches to the window's sides (`StoryData.sides`) is drawn past its widest box, `wide`, too: at so wide a window, in the box's px. */
  readonly grid: Grid;
  readonly wide: number;
  readonly rows: readonly Told[];
  readonly bled: Readonly<Record<number, Bled>>;
  readonly pages: readonly StoryPage[];
  /** The page of each screen by how much moves and how large the words are (`asName`). */
  readonly at: Readonly<Record<string, readonly number[]>>;
};

export type StoryData = {
  readonly forms: Partial<Readonly<Record<Form, StoryForm>>>;
  readonly fills: Fills;
  /** Its pages reach past the box to the window's sides, and all round (game.ts `StageTable.bleeds`, `GameClient.bleeds`). */
  readonly sides: boolean;
  readonly bleeds: boolean;
  /** Drawn in the game's window: a press goes on only there. */
  readonly framed: boolean;
  /** Its pictures: each by its file's name beside this one, what it weighs, whether a drawing holds it, and its small copy. */
  readonly pictures: readonly { readonly file: string; readonly kb: number; readonly held?: 1; readonly still: string }[];
  readonly drawings: readonly StoryDrawing[];
  /** Long pieces of the pages, each once: what an address itself holds, and what stands in several pages; with marks in them as a page has. */
  readonly bits: readonly string[];
  /** The page the run stands on under it. */
  readonly kind: string;
  /** The turn to it from the title (turn.ts `turnOf`), and how long one page of it takes to come over the one before, ms. */
  readonly turn: { readonly from: string; readonly to: string; readonly ms: number } | null;
  readonly comesMs: number;
  /** The sheets of the game's own that these pages and that turn need and the title did not, a file in them by its name after `yard-file:`. They are put in as he asks for the story: no page before it is to change by them. */
  readonly sheets: string;
};

/** How much moves and how large the words are, by the settings. */
export const asName = (still: boolean, text: string): string => `${still ? "still" : "moves"} ${text}`;

/** The marks a page has in place of an address (early.ts `drawingMark`): a picture's, or, by numbers so much larger, a drawing's and one of `StoryData.bits`. */
export const DRAWS = 1000, BITS = 2000;

/** The longest a page waits for its pictures, ms (whole.ts `LONGEST_MS`). */
export const WAITS_MS = 5000;

const CONTINUE = '[data-control="intro-continue"]', SKIP = '[data-control="intro-skip"]';

/** The page's rows as they are where the window reaches so far past its box all round. */
export function bledRows(form: Pick<StoryForm, "rows" | "bled" | "grid">, bleed: DesignBox["bleed"]): readonly Row[] {
  const rows = rowsOf(form.rows, form.grid);
  if (bleed?.top === undefined) return rows;
  const by = [bleed.left, bleed.right, bleed.top, bleed.bottom!];
  return rows.map((row, n) => {
    const moves = form.bled[n]?.reduce((sum, per, side) => sum + per * by[side]!, 0) ?? 0;
    return moves === 0 ? row : row.map((x) => x + moves);
  });
}

/** A drawing for a place so high for its width. */
export function drawingFor(d: StoryDrawing, shape: number): string {
  const grid: Grid = { w: d.shapes, h: [1] };
  return markupAt(d.page, rowsOf(d.rows, grid), grid, () => "", { w: shape, h: 1 });
}

/**
 * That drawing in a place of `w` by `h` px, a size it has as the script's has it (ui/Frame.tsx `usePlace`). What is cut in it by
 * a frame of its own ends on a whole px of the place: inside one the ground under its picture shows through there, a thin line
 * across the page until the script came (seen 2026-12-25).
 */
export function drawingIn(d: StoryDrawing, { w, h }: Size): string {
  const svg = drawingFor(d, h / w), [x0, y0, across, down] = /\sviewBox="([^"]*)"/.exec(svg)![1]!.split(" ").map(Number) as [number, number, number, number];
  // An end outside the place nobody sees: moved, it would draw what is stretched between the two elsewhere.
  const ends = (from: number, all: number, px: number) => (_: string, a: string, at: string, b: string, long: string): string => {
    const [begins, ends] = [Number(at), Number(at) + Number(long)].map((v) => (v > from && v < from + all ? from + Math.round((v - from) / px) * px : v)) as [number, number];
    return `${a}${begins}${b}${ends - begins}`;
  };
  return svg
    .replace(/(<svg\b[^>]*?\sx=")([^"]*)("[^>]*?\swidth=")([^"]*)/g, ends(x0, across, across / w))
    .replace(/(<svg\b[^>]*?\sy=")([^"]*)("[^>]*?\sheight=")([^"]*)/g, ends(y0, down, down / h))
    .replace("<svg", `<svg width="${w}" height="${h}"`);
}

/** A page of it at a size, `wide` across (`StoryForm.grid`): the box's markup. `picture`: what stands in the place of each of its pictures; a drawing has its mark, for its place is yet to be measured. */
export function storyMarkup(data: Pick<StoryData, "bits">, form: StoryForm, page: StoryPage, box: DesignBox, wide: number, picture: (n: number) => string): string {
  const known = (n: number): string => (n < DRAWS ? picture(n) : n < BITS ? `drawing:${n - DRAWS}` : data.bits[n - BITS]!.replace(/\ue001(\d+)\ue002/g, (_, k: string) => known(Number(k))));
  return markupAt(page, bledRows(form, box.bleed), form.grid, known, { w: wide, h: box.size.h });
}

/** Stands the story over the title it is asked for on. `file`: this file's own address, which its pictures lie beside. */
export function standStory(data: StoryData, file: string, lent: StoryLent): StoryStands {
  const { over, root, early, still } = lent, world = browserTurns((change) => change(), () => turned);
  const text = document.documentElement.getAttribute("data-text") ?? "normal", as = asName(still, text);
  const addressOf = (n: number): string => new URL(data.pictures[n]!.file, file).href;
  /** What stands in a page for a picture that is here: its address, or the file itself where a drawing holds it. */
  const here = new Map<number, string>();
  /** The difficulty he asked for, the page he is on (from 0; -1: the title still), what he waits for, and whether he has pressed what leaves the story. */
  let hard = false, at = -1, goes = false, kept: string | null = null;
  let turned: PressAt | null = null, drawnAt = 0;
  /** A page on its way, until it stands there: `waits` while it is not on the glass at all. */
  let turning: Promise<unknown> | null = null, waits = false;
  /** That page until it is put there and has asked for the pictures of the one after it, which its turn does not hold up; and what says so. */
  let placing: Promise<void> | null = null, stood = (): void => {};
  /** The latest page asked for: an older one that is still waited for never comes. */
  let latest = 0;
  /** Who hears that he leaves the story. */
  const hear: (() => void)[] = [];
  Object.assign(early.stills, Object.fromEntries(data.pictures.map(({ still: copy }, n) => [addressOf(n), copy])));

  /** The box for this window, and how wide the window is that its page reaches to, in the box's px. */
  const boxNow = (): { readonly box: DesignBox; readonly form: StoryForm; readonly wide: number } | "turn" | null => {
    const { w, h, insets } = readWindow(), fit = boxOf({ w, h }, Object.keys(data.forms) as Form[], insets, data.fills, data.bleeds);
    if (!fit.ok) return fit.reason === "turn" ? "turn" : null;
    const form = data.forms[fit.box.form ?? "desk"];
    if (form === undefined) return null;
    if (!data.sides) return { box: fit.box, form, wide: fit.box.size.w };
    // It was drawn past its widest box alone, as far on the one side as on the other: a narrower one with room beside it is a phone's with a notch, as an installed page.
    const box = withBleed(fit.box, w), { left, right } = box.bleed ?? { left: 0, right: 0 }, wide = box.size.w + left + right;
    return left + right > 0 && (box.size.w < form.wide || Math.abs(left - right) > 1 || wide > form.grid.w.at(-1)!) ? null : { box, form, wide };
  };
  const pageOf = (form: StoryForm, n: number): StoryPage => form.pages[form.at[as]![n]!]!;
  const screens = (): number => Object.values(data.forms)[0]!.at[as]!.length;

  /** Has a picture come: what the page is drawn with then. */
  const fetched = (n: number): Fetched => {
    const { file: name, kb, held } = data.pictures[n]!, one = lent.fetched([new URL(name, file).href, kb, ...(held === 1 ? ([1] as const) : [])] as StoryPicture);
    const comes = one.here.then(async (it) => {
      if (it !== false && !here.has(n)) here.set(n, it === true ? addressOf(n) : await heldIn(it));
      return it !== false;
    });
    return { ...one, here: comes };
  };
  const missing = (n: number): readonly Fetched[] => {
    const now = boxNow();
    return now === null || now === "turn" ? [] : pageOf(now.form, n).waits.filter((p) => !here.has(p)).map(fetched);
  };

  /** The page for this window, its pictures in their places. */
  const made = (n: number): HTMLElement | null => {
    const now = boxNow();
    if (now === null) return null;
    const page = document.createElement("div");
    page.setAttribute(EARLY, "");
    if (still) page.setAttribute(STILL, "");
    if (now === "turn") {
      page.innerHTML = (fingerCanTouch() && lent.upright()) || "";
      return page.innerHTML === "" ? null : page;
    }
    const { box, form, wide } = now, { size, offset, scale } = box;
    const style = `position:absolute;left:${offset.x}px;top:${offset.y}px;width:${size.w}px;height:${size.h}px;transform:scale(${scale});transform-origin:0 0;overflow:${box.bleed === undefined ? "clip" : "visible"}`;
    page.innerHTML = `<div data-form="${box.form ?? "desk"}"${data.fills === true ? ' data-fills="true"' : ""} style="${style}">${storyMarkup(data, form, pageOf(form, n), box, wide, (p) => here.get(p) ?? data.pictures[p]!.still)}</div>`;
    for (const button of page.querySelectorAll("button")) button.setAttribute(ANSWERS, "");
    for (const image of page.querySelectorAll("img")) image.decoding = "sync";
    return page;
  };
  /** Measures the page as the script's does once it is laid out (ui/Frame.tsx), and draws what is drawn at the size that gives. */
  const measured = (page: HTMLElement): void => {
    const words = page.querySelector<HTMLElement>("[data-scene-scroll]"), side = page.querySelector<HTMLElement>("[data-scene-share]");
    if (words !== null && side !== null)
      for (const share of PHONE_SCENE_SHARES) {
        side.dataset["sceneShare"] = String(share);
        side.style.flexBasis = `${share * 100}%`;
        if (wholeBeside(words, page.querySelector<HTMLElement>("[data-scene-foot]"))) break;
      }
    for (const image of page.querySelectorAll<HTMLImageElement>('img[src^="drawing:"]')) {
      const place = image.closest<HTMLElement>(`[${PLACE}]`) ?? image, d = data.drawings[Number(image.getAttribute("src")!.slice("drawing:".length))]!;
      image.src = svgUrl(drawingIn(d, { w: place.clientWidth, h: place.clientHeight }).replace(/yard-held:(\d+)/g, (_, p: string) => here.get(Number(p)) ?? data.pictures[Number(p)]!.still));
    }
  };

  let moved: { readonly names: readonly string[]; readonly at: number } = { names: [], at: 0 };
  const moves = (): ReadonlyMap<string, number> => {
    const now = new Map(moving(over).map(([name, a]) => [name, Number(a.currentTime)]));
    return new Map(moved.names.map((name) => [name, now.get(name) ?? performance.now() - moved.at]));
  };
  /** Puts the page on the glass. */
  const put = (page: HTMLElement | null, on: string | null): void => {
    const mine = root.hasAttribute(STANDING);
    if (page === null) {
      // As the title does where no page was drawn for the window (early.ts).
      over.remove();
      if (mine) root.innerHTML = lent.loading;
      return;
    }
    if (mine) root.innerHTML = "";
    over.replaceChildren(page);
    if (!over.isConnected) document.documentElement.append(over);
    over.dataset["pageKind"] = data.kind;
    over.dataset["pageOver"] = "intro";
    measured(page);
    drawnAt = performance.now();
    page.querySelector<HTMLElement>(on ?? CONTINUE)?.focus({ preventScroll: true });
  };
  /** Puts the page he is on there anew, as he has it. */
  const again = (page: HTMLElement | null): void => {
    if (at < 0 || (!root.hasAttribute(STANDING) && !over.isConnected)) return;
    const [on, from] = [focused(over), moves()];
    put(page, on);
    goOnMoving(over, from);
  };
  const draw = (): void => (at < 0 ? undefined : again(made(at)));

  /** A page made ready out of sight: laid out, measured, and every picture of it unpacked. One moved into its place begins its moves there. */
  const ready = async (n: number): Promise<HTMLElement | null> => {
    const page = made(n);
    if (page === null) return null;
    const aside = overPage();
    aside.style.visibility = "hidden";
    aside.setAttribute("inert", "");
    aside.append(page);
    document.documentElement.append(aside);
    measured(page);
    const kept = [...page.querySelectorAll("img")].filter((i) => i.fetchPriority !== "low");
    await Promise.all(kept.map((i) => i.decode().catch(() => {})));
    aside.remove();
    return page;
  };

  /** Puts page `n` on the glass as the script's own turn would: the first over the title by the game's turn, each after it over the one before. */
  const show = (n: number, page: HTMLElement | null): Promise<unknown> => {
    waits = false;
    const change = (): void => {
      at = n;
      early.moves = moves;
      lent.draws(draw);
      put(page, null);
      moved = { names: moving(over).map(([name]) => name), at: performance.now() };
      // One that has not come has its small copy there, until it comes; and the next page's are asked for.
      for (const p of missing(n)) void p.here.then(async (is) => is && at === n && ((page) => at === n && again(page))(await ready(n)));
      if (n + 1 < screens()) missing(n + 1);
      stood();
    };
    lent.keeps(null);
    if (at >= 0) {
      const ms = still ? 0 : data.comesMs, was = ms === 0 ? null : over.firstElementChild, from = moves();
      if (was !== null) {
        const under = overPage();
        under.dataset["pageKind"] = data.kind;
        under.dataset["pageOver"] = "intro";
        under.append(was);
        document.documentElement.append(under);
        goOnMoving(under, from);
        goesOff(under, ms);
      }
      change();
      return Promise.resolve();
    }
    if (still || world === null || data.turn === null || world.hidden()) return change(), Promise.resolve();
    const way = data.turn;
    let box: Element | null = null;
    const turn = world.begin(
      () => {
        world.dress(way);
        change();
        // A game's sheet moves the page that comes by the name the script's has.
        box = over.querySelector("[data-form]");
        box?.setAttribute("data-region", "app");
      },
      way,
      () => null,
    );
    const gone = (): void => {
      box?.removeAttribute("data-region");
      world.dress(null);
    };
    return turn.gone.then(gone, gone);
  };

  /** Goes to page `n` once it is whole, the button he pressed (`by`) filling until then; `from`: when he pressed it. */
  const goTo = (n: number, by: string, from: number): void => {
    const mine = ++latest, left = missing(n);
    waits = true;
    stood();
    placing = new Promise((on) => (stood = () => ((placing = null), on())));
    if (left.length > 0) {
      const parts = left.map(({ part }) => part), ms = takes(parts.reduce((kb, p) => kb + p.kb, 0)), since = performance.now();
      lent.keeps(by, () => shareHere(parts, since, performance.now(), ms));
    }
    const late = new Promise<null>((on) => setTimeout(on, from + WAITS_MS - performance.now(), null));
    const letters = Promise.all([...document.fonts].map((face) => face.load().catch(() => {})));
    const whole = Promise.all([...left.map((p) => p.here), letters]).then(async () => ({ page: await ready(n) }));
    turning = Promise.race([whole, late])
      .then((it) => (mine === latest && root.hasAttribute(STANDING) ? show(n, it === null ? made(n) : it.page) : undefined))
      .finally(() => mine === latest && ((turning = null), stood()));
  };
  const leave = (by: string): void => {
    latest++;
    stood();
    [turning, waits, goes, kept] = [null, false, true, null];
    lent.leaves();
    hear.splice(0).forEach((on) => on());
    lent.keeps(by);
  };
  /** A press on this control of the page, or on the page itself (null), which goes on as CONTINUE does. */
  const press = (name: string | null, now: PressAt): void => {
    if (name === SKIP) return goes ? undefined : leave(SKIP);
    // One that has pressed SKIP may read on by CONTINUE while the script is on its way.
    if (waits || (goes && (name !== CONTINUE || at + 1 >= screens()))) return;
    if (name !== null && name !== CONTINUE) return lent.keeps((kept = name));
    turned = now;
    if (at + 1 >= screens()) return leave(CONTINUE);
    [goes, kept] = [false, null];
    goTo(at + 1, CONTINUE, performance.now());
  };

  over.addEventListener("click", (e) => {
    if (at < 0 || !(e.target instanceof Element)) return;
    const now = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    if (e.detail !== 0 && turned !== null && isAgain(turned, now, drawnAt)) return;
    const on = nameOf(e.target.closest(`[${EARLY}] :is([data-control], [data-setting])`));
    if (on === null && e.target.closest(data.framed ? '[data-region="scene"]' : '[data-region="intro"]') === null) return;
    if (root.hasAttribute(STANDING)) return press(on, now);
    // The script's page stands under this one already, and is a frame or two from the glass.
    root.querySelector<HTMLElement>(on ?? '[data-region="intro"]')?.click();
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && at >= 0 && root.hasAttribute(STANDING)) press(SKIP, { x: 0, y: 0, at: e.timeStamp });
  });

  return {
    opens: (asked: StoryAsked | null) => {
      // The title is on its way out already.
      if (at >= 0 || (turning !== null && !waits)) return;
      if (asked === null) {
        latest++;
        stood();
        [turning, waits] = [null, false];
        hear.splice(0).forEach((on) => on());
        return;
      }
      if (latest === 0) document.head.insertAdjacentHTML("beforeend", data.sheets.replace(/yard-file:/g, new URL(".", file).href));
      hard = asked.hard;
      turned = asked.at;
      if (boxNow() === null) lent.keeps(asked.by);
      else goTo(0, asked.by, asked.at.at);
    },
    left: () => (at < 0 ? null : { hard, at, goes, kept, turned: turned === null ? null : { by: turned, drawn: drawnAt } }),
    turning: () => turning,
    leaves: () => new Promise<void>((on) => hear.push(on)),
    placing: () => placing,
  };
}

/** What the file does as it is read. */
export function comesStory(data: StoryData): void {
  const file = (document.currentScript as HTMLScriptElement).src;
  (globalThis as { yardEarly?: { readonly story?: { readonly comes: (stand: (lent: StoryLent) => StoryStands) => void } } }).yardEarly?.story?.comes((lent) => standStory(data, file, lent));
}
