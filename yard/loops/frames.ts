// `pnpm game:frames`: records the frames the graphics loop draws (BRIEF 5.6). Owned by the gameplay side (README.md).
//
// It plays headless and writes loops/frames.jsonl: JSON lines, each {"id", "tags", "save"}, the save a GameState as
// the engine writes it and the client's session loads it, the tags from README.md's vocabulary
// (packages/sim/src/frames.ts frameTags settles each one). The states come from real play by the named skills, in
// rounds until every needed item has one: each skill's whole runs, greedy's over many more seeds (cheap, and they
// reach the rare cases), and sampled encounters played by greedy (random decks, as the fire census draws them) for
// what whole runs seldom show (a hand of 10). Of every state played, a small set is kept that covers the coverage
// list below, runs' states before sampled encounters' and the first skill's (the expert's) on a tie, and beside them
// every state of one whole fight of the first case, the wine cellar and Big Sal's office; the report lists
// what each item got and fails (exit 1) when a tag value the vocabulary names is missing, or an Act 1 case's beat has
// no frame. Items real play never showed (a later turn of a beat that always fills on its first) are listed apart. The
// flood at Sluice Gate Nine (Her Mark 4b, K5) gets sampled encounters of its own while one of its states has none.
//
// The result is cached under loops/.cache, keyed by a hash of the engine, the content, the bots and this file, so an
// unchanged game costs nothing; loops/frames.jsonl is the cached file's copy (both ignored by git). Each round of play is
// kept as it ends (loops/frames-rounds.ts, `frames-<hash>.rounds/`), so a record stopped part way resumes at the next
// round (a graphics loop holds it to a budget of its own: loops/client.ts FRAMES_BUDGET_MS); `--force` starts afresh.
//
//   pnpm game:frames [--workers N] [--force] [--game ID] [--tuning NAME]
//       --tuning plays the game under one of its named tunings (BRIEF 5.11) and writes loops/frames.<NAME>.jsonl
//   pnpm game:frames --seed N --every K [--skill expert] [--hard] [--out PATH]
//       one whole run, every K-th state and the last, to draw whatever real play reaches (written to --out, by
//       default loops/.cache/run-<skill>-<seed>-every-<K>.jsonl)

import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { pathIn } from "../packages/core/node/manifest.ts";
import { defaultTuning, endingPanels, withNamedTuning } from "../packages/core/src/index.ts";
// The places between cases are the client's city: the first game's, whose client is the one with its own build that
// records frames by play (a game the shell draws stops above).
import { DISTRICT_IDS, noirCity } from "../packages/content-noir/src/index.ts";
import type { Frame, SkillName, Tagged, Where } from "../packages/sim/src/index.ts";
import { SKILLS, TRACE_SKILLS, everyFrames, frameId, gameRefOf, loadGame, runJobs, seedsOf } from "../packages/sim/src/index.ts";
import { dropRounds, keepRound, keptRounds } from "./frames-rounds.ts";
import { loopGame, needClient, workersOf } from "./steps.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const manifest = loopGame(argv);
// A game the shell draws has no player yet that records its frames (X4's frameTags): its client scripts them, and its
// page gives them to the graphics loop (`__yard.frames()`), which keeps them in loops/.cache/<id>/frames.jsonl.
if (needClient(manifest, "pnpm game:frames").kind === "shell") {
  console.log(`game:frames: ${manifest.id} is drawn by the shell: its frames are the ones its client scripts, which \`pnpm gfx --game ${manifest.id}\` reads from its page into loops/.cache/${manifest.id}/frames.jsonl. Nothing to record until a player plays it.`);
  process.exit(0);
}
const asWritten = await loadGame(gameRefOf(manifest));
const tuningFlag = flag("--tuning");
const named = tuningFlag === undefined || tuningFlag === defaultTuning(asWritten) ? undefined : tuningFlag;
const game = named === undefined ? asWritten : withNamedTuning(asWritten, named);
const ref = named === undefined ? gameRefOf(manifest) : { ...gameRefOf(manifest), tuning: named };

const YARD = fileURLToPath(new URL("..", import.meta.url));
const CACHE = join(YARD, "loops/.cache");
const OUT = join(YARD, named === undefined ? "loops/frames.jsonl" : `loops/frames.${named}.jsonl`);
const CACHE_KEEP = 5;
const workers = workersOf(argv);
const t0 = performance.now();
const secs = () => ((performance.now() - t0) / 1000).toFixed(1);

/** A hash of everything that decides what the frames hold: the engine, the content, the bots and their tables, this file. */
function gameHash(): string {
  const h = createHash("sha256");
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir).sort()) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|json)$/.test(name)) h.update(`${relative(YARD, p)}\n`).update(readFileSync(p));
    }
  };
  const pack = relative(YARD, dirname(pathIn(manifest, manifest.pack.module)));
  for (const d of ["packages/core/src", "packages/mechanics/src", pack, "packages/sim/src", "packages/sim/policy"]) walk(join(YARD, d));
  h.update(readFileSync(fileURLToPath(import.meta.url)));
  h.update(`tuning ${named ?? "default"}\n`);
  return h.digest("hex").slice(0, 16);
}

function writeFrames(path: string, frames: readonly Frame[]): void {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, frames.map((f) => JSON.stringify(f)).join("\n") + "\n");
}

// ---------------------------------------------------------------------------
// --seed N --every K

const every = flag("--every");
if (every !== undefined) {
  const skill = (flag("--skill") ?? "expert") as SkillName;
  if (!Object.hasOwn(SKILLS, skill)) throw new Error(`--skill must be one of ${Object.keys(SKILLS).join(", ")}`);
  const seedText = flag("--seed");
  if (seedText === undefined) throw new Error("--every needs --seed N");
  const k = Number(every);
  if (!Number.isInteger(k) || k < 1) throw new Error("--every needs a whole number of 1 or more");
  const difficulty = argv.includes("--hard") ? "hard" : "regular";
  const frames = everyFrames(game, { kind: "run", skill, seed: Number(seedText), difficulty }, k);
  const out = flag("--out") ?? join(CACHE, `run-${skill}-${seedText}-every-${k}${named === undefined ? "" : `-${named}`}.jsonl`);
  writeFrames(out, frames);
  console.log(`game:frames: ${frames.length} frames of ${skill}'s run on seed ${seedText} (${difficulty}), every ${k} actions, in ${secs()} s: ${out}`);
  process.exit(0);
}

// ---------------------------------------------------------------------------
// The covering set

const key = gameHash();
const cached = join(CACHE, `frames-${key}.jsonl`);
if (existsSync(cached) && !argv.includes("--force")) {
  copyFileSync(cached, OUT);
  console.log(`game:frames: unchanged game (${key}); ${OUT} from the cache in ${secs()} s`);
  process.exit(0);
}

/** What the frames must cover: a name, and whether a state's tags satisfy it. `need`: the report fails without it. */
type Target = { readonly name: string; readonly need: boolean; readonly test: (t: Tagged) => boolean; readonly beatOf?: string };

const content = game.content;
const act1 = Object.values(content.cases).filter((c) => c.act === 1);
const later = Object.values(content.cases).filter((c) => c.act !== 1);
const days = content.economy.daysPerAct;
const third = (d: number): "early" | "middle" | "late" => (d <= Math.ceil(days / 3) ? "early" : d <= Math.ceil((2 * days) / 3) ? "middle" : "late");
const has = (t: Tagged, ...tags: string[]) => tags.every((x) => t.tags.includes(x));
const dayOf = (t: Tagged): number => Number(t.tags.find((x) => x.startsWith("day:"))!.slice(4));

const targets: Target[] = [];
const tag = (x: string) => targets.push({ name: x, need: true, test: (t) => has(t, x) });
// The vocabulary, every value the coverage list names.
for (const c of [...act1, ...later]) tag(`case:${c.id}`);
// The acts (2026-12-06): every act on screen, each later act's card, and the ending (a won run's Over screen).
for (const a of content.acts) tag(`act:${a.act}`);
for (const a of content.acts.slice(1)) tag(`act-card:${a.act}`);
for (let b = 1; b <= Math.max(...act1.map((c) => c.beats.length)); b++) tag(`beat:${b}`);
for (const x of ["tier:normal", "tier:elite", "tier:boss", "turn-start", "tell", "wave-in", "just-in", "dying"]) tag(x);
for (const x of ["scryPlace", "topdeck", "exhaustFromHand", "card", "eliteRelic", "bossRelic"]) tag(`choice:${x}`);
for (const n of [0, 3, 5]) tag(`drunk:${n}`);
// Drunk 10 where real play shows it. Since the one tuning (b1635c50) the named skills reach it rarely enough that four
// records in a row (site2-trunk, harness HD, Her Mark 4a's office and seam, 2026-12-09) found none in up to six rounds,
// and a record that cannot find a needed item writes no frames at all.
targets.push({ name: "drunk:10", need: false, test: (t) => has(t, "drunk:10") });
for (let n = 3; n <= 10; n++) tag(`hand:${n}`);
for (let n = 1; n <= 6; n++) tag(`enemies:${n}`);
for (const x of ["office", "study", "shop", "reward", "relic", "rest", "won", "lost"]) tag(`screen:${x}`);
for (let n = 2; n <= 5; n++) targets.push({ name: `screen:office leads:${n}`, need: true, test: (t) => has(t, "screen:office", `leads:${n}`) });
// Each act's office (office-and-city.md §2: the window and the props change by act); its map and districts are drawn
// from it below.
for (const a of content.acts) targets.push({ name: `screen:office act:${a.act}`, need: false, test: (t) => has(t, "screen:office", `act:${a.act}`) });
// Act 1's office on day 2: the day's passages and the days off shut before any lead is followed (rule 109), which the
// input specs read (hub.spec's notebook, notes.spec, run-screens.spec); the record of 2026-12-09 kept no such board.
targets.push({ name: "screen:office act:1 day:2", need: false, test: (t) => has(t, "screen:office", "act:1", "day:2") });
for (const a of content.acts) targets.push({ name: `screen:shop act:${a.act}`, need: false, test: (t) => has(t, "screen:shop", `act:${a.act}`) });
// R3 (story v3 10.1): Rest and Study are the office's cot and desk lamp in every act; each act's Study and Rest on screen.
for (const a of content.acts) targets.push({ name: `screen:study act:${a.act}`, need: false, test: (t) => has(t, "screen:study", `act:${a.act}`) });
for (const a of content.acts) targets.push({ name: `screen:rest act:${a.act}`, need: false, test: (t) => has(t, "screen:rest", `act:${a.act}`) });
// R7 (rule 187): the board on the day a hot tip's elite stands on it, open today only; real play reaches it only when a
// player fills Rosa's tip or The night wire.
targets.push({ name: "screen:office tip", need: false, test: (t) => has(t, "screen:office", "tip") });
// Rows past six where real play shows them (the graphics side's ask: rows of 8 and 9).
for (let n = 7; n <= 9; n++) targets.push({ name: `enemies:${n}`, need: false, test: (t) => has(t, `enemies:${n}`) });
// Every Act 1 case at every beat: some frame (needed), its first turn, a later turn; a tell and a wave come in.
for (const c of act1) {
  for (let b = 1; b <= c.beats.length; b++) {
    const at = [`case:${c.id}`, `beat:${b}`];
    targets.push({ name: `${c.id} beat ${b}`, need: true, test: (t) => has(t, ...at), beatOf: c.id });
    targets.push({ name: `${c.id} beat ${b} first turn`, need: false, test: (t) => t.first && has(t, ...at, "turn-start") });
    targets.push({ name: `${c.id} beat ${b} later turn`, need: false, test: (t) => !t.first && has(t, ...at, "turn-start") });
  }
  if (c.waves.length === 0) continue;
  targets.push({ name: `${c.id} tell`, need: false, test: (t) => has(t, `case:${c.id}`, "tell") });
  targets.push({ name: `${c.id} wave in`, need: false, test: (t) => has(t, `case:${c.id}`, "wave-in") });
}
// Every later act's case at every beat, where real play shows it (Acts 2 and 3 are reached by fewer runs).
for (const c of later) {
  for (let b = 1; b <= c.beats.length; b++) targets.push({ name: `${c.id} beat ${b}`, need: false, test: (t) => has(t, `case:${c.id}`, `beat:${b}`) });
  if (c.waves.length > 0) targets.push({ name: `${c.id} tell`, need: false, test: (t) => has(t, `case:${c.id}`, "tell") });
}
// Every screen between fights on an early, a middle and a late day.
for (const x of ["office", "study", "shop", "reward", "rest", "relic", "lost"])
  for (const when of ["early", "middle", "late"] as const) targets.push({ name: `screen:${x} ${when}`, need: false, test: (t) => has(t, `screen:${x}`) && third(dayOf(t)) === when });
// The boss's relic comes on the act's last day only.
for (const when of ["early", "middle", "late"] as const) targets.push({ name: `choice:eliteRelic ${when}`, need: false, test: (t) => has(t, "choice:eliteRelic") && third(dayOf(t)) === when });
// Her Mark 4b (K5): the flood at Sluice Gate Nine, where real play shows it: the water at each level as it rises, and at
// 2 and 1 as it falls after Close the gate; the strikers in the water and gone once Get the men out fills; Hale's status
// row on his first turn (his trait from turn 1). And Act 2's day 5 in the office, Doc's toe tag on the mat (W11).
const FLOOD = "case:sluice_gate_nine";
const flooded = later.some((c) => `case:${c.id}` === FLOOD);
if (flooded) {
  for (let n = 0; n <= 3; n++) targets.push({ name: `${FLOOD} meter:${n}`, need: false, test: (t) => has(t, FLOOD, `meter:${n}`) && !t.tags.includes("meter-down") });
  for (const n of [2, 1]) targets.push({ name: `${FLOOD} meter-down meter:${n}`, need: false, test: (t) => has(t, FLOOD, "meter-down", `meter:${n}`) });
  for (const n of [1, 0]) targets.push({ name: `${FLOOD} people:${n}`, need: false, test: (t) => has(t, FLOOD, `people:${n}`) });
  targets.push({ name: `${FLOOD} first turn`, need: false, test: (t) => t.first && has(t, FLOOD, "beat:1", "turn-start") });
}
targets.push({ name: "screen:office act:2 day:5", need: false, test: (t) => has(t, "screen:office", "act:2", "day:5") });
// Her Mark 4c. The forced day (item 4): each act's office on the day rule 120 forces the midpoint, and Hard's on the day
// rule 132 forces its first elite; their case files and maps are drawn from them (placeFrames). Down Number Nine's close
// (item 5): Act 2's office the morning after it, both of its closes drawn from it.
for (const a of content.acts) targets.push({ name: `screen:office forced:120 act:${a.act}`, need: false, test: (t) => has(t, "screen:office", "forced:120", `act:${a.act}`) });
targets.push({ name: "screen:office forced:132", need: false, test: (t) => has(t, "screen:office", "forced:132") });
targets.push({ name: "screen:office last:down_number_nine", need: false, test: (t) => has(t, "screen:office", "last:down_number_nine") });
// The kit on screen (K4): Act 3's office with each count of pieces (the run bar's slots and the blotter), a lead with a
// find on its card and pin, the receipt with a find and with a refused find's gold; the house's rite at three and four
// pieces with none, one and all but one set; Ashworth's Reflection; the Ball's exhibits under Serve the papers.
for (let n = 0; n <= 4; n++) targets.push({ name: `screen:office kit:${n}`, need: false, test: (t) => has(t, "screen:office", `kit:${n}`) });
targets.push({ name: "screen:office find", need: false, test: (t) => has(t, "screen:office", "find") });
for (const f of ["in", "refused"]) targets.push({ name: `screen:reward found:${f}`, need: false, test: (t) => has(t, "screen:reward", `found:${f}`) });
for (const n of [3, 4]) for (const k of [0, 1, n - 1]) targets.push({ name: `rite:${n} set:${k}`, need: false, test: (t) => has(t, `rite:${n}`, `set:${k}`) });
targets.push({ name: "foe:ashworths_reflection", need: false, test: (t) => has(t, "foe:ashworths_reflection") });
targets.push({ name: "foe:graves", need: false, test: (t) => has(t, "foe:graves") });
targets.push({ name: "case:the_civic_improvement_ball started-by", need: false, test: (t) => has(t, "case:the_civic_improvement_ball", "started-by") });
// Her Mark 4d. C1: Dot out of the Ragman's vault, loft and cage, on her own figure behind Augie from the beat after the
// gate step (the Vault's and the Roofs' beat 2, the Cage's beat 3), first turn and later. Item 1: Ashworth's face, cut
// from his lectern figure, beside his line at the Ball. Item 5: Dunne's hat by Sluice Gate Nine's open wheel, drawn on
// every frame of the case (its first turn is the flood's item above).
for (const [form, beat] of [["sorkins_vault", 2], ["the_roofs", 2], ["the_ledger_cage", 3]] as const)
  if (content.cases[form as keyof typeof content.cases] !== undefined) {
    targets.push({ name: `${form} stands:dot beat ${beat} first turn`, need: false, test: (t) => t.first && has(t, `case:${form}`, `beat:${beat}`, "turn-start", "stands:dot") });
    targets.push({ name: `${form} stands:dot later beat`, need: false, test: (t) => has(t, `case:${form}`, "stands:dot") && Number(t.tags.find((x) => x.startsWith("beat:"))!.slice(5)) > beat });
  }
targets.push({ name: "case:the_civic_improvement_ball line:ashworth", need: false, test: (t) => has(t, "case:the_civic_improvement_ball", "line:ashworth") });

/** Three forms of the last boss to sample (four pieces answering the candle and the bell; three, the candle and the chant; four, the bell and the chant). */
const HOUSE_FORMS = ["the_ashworth_house_bell_candle_chalk", "the_ashworth_house_candle_chant", "the_ashworth_house_bell_chant_chalk"].filter((h) => content.cases[h as keyof typeof content.cases] !== undefined);

// The play, in rounds until every needed item has a state (at most ROUNDS): each round the next 200 seeds of greedy's
// whole runs (they are cheap and reach the rare cases) and 50 sampled encounters played by greedy, and every other
// round, the first among them, the next 16 seeds of each other skill's runs; a quarter of each skill's runs on Hard.
// 10 (was 5) since tune-cards (2026-12-06): with the refit table and Black Coffee greedy reaches Drunk 10 less often.
const ROUNDS = 10;
const states: Tagged[] = [];
const needed = targets.filter((t) => t.need);
let played = 0;
const roundsDir = join(CACHE, `frames-${key}.rounds`);
if (argv.includes("--force")) dropRounds(roundsDir);
const resumed = keptRounds<Tagged>(roundsDir);
for (const k of resumed) {
  states.push(...k.states);
  played += k.played;
}
console.log(
  resumed.length > 0
    ? `game:frames: resumed after round ${resumed.length}, kept from a record stopped part way: ${played} runs and encounters played, ${states.length} states (${relative(YARD, roundsDir)})`
    : `game:frames: recording; each round is kept in ${relative(YARD, roundsDir)} as it ends`,
);
for (let r = resumed.length; r < ROUNDS && !(r > 0 && needed.every((t) => states.some(t.test))); r++) {
  const batch: Where[] = [];
  for (const skill of TRACE_SKILLS) {
    if (skill !== "greedy" && r % 2 === 1) continue;
    const n = skill === "greedy" ? 200 : 16;
    const from = skill === "greedy" ? r * n : (r / 2) * n;
    for (const [i, s] of seedsOf("dev", n, 8000 + from).entries()) batch.push({ kind: "run", skill, seed: s, difficulty: (from + i) % 4 === 3 ? "hard" : "regular", at: 0 });
  }
  // 120 a round (was 50): the sampled encounters draw any of the three acts' cases, about 70 of them.
  for (let i = 0; i < 120; i++) batch.push({ kind: "encounter", skill: "greedy", seed: 7_400_001 + r * 120 + i, difficulty: "regular", at: 0 });
  // The flood (K5): 12 sampled encounters of Sluice Gate Nine a round, while one of its states has no frame; whole runs
  // reach the act's boss seldom, and its fall after Close the gate more seldom.
  if (flooded && targets.some((t) => t.name.startsWith(FLOOD) && !states.some(t.test)))
    for (let i = 0; i < 12; i++) batch.push({ kind: "encounter", skill: "greedy", seed: 7_800_001 + r * 100 + i, difficulty: "regular", at: 0, case: FLOOD.slice("case:".length) });
  // The Ashworth House (Her Mark 4c, K4): 8 sampled encounters a round of each of three of its forms, played with the
  // form's kit (sim frames.ts formKit), while the rite's or its Reflection's items lack a frame; whole runs reach the last
  // boss seldom, and its second and third beats more seldom.
  if (targets.some((t) => (t.name.startsWith("rite:") || t.name === "foe:ashworths_reflection" || HOUSE_FORMS.some((h) => t.name.startsWith(h))) && !states.some(t.test)))
    HOUSE_FORMS.forEach((h, k) => {
      for (let i = 0; i < 8; i++) batch.push({ kind: "encounter", skill: "greedy", seed: 7_900_001 + r * 1000 + k * 100 + i, difficulty: "regular", at: 0, case: h });
    });
  // An Act 1 case's beat still without a frame after a round: 40 sampled encounters of that case alone the next round.
  // Drawn from all three acts, a case came up about eight times in 600, and the Roofs' last beat is reached about one
  // fight in fourteen (the trunk, 2026-12-07: five rounds without it).
  const short = r === 0 ? [] : [...new Set(needed.filter((t) => t.beatOf !== undefined && !states.some(t.test)).map((t) => t.beatOf!))];
  short.forEach((c, k) => {
    for (let i = 0; i < 40; i++) batch.push({ kind: "encounter", skill: "greedy", seed: 7_600_001 + r * 10_000 + k * 100 + i, difficulty: "regular", at: 0, case: c });
  });
  // Long jobs first, so the pool ends together; the results back in play order.
  const jobs = batch.map((w, i) => ({ w, i })).sort((a, b) => Number(a.w.skill === "greedy") - Number(b.w.skill === "greedy") || a.i - b.i);
  const scanned = await runJobs("frameScan", jobs.map(({ w }) => ({ game: ref, runs: [w] })), workers);
  const byIndex: Tagged[][] = [];
  jobs.forEach(({ i }, j) => (byIndex[i] = scanned[j] ?? []));
  states.push(...byIndex.flat());
  played += batch.length;
  keepRound(roundsDir, r, { played: batch.length, states: byIndex.flat() });
  const lacking = needed.filter((t) => !states.some(t.test));
  console.log(`game:frames: round ${r + 1}: ${played} runs and encounters played, ${states.length} states, ${lacking.length} needed items without one${lacking.length === 0 ? "" : ` (${lacking.map((t) => t.name).join(", ")})`} (${secs()} s on ${workers} workers)`);
}

/** Greedy set cover: the state that covers the most targets still open, first in play order on a tie; runs' states before sampled encounters'. */
function cover(pool: readonly Tagged[], open: Set<number>): Tagged[] {
  const covers = pool.map((t) => [...open].filter((i) => targets[i]!.test(t)));
  const chosen: Tagged[] = [];
  for (;;) {
    let best = -1;
    let bestN = 0;
    covers.forEach((c, j) => {
      let n = 0;
      for (const i of c) if (open.has(i)) n++;
      if (n > bestN) [best, bestN] = [j, n];
    });
    if (best < 0) return chosen;
    chosen.push(pool[best]!);
    for (const i of covers[best]!) open.delete(i);
  }
}
const open = new Set(targets.map((_, i) => i));
const chosen = [...cover(states.filter((t) => t.where.kind === "run"), open), ...cover(states.filter((t) => t.where.kind === "encounter"), open)];

// Whole fights, every state between actions (the graphics side's ask: cards played, energy spent, a choice open, the
// states no tag tells apart) of the first case, the wine cellar and Big Sal's office: of each, the first fight in play
// order that lasts three turns or more, else its longest.
const WHOLE_FIGHTS = ["somebodys_been_in_her_room", "wine_cellar", "big_sals_back_office"];
const runKey = (w: Where) => frameId({ ...w, at: -1 });
for (const id of WHOLE_FIGHTS) {
  const fights: Tagged[][] = [];
  for (let i = 0; i < states.length; i++) {
    const t = states[i]!;
    if (t.where.kind !== "run" || !t.first || !has(t, `case:${id}`, "beat:1", "turn-start")) continue;
    const fight: Tagged[] = [];
    for (let j = i; j < states.length && runKey(states[j]!.where) === runKey(t.where) && has(states[j]!, `case:${id}`); j++) fight.push(states[j]!);
    fights.push(fight);
    i += fight.length - 1;
  }
  const turns = (f: readonly Tagged[]) => f.filter((t) => t.tags.includes("turn-start")).length;
  const fight = fights.find((f) => turns(f) >= 3) ?? fights.reduce<Tagged[] | null>((a, b) => (a === null || b.length > a.length ? b : a), null);
  if (fight === null) throw new Error(`game:frames: no run met ${id}`);
  for (const t of fight) if (!chosen.some((c) => frameId(c.where) === frameId(t.where))) chosen.push(t);
  targets.push({ name: `${id}: a whole fight, its ${fight.length} states over ${turns(fight)} turns`, need: true, test: (t) => fight.includes(t) });
}

// Take the chosen states: each run or encounter played again to its last chosen state.
const groups = new Map<string, Where[]>();
for (const t of chosen) {
  const k = frameId({ ...t.where, at: -1 });
  groups.set(k, [...(groups.get(k) ?? []), t.where].sort((a, b) => a.at - b.at));
}
const taken = (await runJobs("frameTake", [...groups.values()].map((wanted) => ({ game: ref, wanted })), workers)).flatMap((r) => r ?? []);
const order = new Map(chosen.map((t, i) => [frameId(t.where), i]));
taken.sort((a, b) => order.get(a.id)! - order.get(b.id)!);

/**
 * The places between cases drawn from an office frame (office-and-city.md §1.1): the same save, the place in its tags,
 * which the graphics loop opens (`__yard.place`). Of each act, the office with the most leads gives the map
 * (`screen:map`), each district it has a pin in and one it has none in (`screen:district`, `district:<id>`), the
 * close scene (`screen:close`) and the case file (`screen:file`, with `scenes:<n>` the cutscenes the notebook lists);
 * each act's first case's first turn gives the case's name over its first frame (`screen:card`; BUILD-WORDS W3: no case
 * card); the first run's cold open gives the opening's beats (`screen:prologue`, `prologue:<phase>`). A later act's
 * day 1 as it opens (its office, or its cold open's first turn) gives the seam into it (rule 186; story-v3 BUILD 5, K1
 * and K2): every picture of the last act's closing and this act's opening (`screen:cutscene`, `cutscene:<id>`,
 * `panel:<n>`), the heal (`seam:heal`) and the act card (`seam:act`). Ids are the source frame's with `#` and the place.
 */
function placeFrames(from: readonly Frame[]): Frame[] {
  const out: Frame[] = [];
  const derive = (f: Frame, place: string, tags: readonly string[]): Frame => ({ id: `${f.id}#${place}`, tags: [...f.tags.filter((t) => !t.startsWith("screen:") && !t.startsWith("leads:")), ...tags], save: f.save });
  for (const a of content.acts) {
    const offices = from.filter((f) => f.tags.includes("screen:office") && f.tags.includes(`act:${a.act}`));
    const best = offices.reduce<Frame | null>((b, f) => (b === null || f.save.run.leads.length > b.save.run.leads.length ? f : b), null);
    if (best !== null) {
      // The case file lists the cutscenes the run has seen: two a seam crossed (K1).
      const scenes = content.acts.slice(0, content.acts.findIndex((x) => x.act === a.act)).reduce((n, x, i) => n + (x.closing === undefined ? 0 : 1) + (content.acts[i + 1]?.opening === undefined ? 0 : 1), 0);
      out.push(derive(best, "map", ["screen:map"]), derive(best, "close", ["screen:close"]), derive(best, "file", ["screen:file", `leads:${best.save.run.leads.length}`, `scenes:${scenes}`]));
      // The calendar opened large (Her Mark 4b, W13): its strip of twelve, and in an act with a late case its day 11.
      out.push(derive(best, "calendar", ["screen:calendar"]));
      const cases = best.save.run.leads.flatMap((l) => {
        const t = content.leads[l.lead]?.target;
        return t === undefined ? [] : t.kind === "case" ? [t.case] : t.routes.map((r) => r.case);
      });
      const busy = [...new Set(cases.map((c) => noirCity.where[c]?.district).filter((d) => d !== undefined))];
      for (const d of busy) out.push(derive(best, `district-${d}`, ["screen:district", `district:${d}`]));
      const quiet = DISTRICT_IDS.find((d) => !busy.includes(d));
      if (quiet !== undefined) out.push(derive(best, `district-${quiet}`, ["screen:district", `district:${quiet}`]));
    }
    // Her Mark 4c (item 4): a forced day's case file and map, each lead readable and no FOLLOW on any card, the office's
    // door the way on.
    for (const f of from.filter((x) => x.tags.includes("screen:office") && x.tags.includes(`act:${a.act}`) && x.tags.some((t) => t.startsWith("forced:"))).slice(0, 2))
      out.push(derive(f, "forced-file", ["screen:file", `leads:${f.save.run.leads.length}`]), derive(f, "forced-map", ["screen:map"]));
    const opens = from.filter((f) => f.tags.includes(`act:${a.act}`) && f.tags.includes("turn-start") && f.tags.includes("beat:1"));
    const first = opens.find((f) => (a.opensOn === undefined ? f.tags.includes("day:1") : f.tags.includes(`case:${a.coldOpens[0]}`)));
    if (first !== undefined) out.push(derive(first, "card", ["screen:card"]));
    // Her Mark (BUILD.md K9): the intro's panels 2 and 4 (the desk's carbon and the stove), each with words set on it;
    // then Act 1's card after the last panel (story v3 7.1, ACT ONE · ON ACCOUNT).
    if (first !== undefined && a.act === 1) for (const p of ["freeze", "black", "panel0", "panel1", "panel3", "act"]) out.push(derive(first, `prologue-${p}`, ["screen:prologue", `prologue:${p}`]));
    // Rule 186: the seam into a later act, drawn over its day 1 as it opens (the run there has seen both cutscenes).
    const before = content.acts[content.acts.findIndex((x) => x.act === a.act) - 1];
    const dayOne = a.opensOn === undefined ? first : offices.find((f) => f.tags.includes("day:1"));
    if (dayOne !== undefined && before !== undefined) {
      const scenes = [
        { id: `${before.act}-closing`, n: before.closing?.length ?? 0 },
        { id: `${a.act}-opening`, n: a.opening?.length ?? 0 },
      ];
      for (const c of scenes) for (let n = 0; n < c.n; n++) out.push(derive(dayOne, `cutscene-${c.id}-${n}`, ["screen:cutscene", `cutscene:${c.id}`, `panel:${n}`]));
      out.push(derive(dayOne, "seam-heal", ["screen:heal", "seam:heal"]), derive(dayOne, "seam-act", ["screen:act-card", "seam:act"]));
    }
  }
  // Story v2 K7: the won run's ending, every picture through the cutscene player (`cutscene:ending`, `panel:<n>`,
  // `ending:<picture>`), drawn from a won frame: as played, and with each flag the ending's pictures read toggled, so
  // every picture it can show is drawn (the last image alone, and with Joe, by `joe_put_down`).
  const won = from.find((f) => f.tags.includes("screen:won"));
  const last = content.acts[content.acts.length - 1];
  if (won !== undefined && last?.ending !== undefined) {
    const read = [...new Set(last.ending.flatMap((slot) => slot.flatMap((c) => c.when.flatMap((w) => (w.cond === "flag" ? [w.flag] : [])))))];
    const variants = [{ id: "", flags: won.save.run.flags }, ...read.map((f) => ({ id: `.${f}`, flags: won.save.run.flags.includes(f) ? won.save.run.flags.filter((x) => x !== f) : [...won.save.run.flags, f] }))];
    const seen = new Set<string>();
    for (const v of variants) {
      const save = { ...won.save, run: { ...won.save.run, flags: v.flags } };
      endingPanels(game, save.run).forEach((p, n) => {
        if (seen.has(`${n}:${p.panel}`)) return;
        seen.add(`${n}:${p.panel}`);
        out.push({ ...derive(won, `cutscene-ending-${n}${v.id}`, ["screen:cutscene", "cutscene:ending", `panel:${n}`, `ending:${p.panel.replace(/^panel\./, "")}`]), save });
      });
    }
  }
  // Her Mark 4c (item 5): Down Number Nine's two closes, drawn from the morning after it: as played, and with Walt home
  // toggled (`walt_home`, the flag the close's picture reads), so the stencil shows on both (`close:<picture>`).
  const nine = from.find((f) => f.tags.includes("screen:office") && f.tags.includes("last:down_number_nine"));
  if (nine !== undefined) {
    const walt = "walt_home" as (typeof nine.save.run.flags)[number];
    for (const home of [false, true]) {
      const flags = home ? [...new Set([...nine.save.run.flags, walt])] : nine.save.run.flags.filter((x) => x !== walt);
      out.push({ ...derive(nine, `close-${home ? "walt_home" : "crates"}`, ["screen:close", `close:down_number_nine${home ? ".walt_home" : ""}`]), save: { ...nine.save, run: { ...nine.save.run, flags } } });
    }
  }
  return out;
}

// The report: each target, the frame that covers it.
const report: string[] = [];
let missingNeeded = 0;
const chosenBy = new Map(chosen.map((t) => [frameId(t.where), t]));
for (const t of targets) {
  const by = taken.find((f) => t.test(chosenBy.get(f.id)!));
  if (by === undefined) {
    if (t.need) missingNeeded++;
    report.push(`${t.need ? "MISSING" : "none   "} ${t.name}${t.need ? "" : " (real play showed none)"}`);
  } else report.push(`ok      ${t.name}: ${by.id}`);
}
mkdirSync(CACHE, { recursive: true });
const reportPath = join(CACHE, `frames-${key}.report.txt`);
writeFileSync(reportPath, report.join("\n") + "\n");
const none = report.filter((l) => l.startsWith("none")).length;
console.log(`game:frames: ${taken.length} frames cover ${targets.length - missingNeeded - none} of ${targets.length} items; ${none} items real play never showed; ${missingNeeded} needed items missing (report: ${relative(YARD, reportPath)})`);
for (const l of report.filter((x) => !x.startsWith("ok"))) console.log(`  ${l}`);
if (missingNeeded > 0) {
  console.log("game:frames: FAILED: a tag value the vocabulary names, or a beat of an Act 1 case, has no frame");
  process.exit(1);
}
const places = placeFrames(taken);
console.log(`game:frames: ${places.length} frames of the places between cases drawn from them (screen:map, screen:district, screen:close, screen:file, screen:card, screen:prologue, the seams: screen:cutscene, seam:<beat>, and the ending: cutscene:ending)`);
writeFrames(cached, [...taken, ...places]);
copyFileSync(cached, OUT);
// The record is whole: its rounds, and any left by a record of another state of the game, go.
for (const n of readdirSync(CACHE)) if (/^frames-[0-9a-f]+\.rounds$/.test(n)) dropRounds(join(CACHE, n));
// The cache keeps the last few games' frames (a branch switched back costs nothing), oldest dropped first.
const kept = readdirSync(CACHE).filter((n) => /^frames-[0-9a-f]+\.jsonl$/.test(n)).sort((a, b) => statSync(join(CACHE, b)).mtimeMs - statSync(join(CACHE, a)).mtimeMs);
for (const n of kept.slice(CACHE_KEEP)) for (const f of [n, n.replace(/\.jsonl$/, ".report.txt")]) rmSync(join(CACHE, f), { force: true });
console.log(`game:frames: ok in ${secs()} s: ${OUT}`);
