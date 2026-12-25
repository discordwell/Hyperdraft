// The wiki. What it says is not tested, only that it is there.

import { join } from "node:path";
import { expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import { readsStores } from "../../../packages/shell/node/marked.ts";
import { book } from "../content/index.ts";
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
