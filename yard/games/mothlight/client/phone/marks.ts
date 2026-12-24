// What a card does, short enough for a card at rest in a phone's hand: the numbers of its own words, each with its sign.
// Only what it does when played: what waits for a turn, a card or an "if" is left to the whole card, a tap away.

export type Mark = { readonly glyph: string; readonly n: string };

const LATER = /^(if|while|when|whenever|after|at the|next turn|end your turn)\b/i;
const SIGNS: readonly (readonly [RegExp, string])[] = [
  [/\bgain (\d+) block/i, "guard"],
  [/\b(?:gain|give a foe) (\d+) flame/i, "grit"],
  [/\b(\d+) bleeding/i, "bleeding"],
  [/\b(\d+) exposed/i, "exposed"],
  [/\b(\d+) shaken/i, "shaken"],
  [/\bgain (\d+) energy/i, "energy"],
  [/\bdraw (\d+) cards?/i, "draw"],
];

export function marksOf(text: string): readonly Mark[] {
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
    }
    from += said.length;
  }
  return marks.sort((a, b) => a.at - b.at).map((x) => x.mark);
}
