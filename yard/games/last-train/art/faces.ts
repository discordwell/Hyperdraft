/// <reference lib="dom" />
// The words of every card face, measured in the game's own letters (early slice, verifier r1 finding 1), for the client's
// face sizes test (client/test/faces.test.tsx): each card's rules text at every tier a run reaches, its height at the
// shell's least text size (11 px) in a text box of each width the client draws a face at, with the picture window
// whole (line box 1.22) and cut (1.15), as the shell's Card sets them; and its title's width at 10 px, which the test
// scales. The text stands as the Card draws it, under the page's own stylesheet: in its parts, each after its name
// (client/cardwords.ts), and each of the game's terms it says (wiki/terms.ts) marked.
//
// It also measures the letters themselves (`metrics`): each character's advance in the rules text, in a marked term, in
// a part's name and in a title, so a card whose words are tuned after the last measure is read by a conservative estimate
// (`estimateText`, `estimateTitle`) and never fails for want of a measure (the slice's architect, 2026-12-15: the
// probes tune cards while the screen is built, LN381). The test holds the estimate to every face measured here.
//
// The letters are the served build's own files (a page of the game, `--url`), so the measure is the same on every
// machine; it is taken in one browser (the machine's browser slot, `slots.browsers`). Run from yard/ whenever the
// client's face sizes, its letters or a card's look change, and to replace estimates by measures once the words settle:
//
//   pnpm yard play --game last-train --build --port 0     serve the build, then
//   node games/last-train/art/faces.ts --url <its address>

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import { NARROW, cardSides } from "../client/sides.ts";
import { game } from "../content/index.ts";
import { terms } from "../wiki/terms.ts";

/** The file this tool writes. */
export const FACES_FILE = join(import.meta.dirname, "..", "client", "test", "faces.json");

/** A run of a text, from its first character to just past its last. */
export type Mark = readonly [start: number, end: number];

const COMPILED = compileTerms(terms);

/** What a face marks: each use of a term of the game's, as the shell's Card finds them (`findTerms`). */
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
const LINE_AT_11 = { whole: 11 * 1.22, cut: 11 * 1.15 } as const;
/** What stands between two parts of a text at 11 px, and after a part's name (client/cardwords.ts `CARD_CSS`). */
const PART_AT_11 = { between: 2 * 0.25 * 11 + 1.5, name: 0.3 * 11 } as const;

export type FaceWords = {
  readonly card: string;
  readonly tier: number;
  readonly rarity: string;
  readonly title: string;
  readonly text: string;
  /** What was marked when it was measured: a face whose marks have changed since is measured no more. */
  readonly marks: readonly Mark[];
  /** The title's width on one line at 10 px. */
  readonly titleAt10: number;
  /** The text's height at 11 px, by face width: with the window whole, and cut. */
  readonly at: Readonly<Record<string, { readonly whole: number; readonly cut: number }>>;
};

/**
 * The letters as the faces draw them, character by character: the advance of each of `chars` in the rules text at 11 px
 * (`text`), in a marked term (`keyword`) and in a part's name (`name`) at 11 px, and in a title at 10 px (`title`, set in
 * the display face's capitals and its tracking). `text` and `keyword` are a face's up to `NARROW` px; on a wider one a
 * character is at most `wide` times as wide.
 */
export type FaceMetrics = { readonly chars: string; readonly wide: number; readonly text: readonly number[]; readonly keyword: readonly number[]; readonly name: readonly number[]; readonly title: readonly number[] };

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
 * How tall a text stands at 11 px on a face `w` px wide at a tier, the picture's window whole and cut: each of its parts wrapped
 * as a browser wraps it, at its spaces (a hyphen is taken for no break, which can only add a line), its name before it
 * and each of `marks` heavier. Its widest line comes with it: a word wider than the box stands past it.
 */
export function estimateText(m: FaceMetrics, { text, marks, tier }: Pick<FaceWords, "text" | "marks" | "tier">, w: number): { readonly whole: number; readonly cut: number; readonly widest: number } {
  const kw = new Array<boolean>(text.length).fill(false);
  for (const [start, end] of marks) kw.fill(true, start, end);
  const parts = cardSides(text) ?? [{ name: "", mark: "", text }];
  const width = wordsWide(w, tier);
  const wide = w > NARROW ? m.wide : 1;
  const space = advance(m, m.text, " ") * wide;
  let lines = 0;
  let widest = 0;
  let at = 0;
  for (const p of parts) {
    let line = -1;
    if (p.name !== "") {
      line = PART_AT_11.name - space;
      for (const ch of p.name.toUpperCase()) line += advance(m, m.name, ch);
    }
    at += p.name.length + p.mark.length;
    lines += 1;
    for (const word of p.text.trimEnd().split(" ")) {
      let long = 0;
      for (let i = 0; i < word.length; i++) long += advance(m, kw[at + i] === true ? m.keyword : m.text, word[i]!) * wide;
      at += word.length + 1;
      if (line < 0) line = long;
      else if (line + space + long <= width) line += space + long;
      else {
        widest = Math.max(widest, line);
        lines += 1;
        line = long;
      }
    }
    at += p.text.length - p.text.trimEnd().length - 1;
    widest = Math.max(widest, line);
  }
  const between = (parts.length - 1) * PART_AT_11.between;
  return { whole: lines * LINE_AT_11.whole + between, cut: lines * LINE_AT_11.cut + between, widest };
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
    const faces = faceTexts().map((f) => ({ ...f, sides: cardSides(f.text) }));
    const chars = metricChars(faces);
    const measured = await page.evaluate(
      ({ faces, widths, chars, clear, narrow }) => {
        const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
        const host = document.querySelector("[data-region=app]")!;
        const box = document.createElement("div");
        box.style.cssText = "position:absolute;left:0;top:0;visibility:hidden";
        host.appendChild(box);
        /** The text from one character to another, its marks marked. */
        const run = (f: { readonly text: string; readonly marks: readonly (readonly [number, number])[] }, from: number, to: number): string => {
          let html = "";
          let done = from;
          for (const [start, end] of f.marks) {
            if (start < from || end > to) continue;
            html += `${esc(f.text.slice(done, start))}<span class="kw">${esc(f.text.slice(start, end))}</span>`;
            done = end;
          }
          return html + esc(f.text.slice(done, to));
        };
        const out = faces.map(({ sides, ...f }) => {
          let html = "";
          let from = 0;
          for (const s of sides ?? []) {
            const [name, words] = [from + s.name.length, from + s.name.length + s.mark.length];
            html += `<div data-side><span data-side-name>${run(f, from, name)}</span><span style="font-size:0">${esc(s.mark)}</span>${run(f, words, words + s.text.length)}</div>`;
            from = words + s.text.length;
          }
          if (sides === null) html = run(f, 0, f.text.length);
          const at: Record<string, { whole: number; cut: number }> = {};
          for (const w of widths) {
            const pad = w < 136 ? 5 : 7;
            const read = (line: number): number => {
              const card = document.createElement("div");
              card.className = "card";
              card.style.width = `${w}px`;
              const d = document.createElement("div");
              d.className = "card-text";
              d.style.cssText = `width:${w - 2 * pad - (f.tier > 0 ? 2 * clear : 0)}px;font-size:11px;line-height:${line};text-align:center`;
              d.innerHTML = `<div>${html}</div>`;
              card.appendChild(d);
              box.appendChild(card);
              const h = d.getBoundingClientRect().height;
              card.remove();
              return Math.ceil(h * 10) / 10;
            };
            at[String(w)] = { whole: read(1.22), cut: read(1.15) };
          }
          const t = document.createElement("span");
          t.className = "display";
          t.setAttribute("data-card-name", "");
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
        const inText = (as: "kw" | "name" | null, face: number) => () => {
          const holder = document.createElement("div");
          holder.className = "card";
          holder.style.width = `${face}px`;
          const words = document.createElement("div");
          words.className = "card-text";
          words.style.cssText = "position:absolute;font-size:11px;line-height:1.22";
          holder.appendChild(words);
          const span = document.createElement("span");
          if (as === "kw") span.className = as;
          if (as === "name") span.setAttribute("data-side-name", "");
          words.appendChild(span);
          return { holder, span };
        };
        const text = advances(inText(null, narrow));
        const keyword = advances(inText("kw", narrow));
        const name = advances(inText("name", narrow));
        const over = (as: "kw" | null, was: readonly number[]): number => Math.max(...advances(inText(as, narrow + 1)).map((n, i) => (was[i]! > 0 ? n / was[i]! : 1)));
        const wide = Math.ceil(Math.max(over(null, text), over("kw", keyword)) * 1000) / 1000;
        const title = advances(() => {
          const span = document.createElement("span");
          span.className = "display";
          span.setAttribute("data-card-name", "");
          span.style.cssText = "font-size:10px;line-height:1.15";
          return { holder: span, span };
        });
        return { faces: out, metrics: { chars, wide, text, keyword, name, title } };
      },
      { faces, widths: [...WIDTHS], chars, clear: PLUS_CLEAR.side, narrow: NARROW },
    );
    // A line a face, so that a change to one card is a line of the file's difference.
    writeFileSync(FACES_FILE, `{"widths":${JSON.stringify(WIDTHS)},\n"metrics":${JSON.stringify(measured.metrics)},\n"faces":[\n${measured.faces.map((f) => JSON.stringify(f)).join(",\n")}\n]}\n`);
    console.log(`faces.ts: ${measured.faces.length} faces at ${WIDTHS.length} widths, ${chars.length} characters -> ${FACES_FILE}`);
  } finally {
    await browser.close();
  }
}

if (process.argv[1] === import.meta.filename) await main();
