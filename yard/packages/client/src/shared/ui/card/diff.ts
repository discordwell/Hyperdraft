// Study's diff on the card itself (screen R4): the card's text now against its
// upgraded text, word by word. Pure, so tests check it without a browser.

/** A run of words in Study's diff: kept from the card as it is, struck from it, or new on the upgrade. */
export type DiffPart = { readonly kind: "same" | "old" | "new"; readonly text: string };

/**
 * Study's diff (SPEC §7.5; screen R4, 2026-12-05: "what the upgrade changes shown on the card itself (the changed
 * number or words marked, the old value struck beside it)"): the card's text now against its upgraded text, word by
 * word (a longest common subsequence), as runs of kept, struck and new words in reading order, each struck run just
 * before the new run that replaces it.
 */
export function wordDiff(before: string, after: string): readonly DiffPart[] {
  const a = before.split(/\s+/).filter((w) => w !== "");
  const b = after.split(/\s+/).filter((w) => w !== "");
  // lcs[i][j]: the common subsequence length of a[i..] and b[j..].
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i]![j] = a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
  const words: { kind: DiffPart["kind"]; word: string }[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      words.push({ kind: "same", word: b[j]! });
      i++;
      j++;
    } else if (i < a.length && (j >= b.length || lcs[i + 1]![j]! >= lcs[i]![j + 1]!)) words.push({ kind: "old", word: a[i++]! });
    else words.push({ kind: "new", word: b[j++]! });
  }
  const out: { kind: DiffPart["kind"]; text: string }[] = [];
  for (const w of words) {
    const last = out[out.length - 1];
    if (last !== undefined && last.kind === w.kind) last.text += ` ${w.word}`;
    else out.push({ kind: w.kind, text: w.word });
  }
  return out;
}
