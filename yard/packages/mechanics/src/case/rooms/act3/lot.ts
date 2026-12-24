// Lot Thirty-One (fights.md 52): while the lot is open a card you pitch pays what it costs you now, and shows that much
// as wilds. Whoever has her paddle up bids before your cards are counted, and gold you put down is topped on the spot, as
// often as the two of them have it in them; on the floor nobody bids. The hammer falls once, so what you pay over the price buys nothing else in the case; the lot
// beside it takes it.

import type { ActionId, CardUid, EncSim, EnemyState, Json, StepKey } from "@yard/core";
import { costPoints, emitMech, enemyByUid, faceOf, openSteps } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The lot, the move that bids on it, how many bids they have between them, and what each does with none left. */
type Data = { readonly lot: StepKey; readonly bid: ActionId; readonly bids: number; readonly instead: Readonly<Record<string, ActionId>> };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** The bids they have left, and the turn whose bids are made. */
type Floor = { readonly left: number; readonly turn: number };
const floorOf = (es: EncSim, s: Json): Floor => (s as Floor | null) ?? { left: dataOf(es).bids, turn: 0 };

const lot = (es: EncSim) => openSteps(es.enc.progress).find((s) => s.key === dataOf(es).lot);
const bidding = (es: EncSim): EnemyState[] => es.enc.enemies.filter((e) => e.intent?.action === dataOf(es).bid);

/** In points, not in what a deal takes for them: a card that is free to play, or is paid in gold, pays here what it always did. */
function pays(es: EncSim, card: CardUid): number {
  const face = faceOf(es.game, es.run, card);
  return face === null ? 0 : costPoints(es, card, face);
}

/** Every paddle that is up goes a dollar higher, once a turn. */
function bid(es: EncSim, s: Json): void {
  const now = floorOf(es, s);
  if (now.turn === es.enc.turn || lot(es) === undefined) return;
  const n = Math.min(now.left, bidding(es).length);
  keep(es, { left: now.left - n, turn: es.enc.turn });
  for (const e of bidding(es).slice(0, n)) {
    emitMech(es, "case", "bid", 1, () => "A paddle goes up: 1 more.");
    rewriteStep(es, { step: "key", key: dataOf(es).lot }, { grow: 1 }, e.uid);
  }
}

/** Money on the table is answered there and then, by whichever of them did not go higher last. */
function answered(es: EncSim, s: Json, step: StepKey): void {
  const { left, turn } = floorOf(es, s);
  const room = es.enc.enemies.filter((e) => dataOf(es).instead[e.enemy] !== undefined);
  if (step !== dataOf(es).lot || left === 0 || room.length === 0) return;
  keep(es, { left: left - 1, turn });
  emitMech(es, "case", "bid", 1, () => "A paddle goes up: 1 more.");
  rewriteStep(es, { step: "key", key: step }, { grow: 1 }, room[(dataOf(es).bids - left) % room.length]!.uid);
}

export const lotRule: RoomRule = {
  id: "lot",
  bought: answered,
  symbolsOf: (es, _s, card, shows) => (lot(es) === undefined ? shows : Array.from({ length: pays(es, card) }, () => "wild" as const)),
  foes: {
    // With no money left in the room she does something else about you.
    move: (es, s, foe, picked) => (picked === dataOf(es).bid && floorOf(es, s).left === 0 ? dataOf(es).instead[enemyByUid(es, foe)!.enemy] ?? picked : picked),
    acts: (es, s, foe) => {
      if (enemyByUid(es, foe)?.intent?.action !== dataOf(es).bid) return false;
      bid(es, s);
      return true;
    },
  },
  observe: (es, s) => {
    if (lot(es) === undefined) return null;
    const { left } = floorOf(es, s);
    return { wild: true, ...(left === 0 ? { short: "Nobody else is bidding", sign: { off: true } } : { left: { n: left, of: dataOf(es).bids } }) };
  },
  narrate: (now) => {
    const n = (now as { readonly left?: { readonly n: number } } | null)?.left?.n;
    return n === undefined ? [] : [`They have ${n === 1 ? "1 bid" : `${n} bids`} left between them.`];
  },
  tries: (es, s, pool) => {
    bid(es, s);
    const up = lot(es);
    const goal = up?.def.goals.find((g) => g.goal === "symbols");
    if (up === undefined || goal === undefined || goal.goal !== "symbols") return pool;
    const wilds = Math.min(pool.wilds, goal.count - up.placed);
    return { symbols: pool.symbols, wilds, over: { symbols: [], wilds: pool.wilds - wilds } };
  },
};
