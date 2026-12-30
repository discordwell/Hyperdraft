// What the site answers questions from (`wiki/ask.json`, src/server/ask.py): the wiki's own entries as plain pages, so that both say the
// same. What the wiki holds back stands in `later` by its act. Worked out as it is read, and not as the file loads: the game's pack leads
// here, and its page never reads it.

import type { Address, AnyEntry, Entries } from "../../../packages/wiki/src/entries.ts";
import { allEntries, bare, linksOf } from "../../../packages/wiki/src/entries.ts";
import type { AskFile, AskKind, AskPage, LaterPage } from "../../../packages/wiki/src/registry.ts";
import { questionLine } from "../../../packages/wiki/src/registry.ts";
import { entries } from "./book.ts";
import { TITLE, terms } from "./terms.ts";

const KIND = { c: "card", e: "foe", r: "trophy", t: "term", v: "rule", s: "rule", d: "rule", u: "rule" } as const satisfies Record<string, AskKind>;

/** Every line an entry says, its links still in it. */
function linesOf(x: AnyEntry, e: Entries): readonly string[] {
  switch (x.kind) {
    case "c": return [`${e.say.rarities![x.it.rarity!]}. Let go on: ${x.it.kind.toLowerCase()}.`, ...x.it.tiers.map((t) => `${t.name}, ${t.cost === undefined ? "" : `costs ${t.cost} energy`}: ${t.text.map((side) => side.text).join(" ")}`), ...(x.it.exact ?? [])];
    case "e": return [...x.it.rule.split("\n"), ...(x.it.hint === undefined ? [] : [`What helps: ${x.it.hint}`]), ...(x.it.exact ?? []), ...(x.it.told ?? [])];
    case "r": return [x.it.text, e.say.relicHow![x.it.rarity!]!];
    case "t": return [x.it.plain!, x.it.short, ...(x.it.exact ?? [])];
    case "v": return [...(x.it.says === undefined ? [] : [x.it.says.text]), ...(x.it.text === undefined ? [] : [x.it.text]), ...(x.it.ways ?? []).map((w) => `${w.name}: ${w.asks === undefined ? "" : `${w.asks} `}${w.gives}`), ...(x.it.note === undefined ? [] : [x.it.note])];
    case "s": return [x.it.line, ...(x.it.text ?? [])];
    case "u": return x.it.text;
    case "d": return [x.it.line, ...(x.it.text ?? [])];
  }
}
function pagesIn(e: Entries): { readonly open: readonly AskPage[]; readonly later: readonly LaterPage[] } {
  const open: AskPage[] = [], later: LaterPage[] = [];
  const put = (id: string, kind: AskKind, title: string, lines: readonly string[], asks: readonly string[] | undefined, act = 1): void => {
    const questions = e.asks.filter((a) => a.on === id).map(({ id: q, q: asked, a, also }) => ({ id: q, q: asked, a: bare(a), ...(also === undefined ? {} : { also }) }));
    const page: AskPage = { id, kind, title, text: [...lines.map(bare), ...questions.map(questionLine)].join("\n"), links: [...new Set(lines.flatMap(linksOf))].filter((x) => x !== id), ...(kind === "term" ? { short: bare(e.words.find((w) => `t:${w.id}` === id)!.short) } : {}), ...(asks === undefined ? {} : { asks }), ...(questions.length === 0 ? {} : { questions }) };
    if (act > 1) later.push({ ...page, act });
    else open.push(page);
  };
  // What only an older run is told is told to nobody who asks from the street.
  for (const x of allEntries(e)) if (x.it.waits?.unsaid !== true) put(x.to, KIND[x.kind], x.it.name, linesOf(x, e), x.it.asks, x.it.waits?.act);
  const steps = [...e.how!.turn, ...e.how!.hard!, ...e.how!.run!];
  put("u:how" satisfies Address, "rule", "How it goes", steps.map((s) => `${s.head}: ${s.text}`), undefined);
  put("u:ways", "rule", "Ways to win", e.plans.map((p) => `${p.name}: ${p.text.join(" ")}`), ["hints", "strategy", "tips"]);
  put("u:mistakes", "rule", "What one gets wrong at first", e.mistakes.map((m) => `${m.head} ${m.text}`), ["beginner", "advice"]);
  return { open, later };
}

let made: ReturnType<typeof pagesIn> | null = null;
const pages = (): ReturnType<typeof pagesIn> => (made ??= pagesIn(entries()));

export const ask: AskFile = { v: 1, game: terms.game, title: TITLE, relic: ["thing to wear", "things to wear"], build: "1", get pages() { return pages().open; }, get later() { return pages().later; } };
