/// <reference lib="dom" />
// The words of every card face, measured in the game's own fonts (early slice, verifier r1 finding 1), for the client's
// face sizes test (client/test/faces.test.tsx): each card's rules text at every tier a run reaches, its height at the
// shell's least text size (11 px) in a text box of each width the client draws a face at, with the picture window
// whole (line box 1.22) and cut (1.15), as the shell's Card sets them; and its title's width at 10 px, which the test
// scales. The text is wrapped as the Card wraps it: each of the game's terms it says (wiki/terms.ts) in small caps.
//
// It also measures the fonts themselves (`metrics`): each character's advance in the rules text, in a marked term's small
// caps and in a title, so a card whose words are tuned after the last measure is read by a conservative estimate
// (`estimateText`, `estimateTitle`) and never fails for want of a measure (the slice's architect, 2026-12-15: the
// probes tune cards while the screen is built, LN381). The test holds the estimate to every face measured here.
//
// The fonts are the served build's (a page of the game, `--url`), measured in one browser (the machine's browser slot,
// `slots.browsers`), on a Mac: the game's faces are its Avenir Next, and anywhere else this measures a fallback. Run from yard/ whenever the client's face sizes or its fonts change, and to replace estimates by
// measures once the words settle:
//
//   pnpm yard play --game last-train --build --port 0     serve the build, then
//   node games/last-train/art/faces.ts --url <its address>

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { terms } from "../wiki/terms.ts";

/** The file this tool writes. */
export const FACES_FILE = join(import.meta.dirname, "..", "client", "test", "faces.json");

/** A run of a text, from its first character to just past its last. */
export type Mark = readonly [start: number, end: number];

const COMPILED = compileTerms(terms);

/** What a face marks in small caps: each use of a term of the game's, as the shell's Card finds them (`findTerms`). */
export const marksOf = (text: string): readonly Mark[] => findTerms(COMPILED, text).map((h) => [h.start, h.end]);

/** The face widths measured: the client's (hand, drawer, crate, reward, shed) at the grid's sizes, and the template's old ones. */
export const WIDTHS = [96, 104, 111, 120, 121, 126, 128, 134, 141, 149, 150, 167, 188] as const;

/** A face's padding, as the shell's Card draws it: a narrow face (under 136) 5 px, a wider 7. */
export const padOf = (w: number): number => (w < 136 ? 5 : 7);

/** What an upgraded face's words keep clear of the line inside its frame (Card.tsx `PLUS_CLEAR`): at each side, and at the foot. */
export const PLUS_CLEAR = { side: 3, foot: 2 } as const;

/** How wide a face's words stand at a tier. */
export const wordsWide = (w: number, tier: number): number => w - 2 * padOf(w) - (tier > 0 ? 2 * PLUS_CLEAR.side : 0);

/** The text's line boxes at 11 px, as the shell's Card sets them: the picture window whole, and cut. */
export const LINE_AT_11 = { whole: 11 * 1.22, cut: 11 * 1.15 } as const;

export type FaceWords = {
  readonly card: string;
  readonly tier: number;
  readonly rarity: string;
  readonly title: string;
  readonly text: string;
  /** What was in small caps when it was measured: a face whose marks have changed since is measured no more. */
  readonly marks: readonly Mark[];
  /** The title's width on one line at 10 px. */
  readonly titleAt10: number;
  /** The text's height at 11 px, by face width: with the window whole, and cut. */
  readonly at: Readonly<Record<string, { readonly whole: number; readonly cut: number }>>;
};

/**
 * The fonts as the faces draw them, character by character: the advance of each of `chars` in the rules text at 11 px
 * (`text`), in a marked term's small caps at 11 px (`keyword`, its letter spacing in it) and in a title at 10 px (`title`,
 * set in the display face's capitals and its tracking).
 */
export type FaceMetrics = { readonly chars: string; readonly text: readonly number[]; readonly keyword: readonly number[]; readonly title: readonly number[] };

/** Every card face a run can deal: its title, rarity and words at each tier. */
export function faceTexts(): Pick<FaceWords, "card" | "tier" | "rarity" | "title" | "text" | "marks">[] {
  const top = game.content.tuning.topTier ?? 1;
  const out: Pick<FaceWords, "card" | "tier" | "rarity" | "title" | "text" | "marks">[] = [];
  for (const def of Object.values(game.content.cards))
    for (let tier = game.content.tuning.starterTier ?? 0; tier <= top; tier++) {
      const text = cardTextAt({ game, combat: null }, def, tier);
      out.push({ card: def.id, tier, rarity: def.rarity, title: `${def.name}${tier > 0 ? "+" : ""}`, text, marks: marksOf(text) });
    }
  return out;
}

/** The characters the fonts are measured at: the printable ASCII, every one the faces use, and the typographer's few. */
export function metricChars(faces: readonly { readonly title: string; readonly text: string }[]): string {
  const set = new Set<string>();
  for (let c = 32; c < 127; c++) set.add(String.fromCharCode(c));
  for (const ch of "‘’“”–—…×•") set.add(ch);
  for (const f of faces) for (const ch of `${f.title}${f.title.toUpperCase()}${f.text}`) set.add(ch);
  return [...set].join("");
}

// ---- the estimate --------------------------------------------------------------------------------------------------

/**
 * What the estimate adds to every advance: it sums characters where the browser kerns and rounds, so it reads each a
 * little wide. The test holds it to every face this tool measured (an estimate under a measure fails there).
 */
export const ESTIMATE_SLACK = 0.04;

/** A character's advance in a table of `m`, the widest of the table's where the font was not measured at it. */
function advance(m: FaceMetrics, table: readonly number[], ch: string): number {
  const i = m.chars.indexOf(ch);
  return (i >= 0 ? table[i]! : Math.max(...table)) * (1 + ESTIMATE_SLACK);
}

/**
 * A text's lines in a box `width` px wide at 11 px, wrapped as a browser wraps it: at its spaces (a hyphen is taken for
 * no break, which can only add a line), each of `marks` in small caps. Its widest
 * line comes with it: a word wider than the box stands past it.
 */
export function estimateText(m: FaceMetrics, text: string, width: number, marks: readonly Mark[]): { readonly lines: number; readonly widest: number } {
  const kw = new Array<boolean>(text.length).fill(false);
  for (const [start, end] of marks) kw.fill(true, start, end);
  const words: number[] = [];
  let at = 0;
  for (const part of text.split(" ")) {
    let w = 0;
    for (let i = 0; i < part.length; i++) w += advance(m, kw[at + i] === true ? m.keyword : m.text, part[i]!);
    words.push(w);
    at += part.length + 1;
  }
  const space = advance(m, m.text, " ");
  let lines = 1;
  let line = -1;
  let widest = 0;
  for (const w of words) {
    if (line < 0) line = w;
    else if (line + space + w <= width) line += space + w;
    else {
      widest = Math.max(widest, line);
      lines += 1;
      line = w;
    }
  }
  return { lines, widest: Math.max(widest, line) };
}

/** A title's width on one line at 10 px, in the display face's capitals. */
export function estimateTitle(m: FaceMetrics, title: string): number {
  let w = 0;
  for (const ch of title.toUpperCase()) w += advance(m, m.title, ch);
  return w;
}

// ---- the measure, in a browser -------------------------------------------------------------------------------------

async function main(): Promise<void> {
  const { values } = parseArgs({ options: { url: { type: "string" } } });
  if (values.url === undefined) throw new Error("faces.ts: --url <a served page of the game> is needed, for its fonts");
  const { launch } = await import("../../../packages/shell/gfx/browser.ts");
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(values.url);
    await page.waitForSelector("[data-region=app]");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const faces = faceTexts();
    const chars = metricChars(faces);
    const measured = await page.evaluate(
      ({ faces, widths, chars, clear }) => {
        const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
        const host = document.querySelector("[data-region=app]")!;
        const box = document.createElement("div");
        box.style.cssText = "position:absolute;left:0;top:0;visibility:hidden";
        host.appendChild(box);
        const kw = document.createElement("style");
        kw.textContent = ".measure-kw{font-variant-caps:all-small-caps;letter-spacing:0.03em;border-bottom:1px dotted currentColor}";
        document.head.appendChild(kw);
        const out = faces.map((f) => {
          let html = "";
          let done = 0;
          for (const [start, end] of f.marks) {
            html += `${esc(f.text.slice(done, start))}<span class="measure-kw">${esc(f.text.slice(start, end))}</span>`;
            done = end;
          }
          html += esc(f.text.slice(done));
          const at: Record<string, { whole: number; cut: number }> = {};
          for (const w of widths) {
            const pad = w < 136 ? 5 : 7;
            const read = (line: number): number => {
              const d = document.createElement("div");
              d.className = "card-text";
              d.style.cssText = `width:${w - 2 * pad - (f.tier > 0 ? 2 * clear : 0)}px;font-size:11px;line-height:${line};text-align:center`;
              d.innerHTML = `<div>${html}</div>`;
              box.appendChild(d);
              const h = d.getBoundingClientRect().height;
              d.remove();
              return Math.ceil(h * 10) / 10;
            };
            at[String(w)] = { whole: read(1.22), cut: read(1.15) };
          }
          const t = document.createElement("span");
          t.className = "display";
          t.style.cssText = "font-size:10px;line-height:1.15;white-space:nowrap";
          t.textContent = f.title;
          box.appendChild(t);
          const titleAt10 = Math.ceil(t.getBoundingClientRect().width * 10) / 10;
          t.remove();
          return { ...f, titleAt10, at };
        });
        // Each character's advance: ten of it in a row, set as the faces set it, over ten. `holder` is what is put on
        // the page, `span` what is measured.
        const advances = (make: () => { readonly holder: HTMLElement; readonly span: HTMLElement }): number[] =>
          [...chars].map((ch) => {
            const { holder, span } = make();
            span.style.whiteSpace = "pre";
            span.textContent = ch.repeat(10);
            box.appendChild(holder);
            const w = span.getBoundingClientRect().width / 10;
            holder.remove();
            return Math.round(w * 1000) / 1000;
          });
        const inText = (cls: string | null) => () => {
          const holder = document.createElement("div");
          holder.className = "card-text";
          holder.style.cssText = "position:absolute;font-size:11px;line-height:1.22";
          const span = document.createElement("span");
          if (cls !== null) span.className = cls;
          holder.appendChild(span);
          return { holder, span };
        };
        const text = advances(inText(null));
        const keyword = advances(inText("measure-kw"));
        const title = advances(() => {
          const span = document.createElement("span");
          span.className = "display";
          span.style.cssText = "font-size:10px;line-height:1.15";
          return { holder: span, span };
        });
        return { faces: out, metrics: { chars, text, keyword, title } };
      },
      { faces, widths: [...WIDTHS], chars, clear: PLUS_CLEAR.side },
    );
    writeFileSync(FACES_FILE, `${JSON.stringify({ widths: WIDTHS, metrics: measured.metrics, faces: measured.faces }, null, 1)}\n`);
    console.log(`faces.ts: ${measured.faces.length} faces at ${WIDTHS.length} widths, ${chars.length} characters -> ${FACES_FILE}`);
  } finally {
    await browser.close();
  }
}

if (process.argv[1] === import.meta.filename) await main();
