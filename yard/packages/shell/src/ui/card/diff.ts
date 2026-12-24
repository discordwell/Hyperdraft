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

/** Pieces of a changed text with no space between them, each new on it or as it was. */
export type NowRun = readonly { readonly text: string; readonly fresh: boolean }[];

/** A word's glyphs, its numbers with their signs, and what stands between them. */
const piecesOf = (word: string): readonly string[] => word.match(/\{[^}]*\}|[+\-\u2212]?\d+|[^{+\-\u2212\d]+|./gu) ?? [];
const isNumber = (piece: string | undefined): boolean => piece !== undefined && /\d/.test(piece) && !piece.startsWith("{");

/** A word that says what `was` did but for its numbers, piece by piece; null for one that says anything else. */
function renumbered(was: string, now: string): NowRun | null {
  const [a, b] = [piecesOf(was), piecesOf(now)];
  if (a.length !== b.length || !b.every((x, i) => x === a[i] || (isNumber(x) && isNumber(a[i])))) return null;
  const out: { text: string; fresh: boolean }[] = [];
  b.forEach((text, i) => {
    const last = out[out.length - 1];
    if (last !== undefined && last.fresh === (text !== a[i])) last.text += text;
    else out.push({ text, fresh: text !== a[i] });
  });
  return out;
}

/**
 * A text as it now stands, read against what it was: the words that are new, and in a word that has only another number
 * (a run of glyphs is one word, with no space in it) that number alone. Regression (LN528, 2026-12-22): a card that says
 * "{glyph:hit}8\u00d71/2/4{glyph:cairn}" where it said 5 had the whole line marked, and the 8 in it could be overlooked.
 */
export function newIn(before: string, after: string): readonly NowRun[] {
  const parts = wordDiff(before, after);
  const runs: { text: string; fresh: boolean }[][] = [];
  const word = (text: string, fresh: boolean): void => {
    const last = runs[runs.length - 1];
    if (last?.length === 1 && last[0]!.fresh === fresh) last[0]!.text += ` ${text}`;
    else runs.push([{ text, fresh }]);
  };
  parts.forEach((p, i) => {
    if (p.kind === "old") return;
    if (p.kind === "same") return word(p.text, false);
    const before = parts[i - 1];
    let gone = before?.kind === "old" ? before.text.split(" ") : [];
    for (const now of p.text.split(" ")) {
      const at = gone.findIndex((was) => renumbered(was, now) !== null);
      const run = at < 0 ? null : renumbered(gone[at]!, now)!;
      if (at >= 0) gone = gone.slice(at + 1);
      if (run === null || run.length === 1) word(now, true);
      else runs.push(run.map((x) => ({ ...x })));
    }
  });
  return runs;
}
