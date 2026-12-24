// `wiki/entries.json` for a game (src/build-entries.ts): the file its wiki in the game is drawn from.
//
//   node packages/wiki/bin/entries.ts --game <id> [--out DIR] [--say c:coal_shovel]
//   node packages/wiki/bin/entries.ts --check FILE
//
// Writes DIR/entries.json, prints how many of each entry there are, the file's size raw and packed, and what is missing
// in it (entries.ts `entryFaults`), which is advice. `--say` prints one entry. `--check` says the same of a file that a
// game with rules of its own wrote by itself. The shell's build puts the file beside its page (`writeEntries`).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { brotliCompressSync, gzipSync } from "node:zlib";
import type { GameState, Manifest } from "@yard/core";
import { clientOf as clientPart, gameArg, pathIn, readManifest } from "../../core/node/manifest.ts";
import { loadDrawingClient } from "../../shell/node/load.ts";
import type { EntriesFrom } from "../src/build-entries.ts";
import { buildEntries, onceIn } from "../src/build-entries.ts";
import type { Entries, Pic } from "../src/entries.ts";
import { allEntries, entryFaults, readEntries } from "../src/entries.ts";
import type { OwnEntries } from "../src/entries-own.ts";
import { termsOf } from "../src/game-terms.ts";
import type { Hints } from "../src/hints.ts";
import { loadTermsFile } from "../src/load-terms.ts";
import { stillSaid, straysOf } from "../src/made/strays.ts";
import type { Reader } from "../src/made/turns.ts";
import type { PackWikiData } from "../src/pack.ts";
import { packSource } from "../src/pack.ts";
import { loadPlan, planFileOf } from "../src/plan/load.ts";
import type { Meant } from "../src/registry.ts";
import { unmetRows } from "../src/said.ts";
import type { WikiGame } from "../src/build.ts";
import { packGame } from "./ask.ts";
import { wikiFrom } from "./which-game.ts";

type Client = { readonly glyphs?: Readonly<Record<string, { readonly title: string }>>; readonly art: { picture(key: string): string | null; standIn?(key: string): (size: { readonly w: number; readonly h: number }) => string }; readonly engine: { observe(s: unknown): unknown; counted?(s: unknown): unknown; readonly pack?: { enter?(s: GameState): unknown } }; readonly wiki?: { meant?(o: unknown, foe: number): readonly Meant[] | null } };

type Source = ReturnType<WikiGame["source"]>;
type SignWords = NonNullable<EntriesFrom["wiki"]["signWords"]>;

/** What is read off the game's client: the signs its own page draws over a foe, what its table of signs calls each, and whether it has a picture (`EntriesFrom.draws`). */
async function clientOf(m: Manifest, unhidden: Reader["unhidden"] = (s) => s): Promise<{ readonly read: Reader; readonly glyphs: SignWords; readonly draws: (pic: Pic) => boolean }> {
  const c = clientPart(m);
  // A client that is an app of its own says it in one file, which Node runs.
  const { engine, wiki, art, glyphs = {} } = (c?.kind === "app" ? ((await import(pathToFileURL(join(m.root, c.dir, "src/wiki-side.ts")).href)) as { readonly default: unknown }).default : await loadDrawingClient(m)) as Client;
  const meant = wiki?.meant;
  if (meant === undefined) throw new Error(`${m.id}'s client says no signs of its foes (shell game.ts WikiParts.meant)`);
  let last: { readonly of: GameState; readonly obs: unknown } | null = null;
  const signs: Reader["signs"] = (s, foe) => {
    // What each play would do from there is asked for by no sign over a foe.
    if (last?.of !== s) last = { of: s, obs: (engine.counted ?? engine.observe)(engine.pack?.enter?.(s) ?? s) };
    return meant(last.obs, foe);
  };
  // A picture made in code is one where the game's table draws another for a name it does not know, and one and the same
  // for all of those (Delve!'s events): a stand-in that differs with every name says nothing.
  const drawn = (pic: Pic): boolean => {
    const as = (name: string): string | undefined => art.standIn?.(name)({ w: 160, h: 90 }), at = pic.slice(0, pic.lastIndexOf("/") + 1);
    return as(`${at}no_such`) === as(`${at}nor_this`) && as(pic) !== as(`${at}no_such`);
  };
  // A checkout can stand without a game's paintings, and then nothing says which of them there are.
  const painted = m.art === undefined || existsSync(join(m.root, `${m.art.run}/final/${m.art.style}`));
  return {
    read: { signs, unhidden },
    glyphs: (sign) => (glyphs[sign] === undefined ? null : { name: glyphs[sign].title, line: "" }),
    draws: (pic) => (pic.startsWith("glyph:") ? glyphs[pic.slice("glyph:".length)] !== undefined : !painted || art.picture(pic) !== null || drawn(pic)),
  };
}

async function moduleAt<T>(m: Manifest, file: string): Promise<T | null> {
  const at = join(m.root, `yard/games/${m.id}/wiki/${file}`);
  return existsSync(at) ? ((await import(pathToFileURL(at).href)) as T) : null;
}

/**
 * What the game's own wiki module says of it, over the game a player plays: the wiki in the game holds back what its site
 * leaves out (`PackWikiData.comesBack`). A game whose module exports a whole wiki alone (the first game's) is read as that.
 */
async function sourceOf(m: Manifest): Promise<Source> {
  const data = m.wiki == null ? {} : ((await import(pathToFileURL(pathIn(m, m.wiki)).href)) as { readonly wikiData?: PackWikiData }).wikiData;
  if (data === undefined) return (await wikiFrom(m, "a wiki's entries")).game.source();
  return packSource({ title: m.title, game: await packGame(m) }, data, (await loadTermsFile(m))?.terms);
}

/** A sign's words: the line the wiki has for it, under the name its page's own table gives it. */
const signWords = (wiki: ReturnType<SignWords>, page: ReturnType<SignWords>): ReturnType<SignWords> => (wiki === null || page === null ? (wiki ?? page) : { ...wiki, name: page.name });

/** Everything a game's entries are made of. `odds: false` leaves out how likely one sees each thing, which takes the longest. */
export async function entriesFrom(m: Manifest, { odds = true } = {}): Promise<EntriesFrom> {
  const { game, own: wikiOwn, art, comesBack } = await sourceOf(m);
  const given = await loadTermsFile(m);
  const all = termsOf(game, given?.terms ?? { game: m.id, terms: [] });
  const unmet = new Set(given === null ? [] : unmetRows(game, given.terms, m.title));
  const own = (await moduleAt<{ readonly entries: OwnEntries }>(m, "entries.ts"))?.entries ?? {};
  // A game that lists its events in a file of their own gives them there (`events`, `eventKinds`, `stops`): what a stop
  // says there stands before what entries.ts says of it, which fills what is left open.
  const { events, eventKinds, stops } = (await moduleAt<Pick<OwnEntries, "events" | "eventKinds" | "stops">>(m, "events.ts")) ?? {};
  const hints = (await moduleAt<{ readonly hints: Hints }>(m, "hints.ts"))?.hints;
  const plan = odds ? (await loadPlan(m))?.plan : undefined;
  // The shelf has a tab for the plan where a run can be planned, and nowhere else: it leads to that page (shell bin/build.ts `hasPlan`).
  const { plan: planTab, ...sections } = own.sections ?? {}, plans = existsSync(join(m.root, planFileOf(m.id)));
  const { read, glyphs, draws } = await clientOf(m, own.unhidden);
  return {
    id: m.id, title: m.title, ...(m.hook === undefined ? {} : { hook: m.hook }), game,
    terms: { ...all, terms: all.terms.filter((t) => !unmet.has(t.id)) }, ...(given?.rules === undefined ? {} : { rules: given.rules }),
    wiki: { own: wikiOwn, signWords: (sign) => signWords(art.glyphWords(sign), glyphs(sign)), ...(comesBack === undefined ? {} : { comesBack }) },
    own: { ...own, sections: { ...sections, ...(plans ? { plan: planTab ?? {} } : {}) }, ...(events === undefined ? {} : { events }), ...(eventKinds === undefined ? {} : { eventKinds }), ...(stops === undefined ? {} : { stops: stops.map((s) => ({ ...own.stops?.find((x) => x.id === s.id), ...s })) }) },
    ...(hints === undefined ? {} : { hints }), ...(plan === undefined ? {} : { plan }), read, draws,
  };
}

export const entriesFor = async (m: Manifest): Promise<Entries> => buildEntries(await entriesFrom(m));

/** The file as text, or null for a game that says nothing of its own for it (`games/<id>/wiki/entries.ts`): that file turns it on. */
export async function entriesText(m: Manifest): Promise<string | null> {
  return existsSync(join(m.root, `yard/games/${m.id}/wiki/entries.ts`)) ? `${JSON.stringify(await entriesFor(m))}\n` : null;
}

/**
 * Writes `<dir>/wiki/entries.json` beside `ask.json`; its path, or null for a game with none. What goes wrong is said and
 * stops no build: the page then has no such file, and shows its wiki as it did before it.
 */
export async function writeEntries(m: Manifest, dir: string, say: (line: string) => void = console.error): Promise<string | null> {
  try {
    const text = await entriesText(m);
    if (text === null) return null;
    const at = join(dir, "wiki", "entries.json");
    mkdirSync(join(dir, "wiki"), { recursive: true });
    writeFileSync(at, text);
    return at;
  } catch (e) {
    say(`${m.id}'s wiki has no entries.json: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

/** What stands in a file: how many of each entry, its size, and what is missing in it. */
function told(e: Entries, text: string): string[] {
  const counts = Object.entries(e).flatMap(([k, v]) => (Array.isArray(v) && v.length > 0 ? [`${v.length} ${k}`] : []));
  const kb = (n: number): string => `${Math.round(n / 1024)} KB`;
  return [`${e.game.title}: ${counts.join(", ")}`, `${kb(Buffer.byteLength(text))}, ${kb(brotliCompressSync(text).length)} packed as the site sends it, ${kb(gzipSync(text).length)} by gzip`, ...entryFaults(e).map((f) => `- ${f}`)];
}

if (import.meta.main) {
  const argv = process.argv.slice(2);
  const arg = (name: string): string | undefined => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const check = arg("--check");
  if (check !== undefined) {
    const text = readFileSync(resolve(check), "utf8");
    const e = readEntries(JSON.parse(text));
    if (e === null) {
      console.error(`${check} is no file of a wiki's entries (packages/wiki/src/entries.ts Entries: v, game.id and game.title)`);
      process.exit(2);
    }
    for (const line of told(e, text)) console.log(line);
    process.exit(0);
  }
  const m = readManifest(gameArg(argv));
  const from = await entriesFrom(m);
  const e = buildEntries(from);
  const text = `${JSON.stringify(e)}\n`;
  const [out, say] = [arg("--out"), arg("--say")];
  if (out !== undefined) {
    mkdirSync(resolve(out), { recursive: true });
    writeFileSync(join(resolve(out), "entries.json"), text);
  }
  if (say !== undefined) console.log(JSON.stringify(allEntries(e).find((x) => x.to === say)?.it ?? null, null, 1));
  for (const line of [...told(e, text), ...[...straysOf(from, e), ...stillSaid({ once: onceIn(from) }, e)].map((x) => `- ${x}`)]) console.log(line);
}
