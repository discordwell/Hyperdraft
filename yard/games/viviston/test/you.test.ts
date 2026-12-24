// A page speaks to the player: you and your, for the ship as well (decided by the lead, 2026-12-24). It had been "we" on a card, "she" in the wiki and "you" on a button, and at a
// signal "she" was also the woman who stood there.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

const ROOT = join(import.meta.dirname, "..");
const under = (dir: string): string[] => readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f)).map((f) => join(dir, f));
/** Every file with sentences that a player reads. */
const FILES = ["client/words.ts", "client/steps/scenes.ts", "client/hold.tsx", "client/face.ts", "client/fight/teach.ts", "client/fight/rules.ts", "client/fight/foretell.ts", "fight/words.ts", "look/grow.tsx", "look/drift.tsx", "look/asked.tsx", "look/dock.tsx", "story/signals.ts", ...under("content"), ...under("wiki")];
/** The texts in a source: what stands in quotes and is a sentence or a name, and in no comment. `job` is a note for whoever makes the part. */
const textsOf = (file: string): string[] => (readFileSync(join(ROOT, file), "utf8").replace(/\bjob: "[^"\n]*"/g, "").match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|\/\/[^\n]*|\/\*[\s\S]*?\*\//g) ?? []).filter((x) => !x.startsWith("/")).map((x) => x.slice(1, -1)).filter((x) => /^[A-Z][a-z]+$|[a-z]{2,} [\w$]/.test(x));
/** People: a woman who comes aboard, and one who stands at a signal. */
const HERSELF = /^As she comes aboard|^On a Cradle she|grabbed without her|she no longer holds/;

test("every sentence a player reads speaks to them: none says we, and none says she of the ship", () => {
  const found = FILES.flatMap((file) => textsOf(file).map((text) => ({ file, text })));
  expect(found.length).toBeGreaterThan(1500);
  expect(found.filter(({ text }) => /\b(?:[Ww]e|[Oo]urs?|[Uu]s|ourselves)\b/.test(text))).toEqual([]);
  expect(found.filter(({ file, text }) => file !== "story/signals.ts" && !HERSELF.test(text) && /\b(?:she|she's|her|hers|herself)\b/i.test(text))).toEqual([]);
});
