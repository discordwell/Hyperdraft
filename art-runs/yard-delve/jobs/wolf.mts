// The Starving Wolf's three poses (idle, attack, hit) as jobs for `codex_image.py batch`, every word read from the
// print's packet through the catalog's own lookup and reader (tools/art/catalog.ts packetFile, tools/art/packets.ts
// readPacket and quoteAfter), in the order that made the kept creatures (packet-print.md, "What a prompt holds"). It
// generates nothing. The idle goes first: attack and hit pass it by path, as every kept creature's poses pass theirs.
//
//   node art-runs/yard-delve/jobs/wolf.mts           writes jobs/wolf.idle.json and jobs/wolf.poses.json
//   node art-runs/yard-delve/jobs/wolf.mts --check   writes nothing; exits 1 if a prompt carries a banned word
//
// Then, from the repository root, one after the other:
//   python3 yard/tools/art/codex_image.py batch art-runs/yard-delve/jobs/wolf.idle.json -j 1
//   python3 yard/tools/art/codex_image.py batch art-runs/yard-delve/jobs/wolf.poses.json -j 2

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { readManifest } from "../../../yard/packages/core/node/manifest.ts";
import { packetFile } from "../../../yard/tools/art/catalog.ts";
import { quoteAfter, readPacket } from "../../../yard/tools/art/packets.ts";

const HERE = import.meta.dirname;
const NAME = "Starving Wolf";
const ID = "delve_wolf";
/** Where the raw images go, relative to this folder. */
const RAW = "../batches/t7-wolf/raw";

/** pull.py --check's list (style/packet/scripts/pull.py BANNED): a word that pulls one game's look, or a flame. */
export const BANNED = /\b(block(y|ish)?|voxels?|cubes?|cubic|pixels?|pixelated|minecraft|lego|torch(es)?|flames?|candles?)\b/i;

/** The poses, facing left, in the print's words for a creature whose blow is the body (packet.md section 8). */
export const POSES: Readonly<Record<"idle" | "attack" | "hit", string>> = {
  idle: "Standing on all four legs, low and wary, its head held level with its shoulders and watching ahead, mouth closed, tail hanging low, its whole body in frame from nose to tail tip.",
  attack:
    "Biting: at the moment the bite lands, stretched out in one long low lunge toward the left, both forelegs reaching forward off the ground, jaws wide open, ears flat back, tail streaming out behind, its whole body in frame from nose to tail tip.",
  // Pull 1's hit ("thrown back onto its haunches, head jerked up and away") came back calm-faced, head up as if it
  // howled: the words now name what a struck body shows (batches/t7-wolf/rejected/pull-1).
  hit: "Taking a blow: knocked back and twisting away toward the right, its head thrown back and to one side, mouth open in a yelp, eyes squeezed shut, ears pinned flat, its hind legs buckling and one forepaw lifted off the ground, with no blood or wounds, its whole body in frame from nose to tail tip.",
};

type Job = { readonly key: string; readonly file: string; readonly prompt: string; readonly out: string; readonly transparent: true; readonly refs?: readonly string[] };

export function wolfJobs(): { readonly idle: readonly Job[]; readonly poses: readonly Job[]; readonly packet: string } {
  const m = readManifest("delve");
  const style = m.art?.style;
  if (style === undefined) throw new Error("delve's manifest names no art.style");
  const path = packetFile(m, style);
  if (path === null) throw new Error(`delve has no packet for ${style}`);
  const recipe = readPacket(path, style);
  const md = readFileSync(path, "utf8");
  const look = recipe.paint(NAME);
  if (look === null) throw new Error(`the packet has no Character colours line for ${NAME}`);
  const figure = quoteAfter(md, "**Figure line**");
  const reference = quoteAfter(md, "**Creature reference sentence**").replace("<creature>", "starving wolf");
  // A creature carries the core block and the figure closing (style "figure"), then the sprite background line.
  const body = [look, ...recipe.style("figure", 1, { hero: false, accent: "" }), recipe.spriteBackground];
  const job = (pose: keyof typeof POSES): Job => {
    const head = pose === "idle" ? [figure] : [reference, figure];
    const prompt = [...head, `Facing left. ${POSES[pose]}`, ...body].join(" ");
    const file = `char.${ID}.${pose}`;
    return { key: `char/${ID}/${pose}`, file: `${file}.png`, prompt, out: `${RAW}/${file}.png`, transparent: true, ...(pose === "idle" ? {} : { refs: [`${RAW}/char.${ID}.idle.png`] }) };
  };
  return { idle: [job("idle")], poses: [job("attack"), job("hit")], packet: path };
}

function main(argv: readonly string[]): number {
  const { idle, poses, packet } = wolfJobs();
  const bad = [...idle, ...poses].flatMap((j) => {
    const m = BANNED.exec(j.prompt);
    return m === null ? [] : [`${j.key}: "${m[0]}"`];
  });
  if (bad.length > 0) {
    console.error(`banned words in the wolf's prompts:\n  ${bad.join("\n  ")}`);
    return 1;
  }
  console.log(`read ${packet}; ${idle.length + poses.length} prompts, no banned word`);
  if (argv.includes("--check")) return 0;
  writeFileSync(join(HERE, "wolf.idle.json"), `${JSON.stringify(idle, null, 1)}\n`);
  writeFileSync(join(HERE, "wolf.poses.json"), `${JSON.stringify(poses, null, 1)}\n`);
  console.log(`wrote ${join(HERE, "wolf.idle.json")} and wolf.poses.json`);
  return 0;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) process.exitCode = main(process.argv.slice(2));
