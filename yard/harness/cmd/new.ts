// `pnpm yard new "<sentence>" --game <id> [--title "..."] [--ground]`: one sentence gives a game that plays, at an
// address. It copies a starter (the cards, foes, map and words) and its page into games/<id>/, names it, builds it and
// serves it (`yard play`). Everything in that folder is the game's own from then on. There are two starters: a fight of
// cards on a table, on core (harness/starter, its page harness/scaffold/client), and with `--ground` a fight whose places
// matter, on packages/run (harness/ground, its page harness/ground/client).

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { gameIds, readManifest } from "../../packages/core/node/manifest.ts";
import { isGameId } from "../../packages/core/src/manifest.ts";
import { heldFiles, namesIn, namesOf } from "../../packages/shell/node/game-names.ts";
import { ownsOf, withWorld, worldOf } from "../run/own.ts";
import { serveGame } from "./play.ts";

export const about = '"<sentence>" --game <id> [--title "..."] [--ground]: a new game that plays, at an address; --ground: its fight has places';

const YARD = fileURLToPath(new URL("../../", import.meta.url));

export type NewGame = { readonly id: string; readonly title: string; readonly sentence: string; /** Its fight has places. */ readonly ground?: boolean };

/** A name of the starter's in one of its files, said there once, and what the game says in its place. */
type Change = readonly [file: string, from: string, to: string];
type Starter = {
  /** The folder of its pack, what of it is copied, and the folder of its page. */
  readonly pack: string;
  readonly parts: readonly string[];
  readonly page: string;
  /** What its game.json says beside its id, title, hook, pack and client. */
  readonly manifest: (at: (file: string) => string) => object;
  readonly changes: (g: NewGame, id: string) => readonly Change[];
  /** What to change first. */
  readonly first: (id: string) => readonly string[];
};
const says = (key: string, name: string): string => `${key}: ${JSON.stringify(name)}`;

const TABLE: Starter = {
  pack: "harness/starter",
  parts: ["content", "wiki", "tsconfig.json"],
  page: "harness/scaffold/client",
  manifest: (at) => ({ wiki: at("wiki/index.ts") }),
  changes: (g, id) => [
    ["content/index.ts", says("name", id), says("name", g.id)],
    ["wiki/terms.ts", says("game", id), says("game", g.id)],
    ["content/index.ts", '"The road over the pass closes tonight. You have the last bag of letters."', JSON.stringify(spoken(g.sentence))],
    // The starter's wiki reads the page's credits, which are here only once the page is copied in.
    ["tsconfig.json", `"client",\n    "wiki"`, `"client"`],
  ],
  first: (id) => [
    `games/${id}/content/index.ts: the opening's words, the rule of its own at the foot (the starter's is a cold that climbs), then the cards, the foes and the map`,
    `games/${id}/content/events.ts: what happens on the road, and what each choice costs`,
    `games/${id}/client/dress.tsx, then views.tsx: its frame, which is a thing of this world and not the starter's strip`,
  ],
};

const GROUND: Starter = {
  pack: "harness/ground",
  parts: ["content", "fight", "wiki", "tsconfig.json"],
  page: "harness/ground/client",
  manifest: () => ({ rules: "own" }),
  changes: (g, id) => [
    ["wiki/terms.ts", says("game", id), says("game", g.id)],
    ["wiki/pages.ts", says("title", "Low Cellar"), says("title", g.title.trim())],
    ["content/index.ts", '"The rats have the cellar, and the inn opens at dusk."', JSON.stringify(spoken(g.sentence))],
  ],
  first: (id) => [
    `games/${id}/fight/: the fight. The starter's is squares, holes and a broom, and it goes whole: write the ground this game wants behind the same door (fight/door.ts), and in fight/board.tsx draw it and name the places a card can go. Then what is said of it outside the folder, without which the game does not load: its verbs and its kinds of card in content/words.ts, its foes in wiki/pages.ts and its rules in wiki/terms.ts, and its first lesson in client/lesson.ts`,
    `games/${id}/content/index.ts: the opening's words, the deck it starts with, the map, what a fight pays and a shop asks; then events.ts and artifacts.ts, and words.ts: every name, and what the pages say of this world, the last one too. \`node packages/run/bin/runs.ts --game ${id}\` plays it sixty times and says how many are won`,
  ],
};
const starterOf = (g: NewGame): Starter => (g.ground === true ? GROUND : TABLE);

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
  const of = starterOf(g);
  const pack = join(yard, of.pack);
  mkdirSync(dir, { recursive: true });
  for (const part of of.parts) cpSync(join(pack, part), join(dir, part), { recursive: true });
  const page = join(yard, of.page);
  // The template's tests are the template's: they play fixture packs.
  cpSync(page, join(dir, "client"), { recursive: true, filter: (f) => !["test", "vitest.config.ts", "node_modules"].includes(relative(page, f).split("/")[0]!) });
  const at = (f: string): string => `yard/games/${g.id}/${f}`;
  writeFileSync(join(dir, "game.json"), `${JSON.stringify({ id: g.id, title: g.title.trim(), hook: spoken(g.sentence), pack: { module: at("content/index.ts"), export: "game" }, client: at("client/index.tsx"), ...of.manifest(at) }, null, 2)}\n`);
  const { id } = JSON.parse(readFileSync(join(pack, "game.json"), "utf8")) as { readonly id: string };
  for (const [file, from, to] of of.changes(g, id)) {
    const text = readFileSync(join(dir, file), "utf8");
    if (text.split(from).length !== 2) throw new Error(`${of.pack}/${file} should say ${from} once, where \`yard new\` writes the game's own`);
    writeFileSync(join(dir, file), text.replace(from, () => to));
  }
  const own = join(dir, "own.md");
  const answers = readFileSync(existsSync(own) ? own : join(pack, "own.md"), "utf8");
  writeFileSync(own, worldOf(answers) === null ? withWorld(answers, g.sentence) : answers);
}

/** What to change first, and the command that shows it. */
const next = (g: NewGame): string => `It plays from its opening to an ending with the starter's cards, foes and map. Make it yours, in this order:
${[
  `\`pnpm yard play --game ${g.id} --live\`: from now on each file you save is in the browser at once`,
  `games/${g.id}/own.md: his message at its head, whole, if only the sentence stands there; its one tension in a sentence, what only it does, then what it gives, sells and takes, in its own way and not the starter's`,
  ...starterOf(g).first(g.id),
  `games/${g.id}/client/index.tsx: the few large words of a won run and of a lost one (\`over\`), in its own voice`,
  `games/${g.id}/client/skin.tsx, art.tsx and glyphs.tsx: its colours, its pictures and its symbols`,
  `\`pnpm yard playable --game ${g.id}\`: plays it for you and says what is broken. games/README.md has the rest`,
].map((l, i) => `  ${i + 1}. ${l}`).join("\n")}`;

export async function main(argv: readonly string[]): Promise<number> {
  const { values: o, positionals } = parseArgs({ args: [...argv], allowPositionals: true, options: { game: { type: "string" }, title: { type: "string" }, ground: { type: "boolean", default: false } } });
  const no = (why: string, code = 2): number => {
    console.error(`yard new: ${why}`);
    return code;
  };
  if (o.game === undefined || positionals.length !== 1) return no('usage: pnpm yard new "<the game in a sentence>" --game <id> [--title "..."] [--ground]');
  const g: NewGame = { id: o.game, title: o.title ?? titleOf(o.game), sentence: positionals[0]!, ground: o.ground };
  const why = refusal(YARD, g);
  if (why !== null) return no(why);
  const others = ownsOf(YARD);
  writeGame(YARD, g);
  if (others.length > 0) console.log(`\nWhat other games do already, and this one leaves to them:\n${others.map((o) => `  ${o}`).join("\n")}\n`);
  try {
    const s = await serveGame(readManifest(g.id));
    console.log(`\n${g.title}: ${s.url}\nIt stays up after this command. \`kill ${s.pid}\` stops it.\n\n${next(g)}`);
    return 0;
  } catch (e) {
    return no(`games/${g.id} is written, and it does not build yet: ${e instanceof Error ? e.message : String(e)}. Mend it, then \`pnpm yard play --game ${g.id}\``, 1);
  }
}
