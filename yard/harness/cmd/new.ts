// `pnpm yard new "<sentence>" --game <id> [--title "..."]`: one sentence gives a game that plays, at an address. It
// copies the starter (harness/starter: the cards, foes, map and words) and the client template (harness/scaffold/client:
// the page) into games/<id>/, names it, builds it and serves it (`yard play`). Everything in that folder is the game's
// own from then on.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { gameIds, readManifest } from "../../packages/core/node/manifest.ts";
import { isGameId } from "../../packages/core/src/manifest.ts";
import { heldFiles, namesIn, namesOf } from "../../packages/shell/node/game-names.ts";
import { withWorld, worldOf } from "../run/own.ts";
import { serveGame } from "./play.ts";

export const about = '"<sentence>" --game <id> [--title "..."]: a new game that plays, at an address';

const YARD = fileURLToPath(new URL("../../", import.meta.url));

export type NewGame = { readonly id: string; readonly title: string; readonly sentence: string };

/** A title from an id: `night-ferry` is "Night Ferry". */
export const titleOf = (id: string): string => id.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

/** The sentence as the game says it: a capital first, and an end to it. */
const spoken = (s: string): string => {
  const t = s.trim();
  return `${t.charAt(0).toUpperCase()}${t.slice(1)}${/[.!?\u2026]["'\u201d\u2019]?$/.test(t) ? "" : "."}`;
};

/** What a game's folder may hold before the game is there: his message and the picture he took (`yard picture`). They are kept. */
const BEFORE: readonly string[] = ["own.md", "key.png"];

/** Why this game cannot be started, or null. */
export function refusal(yard: string, g: NewGame): string | null {
  if (!isGameId(g.id)) return `'${g.id}' is not a game's id: small letters, digits and dashes, a letter or a digit first`;
  if (g.sentence.trim() === "" || g.title.trim() === "") return "the game needs its sentence and a title with letters in it";
  const dir = join(yard, "games", g.id);
  if (existsSync(dir) && readdirSync(dir).some((f) => !BEFORE.includes(f) && !f.startsWith("."))) return `games/${g.id} is there already. \`pnpm yard play --game ${g.id}\` serves it; a new game needs another id`;
  const once = gameIds().find((id) => readManifest(id).formerly?.includes(g.id));
  if (once !== undefined) return `'${g.id}' was ${once}'s id before, and its old address still leads there. Choose another`;
  // The shell names no game (packages/shell/test/no-game.test.ts): a name it says already would fail that test for every game.
  const said = heldFiles(yard).flatMap((f) => namesIn(relative(yard, f), readFileSync(f, "utf8"), namesOf(g)));
  return said.length === 0 ? null : `the shell says that name already (${said[0]}), and it must name no game. Choose another id or --title`;
}

/** Writes the game's folder. Every file but `game.json` is a copy, with the starter's names in it changed to the game's; an `own.md` that is there stays. */
export function writeGame(yard: string, g: NewGame): void {
  const dir = join(yard, "games", g.id);
  const starter = join(yard, "harness/starter");
  mkdirSync(dir, { recursive: true });
  for (const part of ["content", "wiki", "tsconfig.json"]) cpSync(join(starter, part), join(dir, part), { recursive: true });
  const page = join(yard, "harness/scaffold/client");
  // The template's tests are the template's: they play fixture packs.
  cpSync(page, join(dir, "client"), { recursive: true, filter: (f) => !["test", "vitest.config.ts", "node_modules"].includes(relative(page, f).split("/")[0]!) });
  const at = (f: string): string => `yard/games/${g.id}/${f}`;
  writeFileSync(join(dir, "game.json"), `${JSON.stringify({ id: g.id, title: g.title.trim(), hook: spoken(g.sentence), pack: { module: at("content/index.ts"), export: "game" }, client: at("client/index.tsx"), wiki: at("wiki/index.ts") }, null, 2)}\n`);
  const change = (file: string, from: string, to: string): void => {
    const text = readFileSync(join(dir, file), "utf8");
    if (text.split(from).length !== 2) throw new Error(`harness/starter/${file} should say ${from} once, where \`yard new\` writes the game's own`);
    writeFileSync(join(dir, file), text.replace(from, () => to));
  };
  const id = (JSON.parse(readFileSync(join(starter, "game.json"), "utf8")) as { readonly id: string }).id;
  change("content/index.ts", `name: ${JSON.stringify(id)}`, `name: ${JSON.stringify(g.id)}`);
  change("wiki/terms.ts", `game: ${JSON.stringify(id)}`, `game: ${JSON.stringify(g.id)}`);
  change("content/index.ts", OPENING, JSON.stringify(spoken(g.sentence)));
  const own = join(dir, "own.md");
  const answers = readFileSync(existsSync(own) ? own : join(starter, "own.md"), "utf8");
  writeFileSync(own, worldOf(answers) === null ? withWorld(answers, g.sentence) : answers);
  // The starter's wiki reads the page's credits, which are here only once the page is copied in.
  change("tsconfig.json", `"client",\n    "wiki"`, `"client"`);
}

/** The first line of the starter's opening, as its content writes it: the sentence takes its place. */
const OPENING = '"The road over the pass closes tonight. You have the last bag of letters."';

/** What to change first, and the command that shows it. */
const next = (id: string): string => `It plays from its opening to an ending with the starter's cards, foes and map. Make it yours, in this order:
  1. \`pnpm yard play --game ${id} --live\`: from now on each file you save is in the browser at once
  2. games/${id}/own.md: his message at its head, whole, if only the sentence stands there; its one tension in a sentence, then what it gives, sells and takes, in its own way and not the starter's
  3. games/${id}/content/index.ts: the opening's words, the rule of its own at the foot (the starter's is a cold that climbs), then the cards, the foes and the map
  4. games/${id}/content/events.ts: what happens on the road, and what each choice costs
  5. games/${id}/client/skin.tsx and art.tsx: its colours and its pictures
  6. \`pnpm yard playable --game ${id}\`: plays it for you and says what is broken. games/README.md has the rest`;

export async function main(argv: readonly string[]): Promise<number> {
  const { values: o, positionals } = parseArgs({ args: [...argv], allowPositionals: true, options: { game: { type: "string" }, title: { type: "string" } } });
  const no = (why: string, code = 2): number => {
    console.error(`yard new: ${why}`);
    return code;
  };
  if (o.game === undefined || positionals.length !== 1) return no('usage: pnpm yard new "<the game in a sentence>" --game <id> [--title "..."]');
  const g: NewGame = { id: o.game, title: o.title ?? titleOf(o.game), sentence: positionals[0]! };
  const why = refusal(YARD, g);
  if (why !== null) return no(why);
  writeGame(YARD, g);
  try {
    const s = await serveGame(readManifest(g.id));
    console.log(`\n${g.title}: ${s.url}\nIt stays up after this command. \`kill ${s.pid}\` stops it.\n\n${next(g.id)}`);
    return 0;
  } catch (e) {
    return no(`games/${g.id} is written, and it does not build yet: ${e instanceof Error ? e.message : String(e)}. Mend it, then \`pnpm yard play --game ${g.id}\``, 1);
  }
}
