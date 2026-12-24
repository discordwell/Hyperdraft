// Study's diff on the card itself (screen R4): the card's text now against its
// upgraded text, word by word. Pure, so tests check it without a browser.

/** A run of words in Study's diff: kept from the card as it is, struck from it, or new on the upgrade. */
export type DiffPart = { readonly kind: "same" | "old" | "new"; readonly text: string };

/** A word without the stop or comma after it: "Exposed." became "Exposed to all enemies.", and Exposed did not change. */
const bare = (word: string): string => word.replace(/[.,:]+$/, "");

/** Words kept between two changes that rewrote at least `REWRITTEN` words each: left standing alone they read as neither text. */
const STRAY = 2;
const REWRITTEN = 3;

/**
 * Study's diff (SPEC §7.5; screen R4, 2026-12-05: "what the upgrade changes shown on the card itself (the changed
 * number or words marked, the old value struck beside it)"): the card's text now against its upgraded text, word by
 * word (a longest common subsequence), as runs of kept, struck and new words in reading order, each struck run just
 * before the new run that replaces it. A sentence said anew is struck and written as a whole.
 */
export function wordDiff(before: string, after: string): readonly DiffPart[] {
  const a = before.split(/\s+/).filter((w) => w !== "");
  const b = after.split(/\s+/).filter((w) => w !== "");
  const same = (i: number, j: number): boolean => bare(a[i]!) === bare(b[j]!);
  // lcs[i][j]: the common subsequence length of a[i..] and b[j..].
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i]![j] = same(i, j) ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
  // Kept words between changes: each change is the old words struck and the new words in their place.
  type Piece = { readonly kept: string[]; readonly was: string[]; readonly old: string[]; readonly fresh: string[] };
  const piece = (): Piece => ({ kept: [], was: [], old: [], fresh: [] });
  let pieces: Piece[] = [piece()];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    let last = pieces.at(-1)!;
    if (i < a.length && j < b.length && same(i, j)) {
      if (last.old.length + last.fresh.length > 0) pieces.push((last = piece()));
      last.was.push(a[i++]!);
      last.kept.push(b[j++]!);
    } else if (i < a.length && (j >= b.length || lcs[i + 1]![j]! >= lcs[i]![j + 1]!)) last.old.push(a[i++]!);
    else last.fresh.push(b[j++]!);
  }
  const rewrites = (p: Piece): boolean => p.old.length + p.fresh.length >= REWRITTEN;
  pieces = pieces.reduce<Piece[]>((out, p) => {
    const before = out.at(-1);
    if (before === undefined || p.kept.length > STRAY || !rewrites(before) || !rewrites(p)) return [...out, p];
    before.old.push(...p.was, ...p.old);
    before.fresh.push(...p.kept, ...p.fresh);
    return out;
  }, []);
  const part = (kind: DiffPart["kind"], words: readonly string[]): DiffPart[] => (words.length === 0 ? [] : [{ kind, text: words.join(" ") }]);
  return pieces.flatMap((p) => [...part("same", p.kept), ...part("old", p.old), ...part("new", p.fresh)]);
}
