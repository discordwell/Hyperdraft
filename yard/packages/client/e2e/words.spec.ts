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
import { observe, step } from "@yard/core";
import { legalOf } from "../src/shared/app/legal.ts";
import type { ReferenceId } from "../src/shared/hooks/reference.ts";
import { REFERENCES, referenceGame, referenceState } from "../src/shared/hooks/reference.ts";
import { GREEDY, Player } from "./policy.ts";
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
  const ends = legalOf(obs, "endTurn").filter((l) => !l.action.optionalFirst);
  const best = ends.reduce((a, b) => (b.action.spend.length > a.action.spend.length ? b : a), ends[0]!);
  const keep = new Set<number>(best.action.spend);
  const weakest = [...s.enemies].sort((a, b) => a.hp - b.hp)[0]?.uid ?? null;
  const plays = legalOf(obs, "play").filter((l) => !keep.has(l.action.card));
  return plays.find((l) => l.action.target === weakest) ?? plays.find((l) => l.action.target === null) ?? best;
}

type Played = { readonly encounter: string; readonly screens: number; readonly atRest: readonly number[]; readonly max: number; readonly worst: string; readonly long: WordCount["long"] };

for (const c of PLAYED) {
  test(`${c.name}, played: at most ${MAX_AT_REST} words at rest on every settled screen`, async ({ page }) => {
    const errors = await open(page, c.id, SIZES[0]);
    await hooks(page, (y) => y.clock.release());
    const game = referenceGame(c.id);
    let state: GameState = referenceState(c.id);
    const player = new Player(game, GREEDY);
    const counts: number[] = [];
    const long: WordCount["long"][number][] = [];
    let worst = "";
    let turn = 0;
    for (let i = 0; i < 200; i++) {
      const obs = observe(game, state);
      if (obs.screen.view !== "encounter") break;
      const w = await countWords(page);
      counts.push(atRest(w));
      long.push(...w.long);
      if (atRest(w) >= Math.max(...counts)) worst = [...w.words.screen, "|", ...w.words.cards].join(" ");
      const pick = turn < 6 ? player.next(state, obs) : plain(obs);
      const r = step(game, state, pick.action, { events: false });
      if (!r.ok) throw new Error(`${pick.key} refused in Node`);
      state = r.state;
      const done = await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<{ ok: boolean }> } }).__yard.act(k), pick.key);
      expect(done.ok, `${c.name}: ${pick.key}`).toBe(true);
      await hooks(page, (y) => y.settle());
      if (pick.action.t === "endTurn") turn++;
    }
    const row: Played = { encounter: c.name, screens: counts.length, atRest: counts, max: Math.max(...counts), worst, long };
    mkdirSync(OUT, { recursive: true });
    const file = `${OUT}words-played.json`;
    const rows: Played[] = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Played[]).filter((x) => x.encounter !== row.encounter) : [];
    writeFileSync(file, `${JSON.stringify([...rows, row], null, 1)}\n`);
    expect(counts.length, `${c.name}: settled screens counted`).toBeGreaterThan(3);
    expect.soft(row.max, `${c.name}: the most words at rest on a settled screen: ${worst}`).toBeLessThanOrEqual(MAX_AT_REST);
    expect.soft(long, `${c.name}: blocks of five words or more`).toEqual([]);
    expect(errors).toEqual([]);
  });
}

/**
 * A new player's first run (screen look 3, defect 2, 2026-12-05): every fixture session leaves the first-run teaching
 * off, so no counted screen had ever shown a margin note, and a real run's very first screen held 56 words with a note
 * over the landlady (49 in Sorkin's Vault, 46 in the Ledger Cage once their notes came due). Here the first case of a
 * new run, as NEW RUN starts it (a run, saved, never finished before), is played to its end; every settled screen is
 * counted, and at each turn's start every legal spend is staged in turn and counted too (a staged spend brought its own
 * notes: the Floor and Hunch, a lost symbol).
 */
test(`a new player's first run: at most ${MAX_AT_REST} words at rest on every settled screen of its first case, every legal spend staged`, async ({ page }) => {
  test.setTimeout(600_000);
  const errors = watchErrors(page);
  await page.setViewportSize(SIZES[0]);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }, { save: true }));
  await hooks(page, (y) => y.settle());
  const over: string[] = [];
  let screens = 0;
  const count = async (at: string) => {
    await page.waitForTimeout(60);
    const w = await countWords(page);
    screens++;
    if (atRest(w) > MAX_AT_REST) over.push(`${at}: ${atRest(w)}: ${[...w.words.screen, "|", ...w.words.cards].join(" ")}`);
    expect.soft(w.long, `${at}: blocks of five words or more`).toEqual([]);
  };
  let turn = 1;
  let startOfTurn = true;
  for (let i = 0; i < 120; i++) {
    const o = await hooks(page, (y) => y.observation());
    if (o.screen.view !== "encounter") break;
    await count(`turn ${turn}, action ${i}`);
    if (startOfTurn && o.screen.pending === null) {
      for (const l of legalOf(o, "endTurn")) {
        if (l.action.spend.length === 0) continue;
        await page.evaluate((u) => (window as unknown as { __yard: { stage(u: readonly number[], f?: boolean): void } }).__yard.stage(u, false), l.action.spend);
        await count(`turn ${turn} staged ${l.key}`);
      }
      await page.evaluate(() => (window as unknown as { __yard: { stage(u: readonly number[]): void } }).__yard.stage([]));
      startOfTurn = false;
    }
    const pick = plain(o);
    const done = await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<{ ok: boolean }> } }).__yard.act(k), pick.key);
    expect(done.ok, pick.key).toBe(true);
    await hooks(page, (y) => y.settle());
    if (pick.action.t === "endTurn") {
      turn++;
      startOfTurn = true;
    }
  }
  expect(screens, "settled screens counted").toBeGreaterThan(5);
  expect(over).toEqual([]);
  expect(errors).toEqual([]);
});

/**
 * Six cards in hand (screen look 3, defect 6, 2026-12-05): the two cases that pour (Two Drunks, Coffee in the Jungle)
 * deal a sixth card, Sneaky Pete, whose type tag read "SKILL · TEMPORARY", and their screens reached 31 and 32 words at
 * rest. Each is played from its first turn by the largest spend and every settled turn start counted at three sizes.
 */
test(`the cases that pour a sixth card: at most ${MAX_AT_REST} words at rest on every turn's start, at three sizes`, async ({ page }) => {
  test.setTimeout(600_000);
  const over: string[] = [];
  let six = 0;
  for (const size of SIZES) {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    for (const id of ["two_drunks_swinging_act1", "coffee_in_the_jungle_act1"]) {
      await page.evaluate((c) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ firstTurn: c }), id);
      await hooks(page, (y) => y.settle());
      for (let turn = 1; turn <= 8; turn++) {
        const o = await hooks(page, (y) => y.observation());
        if (o.screen.view !== "encounter") break;
        if (o.screen.hand.length >= 6) six++;
        await page.waitForTimeout(80);
        const w = await countWords(page);
        if (atRest(w) > MAX_AT_REST) over.push(`${id} turn ${turn} at ${size.width} (${o.screen.hand.length} cards): ${atRest(w)}: ${[...w.words.screen, "|", ...w.words.cards].join(" ")}`);
        const ends = legalOf(o, "endTurn");
        const end = ends.reduce((a, b) => (b.action.spend.length > a.action.spend.length ? b : a));
        await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<{ ok: boolean }> } }).__yard.act(k), end.key);
        await hooks(page, (y) => y.settle());
      }
    }
    expect(errors).toEqual([]);
  }
  expect(six, "turn starts with six cards in hand").toBeGreaterThan(2);
  expect(over).toEqual([]);
});

/**
 * With the keyboard's keycaps up (screen look 2, defect 8, 2026-12-04): D, X, S, Z and E were drawn as keycaps on every
 * screen once a key was pressed, five one-letter words (the cellar's third turn counted 31; the first case's first
 * screen would count 35), and words.spec had only ever counted a screen a mouse had last touched. A key that does
 * nothing (F2) marks the page keyboard-driven; every reference state, then the look's own game of the cellar by its keys
 * (Snoop's scry among its screens), is counted with the keycaps the keyboard brings.
 */
const LOOK_CELLAR = ["play:1:e1", "play:6", "scryPlace:0", "scryPlace:0", "scryPlace:discard", "play:3", "endTurn:8,9", "play:3", "play:8", "play:7:e2", "endTurn:4,10"];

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
      const done = await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<{ ok: boolean }> } }).__yard.act(k), key);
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
 * of the draw pile (Tip-Off), and cards Exhausted from the hand (Process of Elimination).
 */
const CHOICES: readonly { readonly name: string; readonly fixture: unknown; readonly play?: string; readonly choice: string }[] = [
  { name: "Snoop's scry, the cellar's first turn", fixture: { reference: "v2-cellar-open" }, play: "Snoop", choice: "scryPlace" },
  { name: "Tip-Off: put two on top of the draw pile", fixture: { example: "client-topdeck", at: "end" }, choice: "topdeck" },
  { name: "Process of Elimination: Exhaust up to two", fixture: { example: "client-exhaust", at: "end" }, choice: "exhaustFromHand" },
];

for (const c of CHOICES) {
  test(`a pending choice, ${c.name}: at most ${MAX_AT_REST} words at rest, its prompt the one sentence`, async ({ page }) => {
    for (const size of SIZES) {
      const errors = watchErrors(page);
      await page.setViewportSize(size);
      await page.goto("index.html?hooks=1");
      await hooks(page, (y) => y.ready());
      await hooks(page, (y) => y.setSpeed("instant"));
      await page.evaluate((f) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(f), c.fixture);
      await hooks(page, (y) => y.settle());
      if (c.play !== undefined) {
        const key = await page.evaluate((name) => {
          const o = (window as unknown as { __yard: { observation(): Observation } }).__yard.observation();
          if (o.screen.view !== "encounter") return null;
          const h = o.screen.hand.find((x) => x.name === name);
          return o.legal.find((l) => l.action.t === "play" && l.action.card === h?.uid)?.key ?? null;
        }, c.play);
        expect(key, `${c.name}: ${c.play} playable`).not.toBeNull();
        await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), key!);
        await hooks(page, (y) => y.settle());
      }
      const o = await hooks(page, (y) => y.observation());
      expect(o.screen.view === "encounter" ? o.screen.pending?.choice : null, c.name).toBe(c.choice);
      await page.evaluate(() => document.fonts.ready);
      await hooks(page, (y) => y.clock.freeze());
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${OUT}choice-${c.choice}-${size.width}x${size.height}.png` });
      const w = await countWords(page);
      const at = `${c.name} at ${size.width}`;
      expect.soft(atRest(w), `${at}: words at rest (screen ${w.words.screen.length} + cards ${w.words.cards.length}): ${w.words.screen.join(" ")}`).toBeLessThanOrEqual(MAX_AT_REST);
      expect.soft(w.long, `${at}: blocks of five words or more`).toEqual([]);
      // One prompt, the action asked for now (ui-v2 D20), and nothing else in sentences.
      expect.soft(w.words.prompt.length, `${at}: the prompt: ${w.words.prompt.join(" ")}`).toBeGreaterThan(0);
      expect.soft(w.words.prompt.length, `${at}: the prompt: ${w.words.prompt.join(" ")}`).toBeLessThanOrEqual(9);
      expect(errors).toEqual([]);
    }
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
