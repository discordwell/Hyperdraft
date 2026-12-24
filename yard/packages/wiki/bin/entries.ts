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
import { gzipSync } from "node:zlib";
import type { GameState, Manifest } from "@yard/core";
import { gameArg, readManifest } from "../../core/node/manifest.ts";
import { loadShellClient } from "../../shell/node/load.ts";
import type { EntriesFrom } from "../src/build-entries.ts";
import { buildEntries } from "../src/build-entries.ts";
import type { Entries } from "../src/entries.ts";
import { allEntries, entryFaults, readEntries } from "../src/entries.ts";
import type { OwnEntries } from "../src/entries-own.ts";
import { termsOf } from "../src/game-terms.ts";
import type { Hints } from "../src/hints.ts";
import { loadTermsFile } from "../src/load-terms.ts";
import { straysOf } from "../src/made/strays.ts";
import type { Reader } from "../src/made/turns.ts";
import { loadPlan } from "../src/plan/load.ts";
import type { Meant } from "../src/registry.ts";
import { unmetRows } from "../src/said.ts";
import { wikiFrom } from "./which-game.ts";

type Client = { readonly engine: { observe(s: unknown): unknown; readonly pack?: { enter?(s: GameState): unknown } }; readonly wiki?: { meant?(o: unknown, foe: number): readonly Meant[] | null } };

/** The signs the game's own page draws over a foe, read off its client. */
export async function readerOf(m: Manifest, unhidden: Reader["unhidden"] = (s) => s): Promise<Reader> {
  const { engine, wiki } = (await loadShellClient(m)) as unknown as Client;
  const meant = wiki?.meant;
  if (meant === undefined) throw new Error(`${m.id}'s client says no signs of its foes (shell game.ts WikiParts.meant)`);
  let last: { readonly of: GameState; readonly obs: unknown } | null = null;
  const signs: Reader["signs"] = (s, foe) => {
    if (last?.of !== s) last = { of: s, obs: engine.observe(engine.pack?.enter?.(s) ?? s) };
    return meant(last.obs, foe);
  };
  return { signs, unhidden };
}

async function moduleAt<T>(m: Manifest, file: string): Promise<T | null> {
  const at = join(m.root, `yard/games/${m.id}/wiki/${file}`);
  return existsSync(at) ? ((await import(pathToFileURL(at).href)) as T) : null;
}

/** Everything a game's entries are made of. */
export async function entriesFrom(m: Manifest): Promise<EntriesFrom> {
  const { game: wiki } = await wikiFrom(m, "a wiki's entries");
  const { game, own: wikiOwn, art, comesBack } = wiki.source();
  const given = await loadTermsFile(m);
  const all = termsOf(game, given?.terms ?? { game: m.id, terms: [] });
  const unmet = new Set(given === null ? [] : unmetRows(game, given.terms, m.title));
  const own = (await moduleAt<{ readonly entries: OwnEntries }>(m, "entries.ts"))?.entries ?? {};
  // A game that lists its events in a file of their own gives them there (`events`, `eventKinds`, `stops`).
  const road = await moduleAt<Pick<OwnEntries, "events" | "eventKinds" | "stops">>(m, "events.ts");
  const hints = (await moduleAt<{ readonly hints: Hints }>(m, "hints.ts"))?.hints;
  const plan = (await loadPlan(m, wiki))?.plan;
  return { id: m.id, title: m.title, ...(m.hook === undefined ? {} : { hook: m.hook }), game, terms: { ...all, terms: all.terms.filter((t) => !unmet.has(t.id)) }, ...(given?.rules === undefined ? {} : { rules: given.rules }), wiki: { own: wikiOwn, signWords: art.glyphWords, ...(comesBack === undefined ? {} : { comesBack }) }, own: { ...own, ...(road === null ? {} : { ...(road.events === undefined ? {} : { events: road.events }), ...(road.eventKinds === undefined ? {} : { eventKinds: road.eventKinds }), ...(road.stops === undefined ? {} : { stops: road.stops }) }) }, ...(hints === undefined ? {} : { hints }), ...(plan === undefined ? {} : { plan }), read: await readerOf(m, own.unhidden) };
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
  return [`${e.game.title}: ${counts.join(", ")}`, `${kb(Buffer.byteLength(text))}, ${kb(gzipSync(text).length)} packed`, ...entryFaults(e).map((f) => `- ${f}`)];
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
  for (const line of [...told(e, text), ...straysOf(from.own, e).map((x) => `- ${x}`)]) console.log(line);
}
