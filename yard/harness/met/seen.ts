// Finds a game's written lines in what a page says: by their words in order, whatever stands between them (a mark, a tag, a
// capital, a sign), and round what the game put into them.

import { idOf } from "./pictures.ts";

/** A text's words, with no marks and no capitals: "It's cold." is `its cold`. */
const wordsOf = (text: string): string[] => text.toLowerCase().replace(/['’]/g, "").match(/[\p{L}\p{N}]+/gu) ?? [];

const ENTITY: Readonly<Record<string, string>> = { "&#x27;": "'", "&quot;": '"', "&lt;": "<", "&gt;": ">", "&amp;": "&" };
/** What a page's markup says: its text, and what stands in the attributes that are shown or read out. */
export function saidIn(markup: string): string {
  const shown = [...markup.matchAll(/ (?:aria-label|aria-description|title|alt|placeholder|data-tip|data-tip-line|data-tip-math|value)="([^"]*)"/g)].map((m) => m[1]!);
  return [markup.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, " "), ...shown].join(" \n ").replace(/&(?:#x27|quot|lt|gt|amp);/g, (e) => ENTITY[e]!);
}

/** Finds the game's pictures, each by its folder and file (`part/crane.webp`): those a page's markup holds, and those of which the rules name the thing to it. */
export function picturesFrom(names: readonly string[]): { readonly held: (markup: string) => readonly string[]; readonly named: (told: string) => readonly string[] } {
  const all = new Set(names);
  const by = new Map<string, string[]>();
  const plain = (s: string): string => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  for (const n of names) for (const id of new Set(Object.values(idOf(n)).map(plain))) by.set(id, [...(by.get(id) ?? []), n]);
  return {
    held: (markup) => [...markup.matchAll(/([\w@-]+\/[\w.@-]+)["')?&]/g)].map((m) => m[1]!).filter((x) => all.has(x)),
    named: (told) => [...new Set(told.split(/\s+/))].flatMap((x) => (x.length > 60 ? [] : (by.get(plain(x)) ?? by.get(plain(x.slice(x.lastIndexOf("/") + 1))) ?? []))),
  };
}

/** How many words may stand where the game puts something in. */
const GAP = 14;
/** How much of a line is looked for: a page may cut a long one into captions, and shows the first. */
const HEAD = 7;

export type Finder = (text: string) => readonly number[];

/** Looks for all of `lines` at once; gives the places in the list of those a text says. `none`: those too short to look for. */
export function finder(lines: readonly string[]): { readonly find: Finder; readonly none: ReadonlySet<number> } {
  const none = new Set<number>();
  type Sought = { readonly i: number; readonly parts: readonly (readonly string[])[] };
  const by = new Map<string, Sought[]>();
  for (const [i, line] of lines.entries()) {
    // A word that touches what is put in ("{n}s", "Wound{}") is half a word: it is left out.
    const parts = line.replace(/[\p{L}\p{N}'’]*\{[^{}\s]{0,24}\}[\p{L}\p{N}'’]*/gu, "\u0000").split("\u0000").map(wordsOf).filter((p) => p.length > 0);
    const longest = parts.reduce<readonly string[]>((a, b) => (b.length > a.length ? b : a), []);
    if (longest.length < 2) {
      none.add(i);
      continue;
    }
    // Begun from its first part of two words: one word alone would be found everywhere.
    const from = parts.findIndex((p) => p.length >= 2);
    const head: string[][] = [];
    for (let i = from, n = 0; i < parts.length && n < HEAD; i++) {
      head.push(parts[i]!.slice(0, HEAD - n));
      n += head.at(-1)!.length;
    }
    const key = `${parts[from]![0]} ${parts[from]![1]}`;
    const had = by.get(key);
    const sought = { i, parts: head };
    if (had === undefined) by.set(key, [sought]);
    else had.push(sought);
  }
  const at = (words: readonly string[], part: readonly string[], i: number): boolean => part.every((w, k) => words[i + k] === w);
  return {
    none,
    find(text) {
      const words = wordsOf(text);
      const out = new Set<number>();
      for (let i = 0; i + 1 < words.length; i++) {
        for (const s of by.get(`${words[i]} ${words[i + 1]}`) ?? []) {
          if (out.has(s.i) || !at(words, s.parts[0]!, i)) continue;
          let end = i + s.parts[0]!.length;
          const all = s.parts.slice(1).every((part) => {
            for (let j = end; j <= end + GAP; j++) if (at(words, part, j)) return (end = j + part.length), true;
            return false;
          });
          if (all) out.add(s.i);
        }
      }
      return [...out];
    },
  };
}
