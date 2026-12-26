// Finding an entry of a wiki (entries.ts) by what a player types: a name, half of one, a number on a card, what the thing
// looks like, or a whole question. The owner, 2026-12-24: "I like search features."
//
// An entry is a handful of fields that answer unequally well: its name, the ways a player has asked for it, what it looks
// like, the line that says what it is, all it says besides. A question of the game's own is found by all the ways it was
// asked before, by its answer and by the name of what it is about. A hint is found by its own words and by the names of the
// things it is about, and a sign by what it is called, by what it looks like and by what it means. Of all of them it is measured how much of what was typed they
// answer, each word by how telling it is: "card" stands in half of all questions and says little of any. So the two can be
// held against each other, and first stands what answers most of the line, unless the line names a thing outright.
//
// Browser-safe: it imports only entries.ts. No lookbehind in a pattern: older Safaris refuse the whole script.

import type { AnyEntry, Ask, CardEntry, Entries, HintAt, SectionId, SignEntry, Turn } from "./entries.ts";
import { SECTION_OF, allEntries, bare, hintsOf, signsOf, wordOfSign } from "./entries.ts";

/** Words that carry nothing of what is asked. */
const STOP = new Set("a an the and or of to in on at is are was be been am i im me my we you your it its this that these those do does did how what whats why when where which who whom with without for from by as if then than so can could will would should shall may might must have has had get got gets there their they them he she his her about into out any some all just only please tell show mean means meaning meant sign icon symbol here make makes give gives gain gains".split(" "));

/** That something does not happen: told apart from its opposite, and said in many ways. */
const NOT = new Set("not no nothing never none cant cannot wont dont doesnt didnt isnt arent wasnt couldnt wouldnt shouldnt havent hasnt aint unable".split(" "));

/**
 * Words of other games, and of every day, for what these games call otherwise: each leads to the word on its right as well.
 * A game whose words are others gives its own list (`Entries.same`): in a card game attack and damage are two things.
 */
const SAME: Readonly<Record<string, string>> = {
  enemy: "foe", enemies: "foe", monster: "foe", monsters: "foe", opponent: "foe", mob: "foe", artifact: "relic", artifacts: "relic", trinket: "relic", item: "relic", items: "relic", trophy: "relic",
  armor: "block", armour: "block", shield: "block", defense: "block", defence: "block", hp: "health", life: "health", lives: "health", heart: "health", cash: "money", coins: "money", coin: "money", gold: "money", price: "cost",
  mana: "energy", kill: "damage", dmg: "damage", hurt: "damage", attack: "damage", campfire: "rest", heal: "health", healing: "health", merchant: "shop", store: "shop", vendor: "shop", buy: "shop",
  upgraded: "upgrade", smith: "upgrade", improve: "upgrade", trash: "remove", delete: "remove", aoe: "every", everyone: "every", poison: "burn", strength: "damage", elite: "hard", miniboss: "hard",
  chance: "odds", chances: "odds", probability: "odds", likely: "odds", percent: "odds", percentage: "odds",
};

/** Forms of a word that its ending does not tell. */
const ONCE: ReadonlyMap<string, string> = new Map(Object.entries({
  laid: "lay", lain: "lay", lost: "lose", won: "win", took: "take", taken: "take", went: "go", gone: "go", burnt: "burn", broke: "break", broken: "break", built: "build", dealt: "deal", drew: "draw", drawn: "draw",
  fell: "fall", fallen: "fall", held: "hold", kept: "keep", made: "make", paid: "pay", sold: "sell", spent: "spend", stood: "stand", threw: "throw", thrown: "throw", died: "die", dies: "die", dead: "die", ran: "run",
  chose: "choose", chosen: "choose", grew: "grow", grown: "grow", gave: "give", given: "give", struck: "strike", beaten: "beat", lit: "light", bought: "buy", came: "come", saw: "see", seen: "see", found: "find", bit: "bite", bitten: "bite",
  men: "man", women: "woman", people: "person", mice: "mouse", wolves: "wolf", knives: "knife", feet: "foot", teeth: "tooth", oxen: "ox", geese: "goose", better: "good", best: "good", worse: "bad", worst: "bad",
}));

/** A word without its ending: "hits", "hitting" and "hit" are looked for as one. */
export function stem(word: string): string {
  const w = ONCE.get(word) ?? word;
  const a = w.length >= 6 && w.endsWith("ies") ? `${w.slice(0, -3)}y` : w;
  for (const end of ["ing", "ed", "es", "s", "e"]) if (a.length >= end.length + 3 && a.endsWith(end)) return a.slice(0, -end.length);
  return a;
}

/** The words and numbers of a text, in lower case, accents left off. */
export const tokens = (s: string): string[] => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").match(/[a-z]+|\d+/g) ?? [];
const plain = (s: string): string => tokens(s).join(" ");
/** A name without its article, as it is asked for: "what is a hard case" and "what is the boss" want "A hard case" and "The boss". */
const unarticled = (s: string): string => plain(s).replace(/^(?:an?|the) (?=.)/, "");
const noted = (t: string): string => (NOT.has(t) ? "not" : t);

/** What of a line is looked for: its telling words, and whether something does not happen; all of it where it has no other. */
function sought(line: string): readonly string[] {
  const all = tokens(line).map(noted), telling = [...new Set(all.filter((t) => !STOP.has(t)))];
  return telling.some((t) => t !== "not") ? telling : [...new Set(all)];
}

/** What of an event has a name of its own to be found by: a step of a case (`Way.id`). */
const namedWays = (x: AnyEntry | null): readonly { readonly id: string; readonly name: string }[] => (x?.kind !== "v" ? [] : (x.it.ways ?? []).flatMap((w) => (w.id === undefined ? [] : [{ id: w.id, name: w.name }])));
/** Which way of an event a line names, by all the telling words of its name; null: none. */
export function wayNamed(x: AnyEntry | null, line: string): string | null {
  const typed = new Set(tokens(line).map(stem)), said = (name: string): readonly string[] => tokens(name).filter((t) => !STOP.has(t)).map(stem);
  const [best] = namedWays(x).map((w) => ({ id: w.id, exact: plain(w.name) === plain(line), words: said(w.name) })).filter((w) => w.exact || (w.words.length > 0 && w.words.every((t) => typed.has(t)))).sort((a, b) => Number(b.exact) - Number(a.exact) || b.words.length - a.words.length);
  return best?.id ?? null;
}

/** `is`: how much of a typed word it answers that stands in this field, of 1. `looks`: it says what the thing looks like, one way after another with a comma between ("a wing, a feather"), each of them here as `shownAs` has it. */
type Field = { readonly is: number; readonly long: boolean; readonly words: ReadonlySet<string>; readonly text: string; readonly looks?: readonly string[] };
/** One way a thing was asked for: its words, the same with their endings off and by their other names, and what kind of question it is. */
type Said = { readonly own: readonly string[]; readonly words: ReadonlySet<string>; readonly kind: string };
/** The same with each of its words weighed (`tellsOf`), and all of them together: once, for every letter that is typed is held against every way there is. */
type Way = Omit<Said, "own"> & { readonly own: readonly { readonly word: string; readonly stem: string; readonly same: string | undefined; readonly tells: number }[]; readonly tells: number };
/** An entry, or a hint or a sign, which have none (`entry` null). `name`: what it is called; a hint's is its head. `called`: the same as it is asked for (`unarticled`), and `asked` all else it is asked by, so. */
export type Doc = { readonly to: string; readonly entry: AnyEntry | null; readonly name: string; readonly called: string; readonly asked: readonly string[]; readonly section: SectionId; readonly fields: readonly Field[]; readonly ways: readonly Way[] };
/** A sign that has no word. */
const isSign = (d: Pick<Doc, "entry" | "section">): boolean => d.entry === null && d.section === "words";
/** `about`: the names of what the question is about. */
type AskDoc = { readonly ask: Ask; readonly ways: readonly Way[]; readonly answer: ReadonlySet<string>; readonly about: ReadonlySet<string> };

/** A wiki made ready to be searched. */
export type Index = {
  readonly docs: readonly Doc[];
  readonly asks: readonly AskDoc[];
  /** In how many entries, hints and questions a word stands, by the word without its ending; and how many of those there are. A sign that has no word is left out: there may be more of them than of all words. */
  readonly stands: ReadonlyMap<string, number>;
  readonly many: number;
  /** What this game has a word of its own for, by what its players call it: "wagon", "flatcar". */
  readonly called: ReadonlyMap<string, readonly string[]>;
  /** What other games call it, by their word. */
  readonly same: ReadonlyMap<string, string>;
};

/** What kind of answer a question wants: a reason is no number, and "can I" is not "how do I". */
function kindOf(line: string): string {
  const [a = "", b = ""] = tokens(line);
  if (a === "how") return /^(many|much|often|long)$/.test(b) ? "much" : "how";
  if (a === "what" || a === "whats") return b === "if" || b === "happens" ? "if" : "what";
  if (/^(can|could|does|do|is|are|will|should|may|did)$/.test(a)) return "whether";
  return /^(why|when|where|which|who|if)$/.test(a) ? a : "";
}

const withStems = (ts: readonly string[]): ReadonlySet<string> => new Set(ts.flatMap((t) => [t, stem(t)]));
const wayOf = (same: Index["same"]) => (text: string): Said => {
  const own = sought(text);
  return { own, words: withStems(own.flatMap((t) => [t, same.get(t) ?? t])), kind: kindOf(text) };
};
/** From so many letters on, a text says much that nobody asks it for. */
const LONG = 60;
const field = (is: number, ...texts: readonly (string | undefined)[]): Field => {
  const text = texts.filter((t) => t !== undefined && t !== "").map((t) => bare(t!)).join(" ").toLowerCase();
  return { is, long: text.length > LONG, words: withStems(tokens(text).map(noted)), text };
};

/** What is said of a thing that is shown, without its articles and endings: "a flame on the line" and "flame on a line" are one. */
const shownAs = (text: string): readonly string[] => tokens(text).filter((t) => !/^(an?|the)$/.test(t)).map(stem);
/** What a thing looks like. */
const looksField = (text: string | undefined): Field => ({ ...field(IS.looks, text), looks: (text ?? "").split(", ").map((way) => shownAs(way).join(" ")) });
/** Whether a line says how that thing looks and no more: one of the ways it is said, or two and more of its words, which are `words`. */
const saysLooks = (f: Field, way: string, words: readonly string[]): boolean => f.looks !== undefined && (f.looks.includes(way) || (words.length > 1 && words.every((w) => f.words.has(w) || f.words.has(stem(w)))));

const turnSays = (t: Turn): string => `${t.name ?? ""} ${t.signs.map((s) => s.say).join(" ")}`;

/** What stands in its name, in the ways it is asked for, in what it looks like, in the line that says what it is, in what it belongs to, in the rest of its words, and in what only its page says. */
const IS = { name: 1, asks: 0.95, looks: 0.85, line: 0.8, about: 0.6, text: 0.55, exact: 0.4 };

/** The same of a hint: its head, the names of the things it is about, the rest of its words. Typed by its name a thing answers all of the line, and what a hint says of it still stands beside it (`ENTRY.named`). */
const HINT_IS = { head: 0.8, about: 0.7, text: 0.65 };
const signFields = (s: SignEntry): Field[] => [field(IS.name, s.name), looksField(s.looks), field(IS.text, s.line)];
const hintFields = (h: HintAt, names: ReadonlyMap<string, string>): Field[] => [field(HINT_IS.head, h.head), field(HINT_IS.about, ...h.about.map((to) => names.get(to))), field(HINT_IS.text, ...h.text)];

function fieldsOf(e: Entries, x: AnyEntry, fights: ReadonlyMap<string, Entries["fights"][number]>, words: ReadonlyMap<string, string>): Field[] {
  const { it } = x;
  const own = [field(IS.name, it.name), field(IS.asks, ...(it.asks ?? [])), looksField(it.looks)];
  const named = (ids: readonly string[] | undefined): string => (ids ?? []).map((id) => words.get(id) ?? "").join(" ");
  switch (x.kind) {
    case "c": {
      const c = x.it;
      return [...own, field(IS.line, ...c.tiers.flatMap((t) => t.text.map((s) => s.text))), field(IS.about, ...(c.does ?? []), c.rarity, c.kind, e.groups.find((g) => g.id === c.group)?.name, named(c.words)), field(IS.exact, ...(c.exact ?? []))];
    }
    case "e": {
      const f = x.it;
      const in_ = f.fights.map((id) => fights.get(id)).filter((g) => g !== undefined);
      const rows = [...in_.flatMap((g) => g.rows.filter((r) => r.foe === f.id)), ...(f.alone === undefined ? [] : [f.alone])];
      const does = rows.slice(0, 1).flatMap((r) => [...r.regular.turns, ...(r.regular.then?.moves ?? [])]).map(turnSays);
      const aims = (f.aims ?? []).map((a) => field(IS.line, `hits attacks ${e.aims[a] ?? a}`));
      return [...own, field(IS.line, f.rule), ...aims, field(IS.about, `act ${f.act} foe`, f.role, ...in_.map((g) => g.name), it.beside, f.hint), field(IS.exact, ...does, ...(f.exact ?? []))];
    }
    case "r": return [...own, field(IS.line, x.it.text), field(IS.about, x.it.rarity, ...(e.say.relic ?? ["relic", "relics"]), named(x.it.words)), field(IS.exact, ...(x.it.exact ?? []))];
    case "t": return [...own, field(IS.line, x.it.plain, x.it.short), field(IS.about, x.it.sign), field(IS.exact, ...(x.it.exact ?? []))];
    case "v": return [...own, field(IS.line, x.it.text), field(IS.text, x.it.says?.text, x.it.note, ...(x.it.ways ?? []).flatMap((w) => [w.when, w.name, w.asks, w.gives]), e.eventKinds.find((k) => k.id === x.it.kind)?.name)];
    case "s": return [...own, field(IS.line, x.it.line), field(IS.text, ...(x.it.text ?? []))];
    case "d": return [...own, field(IS.line, x.it.line), field(IS.text, ...(x.it.text ?? []))];
    case "u": return [...own, field(IS.line, x.it.text[0]), field(IS.text, ...x.it.text.slice(1))];
  }
}

/** Makes a wiki ready to be searched: once, as the file is read. */
export function indexOf(e: Entries): Index {
  const fights = new Map(e.fights.map((f) => [f.id, f]));
  const words = new Map(e.words.map((w) => [w.id, w.name]));
  const all = allEntries(e), at = new Map(all.map((x) => [x.to, x.it])), names = new Map(all.map((x): [string, string] => [x.to, x.it.name]));
  const said = (fields: readonly Field[]): Field[] => fields.filter((f) => f.text !== "");
  const same = new Map(Object.entries(e.same ?? SAME)), way = wayOf(same);
  // A word is found by its sign as well: what that is called where it stands, and what it looks like.
  const drawn = new Map(e.signs.map((s) => [wordOfSign(e, s), s]));
  const signed = (to: string): Field[] => ((s) => (s === undefined ? [] : signFields(s)))(drawn.get(to as Ask["on"]));
  type Draft = Omit<Doc, "ways" | "called" | "asked"> & { readonly ways: readonly Said[] };
  const docs = [
    ...all.map((entry): Draft => ({ to: entry.to, entry, name: entry.it.name, section: SECTION_OF[entry.kind], fields: said([...fieldsOf(e, entry, fights, words), ...signed(entry.to)]), ways: [...(entry.it.asks ?? []), ...namedWays(entry).map((w) => w.name)].map(way) })),
    ...signsOf(e).map(({ to, of }): Draft => ({ to, entry: null, name: of.name, section: "words", fields: said(signFields(of)), ways: [] })),
    ...hintsOf(e).map((h): Draft => ({ to: h.to, entry: null, name: h.head, section: "hints", fields: said(hintFields(h, names)), ways: [] })),
  ];
  const asks = e.asks.map((ask): Omit<AskDoc, "ways"> & { readonly ways: readonly Said[] } => {
    const on = at.get(ask.on);
    return { ask, ways: [ask.q, ...(ask.also ?? [])].map(way), answer: withStems(tokens(bare(ask.a))), about: withStems([on?.name ?? "", ...(on?.asks ?? [])].flatMap(sought)) };
  });
  const stands = new Map<string, number>();
  const count = (all: Iterable<string>): void => {
    for (const s of new Set([...all].map(stem))) stands.set(s, (stands.get(s) ?? 0) + 1);
  };
  const counted = docs.filter((d) => !isSign(d)), many = counted.length + asks.length;
  for (const d of counted) count(d.fields.flatMap((f) => [...f.words]));
  for (const a of asks) count(a.ways.flatMap((w) => [...w.words]));
  const called = new Map<string, string[]>();
  for (const { kind, it } of all) {
    if (kind !== "t") continue;
    for (const [one, ...more] of (it.asks ?? []).map(tokens)) {
      if (one === undefined || more.length > 0 || STOP.has(one)) continue;
      called.set(stem(one), [...(called.get(stem(one)) ?? []), ...tokens(it.name).filter((t) => !STOP.has(t))]);
    }
  }
  const weighed = ({ own, ...way }: Said): Way => {
    const words = own.map((word) => ({ word, stem: stem(word), same: same.get(word), tells: tellsOf({ stands, many }, word) }));
    return { ...way, own: words, tells: words.reduce((n, w) => n + w.tells, 0) };
  };
  return { docs: docs.map((d) => ({ ...d, called: unarticled(d.name), asked: [...(d.entry?.it.asks ?? []), ...namedWays(d.entry).map((w) => w.name)].map(unarticled), ways: d.ways.map(weighed) })), asks: asks.map((a) => ({ ...a, ways: a.ways.map(weighed) })), stands, many, called, same };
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

/** A typed word, made ready to be held against many: what it may stand for besides, and how telling it is. */
type Typed = { readonly word: string; readonly stem: string; readonly same: readonly string[]; readonly tells: number; /** It stands somewhere in this wiki as it was typed, so it is no slip for another: "clock" is not "block". */ readonly known: boolean };

/** How well a typed word is met by a set of words: 1 as written, less for its ending, another word for it, its beginning, a slip. */
function meets(t: Typed, words: ReadonlySet<string>): number {
  if (words.has(t.word)) return 1;
  if (t.stem.length > 2 && words.has(t.stem)) return 0.95;
  if (t.same.some((s) => words.has(s))) return 0.8;
  if (/\d/.test(t.word) || t.word === "not") return 0;
  if (t.word.length >= 2) for (const w of words) if (w.startsWith(t.word)) return 0.7;
  if (t.word.length >= 5 && !t.known) for (const w of words) if (w.length >= 4 && near(t.word, w)) return 0.5;
  return 0;
}

/** That something does not happen tells half as much as what does, and so does which way a thing goes: an arrow up is no arrow down, and "pick up" is a word of every day. A word nobody here has ever used says next to nothing of which of all this is meant. */
const TELLS = { not: 0.5, up: 0.5, down: 0.5 } as const, UNKNOWN = 0.15;
/** How telling a word is: one that stands everywhere says little of anything. */
const tellsOf = (index: Pick<Index, "stands" | "many">, w: string): number => Math.log(1 + index.many / (1 + (index.stands.get(stem(w)) ?? 0))) * (w === "not" || w === "up" || w === "down" ? TELLS[w] : 1);

function typed(index: Index, word: string): Typed {
  const s = stem(word), same = [index.same.get(word) ?? index.same.get(s), ...(index.called.get(s) ?? [])].filter((x) => x !== undefined);
  const known = (): boolean => {
    for (const w of index.stands.keys()) if (w.startsWith(word) || (word.length >= 5 && w.length >= 4 && near(word, w))) return true;
    return false;
  };
  return { word, stem: s, known: index.stands.has(s), same: [...new Set(same.flatMap((x) => [x, stem(x)]))], tells: tellsOf(index, word) * (index.stands.has(s) || same.length > 0 || known() ? 1 : UNKNOWN) };
}

/** `sum`: what it is sorted by. `exact`: the line is its name, a way it has been asked for before, word for word, or how it looks, in more than a word. */
export type Hit = { readonly doc: Doc; readonly sum: number; /** How much of the line it answers, of 1. */ readonly base: number; readonly exact: boolean; /** It is a thing with a name of its own, and all of that name stands in the line: "does Bailout pay for Unicorn". */ readonly named: boolean };
export type AskHit = { readonly ask: Ask; readonly sum: number; readonly exact: boolean; /** The line is the question as it stands in the wiki. */ readonly itself: boolean };
export type Found = {
  readonly hits: readonly Hit[];
  readonly asks: readonly AskHit[];
  /** A question was typed, not a name. */
  readonly asked: boolean;
  /** Whom it asks for: the answer is one of the foes. */
  readonly who: boolean;
  /** The word whose meaning is asked for, and nothing else. */
  readonly means: string | null;
  /** Whom it asks how to beat, "the town clock", and nothing else; null for "a boss", the game's word for any of them. */
  readonly beats: string | null;
  readonly words: readonly string[];
};

const ASKS = /^(?:why|how|what|can|does|do|is|are|when|where|which|should|will|who|if)\b/i;

/** How much a way of asking loses that has other words besides, and one that wants another kind of answer. */
const OTHER = { words: 0.08, kind: 0.96 } as const;

/** How much of a line a way of asking answers: all of the line's telling words, and none of its own left over. `besides`: how well a word it lacks is met elsewhere. */
function answers(line: readonly Typed[], kind: string, way: Way, besides: (t: Typed) => number = () => 0): number {
  let got = 0;
  let all = 0;
  for (const t of line) {
    all += t.tells;
    got += t.tells * Math.max(meets(t, way.words), besides(t));
  }
  if (got === 0) return 0;
  let used = 0;
  for (const w of way.own) if (line.some((t) => t.word === w.word || t.stem === w.stem || t.same.includes(w.word) || t.same.includes(w.stem) || w.same === t.word)) used += w.tells;
  return (got / all) * (1 - OTHER.words + OTHER.words * (way.tells === 0 ? 0 : used / way.tells)) * (kind !== "" && way.kind !== "" && kind !== way.kind ? OTHER.kind : 1);
}

/**
 * How much of a line a question answers: by the way of asking it that is nearest (`answers`), and by all of them together,
 * where a word counts the more the more of them have it (`full`: from how many on it has most of its weight). A word of its
 * answer and of the name of what it is about counts so much of one in a way.
 */
const ALL = { share: 0.5, full: 1.2, answer: 0.5, about: 0.8, inWay: 0.6 } as const;
function asksFor(line: readonly Typed[], kind: string, a: AskDoc): number {
  const inAnswer = (t: Typed): number => (a.answer.has(t.word) || a.answer.has(t.stem) ? 1 : 0);
  const nearest = Math.max(...a.ways.map((w) => answers(line, kind, w, (t) => ALL.inWay * inAnswer(t))));
  let got = 0;
  let all = 0;
  for (const t of line) {
    const has = a.ways.reduce((n, w) => n + meets(t, w.words), 0) + ALL.answer * inAnswer(t) + ALL.about * meets(t, a.about);
    all += t.tells;
    got += (t.tells * has * (1 + ALL.full)) / (has + ALL.full);
  }
  return all === 0 ? 0 : (1 - ALL.share) * nearest + (ALL.share * got) / all;
}

/** "What does Drag do", "what is drag", "how does Drag work": the word itself is the answer. */
function meansOf(line: string): string | null {
  const m = /^\s*(?:what(?:'s| is| are| does| do)?|how do(?:es)?|explain|define|meaning of)\s+(?:an?\s+|the\s+)?(.+?)(?:\s+(?:sign|icon|symbol))?(?:\s+(?:do|does|mean|means|work|works|for|stand for))?\s*\??\s*$/i.exec(line);
  return m === null ? null : m[1]!;
}

/** "How do I beat the Town Clock", "beat alabaster": his page is the answer, and no question about fights is. */
const BEATS = /^\s*(?:(?:how|what)\s+(?:do|can|should|would)\s+(?:i|you|we)\s+(?:do\s+)?|how\s+to\s+|(?:tips?|help)\s+(?:for|with|against)\s+)?(?:beat|fight|kill|defeat|win\s+against|against|get\s+past|deal\s+with|handle)\s+(?:the\s+|a\s+|an\s+)?(.+?)\s*\??\s*$/i;
const beatsOf = (line: string): string | null => BEATS.exec(line)?.[1] ?? null;

/** Whether the wiki has a word that is this ("a boss", "elites"), and nobody of just that name. */
function anyOf(index: Index, name: string): boolean {
  const is = (n: string): string => sought(n).map(stem).join(" "), it = is(name);
  const called = (d: Doc): boolean => [d.name, ...(d.entry?.it.asks ?? [])].some((n) => is(n) === it);
  return index.docs.some((d) => d.entry?.kind === "t" && called(d)) && !index.docs.some((d) => d.entry?.kind === "e" && is(d.name) === it);
}

/** "Which cards have a key", "cards with Exhaust", "show me all lens cards": what the cards have that are asked for. */
const CARDS_WITH = /^\s*(?:(?:which|what|show(?:\s+me)?|list|find)\s+)?(?:all\s+)?(?:of\s+)?(?:the\s+|my\s+)?cards?\s+(?:(?:that|which)\s+)?(?:do\s+|can\s+)?(?:have|has|got|with|show|shows|use|uses|give|gives|make|makes)\s+(?:an?\s+|the\s+)?(.+?)(?:\s+(?:symbols?|sign|icon|on\s+(?:it|them)))*\s*\??\s*$/i;
const ITS_CARDS = /^\s*(?:(?:which|what|show(?:\s+me)?|list)\s+)?(?:all\s+)?(?:the\s+)?(.+?)\s+cards\s*$/i;

/** The cards that have a word: those that show its sign on their face, where any does, else those whose text uses it. */
export function cardsWith(e: Pick<Entries, "cards">, word: string): readonly CardEntry[] {
  const shown = e.cards.filter((c) => c.face?.includes(word) === true);
  return shown.length > 0 ? shown : e.cards.filter((c) => c.words?.includes(word) === true);
}

/** The word whose cards a line asks for, by its name, by what it is asked for or by what it looks like; null for every other line. */
export function cardsAsked(e: Entries, line: string): string | null {
  const said = (name: string): string => unarticled(name).split(" ").map(stem).join(" ");
  const named = (what: string | undefined): readonly string[] => (what === undefined ? [] : e.words.filter((x) => [x.name, ...(x.asks ?? []), ...(x.looks ?? "").split(", ")].some((n) => n !== "" && said(n) === said(what))).map((x) => x.id));
  // "Key cards" is short for the symbol; "hard cards" would be anything.
  return named(CARDS_WITH.exec(line)?.[1]).find((id) => cardsWith(e, id).length > 0) ?? named(ITS_CARDS.exec(line)?.[1]).find((id) => e.cards.some((c) => c.face?.includes(id) === true)) ?? null;
}

/** "Who is Wheels", "who's the Huntsman": whoever has that name. Null for any other question that asks who. */
const whoOf = (line: string): string | null => ((m) => (m === null ? null : plain(m[1]!)))(/^\s*who(?:\s+is|\s+are|['’]s|s)\s+(?:the\s+|an?\s+)?(.+?)\s*\??\s*$/i.exec(line));

/** What an entry gains by its name: the line is its name, is a way it has been asked for, says how it looks, begins it, stands in it; and by having the line in its text as it stands. One word for how it looks (`look`) may be another's name: "hammer". */
const NAMED = { name: 2, asked: 1.5, looks: 1.2, begins: 0.6, look: 0.3, has: 0.25, says: 0.18 } as const;
/** What is found answers so much of the line at the least. A long text answers so much less of a question by having a word of it. Who does something is a foe, and nothing else to so much; and of two of the name asked after, the foe by a little. */
const LEAST = { asked: 0.3, named: 0.4 } as const, LONG_IS = 0.6, NOT_WHO = 0.6, WHO_IS = 0.05;

/** A sign is answered by its drawing and one line: it answers so much less of a line than an entry, and so much of it at the least, unless the line is its name or asks for a sign. */
const SIGN = { less: 0.7, asked: 0.45, named: 0.4 } as const, ASKS_SIGN = /\b(?:sign|icon|symbol)\b/i;

/** What has a name that is one; a word, a stop or an event is called by words one says for other things as well. */
const HAS_NAME: ReadonlySet<string> = new Set(["c", "d", "e", "r"]);
/** Those of the names that stand whole in a line, without the ones that are only a part of another there: "Octopus Squid" names no Squid. */
const namesIn = (line: string, names: readonly string[]): ReadonlySet<string> => {
  const has = (text: string, name: string): boolean => ` ${text} `.includes(` ${name} `), there = [...new Set(names)].filter((n) => has(line, n));
  return new Set(there.filter((n) => !there.some((m) => m !== n && has(m, n))));
};

/** What a typed line finds, the best first; null where it says nothing to look for. */
export function find(index: Index, line: string): Found | null {
  const words = sought(line);
  if (words.length === 0) return null;
  const all = tokens(line), asked = ASKS.test(line.trim()) || all.length >= 4, kind = kindOf(line), who = kind === "who";
  const low = line.trim().toLowerCase(), whole = plain(line), called = whoOf(line), bareLine = unarticled(line);
  const is = (name: string): boolean => name === bareLine || name === called;
  const looks = words.map((w) => typed(index, w)), tells = looks.reduce((n, t) => n + t.tells, 0);
  // "Two arrows in a circle" has five words and asks nothing, and "what does the flame on a line mean" asks for the sign.
  const means = meansOf(line), way = shownAs(means ?? line), looked = kind === "" || kind === "what";
  const hits: Hit[] = [], whose = namesIn(whole, index.docs.filter((d) => HAS_NAME.has(d.entry?.kind ?? "")).map((d) => d.called));
  for (const doc of index.docs) {
    let sum = 0;
    for (const t of looks) sum += t.tells * Math.max(...doc.fields.map((f) => (asked && f.long ? LONG_IS : 1) * f.is * meets(t, f.words)));
    if (sum === 0) continue;
    const base = Math.max(sum / tells, ...doc.ways.map((w) => IS.asks * answers(looks, kind, w)));
    const name = doc.name.toLowerCase(), isName = is(doc.called), isAsked = doc.asked.some(is);
    // Whoever writes a whole name means it, whatever stands beside it: "goon turn 3".
    const heads = doc.section === "hints", written = !heads && tokens(name).every((t) => all.includes(t));
    const isDrawn = looked && doc.fields.some((f) => saysLooks(f, way.join(" "), words));
    const slight = isSign(doc) && !isName && !isDrawn && !ASKS_SIGN.test(line);
    if (slight && base * SIGN.less < (asked ? SIGN.asked : SIGN.named)) continue;
    if (base < (asked ? LEAST.asked : LEAST.named) && !written) continue;
    // A hint's head is a sentence and no name: a word that stands in it names nothing.
    const named = isName ? NAMED.name : isAsked ? NAMED.asked : isDrawn ? (way.length > 1 ? NAMED.looks : NAMED.look) : heads ? 0 : name.startsWith(low) ? NAMED.begins : name.includes(low) ? NAMED.has : 0;
    const said = low.length > 5 && doc.fields.some((f) => f.text.includes(low)) ? NAMED.says : 0;
    const less = (who && doc.entry?.kind !== "e" && !isName && !isAsked ? NOT_WHO : 1) * (slight ? SIGN.less : 1);
    hits.push({ doc, sum: (base + named + said) * less + (who && doc.entry?.kind === "e" ? WHO_IS : 0), base: base * less, exact: isName || isAsked || (isDrawn && way.length > 1), named: whose.has(doc.called) && HAS_NAME.has(doc.entry?.kind ?? "") });
  }
  hits.sort((a, b) => b.sum - a.sum);
  const asks: AskHit[] = [];
  for (const a of index.asks) {
    const sum = asksFor(looks, kind, a) * (who && !a.ways.some((w) => w.kind === "who") ? NOT_WHO : 1);
    if (sum > LEAST.asked) asks.push({ ask: a.ask, sum, exact: [a.ask.q, ...(a.ask.also ?? [])].some((q) => plain(q) === whole), itself: plain(a.ask.q) === whole });
  }
  asks.sort((a, b) => Number(b.itself) - Number(a.itself) || Number(b.exact) - Number(a.exact) || b.sum - a.sum);
  const beats = beatsOf(line);
  return { hits, asks, asked, who, means, beats: beats === null || anyOf(index, beats) ? null : beats, words };
}

// ---- what of it is shown ---------------------------------------------------------------------------------------------

/** How many of a section stand in the answer to a name typed. */
const MOST: Readonly<Record<SectionId, number>> = { how: 2, cards: 5, decks: 3, foes: 4, relics: 3, events: 3, words: 4, hints: 3, plan: 0 };
/** Of the entries that a question finds, so many of a section; and of the foes, where it asks who. */
const FEW = 2, WHO = 4;

export type FoundGroup = { readonly section: SectionId; readonly hits: readonly Hit[]; /** How many there are in all, where it is worth going to the list of them. */ readonly all?: number };
/** The answer as it is read: small questions and entries by section, in the order the eye goes. */
export type Shown = { readonly asks: readonly AskHit[]; readonly asksFirst: boolean; readonly groups: readonly FoundGroup[]; readonly many: number };

/**
 * A question of the game's own is shown from so much of the line on that it answers (`least`), and where it answers clearly
 * less than the best of them, not (`share`); more of them where a question was typed.
 */
const SHOWS = { asked: { least: 0.36, most: 4 }, named: { least: 0.6, most: 2 }, share: 0.72 } as const;
/** An entry answers so much of the best one at the least to be shown, where a question was typed and where a name was. */
const ENTRY = { asked: 0.7, named: 0.6 } as const;
/** The questions stand first where one was typed and the best of them answers so much of it, or no entry answers so much more of it; where a name was typed, only where one answers that much more than any entry; and where it asks who, where one answers more than any foe. */
const FIRST = { sure: 0.8, less: 1.3, more: 0.3 } as const;

/**
 * What a question after a meaning names: a word by its name; else, where no answer was written for the line itself, a foe by
 * its name before anything else that is called so (a card one gets from him), or a word by another name for it. "Thread" is
 * the foe of that name, and "threads" the word.
 */
function meantBy(f: Found, means: string): Hit | undefined {
  const whole = unarticled(means), said = (name: string): string => stem(unarticled(name).split(" ").join("")), it = said(means);
  const entries = f.hits.filter((h) => h.doc.entry !== null), words = entries.filter((h) => h.doc.section === "words"), written = f.asks[0]?.exact === true;
  const by = (named: (h: Hit) => boolean): Hit | undefined => words.find(named) ?? (written ? undefined : entries.find((h) => h.doc.section === "foes" && named(h)) ?? entries.find(named));
  return by((h) => h.doc.called === whole) ?? by((h) => said(h.doc.name) === it) ?? (written ? undefined : words.find((h) => h.doc.entry?.it.asks?.some((a) => said(a) === it)));
}

/** What of the found is worth showing: a few of each section, the best section first, and what answers most of the line before all others. */
export function shownOf(f: Found): Shown {
  const best = Math.max(0, ...f.hits.map((h) => h.base));
  const topAsk = f.asks[0]?.sum ?? 0, { least, most } = f.asked ? SHOWS.asked : SHOWS.named;
  // "What does Drag do" wants the word itself, and "what is a hangover" the card of that name; every other question wants its answer.
  const meant = f.means === null ? undefined : meantBy(f, f.means);
  // Whoever asks how to beat somebody wants that foe: the ones all of the words name.
  const whom = f.beats === null ? [] : sought(f.beats).map(stem);
  const isHim = ({ doc: { entry, name } }: Hit): boolean => {
    if (whom.length === 0 || entry?.kind !== "e") return false;
    const called = tokens(`${name} ${entry.it.beside ?? ""}`).map(stem);
    return whom.every((w) => called.includes(w));
  };
  const him = f.hits.some(isHim);
  const asks = f.asks.filter((a) => a.exact || (!him && a.sum > least && a.sum > topAsk * SHOWS.share)).slice(0, most);
  const leads = f.who ? topAsk > best : f.asked ? topAsk >= FIRST.sure || topAsk * FIRST.less >= best : topAsk > best + FIRST.more;
  // A question typed as it stands in the wiki is answered by itself, whatever else the line names.
  const asksFirst = asks[0]?.itself === true || (asks.length > 0 && meant === undefined && !him && (f.asks[0]?.exact === true || (f.hits[0]?.exact !== true && leads)));
  const by = new Map<SectionId, Hit[]>();
  for (const h of f.hits) by.set(h.doc.section, [...(by.get(h.doc.section) ?? []), h]);
  const groups = [...by].map(([section, hits]) => ({ section, hits: meant?.doc.section === section ? [meant, ...hits.filter((h) => h !== meant)] : hits }))
    .sort((a, b) => (him ? Number(b.section === "foes") - Number(a.section === "foes") : 0) || (meant === undefined ? 0 : Number(b.section === meant.doc.section) - Number(a.section === meant.doc.section)) || b.hits[0]!.sum - a.hits[0]!.sum)
    .flatMap(({ section, hits }): FoundGroup[] => {
      const fit = hits.filter((h) => h.exact || h.sum > best * (f.asked ? ENTRY.asked : ENTRY.named));
      const few = fit.slice(0, !f.asked ? MOST[section] : (f.who || him) && section === "foes" ? WHO : FEW);
      // Whatever is called by its whole name stands there, however little of the line it answers.
      const cut = hits.filter((h) => few.includes(h) || h.named).slice(0, Math.max(few.length, MOST[section]));
      return cut.length === 0 ? [] : [{ section, hits: cut, ...(!f.asked && section === "cards" && fit.length > cut.length ? { all: fit.length } : {}) }];
    });
  return { asks, asksFirst, groups, many: asks.length + groups.reduce((n, g) => n + g.hits.length, 0) };
}
