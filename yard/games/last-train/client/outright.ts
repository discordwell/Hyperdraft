// What a half of a card does outright, as signs, and the words left for what waits on something (ticket.tsx draws both;
// phone/band.tsx the signs alone). Three signs and no more: the blow and its number as it stands over a foe, the shield
// and its number as it stands on her plate, the flame and its number as it stands on the engine. A sign comes first in its
// half and is never inside a sentence; a number that waits on something ("16 if you've spent Heat") stays in its words.
// The card's whole words are the face of a card pointed at or held, and what is read aloud. Pure.

/** A sign and its number: `n` as it is written, "2" or "5\u00d72" (five times two, as a foe's sign says it). */
export type Sign = { readonly glyph: "hit" | "guard" | "heat"; readonly n: string };
/** A half of a card at a look: its signs, and what is said after them ("" for nothing). */
export type Look = { readonly signs: readonly Sign[]; readonly rest: string };

const TIMES: Readonly<Record<string, number>> = { twice: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
const HIT = /^deal (\d+) damage(?: (?:(twice)|(three|four|five|six|seven|eight) times))?(?! equal| for| back|, for| to every foe for)( to every foe(?: aboard)?)?/i;
const GUARD = /^gain (\d+) Block(?! for)/i;
const HEAT = /^generate (\d+) Heat(?! for)/i;

/** The act a text begins with, where it is one outright: its sign, the words that follow the number ("every foe"), and how long it is. */
function actAt(text: string): { readonly sign: Sign; readonly to: string; readonly long: number } | null {
  const hit = HIT.exec(text);
  if (hit !== null) {
    const times = hit[2] ?? hit[3];
    return { sign: { glyph: "hit", n: times === undefined ? hit[1]! : `${TIMES[times.toLowerCase()]}\u00d7${hit[1]}` }, to: (hit[4] ?? "").replace(" to ", ""), long: hit[0].length };
  }
  const guard = GUARD.exec(text);
  if (guard !== null) return { sign: { glyph: "guard", n: guard[1]! }, to: "", long: guard[0].length };
  const heat = HEAT.exec(text);
  return heat === null ? null : { sign: { glyph: "heat", n: heat[1]! }, to: "", long: heat[0].length };
}

const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
/** What may be done after an act beside it with nothing changed: the act goes first, so that its sign does. */
const BESIDE = /^((?:Draw (?:a card|\d+ cards)|Put \d+ Cinders? in your hand|Clear (?:your|\d+) Drag)) and ((?:generate|gain) \d+ (?:Heat|Block))\.(.*)$/;

/** Said shorter beside a sign or on the stub, where the carriage itself is what is read: "it" is this carriage, and "again" is what the sign says. */
const SHORT: readonly (readonly [RegExp, string])[] = [
  [/^Whenever you couple another card, this carriage activates again\./, "Again whenever you couple another card."],
  [/^The first card you play each turn activates this carriage again\./, "Again after the first card you play each turn."],
  [/^The first two cards you play each turn activate this carriage once each\./, "Again after each of the first two cards you play each turn."],
  [/\b([Ww])hen this carriage is destroyed\b/g, "$1hen it's destroyed"],
  [/\bThen a cow climbs aboard this carriage\b/, "Then a cow climbs aboard"],
  [/\b(a cow climbs|\d+ cows climb) aboard this carriage\b/g, "$1 aboard"],
  [/ on (?:an |your )?empty carriages?\b/g, ""],
  [/, blocked or not\b/g, ""],
  [/\bThe next card you play this turn costs (\d+) less\b/, "Your next card this turn costs $1 less"],
];

/** A half's words (sides.ts) as they are looked at. */
export function lookOf(words: string): Look {
  const signs: Sign[] = [];
  const beside = BESIDE.exec(words);
  let text = beside === null ? words : `${capital(beside[2]!)}. ${beside[1]}.${beside[3]}`;
  let to = "";
  for (;;) {
    const act = actAt(text);
    if (act === null || to !== "") break;
    const after = text.slice(act.long);
    signs.push(act.sign);
    to = act.to;
    const joined = /^(\. ?|, and (?=again)| now and |, (?=plus|twice)|; | and |$)/.exec(after);
    if (joined === null) {
      text = after.trim();
      break;
    }
    const rest = after.slice(joined[0].length);
    if (joined[0] === " and ") text = actAt(rest) === null ? capital(rest) : rest;
    else if (joined[0].startsWith(".") || joined[0] === "") text = rest;
    else {
      text = joined[0] === "; " ? `or ${rest}` : joined[0] === ", and " || joined[0] === " now and " ? `and ${rest}` : rest;
      break;
    }
  }
  const rest = SHORT.reduce((t, [find, put]) => t.replace(find, put), text.trim());
  return { signs, rest: to === "" ? rest : rest === "" ? `${to}` : /^[a-z\d]/.test(rest) ? `${to}, ${rest}` : `${to}. ${rest}` };
}

/** What laying a card costs, said by the name of its second part ("Couple for 1"); null where it is the card's own cost. */
export const coupleCost = (name: string): string | null => /ouple for (\d+)$/.exec(name)?.[1] ?? null;

/** A stub that does what the top half does, once its carriage is destroyed, says no more than that. */
export function sameLost(play: Look, couple: Look): Look | null {
  const then = /^When it's destroyed, (.*)$/.exec(couple.rest)?.[1];
  return then !== undefined && couple.signs.length + play.signs.length === 0 && capital(then) === play.rest ? { signs: [], rest: "The same, when it's destroyed." } : null;
}

type Mark = { readonly glyph?: string; readonly text?: string };
/** A half on a slip or in a hand of ten, where no sentence stands: its signs, and "\u2026" where it says more; with none, the sign of the first thing it does with no number, for the number waits on something. */
export function slipMarks(words: string, marks: readonly Mark[]): readonly Mark[] {
  const { signs, rest } = lookOf(words.trim());
  const more: readonly Mark[] = rest === "" || rest === "every foe" ? [] : [{ text: "\u2026" }];
  if (signs.length > 0) return [...signs.map((s) => ({ glyph: s.glyph, text: s.n })), ...more];
  const glyph = marks.find((m) => m.glyph !== undefined)?.glyph;
  return glyph === undefined ? [{ text: "\u2026" }] : [{ glyph, text: "\u2026" }];
}
