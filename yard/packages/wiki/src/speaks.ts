// What a piece's own words say it goes with: which of your cards "Attacks deal 4 more damage" speaks of, and which relic of
// yours a card on offer is made better by. The owner, 2026-12-28 (BRIEF 5.237): "It shows you at a glance how many cards in
// your deck interact with it", and "make sure that you're not relying on the feature". So it goes by what stands on the two
// pieces and by nothing else: no list says what goes with what, and a piece that names nothing is told of nothing, for that
// is for the player to find out.
//
// Two pieces go together when the words of one name the other, or the kind of card the other is, or ask for a word that the
// other brings: "When you shed 15 Shell" asks for Shell, and "Gain 8 Shell" brings it. Two that bring the same word, or ask
// for the same, have nothing to do with each other.
//
// Pure and browser-safe, for the page and for whoever plays by reading.

import { formMatchers, nameMatchers, placesOf } from "./match.ts";
import type { CompiledTerms, KindDef } from "./registry.ts";
import { findTerms } from "./registry.ts";

/** A card or a thing the run keeps, as its words are read. `card`, `type` and `cost` are a card's alone: its id, core's type of it, and what it costs. */
export type Piece = { readonly name: string; readonly text: string; readonly card?: string; readonly type?: string; readonly cost?: number | null };

/**
 * A word asked for or brought, and on whom it is: "your Flame" and "all the Flame a foe has" are two things. Null: the text does not say. `self`: it is of the
 * piece alone ("when this carriage is destroyed"), so another that does it to itself has nothing to do with it.
 */
export type Word = { readonly term: string; readonly on: "you" | "foe" | null; readonly self?: true };

/** What a text names: the kinds of card, each a test of one; and the words it asks for and those it brings. */
export type Said = { readonly kinds: readonly ((c: Piece) => boolean)[]; readonly asks: readonly Word[]; readonly brings: readonly Word[] };

/** The words by which nothing goes with anything, for every deck has them: they are left out where a game does not say itself which count (`GameTerms.goes`). */
const EVERYBODYS = new Set(["energy", "health", "cost", "draw", "discard", "hand", "deck", "turn", "fight", "rest", "shop", "map", "level", "upgrade", "gold"]);

const SENTENCE = /(?<=[.!?:])\s+|\s+\/\s+|\n+/;

/** What waits for something: what stands behind it in the same clause is asked for. */
const WAITS = /\b(?:when(?:ever)?|(?:each|every|first|second|next|last|any) time|while|if|after(?! the first\b)|once|until|till|unless|before|for (?:each|every)|per|equal to|as (?:long|much|many|soon|you|an?|the|it)|than|instead of|(?:each|every) \w+ you)\b/i;
/** What gives: what stands behind it in the same clause is brought. */
const GIVES = /\b(?:gains?|gets?|gives?|appl(?:y|ies)|puts?|adds?|brings?|makes?|starts?|begins?|comes?|walks?|sends?|drops?|have|has|is|are|becomes?|counts? as|lays?|lights?|raises?|calls?|leaves?|shakes?|throws?|builds?|sets?|into|wear(?:s|ing)?|joins?|turns?|takes?|grows?|causes?|generates?|costs? you|deals?|inflicts?)\b/i;
/** What keeps or takes what there is of a thing asks for it; what is had for it ("Spend 3 Heat to ...") is not asked for. */
const SPENDS = /\b(?:keeps?|spends?|removes?|loses?|pays?|uses?|eats?|empt(?:y|ies)|takes? (?:all|away|off)|stands? up)\b(?:(?!\bto\b)[^,;])*$/i;
/** Nothing of it, or less. */
const NONE = /\b(?:no|not|never|without|less|fewer|cannot|can't|don't|doesn't)(?:\s+(?:an?|any|your|other|more|the|gain|get|have))*\s*$/i;
/** Whose it is, or which of several, right before the word: one that is there already. */
const THERE = /\b(?:your|each|every|all(?: (?:of )?(?:the|your))?|the|its|their|his|her|first|next|last|other|only|with|of|from|on|by)(?: card)?\s*$/i;
const DOUBLES = /\b(?:doubles?|triples?|twice)\s+(?:your|the|all|its|their|any)?\s*$/i;
/** What is had for something, and what is waited for by a "first": "Spend 3 Heat to Rattle every foe", "The first follower to sink". */
const BOUGHT = /\b(?:spends?|pays?|loses?|uses?|removes?|discards?|destroys?)\b[^,;]*\bto\s*$/i, FIRST_TO = /\bfirst\b[^,;]*\bto\s*$/i;
/** What goes past it. */
const PAST = /\b(?:past|ignor(?:es?|ing))(?:\s+(?:all|any|the|your|its|their))*\s*$/i;
/** One that is so already: "6 to a Flagged foe", "each carriage destroyed". */
const A = /\b(?:an?|the|each|every|any)\s*$/i, EACH = /\b(?:each|every)\s+(?!turn|round|fight|time)\w+\s*$/i, IS_SO = /(?:ed|en)$/i;
/** Of this piece alone. */
const THIS = /\b(?:this(?:\s+\w+)?|it)(?:['’]s|\s+(?:is|was|gets))\s*$/i, OF_THIS = /^\s+(?:this|itself)\b/i;
/** How much of it. */
const MUCH = /(?:\b(?:an?|another|one|two|three|four|five|\d+|more|extra|some|that much|as much|up to|fifth|second|new)\s+)+$/i;

const clauseOf = (before: string): string => before.slice(Math.max(before.lastIndexOf(","), before.lastIndexOf(";"), before.lastIndexOf(" and then ")) + 1);

/** Whether a sentence asks for `word`, which stands between `before` and `after` in it, or brings it, or both; null where it only speaks of it. `foe`: what the game's texts call one. */
function roleOf(before: string, word: string, after: string, foe: string): "asks" | "brings" | "both" | null {
  const last = clauseOf(before), bare = last.replace(MUCH, "");
  // An amount by itself goes on with what the clause before it began ("Apply 5 Bleeding, 1 more Bleeding for each card"), unless that one waits for something ("When it joins, two fry join").
  const clause = bare.trim() !== "" ? bare : WAITS.test(before) ? last : before;
  if (NONE.test(bare) || PAST.test(bare) || /\bas if\b/i.test(clause) || /^\s*(?:or (?:less|fewer)|short)\b/i.test(after)) return null;
  if ((A.test(last) && new RegExp(`^\\s+(?:${foe})\\b`, "i").test(after)) || (EACH.test(last) && IS_SO.test(word))) return "asks";
  // What is lost was there, and that one was lost is what another piece may wait for.
  if (DOUBLES.test(clause) || (/\bloses? an?\s*$/i.test(clause) && !WAITS.test(clause))) return "both";
  if (WAITS.test(clause) || SPENDS.test(clause) || /\bor more\s*$/i.test(last) || /^\s*or more\b|^\s+off\b/i.test(after)) return "asks";
  if (bare === last && THERE.test(clause) && !/\b(?:is|are|with)\s*$/i.test(clause)) return "asks";
  if (GIVES.test(clause) || /\balso\s*$/i.test(clause)) return "brings";
  if (bare.trim() === "" && /^\s+(?:joins?|comes?|walks?|climbs?|appears?)\b/.test(after)) return "brings";
  // By itself, with or without its number, it is what the piece is or does ("Cached.", "Vent 2:"), and so is an order ("Burn a card", "Burn twice"). With anything else behind it something is said of what there is.
  if (bare.trim() === "") return /^\s*\d*\s*[.!:]?\s*$|^,? and (?:an?|keep)\b|^, then\b|^\s+(?:an?|the|your|up to|all|every|each|another|this|it|them|two|three|\d+|now|again|once|twice)\b/.test(after) ? "brings" : "asks";
  if (FIRST_TO.test(clause)) return "asks";
  return BOUGHT.test(clause) || /\b(?:you|it|they|this|card)(?: can| may| also)?\s*$/i.test(clause) ? "brings" : null;
}

/** On whom the word is that stands there. `foe`: what the game's texts call one. */
function onWhom(before: string, after: string, foe: string): Word["on"] {
  if (/\bboth\b/i.test(clauseOf(before))) return null;
  if (/\byour\s+(?:\w+\s+)?$/i.test(before)) return "you";
  if (new RegExp(`\\b(?:${foe})(?:'s|s')\\s+(?:\\w+\\s+)?$|\\b(?:${foe})\\b.*\\b(?:its|their|his|her)\\s+(?:\\w+\\s+)?$|\\bappl(?:y|ies)\\b[^.;]*$`, "i").test(before)) return "foe";
  if (new RegExp(`^\\s+(?:on|from|off) (?:\\w+ )?(?:\\w+ )?(?:${foe})\\b|^\\s+(?:an?|the|this|that|each|every) (?:\\w+ )?(?:${foe})\\b`, "i").test(after)) return "foe";
  if (/^\s+(?:(?:on|from|off) you|(?:in|on|from|off|of) your)\b/i.test(after)) return "you";
  // "Deal 1 damage to every foe for every 5 Heat": what is counted is not the foe's for standing behind it.
  if (/\b(?:for (?:each|every)|per)\s+(?:\d+\s+)?$/i.test(before)) return null;
  // "A foe that breaks the last of your Shell is Cracked 2."
  if (new RegExp(`^\\s*(?:an?|the|each|every|any)\\s+(?:\\w+\\s+)?(?:${foe})\\b.*\\b(?:is|are|gets?|gains?|takes?|has|have|loses?)\\s+(?:\\S+\\s+)?$`, "i").test(clauseOf(before))) return "foe";
  const who = [...clauseOf(before).matchAll(new RegExp(`\\b(?:(your?|gain|lose|spend)|${foe})\\b`, "gi"))].at(-1);
  return who === undefined ? null : who[1] === undefined ? "foe" : "you";
}

/** What a kind of card must cost, where the words behind it say so: "attacks with a printed cost of 2 or more", "tricks that cost 0". */
function priceIn(after: string): ((cost: number) => boolean) | null {
  const m = /^(?:\s+cards?)?(?:\s+you (?:play|cast|couple))?(?:\s+(?:each|every|a) (?:turn|fight))?(?:\s+in your (?:hand|deck|[a-z]+ pile))?\s+(?:that costs?|with an? (?:printed |normal |full )?cost of|of cost|costing)\s+(?:(\d+)|no energy|nothing)(?:\s+or\s+(more|less|\d+))?(?!\s+(?:more|less))/i.exec(after);
  if (m === null) return null;
  const n = Number(m[1] ?? 0), or = m[2];
  return or === undefined ? (c) => c === n : or === "more" ? (c) => c >= n : or === "less" ? (c) => c <= n : (c) => c === n || c === Number(or);
}

/** Whether the word there is no card of yours: what a foe does, or none of them. */
const noCard = (before: string, after: string): boolean =>
  NONE.test(clauseOf(before)) || /\bcounts? as (?:an?|two|\d)\s*$/i.test(before) || /\b(?:(?:foes?|it|he|she|they|who|which|its|their|his|her|foe's|other than)|(?:stops?|blocks?|misses)\b[^,;]*)\s*$/i.test(before) || /^\s+(?:you\b|(?:on|against|at) you\b)/i.test(after);

type Kind = { readonly matchers: readonly RegExp[]; readonly priced: boolean; readonly of: (c: Piece) => boolean };
type Ready = { readonly foe: string; readonly kinds: readonly Kind[]; readonly goes: ReadonlySet<string>; readonly said: Map<string, Said>; readonly names: Map<string, RegExp | null> };
const ready = new WeakMap<CompiledTerms, Ready>();

function kindOf(k: KindDef): Kind {
  const says = k.says === undefined ? null : new RegExp(k.says);
  return {
    matchers: formMatchers(k.forms),
    priced: k.priced === true,
    of: (p) => p.type !== undefined && (k.types?.includes(p.type) ?? true) && (k.cards === undefined || (p.card !== undefined && k.cards.includes(p.card))) && (says === null || says.test(p.text)),
  };
}

function readyOf(c: CompiledTerms): Ready {
  let r = ready.get(c);
  if (r === undefined) {
    r = {
      foe: ["foes?", ...(c.foes ?? [])].join("|"),
      kinds: (c.kinds ?? [{ forms: ["attacks?"], types: ["attack"] }]).map(kindOf),
      goes: new Set(c.goes ?? c.terms.filter((t) => t.kind !== "term" && !EVERYBODYS.has(t.id)).map((t) => t.id)),
      said: new Map(),
      names: new Map(),
    };
    ready.set(c, r);
  }
  return r;
}

const CARDS = formMatchers(["cards?"]);

/** What a piece's text says it goes with, in the game's own words. */
export function saidIn(c: CompiledTerms, { name, text }: Pick<Piece, "name" | "text">): Said {
  const r = readyOf(c), key = `${name}\n${text}`, known = r.said.get(key);
  if (known !== undefined) return known;
  const kinds: ((p: Piece) => boolean)[] = [], asks: Word[] = [], brings: Word[] = [];
  for (const s of text.split(SENTENCE)) {
    // One that begins with another piece's name speaks of that one alone ("Runaway Boiler burns you 1 for every 10 Heat"), and `names` finds it.
    if (c.names.some((n) => n.thing !== name && /\s/.test(n.thing) && s.startsWith(n.thing))) continue;
    const around = (from: number, to: number): [before: string, after: string] => [s.slice(0, from), s.slice(to)];
    /** Where a kind of card is named: no word inside it is one by itself ("cards that put up bars"). */
    const named: [from: number, to: number][] = [];
    for (const { matchers, priced, of } of r.kinds)
      for (const m of matchers.flatMap((re) => placesOf(re, s))) {
        const [before, after] = around(m.index, m.index + m[0].length), price = priceIn(after);
        named.push([m.index, m.index + m[0].length]);
        if (!noCard(before, after) && (price !== null || !priced)) kinds.push(price === null ? of : (p) => of(p) && typeof p.cost === "number" && price(p.cost));
      }
    for (const m of CARDS.flatMap((re) => placesOf(re, s))) {
      const price = priceIn(s.slice(m.index + m[0].length));
      if (price !== null) kinds.push((p) => p.type !== undefined && typeof p.cost === "number" && price(p.cost));
    }
    for (const h of findTerms(c, s)) {
      if (!r.goes.has(h.term.id) || named.some(([from, to]) => h.start >= from && h.end <= to)) continue;
      const [before, after] = around(h.start, h.end), role = roleOf(before, s.slice(h.start, h.end), after, r.foe), on = onWhom(before, after, r.foe);
      // What a sentence says of a kind of his cards is his ("Sink a follower"), and so is a word that stands there by itself ("Guard 3.").
      const his = named.length > 0 || (before.trim() === "" && /^\s*\d*\s*(?:$|[.!,:])/.test(after)), word: Word = { term: h.term.id, on: on ?? (his ? "you" : null), ...(THIS.test(before) || OF_THIS.test(after) ? { self: true } : {}) };
      if (role === "asks" || role === "both") asks.push(word);
      if (role === "brings" || role === "both") brings.push(word);
    }
  }
  const said = { kinds, asks, brings };
  r.said.set(key, said);
  return said;
}

/** Whether a text names a piece: its name as it is written, or more than one of them. A name of one word that opens a sentence may be any word. */
function names(c: CompiledTerms, text: string, name: string): boolean {
  const r = readyOf(c);
  let re = r.names.get(name);
  if (re === undefined) {
    // A piece called as one of the game's words is called is that word.
    const word = findTerms(c, name).some((h) => h.start === 0 && h.end === name.length);
    re = word || name.length < 3 ? null : new RegExp(nameMatchers(name)[0]!.source.replace(/(?=\(\?!\[\\w-\]\)$)/, "(?:e?s)?"), "g");
    r.names.set(name, re);
  }
  return re !== null && placesOf(re, text).some((m) => /\s/.test(name) || (m.index > 0 && !/[.!?:]\s*$/.test(text.slice(0, m.index))));
}

const meets = (asks: readonly Word[], brings: readonly Word[]): boolean => asks.some((a) => brings.some((b) => a.term === b.term && (a.on === null || b.on === null || a.on === b.on) && !(a.self === true && b.self === true)));

/** Whether two pieces go together, by what stands on either. */
export function goTogether(c: CompiledTerms, a: Piece, b: Piece): boolean {
  const x = saidIn(c, a), y = saidIn(c, b);
  return x.kinds.some((of) => of(b)) || y.kinds.some((of) => of(a)) || meets(x.asks, y.brings) || meets(y.asks, x.brings) || names(c, a.text, b.name) || names(c, b.text, a.name);
}

/** Whether the words of a piece name a kind of card: only then does it say so where you have none of them. */
export const namesCards = (c: CompiledTerms, p: Piece): boolean => saidIn(c, p).kinds.length > 0;
