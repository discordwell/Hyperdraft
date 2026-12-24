// END TURN, in the order of rules 2, and a strike made now, in the middle of her turn (rules 5).
//
// The eaters eat (kin that race her for the food before them); the strikers set out, each gulping and doing what it does as it strikes; the kin choose whom to block;
// then the strikes land one after another in the order the strikers were sent, each finished with all it set off before the
// next, so one that sinks before its strike does not strike, and its numbers are read as it lands. Then what says "as your
// turn ends", the mana and the hand; and the hunt's turn begins with its Sting.
//
// The orders stand in `s.orders` from the press until her next turn starts: the strikers are read from them, so one that
// joins the strike (Lantern Shark's fry) is one more order, and one that only joins the floor does not strike.

import type { EncSim, EnemyUid, TurnEnd } from "../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../packages/core/src/index.ts";
import type { Cause, Ev, FallPayload, FallState, Follower, Order } from "../types.ts";
import { FALL_EV, inPlace, parsePayload } from "../types.ts";
import { FIRST, LANDED, blocksNow, blowHeard, goesThrough, guardsSet, hitsFoe, lightsFall, setsForth, shellBack, strikeParts, throughLoss, together } from "./block.ts";
import { FALL_SOURCE, foeCause, foeData, foeTakes, huntBegins, ruleCause } from "./foes.ts";
import { anyStatic, byId, foeMark, gulpOf, keepsakeOf, keepsakeStatic, kinPower, leftOf, stands, staticOf, strikesOf, theHunter, topOf } from "./floor.ts";
import { spendExtra } from "./hand.ts";
import { loseMana } from "./mana.ts";
import { ownHears, ownHides, ownHoldsOut } from "./own.ts";
import { isPart, partsOf, standsIn } from "./parts.ts";
import { ordersTaken } from "./payload.ts";
import { ENDED, atOnce, bearerId, happen, hurtFrom, oneThing, tell } from "./queue.ts";
import { fallTuning } from "./tuning.ts";
import { gulp } from "./verbs/food.ts";
import { LAST_BLOW } from "./verbs/index.ts";
import { sting } from "./verbs/mark.ts";

/** The followers with an order of these kinds that still stand, in the order they were given it. */
const ordered = (s: FallState, ...kinds: readonly ("s" | "e" | "g")[]): readonly Follower[] =>
  s.orders.flatMap((o) => (kinds.some((k) => k === o.kind) ? (s.followers.find((f) => f.id === o.follower) ?? []) : []));
export const strikersOf = (s: FallState): readonly Follower[] => ordered(s, "s");
/** Each of `who` once, read anew after each: one that left and joined again meanwhile is another follower with the same order. */
function eachOnce(s: FallState, who: () => readonly Follower[], act: (f: Follower) => void): void {
  const done = new Set<string>();
  for (;;) {
    const f = who().find((x) => !done.has(bearerId(s, x)));
    if (f === undefined) return;
    done.add(bearerId(s, f));
    act(f);
  }
}

/** What one takes when it is told to eat. */
export const eatsUpTo = (es: EncSim, s: FallState): number => Math.max(fallTuning(es.game).eat, anyStatic(es, s, "eat"));

// ---- one strike ------------------------------------------------------------------------------------------------------------

/** Whether it still stands with some toughness left: one that sinks before its strike does not strike. */
const fit = (es: EncSim, s: FallState, f: Follower): boolean => es.enc.outcome === null && stands(s, f) && leftOf(es, s, f) > 0;

/** It sets out on a strike: it gulps, and does what it does as it strikes, before the strike lands. Returns whether it still can. */
function setsOut(es: EncSim, s: FallState, f: Follower, cause: Cause): boolean {
  s.flags[FIRST] ??= f.id;
  setsForth(s, f);
  const n = gulpOf(es, s, f);
  if (n > 0) oneThing(es, s, () => gulp(es, s, f, n, cause, "gulp"));
  if (fit(es, s, f)) atOnce(es, s, { what: "strikes", who: { f: f.id }, n: 1, cause });
  return fit(es, s, f);
}

/** The part of the hunter its strike lands on where nothing blocks it: the one it was sent at while that stands, else the one that has what comes for the hunter. Null for the hunter itself. */
function sentAt(es: EncSim, s: FallState, f: Follower): EnemyUid | null {
  const at = s.orders.find((o) => o.follower === f.id)?.at;
  return (partsOf(es, s).find((e) => (e.uid as number) === at) ?? standsIn(es, s))?.uid ?? null;
}

/**
 * Its strike lands: on the kin that blocks it, and past it with Through, or on the hunter. Both blows are read before
 * either lands, and all it sets off is finished before this returns. Returns what it took off the hunter.
 */
function lands(es: EncSim, s: FallState, f: Follower, cause: Cause, o: { readonly kin: EnemyUid | null; readonly unhurt?: boolean }): number {
  let took = 0;
  const parts = strikeParts(es, s, f);
  const power = parts.reduce((n, p) => n + p.n, 0);
  const first = parts.find((p) => p.by === "first");
  const met = o.kin === null ? null : enemyByUid(es, o.kin);
  const kin = met === null || met.hp <= 0 ? null : met;
  const foe = kin === null ? null : foeData(es, kin);
  const who = { f: f.id } as const;
  oneThing(es, s, () => {
    const heard: Ev[] = [];
    const through = goesThrough(es, s, f);
    s.flags[FIRST] = LANDED;
    let past = power;
    if (kin !== null) {
      // A part of the hunter is struck as the hunter is: it does not hit her striker back, though its threads sting whatever touches it.
      const back = o.unhurt === true || isPart(s, kin) ? null : Math.max(0, kinPower(es, s, kin) - staticOf(es, s, f, "shell"));
      const room = Math.max(0, leftOf(es, s, f));
      past = through ? Math.max(0, power - (foe?.shell ?? 0) - kin.hp - throughLoss(fallTuning(es.game), 0)) : 0;
      heard.push(...hitsFoe(es, s, f, kin, power));
      if (back !== null) {
        f.damage += back;
        const kins = foeCause(es, kin.uid);
        hurtFrom(f, kins);
        const own = { who, foe: { e: kin.uid }, cause: kins } as const;
        tell(es, s, FALL_EV.hurt, Math.min(back, room), own);
        heard.push({ what: "struck", n: back, ...own });
      }
    }
    const hunter = theHunter(es);
    if (past > 0 && hunter !== null && ownHides(es, s, f, power)) tell(es, s, FALL_EV.unfound, 0, { who, foe: { e: hunter }, cause });
    else if (past > 0 && hunter !== null) {
      const chip = first === undefined ? undefined : keepsakeOf(es, s, "firststriker", first.n);
      const own = { who, foe: { e: hunter }, cause, ...(chip === undefined ? {} : { keepsake: chip }) } as const;
      const lost = foeTakes(es, s, hunter, past, FALL_SOURCE, { cause, told: (n, on) => tell(es, s, FALL_EV.strike, n, { ...own, foe: { e: on }, ...(kin === null ? {} : { past: true }) }) });
      // One of which nothing lands is told all the same: her fish went, and what stopped it is to be seen.
      if (lost === 0 && es.enc.outcome === null) tell(es, s, FALL_EV.strike, 0, kin === null ? own : { ...own, past: true });
      took = lost;
      if (lost > 0 && es.enc.outcome !== null) s.flags[LAST_BLOW] = f.id;
      if (lost > 0) heard.push({ what: "hurts", n: lost, ...own, ...(kin === null ? {} : { blocked: true }) });
    }
    blowHeard(es, s, heard);
    if (kin !== null && o.unhurt !== true && !isPart(s, kin)) shellBack(es, s, f, kin.uid, Math.min(kinPower(es, s, kin), staticOf(es, s, f, "shell")));
    if (kin !== null && foe?.threads !== undefined && o.unhurt !== true) sting(es, s, f, foe.threads, foeCause(es, kin.uid), { e: kin.uid });
  });
  return took;
}

/** The kin blocks: it is told, and has blocked this turn. */
function blocks(es: EncSim, s: FallState, kin: EnemyUid, f: Follower): void {
  foeMark(s, kin).blocked = true;
  const e = enemyByUid(es, kin);
  tell(es, s, FALL_EV.block, f.id, { who: { f: f.id }, foe: { e: kin }, cause: ruleCause(e !== null && ownHoldsOut(es, s, e) ? "own" : "block") });
}

/**
 * It strikes now, once: new or tapped, and is not tapped by it. `clear`: nothing blocks it. `unhurt`: it is not struck back.
 * `at`: this kin and no other, whether or not it could block. `together`: how many strike now, one after another. Returns
 * what it took off the hunter.
 */
export function strikeNow(es: EncSim, s: FallState, who: Follower, cause: Cause, o: { readonly clear?: boolean; readonly unhurt?: boolean; readonly at?: EnemyUid; readonly together?: number } = {}): number {
  const f = topOf(s, who);
  if (!fit(es, s, f) || !setsOut(es, s, f, cause)) return 0;
  let kin: EnemyUid | null = o.at ?? null;
  if (o.at === undefined) {
    const block = blocksNow(es, s, [f], { together: o.together ?? 1, times: 1, ...(o.clear === undefined ? {} : { clear: o.clear }) })[0];
    if (block !== undefined) {
      kin = block.kin as EnemyUid;
      blocks(es, s, kin, f);
    }
  }
  const lost = lands(es, s, f, cause, { kin: kin ?? sentAt(es, s, f), ...(o.unhurt === undefined ? {} : { unhurt: o.unhurt }) });
  ownHears(es, s, "struck", f, lost);
  return lost;
}

// ---- the round ---------------------------------------------------------------------------------------------------------------

const STRIKE = ruleCause("strike");

/** END TURN is pressed with these orders. The eaters eat and are tapped; then the strikers set out. Returns those that did (`bearerId`). */
export function setOut(es: EncSim, s: FallState, orders: readonly Order[]): ReadonlySet<string> {
  s.flags[ENDED] = 1;
  s.orders = [...ordersTaken(es, s, inPlace(orders))];
  const out = new Set<string>();
  eachOnce(s, () => ordered(s, "e"), (f) => {
    if (!fit(es, s, f)) return;
    f.tapped = true;
    oneThing(es, s, () => gulp(es, s, f, eatsUpTo(es, s), ruleCause("eat"), "eat"));
  });
  const strikers = strikersOf(s);
  if (strikers.length > 1) happen(es, s, { what: "massstrike", who: { f: strikers[0]!.id }, n: strikers.length, cause: STRIKE });
  for (const f of strikersOf(s)) {
    if (!fit(es, s, f) || strikesOf(es, s, f) <= 0) continue;
    setsOut(es, s, f, STRIKE);
    out.add(bearerId(s, f));
  }
  return out;
}

/**
 * Step 4: the strikes land, one after another. One that strikes more than once sets out again before each after its first.
 * How often is asked before each: a strike it is given while it strikes is a strike it makes.
 */
function strikes(es: EncSim, s: FallState, out: ReadonlySet<string>, before: ReadonlyMap<string, EnemyUid>): void {
  const done = new Set<string>();
  for (;;) {
    const f = strikersOf(s).find((x) => !done.has(bearerId(s, x)));
    if (f === undefined || es.enc.outcome !== null) return;
    const one = bearerId(s, f);
    done.add(one);
    let lost = 0;
    for (let i = 0; i < strikesOf(es, s, f) && fit(es, s, f); i++) {
      if ((i > 0 || !out.has(one)) && !setsOut(es, s, f, STRIKE)) break;
      lost += lands(es, s, f, STRIKE, { kin: before.get(one) ?? sentAt(es, s, f) });
    }
    f.tapped = true;
    ownHears(es, s, "struck", f, lost);
  }
}

/** Those told to guard stand to it, once the strikers have struck: "when it guards", whether or not a strike meets it. */
function guardsStand(es: EncSim, s: FallState): void {
  for (const f of ordered(s, "g")) if (fit(es, s, f)) atOnce(es, s, { what: "guards", who: { f: f.id }, n: 1, cause: ruleCause("guard") });
}

/** With the Gizzard Stone those that guard or eat gulp too, at least so much, once the strikers have; a Tongue Louse has its host gulp as it guards. */
function restGulps(es: EncSim, s: FallState): void {
  const least = keepsakeStatic(es, s, "gulp_any");
  const all = least > 0;
  eachOnce(s, () => (all ? ordered(s, "e", "g") : ordered(s, "g").filter((f) => staticOf(es, s, f, "host_gulp_guard") > 0)), (f) => {
    const n = Math.max(gulpOf(es, s, f), least);
    if (n > 0 && fit(es, s, f)) oneThing(es, s, () => gulp(es, s, f, n, ruleCause("gulp"), "gulp"));
  });
}

const NONE: FallPayload = { orders: [], spend: [] };

/** END TURN with these orders, up to the moment that what is over her hand's limit goes. Returns whether the fight goes on. */
export function playsOut(es: EncSim, s: FallState, orders: readonly Order[]): boolean {
  const out = setOut(es, s, orders);
  if (es.enc.outcome !== null) return false;
  const pairs = blocksNow(es, s, strikersOf(s), { together: together(s) });
  for (const b of pairs) blocks(es, s, b.kin as EnemyUid, byId(s, b.striker)!);
  strikes(es, s, out, new Map(pairs.map((b) => [bearerId(s, byId(s, b.striker)!), b.kin as EnemyUid])));
  guardsStand(es, s);
  restGulps(es, s);
  if (es.enc.outcome !== null) return false;

  happen(es, s, { what: "ends", who: null, n: 0, cause: ruleCause("ends") });
  if (es.enc.outcome !== null) return false;

  loseMana(es, s);
  return true;
}

/** The module's `hooks.turnEnd`. */
export function fallTurnEnd(es: EncSim, s: FallState, end: TurnEnd): void {
  const parsed = parsePayload(end.payload);
  const p = "refused" in parsed ? NONE : parsed;
  if (!playsOut(es, s, p.orders)) return;
  spendExtra(es, s, p.spend);
  guardsSet(es, s);
  huntBegins(es, s);
  lightsFall(es, s, p.light ?? []);
}
