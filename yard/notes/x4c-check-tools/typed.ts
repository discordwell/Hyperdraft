// X4c check: the second game played through the text game, each action typed by the name the screen lists for it.
// The searching player (t2) picks; its pick is typed as the Actions list names it and parsed back by the text game's own
// parser, so a name the text game cannot read back is found. Every screen (and `show --all`'s deck and piles) and every
// narration line is kept, and three things are counted: each "#uid" a line names, against the card's label as core says
// it (`cardLabel` of the observation's deck); "+" marks; and any "(rule ...)".
//
//   node notes/x4c-check-tools/typed.ts [--game <pack module>] [--runs 1,2] [--fights 1,8,20] [--tiers 1,2,3]
//        [--pieces warmth,dew] [--out FILE] [--hard]
//
// Run from yard/. Writes only --out (the whole text). Prints a summary and exits 1 on a mismatch.

import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Game, GameState, Observation } from "../../packages/core/src/index.ts";
import { cardLabel, newRun, observe, seed, step } from "../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../packages/protocol/src/index.ts";
import { extras } from "../../packages/players/src/screen.ts";
import { encounterState, makeBot, publicModel } from "../../packages/sim/src/index.ts";

const argv = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i === -1 ? undefined : argv[i + 1];
};
const list = (name: string): number[] => (opt(name) ?? "").split(",").filter((x) => x !== "").map(Number);
const packPath = resolve(opt("--game") ?? "games/delve/content/index.ts");
const pack = (await import(pathToFileURL(packPath).href)) as Record<string, unknown>;
const game = pack["game"] as Game;
const fightsMod = (await import(pathToFileURL(resolve(packPath, "../fights.ts")).href)) as { fightId: (n: number) => string };
const kitMod = (await import(pathToFileURL(resolve(packPath, "../kit.ts")).href)) as { KIT: Record<string, string> };
const kinds = (await import(pathToFileURL(resolve(packPath, "../../mechanics/course/kinds.ts")).href)) as { STARTER: readonly string[]; kindId: (k: string) => string };

const text: string[] = [];
const problems: string[] = [];
const counts = { screens: 0, steps: 0, typed: 0, labelled: 0, plus: 0, rule: 0, forged: 0, mends: 0 };
const forged: string[] = [];

/** Every "#uid" in `lines` against the deck's labels; a line naming a card by another label is a problem. */
function holdLabels(obs: Observation, lines: readonly string[], where: string): void {
  const label = new Map<number, string>();
  for (const c of obs.run.deck) label.set(c.uid, cardLabel(c));
  for (const line of lines) {
    for (const m of line.matchAll(/#(\d+)\b/g)) {
      const uid = Number(m[1]);
      const want = label.get(uid);
      // A bare uid in a list ("#3, #1 reach it", the course's own seam line) names no card: only a name before it counts.
      if (want === undefined || !/[A-Za-z)+] $/.test(line.slice(0, m.index))) continue;
      counts.labelled++;
      if (!line.slice(0, m.index).endsWith(`${want} `)) problems.push(`${where}: "#${uid}" is not named "${want}": ${line.trim()}`);
    }
    if (/[A-Za-z)]\+/.test(line)) {
      counts.plus++;
      problems.push(`${where}: a "+" mark: ${line.trim()}`);
    }
    if (/\(rules? [0-9a-z]/i.test(line)) {
      counts.rule++;
      problems.push(`${where}: a rule cited: ${line.trim()}`);
    }
  }
}

/** Plays `state` to the end of its fight (`untilFightEnds`) or of the run, typing t2's picks. */
function play(state: GameState, where: string, untilFightEnds: boolean): GameState {
  const bot = makeBot(game, { bot: "t2" });
  bot.reset();
  let s = state;
  for (let i = 0; i < 6000; i++) {
    if (s.screen.screen === "over") return s;
    if (untilFightEnds && s.screen.screen !== "encounter") return s;
    const obs = observe(game, s);
    const named = actionNames(obs);
    const screen = renderObservation(obs);
    const all = extras(game, s);
    counts.screens++;
    text.push(`== ${where} step ${i}`, screen, all);
    holdLabels(obs, [...screen.split("\n"), ...all.split("\n")], `${where} step ${i}`);
    const key = bot.decide(obs, publicModel(game, s)).key;
    // Typed by its name, as a person reads it off the Actions list; a row the list does not name (the course lists one
    // card a row) is typed in the form the screen gives, "endTurn:<card>@<block>,...".
    const listed = named.find((n) => n.legal.key === key);
    const typed = listed?.name ?? key;
    const pick = { name: typed };
    const parsed = parseCommand(typed, named, obs);
    counts.typed++;
    if (!parsed.ok) throw new Error(`${where} step ${i}: "${typed}" does not parse: ${parsed.error}`);
    if (parsed.legal.key !== key) problems.push(`${where} step ${i}: "${typed}" parses as ${parsed.legal.key}, not ${key}`);
    const action = parsed.legal.action;
    const r = step(game, s, action, { events: true });
    if (!r.ok) throw new Error(`${where}: ${key} rejected: ${r.rejected.reason}`);
    counts.steps++;
    const after = observe(game, r.state);
    const told = narrate(r.events, obs, after);
    text.push(`> ${pick.name}`, ...told.map((l) => `> ${l}`));
    holdLabels(after, told, `${where} step ${i} narration`);
    if (key.startsWith("mech:")) {
      counts.forged++;
      forged.push(`${where}: ${pick.name} -> ${told.join(" | ")}`);
    }
    counts.mends += told.filter((l) => / mends \d+, to \d+\./.test(l)).length;
    s = r.state;
  }
  throw new Error(`${where}: no end in 6000 steps`);
}

const results: string[] = [];
const difficulty = argv.includes("--hard") ? "hard" : "regular";
for (const n of list("--runs")) {
  const end = play(newRun(game, { seed: seed(n), difficulty }), `run ${n}`, false);
  results.push(`run ${n}: ${end.screen.screen === "over" ? end.screen.result : end.screen.screen}, act ${end.run.act}, day ${end.run.day}, hp ${end.run.hp}`);
}
const tiers = list("--tiers");
const pieces = (opt("--pieces") ?? "").split(",").filter((x) => x !== "");
for (const [i, n] of list("--fights").entries()) {
  // The starter, each card at slate (tier 1) or at the tier --tiers gives it in turn, so raised cards are in every hand.
  const deck = kinds.STARTER.map((k, j) => ({ card: kinds.kindId(k) as never, upgraded: true, tier: tiers.length === 0 ? 1 : tiers[(i + j) % tiers.length]! }));
  const s0 = encounterState(game, { caseId: fightsMod.fightId(n) as never, difficulty, soured: false, deck, relics: [], flags: pieces.map((p) => kitMod.KIT[p] as never), hp: 70 }, 100 + n);
  const end = play(s0, `fight ${n}`, true);
  results.push(`fight ${n}: ${end.run.lastEncounter?.result ?? end.screen.screen}, hp ${end.run.hp}`);
}

const out = opt("--out");
if (out !== undefined) writeFileSync(out, `${text.join("\n")}\n`);
console.log(results.join("\n"));
console.log(JSON.stringify(counts));
for (const f of forged.slice(0, 12)) console.log(`forge: ${f}`);
// Problems by kind, each with a few distinct lines.
const kinds2 = new Map<string, Set<string>>();
for (const p of problems) {
  const line = p.replace(/^[^:]*: /, "");
  const kind = /\(rule course\.width\)/.test(line) ? "the course's own refusal names a rule id (rule course.width)" : line.startsWith("a rule cited") ? "a rule number cited" : line.startsWith("a \"+\"") ? "a + mark" : line.includes("is not named") ? "a card named otherwise than its label" : "other";
  if (!kinds2.has(kind)) kinds2.set(kind, new Set());
  kinds2.get(kind)!.add(line);
}
console.log(`problems: ${problems.length}`);
for (const [k, v] of kinds2) {
  console.log(`  ${k}: ${v.size} distinct`);
  for (const l of [...v].slice(0, 6)) console.log(`    ${l.slice(0, 220)}`);
}
process.exitCode = problems.length === 0 ? 0 : 1;
