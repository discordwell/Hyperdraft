// The sentences of `content/` that a page needs beside the names.

import * as words from "../content/words.ts";

type Said = { readonly says: string; readonly choices: Readonly<Record<string, string>> };
const SIGNALS = (words as unknown as { readonly SIGNAL_WORDS?: Readonly<Record<string, Said>> }).SIGNAL_WORDS ?? {};
const plain = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1);
export function signalWords(id: string): Said {
  return SIGNALS[id] ?? { says: "", choices: new Proxy({}, { get: (_t, k) => (typeof k === "string" ? plain(k) : undefined) }) };
}
export const beginWords: Readonly<Record<string, string>> = words.BEGIN_WORDS;
