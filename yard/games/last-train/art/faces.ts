/// <reference lib="dom" />
// The words of every card, measured on its ticket (client/ticket.tsx) in the game's own letters, for the client's test
// that every card's words stand whole wherever one is drawn (client/test/faces.test.tsx).
//
// What is measured is the letters (`metrics`): each character's width in the rules text, in a marked term, in a part's
// name and in a title, as a share of the type's size. `wordsHigh` and `titleWide` read a card's words by them, a little
// wide, so a card whose words are tuned after the last measure needs no new one (LN381: the probes tune cards while the
// screen is built). `CHECKS` holds that reading to the browser: every card's words as tall as it draws them, at a few
// widths and sizes.
//
// The letters are the served build's own files (a page of the game, `--url`), so the measure is the same on every
// machine; it is taken in one browser (the machine's browser slot, `slots.browsers`). Run from yard/ whenever the
// game's letters or a ticket's look change:
//
//   pnpm yard play --game last-train --build --port 0     serve the build, then
//   node games/last-train/art/faces.ts --url <its address>

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import { cardParts, cardSides, deckLine } from "../client/sides.ts";
import { game } from "../content/index.ts";
import { terms } from "../wiki/terms.ts";

/** The file this tool writes. */
export const FACES_FILE = join(import.meta.dirname, "..", "client", "test", "faces.json");

/** A run of a text, from its first character to just past its last. */
export type Mark = readonly [start: number, end: number];

const COMPILED = compileTerms(terms);

/** What a face marks: each use of a term of the game's, as the shell's Card finds them (`findTerms`). */
export const marksOf = (text: string): readonly Mark[] => findTerms(COMPILED, text).map((h) => [h.start, h.end]);

/** Where the reading is held to the browser: the words' width and their size. The first is a ticket's of a hand of five at 1728 by 934. */
export const CHECKS = [
  { w: 206, px: 15.5 },
  { w: 167, px: 15.5 },
  { w: 132, px: 13.5 },
  { w: 106, px: 10 },
] as const;

/** A ticket's words round their lines (client/cardwords.ts `CARD_CSS`), as shares of their size: a line, what stands over and under each part, and after a part's name; and the line drawn over the first, in px. */
const TICKET = { line: 1.17, above: 0.44 + 0.4, play: 0.42 + 0.48, stub: 2 * 0.56, name: 0.3, rule: 2.5 } as const;

export type FaceWords = {
  readonly card: string;
  readonly tier: number;
  readonly rarity: string;
  readonly title: string;
  readonly text: string;
  readonly marks: readonly Mark[];
};
/** A card as it was measured: its title's width, a share of its size, and its words' height at each of `CHECKS`. */
export type Measured = FaceWords & { readonly titleWide: number; readonly high: readonly number[] };

/** The letters as the tickets draw them: the width of each of `chars`, a share of its size, in each of the four. */
export type FaceMetrics = { readonly chars: string; readonly text: readonly number[]; readonly keyword: readonly number[]; readonly name: readonly number[]; readonly title: readonly number[] };

/** Every card face a run can deal: its title, rarity and words at each tier. */
export function faceTexts(): FaceWords[] {
  const top = game.content.tuning.topTier ?? 1;
  const out: FaceWords[] = [];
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

// ---- the reading ---------------------------------------------------------------------------------------------------

/** What is added to every width: characters are summed where the browser kerns and rounds. */
const SLACK = 0.02;

/** A character's width in a table of `m`, the widest of the table's where the font was not measured at it. */
function advance(m: FaceMetrics, table: readonly number[], ch: string): number {
  const i = m.chars.indexOf(ch);
  return (i >= 0 ? table[i]! : Math.max(...table)) * (1 + SLACK);
}

/**
 * How tall a card's words stand at `px` in `w`, both parts and the room round them: each wrapped as a browser wraps it,
 * at its spaces (a hyphen is taken for no break, which can only add a line), its name before it, over as many lines as it takes, and each mark heavier.
 * Infinity where a word is wider than its line.
 */
export function wordsHigh(m: FaceMetrics, { text, marks }: Pick<FaceWords, "text" | "marks">, w: number, px: number): number {
  const kw = new Array<boolean>(text.length).fill(false);
  for (const [start, end] of marks) kw.fill(true, start, end);
  const sides = cardParts(text);
  const width = w / px;
  const space = advance(m, m.text, " ");
  let lines = 0;
  let at = 0;
  for (const p of sides ?? [{ name: "", mark: "", text }]) {
    let line = -1;
    lines += 1;
    if (p.name !== "") {
      const wide = (name: string): number => [...name].reduce((n, ch) => n + advance(m, m.name, ch), 0);
      for (const word of p.name.toUpperCase().split(" ")) {
        const long = wide(word), on = line < 0 ? long : line + wide(" ") + long;
        if (on > width) lines += 1;
        line = on > width ? long : on;
      }
      line += TICKET.name - space;
    }
    // The deck's sign and the room behind it (Card.tsx `RulesText`).
    if (p.glyph !== undefined) line = 1.44 - space;
    at += p.name.length + p.mark.length;
    for (const word of p.text.trimEnd().split(" ")) {
      let long = 0;
      for (let i = 0; i < word.length; i++) long += advance(m, kw[at + i] === true ? m.keyword : m.text, word[i]!);
      at += word.length + 1;
      if (long > width) return Infinity;
      if (line < 0) line = long;
      else if (line + space + long <= width) line += space + long;
      else {
        lines += 1;
        line = long;
      }
    }
    at += p.text.length - p.text.trimEnd().length - 1;
  }
  return (lines * TICKET.line + roundOf(text)) * px + TICKET.rule;
}

/** The room round a card's parts, a share of its words' size. */
function roundOf(text: string): number {
  const sides = cardSides(text);
  return sides === null ? TICKET.stub : (deckLine(text) === "" ? 0 : TICKET.above) + TICKET.play + (sides.length > 1 ? TICKET.stub : 0);
}

/** The lines a card's words take, both parts together, that stand `high` at `px`. */
export const linesOf = (text: string, high: number, px: number): number => Math.round(((high - TICKET.rule) / px - roundOf(text)) / TICKET.line);

/** A title's width on one line, a share of its size. */
export function titleWide(m: FaceMetrics, title: string): number {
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
    await page.waitForSelector("[data-region=app]", { timeout: 120_000 });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const faces = faceTexts().map((f) => ({ ...f, sides: cardParts(f.text) }));
    const chars = metricChars(faces);
    const measured = await page.evaluate(
      ({ faces, checks, chars }) => {
        const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
        /** A ticket's words with nothing in them, at `px` in `w`. */
        const ticket = document.createElement("div");
        ticket.setAttribute("data-ticket", "");
        ticket.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;--side:0px";
        const words = document.createElement("div");
        words.className = "card-text";
        ticket.appendChild(words);
        document.querySelector("[data-region=app]")!.appendChild(ticket);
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
        const title = (text: string, px: number): number => {
          const t = document.createElement("span");
          t.className = "display";
          t.setAttribute("data-card-name", "");
          t.style.cssText = `position:absolute;font-size:${px}px;white-space:pre`;
          t.textContent = text;
          ticket.appendChild(t);
          const w = t.getBoundingClientRect().width / px;
          t.remove();
          return w;
        };
        const out = faces.map(({ sides, ...f }) => {
          let html = "";
          let from = 0;
          const unnamed = (sides ?? []).filter((s) => s.name === "").length;
          for (const [i, s] of (sides ?? []).entries()) {
            const [name, rest] = [from + s.name.length, from + s.name.length + s.mark.length];
            const sign = s.glyph === undefined ? "" : '<span style="display:inline-block;width:1.1em;height:1.1em;vertical-align:-0.18em;margin-right:0.34em"></span>';
            html += `<div data-side="${s.name === "" ? "above" : i - unnamed}">${sign}<span data-side-name>${run(f, from, name)}</span><span style="font-size:0">${esc(s.mark)}</span>${run(f, rest, rest + s.text.length)}</div>`;
            from = rest + s.text.length;
          }
          words.innerHTML = sides === null ? `<div data-side="one">${run(f, 0, f.text.length)}</div>` : html;
          const high = checks.map(({ w, px }) => {
            words.style.width = `${w}px`;
            words.style.fontSize = `${px}px`;
            return Math.ceil(words.getBoundingClientRect().height * 10) / 10;
          });
          return { ...f, titleWide: Math.ceil(title(f.title, 100) * 1000) / 1000, high };
        });
        // Each character's width: ten of it in a row, set as the faces set it, over ten.
        const each = (wide: (ten: string) => number): number[] => [...chars].map((ch) => Math.round(wide(ch.repeat(10)) * 100) / 1000);
        const inWords = (as: "kw" | "name" | null, side: number) => (ten: string): number => {
          const span = document.createElement("span");
          if (as === "kw") span.className = as;
          if (as === "name") span.setAttribute("data-side-name", "");
          span.style.whiteSpace = "pre";
          span.textContent = ten;
          const part = document.createElement("div");
          part.setAttribute("data-side", String(side));
          part.appendChild(span);
          words.replaceChildren(part);
          words.style.cssText = "width:max-content;font-size:100px";
          return span.getBoundingClientRect().width / 100;
        };
        // The stub's words are a little heavier than the painting's.
        const wider = (a: number[], b: number[]): number[] => a.map((x, i) => Math.max(x, b[i]!));
        const metrics = { chars, text: wider(each(inWords(null, 0)), each(inWords(null, 1))), keyword: wider(each(inWords("kw", 0)), each(inWords("kw", 1))), name: wider(each(inWords("name", 0)), each(inWords("name", 1))), title: each((ten) => title(ten, 100)) };
        ticket.remove();
        return { faces: out, metrics };
      },
      { faces, checks: [...CHECKS], chars },
    );
    // A line a face, so that a change to one card is a line of the file's difference.
    writeFileSync(FACES_FILE, `{"checks":${JSON.stringify(CHECKS)},\n"metrics":${JSON.stringify(measured.metrics)},\n"faces":[\n${measured.faces.map((f) => JSON.stringify(f)).join(",\n")}\n]}\n`);
    console.log(`faces.ts: ${measured.faces.length} faces, ${chars.length} characters -> ${FACES_FILE}`);
  } finally {
    await browser.close();
  }
}

if (process.argv[1] === import.meta.filename) await main();
