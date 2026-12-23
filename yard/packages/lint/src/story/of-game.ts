// A game's content as built, read as a story with what its client shows: the pictures, the telling between cases and the
// words a player reads. The story's rules (this folder) read it beside the bible, the story as written.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "../../../core/src/manifest.ts";
import { clientOf, pathIn, readManifest } from "../../../core/node/manifest.ts";
import type { Game } from "../types.ts";
import type { ContentExtras, ShownPicture } from "./content.ts";
import type { Story } from "./index.ts";
import { viewOfGame } from "./index.ts";

const YARD = resolve(import.meta.dirname, "../../../..");

/** The text game every game is played in (`pnpm play --game <id>`): its words reach every game's player. */
const TEXT_GAME = "packages/protocol/src";

/**
 * Where a game keeps what its content does not, read from its manifest: the telling between cases is the export
 * of its pack's module that its `story` names, and the folders of words a player reads are the text game's, its
 * client's sources and its wiki's, where it has them. Null when the game has no manifest.
 */
function placesOf(gameId: string): { readonly telling: { readonly module: string; readonly export: string } | null; readonly words: readonly string[] } | null {
  let m: Manifest;
  try {
    m = readManifest(gameId);
  } catch {
    return null;
  }
  const fromYard = (p: string) => relative(YARD, pathIn(m, p));
  // A client with its own build keeps its words in its `src/`; a client the shell draws is a module, and its words are
  // in the module's folder.
  const client = clientOf(m);
  const clientWords = client === null ? [] : [client.kind === "app" ? join(fromYard(client.dir), "src") : dirname(fromYard(client.module))];
  return {
    telling: m.story === undefined ? null : { module: pathIn(m, m.pack.module), export: m.story },
    words: [TEXT_GAME, ...clientWords, ...(m.wiki === undefined ? [] : [dirname(fromYard(m.wiki))])],
  };
}

/** Every string in a value, with its path. */
function stringsIn(value: unknown, path: string, out: { path: string; text: string; story: boolean }[]): void {
  if (typeof value === "string") { if (/\s/.test(value.trim())) out.push({ path, text: value, story: true }); }
  else if (Array.isArray(value)) value.forEach((v, i) => stringsIn(v, `${path}[${i}]`, out));
  else if (typeof value === "object" && value !== null) for (const [k, v] of Object.entries(value)) stringsIn(v, `${path}.${k}`, out);
}

/**
 * The faces a fighter wears under a person's name, by the client's own tables when the manifest is not on disk: a cast
 * name's person (CAST) whose figure the Debtor has (CAST_FIGURES, `debtor_<person>`).
 */
async function clientFaces(): Promise<NonNullable<ContentExtras["faces"]>> {
  const { CAST, CAST_FIGURES } = await import("../../../client/src/assets/cast.ts");
  const figures = new Set<string>(CAST_FIGURES);
  return Object.entries(CAST).flatMap(([name, id]) => (id !== null && figures.has(`debtor_${id}`) ? [{ kind: "debtor", name, file: `char.debtor_${id}.idle` }] : []));
}

/** The game's kept finals folder and its manifest's faces, when the art run is on disk. */
async function artOf(gameId: string): Promise<{ readonly dir: string; readonly files: ReadonlySet<string>; readonly faces: NonNullable<ContentExtras["faces"]> } | null> {
  const { GAME_ART, artRuns } = await import("../../../../tools/art/check/game.ts");
  const runs = artRuns(gameId);
  const art = GAME_ART[gameId];
  if (runs === null || art === undefined) return null;
  const dir = join(runs, "final", art.style);
  if (!existsSync(dir)) return null;
  const { readBatch } = await import("../../../../tools/art/check/batch.ts");
  const files = new Set(readBatch(dir).pictures.map((p) => p.file));
  const manifest = join(dir, "manifest.json");
  const casts = existsSync(manifest) ? ((JSON.parse(readFileSync(manifest, "utf8")) as { casts?: Record<string, Record<string, string[]>> }).casts ?? {}) : {};
  const faces = Object.entries(casts).flatMap(([kind, byName]) => Object.entries(byName).flatMap(([name, figs]) => figs.map((f) => ({ kind, name, file: `char.${f}.idle` }))));
  return { dir, files, faces };
}

/** What the client shows for each person and enemy, from its catalog: the file drawn, its own or one it borrows. */
async function shownPictures(game: Game, files: ReadonlySet<string> | null): Promise<Pick<ContentExtras, "pictures" | "names">> {
  const { buildCatalog } = await import("../../../client/src/shared/assets/catalog.ts");
  const { BUST_OF, CAST } = await import("../../../client/src/assets/cast.ts");
  const rows = buildCatalog(game.content);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const fileOf = (key: string) => byKey.get(key)?.file ?? key.replaceAll("/", ".");
  // A key whose own picture is missing shows its parent's (the client's fallback); with no art on disk, its own.
  const shown = (r: (typeof rows)[number]) => (r.parent !== null && files !== null && !files.has(r.file) ? fileOf(r.parent) : r.file);
  const people = game.content.people as Readonly<Record<string, unknown>>;
  const enemies = game.content.enemies as Readonly<Record<string, unknown>>;
  // A person who speaks with a bust named for someone no content person is (the inspector, Ostrow's bust) owns it.
  const claimed = new Map(Object.entries(BUST_OF).filter(([, b]) => people[b] === undefined).map(([p, b]) => [`bust.${b}`, p]));
  const pictures: ShownPicture[] = [];
  for (const r of rows) {
    if (r.kind === "char" && r.pose === "idle" && enemies[r.contentId] !== undefined) pictures.push({ id: r.contentId, kind: "enemy", file: shown(r) });
    // The detective's own fighter figure: a person's painting, not a kind's. The Debtor's faces come from the manifest.
    else if (r.kind === "char" && r.pose === "idle" && !r.contentId.startsWith("debtor_")) pictures.push({ id: r.contentId, kind: "person", file: shown(r), owner: true });
    else if (r.kind === "person") pictures.push({ id: r.contentId, kind: "person", file: shown(r) });
    else if (r.kind === "bust") {
      const file = shown(r);
      if (claimed.get(file) === r.contentId) pictures.push({ id: r.contentId, kind: "bust", file, owner: true });
      else if (!claimed.has(file)) pictures.push({ id: r.contentId, kind: "bust", file });
    }
  }
  const names = Object.fromEntries(Object.entries(CAST).flatMap(([name, id]) => (id === null || people[id] !== undefined ? [] : [[id, name] as const])));
  return { pictures, names };
}

/** The telling a pack exports (the first game's `noirStory`), as far as the story checks read it. */
type Told = {
  readonly cases?: readonly { readonly case: string; readonly speaker: string; readonly cracked: readonly string[]; readonly answer?: { readonly speaker: string; readonly line: readonly string[] } }[];
};
/** A lead card's words as the pack's client draws them: its corner's face (a bust, or a thing) and its one speech. */
type CardWords = (told: Told, lead: string, act: number, scene: null) => { readonly corner: string | null; readonly says: readonly string[] };

/** Who says a line of the telling, by the face beside it: a bust is its person's (`bust/ida` is Ida); any other picture is the screen's. */
const faceOf = (key: string): string => (key === "augie" ? "augie" : key.startsWith("bust/") ? key.slice("bust/".length) : "narrator");

const contents = new WeakMap<Game, Map<string, Promise<{ readonly story: Story; readonly art: string | null }>>>();

/** The game's content as built, read as a story, with the client's pictures, the telling and the words players read. */
export function contentOf(game: Game, gameId: string, bible: Story | null): Promise<{ readonly story: Story; readonly art: string | null }> {
  const byGame = contents.get(game) ?? new Map<string, Promise<{ readonly story: Story; readonly art: string | null }>>();
  contents.set(game, byGame);
  const key = `${gameId}|${bible === null ? "" : "bible"}`;
  const had = byGame.get(key);
  if (had !== undefined) return had;
  const made = (async () => {
    const where = placesOf(gameId);
    const art = where === null ? null : await artOf(gameId);
    const { GAME_ART } = await import("../../../../tools/art/check/game.ts");
    const fromClient = GAME_ART[gameId]?.table === "noir-client" ? await shownPictures(game, art?.files ?? null) : {};
    const strings: { path: string; text: string; story: boolean }[] = [];
    let telling: ContentExtras["telling"];
    if (where?.telling) {
      const mod = (await import(pathToFileURL(where.telling.module).href)) as Readonly<Record<string, unknown>>;
      const told = mod[where.telling.export] as Told | undefined;
      if (told !== undefined) {
        // Since the words build a case has no case card and an act's day 1 no office (BUILD-WORDS W3): a case is brought in
        // by its lead card, whose speech the pack's own `cardWords` gives as its client draws the card (W5), and left by its
        // close (W6). The content reader takes the way in from these and from the fight's first frame.
        const cardWords = typeof mod["cardWords"] === "function" ? (mod["cardWords"] as CardWords) : null;
        const leads = Object.values(game.content.leads as Readonly<Record<string, { readonly id: string; readonly act: number }>>);
        telling = {
          cases: Object.fromEntries((told.cases ?? []).map((c) => [c.case, { close: { by: faceOf(c.speaker), text: c.cracked.join(" ") }, ...(c.answer === undefined ? {} : { answer: { by: faceOf(c.answer.speaker), text: c.answer.line.join(" ") } }) }])),
          cards: Object.fromEntries(
            leads.flatMap((l) => {
              const w = cardWords?.(told, l.id, l.act, null);
              return w === undefined || w.says.length === 0 ? [] : [[l.id, { by: w.corner === null ? "narrator" : faceOf(w.corner), text: w.says.join(" ") }] as const];
            }),
          ),
        };
        stringsIn(told, "telling", strings);
      }
    }
    if (where !== null && where.words.length > 0) {
      const { sourceStrings } = await import("../source-strings.ts");
      strings.push(...sourceStrings(YARD, where.words));
    }
    const faces = art !== null ? art.faces : GAME_ART[gameId]?.table === "noir-client" ? await clientFaces() : [];
    const extras: ContentExtras = {
      game: gameId,
      ...fromClient,
      faces,
      ...(telling === undefined ? {} : { telling }),
      strings,
      ...(bible?.chronology ? { chronology: bible.chronology } : {}),
      ...(bible?.onePerson ? { onePerson: bible.onePerson } : {}),
    };
    const story = viewOfGame(game, extras);
    // Without the pictures on disk, a key whose own picture may be missing is read as drawing its own.
    return { story: art === null ? { ...story, game: `${story.game} (no art run on disk: a key that falls back to another's picture is read as drawing its own)` } : story, art: art?.dir ?? null };
  })();
  byGame.set(key, made);
  return made;
}
