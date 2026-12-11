// What a stop page shows first (BRIEF 5.17, the owner, 2026-12-08: "This is why we want to decide the story in advance";
// LN12: "The theme stop's page shows the hook, the title and the villain first"): the game's title and hook sentence
// from its manifest, and its villain from its bible. At the theme stop the story's one page and the picked style's
// composed screens follow, before anything else on the page.
//
// Where each is read:
//   the title      game.json `title`
//   the hook       game.json `hook`, the one sentence the story stage settled
//   the villain    the bible (`yard/games/<id>/bible/story.ts`): `spine.villain`, a person of `cast` (name, want, a line)
//   the one page   `<docs>/story/synthesis.md`, its section headed "On one page" (the story stage's synthesis)
//   the screens    `<art run>/style/<kept style>/screens/`: the picked style's composed screens (the style stage's)
//   the telling    the bible's scenes, seams and cast, with the lines the owner worded (`bible/owner-words.json`)
// A part a game does not have yet is said in its place, with where it would come from; it is never left out.
//
// The telling (BRIEF 5.22, the owner: "Tell me the story; tell me the words you're using so I can iterate on it"; row
// B5.22-story-shown) is the story as a run tells it, on every stop's page: the hook, each act's way in, every line in
// play order with who says it, and each ending, as plain text he can write over. It is in the game's own words: its
// people's names, its scenes' titles, its act cards. No key, slot or workshop word is in it. A speaker the cast does not
// name is shown by the words the game gives them (a line's own words for its speaker, the scene's words over their
// picture, the game's name for them in its content), else by where they first speak ("A voice", later "The voice from
// <that scene>"); their workshop ids go to the maintainer's part of the page (the first game's page read "Someone" for 34
// lines and quoted "road_kid" under the box, HO 2026-12-10). The first game's was written by hand once
// (docs/yard/noir/words/owner-lines.md).

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { packUrl } from "../../packages/core/node/manifest.ts";
import type { Manifest } from "../../packages/core/src/manifest.ts";
import { linesOf } from "../../packages/lint/src/story/runs.ts";
import type { Bible, Line, Scene } from "../../packages/lint/src/story/types.ts";
import { isSpine } from "../../packages/lint/src/story/types.ts";
import type { StopNo } from "../run/state.ts";

/** A part of the head: its text, or why it is missing. */
export type Said = { readonly text: string } | { readonly missing: string };

export type Villain = { readonly name: string; readonly want: string | null; readonly line: string | null };

export type Screen = { readonly file: string; readonly caption: string; readonly uri: string | null };

/** Where the telling took the words for a speaker the cast does not name. */
export type SpeakerFrom = "the line's own words" | "the scene's words" | "the picture's words" | "the game's name" | "where they speak";

/** A speaker the cast does not name: the workshop's id (for the maintainer's part), the words shown, and where they came from. */
export type Unnamed = { readonly id: string; readonly shown: string; readonly from: SpeakerFrom; readonly first: string };

/**
 * The story as a run tells it, as plain text the owner writes over, with how many lines it holds and each speaker the
 * cast does not name, as shown; or why there is none yet.
 */
export type Told = { readonly text: string; readonly lines: number; readonly speakers: readonly Unnamed[]; readonly from: string } | { readonly missing: string };

/** The names a game's content gives the people a picture shows and its foes (core Content.people, Content.enemies). */
export type GameNames = { readonly people?: Readonly<Record<string, { readonly name: string } | undefined>>; readonly enemies?: Readonly<Record<string, { readonly name: string } | undefined>> };

export type StoryHead = {
  readonly title: Said;
  readonly hook: Said;
  readonly villain: Villain | { readonly missing: string };
  /** The theme stop only (null at the others): the one page as markdown lines, or why there is none. */
  readonly onePage: { readonly lines: readonly string[]; readonly from: string } | { readonly missing: string } | null;
  /** The theme stop only (null at the others): the picked style's composed screens, or why there are none. */
  readonly screens: { readonly pictures: readonly Screen[]; readonly from: string } | { readonly missing: string } | null;
  /** Every stop: the story told plainly (BRIEF 5.22). */
  readonly told: Told;
};

export const ONE_PAGE = "On one page";
const MIME: Readonly<Record<string, string>> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };

/** The section of a markdown file headed `## <title>`, up to the next heading of that level or higher. */
export function sectionOf(markdown: string, title: string): readonly string[] | null {
  const lines = markdown.split("\n");
  const at = lines.findIndex((l) => /^#{1,3}\s/.test(l) && l.replace(/^#+\s*/, "").trim().toLowerCase() === title.toLowerCase());
  if (at < 0) return null;
  const level = /^#+/.exec(lines[at]!)![0].length;
  const end = lines.findIndex((l, i) => i > at && /^#+\s/.test(l) && /^#+/.exec(l)![0].length <= level);
  const body = lines.slice(at + 1, end < 0 ? lines.length : end);
  while (body.length > 0 && body[0]!.trim() === "") body.shift();
  while (body.length > 0 && body[body.length - 1]!.trim() === "") body.pop();
  return body;
}

/** A bible as far as a page reads it: any part may be missing in an early one. */
type BibleLike = Partial<Pick<Bible, "scenes" | "seams" | "pictures">> & { readonly spine?: { readonly villain?: string | null }; readonly cast?: readonly { readonly id: string; readonly name: string; readonly want?: string; readonly voice?: readonly string[] }[] };

/** The game's bible, as every game declares it (`yard/games/<id>/bible/story.ts`, export `story`), or why it is not read. */
async function bibleOf(m: Manifest): Promise<{ readonly bible: BibleLike; readonly shown: string } | { readonly missing: string; readonly why: "none" | "unread" }> {
  const shown = `yard/games/${m.id}/bible/story.ts`;
  const file = join(m.root, shown);
  if (!existsSync(file)) return { missing: `${shown} does not exist (the story stage writes it)`, why: "none" };
  try {
    const bible = ((await import(pathToFileURL(file).href)) as { readonly story?: BibleLike }).story;
    return bible === undefined ? { missing: `${shown} exports no \`story\``, why: "unread" } : { bible, shown };
  } catch (e) {
    return { missing: `${shown} did not load (${e instanceof Error ? e.message.split("\n")[0] : String(e)})`, why: "unread" };
  }
}

function villainOf(read: Awaited<ReturnType<typeof bibleOf>>): StoryHead["villain"] {
  if ("missing" in read) return { missing: read.why === "none" ? `no villain yet: ${read.missing}` : `no villain read: ${read.missing}` };
  const { bible, shown } = read;
  const id = bible.spine?.villain ?? null;
  if (id === null) return { missing: `no villain: the bible's spine names none (${shown})` };
  const p = (bible.cast ?? []).find((x) => x.id === id);
  if (p === undefined) return { missing: `no villain read: the bible's villain '${id}' is not a person of its cast (${shown})` };
  return { name: p.name, want: p.want ?? null, line: p.voice?.[0] ?? null };
}

function onePageOf(m: Manifest): NonNullable<StoryHead["onePage"]> {
  if (m.docs === undefined) return { missing: `no one page: yard/games/${m.id}/game.json names no docs folder` };
  const shown = `${m.docs}/story/synthesis.md`;
  const file = join(m.root, shown);
  if (!existsSync(file)) return { missing: `no one page yet: ${shown} does not exist (the story stage's synthesis writes it, its section "${ONE_PAGE}" first)` };
  const lines = sectionOf(readFileSync(file, "utf8"), ONE_PAGE);
  return lines === null || lines.length === 0 ? { missing: `no one page: ${shown} has no section headed "${ONE_PAGE}"` } : { lines, from: shown };
}

/** A picture of a folder: its name, its size in bytes, and its bytes when asked for. */
type Picture = { readonly file: string; readonly size: number; readonly bytes: () => Buffer };

const git = (root: string, args: readonly string[], input?: Buffer): Buffer | null => {
  const r = spawnSync("git", ["-C", root, ...args], { input, maxBuffer: 256 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};

/**
 * The pictures of a folder the checkout does not hold, read from the head's tree: the trunk's checkout keeps no art
 * run (its cones are the code and the documents), so the theme page of the third game said "no composed screens"
 * beside 41 of them (2026-12-11). A picture kept in LFS is read through its pointer.
 */
function picturesInTree(root: string, shown: string): Picture[] {
  const names = git(root, ["ls-tree", "--name-only", "HEAD", `${shown}/`])?.toString("utf8").split("\n").filter(Boolean) ?? [];
  const out: Picture[] = [];
  for (const path of names) {
    if (MIME[extname(path).toLowerCase()] === undefined) continue;
    const blob = git(root, ["cat-file", "blob", `HEAD:${path}`]);
    if (blob === null) continue;
    const pointer = blob.length < 1024 && blob.toString("utf8").startsWith("version https://git-lfs") ? blob : null;
    const size = pointer === null ? blob.length : Number(/^size (\d+)$/m.exec(pointer.toString("utf8"))?.[1] ?? 0);
    out.push({ file: path.slice(shown.length + 1), size, bytes: () => (pointer === null ? blob : (git(root, ["lfs", "smudge"], pointer) ?? Buffer.alloc(0))) });
  }
  return out;
}

function picturesOf(root: string, shown: string): Picture[] {
  const folder = join(root, shown);
  if (!existsSync(folder)) return picturesInTree(root, shown);
  return readdirSync(folder).filter((f) => MIME[extname(f).toLowerCase()] !== undefined).map((f) => ({ file: f, size: statSync(join(folder, f)).size, bytes: () => readFileSync(join(folder, f)) }));
}

function screensOf(m: Manifest, budget: number): { readonly head: NonNullable<StoryHead["screens"]>; readonly used: number } {
  if (m.art === undefined) return { head: { missing: `no composed screens yet: yard/games/${m.id}/game.json names no picked style (the style stage names its art run and kept style)` }, used: 0 };
  const shown = `${m.art.run}/style/${m.art.style}/screens`;
  // One size of each composed screen: the style stage composes every screen at several sizes ("the-run.1024x768.png",
  // "the-run.2560x1440.png"), and a page read by eye shows each once, the first by name.
  const seen = new Set<string>();
  const files = picturesOf(m.root, shown)
    .sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0))
    .filter((f) => {
      const screen = f.file.replace(/\.[^.]+$/, "").replace(/[.-]\d+x\d+$/, "");
      return seen.has(screen) ? false : (seen.add(screen), true);
    });
  if (files.length === 0) return { head: { missing: `no composed screens: ${shown}/ holds none (the style stage composes them there)` }, used: 0 };
  let used = 0;
  const pictures = files.map((f): Screen => {
    const bytes = used + f.size <= budget ? f.bytes() : null;
    // A picture whose bytes could not be read (an LFS object this machine does not hold) is listed without them.
    const fits = bytes !== null && bytes.length > 0;
    if (fits) used += bytes.length;
    return { file: f.file, caption: f.file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), uri: fits ? `data:${MIME[extname(f.file).toLowerCase()]};base64,${bytes.toString("base64")}` : null };
  });
  return { head: { pictures, from: shown }, used };
}

/**
 * The head of a stop page for a game: its manifest, or null when the run's game has none (it is then said in place).
 * Returns the head and the picture bytes the screens took from the page's budget.
 */
export async function storyHeadOf(m: Manifest | null, game: string, n: StopNo, budget: number): Promise<{ readonly head: StoryHead; readonly used: number }> {
  if (m === null) {
    const missing = `no manifest: yard/games/${game}/game.json does not exist`;
    return { head: { title: { missing }, hook: { missing }, villain: { missing }, onePage: n === 1 ? { missing } : null, screens: n === 1 ? { missing } : null, told: { missing: NO_LINES } }, used: 0 };
  }
  const screens = n === 1 ? screensOf(m, budget) : null;
  const read = await bibleOf(m);
  return {
    head: {
      title: { text: m.title },
      hook: m.hook === undefined ? { missing: `no hook yet: yard/games/${m.id}/game.json names none (the story stage settles it, beside the title)` } : { text: m.hook },
      villain: villainOf(read),
      told: "missing" in read ? { missing: read.why === "none" ? NO_LINES : `The story's lines were not read: ${read.missing}.` } : toldOf(m, read.bible, ownerWordsOf(m), read.shown, await gameNamesOf(m)),
      onePage: n === 1 ? onePageOf(m) : null,
      screens: screens?.head ?? null,
    },
    used: screens?.used ?? 0,
  };
}

// ---- the story told plainly (BRIEF 5.22) -----------------------------------------------------------------------------

/** What a game with no lines yet says, in one sentence. */
export const NO_LINES = "No one speaks in this game yet: its lines come with its story.";

/** What the owner is told above the text, as the first game's page told him (owner-lines.md). */
export const WRITE_OVER = "Write over any line you want worded another way. A line you word is yours, and it stays.";

const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const plainWhen = (w: string): string => w.replace(/[*_`]/g, "").trim();
const key = (s: string): string => s.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();

/** The lines the owner worded (docs/yard/harness/WORDS.md rule 10): `bible/owner-words.json`, `[{ "text", "said" }]`. */
function ownerWordsOf(m: Manifest): ReadonlyMap<string, string> {
  const file = join(m.root, "yard", "games", m.id, "bible", "owner-words.json");
  if (!existsSync(file)) return new Map();
  try {
    const raw = JSON.parse(readFileSync(file, "utf8")) as readonly { readonly text?: unknown; readonly said?: unknown }[];
    return new Map(raw.flatMap((w) => (typeof w.text === "string" ? [[key(w.text), typeof w.said === "string" ? w.said : ""] as const] : [])));
  } catch {
    return new Map();
  }
}

/** The names the game's content gives its people and foes, or none when its pack does not load. */
async function gameNamesOf(m: Manifest): Promise<GameNames> {
  try {
    const game = ((await import(packUrl(m))) as Readonly<Record<string, { readonly content?: GameNames } | undefined>>)[m.pack.export];
    return { ...(game?.content?.people ? { people: game.content.people } : {}), ...(game?.content?.enemies ? { enemies: game.content.enemies } : {}) };
  } catch {
    return {};
  }
}

/** An id's words: "night_man" is "night man". */
const idWords = (s: string): string => s.toLowerCase().replace(/[_-]+/g, " ").trim();
/** Words with their article dropped, for comparing with an id's. */
const bare = (s: string): string => s.toLowerCase().replace(/^(the|a|an) /, "").trim();
const ORDINAL = ["A voice", "Another voice", "A third voice", "A fourth voice", "A fifth voice"];

/**
 * How a speaker the cast does not name is shown, the first time they speak (in scene `s`): by the words the game gives
 * them, else null, and the telling names them by where they first speak.
 */
function gameWordsFor(by: string, s: Scene, bible: BibleLike, names: GameNames): { readonly shown: string; readonly from: SpeakerFrom } | null {
  // A speaker the bible writes in words, not as an id ("the dock boss").
  if (/\s/.test(by.trim())) return { shown: by.trim(), from: "the line's own words" };
  const pictures = bible.pictures ?? [];
  const theirs = (key: string): boolean => pictures.some((p) => p.key === key && p.person === by) || key === `person.${by}` || key === `bust.${by}` || key.startsWith(`char.${by}.`);
  // The scene's words over a picture of them, or over one whose words are theirs ("a night man" for night_man).
  for (const sh of s.shows ?? []) {
    if (sh.as !== undefined && (theirs(sh.picture) || bare(sh.as) === idWords(by))) return { shown: sh.as, from: "the scene's words" };
    const members = pictures.find((p) => p.key === sh.picture)?.members;
    if (theirs(sh.picture) && members !== undefined && members.length > 0) return { shown: members[0]!, from: "the scene's words" };
  }
  const own = pictures.find((p) => theirs(p.key) && p.members !== undefined && p.members.length > 0);
  if (own !== undefined) return { shown: own.members![0]!, from: "the picture's words" };
  const named = names.people?.[by]?.name ?? names.enemies?.[by]?.name;
  return named === undefined ? null : { shown: named, from: "the game's name" };
}

/** Within an act: by day, a scene every run sees before one the player may take, then as the bible writes them. */
const inOrder = (scenes: readonly Scene[]): readonly Scene[] =>
  scenes.map((s, i) => ({ s, i })).sort((a, b) => a.s.day - b.s.day || Number(!isSpine(a.s.slot)) - Number(!isSpine(b.s.slot)) || a.i - b.i).map((x) => x.s);

/**
 * The story as a run tells it, as plain text (BRIEF 5.22): the title and the hook, then each act under its own card's
 * words with every scene in play order and every line with who says it, then how it ends. A scene a run may not see
 * says so in plain words: one of several, if the player takes it, on Hard. Exported for its test.
 */
export function toldOf(m: Pick<Manifest, "title" | "hook">, bible: BibleLike, owner: ReadonlyMap<string, string>, from: string, game: GameNames = {}): Told {
  const names = new Map((bible.cast ?? []).map((p) => [p.id, p.name]));
  const scenes = bible.scenes ?? [];
  const speakers = new Map<string, Unnamed>();
  let lines = 0;
  const titleOf = new Map(scenes.map((s) => [s.key, s.title]));
  /** Speakers the telling names by where they speak: how many a scene introduced, and each one's first scene. */
  const voices = new Map<string, number>();
  const firstIn = new Map<string, string>();
  const nameOf = (by: string, s: Scene): string => {
    const cast = names.get(by);
    if (cast !== undefined) return cast;
    const had = speakers.get(by);
    if (had !== undefined) return had.from === "where they speak" && firstIn.get(by) !== s.key ? `The voice from ${had.first}` : had.shown;
    const words = gameWordsFor(by, s, bible, game);
    const n = voices.get(s.key) ?? 0;
    const u: Unnamed = words === null ? { id: by, shown: ORDINAL[n] ?? `Voice ${n + 1}`, from: "where they speak", first: s.title } : { id: by, shown: `${words.shown.charAt(0).toUpperCase()}${words.shown.slice(1)}`, from: words.from, first: s.title };
    if (words === null) voices.set(s.key, n + 1);
    speakers.set(by, u);
    firstIn.set(by, s.key);
    return u.shown;
  };
  const line = (l: Line, s: Scene): string => {
    lines++;
    const mine = owner.has(key(l.text)) ? " (your words)" : "";
    if (l.by === "narrator") return `  ${l.text}${mine}`;
    const name = nameOf(l.by, s);
    const when = l.when === undefined ? "" : `, ${plainWhen(l.when)}`;
    return `  ${name.charAt(0).toUpperCase()}${name.slice(1)}${when}: ${l.text}${mine}`;
  };
  const scene = (s: Scene, also: string | null): string[] => {
    const notes = [also, s.hard === true ? "on Hard" : null, !isSpine(s.slot) ? "if you take it" : null, s.follows !== undefined && titleOf.has(s.follows) ? `after ${titleOf.get(s.follows)}` : null].filter((x): x is string => x !== null);
    // A line with no words (a scene that closes on a picture) is no line of the telling.
    const said = linesOf(s).filter((l) => l.text.trim() !== "");
    return ["", `${s.title}${notes.length ? ` (${notes.join("; ")})` : ""}`, ...(said.length ? said.map((l) => line(l, s)) : ["  No line: its pictures tell it."])];
  };
  const acts = [...new Set(scenes.map((s) => s.act))].sort((a, b) => a - b);
  const endings = scenes.filter((s) => s.slot === "ending");
  const out: string[] = [m.title, ...(m.hook === undefined ? [] : ["", m.hook]), "", WRITE_OVER];
  for (const act of acts) {
    const card = (bible.seams ?? []).find((x) => x.to === act)?.steps.find((st) => st.kind === "act-card");
    out.push("", "", card !== undefined && card.kind === "act-card" ? card.words : `Act ${NUMBER_WORDS[act] ?? act}`);
    const here = inOrder(scenes.filter((s) => s.act === act && s.slot !== "ending"));
    const groups = new Map<string, number>();
    for (const s of here) if (s.group !== undefined) groups.set(s.group, (groups.get(s.group) ?? 0) + 1);
    for (const s of here) out.push(...scene(s, s.group !== undefined && (groups.get(s.group) ?? 0) > 1 ? `one of ${NUMBER_WORDS[groups.get(s.group)!]?.toLowerCase() ?? groups.get(s.group)} a run sees` : null));
  }
  if (endings.length > 0) {
    out.push("", "", endings.length === 1 ? "How it ends" : "How it can end");
    for (const s of inOrder(endings)) out.push(...scene(s, null));
  }
  if (lines === 0) return { missing: "The story has no line yet: its scenes hold none." };
  return { text: `${out.join("\n").trim()}\n`, lines, speakers: [...speakers.values()], from };
}
