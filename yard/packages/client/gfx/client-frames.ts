// The client's own frames (loops/README.md): the curated states the client defines for its checks, drawn beside the
// gameplay loop's real play (loops/frames.jsonl). The combat screen's reference states (src/shared/hooks/reference.ts;
// three lay a geometry test over a real case on a staged game, which no real play reaches) and the scripted examples the
// browser specs loaded (`__yard.load({ example })`), each at the moment it loaded. Written to gfx/out/client-frames.jsonl.
//
// Building them steps the engine through each recipe, so the file is kept under a hash of everything that decides it
// (the engine, the content, the wiki's examples, the client's hooks and this file) and rebuilt only when that changes:
// a gfx run on an unchanged game steps nothing.
//
//   node packages/client/gfx/client-frames.ts [--force]

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { Game, GameState, Observation } from "@yard/core";
import { caseDef, observe } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Frame } from "./frames.ts";
import { CLIENT_FRAMES, YARD } from "./frames.ts";

/** A hash of everything that decides these frames. */
function inputsHash(): string {
  const h = createHash("sha256");
  const walk = (p: string): void => {
    if (statSync(p).isDirectory()) for (const name of readdirSync(p).sort()) walk(join(p, name));
    else if (/\.(ts|tsx|json)$/.test(p)) h.update(`${relative(YARD, p)}\n`).update(readFileSync(p));
  };
  for (const d of ["packages/core/src", "packages/mechanics/src", "packages/content-noir/src", "packages/wiki/src/examples", "packages/client/src/shared/hooks", "packages/client/src/run/teach"]) walk(join(YARD, d));
  h.update(readFileSync(fileURLToPath(import.meta.url)));
  return h.digest("hex").slice(0, 16);
}

/** The frame's tags, from the observation (loops/README.md's vocabulary, as packages/sim/src/frames.ts settles it). */
export function tagsOf(game: Game, obs: Observation, moment: { readonly turnStart: boolean }): string[] {
  const s = obs.screen;
  const tags: string[] = [];
  if (s.view === "encounter") {
    const open = s.beats.findIndex((b) => b.state === "open");
    tags.push(`case:${s.case.id}`, `beat:${open < 0 ? s.beats.length : open + 1}`, `tier:${caseDef(game.content, s.case.id).tier}`);
    if (moment.turnStart) tags.push("turn-start");
    if (s.scene.tell !== null || s.stage.waiting.some((w) => w.due)) tags.push("tell");
    if (s.pending !== null) tags.push(`choice:${s.pending.choice}`);
    tags.push(`drunk:${s.drunk}`, `hand:${s.hand.length}`, `enemies:${s.enemies.length}`);
    if (s.incoming.afterBlock >= obs.run.hp) tags.push("dying");
  } else if (s.view === "board") tags.push("screen:office", `leads:${s.leads.length}`);
  else if (s.view === "reward") tags.push(s.choice.choice === "card" ? "screen:reward" : "screen:relic", `choice:${s.choice.choice}`);
  else if (s.view === "over") tags.push(s.result === "won" ? "screen:won" : "screen:lost");
  else tags.push(s.view === "fence" ? "screen:shop" : `screen:${s.view}`);
  tags.push(`day:${obs.run.day}`);
  return tags;
}

/** The examples the browser specs loaded (`__yard.load({ example })`), at the moment each loaded. */
const EXAMPLES: readonly { readonly id: string; readonly at: "start" | "end" | number; readonly order?: readonly number[] }[] = [
  { id: "client-two-way", at: "end" },
  { id: "client-sorkin-runner", at: "start" },
  { id: "client-pier-nine", at: "start" },
  { id: "optional-rival-rewrite", at: "start" },
  { id: "client-viaduct-filled", at: "end" },
  { id: "client-marked-goon", at: 3 },
  { id: "client-marked-goon", at: "end" },
  { id: "client-marked-goon", at: "end", order: [1, 3, 2] },
  { id: "client-peacoat", at: "end" },
  { id: "the-fence", at: 1 },
  { id: "a-full-board", at: "start" },
  { id: "scry-and-the-window", at: 1 },
  // Every choice a card's text opens, drawn at the three sizes (notes/choice-trays.notes.md): a scry with a card
  // already on top of the draw pile, a card put on top, cards Exhausted from the hand.
  { id: "scry-and-the-window", at: 2 },
  { id: "client-topdeck", at: "end" },
  { id: "client-exhaust", at: "end" },
  { id: "rest-and-walk-the-beat", at: 1 },
  { id: "run-lost", at: "start" },
  { id: "junk-and-targets", at: "start" },
  { id: "passed-by-fighting", at: "start" },
  { id: "on-fill-and-swap", at: "start" },
  // A boss's reward of three rares, each a find (shared/ui/card/rarity.tsx; the owner, 2026-12-06, BRIEF 5.14: "card
  // rarity should have a visual indication"): no real play's frames reach a rare offered.
  { id: "the-boss", at: 12 },
];

/** Builds the client's frames (each recipe stepped through the engine). */
async function build(): Promise<Frame[]> {
  // Imported here so a cached run never loads the recipes.
  const { exampleState } = await import("../src/shared/hooks/fixtures.ts");
  const { REFERENCES, STAGE_STATES, referenceGame, referenceState } = await import("../src/shared/hooks/reference.ts");
  const frames: Frame[] = [];
  const add = (id: string, game: Game, state: GameState, turnStart: boolean) => frames.push({ id, tags: tagsOf(game, observe(game, state), { turnStart }), save: state });
  for (const r of [...REFERENCES, ...STAGE_STATES]) add(`ref/${r.id}`, referenceGame(r.id), referenceState(r.id), false);
  for (const x of EXAMPLES) add(`ex/${x.id}@${x.at}${x.order === undefined ? "" : `@${x.order.join("")}`}`, noir, exampleState(noir, x.id, x.at, x.order), x.at === "start");
  return frames;
}

/** Makes sure gfx/out/client-frames.jsonl is current: from its hash when nothing it depends on changed, else built. */
export async function clientFrames(force = false): Promise<{ readonly built: boolean; readonly frames: number }> {
  const key = inputsHash();
  const stamp = `${CLIENT_FRAMES}.hash`;
  if (!force && existsSync(CLIENT_FRAMES) && existsSync(stamp) && readFileSync(stamp, "utf8") === key) return { built: false, frames: readFileSync(CLIENT_FRAMES, "utf8").split("\n").filter((l) => l !== "").length };
  const frames = await build();
  mkdirSync(dirname(CLIENT_FRAMES), { recursive: true });
  writeFileSync(CLIENT_FRAMES, frames.map((f) => JSON.stringify(f)).join("\n") + "\n");
  writeFileSync(stamp, key);
  return { built: true, frames: frames.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t0 = performance.now();
  const r = await clientFrames(process.argv.includes("--force"));
  console.log(`client frames: ${r.frames} ${r.built ? "built" : "unchanged"} in ${((performance.now() - t0) / 1000).toFixed(1)} s: ${CLIENT_FRAMES}`);
}
