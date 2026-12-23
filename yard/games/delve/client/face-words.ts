// What a card says on its face, in plain words: the first thing it does ("Hit 5"), and the rest under it.
// For the stills of the three test hands the words are cut by hand here, a number of today's line standing where `{1}`
// says (the first number of the line of signs, `{2}` the second), so a raised card says its own numbers.

/** `first`: a verb and its number, a word alone, or "" for a card with nothing to say large. `rest`: what else it does, a sentence each; one that begins small goes on from `first`. */
export type FaceWords = { readonly first: string; readonly rest: readonly string[] };

const WORDS: Readonly<Record<string, FaceWords>> = {
  delve_pick: { first: "Hit {1}", rest: ["or dig {2}."] },
  delve_mattock: { first: "Hit {1}", rest: ["or dig {2}."] },
  delve_chisel: { first: "Hit {1}", rest: ["the last foe.", "The next card gains a level."] },
  delve_sledge: { first: "Hit {2}", rest: ["every foe.", "Counts as {1} tools."] },
  delve_crowbar: { first: "Hit {1}", rest: ["What is left over hits the next foe twice as hard, and so on."] },
  delve_weakspot: { first: "Hit {1}", rest: ["for each different status on the foe."] },
  delve_wall: { first: "Wall {1}", rest: ["+{2} each turn."] },
  delve_brace: { first: "Guard {1}", rest: ["{2} more if the next card digs."] },
  delve_lamp: { first: "Light", rest: ["on every foe, all fight."] },
  delve_landslide: { first: "Hit {1}", rest: ["every foe, 3 times with two.", "Throw down your Cairns."] },
  delve_temper: { first: "", rest: ["Tools to its right gain a level, and one more each turn."] },
  delve_lightroom: { first: "", rest: ["With three lights, cards after it gain a level; with four, 3.", "A light. Noise 1."] },
  delve_rubble: { first: "", rest: ["You can't lay it. It stays in your deck."] },
};

/** The words of a card whose line of signs is `line`, or null for one with none yet. */
export function faceWords(id: string | undefined, line: string): FaceWords | null {
  const words = id === undefined ? undefined : WORDS[id];
  if (words === undefined) return null;
  const numbers = line.replace(/\{glyph:[^}]+\}/g, " ").match(/\d+/g) ?? [];
  const said = (s: string): string => s.replace(/\{(\d)\}/g, (_, n: string) => numbers[Number(n) - 1] ?? "?");
  return { first: said(words.first), rest: words.rest.map(said) };
}
