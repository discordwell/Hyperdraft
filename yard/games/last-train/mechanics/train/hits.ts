// A foe's hit on Daisy or on a carriage. Pure over `TrainCtx`.
//
// `carHit` (the module's `beforeBlock`) does all of it but what core does, in this order. It writes what the hit does, so it
// runs only for one that lands: a preview that needs it runs on a copy of the fight.
// 1. While a `noHits` holds nothing comes of it: no Block goes, no carriage. `softer` takes its share off the first of the turn.
// 2. The carriage it is aimed at, by its `CarFlag` (foe-words/cars.ts): none there, it lands on Daisy.
// 3. Her Block meets it, but for what the Strength of a foe with `past` adds to it. What gets past destroys a carriage that `saves` her from all of it, and then it deals nothing, her Block kept too.
// 4. Else the carriage takes its part of that (`takes`) and is destroyed, and of a hit that goes `through`, each one behind
//    it takes its part in turn. Under fork F4's `carHit: "hold"` a carriage goes with the last of its Hold.
// 5. While something is left for Daisy, each carriage that `saves` her from so much is destroyed, front to back, and takes that
//    off it.
// 6. Daisy takes the rest.
//
// `hitLanded` (its `afterHit`): once it has landed it is heard: that Block took all of it (`stopped`), the carriage it was
// aimed at (`struck`), and that a foe has hit (`foeHits`, whatever came of it). A carriage the hit destroyed hears it too: it
// stood there as it landed. What became of the hit is kept from the one step to the other in `turn.landing`.
//
// `keptBlock` and `blockToHeat`: what becomes of the Block you still have as your turn starts.

import type { HitAnswer } from "../../../../packages/core/src/index.ts";
import type { FoeCar, Hears, Landing, StandingName, TrainCtx } from "../types.ts";
import { THROUGH, at } from "../types.ts";
import { FOE_CAR, foesCar, isFoeCar } from "./foe-words/cars.ts";
import { HIT_WORDS } from "./foe-words/hurt.ts";
import { pastBlock } from "./foe-words/past.ts";
import { settleFoes } from "./foes.ts";
import type { About } from "./hear.ts";
import { answer, happens, hear, tallied } from "./hear.ts";
import type { Held } from "./holds.ts";
import { held, holding, holdsNow, useOne, wear } from "./holds.ts";
import { leave, newChain, sitsOut } from "./run.ts";
import { sideOf } from "./side.ts";
import { coupledFlatcars, laidStand } from "./who.ts";
import { tellsTheirs } from "./whose.ts";

/** A foe's hit as it comes: its number before Block, its words, and the foe, or null. */
type Hit = { readonly amount: number; readonly flags: readonly string[]; readonly source: number | null };

/** The carriage an attack's word aims at, or null for a word that aims at none. */
export function carFlag(flag: string): FoeCar | null {
  const car = flag.startsWith("car:") ? flag.slice("car:".length) : "";
  return isFoeCar(car) ? car : null;
}

/**
 * A hit on Daisy at the step before Block: what passes on, and whether Block meets it. `block`: her Block now. `pass` is
 * Block's share and Daisy's, so Block (which meets `pass` first) takes its own and she the rest; what core tells as taken
 * is the carriages' share and what came to nothing (T5 r1 finding 3: a 1-energy car took a 26 whole).
 */
export function carHit(ctx: TrainCtx, hit: Hit, block: number): HitAnswer {
  laidStand(ctx);
  const { port, s } = ctx;
  const { turn } = s;
  const had = port.block();
  const landing: Landing = { struck: aimedAt(ctx, hit), none: 0, took: [], gone: [] };
  turn.landing = landing;
  const n = lands(ctx, hit.amount);
  landing.none = hit.amount - n;
  const stops = n - Math.min(n, pastBlock(ctx, hit.source));
  const over = n - Math.min(stops, Math.max(0, block));
  turn.stops = n > 0 && over === 0;
  if (over > 0 && saves(ctx, landing, n)) return { pass: 0, block: true };
  let pass = n - (over > 0 ? carsTake(ctx, landing, over, hit.flags.includes(THROUGH)) : 0);
  // Block gained as a carriage went meets what is left of the hit too.
  const past = (): number => pass - Math.min(pass, stops, Math.max(0, block + port.block() - had));
  for (const h of over > 0 ? held(ctx, "saves") : []) {
    if (h.rule.n === undefined || past() <= 0 || port.over() || !goesForHer(ctx, landing, h)) continue;
    const less = Math.min(h.rule.n, past());
    landing.took.push({ card: h.card!, flatcar: h.flatcar!, n: less });
    pass -= less;
  }
  // What a carriage did as it went won the fight: nothing of the hit is left to land.
  if (over > 0 && port.over()) {
    landing.none += pass;
    return { pass: 0, block: true };
  }
  const reaches = past();
  if (hit.source !== null && reaches > 0) turn.reached[String(hit.source)] = (turn.reached[String(hit.source)] ?? 0) + reaches;
  return { pass, block: true, ...(stops === n ? {} : { stops }) };
}

/** The carriage a hit is aimed at, or null: it is aimed at none, or none is there. */
function aimedAt(ctx: TrainCtx, hit: Hit): Landing["struck"] {
  const car = hit.flags.map(carFlag).find((c) => c !== null) ?? null;
  const flatcar = car === null ? null : foesCar(ctx, car, hit.source);
  return flatcar === null ? null : { card: ctx.s.cars[at(flatcar)]!, flatcar };
}

/** How much of a hit lands: none while `noHits` holds, and less for each `softer` that has met none this turn. */
function lands(ctx: TrainCtx, amount: number): number {
  if (holdsNow(ctx, "noHits")) return 0;
  const { used } = ctx.s.turn;
  let n = amount;
  for (const h of held(ctx, "softer")) {
    if (used[h.key] !== undefined) continue;
    used[h.key] = 1;
    n -= h.rule.n;
  }
  return Math.max(0, n);
}

/** The first carriage that `saves` her from a whole hit is destroyed in its place, whatever the hit was aimed at. */
function saves(ctx: TrainCtx, landing: Landing, n: number): boolean {
  const h = held(ctx, "saves").find((x) => x.rule.n === undefined && goesForHer(ctx, landing, x));
  if (h === undefined) return false;
  landing.took.push({ card: h.card!, flatcar: h.flatcar!, n });
  return true;
}

/** A carriage that `saves` is destroyed for it. False for one that can't be destroyed, which saves nobody, and for one gone already. */
function goesForHer(ctx: TrainCtx, landing: Landing, h: Held<"saves">): boolean {
  if (h.card === null || h.flatcar === null || ctx.s.cars[at(h.flatcar)] !== h.card) return false;
  if (!destroys(ctx, landing, h.flatcar, "discard", h.rule.n === undefined ? "saved" : undefined)) return false;
  tellsTheirs(ctx, h.rule, h.card, h.flatcar);
  useOne(ctx, h);
  if (h.rule.rest === true) ctx.s.lasting.push({ key: `saved.${h.card}.${ctx.port.turn()}`, by: h.card, rule: { do: "while", what: "noHits", till: "nextTurn" }, till: "nextTurn" });
  return true;
}

/** What the carriages take of the `over` that gets past Block: the one the hit is aimed at, and where it goes `through`, each one behind. */
function carsTake(ctx: TrainCtx, landing: Landing, over: number, through: boolean): number {
  let left = over;
  let flatcar = landing.struck?.flatcar ?? null;
  while (flatcar !== null && left > 0 && !ctx.port.over()) {
    const from: number = flatcar;
    const card = ctx.s.cars[at(from)]!;
    const { n, to, whole } = takes(ctx, from, left);
    left -= n;
    landing.took.push({ card, flatcar: from, n });
    if (to !== null && destroys(ctx, landing, from, to, whole ? "saved" : undefined) && to === "hand") ctx.port.emit("returned", 0, { card });
    flatcar = through ? (coupledFlatcars(ctx).find((f) => f > from && !landing.took.some((x) => x.card === ctx.s.cars[at(f)])) ?? null) : null;
  }
  return over - left;
}

/**
 * What the carriage on this flatcar takes of `over`, and where its card goes if that destroys it (null: it stays). One that
 * `takesAll` stops the hit (`whole`), one that `holds` takes its number in all before it goes, and any other up to
 * `carHolds` of a hit. One worn out that something kept on the train is a carriage as any other.
 */
function takes(ctx: TrainCtx, flatcar: number, over: number): { readonly n: number; readonly to: "discard" | "hand" | null; readonly whole: boolean } {
  const { s, t } = ctx;
  const own = <W extends StandingName>(what: W) => held(ctx, what).filter((h) => h.flatcar === flatcar).map((h) => h.rule);
  const all = own("takesAll");
  const whole = all.length > 0;
  const to = all.some((r) => r.to === "hand") ? "hand" : "discard";
  const card = String(s.cars[at(flatcar)]);
  const { inAll, worn } = wear(ctx, flatcar);
  if (worn < inAll) {
    const n = whole ? over : Math.min(over, inAll - worn);
    s.fight.worn[card] = worn + n;
    return { n, to: worn + n >= inAll ? to : null, whole };
  }
  if (whole) return { n: over, to, whole };
  const most = holding(ctx, "carHolds", t.hold);
  if (t.carHit === "loose") return { n: Math.min(over, most), to, whole };
  const k = at(flatcar);
  const had = s.holds[k] ?? most;
  if (over < had) {
    s.holds[k] = had - over;
    return { n: over, to: null, whole };
  }
  delete s.holds[k];
  return { n: had, to, whole };
}

/** The hit destroys the carriage on this flatcar; unless it sat out, it still hears the hit once that has landed (`Landing.gone`). False where it can't be destroyed. */
function destroys(ctx: TrainCtx, landing: Landing, flatcar: number, to: "discard" | "hand", told?: string): boolean {
  const card = ctx.s.cars[at(flatcar)]!;
  const side = sitsOut(ctx, flatcar, "hand") ? null : sideOf(ctx, card);
  if (leave(ctx, flatcar, to, undefined, told) === null) return false;
  if (side?.some((a) => a.do === "on") === true) landing.gone.push({ card, flatcar, side });
  settleFoes(ctx);
  return true;
}

/** The hit `carHit` met has landed: it is heard. */
export function hitLanded(ctx: TrainCtx, source: number | null): void {
  const { turn } = ctx.s;
  const { stops, landing } = turn;
  turn.stops = false;
  turn.landing = null;
  const about = { foe: source };
  if (stops) heard(ctx, "stopped", about, landing);
  if (landing?.struck != null) heard(ctx, "struck", { ...about, ...landing.struck }, landing);
  heard(ctx, "foeHits", about, landing);
  settleFoes(ctx);
}

/** What a hit did is heard: by the carriages it destroyed, then by the train. */
function heard(ctx: TrainCtx, what: Hears, about: About, landing: Landing | null): void {
  const nth = tallied(ctx, what);
  const chain = newChain("hand");
  for (const { card, flatcar, side } of landing?.gone ?? []) {
    const dealt = answer(ctx, side, { face: "coupled", card, flatcar, activated: false, by: null, root: card, heard: true }, String(card), what, about, nth, chain);
    if (dealt > 0) happens(ctx, "dealt", { card, flatcar: null, n: dealt }, chain);
  }
  hear(ctx, what, about, nth, chain);
}

/**
 * The train's words for a car flag on an attack, or null for a word it does not read. `mine`: on a fight's intent, the
 * flatcar the hitting foe stands on, null when it stands on none (undefined: not on a fight). A hit on the car it
 * stands on, from a foe on no car, lands on Daisy, and says so (T5 r1 finding 8: a decoy laid where the words pointed
 * took nothing).
 */
export function hitWords(flag: string, mine?: number | null): string | null {
  if (flag === THROUGH) return HIT_WORDS[THROUGH].says();
  const car = carFlag(flag);
  if (car === null) return null;
  return car === "mine" && mine === null ? "it stands on no carriage, so it hits you" : `on ${FOE_CAR[car]}`;
}

/** The Block she still has as a turn starts, noted before it goes (`blockLeft`). */
export function noteBlockLeft(ctx: TrainCtx, n: number): void {
  if (n > 0) ctx.s.fight.blockLeft = { turn: ctx.port.turn(), n };
}

/** The Block core leaves you as your turn starts: up to what a `keepBlock` keeps, and all of it for a `blockToHeat` to take. Core asks it only where there is some, and then what there was is noted. */
export function keptBlock(ctx: TrainCtx): number {
  const block = ctx.port.block();
  noteBlockLeft(ctx, block);
  return holding(ctx, "blockToHeat", 0) > 0 ? block : Math.min(block, holding(ctx, "keepBlock", 0));
}

/** As your turn starts, the Block you still have becomes Heat, and none is left to keep. */
export function blockToHeat(ctx: TrainCtx): void {
  const block = ctx.port.block();
  const n = holding(ctx, "blockToHeat", 0) * block;
  if (n <= 0) return;
  ctx.port.loseBlock(block);
  ctx.s.heat += n;
  ctx.s.turn.heat += n;
  ctx.port.emit("heat", n);
}
