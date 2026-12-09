// X4c check: fork won-fight's second arm, on a scratch copy of delve with the noise's switch and say written from
// harness-X4c.md's four steps (`yard/games/x4cwon`, never committed; `x4cwon-arm.patch` beside this file is the
// change). Two things, by the reference player (t2):
//
// 1. The fork's measure on both arms (players/measures.ts `wonFight`) over every place's fights x its four decks x
//    the seeds given, with each fight's end: won, lost, or stalled at the turn cap.
// 2. Turn by turn: every turn of the first arm where the player's row dug ore and won the fight while the noise had told
//    an arrival (or owed one, or the dig passed a mark). The same state is put to the player of the second arm: does its
//    row still dig, and does it still clear the room?
//
//   node notes/x4c-check-tools/won-fight.ts [--seeds 0,1,2]          (from yard/)

import { readFileSync } from "node:fs";
import type { EncSim, Game, GameState } from "../../packages/core/src/index.ts";
import { cloneState, contentHash, createLog, encSim, endTurnThroughEnemyTurn, legalAction, observe, step } from "../../packages/core/src/index.ts";
import { makeBot, mix, mixString, publicModel } from "../../packages/sim/src/index.ts";
import { game as pack } from "../../games/x4cwon/content/index.ts";
import { POPULATIONS, armGame, playUnits, readForks } from "../../games/x4cwon/players/forks.ts";
import type { Unit } from "../../games/x4cwon/players/forks.ts";
import { wonFight } from "../../games/x4cwon/players/measures.ts";
import type { FightRecord } from "../../games/x4cwon/players/record.ts";
import { fightStart } from "../../games/x4cwon/players/record.ts";
import { PLACE_HP, deckFor } from "../../games/x4cwon/players/decks.ts";
import { kindId } from "../../games/x4cwon/mechanics/course/kinds.ts";
import type { CourseState, NoiseState } from "../../games/x4cwon/mechanics/types.ts";

const seeds = (process.argv[process.argv.indexOf("--seeds") + 1] ?? "0,1,2").split(",").map(Number);
const forks = readForks(JSON.parse(readFileSync(new URL("../../games/x4cwon/bible/forks.json", import.meta.url), "utf8")));
const fork = forks.find((f) => f.id === "won-fight")!;
const pop = POPULATIONS["won-fight"]!;
const games = Object.fromEntries(fork.arms.map((a) => [a.name, armGame(fork, a, pack)])) as Record<string, Game>;
console.log(`arms: ${fork.arms.map((a) => a.name).join(", ")}; the say's bound: ${games["told-comes"]!.rules.mechanics.risk?.cleared?.most}`);

// 1. The measure on both arms.
const units = pop.units(pack, seeds) as Unit[];
for (const arm of fork.arms) {
  const t0 = performance.now();
  const recs = playUnits(games[arm.name]!, pop, units) as FightRecord[];
  const ends = { won: recs.filter((r) => r.won).length, lost: recs.filter((r) => !r.won && !r.capped).length, stalled: recs.filter((r) => r.capped).length };
  const arrivals = recs.reduce((a, r) => a + r.arrivals, 0);
  console.log(`${arm.name}: ${recs.length} fights ${JSON.stringify(ends)}, arrivals ${arrivals}, ${JSON.stringify(wonFight(recs))} (${Math.round(performance.now() - t0)} ms)`);
}

// 2. Turn by turn.
const quiet = createLog(false);
const course = (es: EncSim) => es.enc.mech!["course"] as unknown as CourseState;
const noiseOf = (es: EncSim) => es.enc.mech!["noise"] as unknown as NoiseState;
/** A row's end on a copy of the state, through the foes' turn: ore dug, whether the fight was won, foes standing. */
function dry(game: Game, state: GameState, payload: string): { dug: number; won: boolean; standing: number } {
  const before = course(encSim({ game, state, log: quiet })).seam.ore;
  const d = encSim({ game, state: cloneState(state), log: quiet });
  endTurnThroughEnemyTurn(d, payload, () => {});
  return { dug: before - course(d).seam.ore, won: d.enc.outcome === "victory", standing: d.enc.enemies.length };
}
const first = games["as-decided"]!;
const second = games["told-comes"]!;
const bot1 = makeBot(first, { bot: "t2" });
const bot2 = makeBot(second, { bot: "t2" });
const hash2 = contentHash(second.content);
let cases = 0;
let refused = 0;
let stillWins = 0;
const shown: string[] = [];
for (const u of units) {
  const deck = deckFor(u.deck as never, u.place, first.content.tuning.starterTier ?? 1).map((c) => ({ card: kindId(c.key) as never, tier: c.tier }));
  let s = fightStart(first, { caseId: u.caseId as never, deck, hp: PLACE_HP[u.place], maxHp: PLACE_HP[u.place], mech: null, seed: mix(u.seed, mixString(u.caseId!), mixString(u.pair)) });
  bot1.reset();
  for (let i = 0; i < 400 && s.screen.screen === "encounter"; i++) {
    const key = bot1.decide(observe(first, s), publicModel(first, s)).key;
    const l = legalAction(first, s, key)!;
    if (l.action.t === "endTurn" && s.screen.enc.pending === null) {
      const es = encSim({ game: first, state: s, log: quiet });
      const n = noiseOf(es);
      const end = dry(first, s, l.action.payload);
      const toldOrOwed = n.told.length > 0 || n.owed !== null;
      const r = step(first, s, l.action, { events: true });
      const marked = r.ok && JSON.stringify(r.events).includes('"by":"noise","ev":"marked"');
      if (end.dug > 0 && end.won && (toldOrOwed || marked)) {
        cases++;
        const s2: GameState = { ...cloneState(s), contentHash: hash2 };
        bot2.reset();
        const key2 = bot2.decide(observe(second, s2), publicModel(second, s2)).key;
        const l2 = legalAction(second, s2, key2)!;
        const end2 = l2.action.t === "endTurn" ? dry(second, s2, l2.action.payload) : { dug: -1, won: false, standing: -1 };
        const inSecond = dry(second, s2, l.action.payload);
        if (end2.dug === 0) refused++;
        if (end2.won) stillWins++;
        if (shown.length < 12)
          shown.push(
            `${u.caseId} ${u.deck} seed ${u.seed} turn ${s.screen.enc.turn}: told ${n.told.length}, owed ${n.owed ?? "none"}; as-decided lays ${l.action.t === "endTurn" ? l.action.payload : key} (digs ${end.dug}, wins); ` +
              `that row under told-comes: digs ${inSecond.dug}, ${inSecond.won ? "wins" : `${inSecond.standing} standing`}; told-comes lays ${l2.action.t === "endTurn" ? l2.action.payload : key2} (digs ${end2.dug}, ${end2.won ? "wins" : `${end2.standing} standing`})`,
          );
      }
      if (!r.ok) throw new Error("rejected");
      s = r.state;
      continue;
    }
    const r = step(first, s, l.action, { events: true });
    if (!r.ok) throw new Error("rejected");
    s = r.state;
  }
}
console.log(`winning turns that dug with an arrival told, owed or woken: ${cases}; the told-comes player digs none on ${refused} of them, and still clears the room on ${stillWins}`);
for (const l of shown) console.log(`  ${l}`);
