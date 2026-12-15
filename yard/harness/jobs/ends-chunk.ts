// A job chunk of T5's (harness/jobs/T5.job.ts endsChunk): the reading of fights that cannot end (`pnpm sim:ends`,
// builder A's), written where the gate reads it, and a line of JSON for the job's chunk file: the verdict and its
// counts. node harness/jobs/ends-chunk.ts <the reading's file> <the chunk's file> -- <sim:ends's own arguments>

import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { endsScript, recordedArgs } from "../checks/fights/every-fight-ends.check.ts";
import { stampReading } from "../checks/content/lab-result.ts";

const [file, out, dash, ...rest] = process.argv.slice(2);
if (file === undefined || out === undefined || dash !== "--") throw new Error("usage: ends-chunk.ts <reading> <chunk file> -- <sim:ends arguments>");
const root = resolve(import.meta.dirname, "..", "..");
const bin = endsScript(root);
if (bin === null) throw new Error("this tree has no pnpm sim:ends");
const game = rest[rest.indexOf("--game") + 1];
if (game === undefined || !rest.includes("--game")) throw new Error("ends-chunk.ts: sim:ends's arguments name no --game");
// The runs people and lookers played, as the gate finds them: a reading without them is not the one the gate reads.
const { gameRefOf, loadGame } = await import("../../packages/discover/src/index.ts");
const { SKILLS, parseFlags, splitFlags } = await import("../../packages/sim/src/index.ts");
const name = (await loadGame(gameRefOf(game))).content.name;
const recorded = recordedArgs(name, game, root, resolve(root, file), parseFlags(splitFlags(SKILLS.expert.flags)).spec);
const run = spawnSync(process.execPath, [join(root, bin), ...rest, ...recorded, "--out", file], { cwd: root, encoding: "utf8", stdio: ["ignore", "inherit", "inherit"] });
if (run.status !== 0) process.exit(run.status ?? 1);
// The gate reads the reading only as the tree's own: stamped with the engine and the players it was read by.
await stampReading(file, root, game);
const r = JSON.parse(readFileSync(file, "utf8")) as { readonly verdict: string; readonly fights: number; readonly long: readonly { readonly fault: string }[] };
writeFileSync(out, `${JSON.stringify({ tool: "fight-ends", file, verdict: r.verdict, fights: r.fights, game: r.long.filter((l) => l.fault === "game").length, slow: r.long.filter((l) => l.fault === "slow").length, player: r.long.filter((l) => l.fault === "player").length })}\n`);
