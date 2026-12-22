// The worth fit (src/fit.ts worthFit): weights read from each card's measured worth in the starter's slot, a
// discover:strength result's starter arm, beside the table's other weights. Prints each weight, its interval and the
// weight with its sign kept; the table is edited by hand, its `about` saying what was read (as Her Mark 5's prices were).
//
//   node packages/sim/bin/fit-worth.ts <strength.json> [--names scry,drink] [--policy PATH|NAME] [--game ID]

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { botOptions, loadGame, parseFlags, worthFit } from "../src/index.ts";

const argv = process.argv.slice(2);
const path = argv.shift();
if (path === undefined || path.startsWith("--")) throw new Error("give a discover:strength result: fit-worth.ts <strength.json> [--names scry,drink]");
let names = ["scry", "drink"];
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--names") names = (argv[++i] ?? "").split(",").filter((k) => k.length > 0);
  else rest.push(argv[i]!);
}
const flags = parseFlags(rest);
const game = await loadGame(flags.game);
type Arm = { readonly card: string; readonly starter: { readonly fights: readonly number[] } };
const s = JSON.parse(readFileSync(resolve(path), "utf8")) as { readonly contentHash: string; readonly starter: readonly string[]; readonly cards: readonly Arm[] };
const rows = s.cards.flatMap((c) => {
  const f = c.starter.fights;
  if (f.length < 2 || game.content.cards[c.card as keyof typeof game.content.cards] === undefined) return [];
  const m = f.reduce((a, b) => a + b, 0) / f.length;
  const sd = Math.sqrt(f.reduce((a, b) => a + (b - m) ** 2, 0) / (f.length - 1));
  return [{ card: c.card, worth: m, se: sd / Math.sqrt(f.length) }];
});
const deck = s.starter.map((card) => ({ card, upgraded: false }));
const fit = worthFit(game, rows, deck, botOptions(flags.spec, game).run, names);
console.log(`worth fit: ${fit.n} cards of ${path} (content ${s.contentHash}); ${fit.scale.toFixed(4)} health a fight per point of the table's score`);
for (const k of names) {
  const [lo, hi] = fit.intervals[k]!;
  console.log(`  ${k.padEnd(14)} ${fit.raw[k]!.toFixed(2).padStart(8)}  90% [${lo.toFixed(1)}, ${hi.toFixed(1)}]  with its sign: ${fit.weights[k]!.toFixed(4)}`);
}
