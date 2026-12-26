// The title before the script and its new-run page, made by the build (src/app/early.ts says what they are): each drawn in
// Node at each size and for each thing a browser keeps that changes it (src/app/early-draw.tsx), what is the same in them
// written once, and all of it put into the page with its look and the few lines of script that stand it.

import { join } from "node:path";
import { build } from "vite";
import type { Manifest } from "../../core/node/manifest.ts";
import type { Asked, EarlyPage, EarlyStory, EarlyTitles, Grid, Kept, Row, Told } from "../src/app/early.ts";
import { ANSWERS, BESIDES, EARLY, GOES, KEPT_PRESS, LATER, SHEET, STILL, WEIGHS, askedName, drawingMark, keptName, madeOf, numberMark, partsOf } from "../src/app/early.ts";
import type { Face } from "../src/app/early-draw.tsx";
import type { EarlySounds } from "../src/app/early-sound.ts";
import type { GameClient, GameShape, Namespace } from "../src/game.ts";
import { playable } from "../src/game.ts";
import { startsHere } from "../src/app/starts.ts";
import type { Fills, Form } from "../src/layout/screens.ts";
import { boxOf } from "../src/layout/screens.ts";
import { SKIN_STYLE } from "../src/theme/css.ts";
import { FILLS } from "../src/ui/press-fill.ts";
import { DOWN } from "../src/ui/pressed.ts";
import type { Story } from "./early-story.ts";
import { storyOf } from "./early-story.ts";
import type { FirstFile } from "./first-files.ts";
import type { ShellClient } from "./load.ts";
import { loadClientWith } from "./load.ts";
import { stillFrom, stillOfPainting, stillPixels } from "./pictures.ts";

export const SHELL = join(import.meta.dirname, "..");
const DRAW = join(SHELL, "src/app/early-draw.tsx");
const STAND = join(SHELL, "src/app/early.ts");
const LIE = join(SHELL, "src/app/sideways.ts");

export type Client = GameClient<GameShape> & ShellClient;
export type Draw = typeof import("../src/app/early-draw.tsx");

/**
 * The boxes a title is drawn at, form by form: layout/screens.ts `boxOf` gives every window one between them, and those
 * a player's window most often gives are among them, for a layout bends between any two. `fills`: a desk page that fills
 * the window's width, and how far where that is past the pages'. Such a game may lay its page out another way from the
 * desk's wide size on, so the width just under it is drawn too: between two ways there is nothing to go by (2026-12-24:
 * at 1280 by 692, a box 1420 wide, one title was drawn 1440 wide and moved by 17 px as the script came).
 */
export const gridOf = (form: Form, fills: Fills): Grid =>
  form === "phone"
    ? { w: [712, 734, 750, 780, 814, 844, 932], h: [300, 331, 340, 360, 390, 430] }
    : { w: [1024, 1152, 1280, 1366, ...(fills === false ? [1440] : [1439, 1440, 1512, 1665, 1800]), ...(typeof fills === "number" ? [fills] : [])], h: [768, 800, 860, 900] };

/** The boxes a drawing that follows its box is drawn at, at the height most windows give: it stands a moment, and is stretched to its place. */
const DRAWN: Readonly<Record<Form, Grid>> = { desk: { w: [1024, 1280, 1440, 1665, 1800], h: [900] }, phone: { w: [712, 844, 932], h: [340] } };
const nearest = (lines: readonly number[], v: number): number => lines.reduce((best, x) => (Math.abs(x - v) < Math.abs(best - v) ? x : best));

const NUMBER = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;
/**
 * What stands in for a picture on its way: a drawing's address, or a small copy's (src/art/coming.ts `stillOf`). In an
 * element's own style its quotes are escaped, and in a style element's rules they stand as they are written. Regression
 * (2026-12-23): only the first was looked for, and a game whose name is a drawing in its page's rules had no name on its
 * title until the script came.
 */
const STAND_IN = /url\((&quot;|")data:image\/(?:svg\+xml(?:;(?!base64)[^,;]*)*,(.*?)|(?:webp|svg\+xml);base64,[^&"]*)\1\)/g;
export const unescaped = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
export const EMPTY = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** A drawing whose own size says nothing: it is stretched to its place by its viewBox, and written once for every place. */
export const sizeless = (svg: string): string => svg.replace(/^<svg[^>]*>/, (root) => (/\sviewBox=/.test(root) && !/\spreserveAspectRatio="none"/.test(root) ? root.replace(/\s(?:width|height)="[^"]*"/g, "") : root));

/** A length of none, which React writes without its unit: at another size it has one. */
export const ZERO = /\b(left|top|right|bottom|width|height):0(?=[;"])/g;

/** A title's markup with nothing in it the page would ask the network for, its drawings taken out in order, and a mark in place of each. */
export function quietMarkup(html: string): { readonly text: string; readonly drawings: readonly string[] } {
  const drawings: string[] = [];
  const text = html
    .replace(/<link\b[^>]*>/g, "")
    .replace(STAND_IN, (all: string, quote: string, svg: string | undefined) => {
      const drawing = svg === undefined ? all.slice(`url(${quote}`.length, -`${quote})`.length) : decodeURIComponent(unescaped(svg));
      // A rule may lay a drawing at the drawing's own size.
      return `url(${quote}${drawingMark(drawings.push(svg === undefined || quote === '"' ? drawing : sizeless(drawing)) - 1)}${quote})`;
    })
    .replace(/(<img\b[^>]*?\ssrc=")(?!data:)[^"]*"/g, `$1${EMPTY}"`)
    .replace(/\ssrc[sS]et="[^"]*"/g, "")
    // `%23`: a part of a drawing that an <img> holds names another of its parts.
    .replace(/url\((?!(?:&quot;|")[\ue001d]|#|%23)[^)]*\)/g, "none")
    .replace(ZERO, "$1:0px")
    // React escapes a page's own rules as it does any words, and a browser reads a style element's as they stand.
    .replace(/(<style[^>]*>)([^<]*)/g, (_, tag: string, rules: string) => tag + unescaped(rules));
  return { text, drawings };
}

/** Where `x` stands in a list that holds each thing once, put in where it is new. */
export function placeIn<T>(list: T[], key: (x: T) => string): (x: T) => number {
  const at = new Map(list.map((x, i) => [key(x), i]));
  return (x) => {
    const k = key(x);
    if (!at.has(k)) at.set(k, list.push(x) - 1);
    return at.get(k)!;
  };
}

/** One page at every size of its grid, written once where it is the same; `rowAt`: a row's place in the pages' table; `digits`: how many each number of a row has behind its point. */
export function pageOf(texts: readonly string[], rowAt: (row: Row) => number, digits = 4): EarlyPage {
  const forms: string[] = [];
  const formAt = placeIn(forms, (form) => form);
  const text = texts.map((t) => formAt(t.replace(NUMBER, "\0")));
  const numbers = texts.map((t) => (t.match(NUMBER) ?? []).map(Number));
  const rows: number[][] = forms.map(() => []);
  const written = forms.map((_, f) => {
    const first = text.indexOf(f);
    let n = 0;
    return texts[first]!.replace(NUMBER, (said) => {
      const i = n++;
      if (texts.every((_, s) => text[s] !== f || numbers[s]![i] === numbers[first]![i])) return said;
      return numberMark(rows[f]!.push(rowAt(texts.map((_, s) => (text[s] === f ? Math.round(numbers[s]![i]! * 10 ** digits) / 10 ** digits : 0)))) - 1);
    });
  });
  return { texts: written, text, rows };
}

/** The shares of the parts that make up a row most nearly (least squares), or null where one part is made of the others. */
function sharesOf(parts: readonly Row[], row: Row): readonly number[] | null {
  const dot = (a: Row, b: Row) => a.reduce((sum, x, i) => sum + x * b[i]!, 0);
  const m = parts.map((a) => [...parts.map((b) => dot(a, b)), dot(a, row)]);
  for (const [i] of m.entries()) {
    const p = m.reduce((best, r, j) => (j > i && Math.abs(r[i]!) > Math.abs(m[best]![i]!) ? j : best), i);
    [m[i], m[p]] = [m[p]!, m[i]!];
    const pivot = m[i]!;
    if (Math.abs(pivot[i]!) < 1e-9) return null;
    for (const r of m) if (r !== pivot) { const f = r[i]! / pivot[i]!; for (const [k, x] of pivot.entries()) r[k]! -= f * x; }
  }
  return m.map((r, i) => r.at(-1)! / r[i]!);
}

/** How far a told row may lie off its numbers, and how many digits its shares may have. */
type Off = { readonly px: number; readonly share: number; readonly digits: number };
/** A twentieth of a pixel, and two thousandths of what is small. */
const OFF: Off = { px: 0.05, share: 0.002, digits: 5 };
/** How many of the rows written in full another is looked for in. */
const FULL = 8;

/** A form's rows as the page has them written (early.ts `Told`): in as few shares as say them, each as short as will do. */
export function toldOf(rows: readonly Row[], grid: Grid, off = OFF): readonly Told[] {
  const full: number[] = [];
  const read: Row[] = [];
  return rows.map((row, n) => {
    const least = Math.min(off.px, off.share * Math.max(...row.map(Math.abs)));
    const names = full.slice(0, FULL);
    for (const of of [[], ...names.map((a) => [a]), ...names.flatMap((a) => names.flatMap((b) => (a < b ? [[a, b]] : [])))]) {
      const parts = partsOf(of, read, grid);
      const shares = sharesOf(parts, row);
      for (let digits = 2; shares !== null && digits <= off.digits; digits++) {
        const by = shares.map((x) => Number(x.toFixed(digits)));
        const made = madeOf(parts, by);
        if (made.some((x, i) => Math.abs(x - row[i]!) > least)) continue;
        read.push(made);
        return { of, by };
      }
    }
    full.push(n);
    read.push(row);
    return row;
  });
}

/** How wide a game's title is drawn (src/app/App.tsx). */
const titleFills = (game: Client): Fills => game.titleFills ?? game.fillsWindow === true;

/** The boxes a form's titles are drawn at, row by row. */
const boxesOf = (form: Form, fills: Fills) =>
  gridOf(form, fills).h.flatMap((h) =>
    gridOf(form, fills).w.map((w) => {
      const fit = boxOf({ w, h }, [form], undefined, fills);
      if (!fit.ok || fit.box.size.w !== w || fit.box.size.h !== h) throw new Error(`no ${form} box is ${w} by ${h}`);
      return fit.box;
    }),
  );

/** Where a picture lies that a client loaded in Node names by its address there (a module's own `import.meta.url` is a file's), and the other way about in `urlOf`s. */
export const fileOf = (address: string): string => address.replace(/^(?:\/@fs|file:\/\/)/, "").replace(/\?.*$/, "");

/** Someone new's title and new-run page. */
const NEW_TITLE: Kept = { save: false, runs: 0, streak: false, device: null };
const NEW_RUN: Asked = { hard: false, save: false, streak: false, notice: false };
/** What a new-run page is drawn for on each difficulty. Who has a save or a row of wins has started a run, and is told of the recording no more. */
const ASKED: readonly Partial<Asked>[] = [{}, { notice: true }, { save: true }, { streak: true }, { save: true, streak: true }];

/**
 * The pages that show between them every picture of a game's title, its new-run page and that of a phone held upright. Regression (2026-12-24): the title of
 * one with a run to go on with was not among them, and the picture on its Continue had no small copy before the script.
 */
export const pagesShown = (game: Client, draw: Draw) => [draw.titleOf(game, NEW_TITLE), draw.titleOf(game, { ...NEW_TITLE, save: true }), ...(startsHere({ game }) ? [] : [draw.newRunOf(game, NEW_RUN)]), () => heldUpright(game, draw) ?? ""];

/** The page of a phone held upright, or null for a game with none, or none that is drawn in Node (`lost`): that one waits for the script. */
function heldUpright(game: Client, draw: Draw, lost: (why: string) => void = () => {}): string | null {
  try {
    return draw.uprightOf(game);
  } catch (e) {
    lost(e instanceof Error ? e.message : String(e));
    return null;
  }
}

/**
 * How wide a picture's small copy is at most, as a share of how wide the picture is drawn. The picture comes over it soon,
 * and nothing of the page shows before its last copy has come: at their full width three pictures of 400 by 200 weighed 23 KB
 * as copies, a third of the page, and a third as much as the pictures themselves (2026-12-24).
 */
const COPY = 1 / 3;

/** The small copies of the pictures a game's title and new-run page show, and of the scenes they paint in code, by their addresses and names there. */
async function stillsOf(game: Client, draw: Draw): Promise<Readonly<Record<string, string>>> {
  const boxes = (game.forms ?? (["desk"] as const)).flatMap((form) => boxesOf(form, titleFills(game)));
  const shown = draw.shownOn(pagesShown(game, draw), boxes);
  const made = [...[...shown.pictures].map(async ([url, across]) => [url, await stillFrom(fileOf(url), across * COPY, stillPixels(shown.pictures.size))] as const), ...[...shown.paintings].map(async ([name, paint]) => [name, await stillOfPainting(paint())] as const)];
  return Object.fromEntries((await Promise.all(made)).flatMap(([name, still]) => (still === null ? [] : [[name, still] as const])));
}

/** What a build knows of its page that the title and the new-run page are drawn by. */
export type Built = {
  /** It has the page a run is planned from, and both pages lead to it. */
  readonly planned?: boolean;
  /** It records runs, and the title or the new-run page says so to one who never started any. */
  readonly records?: boolean;
  /** Where its page has a picture a client loaded in Node names by its address there; null for one it has not. */
  readonly urlOf?: (address: string) => string | null;
  /** What a file weighs on the line, KB, by the address its page has it at. */
  readonly kbOf?: (url: string) => number;
};

/**
 * The titles and new-run pages of a game whose client is loaded with src/app/early-draw.tsx, for `standEarly`. `stills`:
 * the small copies their pictures stand in (`stillsOf`), by their addresses here.
 */
export function titlesOf(game: Client, draw: Draw, title: string, { planned = false, records = false, urlOf = () => null, kbOf = () => 0 }: Built = {}, stills: Readonly<Record<string, string>> = {}): EarlyTitles {
  draw.keepStills(stills);
  const forms = game.forms ?? (["desk"] as const);
  const fills = titleFills(game);
  const devices = game.slice.device?.titles ?? [];
  const pages: EarlyPage[] = [];
  const rows: Partial<Record<Form, readonly Told[]>> = {};
  const drawings: string[] = [];
  const pageAt = placeIn(pages, (page) => JSON.stringify(page));
  const drawingAt = placeIn(drawings, (svg) => svg);
  const at: Record<string, number> = {};
  const grid: Partial<Record<Form, Grid>> = {};
  const runs: Partial<Record<Form, readonly number[]>> = {};
  const drawn: Partial<Record<Form, number[][]>> = {};
  const kept = (known: Partial<Kept>): Kept => ({ ...NEW_TITLE, ...known });
  for (const form of forms) {
    const g = gridOf(form, fills);
    const lines: Row[] = [];
    const rowAt = placeIn(lines, (row) => row.join());
    const sites: number[][] = [];
    const siteAt = placeIn(sites, (by) => by.join());
    const boxes = boxesOf(form, fills);
    const drawnAs = (page: ReturnType<Draw["titleOf"]>): EarlyPage => {
      const each = boxes.map((box) => quietMarkup(page(box)));
      return pageOf(
        each.map(({ text }, s) =>
          text.replace(/\ue001(\d+)\ue002/g, (_, n: string) => {
            // One drawing for every size, or one for each width where it follows the box.
            const all = each.map((e) => e.drawings[Number(n)]);
            const across = g.h.indexOf(DRAWN[form].h[0]!) * g.w.length;
            const by = all.every((d) => d === all[0]) ? [all[0]!] : g.w.map((w) => all[across + g.w.indexOf(nearest(DRAWN[form].w.filter((x) => g.w.includes(x)), w))] ?? all[s]!);
            return drawingMark(siteAt(by.map(drawingAt)));
          }),
        ),
        rowAt,
      );
    };
    const drawnFor = (k: Kept) => drawnAs(draw.titleOf(game, k, planned, records));
    const put = (k: Kept) => (at[`${form} ${keptName(k)}`] = pageAt(drawnFor(k)));
    // How many runs he finished matters where a layout counts their marks; else the marks' row is as wide as five, unseen.
    const beside = (n: number) => JSON.stringify(drawnFor(kept({ runs: n })).texts).replace(/<span[^>]*data-past-run=.*?<\/svg><\/span>/g, "");
    const counts = beside(1) === beside(5) ? [5] : [1, 2, 3, 4, 5];
    for (const device of [null, ...devices.keys()])
      for (const save of [false, true]) {
        put(kept({ save, device }));
        for (const n of counts) for (const streak of [false, true]) put(kept({ save, device, runs: n, streak }));
      }
    // A run that is won is the last he finished, so there is a line on his wins beside it.
    for (const device of [null, ...devices.keys()]) for (const n of counts) put(kept({ save: "won", device, runs: n, streak: true }));
    try {
      for (const hard of startsHere({ game }) ? [] : [false, true])
        for (const some of ASKED) {
          const asked = { ...NEW_RUN, ...some, hard };
          if (records || !asked.notice) at[`${form} ${askedName(asked)}`] = pageAt(drawnAs(draw.newRunOf(game, asked, planned)));
        }
    } catch (e) {
      console.warn(`${game.id}'s NEW RUN waits for the script (${form}), for its page was not drawn in Node: ${e instanceof Error ? e.message : String(e)}`);
    }
    [grid[form], runs[form], drawn[form], rows[form]] = [g, counts, sites, toldOf(lines, g)];
  }
  const turned = heldUpright(game, draw, (why) => console.warn(`${game.id}'s page for a phone held upright waits for the script, for it was not drawn in Node: ${why}`));
  const quiet = turned === null ? null : quietMarkup(turned);
  const upright = quiet?.text.replace(/\ue001(\d+)\ue002/g, (_, n: string) => drawingMark(drawingAt(quiet.drawings[Number(n)]!))) ?? null;
  draw.keepStills({});
  const left = Object.entries(stills).flatMap(([address, still]) => {
    const [url, n] = [urlOf(address), drawings.indexOf(still)];
    return url === null || n < 0 ? [] : [[url, n] as const];
  });
  const { skin } = draw.lookOf(game);
  const contentHash = Object.fromEntries([null, ...game.engine.variants.map((v) => v.name)].map((v) => [v ?? "", game.engine.contentHash(v)]));
  return { ns: game.ns, schema: game.engine.schema, contentHash, carries: game.engine.migrateSave !== undefined, skin, forms, fills, grid, runs, device: devices.map((d) => d.has), starts: startsHere({ game }), deals: game.engine.deals !== undefined, records, at, pages, rows, drawings, drawn, upright, stills: Object.fromEntries(left), weighs: Object.fromEntries(left.map(([url]) => [url, kbOf(url)])), busy: draw.busyLine(title) };
}

/**
 * How a page before the script looks unlike the script's: its buttons are dim, but those that answer now and one he
 * pressed, which is kept; and his wins in a row, the marks of his last runs and the run a new one gives up have their
 * room and nothing in it. Where the title has a Rules control of its own the shell's stands down, as theme/css.ts has it
 * for the app. A finger held on it selects no words, as on the app (theme/touch.ts).
 */
export const EARLY_CSS = `[${EARLY}] button { opacity: 0.5; cursor: progress; }
[${EARLY}] :is([${ANSWERS}], [${KEPT_PRESS}], [${DOWN}]) { opacity: 1; }
/* The script's own title while it is only gone through (App.tsx): nobody sees it, so nothing on it changes by and by. */
[data-region="app"][${EARLY}] * { transition: none !important; }
[${EARLY}] [${ANSWERS}] { cursor: pointer; }
[${STILL}] [data-breathes] { animation: none !important; }
[${EARLY}] :is([data-region="streak"], [data-region="last-runs"], [data-region="replaces-save"], [data-region="goes-on"]) { visibility: hidden; }
[${EARLY}]:has([data-control="rules"]:not([data-region="page-rules"] *)) [data-region="page-rules"] [data-control="rules"] { display: none; }
/* The one that fills is the one that is lit: the others step back also where a title's own sheet keeps all of them bright (the makers of two games, 2026-12-24). */
[${EARLY}]:has([${FILLS}]) button:not([${FILLS}], [${DOWN}]) { opacity: 0.5; transition: opacity 200ms linear; }
/* Once the control he pressed fills, it says how far the game is, and no line at the page's foot does, the shell's or the game's own (by \`html[data-waits]\`). */
[${EARLY}]:has([${FILLS}]) [data-loading] { visibility: hidden; }
body:has(> [${EARLY}] [${FILLS}])::after { content: none !important; }
[${GOES}], [${GOES}] * { pointer-events: none !important; }
@media (pointer: coarse) { [${EARLY}] { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; } }`;

/** A sheet a game's module puts in the document: what the element is called, and where it stands. */
export type OwnSheet = { readonly id: string; readonly css: string; readonly at: "head" | "body" };

/** What the build puts in the page for it. `named`: the files its run's first page needs besides (game.ts `GameClient.firstFiles`), by their addresses here. `sheets`: those of the game's own its pages need besides the skin's. `shows`: the pictures the title itself draws in the largest window of its first form, by their addresses here. */
export type EarlyTitle = { readonly named: readonly string[]; readonly shows: readonly string[]; readonly css: string; readonly sheets: readonly OwnSheet[]; readonly early: string; readonly script: string; readonly faces: readonly Face[] };
/** The same before its script is written: that names the files of the opening story and of the sounds, which the build has yet to put beside the page. */
type DrawnTitle = Omit<EarlyTitle, "script"> & { readonly story: Story | null; readonly sounds: Sounds | null; readonly scriptWith: (story: EarlyStory | null, sounds: string | null) => Promise<string> };
/** What its buttons are heard by, and the file that is in. */
export type Sounds = Omit<EarlySounds, "src"> & { readonly file: Uint8Array };

/**
 * The game's client read with the module that draws its pages, and the sheets its modules put in the document as they are
 * read, in the browser's order. Regression (2026-12-23): read where there is no document they put none in, and until the
 * script came one game's title and another's new-run page stood bare. `late`: with the parts its pictures are drawn with that
 * come behind the title (`loadClientWith`), which the story is drawn with.
 */
export async function clientForEarly(m: Manifest, late = false): Promise<{ readonly client: Client; readonly other: Draw; readonly sheets: readonly OwnSheet[]; readonly named: readonly string[] }> {
  type Put = { readonly tag: string; readonly id: string; readonly textContent: string };
  const element = (tag: string, holds: Put[] = []) => {
    const put = (...els: Put[]) => (holds.push(...els), els[0]);
    return { tag, id: "", textContent: "", dataset: {}, style: {}, setAttribute: () => {}, addEventListener: () => {}, append: put, prepend: put, appendChild: put };
  };
  const [head, body]: [Put[], Put[]] = [[], []];
  const none = () => null, nothing = () => {};
  const page = { head: element("head", head), body: element("body", body), documentElement: element("html"), createElement: (tag: string) => element(tag), getElementById: none, querySelector: none, querySelectorAll: () => [], addEventListener: nothing, removeEventListener: nothing };
  const world = globalThis as { document?: unknown };
  const had = Object.getOwnPropertyDescriptor(world, "document");
  Object.defineProperty(world, "document", { value: page, configurable: true, writable: true });
  try {
    const { client, other, named } = await loadClientWith<Draw, Client>(m, DRAW, undefined, [], late);
    const sheets = ([["head", head], ["body", body]] as const).flatMap(([at, els]) => els.filter((el) => el.tag === "style" && el.textContent !== "").map((el): OwnSheet => ({ id: el.id, css: el.textContent, at })));
    return { client, other, sheets, named };
  } finally {
    if (had === undefined) delete world.document;
    else Object.defineProperty(world, "document", had);
  }
}

/** Of the game's own sheets those that dress a class of these pages which neither the skin's sheet nor a page's own does, and the classes nothing dresses. */
export function dressFor(titles: Pick<EarlyTitles, "pages">, css: string, sheets: readonly OwnSheet[]): { readonly worn: readonly OwnSheet[]; readonly bare: readonly string[] } {
  const texts = titles.pages.flatMap((p) => p.texts);
  const all = (what: RegExp) => [...new Set(texts.flatMap((t) => [...t.matchAll(what)].map((found) => found[1]!)))];
  const names = (sheet: string, c: string) => new RegExp(`\\.${c.replace(/[^\w-]/g, "\\$&")}(?![\\w-])`).test(sheet);
  const dressed = [css, ...all(/<style[^>]*>([^<]*)/g)].join("\n");
  const bare = [...new Set(all(/\sclass="([^"]*)"/g).flatMap((c) => c.split(/\s+/)))].filter((c) => c !== "" && !names(dressed, c));
  const worn = sheets.filter((sheet) => bare.some((c) => names(sheet.css, c)));
  return { worn, bare: bare.filter((c) => !worn.some((sheet) => names(sheet.css, c))) };
}

/** The game's title before the script with its new-run page, or why it has none (a client whose title draws only in a browser), the skin's faces and the files it names. */
export async function earlyTitle(m: Manifest, built: Built): Promise<DrawnTitle | ({ readonly none: string } & Pick<EarlyTitle, "faces" | "named">)> {
  let titles: EarlyTitles;
  let css: string;
  let sheets: readonly OwnSheet[];
  let faces: readonly Face[] = [];
  let shows: readonly string[] = [];
  let named: readonly string[] = [];
  let story: Story | null = null;
  let sounds: Sounds | null = null;
  try {
    const { client, other, sheets: all, named: its } = await clientForEarly(m);
    named = its;
    faces = await other.facesOf(client);
    if (client.opensOn !== undefined) return { none: `it opens on "${client.opensOn}" and not on its title`, faces, named };
    titles = titlesOf(client, other, m.title, built, await stillsOf(client, other));
    css = other.lookOf(client).css;
    shows = [...other.shownOn([other.titleOf(client, NEW_TITLE)], boxesOf((client.forms ?? (["desk"] as const))[0]!, titleFills(client)).slice(-1)).pictures.keys()];
    const { worn, bare } = dressFor(titles, css, all);
    sheets = worn;
    story = await storyFor(m, client, other, built, css, all, worn);
    sounds = await soundsFor(client, titles);
    if (bare.length > 0) console.warn(`${m.id}'s pages before the script have classes that no sheet they are given dresses: ${bare.join(" ")}. Give the sheet as the skin's (game.ts \`Skin.sheet\`), or put it in as its module is read.`);
  } catch (e) {
    return { none: e instanceof Error ? e.message : String(e), faces, named };
  }
  return { named, shows, css, sheets, early: EARLY_CSS, scriptWith: (its, src) => scriptOf({ ...titles, ...(its === null ? {} : { story: its }), ...(src === null || sounds === null ? {} : { sounds: { src, clips: sounds.clips, by: sounds.by } }) }), story, sounds, faces };
}

/** What a press on each control of these pages, and of the opening story, is heard by; null for a game that has no sound for it, or whose sounds are not drawn in Node: the first press is silent then. */
export async function soundsFor(client: Client, titles: Pick<EarlyTitles, "pages">, drawn: () => Promise<typeof import("../../../tools/audio/press.ts")> = () => import("../../../tools/audio/press.ts")): Promise<Sounds | null> {
  const { audio } = client;
  if (!playable(audio)) return null;
  const controls = new Set(titles.pages.flatMap(({ texts }) => texts.flatMap((t) => [...t.matchAll(/ data-(?:control|setting)="([\w-]+)"/g)].map((found) => found[1]!))));
  try {
    const { pressSounds } = await drawn();
    return await pressSounds(audio, [...controls, ...(client.words.intro === undefined ? [] : ["intro-continue", "intro-skip"])]);
  } catch (e) {
    process.once("exit", () => console.warn(`${client.id}'s first press is silent, for its sound was not drawn in Node: ${e instanceof Error ? e.message : String(e)}`));
    return null;
  }
}

/** The opening story before the script (node/early-story.ts). One that cannot be drawn in Node waits for the script as before, and the build says so last of all. */
async function storyFor(m: Manifest, client: Client, other: Draw, built: Built, css: string, sheets: readonly OwnSheet[], worn: readonly OwnSheet[]): Promise<Story | null> {
  if (client.words.intro === undefined) return null;
  try {
    const with_ = client.art.part == null ? { client, other } : await clientForEarly(m, true);
    return await storyOf(with_.client, with_.other, built, css, worn, sheets);
  } catch (e) {
    process.once("exit", () => console.warn(`${m.id}'s opening story waits for the script, for it was not drawn in Node: ${e instanceof Error ? e.message : String(e)}`));
    return null;
  }
}

const FACE_RULE = /@font-face\s*\{[^{}]*\}/g;

/** A sheet's words with its files where the build has them, `lost` in place of one it has not. */
const filesOf = (css: string, urlOf: (file: string) => string | null, lost: string): string =>
  css.replace(/url\((["']?)([^"')]+)\1\)/g, (all, _quote, file: string) => {
    if (/^(?:data:|#|%23)/.test(file)) return all;
    const url = urlOf(file);
    return url === null ? lost : `url("${url}")`;
  });

/**
 * A copy of a sheet of the game's own for the pages before the script, without its faces (`ownFaces`) and with nothing in
 * place of a file the build has no address for. It bears no id: the game looks for its sheet by that before it puts it in.
 * Regression (2026-12-23): a game found this copy in its sheet's place, never put its own in, and was without every
 * ground of its pages from then on.
 */
export const sheetFor = ({ id, css }: OwnSheet, urlOf: (file: string) => string | null): string =>
  `<style ${SHEET}="${id}">${filesOf(css.replace(FACE_RULE, ""), urlOf, "none").replace(/<(?=\/)/g, "\\3c ")}</style>`;

/** The faces a sheet of the game's own declares, for the page to keep as it keeps the skin's. */
const ownFaces = ({ css }: OwnSheet, urlOf: (file: string) => string | null): readonly string[] =>
  (css.match(FACE_RULE) ?? []).map((rule) => filesOf(rule, urlOf, "lost")).filter((rule) => !/(?<![\w-])lost(?![\w-])/.test(rule));

/** What a script's `FontFace` calls these, a rule calls by its own name. */
const RULE_WORDS: ReadonlySet<string> = new Set(["weight", "style", "stretch", "display"]);

/**
 * A face as the page's own style names it, its files by the address the built page has them at; null where the build has
 * no such file. How its words stand until it is here is the skin's to say (`display`), and `or` where it says nothing.
 */
function faceCss(face: Face, urlOf: (file: string) => string | null, or: "block" | "swap"): { readonly css: string; readonly files: readonly string[] } | null {
  const files: string[] = [];
  let lost = false;
  const src = face.source.replace(/url\((["']?)([^"')]+)\1\)/g, (_, _quote, file: string) => {
    const url = file.startsWith("data:") ? file : urlOf(file);
    if (url === null) lost = true;
    else if (url !== file) files.push(url);
    return `url("${url}")`;
  });
  if (lost) return null;
  const words = Object.entries({ display: or, ...face.descriptors }).map(([k, v]) => `${RULE_WORDS.has(k) ? `font-${k}` : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${v}`);
  return { css: `@font-face{font-family:${JSON.stringify(face.family)};src:${src};${words.join(";")}}`, files };
}

/** A built page that opens on its waiting page alone, with the skin's faces: the browser asks for the one its words are in (node/waiting.ts), which stand in another until it is here. */
export function withFaces(html: string, faces: readonly Face[], urlOf: (file: string) => string | null): string {
  const rules = faces.flatMap((f) => faceCss(f, urlOf, "swap")?.css ?? []);
  return rules.length === 0 ? html : html.replace("</head>", () => `<style>${rules.join("\n")}</style></head>`);
}

/**
 * A built page with the title before the script in it: its look in the head, and after the app's element, which holds
 * the waiting page still (node/waiting.ts), the script that puts the title in its place and then starts the app's own.
 * `urlOf`: where the page has a file the skin names. `kbOf`: what a file weighs (`Built.kbOf`). `besides`: as `withStart` has it.
 */
export function withEarlyTitle(html: string, t: EarlyTitle, urlOf: (file: string) => string | null, kbOf?: Built["kbOf"], besides?: readonly FirstFile[]): string {
  const root = html.indexOf('<div id="root">');
  const end = html.lastIndexOf("</body>");
  if (root < 0 || end < root || !html.includes("</head>")) throw new Error("the page has no place for the title before the script");
  // Its words wait for their own face, and after three seconds stand in another. Regression (one game's makers on the owner's
  // line, 2026-12-24): its buttons stood in another face for 0.3 to 0.7 s, and two words ran out over theirs.
  const faces = t.faces.flatMap((f) => faceCss(f, urlOf, "block") ?? []);
  const asked = faces.flatMap((f) => f.files).map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${f}">`);
  const sheets = (at: OwnSheet["at"]) => t.sheets.filter((s) => s.at === at).map((s) => sheetFor(s, urlOf)).join("");
  const look = `<style>${[...faces.map((f) => f.css), ...t.sheets.flatMap((s) => ownFaces(s, urlOf))].join("\n")}${t.early}</style><style id="${SKIN_STYLE}">${t.css}</style>${sheets("head")}`;
  return withStart(html.slice(0, end) + sheets("body") + html.slice(end), t.script, asked, kbOf, besides).replace("</head>", () => `${look}</head>`);
}

/**
 * A built page whose app is started, and watched until it runs, by `script` (`scriptOf`): a link stands for its tag
 * (src/app/early.ts `startScript`). The app's scripts are named last of all: asked for as the head was read, they took
 * the line from the title itself, 40 KB of page that came in three seconds and not in one (2026-12-23). They lie in a
 * template, which asks for nothing until that script puts them in the page: the title's own pictures come before them.
 * `next`: what is asked for as soon as the title stands, before both: its letters, which would share the line with it from
 * the head. Each link says what its file weighs, for whoever tells how far they have come. `besides`: what a run's first page
 * needs that is no part of the script (node/first-files.ts), behind them; and before those what the page has such a link for
 * already (node/small.ts).
 */
export function withStart(html: string, script: string, next: readonly string[] = [], kbOf: NonNullable<Built["kbOf"]> = () => 0, besides: readonly FirstFile[] = []): string {
  const scripts: string[] = [], links: string[] = [];
  const weighed = (link: string): string => link.replace(/ href="([^"]+)"/, (at, url: string) => `${at} ${WEIGHS}="${Math.round(kbOf(url))}"`);
  const bare = html.replace(/\s*<(?:script type="module" crossorigin src="([^"]+)"><\/script>|link rel="modulepreload"[^>]*>)/g, (tag: string, start?: string) => (scripts.push(weighed(start === undefined ? tag.trim() : `<link rel="modulepreload" crossorigin ${LATER} href="${start}">`)), ""));
  const own = bare.replace(new RegExp(`\\s*<link [^>]*${BESIDES}[^>]*>`, "g"), (link) => (links.push(weighed(link.trim())), ""));
  const behind = besides.map(({ url, part }) => weighed(`<link rel=${part ? '"modulepreload" crossorigin' : '"preload" as="script"'} ${BESIDES} href="${url}">`));
  return own.replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script>${script}</script>${next.map(weighed).join("")}<template ${LATER}>${scripts.join("")}${links.join("")}${behind.join("")}</template>\n  </body>`);
}

/** The script that stands them, whole in itself, as an inline script may hold it. A game's name alone: its page waits without a title. */
export async function scriptOf(of: EarlyTitles | Namespace): Promise<string> {
  const id = "virtual:yard-early", titles = typeof of === "string" ? null : of, ns = typeof of === "string" ? of : of.ns;
  const built = await build({
    root: SHELL,
    configFile: false,
    logLevel: "error",
    // A game without a story has nothing of it in its page.
    define: { EARLY_STORY: String(titles?.story !== undefined) },
    plugins: [
      {
        name: "yard-early",
        resolveId: (x) => (x === id ? `\0${id}` : null),
        load: (x) => (x === `\0${id}` ? `import { standEarly, startScript, uprightUnder } from ${JSON.stringify(STAND)};\nimport { standSideways, standsSideways } from ${JSON.stringify(LIE)};\nconst root = document.getElementById("root"), titles = ${JSON.stringify(titles)};\nif (!standSideways(${JSON.stringify(ns)}, root, () => titles && uprightUnder(titles))) try { if (titles) standEarly(titles, root); } finally { startScript(root); standsSideways(); }` : null),
      },
    ],
    build: { write: false, target: "es2023", modulePreload: false, rolldownOptions: { input: id, output: { format: "iife" } } },
  });
  const [out] = [built].flat() as { readonly output: readonly { readonly type: string; readonly code?: string }[] }[];
  const code = out!.output.find((o) => o.type === "chunk")?.code;
  if (code === undefined) throw new Error("the title before the script has no script");
  return code.replace(/<(?=[/!])/g, "\\u003c").trim();
}
