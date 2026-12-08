// The loop finder: random thin decks with rule 160's play limit lifted, each
// turn above 30 plays shrunk to the smallest set of cards and relics that
// still loops. Prints each loop once, with what one cycle gives back as part 1
// lint 12 counts it (core loops.ts), and the energy its last 20 plays gained.
// Exits 1 if any loop of 3 or fewer distinct cards and relics gives back more
// energy and more cards than it uses.
//
//   node packages/sim/bin/loops.ts [trials=20000] [seed=1] [--max-cards N] [--max-relics N] [--content path=value]... [--game ID]

import { gameArg, loopOf, withoutGame } from "@yard/core";
import { applyOverrides, findLoops, energyGained, gameRefOf, loadGame, loopSize, manifestOf, parseOverride, probeDefaults, symbolFillers } from "../src/index.ts";
import type { FoundLoop, Override } from "../src/index.ts";

const loaded = await loadGame(gameRefOf(manifestOf(gameArg(process.argv.slice(2)))));
const args = withoutGame(process.argv.slice(2));
const flag = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const maxCards = Number(flag("--max-cards") ?? 6);
const maxRelics = Number(flag("--max-relics") ?? 2);
const content: Override[] = [];
for (let v = flag("--content"); v !== undefined; v = flag("--content")) content.push(parseOverride(v));
const TRIALS = Number(args[0] ?? 20000);
const SEED = Number(args[1] ?? 1);
const game = applyOverrides(loaded, { tuning: [], content });

const t0 = performance.now();
const base = probeDefaults(game);
const found = new Map<string, FoundLoop & { held: string }>();
for (const [held, fillers] of [["none", []], ["starters", symbolFillers(game)]] as const) {
  const loops = findLoops(game, { trials: TRIALS, seed: SEED, minCards: 2, maxCards, maxRelics, upgraded: 0.4 }, { ...base, fillers });
  for (const l of loops) {
    const had = found.get(l.key);
    found.set(l.key, had === undefined ? { ...l, held } : { ...had, seenFrom: had.seenFrom + l.seenFrom });
  }
  process.stderr.write(`held ${held}: ${loops.length} loops\n`);
}

let bad = 0;
console.log(
  `loops in ${TRIALS} random decks of 2 to ${maxCards} cards and up to ${maxRelics} relics, played twice (alone; beside held starters showing all five symbols); ` +
    `${((performance.now() - t0) / 1000).toFixed(0)} s${content.length > 0 ? `; content ${content.map((c) => `${c.path.join(".")}=${JSON.stringify(c.value)}`).join(" ")}` : ""}`,
);
for (const l of [...found.values()].sort((a, b) => loopSize(a.set) - loopSize(b.set) || b.seenFrom - a.seenFrom)) {
  const ids = [...l.set.cards.map((c) => c.card as string), ...l.set.relics];
  const gains = loopOf(game.content, ids, false);
  const even = gains ?? loopOf(game.content, ids, true);
  const flagged = gains !== null && loopSize(l.set) <= 3;
  if (flagged) bad++;
  const cycle = even === null ? "no cycle by lint 12's count" : `cycle ${even.cycle.join(", ")}: energy ${even.energy >= 0 ? "+" : ""}${even.energy}, cards ${even.cards >= 0 ? "+" : ""}${even.cards}`;
  console.log(`${flagged ? "!" : " "} ${l.key.padEnd(56)} distinct ${loopSize(l.set)}  found ${String(l.seenFrom).padStart(4)}x  ${cycle}; last 20 plays energy ${energyGained(l.probe)}  held: ${l.held}`);
}
console.log(`\n${found.size} loops; ${bad} of 3 or fewer distinct cards and relics give back more energy and more cards than they use (marked !)`);
process.exit(bad === 0 ? 0 : 1);
