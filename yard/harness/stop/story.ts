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
// people's names, its scenes' titles, its act cards. No key, slot or workshop word is in it; a line whose speaker the
// cast does not name is said apart, outside the text. The first game's was written by hand once
// (docs/yard/noir/words/owner-lines.md).

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "../../packages/core/src/manifest.ts";
import { linesOf } from "../../packages/lint/src/story/runs.ts";
import type { Bible, Line, Scene } from "../../packages/lint/src/story/types.ts";
import { isSpine } from "../../packages/lint/src/story/types.ts";
import type { StopNo } from "../run/state.ts";

/** A part of the head: its text, or why it is missing. */
export type Said = { readonly text: string } | { readonly missing: string };

export type Villain = { readonly name: string; readonly want: string | null; readonly line: string | null };

export type Screen = { readonly file: string; readonly caption: string; readonly uri: string | null };

/**
 * The story as a run tells it, as plain text the owner writes over, with how many lines it holds and the lines whose
 * speaker the cast does not name (said apart, never inside the text); or why there is none yet.
 */
export type Told = { readonly text: string; readonly lines: number; readonly unnamed: readonly string[]; readonly from: string } | { readonly missing: string };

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
type BibleLike = Partial<Pick<Bible, "scenes" | "seams">> & { readonly spine?: { readonly villain?: string | null }; readonly cast?: readonly { readonly id: string; readonly name: string; readonly want?: string; readonly voice?: readonly string[] }[] };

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

function screensOf(m: Manifest, budget: number): { readonly head: NonNullable<StoryHead["screens"]>; readonly used: number } {
  if (m.art === undefined) return { head: { missing: `no composed screens yet: yard/games/${m.id}/game.json names no picked style (the style stage names its art run and kept style)` }, used: 0 };
  const shown = `${m.art.run}/style/${m.art.style}/screens`;
  const folder = join(m.root, shown);
  const files = existsSync(folder) ? readdirSync(folder).filter((f) => MIME[extname(f).toLowerCase()] !== undefined).sort() : [];
  if (files.length === 0) return { head: { missing: `no composed screens: ${shown}/ holds none (the style stage composes them there)` }, used: 0 };
  let used = 0;
  const pictures = files.map((f): Screen => {
    const size = statSync(join(folder, f)).size;
    const fits = used + size <= budget;
    if (fits) used += size;
    return { file: f, caption: f.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), uri: fits ? `data:${MIME[extname(f).toLowerCase()]};base64,${readFileSync(join(folder, f)).toString("base64")}` : null };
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
      told: "missing" in read ? { missing: read.why === "none" ? NO_LINES : `The story's lines were not read: ${read.missing}.` } : toldOf(m, read.bible, ownerWordsOf(m), read.shown),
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

/** Within an act: by day, a scene every run sees before one the player may take, then as the bible writes them. */
const inOrder = (scenes: readonly Scene[]): readonly Scene[] =>
  scenes.map((s, i) => ({ s, i })).sort((a, b) => a.s.day - b.s.day || Number(!isSpine(a.s.slot)) - Number(!isSpine(b.s.slot)) || a.i - b.i).map((x) => x.s);

/**
 * The story as a run tells it, as plain text (BRIEF 5.22): the title and the hook, then each act under its own card's
 * words with every scene in play order and every line with who says it, then how it ends. A scene a run may not see
 * says so in plain words: one of several, if the player takes it, on Hard. Exported for its test.
 */
export function toldOf(m: Pick<Manifest, "title" | "hook">, bible: BibleLike, owner: ReadonlyMap<string, string>, from: string): Told {
  const names = new Map((bible.cast ?? []).map((p) => [p.id, p.name]));
  const scenes = bible.scenes ?? [];
  const unnamed: string[] = [];
  let lines = 0;
  const titleOf = new Map(scenes.map((s) => [s.key, s.title]));
  const line = (l: Line): string => {
    lines++;
    const mine = owner.has(key(l.text)) ? " (your words)" : "";
    if (l.by === "narrator") return `  ${l.text}${mine}`;
    const who = names.get(l.by);
    if (who === undefined) unnamed.push(`"${l.text}" is said by "${l.by}", whom the cast does not name`);
    const when = l.when === undefined ? "" : `, ${plainWhen(l.when)}`;
    const name = who ?? "Someone";
    return `  ${name.charAt(0).toUpperCase()}${name.slice(1)}${when}: ${l.text}${mine}`;
  };
  const scene = (s: Scene, also: string | null): string[] => {
    const notes = [also, s.hard === true ? "on Hard" : null, !isSpine(s.slot) ? "if you take it" : null, s.follows !== undefined && titleOf.has(s.follows) ? `after ${titleOf.get(s.follows)}` : null].filter((x): x is string => x !== null);
    // A line with no words (a scene that closes on a picture) is no line of the telling.
    const said = linesOf(s).filter((l) => l.text.trim() !== "");
    return ["", `${s.title}${notes.length ? ` (${notes.join("; ")})` : ""}`, ...(said.length ? said.map(line) : ["  No line: its pictures tell it."])];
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
  return { text: `${out.join("\n").trim()}\n`, lines, unnamed, from };
}
