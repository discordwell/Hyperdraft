// The title before the script, made by the build (src/app/early.ts says what it is): the game's title drawn in Node at
// each size and for each thing a browser keeps that changes it (src/app/early-draw.tsx), what is the same in them written
// once, and all of it put into the page with its look and the few lines of script that stand it.

import { join } from "node:path";
import { build } from "vite";
import type { Manifest } from "../../core/node/manifest.ts";
import type { EarlyPage, EarlyTitles, Grid, Kept, Row } from "../src/app/early.ts";
import { EARLY, KEPT_PRESS, drawingMark, keptName, numberMark, rounded } from "../src/app/early.ts";
import type { Face } from "../src/app/early-draw.tsx";
import type { GameClient, GameShape } from "../src/game.ts";
import type { Form } from "../src/layout/screens.ts";
import { boxOf } from "../src/layout/screens.ts";
import { SKIN_STYLE } from "../src/theme/css.ts";
import type { ShellClient } from "./load.ts";
import { loadClientWith } from "./load.ts";
import { stillFrom, stillOfPainting } from "./pictures.ts";

const SHELL = join(import.meta.dirname, "..");
const DRAW = join(SHELL, "src/app/early-draw.tsx");
const STAND = join(SHELL, "src/app/early.ts");

type Client = GameClient<GameShape> & ShellClient;
type Draw = typeof import("../src/app/early-draw.tsx");

/**
 * The boxes a title is drawn at, form by form: layout/screens.ts `boxOf` gives every window one between them, and those
 * a player's window most often gives are among them, for a layout bends between any two. `fills`: a desk page that fills
 * the window's width.
 */
export const gridOf = (form: Form, fills: boolean): Grid =>
  form === "phone"
    ? { w: [712, 734, 750, 780, 814, 844, 932], h: [300, 331, 340, 360, 390, 430] }
    : { w: [1024, 1152, 1280, 1366, 1440, ...(fills ? [1512, 1665, 1800] : [])], h: [768, 800, 860, 900] };

/** The boxes a drawing that follows its box is drawn at, at the height most windows give: it stands a moment, and is stretched to its place. */
const DRAWN: Readonly<Record<Form, Grid>> = { desk: { w: [1024, 1280, 1440, 1665, 1800], h: [900] }, phone: { w: [712, 844, 932], h: [340] } };
const nearest = (lines: readonly number[], v: number): number => lines.reduce((best, x) => (Math.abs(x - v) < Math.abs(best - v) ? x : best));

const NUMBER = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;
/** What stands in for a picture on its way: a drawing's address, or a small copy's (src/art/coming.ts `stillOf`). */
const STAND_IN = /url\(&quot;data:image\/(?:svg\+xml[^,]*,(.*?)|webp;base64,[^&]*)&quot;\)/g;
const unescaped = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const EMPTY = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** A drawing whose own size says nothing: it is stretched to its place by its viewBox, and written once for every place. */
const sizeless = (svg: string): string => svg.replace(/^<svg[^>]*>/, (root) => (/\sviewBox=/.test(root) && !/\spreserveAspectRatio="none"/.test(root) ? root.replace(/\s(?:width|height)="[^"]*"/g, "") : root));

/** A title's markup with nothing in it the page would ask the network for, its drawings taken out in order, and a mark in place of each. */
export function quietMarkup(html: string): { readonly text: string; readonly drawings: readonly string[] } {
  const drawings: string[] = [];
  const text = html
    .replace(/<link\b[^>]*>/g, "")
    .replace(STAND_IN, (all: string, svg: string | undefined) => `url(&quot;${drawingMark(drawings.push(svg === undefined ? all.slice("url(&quot;".length, -"&quot;)".length) : sizeless(decodeURIComponent(unescaped(svg)))) - 1)}&quot;)`)
    .replace(/(<img\b[^>]*?\ssrc=")(?!data:)[^"]*"/g, `$1${EMPTY}"`)
    .replace(/\ssrc[sS]et="[^"]*"/g, "")
    .replace(/url\((?!&quot;[\ue001d]|#)[^)]*\)/g, "none")
    .replace(/\b(left|top|right|bottom|width|height):0(?=[;"])/g, "$1:0px")
    // React escapes a page's own rules as it does any words, and a browser reads a style element's as they stand.
    .replace(/(<style[^>]*>)([^<]*)/g, (_, tag: string, rules: string) => tag + unescaped(rules));
  return { text, drawings };
}

/** Where `x` stands in a list that holds each thing once, put in where it is new. */
function placeIn<T>(list: T[], key: (x: T) => string): (x: T) => number {
  const at = new Map(list.map((x, i) => [key(x), i]));
  return (x) => {
    const k = key(x);
    if (!at.has(k)) at.set(k, list.push(x) - 1);
    return at.get(k)!;
  };
}

/** One title at every size of its grid, written once where it is the same; `rowAt`: a row's place in the pages' table. */
export function pageOf(texts: readonly string[], rowAt: (row: Row) => number): EarlyPage {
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
      return numberMark(rows[f]!.push(rowAt(texts.map((_, s) => (text[s] === f ? rounded(numbers[s]![i]!) : 0)))) - 1);
    });
  });
  return { texts: written, text, rows };
}

/** The boxes a form's titles are drawn at, row by row. */
const boxesOf = (form: Form, fills: boolean) =>
  gridOf(form, fills).h.flatMap((h) =>
    gridOf(form, fills).w.map((w) => {
      const fit = boxOf({ w, h }, [form], undefined, fills);
      if (!fit.ok || fit.box.size.w !== w || fit.box.size.h !== h) throw new Error(`no ${form} box is ${w} by ${h}`);
      return fit.box;
    }),
  );

/** Where a picture lies that a client loaded in Node names by its address there, and the other way about in `urlOf`s. */
const fileOf = (address: string): string => address.replace(/^\/@fs/, "").replace(/\?.*$/, "");

/** The small copies of the pictures a game's title shows, and of the scenes it paints in code, by their addresses and names there. */
async function stillsOf(game: Client, draw: Draw): Promise<Readonly<Record<string, string>>> {
  const shown = draw.shownOn(game, (game.forms ?? (["desk"] as const)).flatMap((form) => boxesOf(form, game.fillsWindow === true)));
  const made = [...[...shown.pictures].map(async ([url, across]) => [url, await stillFrom(fileOf(url), across)] as const), ...[...shown.paintings].map(async ([name, paint]) => [name, await stillOfPainting(paint())] as const)];
  return Object.fromEntries((await Promise.all(made)).flatMap(([name, still]) => (still === null ? [] : [[name, still] as const])));
}

/**
 * The titles of a game whose client is loaded with src/app/early-draw.tsx, for `standEarly`. `planned`: the build has the
 * page a run is planned from, and the title leads to it. `stills`: the small copies its pictures stand in (`stillsOf`), by
 * their addresses here; `urlOf`: where the page has a picture itself.
 */
export function titlesOf(game: Client, draw: Draw, title: string, planned = false, stills: Readonly<Record<string, string>> = {}, urlOf: (address: string) => string | null = () => null): EarlyTitles {
  draw.keepStills(stills);
  const forms = game.forms ?? (["desk"] as const);
  const fills = game.fillsWindow === true;
  const devices = game.slice.device?.titles ?? [];
  const pages: EarlyPage[] = [];
  const rows: Row[] = [];
  const drawings: string[] = [];
  const pageAt = placeIn(pages, (page) => JSON.stringify(page));
  const rowAt = placeIn(rows, (row) => row.join());
  const drawingAt = placeIn(drawings, (svg) => svg);
  const at: Record<string, number> = {};
  const grid: Partial<Record<Form, Grid>> = {};
  const runs: Partial<Record<Form, readonly number[]>> = {};
  const drawn: Partial<Record<Form, number[][]>> = {};
  const kept = (known: Partial<Kept>): Kept => ({ save: false, runs: 0, streak: false, device: null, ...known });
  for (const form of forms) {
    const g = gridOf(form, fills);
    const sites: number[][] = [];
    const siteAt = placeIn(sites, (by) => by.join());
    const boxes = boxesOf(form, fills);
    const drawnFor = (k: Kept): EarlyPage => {
      const title = draw.titleOf(game, k, planned);
      const each = boxes.map((box) => quietMarkup(title(box)));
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
    const put = (k: Kept) => (at[`${form} ${keptName(k)}`] = pageAt(drawnFor(k)));
    // How many runs he finished matters where a layout counts their marks; else the marks' row is as wide as five, unseen.
    const beside = (n: number) => JSON.stringify(drawnFor(kept({ runs: n })).texts).replace(/<span[^>]*data-past-run=.*?<\/svg><\/span>/g, "");
    const counts = beside(1) === beside(5) ? [5] : [1, 2, 3, 4, 5];
    for (const device of [null, ...devices.keys()])
      for (const save of [false, true]) {
        put(kept({ save, device }));
        for (const n of counts) for (const streak of [false, true]) put(kept({ save, device, runs: n, streak }));
      }
    [grid[form], runs[form], drawn[form]] = [g, counts, sites];
  }
  draw.keepStills({});
  const left = Object.entries(stills).flatMap(([address, still]) => {
    const [url, n] = [urlOf(address), drawings.indexOf(still)];
    return url === null || n < 0 ? [] : [[url, n] as const];
  });
  const { skin } = draw.lookOf(game);
  const contentHash = Object.fromEntries([null, ...game.engine.variants.map((v) => v.name)].map((v) => [v ?? "", game.engine.contentHash(v)]));
  return { ns: game.ns, schema: game.engine.schema, contentHash, skin, forms, fills, grid, runs, device: devices.map((d) => d.has), at, pages, rows, drawings, drawn, stills: Object.fromEntries(left), busy: draw.busyLine(title) };
}

/**
 * How the title before the script looks unlike the title: its buttons are dim (but one he pressed, which is kept), and
 * his wins in a row and the marks of his last runs have their room and nothing in it. Where the title has a Rules control
 * of its own the shell's stands down, as theme/css.ts has it for the app. A finger held on it selects no words, as on the
 * app (theme/touch.ts).
 */
const EARLY_CSS = `[${EARLY}] button { opacity: 0.5; cursor: progress; }
[${EARLY}] [${KEPT_PRESS}] { opacity: 1; }
[${EARLY}] [data-region="streak"], [${EARLY}] [data-region="last-runs"] { visibility: hidden; }
[${EARLY}]:has([data-control="rules"]:not([data-region="page-rules"] *)) [data-region="page-rules"] [data-control="rules"] { display: none; }
@media (pointer: coarse) { [${EARLY}] { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; } }`;

/** What the build puts in the page for it. */
export type EarlyTitle = { readonly css: string; readonly early: string; readonly script: string; readonly faces: readonly Face[] };

/** The game's title before the script, or why it has none: a client whose title draws only in a browser. `planned`, `urlOf`: `titlesOf`. */
export async function earlyTitle(m: Manifest, planned: boolean, urlOf: (address: string) => string | null = () => null): Promise<EarlyTitle | { readonly none: string }> {
  let titles: EarlyTitles;
  let css: string;
  let faces: readonly Face[];
  try {
    const { client, other } = await loadClientWith<Draw, Client>(m, DRAW);
    titles = titlesOf(client, other, m.title, planned, await stillsOf(client, other), urlOf);
    css = other.lookOf(client).css;
    faces = await other.facesOf(client);
  } catch (e) {
    return { none: e instanceof Error ? e.message : String(e) };
  }
  return { css, early: EARLY_CSS, script: await scriptOf(titles), faces };
}

/** A face as the page's own style names it, its files by the address the built page has them at; null where the build has no such file. */
function faceCss(face: Face, urlOf: (file: string) => string | null): { readonly css: string; readonly files: readonly string[] } | null {
  const files: string[] = [];
  let lost = false;
  const src = face.source.replace(/url\((["']?)([^"')]+)\1\)/g, (_, _quote, file: string) => {
    const url = file.startsWith("data:") ? file : urlOf(file);
    if (url === null) lost = true;
    else if (url !== file) files.push(url);
    return `url("${url}")`;
  });
  if (lost) return null;
  const words = Object.entries({ fontDisplay: "swap", ...face.descriptors }).map(([k, v]) => `${k === "weight" || k === "style" || k === "stretch" ? `font-${k}` : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${v}`);
  return { css: `@font-face{font-family:${JSON.stringify(face.family)};src:${src};${words.join(";")}}`, files };
}

/**
 * A built page with the title before the script in it: its look in the head, and after the app's element, which holds
 * the waiting page still (node/waiting.ts), the script that puts the title in its place. `urlOf`: where the page has a
 * file the skin names.
 */
export function withEarlyTitle(html: string, t: EarlyTitle, urlOf: (file: string) => string | null): string {
  const root = html.indexOf('<div id="root">');
  const end = html.lastIndexOf("</body>");
  if (root < 0 || end < root || !html.includes("</head>")) throw new Error("the page has no place for the title before the script");
  const faces = t.faces.flatMap((f) => faceCss(f, urlOf) ?? []);
  const asked = faces.flatMap((f) => f.files).map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${f}">`);
  const look = `${asked.join("")}<style>${faces.map((f) => f.css).join("\n")}${t.early}</style><style id="${SKIN_STYLE}">${t.css}</style>`;
  const withLook = html.slice(0, end) + `<script>${t.script}</script>\n  ` + html.slice(end);
  return withLook.replace("</head>", () => `${look}</head>`);
}

/** The script that stands them, whole in itself, as an inline script may hold it. */
export async function scriptOf(titles: EarlyTitles): Promise<string> {
  const id = "virtual:yard-early";
  const built = await build({
    root: SHELL,
    configFile: false,
    logLevel: "error",
    plugins: [
      {
        name: "yard-early",
        resolveId: (x) => (x === id ? `\0${id}` : null),
        load: (x) => (x === `\0${id}` ? `import { standEarly } from ${JSON.stringify(STAND)};\nstandEarly(${JSON.stringify(titles)}, document.getElementById("root"));` : null),
      },
    ],
    build: { write: false, target: "es2023", modulePreload: false, rolldownOptions: { input: id, output: { format: "iife" } } },
  });
  const [out] = [built].flat() as { readonly output: readonly { readonly type: string; readonly code?: string }[] }[];
  const code = out!.output.find((o) => o.type === "chunk")?.code;
  if (code === undefined) throw new Error("the title before the script has no script");
  return code.replace(/<(?=[/!])/g, "\\u003c").trim();
}
