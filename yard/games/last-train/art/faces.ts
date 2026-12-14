/// <reference lib="dom" />
// The words of every card face, measured in the game's own fonts (early slice, verifier r1 finding 1), for the client's
// face sizes test (client/test/faces.test.tsx): each card's rules text at every tier a run reaches, its height at the
// shell's least text size (11 px) in a text box of each width the client draws a face at, with the picture window
// whole (line box 1.22) and cut (1.15), as the shell's Card sets them; and its title's width at 10 px, which the test
// scales. The text is wrapped as the Card wraps it: each keyword the client's words mark in small caps.
//
// The fonts are the served build's (a page of the game, `--url`), measured in one browser (the machine's browser slot,
// `slots.browsers`). Run from yard/ whenever a card's words or the client's face sizes change:
//
//   pnpm yard play --game last-train --build --port 0     serve the build, then
//   node games/last-train/art/faces.ts --url <its address>

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

/** The file this tool writes. */
export const FACES_FILE = join(import.meta.dirname, "..", "client", "test", "faces.json");

/**
 * The keywords the client's words mark in small caps (client/words.tsx `KEYWORDS`; Node reads no .tsx, so they are
 * listed here, and the test holds the list to the client's).
 */
export const KEYWORD_WORDS = ["Block", "Heat", "Drag", "Cinder", "Strength", "flatcar", "couple", "highball", "whistle"] as const;

/** The face widths measured: the client's (hand, drawer, crate, reward, shed) at the grid's sizes, and the template's old ones. */
export const WIDTHS = [96, 104, 111, 120, 126, 128, 134, 141, 149, 150, 167, 188] as const;

/** A face's padding, as the shell's Card draws it: a narrow face (under 136) 5 px, a wider 7. */
export const padOf = (w: number): number => (w < 136 ? 5 : 7);

export type FaceWords = {
  readonly card: string;
  readonly tier: number;
  readonly rarity: string;
  readonly title: string;
  readonly text: string;
  /** The title's width on one line at 10 px. */
  readonly titleAt10: number;
  /** The text's height at 11 px, by face width: with the window whole, and cut. */
  readonly at: Readonly<Record<string, { readonly whole: number; readonly cut: number }>>;
};

/** Every card face a run can deal: its title, rarity and words at each tier. */
export function faceTexts(): { card: string; tier: number; rarity: string; title: string; text: string }[] {
  const top = game.content.tuning.topTier ?? 1;
  const out: { card: string; tier: number; rarity: string; title: string; text: string }[] = [];
  for (const def of Object.values(game.content.cards))
    for (let tier = game.content.tuning.starterTier ?? 0; tier <= top; tier++) out.push({ card: def.id, tier, rarity: def.rarity, title: `${def.name}${tier > 0 ? "+" : ""}`, text: cardTextAt({ game, combat: null }, def, tier) });
  return out;
}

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
    const measured = await page.evaluate(
      ({ faces, widths, keywords }) => {
        const re = new RegExp(`\\b(${keywords.join("|")})s?\\b`, "gi");
        const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
        const host = document.querySelector("[data-region=app]")!;
        const box = document.createElement("div");
        box.style.cssText = "position:absolute;left:0;top:0;visibility:hidden";
        host.appendChild(box);
        const kw = document.createElement("style");
        kw.textContent = ".measure-kw{font-variant-caps:all-small-caps;letter-spacing:0.03em;border-bottom:1px dotted currentColor}";
        document.head.appendChild(kw);
        return faces.map((f) => {
          const html = esc(f.text).replace(re, '<span class="measure-kw">$&</span>');
          const at: Record<string, { whole: number; cut: number }> = {};
          for (const w of widths) {
            const pad = w < 136 ? 5 : 7;
            const read = (line: number): number => {
              const d = document.createElement("div");
              d.className = "card-text";
              d.style.cssText = `width:${w - 2 * pad}px;font-size:11px;line-height:${line};text-align:center`;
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
      },
      { faces, widths: [...WIDTHS], keywords: [...KEYWORD_WORDS] },
    );
    writeFileSync(FACES_FILE, `${JSON.stringify({ keywords: KEYWORD_WORDS, widths: WIDTHS, faces: measured }, null, 1)}\n`);
    console.log(`faces.ts: ${measured.length} faces at ${WIDTHS.length} widths -> ${FACES_FILE}`);
  } finally {
    await browser.close();
  }
}

if (process.argv[1] === import.meta.filename) await main();
