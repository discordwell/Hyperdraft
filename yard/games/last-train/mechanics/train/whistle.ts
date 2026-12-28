// The end of the turn (a "whistle" in the code). `whistle` does the payload's turn end in this order, each step but the
// last two stopping once the fight is over:
//
// 1. What each carriage hits for is read, for a foe who goes for the one that hits hardest (`turn.hits`). The foes are
//    settled. From here until the next turn starts the turn is ending: what the train draws and gains is
//    kept for the next turn (types.ts `Promised`). With a foe's train beside hers, the lever moves the one along the other
//    first of all (foe-words/beside.ts).
// 2. What the payload lays is paid for, and then the lever: a card that spends what energy is left, as it couples, spends
//    none of the lever's. The laid cards that do their Play line as well do it, front to back, and then every laid card
//    couples, front to back: those laid in the turn, and those the payload lays. Then each fires once, front to back, in a pass of their own that Drag does not hold, with those laid over a loaded
//    carriage in the turn, and is heard (`coupled`). The foes are settled.
// 3. The lever. A highball: a quick foe makes its move, then the whole train runs again and its Cinders drop. Wide open:
//    every car is set alight, then the same. The foes are settled.
// 4. What listens for the end of the turn hears it (`turnEnd`). The foes are settled.
// 5. Runaway Boiler's burn: for each clause, 1 damage for every `boilerEvery` Heat left.
// 6. The fires: each alight car's count falls by 1, and those at 0 burn up, front to back. Each comes off the train to the
//    discard pile (it answers its own loss) and then every foe takes `burnUp`, the car's own. Its card is promised to the
//    next turn's hand, front one first, unless something else has promised it there or back onto the train. One that can't
//    be destroyed or never burns up stays, and its fire goes out.
// 7. The Cinders in the hand burn, each heard by the train, and `held` says how many: the ash bills them. The foes are
//    settled. Then the bottles a foe handed out leave the hand and the piles: those not drunk are his.
// 8. What waits for the next turn is told: `later`, `laterEnergy` and `laterBlock`; with the moon behind a foe, the energy
//    she has left is part of it (foe-words/moon.ts).
// 9. The train as the foes' turn begins is kept (`turn.lineup`), which their words read, with the cards that stand on the
//    Old Milkers' carriage as the first turn ends (couple.ts `noteFirst`), and what cards played left for
//    this turn is over, but for what keeps the hand, which core asks for next.
//
// What a turn's end will do is this function on a copy (`payload.ts` `forecastOn`), so what is shown is what happens.

import { cindersThrown } from "../ash/tuning.ts";
import type { Laid, Lay, TrainCtx, Whistle } from "../types.ts";
import { at } from "../types.ts";
import { foesThere } from "./aim.ts";
import { hasStood, noteFirst, settleIn, takesPlace } from "./couple.ts";
import { burnCinder } from "./family/load.ts";
import { besideAtEnd } from "./foe-words/beside.ts";
import { bottlesGo } from "./foe-words/bottles.ts";
import { keepsEnergy } from "./foe-words/moon.ts";
import { moveFirst } from "./foe-words/round.ts";
import { settleFoes } from "./foes.ts";
import { happens } from "./hear.ts";
import { holding, reaches, stays, useUp } from "./holds.ts";
import { doesBothLines, linesDone, payLay } from "./lays.ts";
import { leverCost } from "./payload.ts";
import { coupledFlatcars, flatcarOf, freshRun, leave, light, newChain, runTrain } from "./run.ts";
import { isBoxcar } from "./side.ts";
import { standing, strike } from "./strike.ts";
import { coupledInOrder } from "./who.ts";

/** The end of the turn on a payload. */
export function whistle(ctx: TrainCtx, w: Whistle): void {
  const { s, port } = ctx;
  s.turn.hits = port.hits(w);
  settleFoes(ctx);
  s.turn.ending = "laid";
  if (!port.over()) besideAtEnd(ctx, w.lever);
  if (!port.over()) {
    paysFor(ctx, w);
    coupleLaid(ctx);
  }
  // The last lay of the turn is paid for: what comes back to the hand from here on is there for the next.
  delete s.turn.returned;
  if (!port.over() && w.lever !== "end") {
    s.turn.ending = "lever";
    if (w.lever === "wide") fireTrain(ctx);
    highball(ctx);
    settleFoes(ctx);
  }
  s.turn.ending = "end";
  if (!port.over()) {
    happens(ctx, "turnEnd", {}, newChain("hand"));
    settleFoes(ctx);
  }
  if (!port.over()) burnBoiler(ctx);
  if (!port.over()) burnCars(ctx);
  if (!port.over()) burnHand(ctx);
  if (!port.over()) bottlesGo(ctx);
  if (!port.over()) keepsEnergy(ctx);
  if (!port.over() && s.next.draw > 0) port.emit("later", s.next.draw);
  if (!port.over() && s.next.energy > 0) port.emit("laterEnergy", s.next.energy);
  if (!port.over() && s.next.block > 0) port.emit("laterBlock", s.next.block);
  s.turn.lineup = coupledFlatcars(ctx).map((f) => s.cars[at(f)]!);
  s.turn.newest = s.order.at(-1) ?? null;
  noteFirst(ctx);
  s.lasting = s.lasting.filter((l) => l.till !== "turnEnd" || (l.rule.do === "while" && l.rule.what === "keepHand"));
}

const byPlace = (a: Lay, b: Lay): number => a.flatcar - b.flatcar;

/** Step 2, what is paid: each lay is out of the hand before any couples, so a hand of ten has a place for a card laid over, and what hears one couple finds no carriage empty that a card is laid on. */
function paysFor(ctx: TrainCtx, w: Whistle): void {
  const { s, port } = ctx;
  for (const lay of [...w.lays].sort(byPlace)) {
    s.laid.push({ ...lay, ...payLay(ctx, lay.card), from: 0 });
    port.couple(lay.card);
  }
  port.spendEnergy(leverCost(ctx, w.lever));
  // Wide open costs the same whatever makes a Highball cheaper (payload.ts), so it leaves the first free one for later.
  if (w.lever === "highball") useUp(ctx, "highballCost");
}

/** Step 2, the laid cards. */
function coupleLaid(ctx: TrainCtx): void {
  const { s, port, t } = ctx;
  const lays: readonly Laid[] = [...s.laid].sort(byPlace);
  if (lays.length + s.turn.swung.length === 0) return;
  // Before any stands: a card that destroys the back carriage, or lights the last two, would do it to itself.
  for (const l of lays) doesBothLines(ctx, l);
  if (port.over()) return;
  const order = coupledInOrder(ctx);
  for (const lay of lays) takesPlace(ctx, lay, linesDone(ctx, lay) > 0);
  s.order = order.filter((c) => s.order.includes(c));
  // 27 December 2026, a player: Clinker's Cap upgraded the two at the front, and not the first two they had coupled.
  for (const card of s.order) if (lays.some((l) => l.card === card)) hasStood(ctx, card);
  // Each card once, though one laid over, taken off and laid again was laid twice.
  const first = [...new Set([...s.turn.swung, ...lays.map((l) => l.card)])].sort((a, b) => (flatcarOf(ctx, a) ?? 0) - (flatcarOf(ctx, b) ?? 0));
  if (t.firesAtCoupling) s.run = freshRun();
  const chain = newChain("hand");
  for (const card of first) settleIn(ctx, card, t.firesAtCoupling ? holding(ctx, "laidTimes", 1) : 0, chain);
  settleFoes(ctx);
}

/** Wide open: every car not alight yet is set alight, told first with how many. */
function fireTrain(ctx: TrainCtx): void {
  const cold = coupledFlatcars(ctx).filter((f) => ctx.s.alight[String(ctx.s.cars[at(f)])] === undefined);
  ctx.port.emit("wide", cold.length);
  for (const f of cold) light(ctx, f);
}

/** Step 5, told before the health it takes, which the chassis's own line says. */
function burnBoiler(ctx: TrainCtx): void {
  const { s, port, t } = ctx;
  const n = s.turn.boilers * Math.floor(s.heat / holding(ctx, "boilerEvery", t.boilerEvery));
  if (n <= 0) return;
  port.emit("boiler", n);
  port.loseHp(n, null);
}

/** Step 6. A car another's loss took off, or put out, or lit, since the count has nothing to burn up now. */
function burnCars(ctx: TrainCtx): void {
  const { s, port, t } = ctx;
  const up: number[] = [];
  for (const f of coupledFlatcars(ctx)) {
    const uid = s.cars[at(f)]!;
    const left = s.alight[String(uid)];
    if (left === undefined) continue;
    s.alight[String(uid)] = left - 1;
    if (left <= 1) up.push(uid);
  }
  s.turn.counted = true;
  for (const uid of up) {
    const f = flatcarOf(ctx, uid);
    if (f === null || s.alight[String(uid)] === undefined || port.over()) continue;
    if (staysOn(ctx, f)) {
      delete s.alight[String(uid)];
      port.emit("out", 0, { card: uid, flatcar: f });
      continue;
    }
    leave(ctx, f, "discard", undefined, "burnUp");
    isBackNextTurn(ctx, uid);
    ctx.sees?.burnUp?.(uid, t.burnUp);
    const last = { at: { face: "played", card: uid, target: null } as const, chain: newChain("hand"), about: null, dealt: 0, took: 0 };
    for (const foe of foesThere(ctx).map((x) => x.uid)) {
      if (port.over()) break;
      if (standing(ctx, foe)) strike(ctx, last, foe, t.burnUp);
    }
    settleFoes(ctx);
  }
}

/** The card of a carriage that burned up will be in the next turn's hand. A Cinder is burned with it and gone, whatever has promised it back, and a boxcar is no card. */
function isBackNextTurn(ctx: TrainCtx, uid: number): void {
  const { next } = ctx.s;
  if (ctx.port.card(uid).cinder) {
    next.hand = next.hand.filter((c) => c !== uid);
    next.back = next.back.filter((b) => b.card !== uid);
    return ctx.port.away(uid);
  }
  if (isBoxcar(ctx, uid) || next.hand.includes(uid) || next.back.some((b) => b.card === uid)) return;
  next.hand.push(uid);
}

/** Whether a car whose time is up stays: it can't be destroyed, it never burns up, or it is one of the first this fight that don't. */
function staysOn(ctx: TrainCtx, flatcar: number): boolean {
  if (stays(ctx, flatcar) || reaches(ctx, "fireproof", flatcar)) return true;
  const { used } = ctx.s.fight;
  if ((used["spareFires"] ?? 0) >= holding(ctx, "spareFires", 0)) return false;
  used["spareFires"] = (used["spareFires"] ?? 0) + 1;
  return true;
}

/** Step 7, but under the ash's arm `stay`, where a held Cinder goes to the discard pile with the hand. */
function burnHand(ctx: TrainCtx): void {
  const { port, ash } = ctx;
  if (ash.cinders === "stay") return;
  ctx.s.turn.ending = "hand";
  let burned = 0;
  for (const c of port.hand().filter((h) => h.cinder)) {
    if (port.over()) break;
    // One that hears a Cinder burn may have burned the next.
    if (!port.hand().some((h) => h.uid === c.uid)) continue;
    burnCinder(ctx, c.uid);
    burned += 1;
  }
  if (burned > 0) port.emit("held", burned);
  settleFoes(ctx);
}

/**
 * A highball: the foes who move before one do (foe-words/round.ts `moveFirst`), then the whole train runs, ignoring Drag and
 * clearing it, and once more for each of `morePasses`. Then it is told and its Cinders drop, for the cars of its first pass;
 * but for a `clean` one, which throws nothing. Both are Highballs of the turn. Its energy is the caller's. Returns the cars
 * that ran.
 */
export function highball(ctx: TrainCtx, clean = false): number {
  moveFirst(ctx);
  if (ctx.port.over()) return 0;
  const n = runTrain(ctx, "highball");
  for (let i = holding(ctx, "morePasses", 0); i > 0 && !ctx.port.over(); i--) runTrain(ctx, "highball");
  ctx.s.turn.highballed += 1;
  ctx.s.next.highballed = true;
  if (!clean) {
    ctx.port.emit("highball", n);
    ctx.port.drop(cindersThrown(n, holding(ctx, "fewerCinders", 0)));
  }
  return n;
}
