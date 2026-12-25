// The wiki. What it says is not tested, only that it is there; but for the odds that were counted once and are written down.

import { join } from "node:path";
import { expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import { readsStores } from "../../../packages/shell/node/marked.ts";
import { book } from "../content/index.ts";
import { counted } from "../players/odds.ts";
import { BESIDE, LATE } from "../wiki/odds.ts";
import { entries, entryAt, leadsTo, PART_IDS } from "../wiki/pages.ts";
import { QUESTIONS } from "../wiki/questions.ts";

it("every page opens and leads only to pages there are, and every question stands on its page with its answer", { timeout: 120_000 }, async () => {
  readsStores();
  const { other: { wikiPage } } = await loadClientWith<{ readonly wikiPage: (page: string) => string }>(readManifest("viviston"), join(import.meta.dirname, "drawn-wiki.tsx"), undefined);
  /** As it is read: without the tags, and with what stood for a sign. */
  const read = (html: string): string => html.replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
  const pages = new Map(entries().map((e) => [e.id, read(wikiPage(e.id))]));
  const things = [...PART_IDS.map((id) => `c:${id}`), ...Object.keys(book.people).map((id) => `r:${id}`), ...Object.keys(book.foes).map((id) => `e:${id}`), ...Object.keys(book.signals).map((id) => `u:${id}`)];
  expect(things.filter((id) => !pages.has(id)), "no page").toEqual([]);
  for (const [id, said] of pages) expect(said, id).not.toMatch(/undefined|NaN|\[object|[{}]/);
  expect(entries().flatMap((e) => leadsTo(e.text, e.id)).filter((to) => entryAt(to) === undefined), "leads nowhere").toEqual([]);
  expect(Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.filter(({ q, a }) => a === "" || !pages.get(page)?.includes(`${q}${a}`)).map(({ q }) => `${page}: ${q}`)), "no answer").toEqual([]);
});

// The chart of the second act changed, and the figures by which whoever reads the odds decides did not (found 2026-12-25).
// Of eight samples of 250 charts of that act none was more than 4 points off the right figures, and none less than 5.5 off the old ones; its charts take ten times as long as the others'.
it.each([[1, 1000], [2, 250], [3, 1000]] as const)("the odds that were counted are those of today's charts, in act %i", { timeout: 60_000 }, (act, charts) => {
  const { beside, late } = counted(act, charts, 50_000), said = BESIDE[act - 1]!;
  for (let n = 0; n < Math.max(said.length, beside.length); n++) expect(Math.abs((beside[n] ?? 0) - (said[n] ?? 0)), `${n} of its fights near the way in: count again, players/odds.ts`).toBeLessThan(0.05);
  if (late !== null) expect(Math.abs(late - LATE), "a group that stands late: count again, players/odds.ts").toBeLessThan(0.1);
});
