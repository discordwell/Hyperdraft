// What the story checks share (DESIGN 6.2; BUILD.md D2). Each check in this folder registers one rule of
// `packages/lint/src/story` and reads it on two sources: the game's bible (`games/<id>/bible/story.ts`, the story as
// written) and its content as built, read with what the client shows (`viewOfGame`). A plant puts its own source in
// the context.
//
// The difference between the five gates and the ten defaults is held here, once: `storyCheck` registers a rule of kind
// `any-story` as a gate and one of kind `method` as advisory (DESIGN 6.2: "Where a default is taken its check is
// advisory"). A gate fails on any fault in either source; an advisory lists and blocks nothing. A bible that drops a
// default while a kept row of this game holds the check departs from that row: the check lists the departure, for
// "Decided in your seat" and both variants (DESIGN 3.2).

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "../../../packages/core/src/manifest.ts";
import { clientOf, pathIn, readManifest } from "../../../packages/core/node/manifest.ts";
import type { Bible, Story, StoryRule } from "../../../packages/lint/src/story/index.ts";
import { fromBible, ruleById, viewOfGame } from "../../../packages/lint/src/story/index.ts";
import type { ContentExtras, ShownPicture } from "../../../packages/lint/src/story/content.ts";
import type { Check, Ctx, Fault, Game, PlantId, RowId, StageId, Verdict, VerdictState } from "../types.ts";

/** The sources a check reads; a plant sets them. Null: that source is not read. */
export type StorySources = { readonly bible?: Story | null; readonly content?: Story | null };
export type StoryCtx = Ctx & { readonly story?: StorySources };

const YARD = resolve(import.meta.dirname, "../../..");

/** The text game every game is played in (`pnpm play --game <id>`): its words reach every game's player. */
const TEXT_GAME = "packages/protocol/src";

/**
 * Where a game keeps what its content does not, read from its manifest (T1-story-table, 2026-12-08: a table here named
 * two games, so a third game's gates read no telling and scanned no words): the telling between cases is the export
 * of its pack's module that its `story` names, and the folders of words a player reads are the text game's, its
 * client's sources and its wiki's, where it has them. Null when the game has no manifest.
 */
export function placesOf(gameId: string): { readonly telling: { readonly module: string; readonly export: string } | null; readonly words: readonly string[] } | null {
  let m: Manifest;
  try {
    m = readManifest(gameId);
  } catch {
    return null;
  }
  const fromYard = (p: string) => relative(YARD, pathIn(m, p));
  // A client with its own build keeps its words in its `src/`; a client the shell draws is a module, and its words are
  // in the module's folder (X5: the second game's client, from its slice on, is a module, whose `src` is no folder).
  const client = clientOf(m);
  const clientWords = client === null ? [] : [client.kind === "app" ? join(fromYard(client.dir), "src") : dirname(fromYard(client.module))];
  return {
    telling: m.story === undefined ? null : { module: pathIn(m, m.pack.module), export: m.story },
    words: [TEXT_GAME, ...clientWords, ...(m.wiki === undefined ? [] : [dirname(fromYard(m.wiki))])],
  };
}

/** The game's bible, or null when it has none. */
export async function bibleOf(root: string, gameId: string): Promise<Story | null> {
  const file = join(root, "games", gameId, "bible", "story.ts");
  if (!existsSync(file)) return null;
  const mod = (await import(pathToFileURL(file).href)) as { readonly story?: Bible };
  return mod.story === undefined ? null : fromBible(mod.story);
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
  const { CAST, CAST_FIGURES } = await import("../../../packages/client/src/assets/cast.ts");
  const figures = new Set<string>(CAST_FIGURES);
  return Object.entries(CAST).flatMap(([name, id]) => (id !== null && figures.has(`debtor_${id}`) ? [{ kind: "debtor", name, file: `char.debtor_${id}.idle` }] : []));
}

/** The game's kept finals folder and its manifest's faces, when the art run is on disk. */
async function artOf(gameId: string): Promise<{ readonly dir: string; readonly files: ReadonlySet<string>; readonly faces: NonNullable<ContentExtras["faces"]> } | null> {
  const { gameSource } = await import("../art/run.ts");
  const src = await gameSource(gameId);
  if (src === null || !existsSync(src.dir)) return null;
  const { readBatch } = await import("../../../tools/art/check/batch.ts");
  const files = new Set(readBatch(src.dir).pictures.map((p) => p.file));
  const manifest = join(src.dir, "manifest.json");
  const casts = existsSync(manifest) ? ((JSON.parse(readFileSync(manifest, "utf8")) as { casts?: Record<string, Record<string, string[]>> }).casts ?? {}) : {};
  const faces = Object.entries(casts).flatMap(([kind, byName]) => Object.entries(byName).flatMap(([name, figs]) => figs.map((f) => ({ kind, name, file: `char.${f}.idle` }))));
  return { dir: src.dir, files, faces };
}

/** What the client shows for each person and enemy, from its catalog: the file drawn, its own or one it borrows. */
async function shownPictures(game: Game, files: ReadonlySet<string> | null): Promise<Pick<ContentExtras, "pictures" | "names">> {
  const { buildCatalog } = await import("../../../packages/client/src/shared/assets/catalog.ts");
  const { BUST_OF, CAST } = await import("../../../packages/client/src/assets/cast.ts");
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
    const { GAME_ART } = await import("../../../tools/art/check/game.ts");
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
      const { sourceStrings } = await import("./scan.ts");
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

/** The two sources for a check: the plant's, or the game's own. */
export async function sourcesOf(game: Game, ctx: Ctx): Promise<{ readonly bible: Story | null; readonly content: Story | null; readonly art: string | null }> {
  const planted = (ctx as StoryCtx).story;
  const bible = planted?.bible !== undefined ? planted.bible : await bibleOf(ctx.root, ctx.gameId);
  if (planted?.content !== undefined) return { bible, content: planted.content, art: null };
  const c = await contentOf(game, ctx.gameId, bible);
  return { bible, content: c.story, art: c.art };
}

type Rows = { readonly id: string; readonly binding: string; readonly scope: string }[];
let ledger: Rows | null = null;
function ledgerRows(root: string): Rows {
  if (ledger !== null) return ledger;
  try {
    const raw = JSON.parse(readFileSync(join(root, "harness", "ledger", "rows.json"), "utf8")) as Rows | { rows: Rows };
    ledger = Array.isArray(raw) ? raw : raw.rows;
  } catch {
    ledger = [];
  }
  return ledger;
}

/** One rule read on both sources, as one verdict. `more` adds what a check reads beside the rule (the likeness list). */
export async function runStory(rule: StoryRule, check: Pick<Check, "id" | "cls" | "rows">, game: Game, ctx: Ctx, more?: (s: { readonly content: Story | null; readonly art: string | null }) => Promise<{ readonly entries: readonly string[]; readonly evidence: string }>): Promise<Verdict> {
  const src = await sourcesOf(game, ctx);
  const read = ([["bible", src.bible], ["content", src.content]] as const).flatMap(([name, story]) => (story === null ? [] : [{ name, reading: rule.read(story) }]));
  const row: RowId | null = check.rows[0] ?? null;
  const faults: Fault[] = [];
  const entries: string[] = [];
  const evidence: string[] = [];
  let examined = 0;
  let decided = false;
  for (const { name, reading } of read) {
    if (!reading.read) { evidence.push(`${name}: not read: ${reading.why}`); continue; }
    decided = true;
    examined += reading.examined;
    for (const f of reading.found) {
      if (check.cls === "gate") faults.push({ code: f.code, path: `${name}:${f.path}`, message: f.message, row, fix: null });
      else entries.push(`${name}:${f.path}: ${f.message}`);
    }
    for (const l of reading.listed ?? []) entries.push(`${name}, for a reader: ${l}`);
    evidence.push(`${name}: examined ${reading.examined}, found ${reading.found.length}`, ...reading.printed.map((p) => `  ${p}`));
  }
  if (src.bible === null) evidence.push(`bible: ${ctx.gameId} has no games/${ctx.gameId}/bible/story.ts`);
  if (src.content !== null) evidence.push(`content: read as ${src.content.game}`);
  if (src.content === null) evidence.push("content: not read in this run");
  // A dropped default that a kept row of this game holds is a departure from that row (DESIGN 3.2).
  if (rule.method !== undefined && src.bible !== null) {
    const t = src.bible.method[rule.method];
    if (!t.taken) {
      const kept = ledgerRows(ctx.root).filter((r) => check.rows.includes(r.id) && r.binding === "kept" && (r.scope === "every-game" || r.scope === `game:${ctx.gameId}`));
      for (const r of kept) entries.push(`bible:method/${rule.method}: drops default ${rule.method} ("${t.because}") against kept row ${r.id}: log it in "Decided in your seat" and build both variants`);
    }
  }
  if (more !== undefined) {
    const m = await more(src);
    entries.push(...m.entries);
    evidence.push(m.evidence);
  }
  const state: VerdictState = !decided ? "undecided" : check.cls === "gate" ? (faults.length > 0 ? "fail" : "pass") : entries.length > 0 ? "fail" : "pass";
  return {
    check: check.id,
    state,
    examined,
    stamp: ctx.stamp,
    ...(faults.length === 0 ? {} : { faults }),
    ...(entries.length === 0 ? {} : { entries: entries.map((path) => ({ path })) }),
    evidence: [`story rule ${rule.rule} (${rule.kind === "any-story" ? "a gate for any story" : "a default of this story's method; advisory: a list, it blocks nothing"}): ${rule.what}`, ...evidence].join("\n"),
  };
}

/**
 * The check record for one story rule. Its class comes from the rule's kind: `any-story` is a gate, `method` is
 * advisory. Nothing else in the harness says which story checks gate. None holds a stage (LN385): a story's words and
 * pictures leave the game playable, so a failure gets one fix round and is carried.
 */
export function storyCheck(id: string, spec: { readonly rows: readonly RowId[]; readonly stages: readonly StageId[]; readonly plants: readonly PlantId[]; readonly more?: Parameters<typeof runStory>[4] }): Check {
  const rule = ruleById(id);
  const record: Check = {
    id: `story.${id}`,
    rows: spec.rows,
    level: "data",
    cls: rule.kind === "any-story" ? "gate" : "advisory",
    holds: { stage: false, why: "the story's words and pictures; the game plays" },
    stages: spec.stages,
    plants: spec.plants,
    run: (game, ctx) => runStory(rule, record, game, ctx, spec.more),
  };
  return record;
}
