// The screens between fights read by eye (screen R4, 2026-12-05). The owner,
// 2026-12-04 (BRIEF 5.4): "there are way too many words ... I don't want to
// read a bunch of language if I don't have to"; screen look 3 measured the
// board at 253 to 376 words, Study at 152 to 229, the summary at 164. Two whole
// runs are played from the title, one won at 1440 by 900 and one lost at 1024 by
// 768 (the e2e player, every off-duty choice), and every settled screen between
// fights is counted by words.ts's rule: at most its target (RUN_TARGETS) at rest,
// the run bar's words included, a card's and a relic's own words apart. The
// counts go to shots/v2/run-words.json; the first of each screen in a run, and
// the summary, are photographed into shots/v2/r4/.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Difficulty } from "@yard/core";
import { hooks, watchErrors } from "./helpers.ts";
import { COLD_OPEN, Mirror, findSeed } from "./mirror.ts";
import type { Plan } from "./policy.ts";
import type { RunScreenKind } from "./words.ts";
import { countWords, runTarget, runWords } from "./words.ts";

test.describe.configure({ mode: "serial" });

const OUT = new URL("../shots/v2/", import.meta.url).pathname;
const PLAN: Plan = { offDuty: ["fence", "rest", "study", "fence"] };

type Row = { readonly run: string; readonly at: string; readonly screen: string; readonly words: number; readonly target: number; readonly cards: number; readonly rules: number; readonly text: string };
const rows: Row[] = [];

const SHOTS = `${OUT}r4/`;
const shotsTaken = new Set<string>();

/** Counts the settled screen against its target, photographing the first of each kind in a run; returns a line for each screen over it. */
async function count(page: Page, run: string, at: string, kind: RunScreenKind, leads: number): Promise<string | null> {
  await page.waitForTimeout(60);
  const name = `run-${run.replace(" ", "-")}-${kind}`;
  if (!shotsTaken.has(name) || kind === "over") {
    shotsTaken.add(name);
    mkdirSync(SHOTS, { recursive: true });
    await page.screenshot({ path: `${SHOTS}${name}.png` });
  }
  const w = await countWords(page);
  const n = runWords(w);
  const target = runTarget(kind, leads);
  rows.push({ run, at, screen: kind, words: n, target, cards: w.words.cards.length, rules: w.words.rules.length, text: w.words.screen.join(" ") });
  expect.soft(w.clock, `${run} ${at}: no turn number`).toEqual([]);
  return n > target ? `${run} ${at} (${kind}): ${n} > ${target}: ${w.words.screen.join(" ")}` : null;
}

const KINDS: ReadonlySet<string> = new Set(["board", "study", "fence", "reward", "over"]);

/** A whole run from the title: the title and NEW RUN counted, then the seeded run the mirror copies, every screen between fights counted. */
async function wholeRun(page: Page, size: { readonly width: number; readonly height: number }, difficulty: Difficulty, want: "won" | "lost"): Promise<{ readonly over: string[]; readonly kinds: Set<string> }> {
  const label = `${want} ${size.width}`;
  const over: string[] = [];
  const kinds = new Set<string>();
  const note = (line: string | null) => {
    if (line !== null) over.push(line);
  };
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  note(await count(page, label, "title, first launch", "title", 0));
  await page.locator("[data-control=new-run]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "newRun");
  note(await count(page, label, "new run", "newRun", 0));
  await hooks(page, (y) => y.setSpeed("instant"));
  const runSeed = findSeed(difficulty, PLAN, (r) => r.result === want && (want === "lost" || (r.views.has("fence") && r.views.has("study"))));
  await page.evaluate(([s, d, c]) => (window as unknown as { __yard: { load(x: unknown, o: unknown): Promise<void> } }).__yard.load({ newRun: { seed: s, difficulty: d, coldOpen: c } }, { save: true }), [runSeed, difficulty, COLD_OPEN] as const);
  await hooks(page, (y) => y.settle());
  const mirror = Mirror.run(runSeed, difficulty, COLD_OPEN, PLAN);
  for (let i = 0; i < 4000; i++) {
    const o = mirror.obs();
    const view = o.screen.view;
    if (KINDS.has(view) && view !== "over") {
      kinds.add(view);
      const leads = o.screen.view === "board" ? o.screen.leads.length : 0;
      note(await count(page, label, `day ${o.run.day} ${view} (step ${i})`, view as RunScreenKind, leads));
    }
    if (view === "over") break;
    const { key, action } = mirror.next();
    const done = await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<{ ok: boolean }> } }).__yard.act(k), key);
    expect(done.ok, `${label}: ${key}`).toBe(true);
    mirror.apply(action);
    await hooks(page, (y) => y.settle());
  }
  expect(mirror.obs().screen.view, `${label} reached the end of the run`).toBe("over");
  if (want === "lost") {
    await expect(page.locator("body")).toHaveAttribute("data-screen", "room9");
    await page.locator("[data-control=room9-next]").click();
  }
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  kinds.add("over");
  note(await count(page, label, "the summary", "over", 0));
  // The title after a finished run: its account offered, the runs counted.
  await page.reload();
  await hooks(page, (y) => y.ready());
  note(await count(page, label, "title, after the run", "title", 0));
  return { over, kinds };
}

test("a won run at 1440 by 900: every screen between fights within its words", async ({ page }) => {
  test.setTimeout(900_000);
  const errors = watchErrors(page);
  const { over, kinds } = await wholeRun(page, { width: 1440, height: 900 }, "regular", "won");
  for (const k of ["board", "study", "fence", "reward", "over"]) expect(kinds, `the run showed ${k}`).toContain(k);
  expect(over).toEqual([]);
  expect(errors).toEqual([]);
});

test("a lost run at 1024 by 768: every screen between fights within its words", async ({ page }) => {
  test.setTimeout(900_000);
  const errors = watchErrors(page);
  const { over } = await wholeRun(page, { width: 1024, height: 768 }, "regular", "lost");
  expect(over).toEqual([]);
  expect(errors).toEqual([]);
});

test.afterAll(() => {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}run-words.json`, `${JSON.stringify(rows, null, 1)}\n`);
});
