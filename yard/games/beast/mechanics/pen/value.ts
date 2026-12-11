// What the pen's fight state is worth where a search stops (11.1 `value`; X4-contract "A module's value at the leaf"),
// in the leaf's unit, one point of the Beast's health. Owned by the T4 unit "pen".
//
// The leaf (packages/sim/src/eval.ts `evaluate`) already counts his health after the things' turn, each standing
// thing's health at `FOE_HP` a point and `FOE_STANDS` for standing at all. What lies past the leaf is the pen's to
// price: catches, a held door, the bars against the push, the counts a deck reads. Where the synthesis's words leave a
// size open, the reference is `docs/yard/beast/mechanic/synthesis/sim.py` `value` and `priceOf` (their constants are
// named below with the sim's names). Checked by behaviour (test/value.test.ts), never by a win rate.

import type { CardFace, EncSim, EnemyDef } from "../../../../packages/core/src/index.ts";
import { caseDef, enemyDef } from "../../../../packages/core/src/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { PenCardEv, PenState, PenTuning } from "../types.ts";
import { penOps, thingOf } from "./data.ts";
import { pushOf } from "./fright.ts";
import { shownHit, viewOf } from "./port.ts";
import { holdsOf, runners } from "./press.ts";
import { penTuning } from "./tuning.ts";

/** The leaf's price of a point of a thing's health, and of a thing standing (eval.ts `EVAL_WEIGHTS.enemyHp`, `enemyAlive`). */
export const FOE_HP = 0.6;
export const FOE_STANDS = 4;

/**
 * The share of a catch a held thing is worth while it has a reason to be held: something loose for it to frighten
 * (sim.py: a thing in the pen at 0.7 of a caught one, plus what the deck's held-door cards make of it). With nothing
 * loose a held door holds for nothing, and a held thing is worth only the hit it loses.
 */
export const HELD_SHARE = 0.8;

// sim.py `value`: bars at 0.5 as far as they hold the push of what is in and running in (and 6 over), at 0.2 for a share
// of what is on its way; a burst's riled hit half again; the pot, the days and Hype by their readers in the deck; a power down.
const BAR_HELD = 0.5;
const BAR_SOON = 0.2;
const BAR_SLACK = 6;
const RILED = 1.5;
const DAY = 0.05;
const DAY_READ = 0.08;
const POT = 0.08;
const POT_READ = 0.12;
const HYPE_READ = 0.5;
const HYPE_TOP = 30;
const POWER = 3;
/** sim.py `HOLD_PRICE`: what the first thing behind the door is worth for each day card of a deck that also reads days. */
const HOLD_PRICE = 5;
/** sim.py `priceOf`: a held-door card (Everybody Back In, Squeeze In, Head Count) makes each held thing worth this more. */
const HELD_CARD = 2;

/** A thing's own price at the leaf's prices: its nerve and its strain (the Fright and the bars a catch takes), standing. */
function ownPrice(nerve: number, strain: number): number {
  return FOE_HP * (nerve + strain) + FOE_STANDS;
}

function defPrice(es: EncSim, def: EnemyDef, t: PenTuning): number {
  const d = thingOf(es.game, def);
  return ownPrice(def.hp, ((d?.strain ?? 0) * t.strainBps) / 10000);
}

/** What the deck turns a count into (sim.py `priceOf`): its readers of each count, its day cards, its held-door cards, its bars a turn. */
type Deck = { readonly dayRead: number; readonly dayAdd: number; readonly potRead: number; readonly hypeRead: number; readonly heldCards: number; readonly barsTurn: number };

const READS: Readonly<Record<"day" | "pot" | "hype" | "held", readonly PenCardEv[]>> = {
  day: ["daysDouble", "frightByDays"],
  pot: ["potDouble", "frightByPot"],
  hype: ["megaphone", "frightByHype", "barsByHype"],
  held: ["chain", "barsByHeld", "drawByHeld"],
};

function deckOf(es: EncSim): Deck {
  let dayRead = 0;
  let dayAdd = 0;
  let potRead = 0;
  let hypeRead = 0;
  let heldCards = 0;
  let bars = 0;
  for (const inst of Object.values(es.run.deck)) {
    const def = es.game.content.cards[inst.card];
    if (def === undefined || def.type === "junk") continue;
    const face: CardFace = inst.tier > 0 ? def.upgraded : def.base;
    const evs = penOps(face).map((o) => o.ev as PenCardEv);
    const has = (list: readonly PenCardEv[]) => evs.some((e) => list.includes(e));
    if (has(READS.day)) dayRead++;
    if (evs.includes("days") || evs.includes("daysDouble")) dayAdd++;
    if (has(READS.pot)) potRead++;
    if (has(READS.hype)) hypeRead++;
    if (has(READS.held)) heldCards++;
    for (const o of penOps(face)) if (o.ev === "bars" && typeof o.n === "number") bars += o.n;
  }
  return { dayRead, dayAdd, potRead, hypeRead, heldCards, barsTurn: bars / 2 };
}

/**
 * Priced from the game's own rules, never fitted to a win rate: a held thing's coming hits avoided; bars as far as
 * they hold what is in the pen and what is about to run, panic counted and a prize's share taken off; days by what the
 * deck's readers and the lock turn them into; the pot by the nerve it covers, nearest first; Hype with a reader in the
 * deck; a shortfall that will burst, priced by the hits it lets out. A thing caught is worth more than the full room
 * that walks in after it (LN38; X4-contract HR-A: "price a removal above the room it brings in"), so a searching player
 * shuts the last door. It reads and writes nothing else.
 */
export function penValue(es: EncSim, s: PenState): number {
  const t = penTuning(es.game);
  const content = es.game.content;

  // The full room: everything the fight holds, standing, caught or still to come. A catch is worth the whole room and
  // its own price, so no room that walks in after a cleared one is worth leaving the last thing standing for (LN38).
  const caught = es.enc.defeated.flatMap((d) => (d.caged === undefined ? [] : [enemyDef(content, d.enemy)]));
  const waves = caseDef(content, es.enc.caseId).waves;
  const toCome = es.enc.waves.flatMap((w, i) => (w.came > 0 ? [] : (waves[i]?.enemies ?? []).map((slot) => enemyDef(content, slot.enemy))));
  const standing = es.enc.enemies.map((e) => viewOf(es, s, e));
  const room =
    standing.reduce((n, v) => n + ownPrice(v.nerve, (v.strain * t.strainBps) / 10000), 0) +
    [...caught, ...toCome].reduce((n, d) => n + defPrice(es, d, t), 0);
  let v = caught.reduce((n, d) => n + room + defPrice(es, d, t), 0);
  if (es.enc.outcome !== null) return v;

  const deck = deckOf(es);
  const inside = standing.filter((x) => s.inside.includes(x.uid));
  const loose = standing.filter((x) => !s.inside.includes(x.uid));
  const views = new Map(standing.map((x) => [x.uid, x]));
  const running = runners(s, standing, t).map((g) => views.get(g.uid)!);
  const need = [...inside, ...running].reduce((n, x) => n + pushOf(s, x, t), 0);
  const have = holdsOf(s, t);
  const locked = t.hundredDays === "as-given" && s.days >= t.hundred;
  const holds = locked || have >= need;
  const hitOf = (uid: number): number => {
    const e = es.enc.enemies.find((x) => x.uid === uid);
    return e === undefined ? 0 : shownHit(es, e);
  };

  // A held door: while the bars hold and something loose is left for it to frighten (the scarecrow) or to wait for,
  // each thing behind it is most of a catch. With nothing loose, a held door holds out only the room still to come, which
  // is no reason (LN38): a held thing is then worth the hit it loses. The first is worth the days a deck of day cards chalks.
  const reason = loose.length > 0;
  if (holds) {
    for (const x of inside) v += (reason ? HELD_SHARE * (room + ownPrice(x.nerve, (x.strain * t.strainBps) / 10000)) : hitOf(x.uid)) + HELD_CARD * deck.heldCards;
    if (inside.length > 0 && deck.dayRead > 0 && deck.dayAdd > 0 && s.days < t.hundred) v += HOLD_PRICE * deck.dayAdd;
  }

  // Bars are worth what they will hold: all of what is in or running in, and a share of what is on its way.
  const share = new Map<number, number>();
  let left = s.pot;
  for (const x of [...loose].sort((a, b) => a.nerve - a.fright - (b.nerve - b.fright))) {
    const got = Math.min(left, Math.max(0, x.nerve - x.fright));
    share.set(x.uid, got);
    left -= got;
  }
  const soon = loose
    .filter((x) => !running.some((r) => r.uid === x.uid))
    .reduce((n, x) => n + pushOf(s, x, t) * Math.min(1, (x.fright + (share.get(x.uid) ?? 0)) / Math.max(1, x.nerve)) ** 2, 0);
  v += BAR_HELD * Math.min(have, need + BAR_SLACK) + BAR_SOON * Math.min(Math.max(0, have - need - BAR_SLACK), soon + BAR_SLACK);

  // A shortfall: more running in than a turn's bars can meet bursts the pen, its bars lost and everything in it out and
  // riled; a smaller one costs the turn's bars to mend.
  if (!holds && !es.run.relics.includes(trophyId("ceiling"))) {
    const short = need - have;
    if (running.length > 0 && short > deck.barsTurn) v -= 8 + BAR_HELD * have + [...inside, ...running].reduce((n, x) => n + RILED * hitOf(x.uid), 0);
    else v -= 6 + 0.4 * short + (running.length > 0 ? 3 * inside.length : 0);
  }

  // The counts, by what the deck reads them into: the days toward the lock, the pot by the nerve it can cover, Hype.
  const top = Math.max(0, ...loose.map((x) => x.nerve));
  v += (DAY + DAY_READ * (deck.dayRead > 0 && deck.dayAdd > 0 ? deck.dayRead : 0)) * Math.min(s.days, t.hundred);
  v += (POT + POT_READ * deck.potRead) * Math.min(s.pot, top);
  v += HYPE_READ * deck.hypeRead * Math.min(s.hype, HYPE_TOP);
  v += (s.megaphone ? POWER : 0) + (s.chain > 0 ? POWER : 0);
  return v;
}
