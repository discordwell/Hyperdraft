// `pnpm art:handoff --game <id> [<style>] [--out DIR] [--since FILE]` (node tools/art/handoff.ts): a game's art handoff, what
// another model's agent needs to paint the game (BRIEF 5.44, 5.45): every picture the game's content, its art tables
// and its art checks name, each with what it is, what it shows, the canvas to paint, where its final goes so the art
// checks read it, and whether it has a final, a raw picture, a stand-in or nothing yet; the finals in the folder that
// no key names; and, from the handoff before it, what changed: keys added, dropped and renamed, and finals gained or
// lost. It generates no image and changes no picture.
//
// It writes `art-handoff.json` (the `Handoff` below) and `art-handoff.md` (the same for a reader) into DIR, by default
// the game's run folder (`yard/runs/<id>/`), and reads the handoff it replaces from there first unless --since names
// another. Every path in both files is from the repository's root.
//
// Where its keys come from, all through the game's manifest (no game is named here):
//
//   the content       every card, relic, enemy (in each pose its pose plan paints), person and case's place, the
//                     intro's pictures, an act's cutscenes and a fight's beat pictures, and each card's pieces on the
//                     stage where the pose plan gives them
//   the art tables    what `pnpm art:catalog` plans (tools/art/catalog.ts): the cast beyond the content, places,
//                     panels, logos, and the words of each picture (its brief, its look and pose, its scene)
//   the art checks    what the coverage check asks a picture of (tools/art/check/game.ts `wantedFor`): such a key is
//                     marked, since the gate fails without it
//
// A renamed key is told apart from one dropped and one added where the content says so: the key gone and the key new
// are the same kind and pose, and carry the same name or the same subject.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Game } from "../../packages/core/src/index.ts";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { ManifestError, gameArg, readManifest, withoutGame } from "../../packages/core/node/manifest.ts";
import { relicWord, wordsOf } from "../../packages/core/src/text/words.ts";
import { worldOf } from "../../harness/run/own.ts";
import { scaffoldIn } from "../../harness/scaffold/mark.ts";
import type { GameArt, Loaded } from "./catalog.ts";
import { COUNTING_RECIPE, artFolder, artPaths, contextFor, loadGame, packetFile } from "./catalog.ts";
import type { Wanted } from "./check/game.ts";
import { castFacing, posePlanOf, wantedFromContent, wantedFromNoirCatalog } from "./check/game.ts";
import type { ArtPaths, Picture, Skip } from "./jobs.ts";
import { SIZE, buildArtCatalog, isSkip, skipAs } from "./jobs.ts";
import type { Recipe } from "./packets.ts";

// ---------------------------------------------------------------------------
// The shape

/** What a picture is, read from its file's first part: `card.<id>`, `relic.<id>`, `char.<id>.<pose>`, `bust.<id>`, `person.<id>`, `bg.<...>`, `panel.<id>`, `logo.<id>`. */
export type HandoffKind = "card" | "relic" | "pose" | "face" | "person" | "place" | "panel" | "logo" | "other";

/** Where a key's picture stands: a final the checks read, a raw picture `pnpm art:finals` finishes, the style's stand-in, or nothing (the game draws its own stand-in in code). */
export type Has = "final" | "raw" | "stand-in" | "nothing";

/** Who names a key: the game's content, or its art tables. */
export type NamedBy = "content" | "tables";

export type HandoffKey = {
  /** The final's name without its extension, as the client and the art checks name it: `char.hangman.hit`. */
  readonly file: string;
  readonly kind: HandoffKind;
  /** What it is, in words: "a card", "a fitting", "a foe's pose", "the intro's first picture". */
  readonly what: string;
  /** The content's or the tables' id it shows: a card's, an enemy's, a figure's, a place's. */
  readonly id: string;
  /** A figure's pose, or null. */
  readonly pose: string | null;
  /** The game's own name for it, where the content or the tables give one. */
  readonly name: string | null;
  /** What the picture shows, in the tables' words (its brief, its look and pose, its scene); null while it has none. */
  readonly subject: string | null;
  /** Why it has no words yet, as the art tables say; null when it has them. */
  readonly waiting: string | null;
  /** The whole prompt the art tool would send for it, the style's lines included; null while it has no words. */
  readonly prompt: string | null;
  readonly named: readonly NamedBy[];
  /** The art checks' coverage asks a picture of it: the gate fails without one. */
  readonly checked: boolean;
  /** The canvas to paint, in pixels, and whether on a clear ground. */
  readonly size: readonly [number, number];
  readonly clear: boolean;
  /** Another key's picture the client shows for it, or null. */
  readonly shownBy: string | null;
  readonly has: Has;
  /** The final's path, the raw picture's and the stand-in's, where each is on disk. */
  readonly final: string | null;
  readonly raw: string | null;
  readonly standIn: string | null;
};

export type Renamed = { readonly from: string; readonly to: string; readonly by: "name" | "subject" };

/** What changed since the handoff before. */
export type Changes = {
  readonly from: { readonly file: string; readonly at: string; readonly commit: string };
  readonly added: readonly string[];
  readonly dropped: readonly string[];
  readonly renamed: readonly Renamed[];
  /** Keys whose subject changed: their picture may need painting again. */
  readonly reworded: readonly string[];
  readonly finals: { readonly gained: readonly string[]; readonly lost: readonly string[] };
};

export type Handoff = {
  readonly game: string;
  readonly title: string;
  readonly at: string;
  readonly commit: string;
  /** What the owner said of the game's world, whole, as its `own.md` keeps it; null while nobody has written it there. */
  readonly world: string | null;
  readonly style: string;
  /** The style packet, or null when the game has none for the style. */
  readonly packet: string | null;
  /** Where a final goes so the art checks read it, and where a painted picture goes for `pnpm art:finals` to finish. */
  readonly finals: string;
  readonly raws: string;
  /** Where the tables came from. */
  readonly tables: string;
  /** While the content is the scaffold's stand-in, its keys are not the game's: none is listed. */
  readonly scaffold: boolean;
  readonly keys: readonly HandoffKey[];
  /** Finals in the folder that no key names: painted under an id the content does not use. */
  readonly unclaimed: readonly string[];
  readonly since: Changes | null;
};

export const HANDOFF_JSON = "art-handoff.json";
export const HANDOFF_MD = "art-handoff.md";

// ---------------------------------------------------------------------------
// Reading a game

const IMAGE = /\.(png|webp|jpe?g)$/i;
const fileOf = (key: string): string => key.replaceAll("/", ".");

/** The kinds in the order a page lists them. */
const KINDS: readonly HandoffKind[] = ["card", "relic", "pose", "face", "person", "place", "panel", "logo", "other"];

const KIND_OF_HEAD: Readonly<Record<string, HandoffKind>> = { card: "card", relic: "relic", char: "pose", bust: "face", person: "person", bg: "place", panel: "panel", logo: "logo" };
export const kindOf = (file: string): HandoffKind => KIND_OF_HEAD[file.split(".")[0] ?? ""] ?? "other";

/** The canvas a picture of a kind is painted on where the tables give none (the catalog's, jobs.ts SIZE). */
const CANVAS: Readonly<Record<HandoffKind, { readonly size: readonly [number, number]; readonly clear: boolean }>> = {
  card: { size: SIZE.card, clear: false },
  relic: { size: SIZE.square, clear: true },
  pose: { size: SIZE.portrait, clear: true },
  face: { size: SIZE.square, clear: true },
  person: { size: SIZE.portrait, clear: true },
  place: { size: SIZE.plate, clear: false },
  panel: { size: SIZE.plate, clear: false },
  logo: { size: SIZE.landscape, clear: true },
  other: { size: SIZE.square, clear: false },
};

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth"] as const;
const nth = (i: number): string => ORDINALS[i] ?? `number ${i + 1}`;

/** One key as the readings find it, before its status is read from disk. */
type Found = {
  file: string;
  id: string;
  pose: string | null;
  name: string | null;
  subject: string | null;
  waiting: string | null;
  prompt: string | null;
  named: Set<NamedBy>;
  checked: boolean;
  size: readonly [number, number] | null;
  clear: boolean | null;
  shownBy: string | null;
  /** The style's stand-in it is drawn as while it has no picture, by file name, where the tables name one. */
  standIn: string | null;
  /** The tables have words to paint it from. */
  made: boolean;
  what: string | null;
};

/** What the handoff reads of a game: its manifest, its content, its tables and the art checks' wanted list. */
export type HandoffInput = {
  readonly manifest: Manifest;
  readonly loaded: Loaded;
  readonly style: string;
  readonly at: string;
  readonly commit: string;
  /** The handoff before, or null. */
  readonly before: { readonly file: string; readonly handoff: Handoff } | null;
};

/** The tables module's data, where it exports `art` (a function of tables gives its words in its prompts alone). */
async function tablesData(m: Manifest): Promise<GameArt | null> {
  const file = join(artFolder(m), "tables.ts");
  if (!existsSync(file)) return null;
  const t = (await import(pathToFileURL(file).href)) as { readonly art?: GameArt };
  return t.art ?? null;
}

/** The art checks' wanted list for a game, read in the manifest's own repository (tools/art/check/game.ts `wantedFor`). */
async function wantedOf(m: Manifest, game: Game): Promise<readonly Wanted[]> {
  if (m.art?.table === "noir-client") return wantedFromNoirCatalog(game);
  const plan = posePlanOf(m.id, m.root);
  return wantedFromContent(game, { ...plan, facing: { ...plan.facing, ...(await castFacing(m.id, m.root)) } });
}

/**
 * The recipe the tables write prompts with: the style's packet in its format. With no packet, or one the tables cannot
 * read, the keys and their words are found with no style lines, and no prompt is handed over (`prompts` false).
 */
function recipeOf(l: Loaded, style: string): { readonly recipe: Recipe; readonly packet: string | null; readonly prompts: boolean } {
  const pp = packetFile(l.manifest, style);
  if (pp === null) return { recipe: COUNTING_RECIPE, packet: null, prompts: false };
  try {
    return { recipe: l.packet(style, pp), packet: pp, prompts: true };
  } catch {
    return { recipe: COUNTING_RECIPE, packet: pp, prompts: false };
  }
}

/** Every key of a game: the readings merged by file name. */
async function findKeys(l: Loaded, style: string, paths: ArtPaths, recipe: Recipe, prompts: boolean): Promise<Map<string, Found>> {
  const m = l.manifest;
  const c = l.game.content;
  const keys = new Map<string, Found>();
  const at = (file: string, id: string, pose: string | null): Found => {
    let f = keys.get(file);
    if (f === undefined) {
      f = { file, id, pose, name: null, subject: null, waiting: null, prompt: null, named: new Set(), checked: false, size: null, clear: null, shownBy: null, standIn: null, made: false, what: null };
      keys.set(file, f);
    }
    return f;
  };
  const data = await tablesData(m);
  const nameOf = (table: Readonly<Record<string, { readonly name?: string }>>, id: string): string | null => table[id]?.name ?? null;

  // The art tables: every picture they plan, with its words and its prompt; a picture shown by another's is kept with the one shown.
  const ctx = contextFor(l, { style, recipe, paths });
  const tables = l.tables(ctx);
  const cat = buildArtCatalog({ tables, paths, amendments: ctx.amendments });
  const promptOf = new Map(cat.jobs.map((j) => [j.key, j.prompt]));
  for (const p of tables.pictures as readonly (Picture | Skip)[]) {
    if (isSkip(p) && skipAs(p) === "none") continue;
    const parts = p.key.split("/");
    const pose = parts[0] === "char" ? (parts[2] ?? "idle") : null;
    const id = parts[0] === "char" ? parts[1]! : parts[0] === "bg" ? parts.slice(1).join("/") : parts.slice(1).join("/");
    const f = at(fileOf(p.key), id, pose);
    f.named.add("tables");
    f.standIn ??= p.standin ?? null;
    if (isSkip(p)) {
      if (p.parentFile != null) f.shownBy = p.parentFile;
      else f.waiting ??= p.skip;
    } else {
      f.size = p.size;
      f.clear = p.transparent;
      f.prompt = prompts ? (promptOf.get(p.key) ?? null) : null;
      f.made = true;
      f.waiting = null;
      if (pose !== null && p.pose !== undefined) f.subject = p.pose;
    }
  }

  // The words the data gives each picture: a card's or relic's brief, a figure's look, a place's and a panel's scene, a logo's subject.
  for (const [id, brief] of Object.entries(ctx.subjects.card)) if (keys.has(`card.${id}`)) keys.get(`card.${id}`)!.subject = brief;
  for (const [id, brief] of Object.entries(ctx.subjects.relic)) if (keys.has(`relic.${id}`)) keys.get(`relic.${id}`)!.subject = brief;
  if (data !== null) {
    for (const f of keys.values()) {
      const d = f.pose === null ? undefined : data.cast?.[f.id];
      if (d === undefined) continue;
      f.name ??= d.name;
      f.subject = f.subject === null ? d.look : `${d.look}. Pose: ${f.subject}`;
      if (d.hero === true) f.what ??= `the hero's pose (${f.pose})`;
    }
    for (const [key, p] of Object.entries(data.places ?? {})) if (keys.has(fileOf(key))) keys.get(fileOf(key))!.subject = p.scene;
    for (const [id, p] of Object.entries(data.panels ?? {})) if (keys.has(`panel.${id}`)) keys.get(`panel.${id}`)!.subject = p.scene;
    for (const [id, g] of Object.entries(data.logos ?? {})) {
      const f = keys.get(`logo.${id}`);
      if (f !== undefined) {
        f.name ??= g.name;
        f.subject = g.subject;
      }
    }
  }

  // The content: what it names a picture of, with its own names.
  const content = (file: string, id: string, pose: string | null, name: string | null, what: string | null): Found => {
    const f = at(file, id, pose);
    f.named.add("content");
    if (name !== null) f.name = name;
    if (what !== null) f.what ??= what;
    return f;
  };
  const enemies = c.enemies as Readonly<Record<string, { readonly name?: string }>>;
  const cards = c.cards as Readonly<Record<string, { readonly name?: string }>>;
  const relics = c.relics as Readonly<Record<string, { readonly name?: string }>>;
  const people = c.people as Readonly<Record<string, { readonly name?: string }>>;
  const cases = c.cases as Readonly<Record<string, { readonly name?: string; readonly act: number; readonly place: { readonly plate: string }; readonly beats?: readonly { readonly panel?: string }[] }>>;
  for (const w of await wantedOf(m, l.game)) {
    // A person's own picture is any one of theirs: the one the tables plan, else the first.
    const file = w.own.find((o) => keys.has(o)) ?? w.own[0]!;
    const parts = file.split(".");
    const f = (() => {
      switch (w.need) {
        case "enemy":
          return content(file, w.id, w.pose ?? "idle", nameOf(enemies, w.id), null);
        case "piece": {
          const name = nameOf(cards, w.id);
          return content(file, parts[1]!, parts[2] ?? null, name, `${name ?? w.id}'s piece on the stage (${parts[2] ?? "idle"})`);
        }
        case "card":
          return content(file, w.id, null, nameOf(cards, w.id), null);
        case "relic":
          return content(file, w.id, null, nameOf(relics, w.id), null);
        case "person":
          return content(file, w.id, null, nameOf(people, w.id), null);
        case "place":
          return content(file, parts.slice(1).join("/"), null, nameOf(cases, parts.at(-1)!), null);
        case "panel":
          return content(file, parts.slice(1).join("/"), null, null, null);
      }
    })();
    f.checked = true;
    if (w.borrows !== null) f.shownBy ??= w.borrows;
  }
  for (const [id, k] of Object.entries(cases)) {
    // A plate several cases share is named by none of them.
    content(fileOf(k.place.plate), k.place.plate.split(/[/.]/).slice(1).join("/"), null, k.place.plate === `bg/case/${id}` ? (k.name ?? null) : null, null);
    for (const b of k.beats ?? []) if (b.panel !== undefined) content(fileOf(b.panel), b.panel.split(/[/.]/).slice(1).join("."), null, null, `a picture shown in the fight ${k.name ?? id}`);
  }
  const intro = c.intro;
  if (intro?.screens !== undefined) intro.screens.forEach((s, i) => void content(fileOf(s.picture), s.picture.split(/[/.]/).slice(1).join("."), null, null, `the intro's ${nth(i)} picture`));
  for (const a of c.acts) {
    const cuts = [["opening", a.opening], ["closing", a.closing], ["ending", a.ending]] as const;
    for (const [when, slots] of cuts)
      for (const slot of slots ?? []) for (const choice of slot) void content(fileOf(choice.panel), choice.panel.split(/[/.]/).slice(1).join("."), null, null, when === "ending" ? "a picture of the ending" : `a picture of act ${a.act}'s ${when}`);
  }
  return keys;
}

/** Where a key's picture stands on disk. */
function statusOf(f: Found, paths: ArtPaths, finals: ReadonlySet<string>, root: string): Pick<HandoffKey, "has" | "final" | "raw" | "standIn"> {
  const at = (dir: string, file: string): string | null => [".webp", ".png", ".jpg", ".jpeg"].map((x) => join(dir, `${file}${x}`)).find((p) => existsSync(p)) ?? null;
  const shown = (p: string | null): string | null => (p === null ? null : relative(root, p));
  const own = finals.has(f.file) ? at(paths.finalDir, f.file) : null;
  const parent = own === null && f.shownBy !== null && finals.has(f.shownBy) ? at(paths.finalDir, f.shownBy) : null;
  const raw = at(paths.rawDir, f.file);
  const name = f.standIn ?? f.file;
  const standIn = at(paths.lockedDir, name) ?? at(join(paths.lockedDir, "recolour"), name);
  const final = own ?? parent;
  return { has: final !== null ? "final" : raw !== null ? "raw" : standIn !== null ? "stand-in" : "nothing", final: shown(final), raw: shown(raw), standIn: shown(standIn) };
}

/** The words for what a key is, where no reading said. */
function whatOf(f: Found, kind: HandoffKind, enemies: ReadonlySet<string>, relic: string): string {
  if (f.what !== null) return f.what;
  switch (kind) {
    case "card":
      return "a card";
    case "relic":
      return `a ${relic}`;
    case "pose":
      return enemies.has(f.id) ? `a foe's pose (${f.pose})` : `a figure's pose (${f.pose})`;
    case "face":
      return "a person's face";
    case "person":
      return "a person's figure";
    case "place":
      return "a fight's place";
    case "panel":
      return "a story picture";
    case "logo":
      return "a logo";
    case "other":
      return "a picture";
  }
}

/** A game's handoff: its keys from the readings, each one's status on disk, the unclaimed finals, the change list. */
export async function makeHandoff(o: HandoffInput): Promise<Handoff> {
  const m = o.manifest;
  const l = o.loaded;
  const paths = artPaths(m, o.style);
  const { recipe, packet, prompts } = recipeOf(l, o.style);
  const left = scaffoldIn(l.game);
  const scaffold = left.named || left.keys.length > 0;
  // A checkout that does not hold the art run (a sparse one, or the pictures not pulled) would read every final as gone.
  const run = join(m.root, m.art?.run ?? "");
  if (!scaffold && (m.art === undefined || !existsSync(run))) throw new ManifestError(`${m.art?.run ?? "the art run"} is not on disk in this checkout, so no final can be read: pull the art run (git lfs pull, or add art-runs to a sparse checkout), then write the handoff`);
  const finals = new Set(existsSync(paths.finalDir) ? readdirSync(paths.finalDir).filter((f) => IMAGE.test(f)).map((f) => f.replace(IMAGE, "")) : []);
  const found = scaffold ? new Map<string, Found>() : await findKeys(l, o.style, paths, recipe, prompts);
  const enemies = new Set(Object.keys(l.game.content.enemies));
  const relic = relicWord(wordsOf(l.game));
  const keys: HandoffKey[] = [...found.values()]
    .map((f) => {
      const kind = kindOf(f.file);
      const canvas = CANVAS[kind];
      return {
        file: f.file,
        kind,
        what: whatOf(f, kind, enemies, relic),
        id: f.id,
        pose: f.pose,
        name: f.name,
        subject: f.subject,
        waiting: f.made ? null : (f.waiting ?? "the art tables have no words for it"),
        prompt: f.prompt,
        named: [...f.named].sort(),
        checked: f.checked,
        size: f.size ?? canvas.size,
        clear: f.clear ?? canvas.clear,
        shownBy: f.shownBy,
        ...statusOf(f, paths, finals, m.root),
      };
    })
    .sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  const named = new Set(keys.flatMap((k) => [k.file, ...(k.shownBy === null ? [] : [k.shownBy])]));
  const unclaimed = [...finals].filter((f) => !named.has(f)).sort();
  const own = join(m.root, "yard/games", m.id, "own.md");
  const handoff: Handoff = {
    game: m.id,
    title: m.title,
    at: o.at,
    commit: o.commit,
    world: existsSync(own) ? worldOf(readFileSync(own, "utf8")) : null,
    style: o.style,
    packet: packet === null ? null : relative(m.root, packet),
    finals: relative(m.root, paths.finalDir),
    raws: relative(m.root, paths.rawDir),
    tables: l.source,
    scaffold,
    keys,
    unclaimed,
    since: null,
  };
  return { ...handoff, since: o.before === null ? null : changesSince(o.before.file, o.before.handoff, handoff) };
}

// ---------------------------------------------------------------------------
// What changed

const norm = (s: string | null): string | null => (s === null ? null : s.trim().toLowerCase().replace(/\s+/g, " "));

/**
 * The change list from `before` to `after`. A key gone and a key new of the same kind and pose are one renamed where
 * both carry the same name, or else the same subject, and no other key gone or new matches it so.
 */
export function changesSince(file: string, before: Handoff, after: Handoff): Changes {
  const was = new Map(before.keys.map((k) => [k.file, k]));
  const now = new Map(after.keys.map((k) => [k.file, k]));
  const gone = before.keys.filter((k) => !now.has(k.file));
  const fresh = after.keys.filter((k) => !was.has(k.file));
  const renamed: Renamed[] = [];
  const paired = new Set<string>();
  for (const by of ["name", "subject"] as const) {
    const said = (k: HandoffKey): string | null => norm(by === "name" ? k.name : k.subject);
    for (const g of gone) {
      if (paired.has(g.file) || said(g) === null) continue;
      const match = (a: HandoffKey, b: HandoffKey): boolean => a.kind === b.kind && a.pose === b.pose && said(a) === said(b);
      const to = fresh.filter((n) => !paired.has(n.file) && match(g, n));
      const from = gone.filter((x) => !paired.has(x.file) && to.length === 1 && match(x, to[0]!));
      if (to.length !== 1 || from.length !== 1) continue;
      renamed.push({ from: g.file, to: to[0]!.file, by });
      paired.add(g.file);
      paired.add(to[0]!.file);
    }
  }
  const reworded = after.keys.filter((k) => was.has(k.file) && norm(was.get(k.file)!.subject) !== norm(k.subject) && k.subject !== null).map((k) => k.file);
  const hadFinal = (h: Handoff): Set<string> => new Set([...h.keys.filter((k) => k.has === "final").map((k) => k.file), ...h.unclaimed]);
  const before_ = hadFinal(before);
  const after_ = hadFinal(after);
  return {
    from: { file, at: before.at, commit: before.commit },
    added: fresh.filter((k) => !paired.has(k.file)).map((k) => k.file),
    dropped: gone.filter((k) => !paired.has(k.file)).map((k) => k.file),
    renamed: renamed.sort((a, b) => (a.from < b.from ? -1 : 1)),
    reworded,
    finals: { gained: [...after_].filter((f) => !before_.has(f)).sort(), lost: [...before_].filter((f) => !after_.has(f)).sort() },
  };
}

// ---------------------------------------------------------------------------
// The page

const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
const list = (xs: readonly string[]): string => (xs.length === 0 ? "none" : xs.map((x) => `\`${x}\``).join(", "));

/** The handoff for a reader: what to read, where to put a picture, the counts, what changed, and every key with no final. */
export function handoffPage(h: Handoff): string {
  const out: string[] = [`# ${h.title}: the art handoff`, ""];
  out.push(`Written ${h.at.slice(0, 10)} at commit \`${h.commit}\`, from the game's content and its art tables. The data is \`${HANDOFF_JSON}\` beside this page.`, "");
  if (h.scaffold) {
    out.push("The game's content is still the scaffold's stand-in, so there is nothing of its own to paint yet.");
    return `${out.join("\n")}\n`;
  }
  out.push("## The world, in the owner's words", "");
  // 2026-12-23, the owner, of ships painted like sailing ships: "it just didn't fit my sci-fi bioengineering concept".
  if (h.world === null) out.push(`Nobody has written them down (\`yard/games/${h.game}/own.md\`). Ask the game's lead for them before you paint.`, "");
  else out.push(...h.world.split("\n").map((l) => `> ${l}`.trimEnd()), "", "Every picture below belongs to that world. What stands on one screen is made by one hand.", "");
  out.push("## Where things are", "");
  out.push(`- The style: \`${h.style}\`, its packet ${h.packet === null ? "not written yet" : `\`${h.packet}\``}.`);
  out.push(`- A finished picture goes in \`${h.finals}/\` as \`<file>.webp\` or \`<file>.png\`, the file named as below: the art checks and the game read it there.`);
  out.push(`- Or a painted picture goes in \`${h.raws}/\` as \`<file>.png\` on the canvas below; \`pnpm art:finals --game ${h.game}\` then cuts it out, stands a figure on its baseline and writes its final and the manifest entry the stage reads.`);
  out.push(`- The art tables: ${h.tables}. Each key's full prompt, where the tables have words for it, is in the data.`, "");

  if (h.since !== null) {
    const s = h.since;
    out.push(`## What changed since the handoff of ${s.from.at.slice(0, 10)} (\`${s.from.file}\`, commit \`${s.from.commit}\`)`, "");
    out.push(`- Added: ${list(s.added)}`);
    out.push(`- Dropped: ${list(s.dropped)}`);
    out.push(`- Renamed: ${s.renamed.length === 0 ? "none" : s.renamed.map((r) => `\`${r.from}\` is now \`${r.to}\` (the same ${r.by})`).join("; ")}`);
    out.push(`- Its words changed: ${list(s.reworded)}`);
    out.push(`- Finals added: ${list(s.finals.gained)}`);
    out.push(`- Finals gone: ${list(s.finals.lost)}`, "");
  }

  out.push("## Counts", "", "| What | Keys | Final | Raw | Stand-in | Nothing |", "|---|---|---|---|---|---|");
  const kinds = KINDS.filter((kind) => h.keys.some((k) => k.kind === kind));
  for (const kind of kinds) {
    const ks = h.keys.filter((k) => k.kind === kind);
    const n = (has: Has): number => ks.filter((k) => k.has === has).length;
    out.push(`| ${kind} | ${ks.length} | ${n("final")} | ${n("raw")} | ${n("stand-in")} | ${n("nothing")} |`);
  }
  out.push("");
  const checkedMissing = h.keys.filter((k) => k.checked && k.has !== "final");
  out.push(`${plural(checkedMissing.length, "key")} the art checks ask a picture of ${checkedMissing.length === 1 ? "has" : "have"} no final yet.`, "");

  out.push("## Still to paint", "", "| File | What | Name | Canvas | Words |", "|---|---|---|---|---|");
  for (const k of h.keys.filter((x) => x.has !== "final")) {
    const words = k.subject ?? `none yet: ${k.waiting ?? "the tables give none"}`;
    const short = words.length > 140 ? `${words.slice(0, 137)}...` : words;
    out.push(`| \`${k.file}\` | ${k.what}${k.checked ? ", checked" : ""} | ${k.name ?? ""} | ${k.size[0]}x${k.size[1]}${k.clear ? ", clear ground" : ""} | ${short.replaceAll("|", "/")} |`);
  }
  out.push("");
  const tablesOnly = h.keys.filter((k) => k.named.length === 1 && k.named[0] === "tables").map((k) => k.file);
  out.push("## Named by the art tables alone", "", tablesOnly.length === 0 ? "None." : `The content does not name these; the art tables paint them (the hero, a vehicle, a place, a sample painted ahead of the content): ${list(tablesOnly)}.`, "");
  out.push("## Finals no key names", "", h.unclaimed.length === 0 ? "None." : `${plural(h.unclaimed.length, "final")} under an id the game does not use: ${list(h.unclaimed)}. Each is painted again under its key, or moved out of the finals folder.`, "");
  return `${out.join("\n")}\n`;
}

// ---------------------------------------------------------------------------
// The command

/** The handoff in a file, or null when there is none there. */
export function readHandoff(file: string): Handoff | null {
  if (!existsSync(file)) return null;
  const h = JSON.parse(readFileSync(file, "utf8")) as Handoff;
  if (typeof h !== "object" || h === null || !Array.isArray(h.keys)) throw new Error(`${file} is not an art handoff (no keys)`);
  return h;
}

const commitOf = (root: string): string => {
  const r = spawnSync("git", ["-C", root, "rev-parse", "--short", "HEAD"], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : "unknown";
};

/** Writes a game's handoff and its page into `out`, reading the one before from `since` (or the one there). */
export async function writeHandoff(m: Manifest, o: { readonly style?: string; readonly out?: string; readonly since?: string; readonly at?: string; readonly commit?: string }): Promise<{ readonly handoff: Handoff; readonly json: string; readonly md: string }> {
  const style = o.style ?? m.art?.style;
  if (style === undefined) throw new ManifestError(`${m.id}'s manifest names no art.style, so there is no style to hand off: name one`);
  const out = o.out ?? join(m.root, "yard", "runs", m.id);
  const json = join(out, HANDOFF_JSON);
  const sinceFile = o.since ?? json;
  const before = readHandoff(sinceFile);
  const handoff = await makeHandoff({
    manifest: m,
    loaded: await loadGame(m),
    style,
    at: o.at ?? new Date().toISOString(),
    commit: o.commit ?? commitOf(m.root),
    before: before === null ? null : { file: relative(m.root, resolve(sinceFile)), handoff: before },
  });
  mkdirSync(out, { recursive: true });
  writeFileSync(json, `${JSON.stringify(handoff, null, 1)}\n`);
  const md = join(out, HANDOFF_MD);
  writeFileSync(md, handoffPage(handoff));
  return { handoff, json, md };
}

async function main(argv: readonly string[]): Promise<number> {
  const m = readManifest(gameArg(argv));
  const args = withoutGame(argv);
  const flag = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i < 0 ? undefined : args[i + 1];
  };
  const valued = new Set(["--out", "--since"]);
  const style = args.filter((a, i) => !a.startsWith("--") && !valued.has(args[i - 1] ?? ""))[0];
  const out = flag("--out");
  const since = flag("--since");
  const { handoff: h, json, md } = await writeHandoff(m, { ...(style === undefined ? {} : { style }), ...(out === undefined ? {} : { out: resolve(out) }), ...(since === undefined ? {} : { since: resolve(since) }) });
  const shown = (p: string): string => relative(m.root, p);
  const has = (x: Has): number => h.keys.filter((k) => k.has === x).length;
  console.log(`${m.id}, style ${h.style}: ${h.keys.length} keys, ${has("final")} with a final, ${has("raw")} raw, ${has("stand-in")} on a stand-in, ${has("nothing")} with nothing; ${h.unclaimed.length} finals no key names`);
  if (h.since === null) console.log("  no handoff before it");
  else {
    const s = h.since;
    console.log(`  since ${s.from.file} (${s.from.at}): ${s.added.length} added, ${s.dropped.length} dropped, ${s.renamed.length} renamed, ${s.reworded.length} reworded; finals ${s.finals.gained.length} gained, ${s.finals.lost.length} lost`);
    for (const r of s.renamed) console.log(`    renamed ${r.from} -> ${r.to} (the same ${r.by})`);
    if (s.added.length > 0) console.log(`    added: ${s.added.join(" ")}`);
    if (s.dropped.length > 0) console.log(`    dropped: ${s.dropped.join(" ")}`);
  }
  console.log(`wrote ${shown(json)} and ${shown(md)}`);
  return 0;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).then(
    (code) => (process.exitCode = code),
    (e: unknown) => {
      if (e instanceof ManifestError) {
        console.error(e.message);
        process.exitCode = 2;
      } else throw e;
    },
  );
