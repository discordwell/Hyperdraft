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
import type { Action, GameState, Observation } from "@yard/core";
import { observe, parseSpendPayload, step } from "@yard/core";
import { legalOf } from "../../src/shared/app/legal.ts";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { REFERENCES, referenceGame, referenceState } from "../../src/shared/hooks/reference.ts";
import { GREEDY, Player } from "../../e2e/policy.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import type { WordCount } from "../../e2e/words.ts";
import { MAX_AT_REST, atRest, countWords } from "../../e2e/words.ts";

const OUT = new URL("../out/shots/v2/", import.meta.url).pathname;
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

/**
 * Every settled screen of three played encounters (screen T1, 2026-12-04): the first case, the wine cellar and Big
 * Sal's office, played from their first turn to their last by sim's greedy player for six turns and then a plain
 * player that moves the case on (stage-play.spec.ts's), counted after every action once the replay has landed.
 */
const PLAYED: readonly { readonly id: "v2-first-turn" | "v2-cellar-open" | "v2-sal"; readonly name: string }[] = [
  { id: "v2-first-turn", name: "the first case" },
  { id: "v2-cellar-open", name: "the wine cellar" },
  { id: "v2-sal", name: "Big Sal's office" },
];

function plain(obs: Observation): { readonly key: string; readonly action: Action } {
  const s = obs.screen;
  if (s.view !== "encounter") throw new Error("not an encounter");
  if (s.pending !== null) return obs.legal[0]!;
  const ends = legalOf(obs, "endTurn").filter((l) => !parseSpendPayload(l.action.payload)!.optionalFirst);
  const best = ends.reduce((a, b) => (parseSpendPayload(b.action.payload)!.spend.length > parseSpendPayload(a.action.payload)!.spend.length ? b : a), ends[0]!);
  const keep = new Set<number>(parseSpendPayload(best.action.payload)!.spend);
  const weakest = [...s.enemies].sort((a, b) => a.hp - b.hp)[0]?.uid ?? null;
  const plays = legalOf(obs, "play").filter((l) => !keep.has(l.action.card));
  return plays.find((l) => l.action.target === weakest) ?? plays.find((l) => l.action.target === null) ?? best;
}

type Played = { readonly encounter: string; readonly screens: number; readonly atRest: readonly number[]; readonly max: number; readonly worst: string; readonly long: WordCount["long"] };

/**
 * With the keyboard's keycaps up (screen look 2, defect 8, 2026-12-04): D, X, S, Z and E were drawn as keycaps on every
 * screen once a key was pressed, five one-letter words (the cellar's third turn counted 31; the first case's first
 * screen would count 35), and words.spec had only ever counted a screen a mouse had last touched. A key that does
 * nothing (F2) marks the page keyboard-driven; every reference state, then the look's own game of the cellar by its keys
 * (Snoop's scry among its screens), is counted with the keycaps the keyboard brings.
 */
// The scry is one answer (rules 86-87, BRIEF 5.12): "scry:2,1" keeps the second card revealed, then the first, and
// discards the rest, as the look's three placements did.
const LOOK_CELLAR = ["play:1:e1", "play:6", "scry:2,1", "play:3", "endTurn:8,9", "play:3", "play:8", "play:7:e2", "endTurn:4,10"];

test(`with the keyboard last used: at most ${MAX_AT_REST} words at rest on every reference state and every screen of a played cellar`, async ({ page }) => {
  const over: string[] = [];
  const counts: number[] = [];
  for (const ref of REFERENCES) {
    const errors = await open(page, ref.id, SIZES[0]);
    await page.keyboard.press("F2");
    await expect.poll(() => page.evaluate(() => document.documentElement.getAttribute("data-input"))).toBe("keys");
    const w = await countWords(page);
    counts.push(atRest(w));
    if (atRest(w) > MAX_AT_REST) over.push(`${ref.id}: ${atRest(w)}: ${w.words.screen.join(" ")}`);
    expect(errors, ref.id).toEqual([]);
  }
  const errors = await open(page, "v2-cellar-open", SIZES[0]);
  await hooks(page, (y) => y.clock.release());
  await page.keyboard.press("F2");
  for (const key of ["", ...LOOK_CELLAR]) {
    if (key !== "") {
      const o = await hooks(page, (y) => y.observation());
      const p = o.screen.view === "encounter" ? o.screen.pending : null;
      const k = key.startsWith("scry:") && p?.choice === "scryPlace" ? `scryPlace:${key.slice(5).split(",").map((n) => p.revealed[Number(n) - 1]!.uid).join(",")}` : key;
      const done = await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<{ ok: boolean }> } }).__yard.act(k), k);
      expect(done.ok, key).toBe(true);
      await hooks(page, (y) => y.settle());
    }
    const o = await hooks(page, (y) => y.observation());
    if (o.screen.view !== "encounter") break;
    const w = await countWords(page);
    counts.push(atRest(w));
    if (atRest(w) > MAX_AT_REST) over.push(`the cellar after ${key || "nothing"}: ${atRest(w)}: ${w.words.screen.join(" ")}`);
    expect.soft(w.long, `the cellar after ${key}: blocks of five words or more`).toEqual([]);
  }
  expect(over).toEqual([]);
  expect(counts.length).toBeGreaterThan(REFERENCES.length + 5);
  expect(errors).toEqual([]);
});

/**
 * Every pending choice's screen (screen look 2, defect 3, 2026-12-04): Snoop's scry on the cellar's first turn read 47
 * to 54 words at rest, its two instruction lines untagged as prompts, and no counted encounter had opened a choice, so
 * nothing held a choice's screen to the count. Each choice the rules have is opened here: the scry, a card put on top
 * of the draw pile (Stack the Deck), and cards Exhausted from the hand (Process of Elimination).
 */
const CHOICES: readonly { readonly name: string; readonly fixture: unknown; readonly play?: string; readonly choice: string }[] = [
  { name: "Snoop's scry, the cellar's first turn", fixture: { reference: "v2-cellar-open" }, play: "Snoop", choice: "scryPlace" },
  { name: "Stack the Deck: put two on top of the draw pile", fixture: { example: "client-topdeck", at: "end" }, choice: "topdeck" },
  { name: "Process of Elimination: Exhaust up to two", fixture: { example: "client-exhaust", at: "end" }, choice: "exhaustFromHand" },
];
