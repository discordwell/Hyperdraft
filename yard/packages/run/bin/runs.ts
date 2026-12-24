// Whole runs of a game that stands on this package, by its two players, what a run of it is like, and whether its deck
// matters: the one that knows plays the same runs again with a card taken by chance wherever one is offered, and with the
// deck it began with. A game was made for ten turns before anybody saw that its first ten cards won as often as chosen ones.
//
//   node packages/run/bin/runs.ts --game ID [--runs 60] [--seed 1] [--difficulty hard|regular] [--seconds 120]
//
// Neither begins a new run past its seconds, so a table always comes, and a run begun is played to its end. The players are the game's own `pilots` (players/run.ts) where it has them, and else the package's (src/players.ts).

import { existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { packUrl, pathIn, readManifest } from "../../core/node/manifest.ts";
import { type Difficulty, loose, pick, type Pilots, pilotsOf, packOf, type Player, type Run, type RunState } from "../src/index.ts";

const { values: flags } = parseArgs({ options: { game: { type: "string" }, runs: { type: "string", default: "60" }, seed: { type: "string", default: "1" }, difficulty: { type: "string", default: "hard" }, seconds: { type: "string", default: "120" } } });
if (flags.game === undefined || !["hard", "regular"].includes(flags.difficulty)) {
  console.error("node packages/run/bin/runs.ts --game ID [--runs 60] [--seed 1] [--difficulty hard|regular] [--seconds 120]");
  process.exit(2);
}
const m = readManifest(flags.game);
const pack = packOf(((await import(packUrl(m))) as Readonly<Record<string, unknown>>)[m.pack.export]);
if (pack === null) {
  console.error(`${m.id} does not stand on packages/run: its pack is not { content: a Book, rules: runOf(book) }`);
  process.exit(2);
}
const { content: book, rules: run } = pack;
const file = pathIn(m, `yard/games/${m.id}/players/run.ts`);
const own = existsSync(file) ? ((await import(pathToFileURL(file).href)) as { readonly pilots?: Partial<Pilots> }).pilots : undefined;
const pilots: Pilots = { ...pilotsOf(book, run), ...own };

function play(run: Run, player: Player, seed: number): { readonly end: RunState; readonly keys: number; readonly fights: number } {
  let s = run.newRun({ seed, difficulty: flags.difficulty as Difficulty });
  let keys = 0, fights = 0;
  for (; run.ended(s) === null; keys++) {
    const r = run.step(s, player(s));
    if (!r.ok) throw new Error(`seed ${seed}, after ${keys} acts: ${r.why}`);
    if (r.state.place.at === "fight" && s.place.at !== "fight") fights++;
    s = r.state;
    if (keys > 20_000) throw new Error(`seed ${seed}: a run that does not end`);
  }
  return { end: s, keys, fights };
}

const mean = (of: readonly number[]): number => Math.round(of.reduce((a, b) => a + b, 0) / of.length);
/** What there is most of first: "bear 7, ogre 3". */
const counts = (of: readonly string[]): string => {
  const n = new Map<string, number>();
  for (const x of of) n.set(x, (n.get(x) ?? 0) + 1);
  return [...n].sort(([, a], [, b]) => b - a).map(([x, k]) => `${x} ${k}`).join(", ");
};

type Deck = "chosen" | "chance" | "first";
/** The same player, whose cards come by chance, or not at all: those a fight or an event offers, and none from a shop. */
const dealt = (player: Player, deck: Deck, seed: number): Player => {
  const d = loose(seed);
  return (s) => {
    const key = player(s), acts = run.legal(s), takes = acts.filter((a) => a.do === "take");
    const no = acts.find((a) => a.do === "pass" || a.do === "leave")?.key ?? key;
    if (takes.length > 0) return deck === "chance" ? pick(d, takes).key : no;
    return acts.some((a) => a.key === key && a.do === "buy" && a.ware === "cards") ? no : key;
  };
};

const [runs, first] = [Number(flags.runs), Number(flags.seed)];
console.log(`${m.title}, ${flags.difficulty}, from seed ${first}`);
const share = { looks: 0, knows: 0 };
type Played = ReturnType<typeof play>;
const row = (deck: string, of: readonly Played[]): string => {
  const sum = (n: (p: Played) => number): number => of.reduce((m, p) => m + n(p), 0);
  return `  ${deck.padEnd(22)} won ${of.filter((p) => run.ended(p.end) === "won").length} of ${of.length}, ${(sum((p) => p.end.tally.turns) / Math.max(1, sum((p) => p.fights))).toFixed(1)} turns a fight`;
};
let chosen: readonly Played[] = [];
for (const who of ["looks", "knows"] as const) {
  const began = performance.now();
  const seconds = (): number => (performance.now() - began) / 1000;
  const played: Played[] = [];
  for (let seed = first; seed < first + runs && (played.length === 0 || seconds() < Number(flags.seconds)); seed++) played.push(play(run, pilots[who](seed), seed));
  const lost = played.filter((p) => run.ended(p.end) === "lost").map((p) => p.end);
  share[who] = 1 - lost.length / played.length;
  chosen = played;
  const stops = (s: RunState): number => Object.values(s.tally.stops).reduce((a, b) => a + b, 0);
  console.log(`
${who} (${own?.[who] ? "the game's own" : "lent by packages/run"}): won ${played.length - lost.length} of ${played.length}
  a run: ${mean(played.map((p) => stops(p.end)))} stops, ${mean(played.map((p) => p.end.tally.turns))} turns, ${mean(played.map((p) => p.keys))} acts; ${Math.round(seconds())} s for all of them
  lost in: ${counts(lost.map((s) => `act ${s.act}:`)) || "none"}
  lost to: ${counts(lost.map((s) => s.tally.lostTo ?? "what a stop took")) || "nobody"}`);
}
console.log(share.knows > share.looks ? "\nA person lies between the two." : "\nThe one that knows won no more than the one that looks, so of how hard the game is they say nothing: ask for more runs, or give it `pilots` of its own (players/run.ts).");
const again = (deck: Deck): readonly Played[] => chosen.map((_, i) => play(run, dealt(pilots.knows(first + i), deck, first + i), first + i));
console.log(`\nDoes the deck matter? The one that knows, the same ${chosen.length} runs\n${row("cards it chooses", chosen)}\n${row("cards by chance", again("chance"))}\n${row("the first deck alone", again("first"))}`);
