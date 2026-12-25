// A game's wiki file made ready to be drawn (packages/wiki/src/entries.ts): each entry by its address and by its path, and
// what of it goes together. Made once a file.

import type { Address, AnyEntry, Ask, CardEntry, Course, Entries, FightEntry, FightRow, FoeEntry, Group, HintAt, Kind, Pic, Reached, RelicEntry, SectionId, SignEntry, StopEntry, WordEntry } from "../../../../wiki/src/entries.ts";
import { SECTIONS, allEntries, bare, hintsOf, isOpen, linksOf, pathOf, placeOf, signsOf, wayIn, wayName } from "../../../../wiki/src/entries.ts";
import type { AskHit, Index } from "../../../../wiki/src/find.ts";
import { indexOf } from "../../../../wiki/src/find.ts";
import type { LitThing, Reason } from "../lit-thing.ts";
import { PLAN_PAGE, WHY_PAGE, questionOf } from "../places.ts";

type OfKind<K extends Kind> = Extract<AnyEntry, { readonly kind: K }>["it"];

export type Wiki = {
  readonly e: Entries;
  readonly at: ReadonlyMap<string, AnyEntry>;
  readonly paths: ReadonlyMap<string, Address>;
  /** A word that names a stop of the map ("Shop"), by its address, with that stop's: the stop's page says all of the word's, and what stands there. */
  readonly stopTells: ReadonlyMap<string, Address>;
  readonly fights: ReadonlyMap<string, FightEntry>;
  readonly groups: ReadonlyMap<string, Group>;
  /** The small questions of each address, and each by its id. */
  readonly asksOn: ReadonlyMap<string, readonly Ask[]>;
  readonly asks: ReadonlyMap<string, Ask>;
  /** The hints, each by its place on their page. */
  readonly hints: ReadonlyMap<string, HintAt>;
  /** The signs that have no word, each by its place among them. */
  readonly signs: ReadonlyMap<string, SignEntry>;
  /** The sections this game has something in, in the order of the shelf. */
  readonly sections: readonly SectionId[];
  /** Made as the first letter is typed. */
  index(): Index;
  /** The cards and the relics that use a word. */
  speaking(word: string): { readonly cards: readonly CardEntry[]; readonly relics: readonly RelicEntry[] };
};

const files = new WeakMap<Entries, Wiki>();

export function madeOf(e: Entries): Wiki {
  const had = files.get(e);
  if (had !== undefined) return had;
  const all = allEntries(e);
  const asksOn = new Map<string, Ask[]>();
  for (const a of e.asks) asksOn.set(a.on, [...(asksOn.get(a.on) ?? []), a]);
  const has: Readonly<Record<SectionId, boolean>> = {
    how: e.how !== null, cards: e.cards.length > 0, decks: e.decks.length > 0, foes: e.foes.length > 0, relics: e.relics.length > 0,
    events: e.events.length + e.stops.length > 0, words: e.words.length > 0, hints: e.plans.length + e.mistakes.length > 0, plan: e.sections.plan !== undefined,
  };
  let index: Index | null = null;
  const speaks = new Map<string, { cards: CardEntry[]; relics: RelicEntry[] }>();
  const speak = (id: string) => speaks.get(id) ?? (speaks.set(id, { cards: [], relics: [] }), speaks.get(id)!);
  for (const c of e.cards) for (const w of new Set(c.words ?? [])) speak(w).cards.push(c);
  for (const r of e.relics) for (const w of new Set(r.words ?? [])) speak(w).relics.push(r);
  const same = (name: string): string => name.toLowerCase().replace(/^(the|an?) /, "");
  const names = new Map(e.words.map((x) => [x.id, same(x.name)]));
  const made: Wiki = {
    e,
    at: new Map(all.map((x) => [x.to, x])),
    paths: new Map(all.map((x) => [pathOf(x.to), x.to])),
    stopTells: new Map(e.stops.flatMap((s) => (s.word !== undefined && names.get(s.word) === same(s.name) ? [[`t:${s.word}`, `s:${s.id}`] as const] : []))),
    fights: new Map(e.fights.map((f) => [f.id, f])),
    groups: new Map(e.groups.map((g) => [g.id, g])),
    asksOn,
    asks: new Map(e.asks.map((a) => [a.id, a])),
    hints: new Map(hintsOf(e).map((h) => [h.to, h])),
    signs: new Map(signsOf(e).map((s) => [s.to, s.of])),
    sections: SECTIONS.filter((s) => has[s]),
    index: () => (index ??= indexOf(e)),
    speaking: (word) => speaks.get(word) ?? { cards: [], relics: [] },
  };
  files.set(e, made);
  return made;
}

/** Its name with what tells it from another of the same name (entries.ts `beside`): "Lord Alabaster, The Collection". */
export const nameOf = (x: { readonly name: string; readonly beside?: string }): string => (x.beside === undefined ? x.name : `${x.name}, ${x.beside}`);

/** The entry of one kind with this id. */
export const entry = <K extends Kind>(w: Wiki, kind: K, id: string): OfKind<K> | null => (w.at.get(`${kind}:${id}`)?.it as OfKind<K> | undefined) ?? null;

// ---- the sections ----------------------------------------------------------------------------------------------------

/** What a section is called where the game has no name of its own for it, on the shelf and over its page. */
const NAMES: Readonly<Record<SectionId, readonly [tab: string, head: string]>> = {
  how: ["How to play", "How to play"], cards: ["Cards", "Cards"], decks: ["Decks", "Decks"], foes: ["Foes", "Foes"], relics: ["Relics", "Relics"],
  events: ["Events", "Events"], words: ["Words", "Words and signs"], hints: ["Hints", "Hints"], plan: ["Plan", "Plan a run"],
};
export const headOf = (w: Wiki, s: SectionId): string => w.e.sections[s]?.name ?? NAMES[s][1];
export const tabOf = (w: Wiki, s: SectionId): string => w.e.sections[s]?.short ?? w.e.sections[s]?.name ?? NAMES[s][0];

// ---- places ----------------------------------------------------------------------------------------------------------

/** A place in the wiki: what its state's last page says (wiki/store.ts), read. */
export type Place =
  | { readonly on: "table" }
  | { readonly on: "now" }
  | { readonly on: "entry"; readonly to: Address; readonly ask: string | null; /** The one of its ways that is told before the others (entries.ts `wayAt`). */ readonly way: string | null }
  | { readonly on: "section"; readonly id: SectionId; readonly query: URLSearchParams }
  | { readonly on: "side"; readonly cards: readonly string[] }
  | { readonly on: "question"; readonly q: string }
  | { readonly on: "why" }
  | { readonly on: "nothing" };

/**
 * Where a page stands now that another entry says as well: a page of the game's own that has moved (entries.ts `moved`), and
 * a word that names a stop. Any other as it is. Regression (2026-12-24): of an Unknown stop the map led to the word, which
 * says that one does not know what it is, and the events that can stand there were on another page.
 */
export function nowAt<P extends string | null>(w: Wiki, page: P): P | string {
  if (page === null) return page;
  const at = w.at.has(page) ? page : ((w.e.moved as Readonly<Record<string, string>> | undefined)?.[page] ?? page);
  return w.stopTells.get(at) ?? at;
}

/** The place where what stands on the page the player was on is gathered to be read. */
export const NOW = "/now";
const SIDE = "/side/";
/** The place where these cards lie side by side. */
export const sideOf = (cards: readonly string[]): string => `${SIDE}${cards.map((id) => pathOf(`c:${id}`).slice("/cards/".length)).join(",")}`;

export function placeFrom(w: Wiki, asked: string | null): Place {
  const page = nowAt(w, asked);
  if (page === null) return { on: "table" };
  if (page === WHY_PAGE) return { on: "why" };
  if (page === PLAN_PAGE) return { on: "section", id: "plan", query: new URLSearchParams() };
  const q = questionOf(page);
  if (q !== null) return { on: "question", q };
  const { to, way } = wayIn(page);
  if (w.at.has(to)) return { on: "entry", to: to as Address, ask: null, way };
  const [path = "", query = ""] = page.split("?");
  const with_ = new URLSearchParams(query);
  if (path === NOW) return { on: "now" };
  if (path.startsWith(SIDE)) return { on: "side", cards: path.slice(SIDE.length).split(",").map((s) => w.paths.get(`/cards/${s}`)?.slice(2)).filter((id) => id !== undefined) };
  const at = placeOf(path, w.paths);
  if (at === null) return { on: "nothing" };
  return "to" in at ? { on: "entry", to: nowAt(w, at.to) as Address, ask: with_.get("ask"), way: with_.get("way") } : { on: "section", id: at.section, query: with_ };
}

/** The address of a place behind the game's own: what a link carries, and what "Copy its address" copies. */
export function addressOf(w: Wiki, asked: string | null): string {
  const page = nowAt(w, asked);
  if (page === null) return "#/how";
  if (page === PLAN_PAGE) return "#/plan";
  const { to } = wayIn(page);
  return `#${w.at.has(to) ? `${pathOf(to as Address)}${page.slice(to.length)}` : page.startsWith("/") ? page : "/how"}`;
}

/** The section a place stands in, for the shelf. */
export function sectionOf(w: Wiki, p: Place): SectionId | null {
  if (p.on === "section") return p.id;
  if (p.on === "side") return "cards";
  if (p.on !== "entry") return null;
  const k = p.to[0] as Kind;
  const s: SectionId = ({ c: "cards", e: "foes", r: "relics", t: "words", v: "events", s: "events", d: "decks", u: "how" } as const)[k];
  return w.sections.includes(s) ? s : null;
}

// ---- pictures --------------------------------------------------------------------------------------------------------

/** The picture of an entry: its own, or the one of what holds it; null where it has none and is a word alone. */
export function picOf(w: Wiki, to: string): Pic | null {
  const x = w.at.get(to);
  if (x === undefined) return null;
  switch (x.kind) {
    case "c": case "e": case "r": return x.to;
    // A word that says what a stop is has the stop's sign.
    case "t": return x.it.sign === undefined ? (w.e.stops.find((s) => s.word === x.it.id)?.pic ?? null) : `glyph:${x.it.sign}`;
    case "s": return x.it.pic ?? null;
    case "d": return x.it.pic ?? null;
    case "v": {
      const kind = w.e.eventKinds.find((k) => k.id === x.it.kind);
      return x.it.pic ?? kind?.pic ?? (kind?.stop === undefined ? null : (entry(w, "s", kind.stop)?.pic ?? null));
    }
    case "u": return x.it.pic ?? null;
  }
}

// ---- foes and their fights -------------------------------------------------------------------------------------------

/** The turns of a foe in a fight, on the difficulty asked for. */
export const courseOf = (r: { readonly regular: Course; readonly hard?: Course }, hard: boolean): Course => (hard ? (r.hard ?? r.regular) : r.regular);

/** The ways a fight can open, the first the one its rows say. */
export const openings = (f: FightEntry): readonly (readonly FightRow[])[] => [f.rows, ...(f.or ?? [])];

/** The fights of an act in the order they are met: the ones a run opens with, the others, the hard ones, the boss. */
const ORDER = { first: 0, plain: 1, hard: 2, boss: 3 } as const;
/**
 * The fights of an act, so that each foe stands once: a fight whose people have all stood before it is left out of the
 * list (its page is the foe's). Who no fight sends stands by themselves at the end.
 */
export function gangsOf(w: Wiki, act: number): readonly { readonly fight: FightEntry | null; readonly foes: readonly { readonly id: string; readonly n: number }[] }[] {
  const met = new Set<string>();
  // Two that share a name and are told apart are two: a boss who fights in three ways stands in the list three times.
  const name = (id: string): string => ((f) => (f === null ? id : f.role === "boss" ? nameOf(f) : f.name))(entry(w, "e", id));
  const out: { fight: FightEntry | null; foes: { id: string; n: number }[] }[] = [];
  for (const f of [...w.e.fights].filter((x) => x.act === act).sort((a, b) => ORDER[a.kind] - ORDER[b.kind])) {
    const rows = openings(f).flat();
    const foes = new Map<string, { id: string; n: number }>();
    for (const way of openings(f)) {
      const here = new Map<string, number>();
      for (const r of way) here.set(name(r.foe), (here.get(name(r.foe)) ?? 0) + 1);
      for (const r of way) foes.set(name(r.foe), { id: foes.get(name(r.foe))?.id ?? r.foe, n: Math.max(foes.get(name(r.foe))?.n ?? 0, here.get(name(r.foe))!) });
    }
    const fresh = rows.some((r) => !met.has(name(r.foe)));
    for (const r of rows) met.add(name(r.foe));
    if (fresh) out.push({ fight: f, foes: [...foes.values()].filter((x) => w.at.has(`e:${x.id}`)) });
  }
  const alone = w.e.foes.filter((f) => f.act === act && !met.has(name(f.id)));
  for (const f of alone) if (!out.some((g) => g.fight === null && g.foes.some((x) => x.id === f.id))) out.push({ fight: null, foes: [{ id: f.id, n: 1 }] });
  return out.filter((g) => g.foes.length > 0);
}

/** The acts that have a foe or an event in them. */
export const actsOf = (w: Wiki): readonly number[] => [...new Set([...w.e.fights.map((f) => f.act), ...w.e.foes.map((f) => f.act)])].sort((a, b) => a - b);
export const actName = (w: Wiki, act: number): string => w.e.say.acts?.[act - 1]?.name ?? `Act ${act}`;
/** What wears off a foe as it is beaten, by the game's word. */
export const healthWord = (w: Wiki): string => w.e.say.health ?? "health";
export const groundOf = (w: Wiki, act: number): Pic | null => w.e.say.acts?.[act - 1]?.ground ?? null;

/** The foes of a foe's act in the order its section shows them, for the way to its neighbours. */
export function neighbours(w: Wiki, f: FoeEntry): { readonly back: string; readonly on: string } | null {
  const ids = gangsOf(w, f.act).flatMap((g) => g.foes.map((x) => x.id));
  const at = ids.indexOf(f.id);
  if (at < 0 || ids.length < 2) return null;
  return { back: ids[(at + ids.length - 1) % ids.length]!, on: ids[(at + 1) % ids.length]! };
}

// ---- what waits ------------------------------------------------------------------------------------------------------

/** What stands behind a press yet: an entry's own reason, or its act's. */
export const shutBy = (x: { readonly waits?: { readonly act?: number; readonly met?: readonly string[]; readonly secret?: true; readonly unsaid?: true } } | null | undefined, at: Reached, opened: ReadonlySet<string>, key: string): "act" | "met" | null => {
  const w = x?.waits;
  if (w === undefined || opened.has(key) || isOpen(w, at) || (w.act !== undefined && w.unsaid !== true && opened.has(`act:${w.act}`))) return null;
  return w.unsaid === true || w.met !== undefined || w.secret === true ? "met" : "act";
};

/** What nobody is told of yet: no list, no search and no link says that it exists. */
export const untold = (x: AnyEntry | undefined, at: Reached): boolean => x?.it.waits?.unsaid === true && !isOpen(x.it.waits, at);

/** The same of a sign: it waits with what it leads to, for its name and its line say what that does. */
export const signTold = (w: Wiki, s: SignEntry, at: Reached, opened: ReadonlySet<string>): boolean => {
  const x = s.to === undefined ? undefined : w.at.get(s.to);
  return !untold(x, at) && shutBy(x?.it, at, opened, s.to ?? "") === null;
};

// ---- two of one name --------------------------------------------------------------------------------------------------

/** What one line says of an entry; of a card, on the level it has. */
export function lineOf(x: AnyEntry, tier = 0): string {
  switch (x.kind) {
    case "c": return (x.it.tiers[tier] ?? x.it.tiers[0]).text.map((s) => bare(s.text)).join(" / ");
    case "e": return x.it.rule;
    case "r": return bare(x.it.text);
    case "t": return x.it.plain ?? bare(x.it.short);
    case "v": return x.it.text !== undefined ? bare(x.it.text) : (x.it.ways ?? []).map(wayName).join(" · ");
    case "s": return x.it.line;
    case "d": return x.it.line;
    case "u": return bare(x.it.text[0] ?? "");
  }
}

/** The first word in which lines that begin alike differ, in each of them; null where they differ from the start on, and tell themselves apart. */
function firstWordOf(lines: readonly string[]): readonly (string | null)[] {
  const all = lines.map((l) => l.split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")));
  const i = all[0]!.findIndex((w, n) => all.some((words) => words[n] !== w));
  return all.map((words) => (i <= 0 ? null : words[i] || null));
}

/**
 * What tells entries of one name apart, said after the name: the act, then what the game says of it (`Entry.beside`), then a
 * foe's health, then the first word in which their lines differ. One whose name no other of `tos` has gets nothing.
 */
export function apartIn(w: Wiki, tos: readonly string[], hard: boolean): ReadonlyMap<string, string> {
  const told = new Map<string, string>();
  const foe = (x: AnyEntry): FoeEntry | null => (x.kind === "e" ? x.it : null);
  const WAYS: readonly ((xs: readonly AnyEntry[]) => readonly (string | null)[])[] = [
    (xs) => xs.map((x) => (x.kind === "e" || x.kind === "v") && x.it.act !== undefined ? `Act ${x.it.act}` : null),
    (xs) => xs.map((x) => x.it.beside ?? null),
    (xs) => xs.map((x) => foe(x)).map((f) => (f === null ? null : `${(hard ? f.health.hard : undefined) ?? f.health.regular} ${healthWord(w)}`)),
    (xs) => firstWordOf(xs.map(lineOf)),
  ];
  const tell = (xs: readonly AnyEntry[], way: number): void => {
    if (xs.length < 2 || way === WAYS.length) return;
    const says = WAYS[way]!(xs), by = new Map<string | null, AnyEntry[]>();
    xs.forEach((x, i) => by.set(says[i]!, [...(by.get(says[i]!) ?? []), x]));
    if (by.size > 1) for (const [say, same] of by) if (say !== null) for (const x of same) told.set(x.to, [told.get(x.to), say].filter((s) => s !== undefined).join(", "));
    for (const same of by.values()) tell(same, way + 1);
  };
  const names = new Map<string, AnyEntry[]>();
  for (const x of once(tos).flatMap((to) => w.at.get(to) ?? [])) names.set(x.it.name.toLowerCase(), [...(names.get(x.it.name.toLowerCase()) ?? []), x]);
  for (const same of names.values()) tell(same, 0);
  return told;
}

// ---- odds and ends ---------------------------------------------------------------------------------------------------

/** Questions with those before the others whose reason stands on the page now. */
export function byReason<T>(all: readonly T[], id: (x: T) => string, reasons: readonly Reason[]): readonly T[] {
  const known = new Set(reasons.map((r) => r.ask));
  return [...all].sort((a, b) => Number(known.has(id(b))) - Number(known.has(id(a))));
}
/** Whether a question that was found may be answered: one about what is still ahead waits with it, unless it was typed as it stands in the wiki. */
export const answersNow = (w: Wiki, { ask, itself }: AskHit, at: Reached, opened: ReadonlySet<string>): boolean => (itself ? !untold(w.at.get(ask.on), at) : shutBy(w.at.get(ask.on)?.it, at, opened, ask.on) === null);

/** The level a card stands on where it is lit: 0 as found. */
export const tierOf = (t: Pick<LitThing, "face">): number => t.face?.tier ?? (t.face?.upgraded === true ? 1 : 0);
/** What it is called on that level. */
export const nameAt = (x: AnyEntry, tier: number): string => (x.kind !== "c" || tier === 0 ? x.it.name : (x.it.tiers[tier]?.name ?? `${x.it.name}+`));

export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/**
 * What a way of an event asks, where a line says it beside what the way gives: a bare price ("50 gold", "a card") after the
 * word that tells it from a gain, which is as bare (a game's lead, 2026-12-24: "30 gold" was what one choice costs and what
 * the next one gives); one that says itself what it is ("Lose 5 health.", "If you kept the key") as it stands.
 */
export const costs = (asks: string): string => (BARE_PRICE.test(bare(asks)) ? `Costs ${asks.replace(/^[A-Z][a-z]*/, (first) => first.toLowerCase())}` : cap(asks));
const BARE_PRICE = /^(?:\d|(?:an?|the|your|all|one|half|every|each|any|some)\b).*[^.!?]$/is;
/** The names of what a text leads to, for what cannot hold a link. */
export const leadsOf = (w: Wiki, text: string): readonly string[] => linksOf(text).map((to) => w.at.get(to)?.it.name ?? "").filter((n) => n !== "");
export const wordsOfCard = (w: Wiki, ids: readonly string[] | undefined): readonly WordEntry[] => (ids ?? []).flatMap((id) => entry(w, "t", id) ?? []);
/** Whether so many cards use a word that it tells none from another: what one plays, where it lies. */
export const everywhere = (w: Wiki, word: string): boolean => w.speaking(word).cards.length > w.e.cards.length * 0.4;
/** The rarities in the order they are met; a game's own after them. */
const RARER = ["starter", "common", "uncommon", "rare", "boss", "special"];
export const rarer = (id: string | undefined): number => (id === undefined ? RARER.length + 1 : RARER.includes(id) ? RARER.indexOf(id) : RARER.length);
/** Each once, in the order they come. */
export const once = <T>(xs: readonly T[]): readonly T[] => [...new Set(xs)];
export const stopOf = (w: Wiki, id: string | undefined): StopEntry | null => (id === undefined ? null : entry(w, "s", id));
/** A share as it is said: "<1", "38". */
export const pct = (x: number): string => (x === 0 ? "0" : x < 0.01 ? "<1" : x > 0.99 && x < 1 ? ">99" : String(Math.round(x * 100)));
