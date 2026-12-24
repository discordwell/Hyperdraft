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

/** Words, each in one piece or in several, as runs: neighbours in one piece that are alike, new or as they were, are one run. */
function runsOf(words: readonly NowRun[]): readonly NowRun[] {
  const runs: { text: string; fresh: boolean }[][] = [];
  for (const word of words) {
    const last = runs[runs.length - 1];
    if (last?.length === 1 && word.length === 1 && last[0]!.fresh === word[0]!.fresh) last[0]!.text += ` ${word[0]!.text}`;
    else runs.push(word.map((p) => ({ ...p })));
  }
  return runs;
}

/** A stretch of a text, by its places in it. */
export type Stretch = { readonly start: number; readonly end: number };

/** The words with each stretch that is new in part, and so stands in several pieces, new as a whole. */
function keptWhole(words: readonly NowRun[], stretches: readonly Stretch[]): readonly NowRun[] {
  const out = [...words];
  for (const { start, end } of stretches) {
    let at = 0;
    const [here, fresh]: [number[], boolean[]] = [[], []];
    words.forEach((word, i) => {
      for (const p of word) {
        if (at < end && at + p.text.length > start) {
          if (here.at(-1) !== i) here.push(i);
          fresh.push(p.fresh);
        }
        at += p.text.length;
      }
      at++;
    });
    if (fresh.includes(true) && fresh.includes(false)) for (const i of here) out[i] = [{ text: words[i]!.map((p) => p.text).join(""), fresh: true }];
  }
  return out;
}

/** A piece of a text whose numbers moved: as it was, or a number (or the word in its place) that is now more or less. */
export type MovedPiece = { readonly text: string; readonly by: "more" | "less" | null };

/**
 * The same words with other numbers in them, each number that is not what it was told apart: more, or less. Words that
 * stand where a number was, or a number where words were ("Quiet." for "Loud 1."), are read as none.
 */
export function movedIn(before: string, after: string): readonly MovedPiece[] {
  const parts = wordDiff(before, after);
  const numberFrom = (words: readonly string[], i: number): number => Number(words.slice(i).join(" ").match(/\d+/)?.[0] ?? 0);
  const out: { text: string; by: MovedPiece["by"] }[] = [];
  const put = (text: string, by: MovedPiece["by"]): void => {
    const last = out.at(-1);
    if (last !== undefined && last.by === by) last.text += text;
    else out.push({ text, by });
  };
  // A number and the word after it stay on one line (keywords.ts `wordParts`), and the space between them is no part of either.
  const space = (): void => (out.length === 0 ? undefined : put(/\d$/.test(out.at(-1)!.text) ? "\u00a0" : " ", null));
  parts.forEach((p, k) => {
    if (p.kind === "old") return;
    const words = p.text.split(" "), prev = parts[k - 1], gone = prev?.kind === "old" ? prev.text.split(" ") : [];
    if (p.kind === "same") {
      space();
      return put(p.text, null);
    }
    words.forEach((word, i) => {
      space();
      const by = numberFrom(words, i) < numberFrom(gone, i) ? "less" : "more";
      const pieces = word.split(/(\d+)/).filter((x) => x !== "");
      for (const x of pieces) put(x, pieces.length === 1 || /\d/.test(x) ? by : null);
    });
  });
  return out;
}

/**
 * A text as it now stands, read against what it was: the words that are new, and in a word that has only another number
 * (a run of glyphs is one word, with no space in it) that number alone. `whole` tells the stretches of a text that are
 * read and drawn as one, a term's name: new in part, one is new as a whole. Regression (a card's upgrade page,
 * 2026-12-24): "One hand trick" made "Two hand tricks" was marked round its "hand", and drawn without the term's sign.
 * Regression (LN528, 2026-12-22): a card that says
 * "{glyph:hit}8\u00d71/2/4{glyph:cairn}" where it said 5 had the whole line marked, and the 8 in it could be overlooked.
 */
export function newIn(before: string, after: string, whole: (text: string) => readonly Stretch[] = () => []): readonly NowRun[] {
  const parts = wordDiff(before, after);
  const words: NowRun[] = [];
  parts.forEach((p, i) => {
    if (p.kind === "old") return;
    if (p.kind === "same") return void words.push(...p.text.split(" ").map((text) => [{ text, fresh: false }]));
    const before = parts[i - 1];
    let gone = before?.kind === "old" ? before.text.split(" ") : [];
    for (const now of p.text.split(" ")) {
      const at = gone.findIndex((was) => renumbered(was, now) !== null);
      const run = at < 0 ? null : renumbered(gone[at]!, now)!;
      if (at >= 0) gone = gone.slice(at + 1);
      words.push(run === null || run.length === 1 ? [{ text: now, fresh: true }] : run);
    }
  });
  return runsOf(keptWhole(words, whole(words.map((word) => word.map((p) => p.text).join("")).join(" "))));
}

/** A piece of a text as an upgrade changes it: what stays, or what it was with what stands there now (either may be empty: words added, or words gone). */
export type Change = { readonly text: string } | { readonly was: string; readonly now: string };

/** A word, and the stop or the comma after it as a word of its own that stands close to it. */
type Token = { readonly text: string; readonly close: boolean };
const tokensOf = (text: string): readonly Token[] =>
  text.split(/\s+/).filter((w) => w !== "").flatMap((w) => {
    const m = /^(.*[^.,;:!?])([.,;:!?]+)$/.exec(w);
    return m === null ? [{ text: w, close: false }] : [{ text: m[1]!, close: false }, { text: m[2]!, close: true }];
  });
/** One word in one and in many: "a card" made "2 cards" is another count of the same word. */
const inNumber = (a: string, b: string): boolean => a === b || `${a}s` === b || `${b}s` === a || `${a}es` === b || `${b}es` === a;
const said = (tokens: readonly Token[]): string => tokens.reduce((t, x) => (t === "" || x.close ? t + x.text : `${t} ${x.text}`), "");
const onlyStops = (tokens: readonly Token[]): boolean => tokens.every((t) => t.close);

/** The words struck and the words that come at one place: a word that only has another number is that word with its number changed, the rest is one change. */
function changesAt(gone: readonly Token[], come: readonly Token[], put: (close: boolean, pieces: readonly Change[]) => void): void {
  let was = gone;
  let now: Token[] = [];
  const phrase = (old: readonly Token[]): void => {
    if (old.length === 0 && now.length === 0) return;
    // A comma in the place of an "and" changes nothing that is read.
    if (onlyStops(now) && now.length > 0) put(true, [{ text: said(now) }]);
    else if (now.length > 1 && now[0]!.close) {
      // Words added after a comma: the comma is the sentence's, and the words are what is new.
      if (!onlyStops(old)) put(false, [{ was: said(old), now: "" }]);
      put(true, [{ text: now[0]!.text }]);
      put(false, [{ was: "", now: said(now.slice(1)) }]);
    } else if (now.length > 0 || !onlyStops(old)) put((now[0] ?? old[0])!.close, [{ was: onlyStops(old) ? "" : said(old), now: said(now) }]);
    now = [];
  };
  for (const t of come) {
    const at = was.findIndex((w) => /\d/.test(t.text) && renumbered(w.text, t.text) !== null);
    if (at < 0) {
      now.push(t);
      continue;
    }
    phrase(was.slice(0, at));
    const [a, b] = [piecesOf(was[at]!.text), piecesOf(t.text)];
    put(t.close, b.map((text, i) => (text === a[i] ? { text } : { was: a[i]!, now: text })));
    was = was.slice(at + 1);
  }
  phrase(was);
}

type Run = readonly Change[];
const inWords = (c: Change): boolean => !("text" in c) && !/^\d*$/.test(c.now + c.was);
const asNow = (run: Run): string => run.map((c) => ("text" in c ? c.text : c.now)).join("");
/** More places than this where a sentence's words change, and it is not the old sentence with a change in it. */
const REWRITTEN = 2;

/** A sentence whose words change in so many places is written as it now is: one mark, from the first of them to the last. */
function rewritten(sentence: readonly Run[]): readonly Run[] {
  const at = sentence.flatMap((run, i) => (run.some(inWords) ? [i] : []));
  if (sentence.flat().filter(inWords).length <= REWRITTEN) return sentence;
  const [first, last] = [at[0]!, at.at(-1)!];
  return [...sentence.slice(0, first), [{ was: "", now: sentence.slice(first, last + 1).map(asNow).filter((x) => x !== "").join(" ").replace(/ (?=[.,;:!?])/g, "") }], ...sentence.slice(last + 1)];
}

/**
 * A text and what an upgrade makes of it, written once: runs of pieces with no space between them, the words that stay and
 * each change in its place (`CardFace.was.inPlace`).
 */
export function changeIn(before: string, after: string): readonly Run[] {
  const sentences: Run[][] = [[]];
  for (const run of changesOf(before, after)) {
    sentences.at(-1)!.push(run);
    if (/[.!?]$/.test(asNow(run))) sentences.push([]);
  }
  return sentences.flatMap(rewritten);
}

/** The runs of `changeIn`, each change on its own. */
function changesOf(before: string, after: string): readonly Run[] {
  const [a, b] = [tokensOf(before), tokensOf(after)];
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i]![j] = inNumber(a[i]!.text, b[j]!.text) ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
  const out: Change[][] = [];
  const put = (close: boolean, pieces: readonly Change[]): void => {
    const last = out[out.length - 1];
    if (close && last !== undefined) last.push(...pieces);
    else out.push([...pieces]);
  };
  let [i, j] = [0, 0];
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && inNumber(a[i]!.text, b[j]!.text)) {
      put(b[j]!.close, [{ text: b[j]!.text }]);
      i++;
      j++;
      continue;
    }
    const [from, come] = [i, j];
    while ((i < a.length || j < b.length) && !(i < a.length && j < b.length && inNumber(a[i]!.text, b[j]!.text))) {
      if (i < a.length && (j >= b.length || lcs[i + 1]![j]! >= lcs[i]![j + 1]!)) i++;
      else j++;
    }
    changesAt(a.slice(from, i), b.slice(come, j), put);
  }
  return out;
}
