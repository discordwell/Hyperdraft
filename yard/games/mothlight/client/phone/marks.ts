// What a card does, short enough for a card at rest in a phone's hand: the numbers of its own words, each with its sign.
// Only what it does when played: what waits for a turn, a card or an "if" is left to the whole card, a tap away.

export type Mark = { readonly glyph: string; readonly n: string };

// "With 1 energy left, gain 4 Flame" showed the Flame at any energy, and Ripples' "Each of your next 2 turns, deal 12" a second blow now (2026-12-25).
const LATER = /^(if|with|while|when|whenever|after|at the|next turn|each (?:time|of your next)|end your turn|for each, the next)\b/i;
/** What has no number of its own. */
const PLAIN: readonly (readonly [RegExp, Mark])[] = [
  [/\beat (?:all of a foe's|the) block\b/i, { glyph: "guard", n: "" }],
  [/\bput out every light\b/i, { glyph: "lantern-out", n: "" }],
  [/\bdouble your energy\b/i, { glyph: "energy", n: "×2" }],
];
const SIGNS: readonly (readonly [RegExp, string])[] = [
  [/\bgain (\d+) block/i, "guard"],
  [/\b(?:gain|give a foe) (\d+) flame/i, "grit"],
  [/\b(\d+) bleeding/i, "bleeding"],
  [/\b(\d+) exposed/i, "exposed"],
  [/\b(\d+) shaken/i, "shaken"],
  [/\bgain (\d+) energy/i, "energy"],
  [/\bdraw (\d+) cards?/i, "draw"],
];

/** `one`: played now, it leaves 1 energy. "Gain 4 Flame, or 6 with 1 energy left" showed 4 then, and gave 6 (a new player, 2026-12-27). */
export function marksOf(words: string, one = false): readonly Mark[] {
  const text = one ? words.replace(/\d+ (\w+), or (\d+) with 1 energy left/g, "$2 $1") : words;
  const marks: { at: number; mark: Mark }[] = [];
  let from = 0;
  for (const said of text.split(/(?<=\.)\s+/)) {
    if (!LATER.test(said)) {
      const hit = /\bdeal (\d+)(?:(?:, \d+)* or (\d+))? damage([^.]*)/i.exec(said);
      if (hit !== null) {
        const times = /\btwice\b/i.test(hit[3]!) ? 2 : Number(/\b(\d+) times\b/i.exec(hit[3]!)?.[1] ?? 1);
        marks.push({ at: from + hit.index, mark: { glyph: "hit", n: hit[2] !== undefined ? `${hit[1]}–${hit[2]}` : times > 1 ? `${times}×${hit[1]}` : hit[1]! } });
      }
      for (const [re, glyph] of SIGNS) {
        const m = re.exec(said);
        if (m !== null) marks.push({ at: from + m.index, mark: { glyph, n: m[1]! } });
      }
      for (const [re, mark] of PLAIN) {
        const m = re.exec(said);
        if (m !== null) marks.push({ at: from + m.index, mark });
      }
    }
    from += said.length;
  }
  return marks.sort((a, b) => a.at - b.at).map((x) => x.mark);
}
