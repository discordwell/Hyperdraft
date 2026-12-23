// What a half of a card gives, read from its own words as signs, for a ticket too small for the sentence: the hand on a
// phone, and one a full hand on a desk covers. No sign says a thing its words do not. A sign whose number is not simply
// given waits (`Sign.waits`), and a half that says more than its signs do has `more`: ticket.tsx draws the first in the
// dashes of what is only foretold and the second as a corner folded over. No words are cut short for either. The owner,
// 2026-12-23, of every hand: "Words stand there whole or not at all: never three dots."
//
// With no letters or pictures in it, as sides.ts.

import type { CardMark } from "../../../packages/shell/src/game.ts";
import type { MarkRule } from "../../../packages/shell/src/ui/hand/marks.ts";
import type { GlyphName } from "./shape.tsx";
import { cardSides } from "./sides.ts";

/** `waits`: it comes only with something said before it ("Every third card …"), or so much for each of something there may be none of. */
export type Sign = CardMark & { readonly waits?: true };
/** One half of a card: its signs, two at the most, and whether it says more than they do. */
export type Gives = { readonly signs: readonly Sign[]; readonly more: boolean };

const COUNTED: Readonly<Record<string, number>> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
const TIMES: Readonly<Record<string, string>> = { double: "×2", triple: "×3" };
const SHARE: Readonly<Record<string, string>> = { "half of ": "½", "one and a half times ": "1½" };
const one = (n: string | undefined): string => (n === "a" || n === undefined ? "1" : n);

/** What each of its sentences gives, by the sign for it. A number the card takes from her or bears itself is none. */
const RULES: readonly MarkRule[] = [
  { find: /(?<!taken? |\d)(\d+) (?:(?:more )?damage|back\b)(?: (\w+) times)?/i, glyph: "hit", text: (m) => `${m[1]}${m[2] === undefined || COUNTED[m[2]] === undefined ? "" : `×${COUNTED[m[2]]}`}` },
  { find: /damage equal to/i, glyph: "hit", text: () => "=" },
  { find: /(\d+) Block/, glyph: "guard" },
  { find: /(?<=equal to )(half of |one and a half times )?your Block/, glyph: "guard", text: (m) => SHARE[m[1] ?? ""] ?? "" },
  { find: /(?:gain|generate|becomes) (\d+) Heat/i, glyph: "heat" },
  { find: /(double|triple) your Heat/i, glyph: "heat", text: (m) => TIMES[m[1]!.toLowerCase()]! },
  { find: /gain back (all|twice) the Heat/i, glyph: "heat", text: (m) => (m[1] === "all" ? "=" : "×2") },
  { find: /gain (\d+) more\b/, glyph: "guard", text: (m) => `+${m[1]}` },
  { find: /(double|triple) your Block/i, glyph: "guard", text: (m) => TIMES[m[1]!.toLowerCase()]! },
  { find: /foes' hits deal nothing/, glyph: "guard", text: () => "" },
  { find: /draws? (?:you )?(\d+|a) card/i, glyph: "draw", text: (m) => one(m[1]) },
  { find: /draw until you hold (\d+)/i, glyph: "draw", text: (m) => `→${m[1]}` },
  { find: /put (a|\d+) cop(?:y|ies) of/i, glyph: "draw", text: (m) => one(m[1]) },
  { find: /get back the last (\d+) cards/i, glyph: "draw" },
  { find: /comes back (?:to your hand|\d+ cheaper)/, glyph: "draw", text: () => "1" },
  { find: /(?:gain|gives? you) (\d+) energy/i, glyph: "energy" },
  { find: /activate/i, glyph: "fire" },
  { find: /highball (?:now|once)/i, glyph: "highball" },
  { find: /flag [\w ]+? for (\d+) turn/i, glyph: "exposed" },
  { find: /rattle [\w ]+? for (\d+) turn/i, glyph: "shaken" },
  { find: /couple the (?:last|top) (\d+) cards/i, glyph: "couple" },
  { find: /(?:last (\d+) destroyed carriages couple|couples) again/, glyph: "couple", text: (m) => m[1] ?? "" },
  { find: /(?:next|first) (?:(two|three) cards|card) you lay/, glyph: "flatcar", text: (m) => String(COUNTED[m[1] ?? ""] ?? 1) },
  { find: /work as if upgraded/, glyph: "upgrade", text: () => "" },
  { find: /set (?:your )?(two|three)?[\w ]*alight/i, glyph: "light", text: (m) => (m[1] === undefined ? "" : String(COUNTED[m[1]])) },
  { find: /(?<!with )\b(\d+|a) cows? (?:climbs? )?aboard/i, glyph: "cows", text: (m) => one(m[1]) },
  { find: /gains (\d+|a) cows? for every cow/, glyph: "cows", text: (m) => `×${m[1] === "a" ? 2 : Number(m[1]) + 1}` },
  { find: /gains (\d+|a) cows?\b/, glyph: "cows", text: (m) => one(m[1]) },
];
/** For a half whose sentences are none of those: the first of the game's own things it names. */
const NAMES: readonly (readonly [RegExp, GlyphName])[] = [[/highball/i, "highball"], [/energy/i, "energy"], [/alight/i, "light"], [/cinder/i, "cinder"], [/heat/i, "heat"], [/cows?\b/i, "cows"], [/hits?\b/i, "guard"], [/\bcouples?\b/i, "couple"], [/\bdraw/i, "draw"], [/block/i, "guard"], [/carriage/i, "flatcar"]];

/** The words a sign says already. */
const SAID = /\b(?:deal|gain|draw|generate|and|cards?|cow|s|a)\b|[\s.,;:]/gi;
const says = (words: string): boolean => words.replace(SAID, "") !== "";
/** What a number waits for, up to its comma: nothing in it is given. */
const FIRST = /\b(?:if|when|whenever|each time)\b[^,.;]*,/gi;
/** A number waits where its own sentence says one of these before it, or "for each" after it. */
const BEFORE = /\b(?:if|when|whenever|each time|every (?:second|third|fourth)|the first|next card|a foe that)\b|(?<!equal )\bto (?:\w+ )?$|\beach (?!turn|carriage|of )\w/i;
const AFTER = /^[^.;,]* for (?:each|every)\b/;

/** One half of a card in signs. */
function halfGives(words: string): Gives {
  const given = words.replace(FIRST, (c) => "·".repeat(c.length));
  const found = RULES.flatMap((r) => {
    const m = given.match(r.find);
    if (m === null) return [];
    const [from, to, text] = [m.index!, m.index! + m[0].length, r.text?.(m) ?? m[1]];
    // A share of what there is ("×2", "½") waits for nothing.
    const waits = !/^[×½=]/.test(text ?? "") && (BEFORE.test(words.slice(words.lastIndexOf(". ", from) + 1, from)) || AFTER.test(words.slice(to)));
    return [{ from, to, sign: { glyph: r.glyph, ...(text === undefined ? {} : { text }), ...(waits ? { waits } : {}) } as Sign }];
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
  return { signs: two.map((x) => (same ? { ...x.sign, waits: true } : x.sign)), more: says(words.slice(0, first.from)) || says(words.slice(two.at(-1)!.to)) };
}

const NOTHING: Gives = { signs: [], more: false };
const READ = new Map<string, readonly [Gives, Gives]>();
/** What a card gives played, and what its carriage gives coupled; one of a single part gives it played. */
export function givesOf(words: string): readonly [Gives, Gives] {
  const had = READ.get(words);
  if (had !== undefined) return had;
  const parts = cardSides(words);
  const [play, couple] = parts ?? [];
  const both = [
    // One that is never played (the Cinder) gives nothing, and says so in words.
    play === undefined ? { signs: [], more: says(words) } : halfGives(play.text),
    // What coupling costs is in no sign.
    couple === undefined ? NOTHING : / for \d/.test(couple.name) ? { ...halfGives(couple.text), more: true } : halfGives(couple.text),
  ] as const;
  READ.set(words, both);
  return both;
}
