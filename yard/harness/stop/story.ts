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
// A part a game does not have yet is said in its place, with where it would come from; it is never left out.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "../../packages/core/src/manifest.ts";
import type { StopNo } from "../run/state.ts";

/** A part of the head: its text, or why it is missing. */
export type Said = { readonly text: string } | { readonly missing: string };

export type Villain = { readonly name: string; readonly want: string | null; readonly line: string | null };

export type Screen = { readonly file: string; readonly caption: string; readonly uri: string | null };

export type StoryHead = {
  readonly title: Said;
  readonly hook: Said;
  readonly villain: Villain | { readonly missing: string };
  /** The theme stop only (null at the others): the one page as markdown lines, or why there is none. */
  readonly onePage: { readonly lines: readonly string[]; readonly from: string } | { readonly missing: string } | null;
  /** The theme stop only (null at the others): the picked style's composed screens, or why there are none. */
  readonly screens: { readonly pictures: readonly Screen[]; readonly from: string } | { readonly missing: string } | null;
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

type BibleLike = { readonly spine?: { readonly villain?: string | null }; readonly cast?: readonly { readonly id: string; readonly name: string; readonly want?: string; readonly voice?: readonly string[] }[] };

async function villainOf(m: Manifest): Promise<StoryHead["villain"]> {
  const shown = `yard/games/${m.id}/bible/story.ts`;
  const file = join(m.root, shown);
  if (!existsSync(file)) return { missing: `no villain yet: ${shown} does not exist (the story stage writes it)` };
  let bible: BibleLike | undefined;
  try {
    bible = ((await import(pathToFileURL(file).href)) as { readonly story?: BibleLike }).story;
  } catch (e) {
    return { missing: `no villain read: ${shown} did not load (${e instanceof Error ? e.message.split("\n")[0] : String(e)})` };
  }
  if (bible === undefined) return { missing: `no villain read: ${shown} exports no \`story\`` };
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
    return { head: { title: { missing }, hook: { missing }, villain: { missing }, onePage: n === 1 ? { missing } : null, screens: n === 1 ? { missing } : null }, used: 0 };
  }
  const screens = n === 1 ? screensOf(m, budget) : null;
  return {
    head: {
      title: { text: m.title },
      hook: m.hook === undefined ? { missing: `no hook yet: yard/games/${m.id}/game.json names none (the story stage settles it, beside the title)` } : { text: m.hook },
      villain: await villainOf(m),
      onePage: n === 1 ? onePageOf(m) : null,
      screens: screens?.head ?? null,
    },
    used: screens?.used ?? 0,
  };
}
