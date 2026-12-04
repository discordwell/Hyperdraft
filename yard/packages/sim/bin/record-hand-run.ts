// Records the run protocol/test/hand-run.test.ts replays: a whole Regular run
// on a seed, as the action names a player types (protocol's actionNames), one
// a line. A T2 plays it, steered so the run meets every situation the test
// reads: it follows Sorkin's lead while A Wedding Band is open (rule 122's
// narration), the two Regular elites when open (a relic drawn at random, rule
// 100; the Peacoat's Two Swings), studies once from day 5, plays one Both card
// or Inside Job, takes Inside Job or Smoking Gun when a card reward offers
// one, and takes Late Hours when a boss relic choice offers it. Each seed
// tried prints which checks its run meets; the first that meets them all is
// written. Rerun it when a change to the rules moves the seeds' deals.
//
//   node packages/sim/bin/record-hand-run.ts [fromSeed=1] [count=1] [out=content-noir/test/verify-4a/hand-run-seed<seed>.txt]

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { noir } from "@yard/content-noir";
import type { CardUid, GameState, LegalAction, Observation } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import { actionNames, narrate, renderObservation } from "@yard/protocol";
import { BOT_DEFAULTS, SearchBot, publicModel } from "../src/index.ts";

const [fromS = "1", countS = "1", outArg] = process.argv.slice(2);
const SORKIN = "a1_8_sorkin_writes_everything_down";
const WEDDING = "a1_8b_a_wedding_band";
// Big Sal's lead is left out (encounter v2 B1, 2026-12-04): today's T2 will not fill Talk terms, whose on-fill calls Sal,
// and stalls in his office until it dies, so a run steered there is never won. Put it back once the bots learn the model.
const ELITES = ["a1_10_twelve_dollars_and_a_watch"];
const BOTH_SOURCES = ["inside_job", "smoking_gun"];

type Steer = { studied: boolean; bothPlayed: boolean };

function isBoth(state: GameState, uid: CardUid): boolean {
  const c = state.run.deck[uid];
  const def = c === undefined ? undefined : noir.content.cards[c.card];
  if (c === undefined || def === undefined || def.type === "junk") return false;
  return (c.upgraded ? def.upgraded : def.base).keywords.includes("both") || c.card === "inside_job";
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
    const wedding = v.leads.find((l) => l.lead === WEDDING);
    if (wedding !== undefined && v.leads.some((l) => l.lead === SORKIN)) return follow(SORKIN);
    for (const e of ELITES) if (follow(e) !== undefined) return follow(e);
    const study = legal.find((l) => l.action.t === "offDuty" && l.action.what === "study");
    if (!s.studied && obs.run.day >= 5 && study !== undefined) {
      s.studied = true;
      return study;
    }
    // Wait for Sorkin's lead while A Wedding Band is open, until its last day.
    const waiting = wedding !== undefined && wedding.lastDay > obs.run.day;
    const others = legal.filter((l) => !(waiting && l.action.t === "follow" && l.action.lead === WEDDING));
    if (others.length < legal.length && others.length > 0) return others[0];
    return undefined;
  }
  return (
    legal.find((l) => l.action.t === "takeRelic" && l.action.relic === "late_hours") ??
    legal.find((l) => l.action.t === "takeCard" && BOTH_SOURCES.includes(l.action.card))
  );
}

function record(runSeed: number): { lines: string[]; narration: string[]; screens: string[]; state: GameState } {
  let state = newRun(noir, { seed: seed(runSeed), difficulty: "regular" });
  const bot = new SearchBot(noir, BOT_DEFAULTS, false);
  bot.reset();
  const s: Steer = { studied: false, bothPlayed: false };
  const lines: string[] = [];
  const narration: string[] = [];
  const screens: string[] = [renderObservation(observe(noir, state))];
  for (let i = 0; i < 5000 && state.screen.screen !== "over"; i++) {
    const obs = observe(noir, state);
    const pick =
      steer(obs, state, s) ??
      (() => {
        const key = bot.decide(obs, publicModel(noir, state)).key;
        return obs.legal.find((l) => l.key === key)!;
      })();
    lines.push(actionNames(obs).find((n) => n.legal.key === pick.key)!.name);
    const r = step(noir, state, pick.action);
    if (!r.ok) throw new Error(`${lines.at(-1)}: ${r.rejected.reason}`);
    state = r.state;
    const after = observe(noir, state);
    narration.push(...narrate(r.events, obs, after));
    screens.push(renderObservation(after));
  }
  return { lines, narration, screens, state };
}

for (let n = Number(fromS); n < Number(fromS) + Number(countS); n++) {
  const { lines, narration, screens, state } = record(n);
  const all = screens.join("\n");
  const found = {
    won: state.screen.screen === "over" && state.screen.result === "won",
    lateHours: state.run.relics.includes("late_hours" as never),
    relicChoice: screens.some((x) => x.includes("Choose a relic:")),
    drawnRelic: narration.some((l) => l.startsWith("Relic, drawn at random (rule 100):")),
    namedCold: narration.some((l) => /^“.+” goes cold/.test(l)),
    discardShuffle: narration.some((l) => l.startsWith("The discard pile is shuffled")),
    twoSwings: all.includes("intends Two Swings 7x2\n"),
    weddingBand: narration.includes("“A Wedding Band” is gone: its case is already closed."),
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
