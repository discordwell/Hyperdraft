// Fork fell-turn's measure on a slice of its own population, through the fork's own runner (players/forks.ts): the
// meadow's first minute as the tests read it (first-minute.test.ts, first-minute.soak.test.ts).

import { readFileSync } from "node:fs";
import type { ActionKey, Difficulty, Game } from "../../../../packages/core/src/index.ts";
import { createLog, encSim, legalAction } from "../../../../packages/core/src/index.ts";
import type { Bot } from "../../../../packages/sim/src/index.ts";
import { seedsOf } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { payloadOf, rowOf } from "../../mechanics/course/row.ts";
import { freeBlocks } from "../../mechanics/course/work.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { FORKS_FILE, POPULATIONS, REFERENCE, armGame, playUnit, playUnits, readForks, seatsFor, type FightUnit } from "../../players/forks.ts";
import * as M from "../../players/measures.ts";
import type { FightRecord } from "../../players/record.ts";
import { ordersOf, widthOn } from "../../players/record.ts";
import { workRules } from "../../mechanics/course/data.ts";

/**
 * Fork fell-turn's two lines, as its `direction` in bible/forks.json words them (LN20 (1), LN23 (1)): (a) order beats
 * a random order in at least 44.8% of turns; (b) a sequenced budget turn could stand in for under 8%.
 */
export const FIRST_MINUTE = { order: 0.448, budget: 0.08 } as const;

/**
 * LN110 (2026-12-11, the maintainer's ruling for T5 round 9): the first minute's two lines are read on the deck a player
 * holds from the second fight on, not on the bare starter, whose plain hits and guards (LN109) cannot care for their
 * order: the starter with each road's first-morning card (content/seeds.ts) and its first reward that is not a copy of
 * it, the reward the road's whole-run plan takes first (players/forks.ts `ROAD_PLANS`; T5 r8's promise-34 arms: a
 * Cairn, a drystone wall, a Pick). The bare starter's reading is kept beside them as information.
 */
export const SECOND_FIGHT_DECKS = ["starter+drive+cairn", "starter+fold+wall", "starter+temper+pick"] as const;

type Slice = { readonly fights?: readonly string[]; readonly decks?: readonly string[]; readonly seeds: number; readonly difficulty?: Difficulty };

/**
 * Fork fell-turn's arm as decided, and the fight units of its population in the slice (its population plays no whole
 * run). A deck the population does not hold (a "starter+..." deck, LN110) is played on the population's own fights and
 * seeds, in the bare starter's units.
 */
function slice(o: Slice) {
  const fork = readForks(JSON.parse(readFileSync(FORKS_FILE, "utf8"))).find((f) => f.id === "fell-turn")!;
  const game = armGame(fork, fork.arms.find((a) => a.name === "as-decided")!);
  const pop = POPULATIONS["fell-turn"]!;
  const all = pop.units(game, seedsOf("dev", o.seeds, 0)).filter((u): u is FightUnit => u.kind !== "run");
  const held = new Set(all.map((u) => u.deck));
  const decks = o.decks ?? [...held];
  const units = decks
    .flatMap((d) => (held.has(d) ? all.filter((u) => u.deck === d) : all.filter((u) => u.deck === "starter").map((u): FightUnit => ({ ...u, deck: d, pair: d }))))
    .filter((u) => o.fights === undefined || o.fights.includes(u.caseId ?? ""));
  return { game, pop, units };
}

/**
 * Fork fell-turn's records for these fights and decks of its population (all when absent), on the first `seeds` dev
 * seeds, at Regular or Hard (T5 r3 looker-rules R3).
 */
export function fellRecords(o: Slice): FightRecord[] {
  const { game, pop, units } = slice(o);
  const difficulty = o.difficulty ?? "regular";
  const key = (u: FightUnit): string => `${difficulty} ${JSON.stringify(u)}`;
  const fresh = units.filter((u) => !played.has(key(u)));
  playUnits(game, pop, fresh, REFERENCE, difficulty).forEach((r, i) => played.set(key(fresh[i]!), r as FightRecord));
  return units.map((u) => played.get(key(u))!);
}

/** The fights played so far, by unit and difficulty: two tests that read the same fights play them once (2026-12-23). */
const played = new Map<string, FightRecord>();

/** Fork fell-turn's measure on its arm as decided, for a slice of its population. */
export async function firstMinute(o: Slice) {
  return M.fellTurn(fellRecords(o));
}

/**
 * A careless row (LN32 (1)): the reference player's own cards each turn, laid in an order of them taken at random from
 * the orders that fit (record.ts `ordersOf`, the order probe's), on a seeded generator.
 */
function careless(game: Game, inner: Bot, seed: number): Bot {
  let rng = seed >>> 0;
  const rand = (n: number): number => {
    rng = (Math.imul(rng, 1103515245) + 12345) >>> 0;
    return (rng >>> 8) % n;
  };
  return {
    ...inner,
    name: "careless",
    reset: () => inner.reset(),
    decide: (obs, model) => {
      const d = inner.decide(obs, model);
      const row = d.key.startsWith("endTurn:") ? rowOf(d.key.slice("endTurn:".length)) : null;
      if (row === null || row.length < 2) return d;
      const state = model.sample(0);
      const es = encSim({ game, state, log: createLog(false) });
      const c = es.enc.mech![COURSE] as unknown as CourseState;
      const r = workRules(game, c.place);
      const cards = row.map((l) => {
        const inst = es.run.deck[l.uid as never]!;
        return { ...l, key: `${inst.card}@${inst.tier}`, width: widthOn(game, r.t, inst.card) };
      });
      const orders = ordersOf(cards, c.len, freeBlocks(c, es.enc.turn, r))
        .map(payloadOf)
        .filter((p) => legalAction(game, state, `endTurn:${p}`) !== null);
      return orders.length === 0 ? d : { ...d, key: `endTurn:${orders[rand(orders.length)]}` as ActionKey };
    },
  };
}

/** The Great Tor for the meadow's decks on the first `seeds` dev seeds, played by a careless row: its fight records. */
export function carelessTor(o: { readonly seeds: number; readonly difficulty?: Difficulty }): FightRecord[] {
  const { game, pop, units } = slice({ ...o, fights: [fightId(7)] });
  const s = seatsFor(game, { ...pop, probes: { order: false, beam: false } }).get("as-it-is")!;
  const seat = { ...s.seat, bot: careless(game, s.seat.bot, 12345) };
  return units.map((u) => playUnit(seat, s.control, u, false, o.difficulty ?? "regular") as FightRecord);
}
