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
  // Changes with no more than a space of both between them are one change. Its new words, and every space `to` has among
  // them, say it as one piece; the words gone were changed into them, and are told only where nothing new stands there.
  // Regression (2026-12-23): "by a third of its" into "by half its" lost the space, and read "by halfits".
  const told: Piece[] = [];
  for (let k = 0; k < out.length; ) {
    if (out[k]!.as === "same") {
      told.push(out[k++]!);
      continue;
    }
    let end = k + 1;
    while (end < out.length && (out[end]!.as !== "same" || (/^\s+$/.test(out[end]!.text) && end + 1 < out.length))) end++;
    const change = out.slice(k, end);
    const text = (of: readonly Piece[]): string => of.map((p) => p.text).join("");
    const [all, stands] = [text(change), text(change.filter((p) => p.as !== "gone"))];
    if (change.some((p) => p.as === "new")) told.push({ text: stands, as: "new" });
    else if (stands !== "") told.push({ text: all.trimEnd(), as: "gone" }, { text: stands, as: "same" });
    else if (all.trim() !== "") told.push({ text: all, as: "gone" });
    k = end;
  }
  return joined(told);
}
