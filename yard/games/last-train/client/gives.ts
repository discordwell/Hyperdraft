// What a half of a card gives, read from its own words as signs, for a ticket in the hand, which has no sentence (the owner,
// 2026-12-23: "an icon with numbers is all you need"). No sign says a thing its words do not, and none says two things: a half
// with no true sign has none. A sign whose number is not simply given waits (`Sign.waits`), and a half that says more
// than plain signs do has `more`: ticket.tsx draws the first in the dashes of what is only foretold and the second as a
// corner folded over. The dashes say already that there is more to read, so a half has one of the two and never both. No
// words are cut short for either. The owner, 2026-12-23, of every hand: "Words stand there whole or not at all: never
// three dots."
//
// In the hand the signs of its Play half have the numbers it would come to were it played now (`does`), where its words turn
// on how things stand, and the dashes are left to what it would not give now. A sign there never adds to those the words
// have, and what the numbers come from is under the fold.
//
// With no letters or pictures in it, as sides.ts.

import type { CardMark } from "../../../packages/shell/src/game.ts";
import type { MarkRule } from "../../../packages/shell/src/ui/hand/marks.ts";
import type { GlyphName } from "./shape.tsx";
import type { LineNow } from "../mechanics/train/lines-now.ts";
import type { Does } from "../mechanics/train/plays-now.ts";
import { cardSides, deckLine } from "./sides.ts";

/**
 * `waits`: it comes only with something said before it ("Every third card …"), or so much for each of something there may
 * be none of. `of`: what its number is a share of, a sign after it: damage "=½" of the Block is one sign and never stands
 * in part.
 */
export type Sign = CardMark & { readonly waits?: true; readonly of?: GlyphName };
/** One half of a card: its signs, two at the most, whether it says more than they and their dashes do, and what coupling costs where the card's own cost is another. */
export type Gives = { readonly signs: readonly Sign[]; readonly more: boolean; readonly price?: string };

const COUNTED: Readonly<Record<string, number>> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
/** Which of her carriages, and that it is every foe: no sign says it, not even one that says how many. */
const WHICH = /\b(?:front|back) carriage|\b(?:ahead|behind|either side|every foe)\b/;
const TIMES: Readonly<Record<string, string>> = { double: "×2", triple: "×3" };
const SHARE: Readonly<Record<string, string>> = { "half of ": "½", "one and a half times ": "1½" };
const one = (n: string | undefined): string => (n === "a" || n === undefined ? "1" : n);

/** What each of its sentences gives, by the sign for it. A number the card takes from her or bears itself is none. */
const RULES: readonly (MarkRule & Pick<Sign, "of">)[] = [
  { find: /(?<!taken? |\d)(\d+) (?:(?:more )?damage|back\b)(?: (\w+) times)?/i, glyph: "hit", text: (m) => `${m[1]}${m[2] === undefined || COUNTED[m[2]] === undefined ? "" : `×${COUNTED[m[2]]}`}` },
  { find: /damage equal to (half of |one and a half times )?your Block/i, glyph: "hit", text: (m) => `=${SHARE[m[1] ?? ""] ?? ""}`, of: "guard" },
  { find: /(\d+) Block/, glyph: "guard" },
  { find: /(?:gain|generate|becomes) (\d+) Heat/i, glyph: "heat" },
  { find: /(double|triple) your Heat/i, glyph: "heat", text: (m) => TIMES[m[1]!.toLowerCase()]! },
  { find: /gain back (?:all|twice) the Heat/i, glyph: "heat", text: () => "" },
  { find: /gain (\d+) more\b/, glyph: "guard", text: (m) => `+${m[1]}` },
  { find: /(double|triple) your Block/i, glyph: "guard", text: (m) => TIMES[m[1]!.toLowerCase()]! },
  { find: /foes' hits deal nothing/, glyph: "guard", text: () => "" },
  { find: /draws? (?:you )?(\d+|a) card/i, glyph: "draw", text: (m) => one(m[1]) },
  { find: /draw until you hold (\d+)/i, glyph: "draw", text: (m) => `→${m[1]}` },
  // A card that comes to the hand undrawn: not from the draw pile, and no drawn card to what counts them.
  { find: /put (a|\d+) cop(?:y|ies) of/i, glyph: "hand", text: (m) => one(m[1]) },
  { find: /get back the last (\d+) cards/i, glyph: "hand" },
  { find: /comes back(?: to your hand| \d+ cheaper| upgraded|, free)/, glyph: "hand", text: () => "1" },
  { find: /uncouple [\w ]+ to your hand/i, glyph: "hand", text: () => "1" },
  { find: /(?:gain|gives? you) (\d+) energy/i, glyph: "energy" },
  { find: /activate/i, glyph: "fire" },
  { find: /highball (?:now|once)/i, glyph: "highball" },
  { find: /your Highballs activate your train (twice|three times), not once/i, glyph: "highball", text: (m) => (m[1] === "twice" ? "+1" : "+2") },
  { find: /flag [\w ]+? for (\d+) turn/i, glyph: "exposed" },
  { find: /rattle [\w ]+? for (\d+) turn/i, glyph: "shaken" },
  { find: /couple (?:the (?:last|top) (\d+) cards|(\d+) new Cinders)/i, glyph: "couple", text: (m) => m[1] ?? m[2]! },
  { find: /(?:last (\d+) destroyed carriages couple|couples) again/, glyph: "couple", text: (m) => m[1] ?? "" },
  // Every card you couple, and no carriage of its own: not the bare sign, which is what a destroyed carriage does.
  { find: /each card you couple does its Play line/i, glyph: "couple", text: () => "", of: "play-line" },
  { find: /(?<!each card you couple )(?:(?:next|first) (?:(two|three) cards|card) you couple [\w ]*)?\bdo(?:es)? (?:its|their) Play lines?(?: (twice|three times))?/, glyph: "play-line", text: (m) => (m[2] !== undefined ? (m[2] === "twice" ? "×2" : "×3") : /you couple/.test(m[0]) ? String(COUNTED[m[1] ?? ""] ?? 1) : "") },
  { find: /each dead carriage does/i, glyph: "cinder", text: () => "", of: "fire" },
  { find: /does the Play lines? of/, glyph: "play-line", text: () => "" },
  // Look, No Hooves coupled: what gives the hand back stands between it and what the train does for it, and is said by pointing.
  { find: /draw no hand|draw a hand only(?: after a Highball\. Each turn)?/i, glyph: "no-hand", text: () => "" },
  { find: /your train activates (\w+) times/i, glyph: "passes", text: (m) => String(COUNTED[m[1]!] ?? m[1]) },
  { find: /joins your train/i, glyph: "hire", text: () => "" },
  { find: /you can move your carriages/i, glyph: "move", text: () => "" },
  { find: /(?:next|first) (?:(two|three) cards|card) you couple(?![\w ]* Play line)/, glyph: "flatcar", text: (m) => String(COUNTED[m[1] ?? ""] ?? 1) },
  { find: /works? as if upgraded/, glyph: "upgrade", text: () => "" },
  { find: /upgrade your (?:(two|three) )?(?:front|back) carriages?(?: for this fight)?/i, glyph: "upgrade", text: (m) => String(COUNTED[m[1] ?? ""] ?? 1) },
  { find: /(?<=(?:\b(two|three)\b[^.]*)?)set (it|them) alight/, glyph: "light", text: (m) => (m[2] === "it" ? "1" : String(COUNTED[m[1] ?? ""] ?? "")) },
  { find: /your hand and your train change places/i, glyph: "change", text: () => "" },
  { find: /set (?:your (two|three)|the carriage|your train)[\w ]* alight/i, glyph: "light", text: (m) => (m[1] !== undefined ? String(COUNTED[m[1]]) : /either side/.test(m[0]) ? "2" : /the carriage/i.test(m[0]) ? "1" : "") },
  { find: /(?<!with )\b(\d+|a) cows? (?:climbs? )?aboard(?: each of your (two|three))?/i, glyph: "cows", text: (m) => String(Number(one(m[1])) * (COUNTED[m[2] ?? ""] ?? 1)) },
  { find: /gains (\d+|a) cows? for every cow/, glyph: "cows", text: (m) => `×${m[1] === "a" ? 2 : Number(m[1]) + 1}` },
  { find: /gains (\d+|a) cows?\b/, glyph: "cows", text: (m) => one(m[1]) },
];
/**
 * For a half whose sentences are none of those: the first of these it names, with no number. Only what no other half
 * has the bare sign of for something else. Regression (a stranger's look at every card, 2026-12-23): the carriage's sign
 * stood for whatever named a carriage, on five cards for five things, and the fire's on the one that keeps fires off.
 */
const NAMES: readonly (readonly [RegExp, GlyphName])[] = [[/energy/i, "energy"], [/heat/i, "heat"], [/cows?\b/i, "cows"], [/hits?\b/i, "guard"], [/\bcouples?\b/i, "couple"], [/\bdraw/i, "draw"]];

/** The words a sign says already. */
const SAID = /\b(?:deal|gain|draw|generate|and|if you do|cards?|cow|s|a)\b|[\s.,;:]/gi;
const says = (words: string): boolean => words.replace(SAID, "") !== "";
/** What a number waits for, up to its comma: nothing in it is given. */
const FIRST = /\b(?:if|when|whenever|each time)\b[^,.;]*,/gi;
/** A number waits where its own sentence says one of these before it, or "for each" (or, of cows, "every") or ", if" after it. */
const BEFORE = /\b(?:if|when|whenever|each time|every (?:second|third|fourth)|the first|next card|a foe that)\b|(?<!equal )\bto (?:\w+ )?$|\beach (?!turn|carriage|of )\w/i;
const AFTER = /^(?:, if\b| every\b|[^.;,]* for (?:each|every)\b)/;

/** A half with these of its signs. `more`: its words say more than they do; not told where one of them stands in dashes, which say so. */
const told = (signs: readonly Sign[], more: boolean): Gives => ({ signs, more: more && !signs.some((s) => s.waits) });
/** The first `n` of its signs, where there is no room for them all. */
export const only = (half: Gives, n: number): Gives => (n >= half.signs.length ? half : { ...half, ...told(half.signs.slice(0, n), true) });

/** What a COUPLE half begins with while Milk It waits for the card (mechanics/train/words.ts); the rest of it is the card's own. */
const DOES_ITS_LINE = /^Does its Play line(?: (twice))?\.\s*/;
/** One half of a card in signs. */
function halfGives(words: string): Gives {
  const line = DOES_ITS_LINE.exec(words);
  if (line !== null) {
    const own = halfGives(words.slice(line[0].length));
    return only({ signs: [{ glyph: "play-line", text: line[1] === undefined ? "" : "×2" }, ...own.signs], more: own.more }, 2);
  }
  const given = words.replace(FIRST, (c) => "·".repeat(c.length));
  const found = RULES.flatMap((r) => {
    const m = given.match(r.find);
    if (m === null) return [];
    const [from, to, text] = [m.index!, m.index! + m[0].length, r.text?.(m) ?? m[1]];
    // A share of what there is ("×2", "½") waits for nothing.
    const waits = !/^[×½=]/.test(text ?? "") && (BEFORE.test(words.slice(words.lastIndexOf(". ", from) + 1, from)) || AFTER.test(words.slice(to)));
    return [{ from, to, sign: { glyph: r.glyph, ...(text === undefined ? {} : { text }), ...(r.of === undefined ? {} : { of: r.of }), ...(waits ? { waits } : {}) } as Sign }];
  }).sort((a, b) => a.from - b.from);
  const first = found[0];
  if (first === undefined) {
    const [name] = NAMES.map(([find, glyph]) => ({ at: words.search(find), glyph })).filter((n) => n.at >= 0).sort((a, b) => a.at - b.at);
    return { signs: name === undefined ? [] : [{ glyph: name.glyph }], more: says(words) };
  }
  const next = found.find((x) => x.from >= first.to);
  const between = words.slice(first.to, next?.from);
  const two = next !== undefined && !says(between) ? [first, next] : [first];
  // What a sentence says first is waited for by all it gives: "Spend 2 Heat to draw a card and gain 1 energy."
  const same = first.sign.waits === true && !between.includes(".");
  const more = says(words.slice(0, first.from)) || says(words.slice(two.at(-1)!.to)) || two.some((x) => WHICH.test(words.slice(x.from, x.to)));
  return told(two.map((x) => (same ? { ...x.sign, waits: true } : x.sign)), more);
}

/** What laying a card costs by its words, where that is not the card's own cost: "Couple for 1", or a Cinder's "Coupled for 1". */
export const layPrice = (words: string): string | undefined => (cardSides(words) === null ? words.match(/\bcoupled for (\d+)\b/i)?.[1] : cardSides(words)!.flatMap((p) => p.name.match(/couple for (\d+)$/i)?.[1] ?? [])[0]);

const NOTHING: Gives = { signs: [], more: false };
/**
 * One that is never played gives nothing: what it costs her stands for it, as a stop says it, and in dashes, for it may yet
 * be laid (the Cinder). Regression (a stranger's look at a phone, 2026-12-24): among nine tabs with a sign and its number it
 * was a name alone.
 */
function costGives(words: string): Gives {
  const burn = words.match(/burns you for (\d+)/);
  return told(burn === null ? [] : [{ glyph: "health", text: `−${burn[1]}`, waits: true }], says(words));
}
/** The sign of each thing a play does that has a number (mechanics/train/plays-now.ts). */
const DOES: Readonly<Record<Does["do"], GlyphName>> = { hit: "hit", block: "guard", draw: "draw", energy: "energy", heat: "heat", rattle: "shaken", flag: "exposed" };
/** Its number: hits of one size as so many of them, else what they come to between them. */
const comesTo = ({ do: kind, ns }: Does): string => (kind === "hit" && ns.length > 1 && ns.every((n) => n === ns[0]) ? `${ns[0]}×${ns.length}` : String(ns.reduce((a, b) => a + b, 0)));

/**
 * A Play half with its signs as it would be played now. Regression (a stranger's look, 2026-12-24): with two cards coupled a
 * Rivet Gun said 5 and dealt 15, and a Steam Whistle with no Heat stood at 2 Rattle and 2 cards and gave 1 Rattle.
 */
function givesNow(half: Gives, does: readonly Does[]): Gives {
  const now = new Map<string, string>(does.map((x) => [DOES[x.do], comesTo(x)]));
  const signs = half.signs.map((s): Sign => {
    const text = s.glyph === undefined ? undefined : now.get(s.glyph);
    return text === undefined || (text === s.text && s.waits !== true) ? s : { glyph: s.glyph!, text };
  });
  return signs.every((s, i) => s === half.signs[i]) ? half : { ...half, ...told(signs, true) };
}

/** What a card gives by being in the deck: more money for each fight won, and how many cards start a fight coupled, itself among them. */
const FROM_DECK: readonly MarkRule[] = [
  { find: /gain (\d+) more money after each fight/, glyph: "gold", text: (m) => `+${m[1]}` },
  { find: /\bstarts each fight coupled, with the top (?:(\d+) cards|card)/i, glyph: "couple", text: (m) => String(1 + Number(m[1] ?? 1)) },
];
export function deckGives(words: string): readonly Sign[] {
  const line = deckLine(words);
  return FROM_DECK.flatMap((r) => {
    const m = line.match(r.find);
    return m === null ? [] : [{ glyph: r.glyph, text: r.text!(m) }];
  });
}

/** What a card gives played, and what its carriage gives coupled; one of a single part gives it played. `does`: what it would do played now, for a card in the hand. */
export function givesOf(words: string, does?: readonly Does[]): readonly [Gives, Gives] {
  const [play, couple] = givesRead(words);
  return [does === undefined ? play : givesNow(play, does), couple];
}
/**
 * A card's Play line as its carriage does it (mechanics/train/lines-now.ts), in the signs its PLAY has in the hand, with what
 * it comes to; and what it takes of hers, which no sign of a card in the hand says: that one she need not play.
 */
export function lineGives(words: string, line: Pick<LineNow, "does" | "takes" | "times">): readonly Sign[] {
  const counted = new Map<string, string>(line.does.map((x) => [DOES[x.do], comesTo(x)]));
  const printed = givesRead(words)[0].signs.flatMap((s): Sign[] => (s.glyph === undefined || counted.has(s.glyph) || s.waits === true || s.glyph === "light" ? [] : [{ ...s, text: `${s.text ?? ""}${line.times > 1 ? `×${line.times}` : ""}` }]));
  const { money, block, alight } = line.takes;
  return [
    ...[...counted].map(([glyph, text]) => ({ glyph: glyph as GlyphName, text })),
    ...printed,
    ...(money > 0 ? [{ glyph: "gold", text: `−${money}` } as const] : []),
    ...(block > 0 ? [{ glyph: "guard", text: `−${block}` } as const] : []),
    ...(alight > 0 ? [{ glyph: "light", text: String(alight) } as const] : []),
  ];
}
const READ = new Map<string, readonly [Gives, Gives]>();
function givesRead(words: string): readonly [Gives, Gives] {
  const had = READ.get(words);
  if (had !== undefined) return had;
  const parts = cardSides(words);
  const [play, couple] = parts ?? [];
  const price = layPrice(words);
  const both = [
    play === undefined ? costGives(words) : halfGives(play.text),
    couple === undefined ? NOTHING : { ...halfGives(couple.text), ...(price === undefined ? {} : { price }) },
  ] as const;
  READ.set(words, both);
  return both;
}
