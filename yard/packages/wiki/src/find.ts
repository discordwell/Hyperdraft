// Finding an entry of a wiki (entries.ts) by what a player types: a name, half of one, a number on a card, what the thing
// looks like, or a whole question. The owner, 2026-12-24: "I like search features."
//
// Every entry is a handful of fields that weigh differently: its name, the words a player has for it, what it looks like,
// what it does, all it says. A question of the game's own is found by how it was asked before, and stands first where a
// question was typed.
//
// Browser-safe: it imports only entries.ts. No lookbehind in a pattern: older Safaris refuse the whole script.

import type { Address, AnyEntry, Ask, Entries, SectionId, Turn } from "./entries.ts";
import { SECTION_OF, allEntries, bare } from "./entries.ts";

/** Words that carry nothing of what is asked. */
const STOP = new Set("a an the and or of to in on at is are was be been am i im me my we you your it its this that these those do does did how what whats why when where which who whom with without for from by as if then than so can could will would should shall may might must have has had get got gets not no there their they them he she his her about into out up down any some all just only please tell show make makes give gives gain gains".split(" "));

/** Words of other games, and of every day, for what these games call otherwise: each leads to the word on its right as well. */
const SAME: Readonly<Record<string, string>> = {
  enemy: "foe", enemies: "foe", monster: "foe", monsters: "foe", opponent: "foe", mob: "foe", artifact: "relic", artifacts: "relic", trinket: "relic", item: "relic", items: "relic", trophy: "relic",
  armor: "block", armour: "block", shield: "block", defense: "block", defence: "block", hp: "health", life: "health", lives: "health", heart: "health", cash: "money", coins: "money", coin: "money", gold: "money", price: "cost",
  mana: "energy", kill: "damage", dmg: "damage", hurt: "damage", attack: "damage", campfire: "rest", heal: "health", healing: "health", merchant: "shop", store: "shop", vendor: "shop", buy: "shop",
  upgraded: "upgrade", smith: "upgrade", improve: "upgrade", trash: "remove", delete: "remove", aoe: "every", everyone: "every", poison: "burn", strength: "damage", elite: "hard", miniboss: "hard",
};

/** A word without its ending: "hits", "hitting" and "hit" are looked for as one. */
export function stem(w: string): string {
  const a = w.length >= 6 && w.endsWith("ies") ? `${w.slice(0, -3)}y` : w;
  for (const end of ["ing", "ed", "es", "s", "e"]) if (a.length >= end.length + 3 && a.endsWith(end)) return a.slice(0, -end.length);
  return a;
}

/** The words and numbers of a text, in lower case, accents left off. */
export const tokens = (s: string): string[] => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").match(/[a-z]+|\d+/g) ?? [];

type Field = { readonly weight: number; readonly words: ReadonlySet<string>; readonly text: string };
export type Doc = { readonly to: Address; readonly entry: AnyEntry; readonly section: SectionId; readonly fields: readonly Field[] };
type AskDoc = { readonly ask: Ask; readonly ways: readonly ReadonlySet<string>[]; readonly answer: ReadonlySet<string> };

/** A wiki made ready to be searched. */
export type Index = { readonly docs: readonly Doc[]; readonly asks: readonly AskDoc[]; readonly rare: Map<string, number> };

const field = (weight: number, ...texts: readonly (string | undefined)[]): Field => {
  const text = texts.filter((t) => t !== undefined && t !== "").map((t) => bare(t!)).join(" ").toLowerCase();
  return { weight, words: new Set(tokens(text).flatMap((t) => [t, stem(t)])), text };
};

const turnSays = (t: Turn): string => `${t.name ?? ""} ${t.signs.map((s) => s.say).join(" ")}`;

function fieldsOf(e: Entries, x: AnyEntry, fights: ReadonlyMap<string, Entries["fights"][number]>, words: ReadonlyMap<string, string>): Field[] {
  const { it } = x;
  const own = [field(10, it.name), field(9, ...(it.asks ?? [])), field(7, it.looks)];
  const named = (ids: readonly string[] | undefined): string => (ids ?? []).map((id) => words.get(id) ?? "").join(" ");
  switch (x.kind) {
    case "c": {
      const c = x.it;
      return [...own, field(3, ...(c.does ?? []), c.rarity, c.kind, e.groups.find((g) => g.id === c.group)?.name, named(c.words)), field(2, ...c.tiers.flatMap((t) => t.text.map((s) => s.text))), field(1, ...(c.exact ?? []))];
    }
    case "e": {
      const f = x.it;
      const in_ = f.fights.map((id) => fights.get(id)).filter((g) => g !== undefined);
      const rows = [...in_.flatMap((g) => g.rows.filter((r) => r.foe === f.id)), ...(f.alone === undefined ? [] : [f.alone])];
      const does = rows.slice(0, 1).flatMap((r) => [...r.regular.turns, ...(r.regular.then?.moves ?? [])]).map(turnSays);
      return [...own, field(3, `act ${f.act}`, f.role, ...in_.map((g) => g.name), it.beside), field(1.5, f.rule, ...does, ...(f.exact ?? []))];
    }
    case "r": return [...own, field(3, x.it.rarity, ...(e.say.relic ?? ["relic", "relics"]), named(x.it.words)), field(2, x.it.text), field(1, ...(x.it.exact ?? []))];
    case "t": return [...own, field(4, x.it.sign), field(2, x.it.plain, x.it.short), field(1, ...(x.it.exact ?? []))];
    case "v": return [...own, field(2, x.it.text, x.it.says?.text, x.it.note, ...(x.it.ways ?? []).flatMap((w) => [w.name, w.asks, w.gives]), e.eventKinds.find((k) => k.id === x.it.kind)?.name)];
    case "s": return [...own, field(3, x.it.line), field(2, ...(x.it.text ?? []))];
    case "d": return [...own, field(3, x.it.line), field(1.5, ...(x.it.text ?? []))];
    case "u": return [...own, field(2, ...x.it.text)];
  }
}

/** Makes a wiki ready to be searched: once, as the file is read. */
export function indexOf(e: Entries): Index {
  const fights = new Map(e.fights.map((f) => [f.id, f]));
  const words = new Map(e.words.map((w) => [w.id, w.name]));
  return {
    docs: allEntries(e).map((entry) => ({ to: entry.to, entry, section: SECTION_OF[entry.kind], fields: fieldsOf(e, entry, fights, words).filter((f) => f.text !== "") })),
    asks: e.asks.map((ask) => ({
      ask,
      ways: [ask.q, ...(ask.also ?? [])].map((s) => new Set(tokens(s).filter((t) => !STOP.has(t)).flatMap((t) => [t, stem(t), SAME[t] ?? t]))),
      answer: new Set(tokens(bare(ask.a)).map(stem)),
    })),
    rare: new Map(),
  };
}

/** Whether one letter apart: "strenght" is a swap and so two apart, which a longer word forgives too. */
function near(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let off = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    // Two letters the wrong way round count as one slip.
    if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; if (++off > 1) return false; continue; }
    if (++off > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return off + (a.length - i) + (b.length - j) <= 1;
}

/** How well a typed word is met by a set of words: 1 as written, less for its ending, another word for it, its beginning, a slip. */
function meets(token: string, words: ReadonlySet<string>): number {
  if (words.has(token)) return 1;
  const s = stem(token);
  if (s.length > 2 && words.has(s)) return 0.95;
  const same = SAME[token] ?? SAME[s];
  if (same !== undefined && (words.has(same) || words.has(stem(same)))) return 0.8;
  if (/\d/.test(token)) return 0;
  if (token.length >= 2) for (const w of words) if (w.startsWith(token)) return 0.7;
  if (token.length >= 5) for (const w of words) if (w.length >= 4 && near(token, w)) return 0.5;
  return 0;
}

/** How telling a word is: one that stands in every entry says little of any. */
function telling(index: Index, token: string): number {
  const had = index.rare.get(token);
  if (had !== undefined) return had;
  let n = 0;
  for (const d of index.docs) if (d.fields.some((f) => f.words.has(token))) n++;
  const t = Math.log(1 + index.docs.length / (1 + n));
  index.rare.set(token, t);
  return t;
}

export type Hit = { readonly doc: Doc; /** With what its name adds. */ readonly sum: number; /** By its words alone. */ readonly base: number };
export type AskHit = { readonly ask: Ask; readonly sum: number };
export type Found = { readonly hits: readonly Hit[]; readonly asks: readonly AskHit[]; /** A question was typed, not a name. */ readonly asked: boolean; readonly words: readonly string[] };

const ASKS = /^(?:why|how|what|can|does|do|is|are|when|where|which|should|will|who|if)\b/i;

/** What a typed line finds, the best first; null where it says nothing to look for. */
export function find(index: Index, line: string): Found | null {
  const all = tokens(line);
  const telling_ = all.filter((t) => !STOP.has(t));
  const words = telling_.length > 0 ? telling_ : all;
  if (words.length === 0) return null;
  const asked = ASKS.test(line.trim()) || all.length >= 4;
  const low = line.trim().toLowerCase();
  const hits: Hit[] = [];
  for (const doc of index.docs) {
    let sum = 0;
    let met = 0;
    for (const t of words) {
      let best = 0;
      for (const f of doc.fields) best = Math.max(best, f.weight * meets(t, f.words));
      if (best > 0) met++;
      sum += best * telling(index, t);
    }
    const name = doc.entry.it.name.toLowerCase();
    // Whoever writes a whole name means it, whatever stands beside it: "goon turn 3".
    const written = tokens(name).every((t) => all.includes(t));
    if (met < Math.ceil(words.length * (asked ? 0.5 : 0.75)) && !(written && met > 0)) continue;
    const whole = 0.5 + (0.5 * met) / words.length;
    const named = name === low ? 200 : name.startsWith(low) ? 60 : name.includes(low) ? 25 : 0;
    const said = low.length > 5 && doc.fields.some((f) => f.text.includes(low)) ? 18 : 0;
    hits.push({ doc, sum: (sum + named + said) * whole, base: sum * whole });
  }
  hits.sort((a, b) => b.sum - a.sum);
  const asks: AskHit[] = [];
  for (const a of index.asks) {
    let best = 0;
    for (const way of a.ways) {
      let n = 0;
      for (const t of words) { const m = meets(t, way); if (m > 0) n += m * (0.6 + telling(index, t) / 6); }
      best = Math.max(best, n / Math.sqrt(words.length * Math.max(words.length, way.size / 2.4)));
    }
    for (const t of words) if (a.answer.has(stem(t))) best += 0.03;
    if (best > 0.42) asks.push({ ask: a.ask, sum: best });
  }
  asks.sort((a, b) => b.sum - a.sum);
  return { hits, asks, asked, words };
}

// ---- what of it is shown ---------------------------------------------------------------------------------------------

/** How many of a section stand in the answer to a name typed. */
const MOST: Readonly<Record<SectionId, number>> = { how: 2, cards: 5, decks: 3, foes: 4, relics: 3, events: 3, words: 4, hints: 0, plan: 0 };

export type FoundGroup = { readonly section: SectionId; readonly hits: readonly Hit[]; /** How many there are in all, where it is worth going to the list of them. */ readonly all?: number };
/** The answer as it is read: small questions and entries by section, in the order the eye goes. */
export type Shown = { readonly asks: readonly AskHit[]; readonly asksFirst: boolean; readonly groups: readonly FoundGroup[]; readonly many: number };

/** What of the found is worth showing: a few of each section, the best section first, and questions first where one was asked. */
export function shownOf(f: Found): Shown {
  const best = Math.max(0, ...f.hits.map((h) => h.base));
  const topAsk = f.asks[0]?.sum ?? 0;
  const asks = f.asks.filter((a) => a.sum > (f.asked ? 0.5 : 0.75) && a.sum > topAsk * 0.72).slice(0, f.asked ? 4 : 2);
  // "What does Drag do" wants the word itself; every other question wants its answer.
  const word = f.asked && f.words.length <= 2 ? f.hits.find((h) => h.doc.section === "words" && f.words.some((t) => stem(tokens(h.doc.entry.it.name).join("")) === stem(t))) : undefined;
  const asksFirst = asks.length > 0 && word === undefined && (f.asked || ((f.hits[0]?.sum ?? 0) < 60 && topAsk > 0.7));
  const by = new Map<SectionId, Hit[]>();
  for (const h of f.hits) by.set(h.doc.section, [...(by.get(h.doc.section) ?? []), h]);
  const groups = [...by].map(([section, hits]) => ({ section, hits: word !== undefined && section === "words" ? [word, ...hits.filter((h) => h !== word)] : hits }))
    .sort((a, b) => (word === undefined ? 0 : Number(b.section === "words") - Number(a.section === "words")) || b.hits[0]!.sum - a.hits[0]!.sum)
    .flatMap(({ section, hits }): FoundGroup[] => {
      const fit = hits.filter((h) => h.sum > best * (f.asked ? 0.3 : 0.16));
      const cut = (fit.length > 0 ? fit : f.asked || (f.hits[0]?.sum ?? 0) > 60 ? [] : hits).slice(0, f.asked ? 2 : MOST[section]);
      return cut.length === 0 ? [] : [{ section, hits: cut, ...(!f.asked && section === "cards" && fit.length > cut.length ? { all: fit.length } : {}) }];
    });
  return { asks, asksFirst, groups, many: asks.length + groups.reduce((n, g) => n + g.hits.length, 0) };
}
