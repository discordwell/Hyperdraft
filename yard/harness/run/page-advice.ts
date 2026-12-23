// What `pnpm yard playable` says of a game from its content and its client, read where its first pages are drawn
// (first-pages.ts) since both are loaded there. Lines of advice; none holds a build.
//
//   words     a word of the workshop in what a player reads: a draft, a date, a stage's name
//   credits   something the game takes from elsewhere and does not credit on its page or in its wiki, or credits that no
//             button reaches. The licences ask for it
//   sound     a game that has a table of its sounds and gives its page none of them
//   scenes    two acts between which the content shows no scene

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import type { Game } from "../../packages/core/src/index.ts";
import { playerStrings, workshopFaults } from "../../packages/lint/src/player-text-words.ts";
import { shareAlike } from "../../packages/protocol/src/credits.ts";
import type { Fault } from "./playable.ts";

/** What the game names as taken from elsewhere: a line of its bible under `credits/`, as written, or a track of its audio table. */
export type Source = { readonly line: string } | { readonly title: string; readonly author: string; readonly page: string };
/** The shell's credits page and what must reach it, as markup (packages/shell/node/credits-page.tsx). */
export type CreditsShown = { readonly page: string; readonly title: string; readonly settings: string };

const flat = (s: string): string => s.replace(/\s+/g, " ").trim();
const ENTITIES: Readonly<Record<string, string>> = { "&quot;": '"', "&#x27;": "'", "&#39;": "'", "&lt;": "<", "&gt;": ">", "&amp;": "&" };
const textOf = (html: string): string => flat(html.replace(/<[^>]+>/g, " ").replace(/&(?:quot|#x27|#39|lt|gt|amp);/g, (e) => ENTITIES[e]!));

const tableOf = (m: Manifest): string => join(m.root, "yard/games", m.id, "audio/table.ts");

export async function sourcesOf(m: Manifest): Promise<readonly Source[]> {
  const read = async <T>(file: string): Promise<Partial<T>> => (existsSync(file) ? ((await import(pathToFileURL(file).href)) as Partial<T>) : {});
  const { story } = await read<{ story: { readonly strings?: readonly { readonly path: string; readonly text: string }[] } }>(join(m.root, "yard/games", m.id, "bible/story.ts"));
  const { audio } = await read<{ audio: { readonly beds?: readonly { readonly title: string; readonly author: string; readonly evidence: string }[] } }>(tableOf(m));
  return [
    ...(story?.strings ?? []).filter((s) => s.path.startsWith("credits/")).map((s) => ({ line: flat(s.text) })),
    // A bed made here has no page it came from (games/pelagic/audio/table.ts).
    ...(audio?.beds ?? []).filter((b) => b.evidence !== "").map((b) => ({ title: b.title, author: b.author, page: b.evidence })),
  ];
}

/** Why a page of credits (the shell's or the wiki's, which mark each line alike) does not credit a source, or null when it does. */
export function uncredited(s: Source, html: string): string | null {
  const lines = [...html.matchAll(/<p[^>]*data-credit[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]!);
  if ("line" in s) {
    if (!textOf(html).includes(s.line)) return `"${s.line}" is not said`;
    const alike = !shareAlike(s.line) || lines.map(textOf).some((l) => l.includes(s.line) && /shared under the same licen[cs]e|shared alike/i.test(l));
    return alike ? null : `"${s.line}" is under a share-alike licence, and nothing says that what the game makes from it is shared under the same one`;
  }
  const line = lines.find((l) => textOf(l).includes(s.title) && textOf(l).includes(s.author));
  if (line === undefined) return `"${s.title}" by ${s.author} is not named`;
  return line.includes(`href="${s.page.replace(/&/g, "&amp;")}"`) ? null : `"${s.title}" has no link to its page, ${s.page}`;
}

export function creditsAdvice(m: Manifest, sources: readonly Source[], shown: CreditsShown, wiki: string | null): readonly Fault[] {
  if (sources.length === 0) return [];
  const reached = ([["title", shown.title], ["settings", shown.settings]] as const).filter(([, html]) => !html.includes('data-control="credits"')).map(([where]) => `the ${where}`);
  // A page nothing reaches is empty as well: one line says it.
  const page = reached.length > 0 ? [`no CREDITS button on ${reached.join(" or ")}, and it takes ${sources.length} thing${sources.length === 1 ? "" : "s"} from elsewhere: give the client's \`words.credits\``] : missing(sources, shown.page, "its credits page");
  const say = (path: string, lines: readonly string[]): Fault[] => lines.map((message) => ({ code: "credits", path, message }));
  return [...say(m.client!, page), ...(wiki === null ? [] : say(m.wiki!, missing(sources, wiki, "its wiki's credits")))];
}
function missing(sources: readonly Source[], html: string, where: string): readonly string[] {
  const why = sources.flatMap((s) => uncredited(s, html) ?? []);
  return why.length === 0 ? [] : [`${where}: ${why.slice(0, 3).join("; ")}${why.length > 3 ? `; and ${why.length - 3} more` : ""}`];
}

export function wordsAdvice(game: Game): readonly Fault[] {
  return workshopFaults(playerStrings(game)).map((f) => ({ code: "words", path: f.path, message: `${f.message}, and a player reads it` }));
}

/** Two acts between which the content shows nothing: no closing of the one, no opening of the other, no scene on its map's first row. */
export function scenesAdvice(game: Game): readonly Fault[] {
  const acts = game.content.acts ?? [];
  const bare = acts.slice(1).flatMap((next, i) => {
    const from = acts[i]!;
    const shown = (from.closing ?? []).length > 0 || (next.opening ?? []).length > 0 || (game.content.map?.scenes ?? []).some((x) => x.act === next.act && x.row === 0);
    return shown ? [] : [`${from.act} and ${next.act}`];
  });
  return bare.length === 0 ? [] : [{ code: "scenes", path: "the story", message: `its content shows no scene between acts ${bare.join(", nor between ")} (one the client draws by itself is not read here)` }];
}

export function soundAdvice(m: Manifest, audio: unknown): readonly Fault[] {
  return audio === null && existsSync(tableOf(m)) ? [{ code: "sound", path: m.client!, message: "the game has a table of its sounds and its client gives the page none (`audio: null`), so nothing is heard" }] : [];
}

/** All of it, each thing once: a name met in five places is one line, and no more than SHOWN of a kind. */
const SHOWN = 5;
export async function pageAdvice(m: Manifest, game: Game, client: { readonly audio?: unknown }, shown: CreditsShown): Promise<readonly Fault[]> {
  const sources = await sourcesOf(m);
  let wiki: string | null = null;
  if (sources.length > 0 && m.wiki !== undefined) {
    const { wikiFrom } = await import("../../packages/wiki/bin/which-game.ts");
    const { creditsPage } = await import("../../packages/wiki/src/site/pages.ts");
    wiki = creditsPage((await wikiFrom(m, "its credits")).game.credits ?? []);
  }
  const words = wordsAdvice(game);
  const more = words.length > SHOWN ? [{ code: "words", path: "its words", message: `${words.length - SHOWN} more such lines` }] : [];
  return [...words.slice(0, SHOWN), ...more, ...creditsAdvice(m, sources, shown, wiki), ...soundAdvice(m, client.audio ?? null), ...scenesAdvice(game)];
}
