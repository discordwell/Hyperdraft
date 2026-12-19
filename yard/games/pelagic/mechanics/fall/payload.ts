// The end of the turn's payloads (T4 unit fall-round; 6.1 `endTurn`, promises 4, 5, 9, 14). The payload is types.ts
// `FallPayload`, written by `payloadText` and read by `parsePayload`; nothing else writes or reads its form.
//
// - `none`: "", every follower waits, no ink, no bite, no spend; the round takes it in every state;
// - `menu`: the proposed orders (strike with what lives through its block and has power, tend with a powerless tender,
//   eat with the rest while the fall lasts, the free followers spread over the shown strikes) with ink and with the Bite, then each other order plan, then `none`;
//   each names the newest in `;spend:` while the hand is over its limit;
// - `problem`: a follower not on the floor; a new follower set to strike, eat or tend; a tend without Tend; a guard
//   naming no strike, or one the hunt does not show; an Eat on a fall that is empty when that eater eats; an ink the
//   ink refuses (`inkRefused` in ink/bill.ts, read, never run); a Bite at its price or less of her health, or under
//   F13's `byRule` arm; a spend naming a card not in the hand, twice, or more than the extra; each in words;
// - `cards`: the uids the payload spends; `read`: a typed turn (in `name`'s words, the payload's own form, or "end
//   turn"); `forecast`: the cards the turn's end fires (each follower's `strikes`, `eats`, `turnEnd` and `shoalStrike`
//   triggers, by its card), by running the round on the copy core gives;
// - `search.seeds`: "" and the order plans (six order plans by four guard plans), each with ink off and on and the
//   Bite off and on where she may take them, naming no spend, each one `problem` takes;
// - `search.grow`: one more order, given to any follower the payload leaves waiting, in every place (any follower,
//   whatever its number), or one more flag: the X4-contract's "growth in every order" for orders. No `reorder`.

import type { CardUid, EncSim, EndTurnPayloads, EnemyUid, Game } from "../../../../packages/core/src/index.ts";
import { cardId, enemyByUid, enemyDef } from "../../../../packages/core/src/index.ts";
import { FRY } from "../../content/keys.ts";
import { inkGiven, inkRefused } from "../ink/bill.ts";
import { fallOf, inkOf } from "../state.ts";
import type { FallPayload, FallState, Follower, Order, StrikeRef } from "../types.ts";
import { parsePayload, payloadText } from "../types.ts";
import type { ShownStrike } from "./block.ts";
import { shownStrikes } from "./block.ts";
import { idOf } from "./data.ts";
import { powerOf, sizeOf, theHunter } from "./floor.ts";
import { handExtra } from "./hand.ts";
import { bitePrice, blockHits, byJoined, fallTurnEnd, firesOf, followerById, keepsake, keepsakeN, keywordN, kinBlocks, toughLeft } from "./round.ts";
import { fallTuning } from "./tuning.ts";

const NONE = "";

/** A follower as the screens name it: its card's name, "Fry", or the kit piece's key. */
export function followerName(game: Game, f: Follower): string {
  if (f.kind === FRY) return "Fry";
  return game.content.cards[cardId(idOf(f.kind))]?.name ?? f.kind;
}

// ---- the plans: the orders the game proposes and the search starts from ------------------------------------------

type Plan = ReadonlyMap<number, Order>;

/** What the plans read of the floor: who is ready, who is new, the strikes worth a guard (a strike that lands). */
type Floor = { readonly es: EncSim; readonly s: FallState; readonly ready: readonly Follower[]; readonly fresh: readonly Follower[]; readonly strikes: readonly ShownStrike[] };

function floorOf(es: EncSim, s: FallState): Floor {
  const lands = (x: ShownStrike) => !(x.flags.includes("atGlow") && !s.glowing);
  const strikes = [...shownStrikes(es).filter(lands)].sort((a, b) => b.amount * b.times - a.amount * a.times);
  const all = byJoined(s.followers);
  return { es, s, ready: all.filter((f) => !f.isNew && !f.rested), fresh: all.filter((f) => f.isNew), strikes };
}

const order = (f: Follower, kind: Order["kind"], guards?: StrikeRef): Order => (guards === undefined ? { follower: f.id, kind } : { follower: f.id, kind, guards });

/** Gives each of `fs` an Eat while the fall lasts at 6a, the rest `rest` (or nothing). */
function eatWhileFood(fl: Floor, fs: readonly Follower[], rest: Order["kind"] | null, into: Map<number, Order>): void {
  const eat = fallTuning(fl.es.game).eat + keepsakeN(fl.es, "eatMore");
  let food = fl.s.fall;
  for (const f of fs) {
    if (food > 0) {
      into.set(f.id, order(f, "e"));
      food -= Math.min(eat, food);
    } else if (rest !== null) into.set(f.id, order(f, rest));
  }
}

/** The six order plans for the ready followers (strike, eat first, gorge, tend, strike safe, hold). */
function orderPlans(fl: Floor): Plan[] {
  const { es, s, ready } = fl;
  const { game } = es;
  const strikeAll = new Map(ready.map((f) => [f.id, order(f, "s")]));
  const eatFirst = new Map<number, Order>();
  eatWhileFood(fl, ready, "s", eatFirst);
  const gorge = new Map<number, Order>();
  const gulpers = ready.filter((f) => keywordN(game, f, "gulp") > 0);
  for (const f of gulpers) gorge.set(f.id, order(f, "s"));
  eatWhileFood(fl, ready.filter((f) => !gorge.has(f.id)), "s", gorge);
  const tend = new Map(ready.map((f) => [f.id, order(f, keywordN(game, f, "tend") > 0 ? "t" : "s")]));
  // Strike with what lives through the kin's blocks; the rest eat while the fall lasts, then wait.
  const blocks = kinBlocks(es, s, [...strikeAll.values()]);
  const dies = (f: Follower) => {
    const b = blocks.find((x) => x.striker === f.id);
    const kin = b === undefined ? null : enemyByUid(es, b.kin as EnemyUid);
    return kin !== null && blockHits(es, s, kin, f) >= toughLeft(es, s, f);
  };
  // A follower with no power strikes for nothing: one with Tend tends, and the rest eat while the fall lasts.
  const strikes = (f: Follower) => !dies(f) && powerOf(es, s, f) > 0;
  const safe = new Map(ready.filter(strikes).map((f) => [f.id, order(f, "s")]));
  for (const f of ready) if (!strikes(f) && keywordN(game, f, "tend") > 0) safe.set(f.id, order(f, "t"));
  eatWhileFood(fl, ready.filter((f) => !safe.has(f.id)), null, safe);
  const hold = new Map<number, Order>();
  eatWhileFood(fl, ready, null, hold);
  return [safe, strikeAll, eatFirst, gorge, tend, hold];
}

/** Guards over shown strikes, the biggest follower to the biggest strike, round and round. */
function spread(fl: Floor, fs: readonly Follower[], into: Map<number, Order>): void {
  if (fl.strikes.length === 0) return;
  const bySize = [...fs].sort((a, b) => sizeOf(fl.es, fl.s, b) - sizeOf(fl.es, fl.s, a) || a.joined - b.joined);
  bySize.forEach((f, i) => into.set(f.id, order(f, "g", fl.strikes[i % fl.strikes.length]!.ref)));
}

/** The four guard plans over a plan's free followers (the waiting and the new): none, the hunter's strike, spread, everyone spread. */
function guardPlans(fl: Floor, plan: Plan): Plan[] {
  const free = [...fl.ready, ...fl.fresh].filter((f) => !plan.has(f.id));
  const wall = new Map(plan);
  const hunter = fl.strikes.find((x) => x.ref === "h") ?? fl.strikes[0];
  if (hunter !== undefined) for (const f of free) wall.set(f.id, order(f, "g", hunter.ref));
  const spreadOut = new Map(plan);
  spread(fl, free, spreadOut);
  const all = new Map<number, Order>();
  spread(fl, [...fl.ready, ...fl.fresh], all);
  return [plan, wall, spreadOut, all];
}

const asPayload = (plan: Plan, ink = false, bite = false): FallPayload => ({ orders: [...plan.values()], ink, bite, spend: [] });

/** Whether a payload's ink and Bite flags change anything now: the first ink of a fight is given (5), the Bite needs a hunter. */
function flagsOpen(es: EncSim, s: FallState): { readonly ink: boolean; readonly bite: boolean } {
  const ink = inkOf(es);
  const given = ink !== null && inkGiven(es, ink);
  const bite = fallTuning(es.game).bite.form !== "byRule" && theHunter(es) !== null && es.run.hp > bitePrice(es.game, s);
  return { ink: ink !== null && !given, bite };
}

/** The distinct payloads of these, in order, that `problem` takes. */
function taken(es: EncSim, ps: readonly FallPayload[]): string[] {
  const out: string[] = [];
  for (const p of ps) {
    const text = payloadText(p);
    if (!out.includes(text) && problemOf(es, text) === null) out.push(text);
  }
  return out;
}

function seedsOf(es: EncSim): readonly string[] {
  const s = fallOf(es);
  if (s === null) return [NONE];
  const fl = floorOf(es, s);
  const open = flagsOpen(es, s);
  const out: FallPayload[] = [asPayload(new Map())];
  for (const o of orderPlans(fl))
    for (const plan of guardPlans(fl, o))
      for (const ink of open.ink ? [false, true] : [false]) for (const bite of open.bite ? [false, true] : [false]) out.push(asPayload(plan, ink, bite));
  return taken(es, out);
}

/** The payload with the newest cards named in `;spend:` while the hand is over its limit. */
function withSpend(es: EncSim, text: string): string {
  const extra = handExtra(es);
  const p = parsePayload(text);
  if (extra <= 0 || "refused" in p) return text;
  return payloadText({ ...p, spend: es.enc.piles.hand.slice(-extra).map((h) => h.uid as number) });
}

function menuOf(es: EncSim): readonly string[] {
  const s = fallOf(es);
  if (s === null) return [NONE];
  const fl = floorOf(es, s);
  const open = flagsOpen(es, s);
  const orders = orderPlans(fl);
  const proposed = guardPlans(fl, orders[0]!)[2]!;
  const listed: FallPayload[] = [asPayload(proposed)];
  if (open.ink) listed.push(asPayload(proposed, true));
  if (open.bite) listed.push(asPayload(proposed, false, true));
  for (const o of orders.slice(1)) listed.push(asPayload(guardPlans(fl, o)[2]!));
  listed.push(asPayload(guardPlans(fl, orders[orders.length - 1]!)[3]!), asPayload(new Map()));
  return taken(es, listed).map((p) => withSpend(es, p));
}

function growOf(es: EncSim, payload: string): readonly string[] {
  const p = parsePayload(payload);
  const s = fallOf(es);
  if ("refused" in p || s === null || problemOf(es, payload) !== null) return [];
  const fl = floorOf(es, s);
  const named = new Set(p.orders.filter((o) => o.kind !== "w").map((o) => o.follower));
  const refs = [...new Set(fl.strikes.map((x) => x.ref))];
  const out: FallPayload[] = [];
  const add = (o: Order) => out.push({ ...p, orders: [...p.orders.filter((x) => x.follower !== o.follower), o] });
  for (const f of byJoined(s.followers)) {
    if (named.has(f.id)) continue;
    if (!f.isNew && !f.rested) {
      add(order(f, "s"));
      add(order(f, "e"));
      if (keywordN(es.game, f, "tend") > 0) add(order(f, "t"));
    }
    for (const ref of refs) add(order(f, "g", ref));
  }
  const open = flagsOpen(es, s);
  if (open.ink && !p.ink) out.push({ ...p, ink: true });
  if (open.bite && !p.bite) out.push({ ...p, bite: true });
  return taken(es, out).filter((x) => x !== payload);
}

// ---- refusals, names, reading --------------------------------------------------------------------------------------

function problemOf(es: EncSim, payload: string): string | null {
  const p = parsePayload(payload);
  if ("refused" in p) return p.refused;
  const s = fallOf(es);
  if (s === null) return payload === NONE ? null : "There is no floor in this fight to give orders on.";
  const { game } = es;
  const strikes = shownStrikes(es);
  for (const o of p.orders) {
    const f = followerById(s, o.follower);
    if (f === undefined) return `No follower ${o.follower} stands on the floor.`;
    const who = `${followerName(game, f)} ${f.id}`;
    if (o.kind === "w") continue;
    if (o.kind === "g") {
      if (o.guards === undefined) return `${who}: a guard names the strike it stands before (g>h for the hunter's).`;
      if (!strikes.some((x) => x.ref === o.guards)) return o.guards === "h" ? `The hunter shows no strike for ${who} to guard.` : `Foe ${o.guards} shows no strike for ${who} to guard.`;
      continue;
    }
    if (f.isNew) return `${who} joined this turn: it may guard or wait, and cannot strike, eat or tend.`;
    if (f.rested) return `${who} is rested this round.`;
    if (o.kind === "t" && keywordN(game, f, "tend") === 0) return `${who} has no Tend to tend with.`;
  }
  const t = fallTuning(game);
  const hollow = keepsake(es, "hollowStone");
  let food = s.fall;
  for (const f of byJoined(s.followers)) {
    const kind = p.orders.find((o) => o.follower === f.id)?.kind;
    if (kind === "e") {
      if (food <= 0) return `The fall will be empty when ${followerName(game, f)} ${f.id} eats.`;
      food -= Math.min(t.eat + keepsakeN(es, "eatMore"), food);
    } else if (kind === "g" && hollow !== undefined) food -= Math.min(hollow.eat, food);
  }
  if (p.bite) {
    if (t.bite.form === "byRule") return "The game bites by rule in this fight: there is no Bite to choose.";
    if (theHunter(es) === null) return "No hunter stands to bite.";
    const price = bitePrice(game, s);
    if (es.run.hp <= price) return `Your Bite costs ${price} health and you have ${es.run.hp}: you may bite only while your health is above its price.`;
  }
  // The Bite is paid before the ink is weighed as the turn ends (round.ts), so an ink beside it is weighed after its price.
  if (p.ink && inkOf(es) !== null) {
    const why = inkRefused(game, es, p.bite ? bitePrice(game, s) : 0);
    if (why !== null) return why;
  }
  if (p.spend.length > 0) {
    const hand = new Set(es.enc.piles.hand.map((h) => h.uid as number));
    const missing = p.spend.find((uid) => !hand.has(uid));
    if (missing !== undefined) return `Card ${missing} is not in your hand to spend.`;
    if (new Set(p.spend).size !== p.spend.length) return "A card is named twice to spend.";
    const extra = handExtra(es);
    if (p.spend.length > extra) return extra === 0 ? "Your hand is within its limit: there is nothing to spend." : `Your hand is ${extra} over its limit: name at most ${extra} to spend.`;
  }
  return null;
}

function nameOf(payload: string, card: (uid: CardUid) => string, fight?: EncSim): string {
  const p = parsePayload(payload);
  if ("refused" in p) return payload;
  const s = fight === undefined ? null : fallOf(fight);
  const who = (id: number): string => {
    const f = s === null ? undefined : followerById(s, id);
    return f === undefined || fight === undefined ? `follower ${id}` : `${followerName(fight.game, f)} ${id}`;
  };
  const strike = (ref: StrikeRef): string => {
    if (ref === "h") return "the hunter's strike";
    const e = fight === undefined ? null : enemyByUid(fight, ref as EnemyUid);
    return e === null || fight === undefined ? `foe ${ref}'s strike` : `${enemyDef(fight.game.content, e.enemy).name} ${ref}'s strike`;
  };
  const verb: Readonly<Record<Order["kind"], string>> = { s: "strikes", g: "guards", e: "eats", t: "tends", w: "waits" };
  const orders = [...p.orders].sort((a, b) => a.follower - b.follower).map((o) => `${who(o.follower)} ${verb[o.kind]}${o.guards === undefined ? "" : ` ${strike(o.guards)}`}`);
  const parts = [orders.length === 0 ? "all wait" : orders.join(", ")];
  if (p.ink) parts.push("ink");
  if (p.bite) parts.push(s === null || fight === undefined ? "bite" : `bite (${bitePrice(fight.game, s)} health)`);
  if (p.spend.length > 0) parts.push(`spend ${p.spend.map((u) => card(u as CardUid)).join(", ")}`);
  return `End turn: ${parts.join("; ")}`;
}

const VERBS: Readonly<Record<string, Order["kind"]>> = { strikes: "s", guards: "g", eats: "e", tends: "t", waits: "w" };

/**
 * A turn typed in `name`'s words, as the screen or the check names it ("End turn: Bosun 1 guards Squid 3's strike,
 * follower 2 strikes; ink; bite (4 health); spend Nip #7"): each order by the follower's number before its verb, a
 * guard's strike by the foe's number or the hunter's, and each spent card as the screen names it. Null when the text
 * is not in those words; refused when it names a card that is not one.
 */
function readNamed(text: string, card: (named: string) => CardUid | null): FallPayload | { readonly refused: string } | null {
  const m = /^end turn:\s*(.+)$/i.exec(text);
  if (m === null) return null;
  const [head = "", ...rest] = m[1]!.split(";").map((x) => x.trim());
  const orders: Order[] = [];
  if (!/^all wait$/i.test(head))
    for (const part of head.split(",").map((x) => x.trim())) {
      const o = /^(?:.+ )?(\d+) (strikes|guards|eats|tends|waits)(?: (.+))?$/i.exec(part);
      if (o === null) return null;
      const kind = VERBS[o[2]!.toLowerCase()]!;
      const follower = Number(o[1]);
      if (kind !== "g") {
        if (o[3] !== undefined) return null;
        orders.push({ follower, kind });
        continue;
      }
      const at = /^(?:(the hunter)|(?:.+ )?(\d+))'s strike$/i.exec(o[3] ?? "");
      if (at === null) return null;
      orders.push({ follower, kind, guards: at[1] !== undefined ? "h" : Number(at[2]) });
    }
  let ink = false;
  let bite = false;
  let spend: number[] = [];
  for (const part of rest) {
    if (/^ink$/i.test(part)) ink = true;
    else if (/^bite(?: \(\d+ health\))?$/i.test(part)) bite = true;
    else {
      const sp = /^spend (.+)$/i.exec(part);
      if (sp === null) return null;
      for (const named of sp[1]!.split(",").map((x) => x.trim())) {
        const uid = card(named);
        if (uid === null) return { refused: `"${named}" is not a card in your hand to spend.` };
        spend = [...spend, uid as number];
      }
    }
  }
  return { orders, ink, bite, spend };
}

function readTyped(typed: string, card: (named: string) => CardUid | null): string | { readonly refused: string } | null {
  const w = typed.trim();
  if (/^end( turn)?$/i.test(w)) return NONE;
  const named = readNamed(w, card);
  if (named !== null) return "refused" in named ? named : payloadText(named);
  const p = parsePayload(w);
  return "refused" in p ? null : payloadText(p);
}

export const fallEndTurn: EndTurnPayloads = {
  none: () => NONE,
  menu: menuOf,
  problem: problemOf,
  name: nameOf,
  cards: (payload) => {
    const p = parsePayload(payload);
    return "refused" in p ? [] : p.spend.map((u) => u as CardUid);
  },
  read: readTyped,
  forecast: (es, payload) => {
    const s = fallOf(es);
    return s === null ? null : firesOf(() => fallTurnEnd(es, s, { payload, heard: [] }));
  },
  search: {
    seeds: (es) => seedsOf(es),
    grow: growOf,
  },
};
