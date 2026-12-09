// Records the run protocol/test/hand-run.test.ts replays: a whole Regular run
// on a seed up to Act 2's cold open, as the action names a player types
// (protocol's actionNames), one a line. A T2 plays it, steered so the run meets every situation the test
// reads: the Regular elite it can win when open (its relic chosen of two, rule
// 100 as the maintainer's ruling 23 made it; the Peacoat's Two Swings), studies
// once from day 5 when the board allows it (rule 109), plays one Both card
// or Inside Job, takes Inside Job or Smoking Gun when a card reward offers
// one, and takes Late Hours when a boss relic choice offers it. Each seed
// tried prints which checks its run meets; the first that meets them all is
// written. Rerun it when a change to the rules moves the seeds' deals.
//
//   node packages/sim/bin/record-hand-run.ts [fromSeed=1] [count=1] [out=content-noir/test/verify-4a/hand-run-seed<seed>.txt] [--game ID]
//
// The steering names the first game's cards, relics and elite, and the default out is its test's file: another --game
// plays its own run and needs an out of its own.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { CardUid, GameState, LegalAction, Observation } from "@yard/core";
import { DEFAULT_GAME, gameArg, legalAction, newRun, observe, seed, step, withoutGame } from "@yard/core";
import { actionNames, narrate, renderObservation } from "@yard/protocol";
import { BOT_DEFAULTS, SearchBot, gameRefOf, loadGame, manifestOf, publicModel } from "../src/index.ts";

const manifest = manifestOf(gameArg(process.argv.slice(2)));
const game = await loadGame(gameRefOf(manifest));
const [fromS = "1", countS = "1", outArg] = withoutGame(process.argv.slice(2));
if (outArg === undefined && manifest.id !== DEFAULT_GAME) throw new Error(`record-hand-run: the default out is ${DEFAULT_GAME}'s test file; give ${manifest.id}'s run an out of its own (the third argument)`);
// Big Sal's lead is left out (encounter v2 B1, 2026-12-04): today's T2 will not fill Talk terms, whose on-fill calls Sal,
// and stalls in his office until it dies, so a run steered there is never won. Put it back once the bots learn the model.
const ELITES = ["a1_10_twelve_dollars_and_a_watch"];
const BOTH_SOURCES = ["inside_job", "smoking_gun"];

type Steer = { studied: boolean; bothPlayed: boolean };

function isBoth(state: GameState, uid: CardUid): boolean {
  const c = state.run.deck[uid];
  const def = c === undefined ? undefined : game.content.cards[c.card];
  if (c === undefined || def === undefined || def.type === "junk") return false;
  return (c.tier > 0 ? def.upgraded : def.base).keywords.includes("both") || c.card === "inside_job";
}

function steer(obs: Observation, state: GameState, s: Steer): LegalAction | undefined {
  const legal = obs.legal;
  const v = obs.screen;
  if (v.view === "encounter" && !s.bothPlayed) {
    const both = legal.find((l) => l.action.t === "play" && isBoth(state, l.action.card));
    if (both !== undefined) s.bothPlayed = true;
    return both;
  }
  if (v.view === "board") {
    const follow = (lead: string) => legal.find((l) => l.action.t === "follow" && l.action.lead === lead);
    for (const e of ELITES) if (follow(e) !== undefined) return follow(e);
    const study = legal.find((l) => l.action.t === "offDuty" && l.action.what === "study");
    if (!s.studied && obs.run.day >= 5 && study !== undefined) {
      s.studied = true;
      return study;
    }
    return undefined;
  }
  return (
    legal.find((l) => l.action.t === "takeRelic" && l.action.relic === "late_hours") ??
    legal.find((l) => l.action.t === "takeCard" && BOTH_SOURCES.includes(l.action.card))
  );
}

function record(runSeed: number): { lines: string[]; narration: string[]; screens: string[]; state: GameState } {
  let state = newRun(game, { seed: seed(runSeed), difficulty: "regular" });
  const bot = new SearchBot(game, BOT_DEFAULTS, false);
  bot.reset();
  const s: Steer = { studied: false, bothPlayed: false };
  const lines: string[] = [];
  const narration: string[] = [];
  const screens: string[] = [renderObservation(observe(game, state))];
  // The test reads Act 1 and the step into Act 2's cold open (run-whole.md R8), so the run stops there.
  const inActTwo = (x: GameState) => x.run.act === 2 && x.screen.screen === "encounter";
  for (let i = 0; i < 5000 && state.screen.screen !== "over" && !inActTwo(state); i++) {
    const obs = observe(game, state);
    const pick =
      steer(obs, state, s) ??
      (() => {
        const key = bot.decide(obs, publicModel(game, state)).key;
        return legalAction(game, state, key)!;
      })();
    lines.push((actionNames(obs).find((n) => n.legal.key === pick.key) ?? actionNames({ ...obs, legal: [pick] })[0]!).name);
    const r = step(game, state, pick.action);
    if (!r.ok) throw new Error(`${lines.at(-1)}: ${r.rejected.reason}`);
    state = r.state;
    const after = observe(game, state);
    narration.push(...narrate(r.events, obs, after));
    screens.push(renderObservation(after));
  }
  return { lines, narration, screens, state };
}

for (let n = Number(fromS); n < Number(fromS) + Number(countS); n++) {
  const { lines, narration, screens, state } = record(n);
  const all = screens.join("\n");
  const found = {
    actTwo: state.run.act === 2 && state.screen.screen === "encounter",
    lateHours: state.run.relics.includes("late_hours" as never),
    relicChoice: screens.some((x) => x.includes("Choose a relic:")),
    // Ruling 23 (2026-12-04): the elite's relic is chosen of two, so the run takes two relics by choice (the elite's and the boss's).
    eliteRelicChosen: narration.filter((l) => l.startsWith("Relic: ")).length >= 2 && screens.filter((x) => x.includes("Choose a relic:")).length >= 2,
    namedCold: narration.some((l) => /^“.+” goes cold/.test(l)),
    discardShuffle: narration.some((l) => l.startsWith("The discard pile is shuffled")),
    twoSwings: all.includes("intends Two Swings 5x2\n"),
    study: screens.find((x) => x.includes("Study: 2 upgrades left"))?.includes("Rough Up+ #5 (2) [boot]: Deal 11 damage. Apply 2 Exposed.") === true,
    bothLine: all.includes("Spent at the end of the turn (Both): "),
    noSymbolStep: all.includes("No open step takes symbols: symbols spent now are lost"),
  };
  const ok = Object.values(found).every((x) => x);
  console.log(`seed ${n}: ${ok ? "meets every check" : `misses ${Object.keys(found).filter((k) => !found[k as keyof typeof found]).join(", ")}`}`);
  if (ok) {
    const out = outArg ?? fileURLToPath(new URL(`../../content-noir/test/verify-4a/hand-run-seed${n}.txt`, import.meta.url));
    writeFileSync(out, lines.join("\n") + "\n");
    console.log(`wrote ${lines.length} actions to ${out}`);
    break;
  }
}
