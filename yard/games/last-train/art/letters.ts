// The signs the game's own letters have to hold, read from the words themselves: every sign a string, a template or a
// line of markup in the source can put on a page, in the game, in the shell its pages stand in and in the wiki. A sign
// the letters lack is drawn in the machine's own face in the middle of a word. art/letters.py cuts the two files in
// client/fonts from it:
//
//   python3 games/last-train/art/letters.py <a folder with Archivo's two variable files>
//
// From yard/, `node games/last-train/art/letters.ts` prints the signs as that script reads them, and with `held` it stops
// with an error where a file in client/fonts lacks one, or draws what is no letter: that script asks it last.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { brotliDecompressSync } from "node:zlib";
import type { Node } from "../../../packages/shell/node/ast.ts";
import { parser, textOf, under } from "../../../packages/shell/node/ast.ts";

const YARD = join(import.meta.dirname, "../../..");
/** Where words a player reads are written. */
const WRITTEN = ["games/last-train", "packages/core/src", "packages/protocol/src", "packages/shell/src", "packages/wiki/src"] as const;
/** Folders of the game that write nothing a player reads. */
const UNREAD = new Set(["art", "audio", "node_modules", "players", "test", "tools"]);

/** Marks Archivo has no drawing of, and so are the machine's own wherever they stand: a menu's bars, a cross that shuts, the wiki's arrows, diamond and star, a Mac's key. */
const NOT_LETTERS: ReadonlySet<string> = new Set("≡✕▸▾◆★⌘");

const sources = (dir: string): readonly string[] =>
  readdirSync(join(YARD, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (UNREAD.has(e.name) ? [] : sources(`${dir}/${e.name}`)) : /\.(tsx?|json)$/.test(e.name) ? [`${dir}/${e.name}`] : []));

/** Every sign the source can write, each with one file that writes it. Every printable ASCII one is among them: a seed or a name a player types may be any. */
async function signsWritten(): Promise<ReadonlyMap<string, string>> {
  const parse = await parser();
  const signs = new Map<string, string>();
  for (let c = 32; c < 127; c++) signs.set(String.fromCharCode(c), "ASCII");
  for (const file of WRITTEN.flatMap(sources)) {
    const say = (words: string) => {
      // What draws nothing (a line's end, a mark of the page's own) needs no letter.
      // A title and a card's name are drawn in capitals, so "é" needs its "É" as well.
      for (const sign of words + words.toUpperCase()) if (!signs.has(sign) && !/\p{C}/u.test(sign)) signs.set(sign, file);
    };
    const text = readFileSync(join(YARD, file), "utf8");
    if (file.endsWith(".json")) say(text);
    else {
      const read = (n: Node): void => {
        say(textOf(n) ?? (n.type === "JSXText" ? (n["value"] as string) : ""));
        under(n, read);
      };
      read(parse(file, text));
    }
  }
  return signs;
}

/** The signs a woff2 file draws, from its own table of them (`cmap`, format 4: every sign the letters hold is under U+10000). */
function signsIn(file: Buffer): ReadonlySet<string> {
  if (file.toString("latin1", 0, 4) !== "wOF2") throw new Error("not a woff2 file");
  const tables = file.readUInt16BE(12);
  let at = 48;
  const number = () => {
    for (let n = 0; ; ) {
      const b = file[at++]!;
      n = n * 128 + (b & 127);
      if (b < 128) return n;
    }
  };
  // The tags woff2 writes as a number: `cmap` is the first, `glyf` and `loca` the two whose stored length is another.
  const [CMAP, GLYF, LOCA] = [0, 10, 11];
  let from = 0;
  let cmap: readonly [number, number] | null = null;
  for (let i = 0; i < tables; i++) {
    const flags = file[at++]!;
    const tag = flags & 63;
    if (tag === 63) at += 4;
    const whole = number();
    const changed = tag === GLYF || tag === LOCA ? flags >> 6 !== 3 : flags >> 6 !== 0;
    const long = changed ? number() : whole;
    if (tag === CMAP) cmap = [from, whole];
    from += long;
  }
  if (cmap === null) throw new Error("the file has no table of its signs");
  const table = brotliDecompressSync(file.subarray(at, at + file.readUInt32BE(20))).subarray(cmap[0], cmap[0] + cmap[1]);
  const signs = new Set<string>();
  for (let i = 0; i < table.readUInt16BE(2); i++) {
    const sub = table.subarray(table.readUInt32BE(4 + i * 8 + 4));
    if (sub.readUInt16BE(0) !== 4) continue;
    const segments = sub.readUInt16BE(6) / 2;
    for (let s = 0; s < segments; s++) {
      const last = sub.readUInt16BE(14 + s * 2);
      const first = sub.readUInt16BE(16 + (segments + s) * 2);
      const delta = sub.readUInt16BE(16 + (2 * segments + s) * 2);
      const place = 16 + (3 * segments + s) * 2;
      const range = sub.readUInt16BE(place);
      for (let c = first; c <= last && c < 0xffff; c++) {
        const glyph = range === 0 ? (c + delta) & 0xffff : sub.readUInt16BE(place + range + (c - first) * 2);
        if (glyph !== 0) signs.add(String.fromCharCode(c));
      }
    }
  }
  return signs;
}

/** What a file of client/fonts lacks of the signs written, and what it draws that is no letter: a line for each. */
function wrongIn(file: string, written: ReadonlyMap<string, string>): readonly string[] {
  const has = signsIn(readFileSync(join(import.meta.dirname, "../client/fonts", file)));
  const lacks = [...written].filter(([sign]) => !has.has(sign) && !NOT_LETTERS.has(sign)).map(([sign, where]) => `${file} lacks "${sign}" (U+${sign.codePointAt(0)!.toString(16)}), in ${where}`);
  return [...lacks, ...[...NOT_LETTERS].filter((sign) => has.has(sign)).map((sign) => `${file} draws "${sign}", which NOT_LETTERS says it can't`)];
}

if (process.argv[1] === import.meta.filename) {
  const written = await signsWritten();
  if (process.argv[2] === "held") {
    const wrong = ["archivo-cut.woff2", "archivo-words.woff2"].flatMap((file) => wrongIn(file, written));
    if (wrong.length > 0) throw new Error(`cut the letters again (art/letters.py):\n${wrong.join("\n")}`);
  } else process.stdout.write([...written.keys()].filter((s) => !NOT_LETTERS.has(s)).join(""));
}
