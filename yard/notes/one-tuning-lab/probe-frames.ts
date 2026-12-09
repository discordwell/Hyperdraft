// The frames test's greedy run on this content: which dev seeds' runs end won or lost inside the frames builder's caps.
import { noir } from "../../packages/content-noir/src/index.ts";
import { everyFrames, seedsOf } from "../../packages/sim/src/index.ts";
for (let from = 30; from < 36; from++) {
  const seed = seedsOf("dev", 1, from)[0]!;
  const frames = everyFrames(noir, { kind: "run", skill: "greedy", seed, difficulty: "regular" }, 10);
  const last = frames.at(-1)!;
  console.log(from, seed, frames.length, last.tags.filter((t) => t.startsWith("screen:") || t.startsWith("case:") || t.startsWith("act:")).join(" "));
}
