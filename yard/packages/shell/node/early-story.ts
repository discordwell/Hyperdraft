// The opening story before the script, made by the build (src/app/early-story.ts says what it is): each page drawn in Node at
// each size, as the title is (node/early.ts), with its own pictures in it by a mark in place of each address, and all of it
// written into one file beside the page with the few lines of script that stand it.

import { basename, join } from "node:path";
import { build } from "vite";
import type { EarlyStory, Row, StoryPicture } from "../src/app/early.ts";
import { drawingMark } from "../src/app/early.ts";
import type { StoryAs, StoryDrawn } from "../src/app/early-draw.tsx";
import type { Bled, StoryData, StoryDrawing, StoryForm, StoryPage } from "../src/app/early-story.ts";
import { BITS, DRAWS, asName } from "../src/app/early-story.ts";
import type { DesignBox, Fills, Form } from "../src/layout/screens.ts";
import { svgUrl } from "../src/art/seed.ts";
import { boxOf } from "../src/layout/screens.ts";
import type { Size } from "../src/page.ts";
import type { TextSize } from "../src/theme/text.ts";
import type { Built, Client, Draw, OwnSheet } from "./early.ts";
import { EMPTY, SHELL, ZERO, dressFor, fileOf, gridOf, pageOf, placeIn, sheetFor, sizeless, toldOf, unescaped } from "./early.ts";
import { stillFrom, stillPixels } from "./pictures.ts";

const TEXTS: readonly TextSize[] = ["normal", "large", "largest"];
const VARIANTS: readonly StoryAs[] = [false, true].flatMap((still) => TEXTS.map((text) => ({ still, text })));

/** Where a picture's place may come out between, its height for its width: from a desk's window as wide as one gets to a phone's narrowest share. */
const SHAPES = [0.3, 2] as const;
/** A place as wide as this, px, so that a height in whole px (ui/Frame.tsx) says its shape finely. */
const PLACE_W = 100_000;
/**
 * How wide a picture's place comes out about, px, which its drawings are written for. Regression (seen 2026-12-25): a
 * game carries its picture on past its edge to the next whole px of its place, and written for the wide one that was a
 * thousandth of a px: a thin line ran across the picture until the script came.
 */
const REAL_W: Readonly<Record<Form, number>> = { desk: 900, phone: 370 };
/** How far a drawing between two of its shapes may lie off what is read there, in its own px, and how near two shapes are at the nearest. */
const OFF = 0.05, NEAR = 0.002;
/**
 * How far a page's numbers may lie off: nothing is to be seen of the change to the script's page. What a title's may (node/early.ts)
 * is too far for one that others are counted from, as the length by which a whole page is drawn larger.
 */
const EXACT = { px: 0.0005, share: 0.000002, digits: 8 };
/** How many digits they have behind the point: as many as a browser takes. */
const FINE = 6;
/** How wide a picture's small copy is, px: it stands there only where the picture does not come within five seconds. */
const COPY_W = 96;
/**
 * How far past its widest box, on both sides together, a page that reaches to the window's sides is drawn: a wide screen's
 * window (3440 by 1440 has 350). In steps, for a picture that covers it and a plate held inside it do not follow evenly.
 */
const BESIDE = [20, 40, 70, 110, 160, 220, 290, 370, 470, 620, 850, 1200, 1700];
/** How many px of the window past the box, on each side in turn, the numbers of a page that reaches past it all round are read at, and on all of them at once. */
const PAST = 100, MIXED: Bled = [37, 53, 11, 21];

const NUMBER = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;
/** What a sum of a page's places leaves of nothing (`-2.27e-13px`): it comes at one size and not at the next. */
const TINY = /(?<=[:\s(])-?\d+(?:\.\d+)?e-\d+(?=px|%|[;,\s)"])/g;
const HELD = /yard-held:([^"&\s]+)/g;
const heldAs = (url: string): string => `yard-held:${encodeURIComponent(url)}`;

/** The drawing's markup in an address, or null for one that is no drawing in SVG. */
const svgIn = (address: string): string | null => {
  const [, svg] = /^data:image\/svg\+xml(?:;charset=utf-8)?,(.*)$/s.exec(address) ?? [];
  return svg === undefined ? null : decodeURIComponent(svg);
};

/** What one page's markup shows, as it is written into the story's file: a mark for each address, the pictures it waits for, and its drawings with a file in them, in order. */
type Read = { readonly text: string; readonly waits: readonly number[]; readonly drawings: readonly string[]; readonly bits: readonly number[] };
/** An address that holds what it names is written once for all pages from so many letters on. */
const LONG = 80;
/** A piece of a page between two tags' beginnings, so long, with no number in it that follows the page's size. */
const PIECE = /(?<!\ue000\d*)[^<\ue000]{80,}(?=<)/g;
export function readPage(html: string, pictureAt: (url: string) => number, bitAt: (address: string) => number): Read {
  const waits = new Set<number>(), drawings: string[] = [], bits: number[] = [];
  /** What lies written in the page itself. */
  const bit = (it: string): string => {
    if (it.length < LONG) return it;
    bits.push(bitAt(it));
    return drawingMark(BITS + bits.at(-1)!);
  };
  /**
   * A drawing in SVG as an image has it, without the size of its place, which that gives it again. One a rule lays keeps its
   * own: it may lie at that (seen 2026-12-25: a page's border, laid in tiles, had seams and another line until the script came).
   */
  const imaged = (address: string): string => ((svg) => (svg === null ? address : svgUrl(sizeless(svg))))(svgIn(address));
  const mark = (url: string): string => {
    // A picture's small copy that lies under it in the page: nobody sees it there, and where the picture has not come its place has one.
    if (/\?still$/.test(url)) return EMPTY;
    const n = pictureAt(url);
    waits.add(n);
    return drawingMark(n);
  };
  const text = html
    .replace(/<link\b[^>]*>/g, "")
    .replace(/<img\b[^>]*>/g, (img) => {
      const src = unescaped(/\ssrc="([^"]*)"/.exec(img)?.[1] ?? "");
      const put = (address: string) => img.replace(/\ssrc="[^"]*"/, () => ` src="${address}"`).replace(/\ssrc[sS]et="[^"]*"/, "");
      if (!src.startsWith("data:") && src !== "") return put(/\sfetch[pP]riority="low"/.test(img) ? drawingMark(pictureAt(src)) : mark(src));
      const svg = svgIn(src);
      if (svg === null || !svg.includes("yard-held:")) return src === "" ? img : put(imaged(src).replace(/&/g, "&amp;"));
      for (const [, url] of svg.matchAll(HELD)) waits.add(pictureAt(decodeURIComponent(url!)));
      return put(drawingMark(DRAWS + drawings.push(svg.replace(HELD, (_, url: string) => `yard-held:${pictureAt(decodeURIComponent(url))}`)) - 1));
    })
    .replace(/url\((?!(?:&quot;|&#x27;|["'])?(?:data:|#|%23))(&quot;|&#x27;|["']?)([^)]*?)\1\)/g, (_, quote: string, url: string) => `url(${quote}${mark(unescaped(url))}${quote})`)
    .replace(/data:[^"'&\s)<>]+/g, bit)
    .replace(TINY, "0")
    .replace(ZERO, "$1:0px")
    .replace(/(<style[^>]*>)([^<]*)/g, (_, tag: string, rules: string) => tag + unescaped(rules));
  return { text, waits: [...waits], drawings, bits };
}

/**
 * A drawing at every shape its place may have, as few as say it. `draws`: its markup for a place so high for its width; `written`:
 * that for one `w` px wide, as it comes out at. That one is a whole number of px high, so only shapes it can have are written: read
 * for another, one game's painting was taller by a part of a px until the script came (seen 2026-12-25).
 */
export function shapesOf(draws: (shape: number) => string, written = draws, w = PLACE_W): StoryDrawing {
  const at = new Map<number, string>();
  const drawn = (shape: number) => at.get(shape) ?? (at.set(shape, draws(shape)), at.get(shape)!);
  const said = (svg: string) => ({ as: svg.replace(NUMBER, "\0"), numbers: (svg.match(NUMBER) ?? []).map(Number) });
  const between = (a: number, b: number): void => {
    const mid = Math.round(((a + b) / 2) * w) / w, [x, y, m] = [a, b, mid].map((s) => said(drawn(s))) as [ReturnType<typeof said>, ReturnType<typeof said>, ReturnType<typeof said>];
    const part = (mid - a) / (b - a), straight = x.as === y.as && m.as === x.as && m.numbers.every((n, i) => Math.abs(n - (x.numbers[i]! + (y.numbers[i]! - x.numbers[i]!) * part)) <= OFF);
    // One look half way may fall where a bend is as far off one side as the other: a quarter tells.
    const q = said(draws(a + (b - a) / 4));
    if (straight && q.as === x.as && q.numbers.every((n, i) => Math.abs(n - (x.numbers[i]! * 3 + y.numbers[i]!) / 4) <= OFF)) return void at.delete(mid);
    if (b - a <= NEAR || mid === a || mid === b) return;
    between(a, mid);
    between(mid, b);
  };
  between(...SHAPES);
  const shapes = [...at.keys()].sort((a, b) => a - b), rows: Row[] = [];
  // In its own px, of which a page's hold three and more.
  const page = pageOf(shapes.map(written), placeIn(rows, (row) => row.join()), 2);
  return { shapes, page, rows: toldOf(rows, { w: shapes, h: [1] }) };
}

/** A form's pages. `draws`: each way they are drawn (`VARIANTS`); `bleeds`: whether they reach past the box to the window's sides alone, or all round. */
function formOf(form: Form, fills: Fills, draws: readonly StoryDrawn[], bleeds: "sides" | "round" | null, pictureAt: (url: string) => number, drawingAt: (d: StoryDrawing) => number, bitAt: (address: string) => number): StoryForm {
  const drawn = gridOf(form, fills), wide = drawn.w.at(-1)!;
  const grid = bleeds === "sides" ? { ...drawn, w: [...drawn.w, ...BESIDE.map((px) => wide + px)] } : drawn;
  const boxes = grid.h.flatMap((h) =>
    grid.w.map((w) => {
      const fit = boxOf({ w: Math.min(w, wide), h }, [form], undefined, fills);
      if (!fit.ok || fit.box.size.w !== Math.min(w, wide) || fit.box.size.h !== h) throw new Error(`no ${form} box is ${w} by ${h}`);
      return w <= wide ? fit.box : { ...fit.box, bleed: { left: (w - wide) / 2, right: (w - wide) / 2 } };
    }),
  );
  const past = (box: DesignBox, [left, right, top, bottom]: Bled): DesignBox => ({ ...box, bleed: { left, right, top, bottom } });
  // All round, any box may have room about it. The numbers at the first five say how far each side moves them, the others that they move evenly.
  const tries = bleeds === "round" ? ([[0, 0, 0, 0], [PAST, 0, 0, 0], [0, PAST, 0, 0], [0, 0, PAST, 0], [0, 0, 0, PAST]] as const).map((by) => past(boxes.at(-1)!, by)) : [];
  const others = bleeds === "round" ? [0, boxes.length >> 1] : [];
  const all = [...boxes, ...tries, ...others.flatMap((n) => [past(boxes[n]!, [0, 0, 0, 0]), past(boxes[n]!, MIXED)])], lines: Row[] = [], rowAt = placeIn(lines, (row) => row.join());
  const pages: StoryPage[] = [], pageAt = placeIn(pages, (page) => JSON.stringify(page));
  const place: Size = { w: PLACE_W, h: 0.44 * PLACE_W };
  const drawnAt = (d: StoryDrawn, n: number): number => {
    const read = (box: DesignBox, at = place): Read => readPage(d.page(n, box, at, heldAs), pictureAt, bitAt);
    const reads = all.map((box) => read(box)), [first] = reads as [Read];
    const said = (r: Read): string => `${r.waits.join()} ${r.bits.join()} ${r.drawings.join()}`;
    if (reads.some((r) => said(r) !== said(first))) throw new Error("it shows other pictures at another size");
    const marks = first.drawings.map((svg, i) => {
      const bare = (s: string) => s.replace(/^<svg[^>]*>/, (root) => root.replace(/\s(?:width|height)="[^"]*"/g, ""));
      if (bare(read(boxes[0]!, { w: place.w / 2, h: place.h / 2 }).drawings[i]!) !== bare(svg)) throw new Error("a drawing of it follows more than the shape of its place");
      const [draws, written] = [PLACE_W, REAL_W[form]].map((w) => (shape: number) => bare(read(boxes[0]!, { w, h: w * shape }).drawings[i]!)) as [(shape: number) => string, (shape: number) => string];
      return DRAWS + drawingAt(shapesOf(draws, written, REAL_W[form]));
    });
    const page = pageOf(reads.map(({ text }) => text.replace(/\ue001(\d+)\ue002/g, (_, k: string) => drawingMark(marks[Number(k) - DRAWS] ?? Number(k)))), rowAt, FINE);
    if (page.text.slice(boxes.length).some((t, k) => t !== page.text[k < tries.length ? boxes.length - 1 : others[(k - tries.length) >> 1]!])) throw new Error("it is laid out another way where the window reaches past it");
    return pageAt({ ...page, text: page.text.slice(0, boxes.length), waits: first.waits });
  };
  const at = Object.fromEntries(draws.map((d, v) => [asName(VARIANTS[v]!.still, VARIANTS[v]!.text), Array.from({ length: d.screens }, (_, n) => drawnAt(d, n))]));
  const bled: Record<number, Bled> = {};
  for (const [n, row] of tries.length === 0 ? [] : lines.entries()) {
    const [none, ...each] = row.slice(boxes.length, boxes.length + tries.length), by = each.map((x) => Number(((x - none!) / PAST).toFixed(5))) as unknown as Bled;
    const [a0, a, b0, b] = row.slice(boxes.length + tries.length), moves = by.reduce((sum, per, side) => sum + per * MIXED[side]!, 0);
    if ([a! - a0!, b! - b0!].some((x) => Math.abs(x - moves) > OFF)) throw new Error("it follows the window past its box unevenly");
    if (by.some((x) => x !== 0)) bled[n] = by;
  }
  return { grid, wide, rows: toldOf(lines.map((row) => row.slice(0, boxes.length)), grid, EXACT), bled, pages, at };
}

/** The pages with every long piece of markup that stands in more than one of them written once: a form's are mostly the other's, and one that moves the one that stands still. */
function onceEach(by: Record<string, StoryForm>, bitAt: (piece: string) => number): { readonly forms: Record<string, StoryForm>; readonly pages: number } {
  const seen = new Map<string, number>(), pages = Object.values(by).flatMap((f) => f.pages);
  for (const text of pages.flatMap((p) => p.texts)) for (const [piece] of text.matchAll(PIECE)) seen.set(piece, (seen.get(piece) ?? 0) + 1);
  const once = (text: string) => text.replace(PIECE, (piece) => (seen.get(piece)! > 1 ? drawingMark(BITS + bitAt(piece)) : piece));
  return { forms: Object.fromEntries(Object.entries(by).map(([form, f]) => [form, { ...f, pages: f.pages.map((p) => ({ ...p, texts: p.texts.map(once) })) }])), pages: pages.length };
}

/** What a build puts beside its page for the story, and what the page names of it. `data`: what the file is written with. */
export type Story = { readonly code: string; readonly first: EarlyStory["first"]; readonly said: string; readonly data: StoryData };

/**
 * The story of a game whose client is loaded with src/app/early-draw.tsx and the parts its pictures are drawn with; null for a
 * game that has none. Throws where it is not drawn before the script. `css` and `worn`: what the page has of its look already.
 */
export async function storyOf(game: Client, draw: Draw, { urlOf = () => null, kbOf = () => 0 }: Built, css: string, worn: readonly OwnSheet[], sheets: readonly OwnSheet[]): Promise<Story | null> {
  const drawn = (as: StoryAs, seed = 1, difficulty: "regular" | "hard" = "regular") => draw.storyOf(game, as, { seed, difficulty });
  const [plain] = VARIANTS as [StoryAs], one = drawn(plain);
  if (one === null) return null;
  if (typeof one === "string") throw new Error(one);
  const draws = VARIANTS.map((as) => drawn(as) as StoryDrawn);
  const forms = game.forms ?? (["desk"] as const), fills: Fills = game.fillsWindow === true;
  const urls: string[] = [], pictureAt = placeIn(urls, fileOf), drawings: StoryDrawing[] = [], drawingAt = placeIn(drawings, (d) => JSON.stringify(d)), bits: string[] = [], bitAt = placeIn(bits, (b) => b);
  // What a run is dealt is not to be seen in it: the page that is shown was drawn for another run than his.
  const other = drawn(plain, 77, "hard") as StoryDrawn;
  const by = Object.fromEntries(
    forms.map((form) => {
      const { w, h } = gridOf(form, fills), fit = boxOf({ w: w[0]!, h: h[0]! }, [form], undefined, fills);
      for (let n = 0; fit.ok && n < one.screens; n++) if ([one, other].map((d) => d.page(n, fit.box, { w: PLACE_W, h: 0.44 * PLACE_W }, heldAs)).some((page, _, [first]) => page !== first)) throw new Error("it is another one in another run");
      return [form, formOf(form, fills, draws, game.bleeds === true ? "round" : game.stage.bleeds === true ? "sides" : null, pictureAt, drawingAt, bitAt)];
    }),
  );
  const held = new Set(drawings.flatMap((d) => d.page.texts.flatMap((t) => [...t.matchAll(/yard-held:(\d+)/g)].map((m) => Number(m[1])))));
  const pictures = await Promise.all(
    urls.map(async (address, n) => {
      const url = urlOf(address);
      if (url === null) throw new Error(`the build has not ${basename(fileOf(address)).slice(0, 80)}`);
      const still = await stillFrom(fileOf(address), COPY_W, stillPixels(urls.length));
      if (still === null) throw new Error(`${basename(fileOf(address))} has no small copy`);
      return { url, picture: { file: basename(url), kb: Math.round(kbOf(url)), ...(held.has(n) ? { held: 1 as const } : {}), still } };
    }),
  );
  const rest = sheets.filter((s) => !worn.includes(s));
  const { worn: dress, bare } = dressFor({ pages: Object.values(by).flatMap((f) => f.pages) }, [css, ...worn.map((s) => s.css)].join("\n"), rest);
  const own = rest.filter((s) => dress.includes(s) || /data-turn-|data-region="intro/.test(s.css));
  // Beside this file, wherever that is.
  const beside = (file: string) => (urlOf(file) === null ? null : `yard-file:${basename(urlOf(file)!)}`);
  const { forms: written, pages } = onceEach(by, bitAt);
  const data: StoryData = {
    forms: written,
    fills,
    sides: game.stage.bleeds === true,
    bleeds: game.bleeds === true,
    framed: one.framed,
    pictures: pictures.map(({ picture }) => picture),
    drawings,
    bits,
    kind: one.kind,
    turn: one.turn,
    comesMs: one.comesMs,
    sheets: own.map((s) => sheetFor(s, beside)).join(""),
  };
  const first = Object.fromEntries(
    forms.map((form) => {
      const its = by[form]!, page = its.pages[its.at[asName(false, "normal")]![0]!]!;
      return [form, page.waits.map((n): StoryPicture => [pictures[n]!.url, pictures[n]!.picture.kb, ...(held.has(n) ? ([1] as const) : [])] as StoryPicture)];
    }),
  );
  const code = await fileWith(data);
  return { code, first, data, said: `${one.screens} pages, ${pages} drawn, ${pictures.length} pictures${bare.length > 0 ? `; classes that nothing dresses: ${bare.join(" ")}` : ""}` };
}

/** The story's file, whole in itself. */
async function fileWith(data: StoryData): Promise<string> {
  const id = "virtual:yard-early-story";
  const built = await build({
    root: SHELL,
    configFile: false,
    logLevel: "error",
    plugins: [
      {
        name: "yard-early-story",
        resolveId: (x) => (x === id ? `\0${id}` : null),
        load: (x) => (x === `\0${id}` ? `import { comesStory } from ${JSON.stringify(join(SHELL, "src/app/early-story.ts"))};\ncomesStory(${JSON.stringify(data)});` : null),
      },
    ],
    build: { write: false, target: "es2023", modulePreload: false, rolldownOptions: { input: id, output: { format: "iife" } } },
  });
  const [out] = [built].flat() as { readonly output: readonly { readonly type: string; readonly code?: string }[] }[];
  const code = out!.output.find((o) => o.type === "chunk")?.code;
  if (code === undefined) throw new Error("the story before the script has no script");
  return code;
}
