// What the site answers questions from (`wiki/ask.json`, src/server/ask.py): the wiki's own entries as plain pages, so that both say the
// same. What the wiki holds back stands in `later` by its act, or in `met` by who has to have stood there. Worked out as it is read, and not
// as the file loads: the game's pack leads here, and its page never reads it.

import type { Address, AnyEntry, Entries, Waits } from "../../../packages/wiki/src/entries.ts";
import { allEntries, bare, linksOf } from "../../../packages/wiki/src/entries.ts";
import type { AskFile, AskKind, AskPage, LaterPage, MetPage } from "../../../packages/wiki/src/registry.ts";
import { questionLine } from "../../../packages/wiki/src/registry.ts";
import { entries } from "./book.ts";
import { TITLE, terms } from "./terms.ts";

const KIND = { c: "card", e: "foe", r: "trophy", t: "term", v: "rule", s: "rule", d: "rule", u: "rule" } as const satisfies Record<string, AskKind>;

/** Every line an entry says, its links still in it. What stands behind a press of its own is not among them. */
function linesOf(x: AnyEntry, e: Entries): readonly string[] {
  switch (x.kind) {
    case "c": return [...x.it.tiers.map((t) => `${t.name}: ${t.cost === undefined ? "" : `costs ${t.cost}, ${x.it.kind.toLowerCase()}. `}${t.text.map((side) => side.text).join(" ")}`), ...(x.it.exact ?? [])];
    case "e": return [x.it.rule, ...(x.it.exact ?? [])];
    case "r": return [x.it.text, e.say.relicHow![x.it.rarity!]!];
    case "t": return [x.it.short, ...(x.it.plain === undefined ? [] : [x.it.plain]), ...(x.it.exact ?? [])];
    case "v": return [...(x.it.says === undefined ? [] : [x.it.says.text]), ...(x.it.text === undefined ? [] : [x.it.text]), ...(x.it.ways ?? []).map((w) => `${w.name}: ${w.asks === undefined ? "" : `${w.asks}. `}${w.gives}`), ...(x.it.note === undefined ? [] : [x.it.note])];
    case "s": case "d": return [x.it.line, ...(x.it.text ?? [])];
    case "u": return x.it.text;
  }
}
type Pages = { readonly open: readonly AskPage[]; readonly later: readonly LaterPage[]; readonly met: readonly MetPage[] };
function pagesIn(e: Entries): Pages {
  const open: AskPage[] = [], later: LaterPage[] = [], met: MetPage[] = [];
  const put = (id: string, kind: AskKind, title: string, lines: readonly string[], asks: readonly string[] | undefined, waits?: Waits): void => {
    const questions = e.asks.filter((a) => a.on === id).map(({ id: q, q: asked, a, also }) => ({ id: q, q: asked, a: bare(a), ...(also === undefined ? {} : { also }) })), word = e.words.find((w) => `t:${w.id}` === id);
    const page: AskPage = { id, kind, title, text: [...lines.map(bare), ...questions.map(questionLine)].join("\n"), links: [...new Set(lines.flatMap(linksOf))].filter((x) => x !== id), ...(word === undefined ? {} : { short: bare(word.short) }), ...(asks === undefined ? {} : { asks }), ...(questions.length === 0 ? {} : { questions }) };
    if (waits?.act !== undefined) later.push({ ...page, act: waits.act });
    else if (waits?.met !== undefined) met.push({ ...page, met: waits.met.map((x) => `e:${x}`) });
    else open.push(page);
  };
  for (const x of allEntries(e)) put(x.to, KIND[x.kind], x.it.name, linesOf(x, e), x.it.asks, x.it.waits);
  put("u:how" satisfies Address, "rule", "How it goes", [...e.how!.turn, ...e.how!.hard!, ...e.how!.run!].map((s) => `${s.head}: ${s.text}`), ["how to play", "rules"]);
  put("u:ways", "rule", "Ways to win", e.plans.map((p) => `${p.name}: ${p.text.join(" ")}`), ["hints", "strategy", "tips"]);
  put("u:mistakes", "rule", "What one gets wrong at first", e.mistakes.map((x) => `${x.head} ${x.text}`), ["beginner", "advice"]);
  return { open, later, met };
}

let made: Pages | null = null;
const pages = (): Pages => (made ??= pagesIn(entries()));

export const ask: AskFile = { v: 1, game: terms.game, title: TITLE, relic: ["thing on the lid", "things on the lid"], build: "1", get pages() { return pages().open; }, get later() { return pages().later; }, get met() { return pages().met; } };
