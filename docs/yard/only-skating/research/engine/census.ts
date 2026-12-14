// The yard's packs as counts: how many enemy kinds each built game carries, by act and role, how many of them a fight
// puts on the board, and how many pictures its pose plan paints for each kind. Written for only-skating's T1 `house`
// unit (LN273: as many parties as the game can carry), so a later stage sizes a party against what the yard has built,
// not against a guess. It reads each game's manifest and pack as `pnpm game` loads them, and writes nothing but stdout.
//
//   node docs/yard/only-skating/research/engine/census.ts [GAME ...] > docs/yard/only-skating/research/engine/census.json
//
// Run from the repository's root. With no GAME it reads the games named in `GAMES`.

import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

/** The games built on the trunk whose packs are their own (not the scaffold's), and the sixth game's scaffold. */
export const GAMES = ["four-dollars", "delve", "beast", "only-skating"] as const;

type EnemyLike = { readonly id: string; readonly acts: readonly number[]; readonly role: string };
type SlotLike = { readonly enemy: string };
type CaseLike = { readonly act: number; readonly tier: string; readonly enemies: readonly SlotLike[]; readonly waves: readonly { readonly enemies: readonly SlotLike[] }[] };
/** The part of a pack's content this census reads. */
export type ContentLike = {
  readonly name: string;
  readonly cards: Readonly<Record<string, { readonly rarity: string; readonly type: string }>>;
  readonly relics: Readonly<Record<string, unknown>>;
  readonly enemies: Readonly<Record<string, EnemyLike>>;
  readonly cases: Readonly<Record<string, CaseLike>>;
};
type Poses = { readonly painted: readonly string[]; readonly roles: Readonly<Record<string, readonly string[]>> };

export type GameCount = {
  readonly game: string;
  readonly pack: string;
  /** Enemy kinds a pack defines, by act ("1", "2", ...) and role; a kind in two acts counts in each. */
  readonly enemyKinds: { readonly total: number; readonly byAct: Readonly<Record<string, Readonly<Record<string, number>>>> };
  /** Fights by act and tier, and the distinct enemy kinds one fight brings (its slots and its waves): median and most. */
  readonly fights: { readonly byAct: Readonly<Record<string, Readonly<Record<string, number>>>>; readonly kindsAFight: { readonly median: number; readonly most: number } };
  /** Reward cards (not starter, not junk or special) and relics. */
  readonly pool: { readonly cards: number; readonly relics: number };
  /** The style's pose plan: pictures painted for each enemy kind, and the extra a boss gets; null with no plan yet. */
  readonly poses: { readonly perKind: number; readonly bossExtra: number } | null;
};

const bump = (to: Record<string, Record<string, number>>, a: string, b: string): void => {
  const row = (to[a] ??= {});
  row[b] = (row[b] ?? 0) + 1;
};

const median = (xs: readonly number[]): number => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/** The counts of one pack's content and pose plan. Pure: the test feeds it a made-up pack. */
export function countGame(game: string, pack: string, content: ContentLike, poses: Poses | null): GameCount {
  const kinds: Record<string, Record<string, number>> = {};
  for (const e of Object.values(content.enemies)) for (const act of e.acts) bump(kinds, String(act), e.role);
  const fights: Record<string, Record<string, number>> = {};
  const perFight: number[] = [];
  for (const c of Object.values(content.cases)) {
    bump(fights, String(c.act), c.tier);
    const slots = [...c.enemies, ...c.waves.flatMap((w) => w.enemies)];
    if (slots.length > 0) perFight.push(new Set(slots.map((s) => s.enemy)).size);
  }
  const cards = Object.values(content.cards).filter((c) => c.type !== "junk" && c.rarity !== "starter" && c.rarity !== "special").length;
  return {
    game,
    pack,
    enemyKinds: { total: Object.keys(content.enemies).length, byAct: kinds },
    fights: { byAct: fights, kindsAFight: { median: median(perFight), most: Math.max(0, ...perFight) } },
    pool: { cards, relics: Object.keys(content.relics).length },
    poses: poses === null ? null : { perKind: poses.painted.length, bossExtra: poses.roles["boss"]?.length ?? 0 },
  };
}

/** Loads a game's pack as its manifest names it, and its pose plan if the style stage wrote one. */
async function readGame(root: string, game: string): Promise<GameCount> {
  const dir = resolve(root, "yard/games", game);
  const manifest = JSON.parse(readFileSync(resolve(dir, "game.json"), "utf8")) as { pack: { module: string; export: string } };
  const mod = (await import(pathToFileURL(resolve(root, manifest.pack.module)).href)) as Record<string, { content: ContentLike }>;
  const pack = mod[manifest.pack.export];
  if (pack === undefined) throw new Error(`${game}: ${manifest.pack.module} exports no ${manifest.pack.export}`);
  const posesPath = resolve(dir, "style/poses.json");
  const poses = existsSync(posesPath) ? (JSON.parse(readFileSync(posesPath, "utf8")) as Poses) : null;
  return countGame(game, pack.content.name, pack.content, poses);
}

async function main(): Promise<void> {
  const root = process.cwd();
  const games = process.argv.length > 2 ? process.argv.slice(2) : [...GAMES];
  const commit = execFileSync("git", ["rev-parse", "--short=9", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
  const counts: GameCount[] = [];
  for (const g of games) counts.push(await readGame(root, g));
  const out = { population: { what: "each game's pack and pose plan as its manifest names them", commit, games }, counts };
  process.stdout.write(`${JSON.stringify(out, null, 2)}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
