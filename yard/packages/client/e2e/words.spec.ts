// Audit 5.6 items 1 and 2, the measure of the owner's main point (BRIEF 5.4,
// 2026-12-04: "there are way too many words ... I want the combat to be visual.
// I don't want to read a bunch of language if I don't have to", and "I don't
// want a timer"). Each reference state (src/shared/hooks/reference.ts) is
// loaded and its visible words counted by ui-v2 section 6's rule (words.ts):
// at most 30 at rest, a card's rules text reported beside the count, and no
// block of five words or more but a line bubble, card rules text, a prompt or
// an open tooltip. Then a whole scripted encounter is played, and on no turn
// may an element carry `data-turn` or visible text read as a turn or "Heat";
// at its end neither the reward's receipt nor any drawer names a turn's number.
//
// Written at the screen's foundation (notes/screen-c0.notes.md) to fail on the
// old screen; the redraw's steps drive it to green. The counts go to
// shots/v2/words.json and each state's shots to shots/v2/.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ReferenceId } from "../src/shared/hooks/reference.ts";
import { REFERENCES } from "../src/shared/hooks/reference.ts";
import { hooks, watchErrors } from "./helpers.ts";
import type { WordCount } from "./words.ts";
import { MAX_AT_REST, atRest, countWords } from "./words.ts";

const OUT = new URL("../shots/v2/", import.meta.url).pathname;
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
] as const;

/** Loads a reference state, lets every cue land and the art load, and stops the clock so the shot is still. */
async function open(page: Page, id: ReferenceId, size: { readonly width: number; readonly height: number }): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((r) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ reference: r }), id);
  await hooks(page, (y) => y.settle());
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
  await hooks(page, (y) => y.clock.freeze());
  await page.waitForTimeout(250);
  return errors;
}

type Row = { readonly id: ReferenceId; readonly mock: string; readonly atRest: number; readonly screen: number; readonly cards: number; readonly rules: number; readonly line: number; readonly long: WordCount["long"]; readonly clock: WordCount["clock"]; readonly words: WordCount["words"] };

/** Each state's row is merged into words.json as its test ends, so a failure (which restarts the worker) loses none. */
function record(row: Row): void {
  mkdirSync(OUT, { recursive: true });
  const file = `${OUT}words.json`;
  const rows: Row[] = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Row[]).filter((r) => r.id !== row.id) : [];
  rows.push(row);
  rows.sort((a, b) => REFERENCES.findIndex((r) => r.id === a.id) - REFERENCES.findIndex((r) => r.id === b.id));
  writeFileSync(file, `${JSON.stringify(rows, null, 1)}\n`);
}

for (const ref of REFERENCES) {
  test(`${ref.id}: at most ${MAX_AT_REST} words at rest, and no long block of words (${ref.title})`, async ({ page }) => {
    mkdirSync(OUT, { recursive: true });
    let count: WordCount | null = null;
    for (const size of SIZES) {
      const errors = await open(page, ref.id, size);
      await page.screenshot({ path: `${OUT}${ref.id}-${size.width}x${size.height}.png` });
      if (size.width === 1440) count = await countWords(page);
      expect(errors, `${ref.id} at ${size.width}`).toEqual([]);
    }
    const c = count!;
    record({ id: ref.id, mock: ref.mock, atRest: atRest(c), screen: c.words.screen.length, cards: c.words.cards.length, rules: c.words.rules.length, line: c.words.line.length, long: c.long, clock: c.clock, words: c.words });
    expect.soft(atRest(c), `${ref.id}: words at rest (screen ${c.words.screen.length} + cards ${c.words.cards.length}; rules text ${c.words.rules.length} beside): ${c.words.screen.join(" ")}`).toBeLessThanOrEqual(MAX_AT_REST);
    expect.soft(c.long, `${ref.id}: blocks of five words or more`).toEqual([]);
    expect.soft(c.clock, `${ref.id}: a turn number, Heat or data-turn`).toEqual([]);
  });
}

test("no turn number, no Heat and no data-turn on any turn of a whole scripted encounter", async ({ page }) => {
  const errors = await open(page, "v2-first-turn", SIZES[0]);
  const seen: string[] = [];
  for (let turn = 0; turn < 20; turn++) {
    seen.push(...(await countWords(page)).clock);
    const o = await hooks(page, (y) => y.observation());
    if (o.screen.view !== "encounter") break;
    // The press a careless player makes: the end of turn that spends the most.
    const ends = o.legal.filter((l) => l.action.t === "endTurn");
    const end = ends.reduce((a, b) => ((b.action.t === "endTurn" ? b.action.spend.length : 0) > (a.action.t === "endTurn" ? a.action.spend.length : 0) ? b : a));
    await hooks(page, (y) => y.clock.release());
    const r = await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<{ ok: boolean }> } }).__yard.act(k), end.key);
    expect(r.ok).toBe(true);
    await hooks(page, (y) => y.settle());
  }
  expect(seen).toEqual([]);
  // Screen look 1, defect 8: the LOG drawer and the reward's receipt said "Turn 6." and "CLOSED ON TURN 6". Searched as
  // the counter searches the screen, each drawer a player can open and the receipt name no turn's number.
  const TURN_NUMBER = /\bturns?\s*\d+\b/i;
  await hooks(page, (y) => y.settle());
  if ((await page.locator("[data-region=receipt]").count()) > 0) expect(await page.locator("[data-region=receipt]").innerText()).not.toMatch(TURN_NUMBER);
  for (const key of ["l", "c", "k", "d", "x"]) {
    await page.keyboard.press(key);
    const open = page.locator("[role=dialog]");
    if ((await open.count()) === 0) continue;
    expect(await open.first().innerText(), `the drawer on ${key}`).not.toMatch(TURN_NUMBER);
    await page.keyboard.press("Escape");
  }
  expect(errors).toEqual([]);
});
