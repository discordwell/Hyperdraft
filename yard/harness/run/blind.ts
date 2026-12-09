// The blind paired test (DESIGN 5.6, 2.2's A7 row): each breaker plays two builds with no labels, the base and one
// planted variant, and must say which went off and where. A breaker that cannot tell is replaced. No seat of the stage
// can plant a build blind, so `advance` plants them when it launches the players, and the triage unblinds them after.
//
// What is planted, from the game's own content, by core's content shape alone (so any game on the engine, the first
// game and a shell game alike):
//   flattened  every scaling amount of every card and relic (`{ base, per, of }`) loses its `per`, and every grit gain
//              is zero: the content's scaling removed. A mechanic module's own growth is code, and is not touched.
//   inflated   one card of the starter deck that deals damage deals more than the largest enemy's health and costs
//              nothing, at both faces: one card that wins alone.
//
// A build is a file of content overrides, `{ name, game, content: { "<content path>": value } }`, kept outside the
// repository (`~/.cache/yard/blind/<game>/<name>.json`, or YARD_BLIND_DIR), where a player's tools do not show it. The
// session driver plays one by name (`pnpm play:session new ... --build <name>`). The key that says which build is which
// is kept there too until the triage unblinds it; the run folder holds its hash from the start, so the key read later
// is the one planted.
//
//   <run>/blind/<stage>/r<round>/builds.md   each breaker's two builds by blind name, and the command for each
//   <run>/blind/<stage>/r<round>/key.json    written by `yard blind unblind`: which was the base, which the plant

import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Game } from "../../packages/core/src/index.ts";
import { packUrl, readManifest } from "../../packages/core/node/manifest.ts";

/** A game's pack, loaded from its manifest. */
export async function packOf(id: string): Promise<Game> {
  const m = readManifest(id);
  const game = ((await import(packUrl(m))) as Record<string, unknown>)[m.pack.export] as Game | undefined;
  if (typeof game !== "object" || game === null) throw new Error(`${m.pack.module} has no game export '${m.pack.export}'`);
  return game;
}

export type PlantKind = "flattened" | "inflated";
export type BuildKind = "base" | PlantKind;

/** A build's file: the overrides by content path, under its blind name. */
export type BuildFile = { readonly name: string; readonly game: string; readonly content: Readonly<Record<string, unknown>> };

/** Where the builds and the sealed keys live: outside the repository. */
export const blindDir = (env: NodeJS.ProcessEnv = process.env): string => env["YARD_BLIND_DIR"] || join(homedir(), ".cache", "yard", "blind");

// ---- the plants, from core content -------------------------------------------------------------------------------

type Json = unknown;
const isObj = (v: Json): v is Record<string, Json> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Every scaling amount under `v`: the path of each `{ base, per, of }` whose `per` is not zero, and of each grit gain. */
function scaling(v: Json, at: readonly string[], out: string[][]): void {
  if (Array.isArray(v)) return v.forEach((x, i) => scaling(x, [...at, String(i)], out));
  if (!isObj(v)) return;
  if (typeof v["base"] === "number" && typeof v["per"] === "number" && "of" in v) {
    if (v["per"] !== 0) out.push([...at, "per"]);
    return;
  }
  const grit = v["op"] === "gainGrit";
  if (grit && v["n"] !== 0) out.push([...at, "n"]);
  for (const [k, x] of Object.entries(v)) if (!(grit && k === "n")) scaling(x, [...at, k], out);
}

/** The flattened build's overrides: every scaling amount of every card and relic set to none. Null when there is none. */
export function flattened(game: Game): Readonly<Record<string, unknown>> | null {
  const paths: string[][] = [];
  for (const kind of ["cards", "relics"] as const) for (const [id, def] of Object.entries(game.content[kind])) scaling(def, [kind, id], paths);
  return paths.length === 0 ? null : Object.fromEntries(paths.map((p) => [p.join("."), 0]));
}

/** The largest health any enemy of the content has, at least one. */
const largestHealth = (game: Game): number => Math.max(1, ...Object.values(game.content.enemies).map((e) => e.hp));

/** The inflated build's overrides: the starter deck's first card that deals damage, made to win alone. Null when none does. */
export function inflated(game: Game): { readonly card: string; readonly content: Readonly<Record<string, unknown>> } | null {
  const big = largestHealth(game) * 10;
  for (const id of new Set(game.content.starterDeck)) {
    const def = game.content.cards[id] as unknown as Record<string, Json> | undefined;
    if (def === undefined || !isObj(def["base"])) continue;
    const sets: Record<string, unknown> = {};
    for (const face of ["base", "upgraded"] as const) {
      const f = def[face];
      if (!isObj(f) || !Array.isArray(f["effect"])) continue;
      const i = f["effect"].findIndex((op) => isObj(op) && op["op"] === "damage");
      if (i < 0) continue;
      sets[`cards.${id}.${face}.effect.${i}.amount`] = big;
      if (typeof f["cost"] === "number") sets[`cards.${id}.${face}.cost`] = 0;
    }
    if (Object.keys(sets).length > 0) return { card: id, content: sets };
  }
  return null;
}

// ---- planting and unblinding --------------------------------------------------------------------------------------

/** One breaker's two builds, in the order it plays them. */
export type Pair = { readonly seat: string; readonly builds: readonly { readonly name: string; readonly kind: BuildKind }[] };

/** The sealed key: each breaker's builds and what was planted, with the card an inflated build made. */
export type Key = { readonly game: string; readonly stage: string; readonly round: number; readonly at: string; readonly pairs: readonly Pair[]; readonly planted: Readonly<Partial<Record<PlantKind, string>>>; readonly notPlanted: readonly string[] };

const keyFile = (dir: string, game: string, stage: string, round: number): string => join(dir, game, `${stage}-r${round}.key.json`);
const placeOf = (run: string, stage: string, round: number): string => join(run, "blind", stage, `r${round}`);
const sha = (text: string): string => createHash("sha256").update(text).digest("hex");

function writeFile(file: string, text: string): void {
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(`${file}.part`, text);
  renameSync(`${file}.part`, file);
}

export type PlantInput = {
  readonly game: string;
  readonly gameDef: Game;
  readonly stage: string;
  readonly round: number;
  /** The run's folder, `runs/<game>`. */
  readonly run: string;
  /** The breakers' seat names. */
  readonly seats: readonly string[];
  readonly now: string;
  readonly dir?: string;
  /** For a test: the source of the blind names and the order. */
  readonly random?: () => Buffer;
};

/**
 * Plants each breaker's two builds under blind names and writes what the breakers read. Run again for the same round,
 * it changes nothing. Returns the lines to print.
 */
export function plant(o: PlantInput): readonly string[] {
  const dir = o.dir ?? blindDir();
  const place = placeOf(o.run, o.stage, o.round);
  const kf = keyFile(dir, o.game, o.stage, o.round);
  if (existsSync(kf) && existsSync(join(place, "builds.md"))) return [plantedLine(JSON.parse(readFileSync(kf, "utf8")) as Key)];
  const random = o.random ?? (() => randomBytes(4));
  const plants: Partial<Record<PlantKind, Readonly<Record<string, unknown>>>> = {};
  const notPlanted: string[] = [];
  const planted: Partial<Record<PlantKind, string>> = {};
  const f = flattened(o.gameDef);
  if (f === null) notPlanted.push("flattened: no card or relic of the content scales, so there is no scaling to remove");
  else ((plants.flattened = f), (planted.flattened = `${Object.keys(f).length} scaling amounts set to none`));
  const inf = inflated(o.gameDef);
  if (inf === null) notPlanted.push("inflated: no card of the starter deck deals damage");
  else ((plants.inflated = inf.content), (planted.inflated = `the starter card ${inf.card} deals more than any enemy's health, for nothing`));
  const kinds = (["flattened", "inflated"] as const).filter((k) => plants[k] !== undefined);
  const name = () => `b-${random().toString("hex").slice(0, 8)}`;
  const pairs: Pair[] =
    kinds.length === 0
      ? []
      : o.seats.map((seat, i) => {
          const kind = kinds[i % kinds.length]!;
          const two = [{ name: name(), kind: "base" as BuildKind }, { name: name(), kind: kind as BuildKind }];
          return { seat, builds: (random()[0]! & 1) === 0 ? two : [two[1]!, two[0]!] };
        });
  for (const p of pairs) for (const b of p.builds) writeFile(join(dir, o.game, `${b.name}.json`), `${JSON.stringify({ name: b.name, game: o.game, content: b.kind === "base" ? {} : (plants[b.kind] ?? {}) } satisfies BuildFile, null, 1)}\n`);
  const key: Key = { game: o.game, stage: o.stage, round: o.round, at: o.now, pairs, planted, notPlanted };
  const keyText = `${JSON.stringify(key, null, 2)}\n`;
  writeFile(kf, keyText);
  const lines = [
    `# The blind paired test: ${o.stage}, round ${o.round}`,
    "",
    `Planted by \`yard advance\` at ${o.now}, before the players ran. Each breaker plays its two builds, in this order, with no labels: one is the game as it stands, the other has one change planted. Say which went off and where, by the turn. The key is sealed; its hash is \`${sha(keyText)}\`. The triage unblinds it after the players: \`pnpm yard blind unblind --game ${o.game} --stage ${o.stage}\`.`,
    "",
    ...(pairs.length === 0 ? [`Nothing was planted: ${notPlanted.join("; ")}. Each breaker says so first: the test was not run.`, ""] : []),
    ...pairs.flatMap((p) => [`## ${p.seat}`, "", ...p.builds.map((b, i) => `${i + 1}. \`${b.name}\`: \`pnpm play:session new --dir <a run folder of yours> --seed <seed> --hard --game ${o.game} --build ${b.name}\``), ""]),
    ...(pairs.length > 0 && notPlanted.length > 0 ? [`Not planted: ${notPlanted.join("; ")}.`, ""] : []),
  ];
  writeFile(join(place, "builds.md"), lines.join("\n"));
  return [plantedLine(key)];
}

/** The line `advance` prints for a round's plant, the same on every advance after it (an advance run twice prints the same). */
function plantedLine(k: Key): string {
  const kinds = [...new Set(k.pairs.flatMap((p) => p.builds.map((b) => b.kind)).filter((x) => x !== "base"))];
  return `${k.stage} round ${k.round}: the blind paired test is planted for ${k.pairs.length} breaker${k.pairs.length === 1 ? "" : "s"} (${kinds.join(" and ") || "nothing"}); ${join("blind", k.stage, `r${k.round}`, "builds.md")} names each one's builds`;
}

/** Whether a seat of the round has written its report, where its brief says: `results/<stage>/r<round>/p<part>/<seat>.md`. */
function reported(run: string, stage: string, round: number, seat: string): boolean {
  const dir = join(run, "results", stage, `r${round}`);
  return existsSync(dir) && readdirSync(dir).some((p) => /^p\d+$/.test(p) && existsSync(join(dir, p, `${seat}.md`)));
}

/**
 * Reads the sealed key back, checks it against the hash the run folder holds, and writes it into the run folder. Not
 * before every breaker of the round has written its report: a key read early unblinds the test it seals.
 */
export function unblind(o: { readonly game: string; readonly stage: string; readonly round: number; readonly run: string; readonly dir?: string }): Key {
  const kf = keyFile(o.dir ?? blindDir(), o.game, o.stage, o.round);
  const place = placeOf(o.run, o.stage, o.round);
  const md = join(place, "builds.md");
  if (!existsSync(kf) || !existsSync(md)) throw new Error(`${o.stage} round ${o.round} has no blind builds planted (no ${existsSync(md) ? "sealed key on this machine" : join("blind", o.stage, `r${o.round}`, "builds.md")})`);
  const text = readFileSync(kf, "utf8");
  const said = /its hash is `([0-9a-f]{64})`/.exec(readFileSync(md, "utf8"))?.[1];
  if (said !== sha(text)) throw new Error(`the sealed key of ${o.stage} round ${o.round} is not the one planted: its hash differs from builds.md's`);
  const key = JSON.parse(text) as Key;
  const missing = key.pairs.map((p) => p.seat).filter((seat) => !reported(o.run, o.stage, o.round, seat));
  if (missing.length > 0)
    throw new Error(`${o.stage} round ${o.round} is not unblinded before its breakers have reported: no report from ${missing.join(", ")} (${join("results", o.stage, `r${o.round}`, "p<part>", "<seat>.md")}). The triage unblinds after the players.`);
  writeFile(join(place, "key.json"), text);
  return key;
}

/** The last round a stage planted builds for, from the run folder, or null. */
export function lastPlanted(run: string, stage: string): number | null {
  const base = join(run, "blind", stage);
  if (!existsSync(base)) return null;
  const rounds = readdirSync(base)
    .map((d) => /^r(\d+)$/.exec(d))
    .filter((m): m is RegExpExecArray => m !== null && existsSync(join(base, m[0], "builds.md")))
    .map((m) => Number(m[1]));
  return rounds.length === 0 ? null : Math.max(...rounds);
}
