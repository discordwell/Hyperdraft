// runs.ts: whole runs of Harrow on Hard, with what each run got and when, and the run as each of its fights starts (the
// boards that fights.ts and pairs.ts count on). Run in yard/:
//
//   node tools/pairs/runs.ts careful|habits FROM N BOARDS     a line a run on the output; the boards into BOARDS
//
// Both players fight by the same quick search (fight.ts QUICK); `habits` lives between fights as a person tends to.
// REGULAR=1: on Regular.

import { appendFileSync } from "node:fs";
import { deckCards, legalAction, newRun, observe, seed, step } from "../../packages/core/src/index.ts";
import { parseFlags } from "../../packages/sim/src/cli.ts";
import { publicModel } from "../../packages/sim/src/model.ts";
import { seedsOf } from "../../packages/sim/src/seeds.ts";
import { makeBot } from "../../packages/sim/src/task.ts";
import { QUICK, kindOf, noir } from "./fight.ts";

const [row, from, n, file] = process.argv.slice(2) as [string, string, string, string];
const difficulty = process.env["REGULAR"] === undefined ? "hard" : "regular";
const bot = makeBot(noir, parseFlags([...QUICK, ...(row === "habits" ? ["--habits", "full"] : [])]).spec);

/** What came in, at which act, day and how many fights were behind him, and on which screen he got it. */
type Got = { readonly is: "relic" | "card"; readonly id: string; readonly act: number; readonly day: number; readonly fights: number; readonly at: string };

for (const s of seedsOf("dev", Number(n), Number(from))) {
  let state = newRun(noir, { seed: seed(s), difficulty });
  bot.reset();
  const t0 = Date.now(); const got: Got[] = []; let fights = 0, inFight = false, hpIn = 0;
  /** Of each fight: its act, which it was, the health it cost, its turns, and the health he came in with. */
  const costs: [number, string, number, number, number][] = [];
  for (let i = 0; i < 20000 && state.screen.screen !== "over"; i++) {
    const enc = state.screen.screen === "encounter" ? state.screen.enc : null;
    if (enc !== null && !inFight) {
      const { act, day } = state.run;
      hpIn = state.run.hp;
      appendFileSync(file, JSON.stringify({ s, row, act, day, c: enc.caseId, kind: kindOf(enc.caseId), run: state.run }) + "\n");
    }
    inFight = enc !== null;
    const was = state;
    const r = step(noir, state, legalAction(noir, state, bot.decide(observe(noir, state), publicModel(noir, state)).key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
    if (enc !== null && state.screen.screen !== "encounter") { fights++; costs.push([was.run.act, enc.caseId, hpIn - state.run.hp, enc.turn, hpIn]); }
    const { act, day } = was.run; const at = was.screen.screen;
    const held = new Set(was.run.relics);
    for (const id of state.run.relics) if (!held.has(id)) got.push({ is: "relic", id, act, day, fights, at });
    if (state.run.deck !== was.run.deck && state.screen.screen !== "encounter") {
      const before = new Set(deckCards(was.run).map((c) => c.uid));
      for (const c of deckCards(state.run)) if (!before.has(c.uid)) got.push({ is: "card", id: c.card, act, day, fights, at });
    }
  }
  console.log(JSON.stringify({ row, s, end: state.run.hp > 0 && state.screen.screen === "over" ? "won" : "lost", act: state.run.act, day: state.run.day, hp: state.run.hp, fights, got, costs, seconds: Math.round((Date.now() - t0) / 1000) }));
}
