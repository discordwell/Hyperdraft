// What an upgrade changes in what a thing says, word by word: the words that are new, and those that are gone with
// nothing in their place.

export type Piece = { readonly text: string; readonly as: "same" | "new" | "gone" };

/** A number, a word, a run of spaces, or one mark. */
const words = (s: string): string[] => s.match(/\d+(?:[.,]\d+)*%?|[\p{L}'’-]+|\s+|[^\s\p{L}\d]/gu) ?? [];

/** The pieces with neighbours of one kind made one. */
function joined(all: readonly Piece[]): Piece[] {
  const out: { text: string; as: Piece["as"] }[] = [];
  for (const p of all) {
    const last = out.at(-1);
    if (last?.as === p.as) last.text += p.text;
    else out.push({ ...p });
  }
  return out;
}

/**
 * `to` in pieces, against `from`: every piece as it stands in `to`, and between them the words of `from` that are gone
 * and have no new words in their place.
 */
export function changed(from: string, to: string): readonly Piece[] {
  const a = words(from);
  const b = words(to);
  // The longest run of words both hold, from each place on.
  const both = a.map(() => new Uint16Array(b.length + 1));
  both.push(new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) both[i]![j] = a[i] === b[j] ? both[i + 1]![j + 1]! + 1 : Math.max(both[i + 1]![j]!, both[i]![j + 1]!);
  const out: { text: string; as: Piece["as"] }[] = [];
  const put = (text: string, as: Piece["as"]): void => {
    const last = out.at(-1);
    if (last?.as === as) last.text += text;
    else out.push({ text, as });
  };
  for (let i = 0, j = 0; i < a.length || j < b.length; ) {
    if (i < a.length && j < b.length && a[i] === b[j]) (put(b[j]!, "same"), i++, j++);
    else if (j < b.length && (i >= a.length || both[i]![j + 1]! >= both[i + 1]![j]!)) put(b[j++]!, "new");
    else put(a[i++]!, "gone");
  }
  // A space alone between two changes belongs to them.
  for (let k = 1; k < out.length - 1; k++) if (out[k]!.as === "same" && /^\s+$/.test(out[k]!.text) && out[k - 1]!.as !== "same" && out[k + 1]!.as !== "same") out[k]!.as = out[k - 1]!.as === "new" || out[k + 1]!.as === "new" ? "new" : "gone";
  // Words gone beside words that are new were changed into them, and the new ones say it, as one piece.
  const told = joined(out);
  return joined(told.filter((p, k) => p.as !== "gone" || (told[k - 1]?.as !== "new" && told[k + 1]?.as !== "new" && p.text.trim() !== "")));
}
