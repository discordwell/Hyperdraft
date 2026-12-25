// What the page and the interface tell in other words, for `told.ts`: pairs that no count of words can match, each with
// its reason, so that the next run does not name them again. A pair is met only where the other side says its part: with
// `by` taken out of the text, the sentence is a gap again. A number caught in brackets by both has to be the same one.
// Kept short: a fact that the interface lacks is told to whoever makes it, and is not written down here.

export type Known = { readonly says: RegExp; /** What the other side says for it; null: rightly not told there. */ readonly by: RegExp | null; readonly why: string };
export type Pairs = { /** Sentences of the page. */ readonly page: readonly Known[]; /** Parts of the text. */ readonly text: readonly Known[] };

/** In every game on the shell. */
const ALL: Pairs = {
  page: [
    { says: /^Taken off a hit before health\.$/, by: /Block: Stops that much of a hit/, why: "what Block does, on the shell's plate" },
    { says: /^Falls$/, by: /falls: nothing is left|is defeated|is beaten/i, why: "a foe that a card held over it would finish" },
    { says: /^Next, nothing\.$/, by: /does nothing/, why: "a foe that means to do nothing" },
    { says: /^(?:Press|Drag|Scroll|Point)\b[^:]*\.$/, by: null, why: "how a thing on the page is taken hold of" },
    { says: /^In no order\.$/, by: /\(\d+ unseen\)/, why: "the draw pile hides its order" },
    { says: /^You went another way\.$/, by: /\(passed\)/, why: "a place gone by" },
    { says: /^Done\.$/, by: /\(taken\)/, why: "a place one has been at" },
  ],
  text: [
    { says: /^finish the choice on the screen first$/, by: null, why: "the page lets nothing else be pressed" },
    { says: /^deck \d+$/, by: null, why: "it stands on the deck in the corner, with the frame" },
    { says: /^\d+ unseen$/, by: null, why: "the page says that the pile has no order it tells" },
    { says: /^common$/, by: null, why: "the page marks the rarer ones alone" },
    { says: /^[^:]+:$/, by: null, why: "a heading of the text" },
    { says: /^Clear the room and the fight is won\.$|^beat the \d+ standing to win the fight\.$/, by: null, why: "the page shows who stands, and that is all there is to win" },
  ],
};

const GAMES: Readonly<Record<string, Pairs>> = {
  santa: {
    page: [
      { says: /^It uses (\d+), and you have nothing left until the reset\.$/, by: /it costs (\d+) energy(?: to hit)? and you have 0/, why: "a card the limit does not pay for" },
      { says: /^It uses (\d+), and you have (\d+) left until the reset\.$/, by: /it costs (\d+) energy(?: to hit)? and you have (\d+)/, why: "the same with something left" },
      { says: /^(\d+) minutes back at most, or improve 1 card\.$/, by: /heal (\d+) at most, or make 1 card better/, why: "a time border" },
      { says: /^Only one way leads on from here, to /, by: /\d[a-z] [^|>]*> \d+[a-z]\b/, why: "the map's own lines have the ways" },
      { says: /^(?:KEEP A CARD|KEEP THEM)$/, by: /\d+\. Keep /, why: "the answers say what is asked" },
      { says: /^Take none$/, by: /\d+\. (?:leave|skip)/, why: "the answer that takes nothing" },
      { says: /^.+ costs 1$/, by: /^ *Haiku: /, why: "the page draws what it costs, with an antler for the first two that Haiku carries; the text has the nought" },
      { says: /^(?:Hit|Arrives)$/, by: /intends|does nothing/, why: "the name of a sign over a foe, for what the text has in words" },
      { says: /^End the turn now and it is morning\.$/, by: /the run is lost/, why: "no minutes left" },
      { says: /^Nobody came by here\.$/, by: /\(passed\)/, why: "a house gone by" },
    ],
    text: [
      { says: /^Ahead$/, by: null, why: "a heading of the text" },
      { says: /^heal \d+ at most$|^or make 1 card better$/, by: null, why: "a time border: \"21 minutes back at most, or improve 1 card\"" },
    ],
  },
};

export const knownOf = (id: string): Pairs => ({ page: [...ALL.page, ...(GAMES[id]?.page ?? [])], text: [...ALL.text, ...(GAMES[id]?.text ?? [])] });

/** Whether one of these pairs is this sentence, and the other side says its part. */
export function toldSo(sentence: string, other: string, pairs: readonly Known[]): boolean {
  return pairs.some((k) => {
    const said = k.says.exec(sentence);
    if (said === null) return false;
    if (k.by === null) return true;
    const numbers = said.slice(1);
    return [...other.matchAll(new RegExp(k.by.source, `${k.by.flags.replace(/[gm]/g, "")}gm`))].some((m) => numbers.every((n, i) => m[i + 1] === undefined || m[i + 1] === n));
  });
}
