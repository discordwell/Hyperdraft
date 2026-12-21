// Method probe 1 (take/method.md section 8; branch probe/take-or-skip, 2026-12-21; scratch, never merged): do Pelagic's
// trials show a build to commit to? Plays given decks on one fixed trial set: the shipped expert's run on a dev seed is
// played to the start of an act, and there each deck replaces the run's deck (Silt kept, relics cleared, the button
// pressed by the module's own act) and plays every trial of the act's set on K paired samples with U2's cheap pilot.
// One JSON line per deck, sample and trial. Resumable by (deck, k).
//
//   node probes-take/bench.ts OUT.jsonl --k 16 [--from 0] [--act 2] [--seed-index 0] [--decks a,b,...] [--roles plain,hard,boss,ready] -- <sim flags>
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import type { CardId, GameState } from "../packages/core/src/index.ts";
import { cloneState, createCard, gainPlace, legalAction, newRun, observe, seed, step } from "../packages/core/src/index.ts";
import * as sim from "../packages/sim/src/index.ts";
import { routeDecks, STARTER_SPELLS } from "../games/pelagic/players/decks.ts";
import { idOf } from "../games/pelagic/mechanics/fall/data.ts";
import { buttonAnswer } from "../games/pelagic/mechanics/fall/button.ts";
import { runTrials, t2Pilot, trialSet, trialsOf } from "./trials-port.ts";

const argv = process.argv.slice(2);
const out = argv[0]!;
const dash = argv.indexOf("--");
const own = argv.slice(1, dash);
const opt = (name: string, d: string): string => { const i = own.indexOf(`--${name}`); return i < 0 ? d : own[i + 1]!; };
const K = Number(opt("k", "16"));
const k0 = Number(opt("from", "0"));
const act = Number(opt("act", "2"));
const seedIndex = Number(opt("seed-index", "0"));
const roles = new Set(opt("roles", "plain,hard,boss,ready").split(","));
const flags = sim.parseFlags(["--game", "pelagic", ...argv.slice(dash + 1)]);
const game = sim.applyOverrides(await sim.loadGame(flags.game), flags.overrides);
// `--pilot expert`: the trials' fights are played by the sim bot the flags name (the shipped expert with
// --bot t2 --boss-c3 4,6,4) in place of U2's cheap pilot, to check whether the cheap pilot hides a build.
const pilot = own.includes("--pilot") && opt("pilot", "cheap") === "expert" ? { key: "expert", bot: sim.makeBot(game, flags.spec) } : t2Pilot(game, sim.botOptions(flags.spec));

// ---- the decks ----------------------------------------------------------------------------------------------------------
const spells = STARTER_SPELLS.map(idOf);
const SHOAL = ["lanternfish", "hatchetfish", "krill", "spawning_run", "little_fry", "firefly_squid"];
const GULP = ["sea_cucumber", "brittle_star", "basket_star"];
const cyc = (xs: string[], n: number): string[] => Array.from({ length: n }, (_, i) => xs[i % xs.length]!);
const DECKS: Record<string, string[]> = {};
for (const n of [0, 1, 2, 3, 4, 6]) {
  DECKS[`S${n}`] = [...spells, ...cyc(SHOAL, n)];
  DECKS[`S${n}+shark`] = [...spells, ...cyc(SHOAL, n), "lantern_shark"];
  DECKS[`G${n}`] = [...spells, ...cyc(GULP, n)];
  DECKS[`G${n}+eel`] = [...spells, ...cyc(GULP, n), "pelican_eel"];
}
for (const r of ["shoal", "gorge"] as const) for (const [name, d] of Object.entries(routeDecks(r))) DECKS[`R:${name}`] = d.cards.map(idOf).filter((c) => !c.startsWith("source_"));
const names = opt("decks", Object.keys(DECKS).join(",")).split(",");
// Probe C's decks: "X" is the run's own deck at the state (its spells, Silt included; basics by the button), "X+bN"
// adds N more Silt (a blank: a draw that does nothing). The run's relics stay. PELAGIC_PROBE_SOURCES shifts the button.
const stateDeck = own.includes("--state-deck");

// ---- the state: the expert's run on the seed, at the act's start --------------------------------------------------------
const sd = sim.seedsOf(flags.pool, 1, seedIndex)[0]!;
const bot = sim.makeBot(game, flags.spec);
let base = newRun(game, { seed: seed(sd), difficulty: flags.difficulty });
for (let i = 0; i < 20_000; i++) {
  if (base.run.act === act && base.screen.screen === "board") break;
  if (base.screen.screen === "over") throw new Error(`run ${sd} ended before act ${act}`);
  const legal = legalAction(game, base, bot.decide(observe(game, base), sim.publicModel(game, base)).key)!;
  const r = step(game, base, legal.action, { events: false });
  if (!r.ok) throw new Error("rejected");
  base = r.state;
}
const set = trialSet(game, base);
const trials = set.trials.filter((t) => roles.has(t.role));
process.stderr.write(`seed ${sd} act ${base.run.act} day ${base.run.day}; relics held ${base.run.relics.join(",")}${own.includes("--state-deck") ? " (kept)" : " (cleared)"}; deck ${Object.values(base.run.deck).map((c) => c.card).sort().join(",")}; trials ${trials.map((t) => `${t.role}:${t.caseId}`).join(" ")}\n`);
const t = trialsOf(game, { ...set, trials }, pilot, { cache: null });

/** The run with `cards` (and Silt) as its whole deck, no relics, and the button pressed by the module's own act. */
function withDeck(cards: string[]): GameState {
  const s = cloneState(base);
  s.run.deck = {};
  s.run.relics = [];
  const place = gainPlace(s);
  for (const c of [...cards, game.content.hardJunk]) createCard(s.run, c as CardId, 0, "run", place);
  return pressed(s);
}

/** The run's own deck and relics, with `blanks` more Silt, and the button pressed (under any shift). */
function ownDeck(blanks: number): GameState {
  const s = cloneState(base);
  const place = gainPlace(s);
  for (let i = 0; i < blanks; i++) createCard(s.run, game.content.hardJunk, 0, "run", place);
  return pressed(s);
}

function pressed(s: GameState): GameState {
  const press = observe(game, s).legal.find((l: any) => l.key === "mech:fall:button");
  if (press === undefined) return s;
  const r = step(game, s, press.action, { events: false });
  if (!r.ok) throw new Error("button rejected");
  return r.state;
}

const done = new Set<string>();
if (existsSync(out)) for (const l of readFileSync(out, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); done.add(`${r.deck}|${r.k}`); }
for (let k = k0; k < K; k++) {
  for (const name of names) {
    if (done.has(`${name}|${k}`)) continue;
    const s = stateDeck ? ownDeck(Number(/^X(?:\+b(\d+))?$/.exec(name)?.[1] ?? 0)) : withDeck(DECKS[name]!);
    const cards = Object.values(s.run.deck).map((c) => c.card as string);
    const a = buttonAnswer(game, Object.values(s.run.deck).map((c) => ({ card: c.card })));
    const N = cards.length;
    const t0 = performance.now();
    const rs = runTrials(t, s, null, k);
    const secs = (performance.now() - t0) / 1000;
    const lines = rs.map((r, i) => JSON.stringify({ deck: name, shift: Number(process.env["PELAGIC_PROBE_SOURCES"] ?? 0) || 0, act, seed: sd, k, role: trials[i]!.role, case: trials[i]!.caseId, end: r.end, hpLost: r.hpLost, maxHp: r.maxHp, foesLeft: (r as any).foesLeft ?? 0, turns: r.turns, plays: r.plays, N, sources: a.sources, cards, secs }));
    appendFileSync(out, lines.join("\n") + "\n");
    process.stderr.write(`${name} k${k}: ${rs.map((r) => (r.end === "won" ? `${r.hpLost}` : r.end)).join(" ")} (${secs.toFixed(1)} s)\n`);
  }
}
