// Whether a thing the page says is said by the text of the interface too, and the other way round, for `told.ts`.
//
// A fact is a sentence with its numbers and the thing it is said of. It is told when all its numbers stand together in one
// place of the text, with enough of its words, the rare ones counting most: the same fact in other words is no gap, and a
// number that is another one always is. What is so now (a sign under a foe, what is left of a turn) has to be told where the
// text tells what is so now: that a card in the deck says the same sentence tells nobody that it was played.

const idOf = (t: Token): string => `${t.n}${t.t}`;

/** Words of every sentence, which say nothing of what it is about. */
const COMMON = new Set("a an and are as at be been but by can did do does for from had has have he her here him his how i if in into is it its itself just may me more most much my no nor not of off on one only or our out own she so some than that the their them then there these they this those to too up very was we what when where which while who whom whose will with would you your yours yourself again any all also back each every ever even both either other others such still yet over under until till upon per about after before now once intend intends".split(" "));
const NUMBERS: Readonly<Record<string, string>> = { two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12", twice: "2" };

/** A word without its ending, so that "marks", "marked" and "marking" are one. */
function stem(w: string): string {
  let s = w.replace(/['’]s$|['’]$/, "");
  if (s.length > 4) s = s.replace(/(?:ies)$/, "y").replace(/(?:sses)$/, "ss");
  if (s.length > 4) s = s.replace(/ing$|ed$|es$|s$/, "");
  else if (s.length > 3) s = s.replace(/(?<!s)s$/, "");
  return s.replace(/([^aeiouls])\1$/, "$1").replace(/e$/, "");
}

/** "1,085" is the number that the text writes as 1085. */
export const oneNumber = (text: string): string => text.replace(/\b\d{1,3}(?:,\d{3})+\b/g, (n) => n.replaceAll(",", ""));

export type Token = { readonly t: string; readonly n: boolean };
/** A text as its numbers and its words that say something; `same`: words that a game has for one thing, the first standing for both. */
export function tokensOf(text: string, same: ReadonlyMap<string, string> = new Map()): readonly Token[] {
  // The turn it is ("turn 3") is no count of turns.
  const plain = oneNumber(text).toLowerCase().replace(/\bturn (?=\d)/g, "turnth ").normalize("NFKD").replace(/[\u0300-\u036f\u2060\u200b\u00ad]/g, "").replace(/[\u2212\u2013](?=\d)/g, "-").replace(/[×✕](?=\s*\d)/g, " x ").replace(/(\d)\s*[x×]\s*(?=\d)/g, "$1 x ");
  return (plain.match(/\d+(?:\.\d+)?|[\p{L}][\p{L}'’]*/gu) ?? []).flatMap((w): Token[] => {
    // "None" is a nought in words, which is told by either.
    if (/^\d/.test(w)) return [{ t: String(Number(w)), n: true }, ...(Number(w) === 0 ? [{ t: "nothing", n: false }] : [])];
    if (w === "none") return [{ t: "nothing", n: false }];
    if (NUMBERS[w] !== undefined) return [{ t: NUMBERS[w]!, n: true }];
    if (COMMON.has(w) || w === "x") return [];
    const s = stem(w);
    return [{ t: same.get(s) ?? s, n: false }];
  });
}

/** Two words of one thing, as a map for `tokensOf`: a game calls its health "minutes" and its text says both. */
export function sameWords(pairs: readonly (readonly [string, string])[]): ReadonlyMap<string, string> {
  const out = new Map<string, string>();
  for (const [a, b] of pairs) {
    // "of your limit" is a name of one word, with what a sentence needs before it.
    const [x, y] = [tokensOf(a).filter((t) => !t.n), tokensOf(b.split(" ").at(-1)!).filter((t) => !t.n)];
    if (x.length === 1 && y.length === 1 && x[0]!.t !== y[0]!.t) out.set(y[0]!.t, out.get(x[0]!.t) ?? x[0]!.t);
  }
  return out;
}

/** A text with the game's own words for health, gold, a relic and energy taken out for these: so a list of what is said in other words holds no name that a game may change. */
export const inPlainWords = (pairs: readonly (readonly [string, string])[]) => {
  const rules = pairs.flatMap(([plain, own]) => [own, own.split(" ").at(-1)!].filter((w) => w.toLowerCase() !== plain).map((w) => [new RegExp(`\\b${w.replace(/s$/i, "")}(s?)\\b`, "gi"), plain] as const));
  return (text: string): string => rules.reduce((t, [own, plain]) => t.replace(own, (_, s: string) => (plain === "relic" ? `${plain}${s}` : plain)), text);
};

/** Where a sentence ends and another begins. "Your third carriage (no. 5), or the one nearest it" is one, and so is "A foe falls. That wins the fight.": by itself the second passed as told by "Beat the 1 standing to win the fight." */
const NEXT = /(?<=[.!?][\u201d"\u2019)]?)(?<!\bno\.(?=\s\d))\s+(?=[\p{Lu}\d\u201c"])(?!That\b)/u;

/** The sentences of a text, a line at least one: a rule in brackets stays with what it is of. */
export const sentencesOf = (text: string): readonly string[] =>
  // "Rise 4 Each point adds 1 to every hit." is a sign with its number, and what the sign says.
  text.replace(/^(\p{Lu}[\p{L}' -]{1,30} \d+|\d+ \p{Ll}[\p{L}' -]{1,30}) (?=\p{Lu}[^\n]*[.!?]$)/gmu, "$1\n").split("\n").flatMap((l) => l.split(NEXT)).map((s) => s.trim()).filter((s) => /[\p{L}\d]/u.test(s));

/** The same sentence with other numbers in it is one finding, and so is one with another name, where `names` finds them. */
export const masked = (s: string, names?: RegExp): string => oneNumber(names === undefined ? s : s.replace(names, "\u00a7")).toLowerCase().replace(/\d+(?:\.\d+)?/g, "#").replace(/[^\p{L}#\u00a7]+/gu, " ").replace(/(# \p{L}{3,}?)s\b/gu, "$1").trim();

/** A part of a text: what is so now, what one has that is always at work, the cards of a pile or the deck, the words explained, the acts. */
export type Section = "now" | "own" | "things" | "words" | "acts";
/** `parts`: its clauses, each as its tokens; the first one names what the line is of where it ends with a colon. `label`: a line at the margin, whose first word is the text's own heading. */
export type Unit = { readonly line: string; readonly section: Section; readonly parts: readonly (readonly Token[])[]; readonly head: readonly Token[]; readonly label: boolean; /** The card, the relic or the word that the line is of: what it says is of that alone. Null: a line of the fight or the run. */ readonly owner: ReadonlySet<string> | null; /** It stands in from the margin, is no thing's own and names none of the foes: who it is of only its words say. */ readonly nobodys: boolean };

/** A card's own line, by what stands before its cost or its number: "  Rope #1 (1): ...", "  Take Trip Hammer (free): ...". One at the margin is no card's: "Act 2, day 3 (regular). Health ...". */
const CARD_LINE = /^\s+([^:(#]+?)(?: #\d+(?: \([^)]*\))?| \([^)]*\)): /;

/** Names that a line may begin with or hold: the foes of the fight, and the game's cards and relics, in small letters. */
export type Called = { readonly foes: readonly string[]; readonly things: ReadonlySet<string> };
const NOBODY: Called = { foes: [], things: new Set() };

/** `of`: what the line is of, where whoever has it knows. */
export function unitOf(line: string, section: Section, same?: ReadonlyMap<string, string>, names: Called = NOBODY, of?: string): Unit {
  // Which of several cards of one name it is, is no number of anything, nor is an act's place in the list.
  // A blow is a number after what a foe intends: that it is damage, every page says.
  const plain = line.trim().replace(/^\d+\. /, "").replace(/#\d+/g, "").replace(/\bintends [^;,(]*?\d+(?:x\d+)?(?! next| damage|x?\d)/, "$& damage");
  const head = /^([^:.;()]{1,60}): /.exec(plain)?.[1] ?? "", before = plain.split(": ")[0]!;
  const parts = plain.slice(head.length).split(NEXT).flatMap((x) => x.split(/;\s|\s?[()\[\]]\s?|,\s/u)).map((x) => tokensOf(x, same)).filter((x) => x.length > 0);
  // "Dominic (Gravedigger): HP 18/24" is a foe's.
  const card = section === "acts" || names.foes.some((f) => before.includes(f)) ? undefined : CARD_LINE.exec(line)?.[1];
  const thing = of ?? card ?? (section === "words" || names.things.has(head.toLowerCase()) ? head : "");
  const owner = new Set(tokensOf(thing, same).filter((t) => !t.n).map(idOf));
  const nobodys = /^\s/.test(line) && section === "now" && owner.size === 0 && !names.foes.some((f) => line.includes(f));
  return { owner: owner.size === 0 ? null : owner, nobodys, line: line.trim(), section, parts: head === "" ? parts : [tokensOf(head, same), ...parts], head: tokensOf(head, same).filter((t) => !t.n), label: /^\S/.test(line) };
}
export const tokensIn = (u: Unit): readonly Token[] => u.parts.flat();

/** The text of a screen, a line each with the part it stands in, by the headings that `show --all` gives. */
export function unitsOf(text: string, same?: ReadonlyMap<string, string>, names?: Called): readonly Unit[] {
  let section: Section = "now";
  return text.split("\n").flatMap((line): Unit[] => {
    if (line.trim() === "" || line.startsWith("== ")) return [];
    if (/^\S.*:$/.test(line) || /^\S[^:]*: (?:empty|none)$/.test(line)) {
      if (/^(?:New )?words\b/i.test(line)) section = "words";
      else if (/^Actions/.test(line)) section = "acts";
      else if (/^(?:Deck \(|Discard|Exhausted|Used up|Draw pile)/i.test(line)) section = "things";
      else if (section !== "now") section = "own";
    } else if (/^\S/.test(line) && section === "acts" && !/^\s*\d+\./.test(line)) section = "now";
    return [unitOf(line, section, same, names)];
  });
}

/** How much a word says, by how few lines have it: "damage" little, "Undermined" much. */
export function weigher(lines: Iterable<readonly Token[]>): (t: Token) => number {
  const df = new Map<string, number>();
  let n = 0;
  for (const l of lines) {
    n++;
    for (const t of new Set(l.map((x) => x.t))) df.set(t, (df.get(t) ?? 0) + 1);
  }
  return (t) => (t.n ? 1.6 : 1) * (0.4 + Math.log((n + 1) / ((df.get(t.t) ?? 0) + 1)) / Math.log(n + 1));
}

/**
 * What is asked of a text. `when`: "now", a thing that is so at this moment, which no card in a pile and no word explained
 * can tell; "rule", what always holds while it is there, which the words may tell and a card in the deck may not; "any",
 * told wherever it stands. `of`: the foe or the card it is said of, by name: a number of it has to stand in a line with
 * that name. `under`: what it stands under, whose words count where they are found and are not missed where they are not.
 * `sign`: a number drawn beside a picture, for which the text has a word of its own: any place in the line of its foe tells it.
 * `explains`: it stands on a page that explains every word it uses, so a line of any word may tell it.
 * `counted`: what is counted at this moment, and the number ("Repeats this turn: 3."). The number says all of it, a 1 too,
 * and what another thing says of repeats and turns, with a 3 in it, is no count.
 */
export type Fact = { readonly text: string; readonly when: "now" | "rule" | "any"; readonly of: string | null; readonly under?: string; readonly sign?: true; readonly explains?: true; readonly counted?: true };
export type Answer = { readonly told: boolean; readonly score: number; /** The numbers of it that the nearest place has not. */ readonly missing: readonly string[]; readonly near: string | null };
const WHERE: Readonly<Record<Fact["when"], ReadonlySet<Section>>> = { now: new Set<Section>(["now", "acts"]), rule: new Set<Section>(["now", "acts", "own", "words"]), any: new Set<Section>(["now", "acts", "own", "words", "things"]) };

/** The most words of a place in which a fact stands together, where it is more than a clause: more than its own, for the text may say it at more length. Numbers alone (a row beside pictures) have words between them there: "Crush 12; Grind 8; Settle: gains 6 Guard and 2 Rise". */
const room = (n: number, words: number): number => Math.max(10, Math.ceil((words === 0 ? 5 : 2.2) * n));
/** From how much of a fact it is told: less where its numbers are all there, but not without words that it has. Two numbers side by side are rarely another fact's, and those of one foe are never. A line that is another thing's own has to say nearly all of it (`itsOwn`), and one that tells what a word means most of it (`aWords`). */
const ENOUGH = { numbers: 0.5, words: 0.6, ofItsWords: 0.38, ofItsWordsByTwo: 0.25, itsOwn: 0.9, aWords: 0.75 } as const;

/** A number that anything may have: one of a thing. */
const slight = (t: Token): boolean => t.n && t.t === "1";

const within = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean => [...a].every((x) => b.has(x));
/**
 * Whether each number of `fact` counts in the line what it counts in the fact, by the word after it or the one before:
 * "up to 3 cards out of your deck" is not told by a shop that sells three fittings and takes one card out of it.
 */
function counts(fact: readonly Token[], line: readonly Token[]): boolean {
  const beside = (ts: readonly Token[], i: number, by: number): string | null => (ts[i + by] === undefined ? null : idOf(ts[i + by]!));
  return fact.every((t, i) => !t.n || slight(t) || beside(fact, i, 1) === null || line.some((u, k) => u.n && u.t === t.t && [1, -1].some((by) => beside(fact, i, by) !== null && beside(fact, i, by) === beside(line, k, by))));
}

/** The places of a line: from each clause on, as many as have room, all with what the line is of. */
function* placesIn(u: Unit, size: number): Generator<ReadonlySet<string>> {
  for (let i = 0; i < u.parts.length; i++) {
    const here = [...u.parts[i]!];
    let j = i + 1;
    while (j < u.parts.length && here.length + u.parts[j]!.length <= size) here.push(...u.parts[j++]!);
    yield new Set([...u.head, ...here].map(idOf));
    if (j === u.parts.length) return;
  }
}

const flat = (s: string): string => s.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
const flatLine = new WeakMap<Unit, string>();
const flatOf = (u: Unit): string => flatLine.get(u) ?? (flatLine.set(u, flat(u.line)), flatLine.get(u)!);

export function lookFor(fact: Fact, units: readonly Unit[], weight: (t: Token) => number, same?: ReadonlyMap<string, string>): Answer {
  const of = fact.of === null ? null : fact.of.toLowerCase();
  const its = new Set(of === null ? [] : tokensOf(of, same).map(idOf));
  const all = [...new Map(tokensOf(fact.text, same).map((t) => [idOf(t), t])).values()];
  const ofIts = all.filter((t) => t.n && !its.has(idOf(t)));
  const numbers = ofIts.length > 1 || fact.counted === true ? ofIts : ofIts.filter((t) => !slight(t));
  // The name of what a number is said of is asked of the line, and is no word that is missed.
  const want = numbers.length > 0 && of !== null && all.some((t) => !its.has(idOf(t))) ? all.filter((t) => !its.has(idOf(t))) : all;
  const under = new Set(tokensOf(fact.under ?? "", same).filter((t) => !t.n).map(idOf)), asked = new Set(fact.counted === true ? want.map(idOf) : []);
  const words = want.filter((t) => !t.n);
  const sum = (ts: readonly Token[]): number => ts.reduce((n, t) => n + weight(t), 0);
  const [total, ofWords] = [sum(want), sum(words)];
  if (total === 0) return { told: true, score: 1, missing: [], near: null };
  const size = room(want.length, words.length);
  const least = tokensOf(fact.text, same).filter((t) => t.n).length < 2 ? ENOUGH.ofItsWords : of === null ? ENOUGH.ofItsWordsByTwo : 0;
  // What a word means, said on a card of the hand or under a foe as the words have it, is told there: it is a rule, whoever has it.
  const sentence = fact.text.split(" ").length >= 3 && /[.!?]$/.test(fact.text) ? flat(fact.text) : null;
  const meaning = sentence === null ? undefined : units.find((u) => u.section === "words" && flatOf(u).includes(sentence));
  if (meaning !== undefined) return { told: true, score: 1, missing: [], near: meaning.line };
  // A line that is another thing's own says what that thing does, and not that this one does it: a stop of the map takes three cards out of the deck, and the shop's line has nearly the same words (2026-12-26).
  const own = tokensOf(fact.text, same), about = new Set([...under, ...its].filter((x) => x.startsWith("false")));
  const others = (u: Unit): boolean => u.owner !== null && !(fact.explains === true && u.section === "words") && !within(u.owner, about) && !within(about, u.owner) && !within(u.owner, new Set(own.slice(0, u.owner.size).map(idOf)));
  let best: { score: number; told: boolean; has: number; missing: readonly string[]; near: string } | null = null;
  for (const u of units) {
    // A whole sentence that the words have as it is, is a rule whatever its numbers are. A short one is not: "whole again in 3 turns" is another fact than "whole again every 3 turns".
    // Nor does an explained word name the card on whose box the page explains it, or a line of the whole fight ("In this hunt: ...") the foe under whom the page has it.
    const itself = of === null || u.line.toLowerCase().includes(of), nameless = numbers.length > 0 && !itself && want.length >= 4;
    const word = u.section === "words" ? (fact.when === "now" ? want.length >= 6 : nameless) : nameless && u.section === "now" && u.label;
    if (!word && !WHERE[fact.when].has(u.section)) continue;
    // A line of the fight that names no foe may be of this one, where its words say so: "The bet: 7 of 18 damage dealt" stands under the train (2026-12-26).
    const maybe = nameless && u.nobodys && fact.sign !== true;
    if (!word && numbers.length > 0 && !itself && !maybe) continue;
    const enough = maybe ? ENOUGH.ofItsWords : least, strange = others(u), sure = word || (strange && u.section !== "words") ? ENOUGH.itsOwn : strange ? ENOUGH.aWords : 0, can = !strange || (fact.counted !== true && counts(own, u.parts.flat()));
    for (const here of placesIn(u, size)) {
      const had = want.filter((t) => here.has(idOf(t)));
      const missing = numbers.filter((t) => !here.has(idOf(t))).map((t) => t.t);
      const context = [...under].some((t) => here.has(t) && !asked.has(t)) ? 0.08 : 0;
      const has = sum(had) / total;
      const score = has + context - 0.25 * missing.length;
      const worded = ofWords === 0 || fact.sign === true || (sum(had.filter((t) => !t.n)) / ofWords) + context >= enough;
      const told = can && missing.length === 0 && has > sure && (fact.sign === true || (worded && score >= (numbers.length > 0 ? ENOUGH.numbers : ENOUGH.words)));
      if (best === null || (told && !best.told) || (told === best.told && score > best.score)) best = { score, told, has, missing, near: u.line };
    }
  }
  if (best === null) return { told: false, score: 0, missing: numbers.map((t) => t.t), near: null };
  return { told: best.told, score: best.score, missing: best.missing, near: best.has > 0.34 ? best.near : null };
}
