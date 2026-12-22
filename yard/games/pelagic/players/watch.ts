// A fight of the bot's in the text game's words, turn by turn, to be read:
//   node games/pelagic/players/watch.ts --deck starter --fight a1-shark [--seed N] [--regular] [--hp N] [--beam N] [--nodes N] [--plans N]
// With no seed one is picked and named. --plans also prints the best plans of each search and what each is worth.

import type { EncSim } from "../../../packages/core/src/index.ts";
import { createLog, encSim, payloadsOf } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { evaluate } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { DECKS } from "./decks.ts";
import type { Watched } from "./record.ts";
import { playFight } from "./record.ts";
import { flagsOf, searcher } from "./search.ts";
import { observe } from "../../../packages/core/src/index.ts";

const flags = flagsOf(process.argv.slice(2));
const deck = DECKS[flags.text("deck", "starter")];
if (deck === undefined) throw new Error(`--deck is one of ${Object.keys(DECKS).join(", ")}`);
const fight = flags.text("fight", "a1-shark");
const seed = flags.number("seed", Math.floor(Math.random() * 1e9));
const plans = flags.number("plans", 0);
const bot = searcher(game, flags);
const say = (line: string): void => void process.stdout.write(`${line}\n`);

const nameOf = (w: Watched): string => {
  const listed = actionNames(w.obs).find((n) => n.legal.key === w.legal.key);
  if (listed !== undefined) return listed.name;
  const a = w.legal.action;
  const es: EncSim = encSim({ game, state: w.state, log: createLog(false) });
  return a.t === "endTurn" ? payloadsOf(game).name(a.payload, (uid) => `card ${uid}`, es) : w.legal.key;
};

say(`${flags.text("deck", "starter")} against ${fight}, seed ${seed}, ${flags.has("regular") ? "Regular" : "Hard"}`);
let turn = 0;
const record = playFight(game, bot, { fight, deck, seed, difficulty: flags.has("regular") ? "regular" : "hard", hp: flags.number("hp", 80) }, (w) => {
  const enc = w.state.screen.screen === "encounter" ? w.state.screen.enc : null;
  if (enc !== null && enc.turn !== turn) {
    turn = enc.turn;
    say(`\n======== turn ${turn}\n${renderObservation(w.obs).split("\nActions:")[0]}`);
  }
  if (bot.last !== null && plans > 0 && w.legal.action.t !== "scryPlace") {
    for (const p of bot.lastPlans.slice(0, plans)) say(`    ? ${p.value.toFixed(1)}  ${p.plays.map((a) => ("payload" in a ? a.payload : "card" in a ? `${w.state.run.deck[a.card]?.card}${a.how === undefined ? "" : `[${a.how}]`}${a.target === null ? "" : `>e${a.target}`}` : a.t)).join(", ")} | ${p.end ?? "draws"}`);
    bot.lastPlans = [];
  }
  say(`\n>> ${nameOf(w)}`);
  for (const l of narrate(w.events, w.obs, observe(game, w.next))) say(`   ${l}`);
});
say(`\n${record.won ? "WON" : "LOST"} on turn ${record.turns}, health ${record.hpStart} to ${record.hpEnd}; the hunter after each turn: ${record.hunter.join(", ")}`);
void evaluate;
