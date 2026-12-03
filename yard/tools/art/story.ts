// Reads the descriptions the image prompts quote from the story bible
// (docs/yard/noir/bible/02-story.md), so a prompt says what the story says and
// changes when the story does. Every lookup throws when the story no longer has
// what it names, which the catalog test turns into a failure.

import { readFileSync } from "node:fs";

export type Story = {
  /** The city and the year, as §3 opens. */
  readonly world: string;
  /**
   * Augie's look (§2 "Look.") as one act shows it. The story gives his tie the
   * act's spot colour as a list of three; a picture shows one, so the tie
   * sentence names that act's colour alone.
   */
  augieLook(act: number): string;
  /** Augie's eight poses (§2 "Poses (8)."), pose name to what he does. */
  readonly augiePoses: Readonly<Record<string, string>>;
  /** An enemy's look by its content name (§10), the first clause after its bold name. */
  enemyLook(name: string): string;
  /** A recurring character's look and prop (§7), by the bold name. */
  personLook(name: string): string;
  /** The prop a recurring character carries (§7 "Prop: ..."), or null. */
  personProp(name: string): string | null;
  /** The whole sentence of the story that contains a phrase, without markdown. */
  sentenceWith(phrase: string): string;
  /** A district's description (§3), by its bold name. */
  district(name: string): string;
  /** The quoted line §11 gives a card, relic or drink, or null. */
  quote(name: string): string | null;
};

const plain = (s: string): string => s.replace(/\*\*?/g, "").replace(/\s+/g, " ").trim();

/** The text of a `## N. Title` section. */
function section(md: string, n: number): string {
  const start = md.search(new RegExp(`^## ${n}\\. `, "m"));
  if (start < 0) throw new Error(`02-story.md has no section ${n}`);
  const rest = md.slice(start + 1);
  const end = rest.search(/^## \d+\. /m);
  return end < 0 ? rest : rest.slice(0, end);
}

/** Folds a name for matching: lower case, no leading "the" or "boss,", no trailing stop. */
const fold = (s: string): string =>
  s
    .toLowerCase()
    .replace(/^boss, /, "")
    .replace(/^the /, "")
    .replace(/[.:]$/, "")
    .trim();

/** The first clause after a bold name: up to the first semicolon or the end of the first sentence. */
function firstClause(after: string): string {
  const t = after.replace(/^[\s.,:]+/, "").replace(/^\([^)]*\):\s*/, "");
  const semi = t.indexOf(";");
  const stop = t.search(/\.(\s|$)/);
  const cut = [semi, stop].filter((i) => i >= 0);
  return plain(cut.length === 0 ? t : t.slice(0, Math.min(...cut)));
}

export function readStory(path: string): Story {
  const md = readFileSync(path, "utf8");
  const s2 = section(md, 2);
  const s3 = section(md, 3);
  const s7 = section(md, 7);
  const s10 = section(md, 10);
  const s11 = section(md, 11);

  const look = /\*\*Look\.\*\*\s*([^\n]+)/.exec(s2);
  if (look === null) throw new Error("02-story.md §2 has no Look paragraph");
  const augie = plain(look[1]!);
  const tie = /A loosened tie in the act's spot colou?r: ([^.]+)\./.exec(augie);
  if (tie === null) throw new Error("02-story.md §2 Look no longer gives the tie's colour act by act");
  const ties = tie[1]!.split(/,\s*/).map((t) => t.replace(/^then\s+/, ""));
  const posesLine = /\*\*Poses \(\d+\)\.\*\*\s*([^\n]+)/.exec(s2);
  if (posesLine === null) throw new Error("02-story.md §2 has no Poses paragraph");
  const augiePoses: Record<string, string> = {};
  for (const m of posesLine[1]!.matchAll(/([A-Za-z]+) \(([^)]*)\)/g)) augiePoses[m[1]!.toLowerCase()] = m[2]!;

  const worldM = /\*\*Harrow\*\*,([^.]+)\./.exec(s3);
  if (worldM === null) throw new Error("02-story.md §3 does not open with Harrow");
  const world = `Harrow,${worldM[1]!}.`;

  /** Bold spans in a section: the text after each up to the next bold (`after`) and to the end of its line (`rest`). */
  const bolds = (text: string): { readonly name: string; readonly after: string; readonly rest: string; readonly line: string }[] => {
    const out: { name: string; after: string; rest: string; line: string }[] = [];
    for (const line of text.split("\n"))
      for (const m of line.matchAll(/\*\*([^*]+)\*\*/g)) {
        const rest = line.slice(m.index + m[0].length);
        const next = rest.indexOf("**");
        out.push({ name: m[1]!, after: next < 0 ? rest : rest.slice(0, next), rest, line });
      }
    return out;
  };
  const enemyBolds = bolds(s10);
  const people = bolds(s7);
  const districts = bolds(s3);
  const quotes = new Map<string, string>();
  for (const m of s11.matchAll(/^- \*\*([^*]+)\*\*[^"\n]*"([^"]+)"/gm)) quotes.set(fold(m[1]!), m[2]!);

  const sentences = md
    .replace(/\*\*?/g, "")
    .split(/\n+/)
    .flatMap((para) => para.replace(/^[>\-\d.\s]+/, "").split(/(?<=[.!?]["”]?)\s+(?=[A-Z"(])/));

  return {
    world,
    augieLook(act) {
      const colour = ties[act - 1];
      if (colour === undefined) throw new Error(`02-story.md §2 gives Augie's tie no colour for Act ${act}`);
      return augie.replace(tie[0], `A loosened ${colour} tie.`);
    },
    augiePoses,
    enemyLook(name) {
      const hit = enemyBolds.find((b) => fold(b.name) === fold(name));
      if (hit === undefined) throw new Error(`02-story.md §10 does not describe ${name}`);
      return firstClause(hit.after);
    },
    personLook(name) {
      const hit = people.find((b) => fold(b.name) === fold(name));
      if (hit === undefined) throw new Error(`02-story.md §7 does not describe ${name}`);
      const text = hit.rest.replace(/^,\s*/, "");
      const end = text.indexOf(' "');
      // Drops what the line says about the game's screens ("and the Rest screen"), a quote's lead-in
      // ("On the radio:"), and what a later act changes ("in Act 2 a coat-check girl's black dress",
      // "Posters and newsreels until Act 3"): a portrait is one picture, of the person as first met.
      return plain(end < 0 ? text : text.slice(0, end))
        .replace(/, and (?:the \w+ screen|the Fence's [^.]*|in the run [^.]*)\./g, ".")
        .replace(/;\s*in Act \d[^;.]*/g, "")
        .replace(/\s*[^.]*\buntil Act \d\./g, "")
        .replace(/\s*[^.]*:$/, "");
    },
    personProp(name) {
      const hit = people.find((b) => fold(b.name) === fold(name));
      const m = hit === undefined ? null : /\*Prop: ([^*]+?)\.?\*/.exec(hit.line);
      return m === null ? null : m[1]!;
    },
    sentenceWith(phrase) {
      const hit = sentences.find((x) => x.includes(phrase));
      if (hit === undefined) throw new Error(`02-story.md has no sentence with "${phrase}"`);
      return plain(hit);
    },
    district(name) {
      const hit = districts.find((b) => fold(b.name) === fold(name));
      if (hit === undefined) throw new Error(`02-story.md §3 does not describe ${name}`);
      return plain(hit.rest.replace(/^[\s.]+/, "").replace(/\s*(Acts? [^.]*|Its tunnels lead into Act \d)\.\s*/g, " "));
    },
    quote(name) {
      return quotes.get(fold(name)) ?? null;
    },
  };
}
