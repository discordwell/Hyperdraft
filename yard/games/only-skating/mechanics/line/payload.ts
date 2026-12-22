// The end of the turn (synthesis 2.1, 2.4, 2.10, 9.1 `endTurn` and `turnEnd`): land on a foe, ride on, or skate with
// Velvet; what each is called, what is refused, and the turn's end itself. Unit `line-ride`.
//
// A landing reads the bar before it deals (7.1: "the bar is read before the damage"): `landed` and each `ultimate` are
// emitted first, so the damage that follows in the step is the landing's (MechAbout.shares), and the debt hears the bar
// the line held. Then the landing deals (`landing.ts` `deal`), brings the Receiver out of Velvet hit at 1 (promise 31),
// pays Dead Hang's held hit while a foe stands (promise 14), gives Marble Bearings' and Patchwork Deck's Block, and the
// line is emptied. Every other end is a ride (`ride.ts` `rideOn`): an empty line can only stay on, and it counts the
// same (2.1; LN652).

import type { EncSim, EndTurnPayloads, EnemyId, EnemyUid, Json, TurnEnd } from "../../../../packages/core/src/index.ts";
import { addBlock, addEnemy, arrivalOrigin, defeatEnemies, emitMech, enemyByUid, enemyDef } from "../../../../packages/core/src/index.ts";
import { part } from "../../content/keys.ts";
import { featsOn, settle } from "../feats.ts";
import { blessingWorks, blessingsHeld, debtsOwed, featsInput } from "../state.ts";
import { debtTuning } from "../debt/tuning.ts";
import type { BarRead, CardLanding, Landing, LinePayload, LineState } from "../types.ts";
import { KINDS, LINE, LINE_EV, barSize, kindsOn, packBar, parsePayload, payloadText } from "../types.ts";
import { barLanded, blessingSize } from "./bar.ts";
import { foeLineOf } from "./data.ts";
import { fire, lastTrick, spinsCounted, standing as standing_, staysNow, stood } from "./effects.ts";
import { habitsAtTurnEnd } from "./habits.ts";
import { giveHand, handFor } from "./hand.ts";
import { deal, dealAll, heldPuts, landingOf, landingShares } from "./landing.ts";
import { landPrice, ridePrice } from "./observe.ts";
import { partBlock, partDid } from "./parts.ts";
import { payHeld, rideOn } from "./ride.ts";
import { freshLine } from "./state.ts";
import { lineTuning } from "./tuning.ts";

/** The act whose feats the Last Park asks (2.6): the 8x4 is two of Act 4's Groove. */
const PARK_ACT = 4;

/** A foe as the screens name it (core Words.foeNumbers): its cast name or its kind's, with its number where a twin stands beside it or the game numbers every foe. */
export function foeLabel(es: EncSim, uid: number): string {
  const e = enemyByUid(es, uid as EnemyUid);
  if (e === null) return `foe ${uid}`;
  const shown = (x: { readonly cast: string | null; readonly enemy: typeof e.enemy }) => x.cast ?? enemyDef(es.game.content, x.enemy).name;
  const name = shown(e);
  const twin = es.enc.enemies.some((o) => o.uid !== e.uid && shown(o) === name);
  return es.game.words?.foeNumbers === "twins" && !twin ? name : `${name} ${uid}`;
}

const standing = (es: EncSim, uid: number): boolean => (enemyByUid(es, uid as EnemyUid)?.hp ?? 0) > 0;
const holdsCard = (s: LineState): boolean => s.cards.length > 0;
const holds = (es: EncSim, k: Parameters<typeof part>[0]): boolean => es.run.relics.includes(part(k));

/** The foe who has her grabbed while he stands, or null. */
function grabber(es: EncSim, s: LineState): EnemyUid | null {
  return s.grabbedBy !== null && standing(es, s.grabbedBy) ? (s.grabbedBy as EnemyUid) : null;
}

/** The foes she may land on now: every one standing, or only the grabber while grabbed. */
export function landable(es: EncSim, s: LineState): readonly EnemyUid[] {
  const g = grabber(es, s);
  return g !== null ? [g] : es.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid);
}

/** Why she may not ride now (whistled, or grabbed, with a card in the line), or null. With an empty line she can always stay on. */
export function rideRefusal(es: EncSim, s: LineState): string | null {
  if (!holdsCard(s)) return null;
  const g = grabber(es, s);
  if (g !== null) return `${foeLabel(es, g)} has you Grabbed: you cannot ride on. Land on ${foeLabel(es, g)}.`;
  if (s.whistled) return "You are Whistled: you cannot ride on this turn.";
  return null;
}

/** Velvet on the board, or null. */
function velvetOf(es: EncSim): { readonly uid: EnemyUid; readonly hp: number; readonly block: number } | null {
  const v = es.enc.enemies.find((e) => e.hp > 0 && foeLineOf(es.game, e.enemy)?.role === "velvet");
  return v === undefined ? null : { uid: v.uid, hp: v.hp, block: v.block };
}

/** Whether the bar holds the 8x4: two Emperor's Own Grooves in one line (2.6), as the feats' one function finds them; a bar short of eight of a kind holds none, and is not read further. */
const holds8x4 = (bar: BarRead): boolean => KINDS.every((k) => bar[k] >= 8) && featsOn(bar, PARK_ACT).filter((f) => f.feat === "groove").length >= 2;

/**
 * Whether she would hold eight blessings free and clear after a landing of this bar's feats (2.10; LN632). Session: eight
 * blessings, every one awake once this landing's feats wake theirs. Codex: eight blessings and no debt left owed.
 */
function freeAndClearAfter(es: EncSim, bar: BarRead): boolean {
  const held = blessingsHeld(es);
  if (held.length < debtTuning(es.game).perRun) return false;
  const gone = new Set(settle(featsInput(es, bar)).letGo.map((x) => x.debt));
  if (lineTuning(es.game).bargain === "session") return held.every((b) => b.awake || gone.has(b.debt));
  return debtsOwed(es).every((d) => gone.has(d.id));
}

/**
 * Velvet's uid when `skate` is listed now (promise 32), else null: she stands at 1, the 8x4 is landed in this fight or in
 * the line now, and eight blessings are free and clear once that line's feats are read. It needs no line of its own: the
 * landing that did it may be the one that put her there. The owner's words, 2026-12-19: "if you can land the double
 * Emperor's Own, then instead of attacking Velvet in her 1 HP stage, you have the option to redeem her."
 */
export function skateFor(es: EncSim, s: LineState): EnemyUid | null {
  const v = velvetOf(es);
  if (v === null || v.hp > lineTuning(es.game).velvetFloor) return null;
  const bar = barLanded(es, s.bar);
  if (!s.doubled && !holds8x4(bar)) return null;
  return freeAndClearAfter(es, bar) ? v.uid : null;
}

/** The ends of the turn the line takes now, in order: a landing on each foe she may land on (while the line holds a card), the ride, and skating with Velvet where it is open. */
function menuOf(es: EncSim): readonly string[] {
  const s = lineOfFight(es);
  if (s === null) return [payloadText({ t: "ride" })];
  const out = holdsCard(s) ? landable(es, s).map((foe) => payloadText({ t: "land", foe })) : [];
  if (rideRefusal(es, s) === null) out.push(payloadText({ t: "ride" }));
  const v = skateFor(es, s);
  if (v !== null) out.push(payloadText({ t: "skate", foe: v }));
  return out;
}

const lineOfFight = (es: EncSim): LineState | null => (es.enc.mech?.[LINE] as unknown as LineState | undefined) ?? null;

/** Why the line does not take this payload now, in its words, or null. */
function problemOf(es: EncSim, payload: string): string | null {
  const p = parsePayload(payload);
  if (p === null) return `"${payload}" does not end the turn: land the line on a foe, or ride on.`;
  const s = lineOfFight(es);
  if (s === null) return p.t === "ride" ? null : "There is no line to land.";
  switch (p.t) {
    case "ride":
      return rideRefusal(es, s);
    case "land": {
      if (!holdsCard(s)) return "Your line is empty: there is nothing to land. Ride on to stay on.";
      if (!standing(es, p.foe)) return `No foe ${p.foe} stands to land on.`;
      const g = grabber(es, s);
      return g !== null && g !== p.foe ? `${foeLabel(es, g)} has you Grabbed: you can land only on ${foeLabel(es, g)}.` : null;
    }
    case "skate":
      return skateFor(es, s) === p.foe ? null : "You can skate with her only while she stands at 1, with the 8x4 landed and all eight blessings free and clear.";
  }
}

/** A payload's name: with the fight, the button's price in words (observe.ts); without it, "Ride on", "Land on foe 3", "Skate with her". */
function nameOf(payload: string, fight?: EncSim): string {
  const p = parsePayload(payload);
  if (p === null) return payload;
  if (p.t === "skate") return "Skate with her";
  const s = fight === undefined ? null : lineOfFight(fight);
  if (p.t === "ride") return fight === undefined || s === null ? "Ride on" : ridePrice(fight, s).words;
  if (fight === undefined || s === null || !standing(fight, p.foe)) return `Land on foe ${p.foe}`;
  return `Land on ${foeLabel(fight, p.foe)}: ${landPrice(fight, s, p.foe).words}`;
}

/**
 * A turn's end typed in the line's words, or null: "ride", "ride on", "end turn", "end"; "land:3", "land 3", "land on #3",
 * a landing's name with its foe's number before the price ("Land on Trooper 2: 17 × 1.5 = 25"); "skate:4", "skate 4".
 */
function readTyped(typed: string): string | null {
  const w = typed.trim().toLowerCase().replace(/\s+/g, " ");
  if (w === "ride" || w === "ride on" || w === "end turn" || w === "end" || w.startsWith("ride on:") || w.startsWith("end turn:")) return payloadText({ t: "ride" });
  const land = /^land(?::| on| at)? ?#?(\d+)$/.exec(w) ?? /^land (?:on|at) [^:]*?#?(\d+)(?::.*)?$/.exec(w);
  if (land !== null) return payloadText({ t: "land", foe: Number(land[1]) });
  const skate = /^skate(?::| with her)? ?#?(\d+)$/.exec(w);
  return skate === null ? null : payloadText({ t: "skate", foe: Number(skate[1]) });
}

/**
 * The end that does least, which the line takes in every state: the ride (with an empty line she can only stay on, and
 * it counts the same), or where she may not ride, a landing on the sturdiest foe she may land on. The forecast, the
 * screen's intents and the harness's walks end turns on it, so it must be one `problem` takes (T5 r3, looker-first-timer
 * 4: a landing on the first foe read "it will not live to act" over a landing she had not chosen).
 */
function noneOf(es: EncSim): string {
  const s = lineOfFight(es);
  if (s === null || rideRefusal(es, s) === null) return payloadText({ t: "ride" });
  const sturdy = (uid: number): number => {
    const e = enemyByUid(es, uid as EnemyUid);
    return e === null ? -1 : e.hp + e.block;
  };
  const foe = [...landable(es, s)].sort((a, b) => sturdy(b) - sturdy(a))[0];
  return foe === undefined ? payloadText({ t: "ride" }) : payloadText({ t: "land", foe });
}

/**
 * `none` is the ride where she may ride (see `noneOf`). `menu` lists `land:<uid>` for each foe she may land on (only the
 * grabber while grabbed) when the line holds a card, then `ride`, then `skate:<uid>` where listed. `problem` refuses a
 * landing on an empty line, `ride` while whistled or grabbed with a card in the line, `skate` unless `skateFor` names that
 * foe. `name` says the price (observe.ts). `cards` is empty: a payload commits no card. `search.seeds` are the payloads;
 * `search.reorder` is set, since a reader reads the bar as it is played.
 */
export const lineEndTurn: EndTurnPayloads = {
  none: noneOf,
  menu: menuOf,
  problem: problemOf,
  name: (payload, _card, fight) => nameOf(payload, fight),
  goesOn: (es, payload) => {
    const p = parsePayload(payload);
    const s = lineOfFight(es);
    if (p?.t !== "land" || s === null || !landsFree(es, s)) return null;
    return () => {
      landOn(es, s, p.foe as EnemyUid);
      partDid(es, "double_set", 1);
    };
  },
  cards: () => [],
  read: (typed) => readTyped(typed),
  search: {
    seeds: (es) => menuOf(es),
    reorder: true,
  },
};

/** The Receiver stands up out of Velvet hit at 1, at full health, in the same fight, and she is gone (promise 31). */
function bringReceiver(es: EncSim, s: LineState, velvet: EnemyUid): void {
  const def = Object.values(es.game.content.enemies).find((d) => foeLineOf(es.game, d.id)?.role === "receiver");
  if (def === undefined || s.receiver) return;
  const id: EnemyId = def.id;
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
  s.receiver = true;
  emitMech(es, LINE, LINE_EV.receiver, uid as number, undefined, { foe: uid });
  defeatEnemies(es, [velvet], "fled");
}

/** The landing's public events, read off the bar before it deals: `landed` with the bar packed (and a card's own landing), then an `ultimate` for each kind at four or more. */
function emitLanded(es: EncSim, s: LineState, foe: EnemyUid, bar: BarRead, own?: CardLanding): void {
  emitMech(es, LINE, LINE_EV.landed, packBar(bar), undefined, { foe, shares: landingShares(es, s), ...(own === undefined ? {} : { own: own as unknown as Json }) });
  KINDS.forEach((k, i) => {
    if (bar[k] >= 4) emitMech(es, LINE, LINE_EV.ultimate, i, undefined, { foe });
  });
}

/**
 * A card lands the line in the middle of her turn, and the turn goes on: on every foe for `all`, else on the foe it was
 * aimed at, or on the one with the least health she may land on where it was aimed at none. All a landing does happens;
 * her hand, energy, Block and count of tricks stay. The foes it reached: 0 where there was nothing to land.
 */
export function landMidTurn(es: EncSim, s: LineState, aim: EnemyUid | "all" | null): number {
  const open = landable(es, s);
  if (!holdsCard(s) || open.length === 0) return 0;
  const hp = (uid: EnemyUid): number => enemyByUid(es, uid)?.hp ?? 0;
  const least = [...open].sort((a, b) => hp(a) - hp(b))[0]!;
  const foe = aim !== null && aim !== "all" && open.includes(aim) ? aim : least;
  const all = aim === "all";
  const reached = all ? es.enc.enemies.filter((e) => e.hp > 0).length : 1;
  landOn(es, s, foe, { all });
  return reached;
}

/** Whether a landing now leaves her turn going on: the first of a turn, under Double Set. */
export const landsFree = (es: EncSim, s: LineState): boolean => s.landedOn.length === 0 && holds(es, "double_set");

/** Lands the line on `foe` (see the header); `mid`, from a card in the middle of her turn, on every foe where it says `all`. */
function landOn(es: EncSim, s: LineState, foe: EnemyUid, mid?: { readonly all: boolean }): void {
  const t = lineTuning(es.game);
  // The bar as it lies there, and as the landing, the gods and her parts count it.
  const lies: BarRead = { ...s.bar };
  const bar = barLanded(es, lies);
  const before = velvetOf(es);
  const hand = handFor(es, s);
  // The cards that changed this landing's multiplier are heard as it is counted.
  if (standing_(es, s, "allSpin") > 0 && barSize(bar) > bar.spin) stood(es, s, "allSpin");
  if (spinsCounted(es, s, bar) > 2) stood(es, s, "pastTwo");
  if (s.grip > 0) stood(es, s, "gripTimes");
  if (bar.flip > 0) stood(es, s, "flipTimes");
  emitLanded(es, s, foe, bar, mid === undefined ? undefined : { all: mid.all, landing: landingOf(es, s, foe) });
  if (before !== null && holds8x4(bar)) s.doubled = true;
  const landing: Landing = mid?.all === true ? dealAll(es, s) : deal(es, s, foe);
  // Each part of hers that counted in the landing is seen to; one that multiplies says the points it brought.
  for (const i of landing.items) if (i.by !== undefined) partDid(es, i.by, i.by === "gods_wheels" ? Math.round(landing.deals * (1 - 1 / i.n)) : i.n);
  if (landing.parts.some((p) => p.what === "most")) partDid(es, "training_wheels", t.parts.timesMost);
  if (holds(es, "grip_tape_halo")) partDid(es, "grip_tape_halo", barSize(bar) - barSize(lies));
  // The golden hand answers the blow itself, before anything the landing sets off.
  if (hand !== null) giveHand(es, hand);
  // Velvet: the landing reached her when `deal` put her among the foes landed on this turn.
  if (before !== null && es.enc.outcome === null && s.landedOn.includes(before.uid as number)) {
    const after = enemyByUid(es, before.uid);
    if (before.hp <= t.velvetFloor) bringReceiver(es, s, before.uid);
    else if (after !== null && after.hp <= t.velvetFloor) emitMech(es, LINE, LINE_EV.velvet, after.hp, undefined, { foe: before.uid });
  }
  // Dead Hang's bill (promise 14): what is held lands while a foe still stands; a landing that ends the fight pays none.
  if (es.enc.outcome === null && s.held > 0) payHeld(es, s);
  s.landings += 1;
  if (es.enc.outcome === null) {
    // Silk (the codex arm's): Block as she lands, for their turn after it.
    if (blessingWorks(es, "silk")) addBlock(es, { unit: "player" }, blessingSize(es, "silk", "block", 0));
    const ultimates = KINDS.filter((k) => bar[k] >= 4).length;
    if (ultimates > 0 && holds(es, "marble_bearings")) partBlock(es, "marble_bearings", ultimates * t.parts.marbleBearings);
    if (kindsOn(bar).length >= 3 && holds(es, "patchwork_deck")) partBlock(es, "patchwork_deck", t.parts.patchworkDeck);
  }
  if (es.enc.outcome === "victory") s.wonWith = { ...lies };
  const landed = s.cards;
  const stays = staysNow(es, s);
  if (stays.cards.size > 0 || (stays.spins && lies.spin > 0)) stood(es, s, "stays");
  if (es.enc.outcome === null && holds(es, "bolts") && lastTrick(s) !== null) partDid(es, "bolts", 1);
  const puts = heldPuts(s);
  freshLine(es, s);
  // What stays keeps its points, and its symbols that were still on the bar.
  landed.forEach((c, i) => {
    if (!stays.cards.has(c)) return;
    Object.assign(c.put, puts[i]);
    c.kept = true;
    s.cards.push(c);
    if (c.plain) s.plainPoints += c.points;
    else s.trickPoints += c.points;
    for (const k of KINDS) s.bar[k] += c.put[k];
  });
  if (stays.spins) s.bar.spin = Math.max(s.bar.spin, lies.spin);
  // What a landed card does as it lands is done on the empty line her next turn starts from.
  fire(es, s, "land", {}, landed);
  if (landing.seven20) fire(es, s, "seven20", {}, landed);
  for (const uid of landing.fells) fire(es, s, "fell", { foe: uid as EnemyUid }, landed);
}

/** Skates with Velvet (promise 32): the line's feats are landed for the gods, and the fight is won with the secret ending. */
function skateWith(es: EncSim, s: LineState, velvet: EnemyUid): void {
  emitLanded(es, s, velvet, barLanded(es, s.bar));
  emitMech(es, LINE, LINE_EV.skated, velvet as number, undefined, { foe: velvet });
  freshLine(es, s);
  defeatEnemies(
    es,
    es.enc.enemies.map((e) => e.uid),
    "fled",
  );
}

/** The payload a turn ended on, or null for one the line did not list or take (the engine checks `problem` first). */
const payloadOf = (end: TurnEnd): LinePayload | null => parsePayload(end.payload);

/**
 * The turn's end (see the header). A landing deals (`landing.ts` `deal`) after `landed` and each `ultimate`, brings the
 * Receiver when Velvet is hit at 1 (promise 31), pays Dead Hang's held hit if a foe stands, gives Marble Bearings' and
 * Patchwork Deck's Block, then empties the line. A ride takes the closing-in hit or holds it, sets the ride's god trick
 * and `rode` (ride.ts `rideOn`). `skate` wins the fight with the secret ending (promise 32). Whistled and Roped were put
 * on her in their turn for this one, and end with it.
 */
export function lineTurnEnd(es: EncSim, s: LineState, end: TurnEnd): void {
  s.rode = false;
  s.tookOnRide = false;
  s.scratched = false;
  const p = payloadOf(end);
  if (p !== null && p.t === "land" && holdsCard(s) && standing(es, p.foe)) landOn(es, s, p.foe as EnemyUid);
  else if (p !== null && p.t === "skate" && skateFor(es, s) === p.foe) skateWith(es, s, p.foe as EnemyUid);
  else rideOn(es, s);
  if (es.enc.outcome === null) {
    habitsAtTurnEnd(es, s);
    if (holds(es, "cargo_shorts")) partDid(es, "cargo_shorts", es.enc.piles.hand.length);
  }
  s.whistled = false;
  s.roped = false;
  s.heckled = false;
}
