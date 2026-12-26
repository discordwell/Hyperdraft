// Finds the decks worth going for in a game, by playing: many sets of a few cards that belong together, each forced on whole
// runs of the same dev starts; the better ones on more starts, the last few on many. The best three that differ go into
// players/plans/GAME.json, and `--draft plans` of bin/play-build.ts builds its deck by them.
//
//   node packages/sim/bin/find-plans.ts --game ID (--commit SHA | --tree) --player P --sets FILE --out DIR [...]
//
//   --player P --route R --habits H --turned T   the player the sets are forced on, as play-build takes it
//   --sets FILE      sets somebody wrote who read the cards: [{"name", "cards": {"id": 2, ...}, "relics": [ids], "out": [ids], "better": [ids]}]
//   --rows FILE,...  rows of play-build: what their winning runs held is made into sets too, --winners N of them (default 6)
//   --made N         so many sets made out of what the cards' words want and give (genre.ts), best first (default 6)
//   --runs 6,16,40   starts a set plays in each round; --keep 14,6 how many sets go on after each but the last
//   --change N       after each round but the last, so many new sets: one of the best with one card changed (default 6); and after
//                    the first the best N as they are, but the cards outside them, where they were passed, chosen by trials, and with no start card put out;
//                    the best together with each of the next two; and the twelve cards that went with the runs that came farthest
//   --others HOW     who chooses the cards outside a set that does not say: own, the player as it would, trials, by trial fights;
//                    without it they are passed
//   --beside FLAGS   beside the sets, the player with these flags of play-build on the same starts ("--draft trials")
//   --from K         K dev starts in (default 0); --at-once N runs at once (default: the machine's worker slots)
//   --only-round N   stop after round N, to look; the same command goes on from there
//   --write          put the best three into players/plans/GAME.json
//
// How many cards a set names hangs on the game's pool, for a run is offered some fifty: of Santa Claude's 74 a set of six brings
// a run three or four by the third act, of Pelagic's 157 two, and such a deck is the player's own. There a set names ten or more,
// and the cards outside it are the player's to choose (--others own). And what wins a dozen starts of sixteen is still a guess:
// the best three of 29 sets won 42 of 48 where they were found, and 60 of 79 on new starts, the player without them 63 (2026-12-25).
//
// A set is judged by how far its runs came (plans.ts `cameTo`): a few starts tell too little by wins alone. Rows stay in DIR,
// one file for every four starts of a set, so the same command goes on where it was stopped. A file is known by the cards, the
// player and the build it was played with as well as by the set's name, so another search may write into the same DIR.

import { type ChildProcess, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import type { CardId, Game } from "@yard/core";
import { keptBuild, treeBuild } from "../../../harness/run/build-cache.ts";
import { capacity } from "../../lock/src/index.ts";
import { atEnd } from "../../tmp/src/index.ts";
import type { Faces } from "../src/faces.ts";
import type { KitRow } from "../src/kit-row.ts";
import { readRows } from "../src/kit-row.ts";
import { layKit } from "../src/kit.ts";
import type { Plan, Plans, Proven } from "../src/plans.ts";
import { PLANS_DIR, alike, cameTo, forcing } from "../src/plans.ts";
import { strongestOf } from "../src/strongest.ts";

const YARD = resolve(import.meta.dirname, "../../..");
const REPO = dirname(YARD);
const PLAY = join(YARD, "packages/sim/bin/play-build.ts");
/** Starts in one file of rows, and one process. */
const EACH = 4;

/** A flag and its value as one word, for a value that begins with a dash itself ("--player" "--bot t2", "--beside" "--draft trials"). */
const joined = (argv: readonly string[]): string[] => argv.flatMap((x, i) => (["--player", "--beside"].includes(argv[i - 1] ?? "") ? [] : ["--player", "--beside"].includes(x) ? [`${x}=${argv[i + 1] ?? ""}`] : [x]));
const { values: v } = parseArgs({
  args: joined(process.argv.slice(2)),
  options: {
    game: { type: "string" }, commit: { type: "string" }, tree: { type: "boolean" }, player: { type: "string" }, route: { type: "string" }, habits: { type: "string" }, turned: { type: "string" },
    sets: { type: "string" }, rows: { type: "string" }, made: { type: "string", default: "6" }, winners: { type: "string", default: "6" }, runs: { type: "string", default: "6,16,40" }, keep: { type: "string", default: "14,6" },
    change: { type: "string", default: "6" }, beside: { type: "string" }, others: { type: "string" }, from: { type: "string", default: "0" }, "at-once": { type: "string" }, "only-round": { type: "string" },
    out: { type: "string" }, write: { type: "boolean" },
  },
});
if (v.game === undefined || v.player === undefined || v.sets === undefined || v.out === undefined || (v.commit === undefined) === (v.tree !== true)) {
  console.error("--game, --commit or --tree, --player, --sets and --out are needed; the flags are listed at the top of packages/sim/bin/find-plans.ts");
  process.exit(2);
}
const { game: id, player } = { game: v.game, player: v.player };
const out = resolve(v.out), from = Number(v.from), rounds = v.runs.split(",").map(Number), keep = v.keep.split(",").map(Number);
const AT_ONCE = v["at-once"] === undefined ? capacity() : Number(v["at-once"]);
mkdirSync(out, { recursive: true });

// ---- the game, as the build has it -----------------------------------------------------------------------------------

const build = ((): { readonly commit: string; readonly yard: string; readonly kit: string } => {
  if (v.tree === true) return { commit: treeBuild(REPO), yard: YARD, kit: join(YARD, "packages/sim/src") };
  const kept = keptBuild({ repo: REPO, commit: v.commit!, yard: YARD });
  if ("why" in kept) throw new Error(kept.why);
  return { ...kept, kit: layKit(kept.yard) };
})();
const { pack } = JSON.parse(readFileSync(join(build.yard, "games", id, "game.json"), "utf8")) as { readonly pack: { readonly module: string; readonly export: string } };
const game = ((await import(pathToFileURL(join(build.yard, "..", pack.module)).href)) as Record<string, Game>)[pack.export]!;
const { Faces: ItsFaces } = (await import(pathToFileURL(join(build.kit, "faces.ts")).href)) as { Faces: new (game: Game) => Faces };
const faces = new ItsFaces(game);
const starters = new Set<string>(game.content.starterDeck);
/** The start cards a deck begins with more than one of: those that go out where no set says otherwise. */
const plain = [...starters].filter((c) => game.content.starterDeck.filter((x) => x === c).length > 1);
const offered = Object.values(game.content.cards).filter((c) => c.type !== "junk" && !starters.has(c.id) && ["common", "uncommon", "rare"].includes(c.rarity));
/** What a deck holds beside its start cards, by card id. */
const picked = (deck: readonly string[]): string[] => deck.map((c) => c.replace(/\+*$/, "")).filter((c) => offered.some((o) => o.id === c));
/** How many of a card a set the finder makes asks for: two of a common one, which comes often enough. */
const often = (c: string): number => (game.content.cards[c as CardId]!.rarity === "common" ? 2 : 1);
const looks = (c: string): number => faces.of({ card: c as CardId, tier: 0 }).looks;

// ---- the sets ----------------------------------------------------------------------------------------------------------

type Set_ = Plan & { readonly by: string };
/** Who chooses the cards outside a set that does not say (`others`). */
const OTHERS = v.others === "own" || v.others === "trials" ? v.others : undefined;
if (v.others !== undefined && OTHERS === undefined) throw new Error(`--others takes own or trials, not ${v.others}`);
const asSet = (name: string, by: string, cards: Readonly<Record<string, number>>, p: Partial<Plan> = {}): Set_ => ({ name, by, cards, out: p.out ?? plain, better: p.better ?? Object.keys(cards), ...(p.relics === undefined ? {} : { relics: p.relics }), ...("others" in p ? { others: p.others } : OTHERS === undefined ? {} : { others: OTHERS }) });
const same = (a: Plan, b: Plan): boolean => alike(a, b) === 1 && a.others === b.others && a.out.join() === b.out.join() && (a.relics ?? []).join() === (b.relics ?? []).join();

function written(): Set_[] {
  const its = JSON.parse(readFileSync(v.sets!, "utf8")) as (Partial<Plan> & { readonly name: string; readonly cards: Plan["cards"] })[];
  for (const p of its) for (const c of [...Object.keys(p.cards), ...(p.out ?? []), ...(p.better ?? [])]) if (!Object.hasOwn(game.content.cards, c)) throw new Error(`${p.name}: this build has no card ${c}`);
  for (const p of its) for (const r of p.relics ?? []) if (!Object.hasOwn(game.content.relics, r)) throw new Error(`${p.name}: this build has no relic ${r}`);
  return its.map((p) => asSet(p.name, "hand", p.cards, p));
}

/** For each thing the cards' words name, up to three that want it and the best that give it, eight in all: of a set of five a run gets two in time. */
function byWords(n: number): Set_[] {
  const reads = offered.map((c) => ({ id: c.id as string, common: c.rarity === "common", ...faces.reading.of(faces.of({ card: c.id, tier: 0 })) }));
  return faces.reading.themes.flatMap((t) => {
    const by = (side: "wants" | "gives") => reads.filter((r) => r[side].has(t)).sort((a, b) => looks(b.id) - looks(a.id));
    const wants = by("wants").slice(0, 3), gives = by("gives").filter((g) => !wants.includes(g)).slice(0, 8 - wants.length), all = [...wants, ...gives];
    return wants.length === 0 || all.length < 4 ? [] : [{ weight: t.weight, set: asSet(`words-${t.name.replace(/\W+/g, "-")}`, "words", Object.fromEntries(all.map((c) => [c.id, c.common ? 2 : 1]))) }];
  }).sort((a, b) => b.weight - a.weight).slice(0, n).map((x) => x.set);
}

/** Of winning runs, the picked cards that winners held more often than the others, no more than six of each; and of these sets the `n` whose cards did so most, no two alike by half. */
function byWinners(rows: readonly KitRow[], n: number): Set_[] {
  const held = (r: KitRow): string[] => picked(r.deck);
  const share = (rs: readonly KitRow[], c: string): number => (rs.filter((r) => held(r).includes(c)).length + 0.5) / (rs.length + 1);
  const won = rows.filter((r) => r.result === "won"), lost = rows.filter((r) => r.result === "lost");
  const more = new Map(offered.map((c) => [c.id as string, Math.log(share(won, c.id) / share(lost, c.id))]));
  const all = won.map((r) => {
    const its = [...new Set(held(r))].sort((a, b) => more.get(b)! - more.get(a)!).slice(0, 6);
    return { set: asSet(`winner-${r.seed}`, "winners", Object.fromEntries(its.map((c) => [c, Math.min(2, held(r).filter((x) => x === c).length)]))), more: mean(its.map((c) => more.get(c)!)) };
  }).sort((a, b) => b.more - a.more).map((x) => x.set);
  const made: Set_[] = [];
  for (const s of all) if (made.length < n && !made.some((m) => alike(m, s) >= 0.5)) made.push(s);
  return made;
}

/** The best sets with one card changed: out goes the card whose sets did worst on the mean, in comes one whose sets did best. */
function changed(ranked: readonly Judged[], n: number): Set_[] {
  const middle = mean(ranked.map((r) => r.acts)), by = new Map<string, number>();
  for (const c of new Set(ranked.flatMap((r) => Object.keys(r.set.cards)))) {
    const its = ranked.filter((r) => c in r.set.cards).map((r) => r.acts - middle);
    by.set(c, its.reduce((a, b) => a + b, 0) / (its.length + 1));
  }
  const best = [...by].sort((a, b) => b[1] - a[1]).map(([c]) => c), of = ranked.filter((r) => Object.keys(r.set.cards).length > 0), made: Set_[] = [];
  for (let k = 0; of.length > 0 && made.length < n && k < 3 * n; k++) {
    const { set } = of[k % Math.min(3, of.length)]!, turn = Math.floor(k / 3);
    const mine = Object.keys(set.cards).sort((a, b) => by.get(a)! - by.get(b)!), gone = mine[turn % 2]!, comes = best.filter((c) => !(c in set.cards))[Math.floor(turn / 2)];
    if (comes === undefined) break;
    const cards = Object.fromEntries(Object.entries(set.cards).map(([c, m]) => (c === gone ? [comes, often(comes)] : [c, m])));
    const its = asSet(`${set.name}~${gone}-${comes}`, `change of ${set.name}`, cards, { ...set, better: [...set.better.filter((c) => c !== gone), comes] });
    if (![...ranked.map((r) => r.set), ...made].some((s) => same(s, its))) made.push(its);
  }
  return made;
}

/** The best sets as they are, but for what is done beside their cards. */
const varied = (ranked: readonly Judged[], n: number): Set_[] => ranked.slice(0, n).flatMap(({ set }) => [...(set.others === undefined ? [asSet(`${set.name}+trials`, `${set.name}, others by trials`, set.cards, { ...set, others: "trials" })] : []), asSet(`${set.name}+start`, `${set.name}, no start card out`, set.cards, { ...set, out: [] })]);

/**
 * One set of the twelve cards that went with runs that came far, whichever set they were played by, and the best set
 * together with each of the two after it. A set of six brings a run two of its cards by the second act; a longer one, more.
 */
function longer(ranked: readonly Judged[], runs: number): Set_[] {
  const rows = ranked.flatMap((r) => its(r.set, runs)), by = new Map<string, number>();
  for (const act of new Set(rows.flatMap((r) => r.fights.map((f) => f.act)))) {
    if (act === 1) continue;
    const at = rows.flatMap((r) => { const f = r.fights.find((x) => x.act === act); return f?.held === undefined ? [] : [{ seed: r.seed, came: cameTo(r), cards: new Set(picked(f.held.deck)) }]; });
    const start = new Map([...new Set(at.map((r) => r.seed))].map((s) => [s, mean(at.filter((r) => r.seed === s).map((r) => r.came))]));
    for (const c of new Set(at.flatMap((r) => [...r.cards]))) {
      const more = at.filter((r) => r.cards.has(c)).map((r) => r.came - start.get(r.seed)!);
      by.set(c, (by.get(c) ?? 0) + more.reduce((a, b) => a + b, 0) / (more.length + 8));
    }
  }
  const best = [...by].filter(([, x]) => x > 0).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([c]) => c);
  const [first, ...next] = ranked.map((r) => r.set).filter((s) => Object.keys(s.cards).length > 0 && s.name.indexOf("+") < 0);
  const joinedBy = (a: Set_, b: Set_): Set_ => asSet(`${a.name}_${b.name}`, `${a.name} with ${b.name}`, Object.fromEntries([...new Set([...Object.keys(a.cards), ...Object.keys(b.cards)])].map((c) => [c, Math.max(a.cards[c] ?? 0, b.cards[c] ?? 0)])), { out: a.out, better: [...new Set([...a.better, ...b.better])], ...(a.relics === undefined && b.relics === undefined ? {} : { relics: [...new Set([...(a.relics ?? []), ...(b.relics ?? [])])] }) });
  return [...(best.length < 6 ? [] : [asSet("far", "in runs that came far", Object.fromEntries(best.map((c) => [c, often(c)])))]), ...(first === undefined ? [] : next.slice(0, 2).map((s) => joinedBy(first, s)))];
}

// ---- playing -----------------------------------------------------------------------------------------------------------

type Judged = { readonly set: Set_; readonly runs: number; readonly won: number; readonly acts: number; readonly deck: number; readonly seconds: number };
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
/** The player of a set's runs, as play-build takes it. */
const flagsOf = (set: Set_): string[] => ["--player", player, ...(v.route === undefined ? [] : ["--route", v.route]), ...(v.habits === undefined ? [] : ["--habits", v.habits]),
  ...(set.by === "beside" ? [...v.beside!.split(/\s+/), ...(v.turned === undefined ? [] : ["--turned", v.turned])] : ["--draft", set.others ?? "own", "--turned", [...(v.turned === undefined ? [] : [v.turned]), forcing(set)].join("; ")])];
/** What the bare "strongest" stands for hangs on what players/strongest.json says of the game. */
const table = /^strongest\b/.test(player.trim()) ? strongestOf(YARD, id) : null;
const playedBy = (set: Set_): string => createHash("sha256").update(JSON.stringify([build.commit, flagsOf(set), table])).digest("hex").slice(0, 8);
const fileOf = (set: Set_, at: number): string => join(out, `${set.name}.${playedBy(set)}.${at}.jsonl`);
const its = (set: Set_, runs: number): KitRow[] => Array.from({ length: Math.ceil(runs / EACH) }, (_, i) => fileOf(set, from + i * EACH)).flatMap((f) => (existsSync(f) ? readRows(readFileSync(f, "utf8")) : [])).slice(0, runs);

function judged(set: Set_, runs: number): Judged {
  const rows = its(set, runs);
  return { set, runs: rows.length, won: rows.filter((r) => r.result === "won").length, acts: mean(rows.map(cameTo)), deck: mean(rows.map((r) => r.deck.length)), seconds: mean(rows.map((r) => r.seconds)) };
}

/** They end with this command: one stopped halfway and begun again would else play each run twice, side by side (2026-12-25). */
const playing = new Set<ChildProcess>();
atEnd(() => { for (const c of playing) c.kill(); });

/** One file's runs, by a process of its own; what it says goes to DIR/said.log only where it fails. */
function playOne(set: Set_, at: number, n: number): Promise<void> {
  const flags = [PLAY, "--game", id, ...(v.tree === true ? ["--tree"] : ["--commit", v.commit!]), ...flagsOf(set), "--seeds", "dev", "--from", String(at), "--runs", String(n), "--workers", "1", "--limit", "300", "--out", fileOf(set, at)];
  return new Promise((done) => {
    const child = spawn(process.execPath, flags, { cwd: YARD, stdio: ["ignore", "pipe", "pipe"] });
    playing.add(child);
    let said = "";
    for (const s of [child.stdout, child.stderr]) s.on("data", (b: Buffer) => void (said = `${said}${b.toString("utf8")}`.slice(-2000)));
    child.on("exit", (code) => {
      playing.delete(child);
      if (code !== 0) console.error(`${set.name} from ${at}: ${said.trim().split("\n").slice(-2).join(" ")}`);
      done();
    });
  });
}

async function play(sets: readonly Set_[], runs: number): Promise<Judged[]> {
  // Every set's first starts before any set's later ones, so that a look at the files while it runs compares like with like.
  const jobs = Array.from({ length: Math.ceil(runs / EACH) }, (_, i) => sets.map((set) => ({ set, at: from + i * EACH, n: Math.min(EACH, runs - i * EACH) }))).flat()
    .filter(({ set, at, n }) => !existsSync(fileOf(set, at)) || readRows(readFileSync(fileOf(set, at), "utf8")).length < n);
  const here = readdirSync(out), other = jobs.filter(({ set, at }) => here.some((f) => f.startsWith(`${set.name}.`) && f.endsWith(`.${at}.jsonl`) && f !== basename(fileOf(set, at))));
  if (other.length > 0) console.log(`${other.length} files of these sets' starts in ${out} are of other cards, another player or another build: they are left, and the starts are played anew`);
  await Promise.all(Array.from({ length: Math.min(AT_ONCE, jobs.length) }, async () => { for (let j = jobs.shift(); j !== undefined; j = jobs.shift()) await playOne(j.set, j.at, j.n); }));
  return sets.map((set) => judged(set, runs)).sort((a, b) => b.acts - a.acts || b.won - a.won);
}

function show(round: number, ranked: readonly Judged[]): void {
  const lines = ranked.map((r) => `${r.set.name.padEnd(34)} ${String(r.won).padStart(2)} of ${String(r.runs).padStart(2)} won, acts ${r.acts.toFixed(2)}, deck ${r.deck.toFixed(1)}, ${r.seconds.toFixed(0)} s  ${r.set.by}: ${Object.entries(r.set.cards).map(([c, n]) => (n === 1 ? c : `${c} x${n}`)).join(", ")}`);
  const text = `round ${round}, ${rounds[round - 1]} starts from dev ${from}, ${id} ${v.commit ?? "this tree"}, ${player}\n${lines.join("\n")}\n`;
  console.log(text);
  writeFileSync(join(out, `round-${round}.txt`), text);
}

// ---- the rounds --------------------------------------------------------------------------------------------------------

const seen = (v.rows ?? "").split(",").filter((f) => f !== "").flatMap((f) => readRows(readFileSync(f, "utf8")));
let sets: Set_[] = [...written(), ...byWords(Number(v.made)), ...byWinners(seen, Number(v.winners))];
sets = sets.filter((s, i) => !sets.slice(0, i).some((x) => x.name === s.name || same(x, s)));
const beside = v.beside === undefined ? null : asSet("beside", "beside", {});
let last: Judged[] = [];
for (const [i, runs] of rounds.entries()) {
  last = (await play(beside === null ? sets : [beside, ...sets], runs)).filter((r) => r.set !== beside);
  if (i < rounds.length - 1) last = [...last, ...(await play([...changed(last, Number(v.change)), ...(i === 0 && Number(v.change) > 0 ? [...varied(last, Number(v.change)), ...longer(last, runs)] : [])], runs))].sort((a, b) => b.acts - a.acts || b.won - a.won);
  show(i + 1, beside === null ? last : [...last, judged(beside, runs)]);
  if (Number(v["only-round"]) === i + 1) process.exit(0);
  // One set told two ways that came to the same runs is one to go on with: no start card named to go out, where the player puts those out by itself.
  const came = (r: Judged): string => JSON.stringify(its(r.set, runs).map((x) => [x.seed, x.result, x.deck]));
  if (i < rounds.length - 1) sets = last.filter((r, k) => !last.slice(0, k).some((x) => alike(x.set, r.set) === 1 && came(x) === came(r))).slice(0, keep[i] ?? 6).map((r) => r.set);
}

const best: Judged[] = [];
// Trials take twice the seconds, so a set goes by them only where it won more by them than without.
const cheaper = (r: Judged): Judged => last.find((x) => alike(x.set, r.set) === 1 && x.set.others !== "trials" && x.set.out.join() === r.set.out.join() && x.won >= r.won) ?? r;
for (const r of last) if (best.length < 3 && !best.some((b) => alike(b.set, r.set) >= 0.5)) best.push(cheaper(r));
const kept: Plans = { v: 1, game: id, plans: best.map(({ set, runs, won, acts }): Proven => ({ name: set.name, cards: set.cards, ...(set.relics === undefined ? {} : { relics: set.relics }), out: set.out, better: set.better, ...(set.others === undefined ? {} : { others: set.others }), build: build.commit, player: [player, ...(v.route === undefined ? [] : [`--route ${v.route}`]), ...(v.habits === undefined ? [] : [`--habits ${v.habits}`]), ...(v.turned === undefined ? [] : [`--turned ${v.turned}`])].join(" "), runs, won, acts: Math.round(acts * 100) / 100 })) };
const file = v.write === true ? join(YARD, PLANS_DIR, `${id}.json`) : join(out, "plans.json");
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, `${JSON.stringify(kept, null, 2)}\n`);
console.log(`the best three that differ are in ${file}`);
