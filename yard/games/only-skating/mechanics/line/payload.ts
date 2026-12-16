// The end of the turn (unit line-turn; 2.1 step 6, 11.1 `endTurn`; promise 2): `menu` lists `land:<uid>` for each foe
// that can be landed on (only the grabber while Grabbed) and `ride` (not while Grabbed or Whistled), both only while
// the line holds a trick, and "" alone with an empty line; `none`, the end that does least (core: the screen's Incoming
// and the probes end on it, so the line must take it in every state), is "" with an empty line, the ride with a line
// (it keeps the line and lands nothing), and a landing on the first foe she may land on where she cannot ride. So the
// screen's intents, read from core's forecast on `none`, show what riding on costs while a line is open (promise 8's
// bigger number). `problem` refuses the rest in the line's words; `name` and `read` say and take "Land on Trooper 2
// for 18" and "Ride on"; `cards` is empty for every payload (a landing commits no card of the hand); `search.seeds` is
// the menu. No `forecast` and no `grow` (11.1). `lineTurnEnd` lands (landing.ts) or rides (ride.ts), lets go what a
// fallen foe held (foes.ts), and ends Whistled and Roped.

import type { EncSim, EndTurnPayloads, EnemyUid, TurnEnd } from "../../../../packages/core/src/index.ts";
import { enemyByUid, enemyDef } from "../../../../packages/core/src/index.ts";
import { lineOf } from "../state.ts";
import type { LinePayload, LineState } from "../types.ts";
import { parsePayload, payloadText } from "../types.ts";
import { settleFoes } from "./foes.ts";
import { grabber, land, landingOf, lineCount } from "./landing.ts";
import { ride } from "./ride.ts";

/** A foe as the screens name it (core Words.foeNumbers): its cast name or its kind's, with its number where a twin stands beside it or the game numbers every foe. */
export function foeLabel(es: EncSim, uid: number): string {
  const e = enemyByUid(es, uid as EnemyUid);
  if (e === null) return `foe ${uid}`;
  const shown = (x: { readonly cast: string | null; readonly enemy: typeof e.enemy }) => x.cast ?? enemyDef(es.game.content, x.enemy).name;
  const name = shown(e);
  const twin = es.enc.enemies.some((o) => o.uid !== e.uid && shown(o) === name);
  return es.game.words?.foeNumbers === "twins" && !twin ? name : `${name} ${uid}`;
}

const hasLine = (s: LineState | null): s is LineState => s !== null && s.tricks.length > 0;

/** The foes she can land on now: every foe standing, or the grabber alone while Grabbed. */
export function landable(es: EncSim, s: LineState): readonly EnemyUid[] {
  const g = grabber(es, s);
  return g !== null ? [g] : es.enc.enemies.map((e) => e.uid);
}

/** Why she cannot ride now, or null. */
export function rideRefusal(es: EncSim, s: LineState): string | null {
  const g = grabber(es, s);
  if (g !== null) return `${foeLabel(es, g)} has you Grabbed: you cannot ride on.`;
  if (s.whistled) return "You are Whistled: you cannot ride on this turn.";
  return null;
}

/** The ends of the turn the line takes now, in order: a landing on each foe, then the ride; "" alone with an empty line. */
function menuOf(es: EncSim): readonly string[] {
  const s = lineOf(es);
  if (!hasLine(s)) return [payloadText({ t: "none" })];
  const out = landable(es, s).map((foe) => payloadText({ t: "land", foe }));
  if (rideRefusal(es, s) === null) out.push(payloadText({ t: "ride" }));
  return out;
}

/** Why the line does not take this payload now, or null. */
function problemOf(es: EncSim, payload: string): string | null {
  const p = parsePayload(payload);
  if (p === null) return `"${payload}" does not end the turn: land the line on a foe, or ride on.`;
  const s = lineOf(es);
  if (!hasLine(s)) return p.t === "none" ? null : "Your line is empty: there is nothing to land or ride, so the turn just ends.";
  switch (p.t) {
    case "none":
      return `Your line holds ${lineCount(es, s)}: land it on a foe, or ride on.`;
    case "land": {
      if (enemyByUid(es, p.foe as EnemyUid) === null) return `No foe ${p.foe} stands to land on.`;
      const g = grabber(es, s);
      return g !== null && g !== p.foe ? `${foeLabel(es, g)} has you Grabbed: you can land only on ${foeLabel(es, g)}.` : null;
    }
    case "ride":
      return rideRefusal(es, s);
  }
}

/** A payload's name: "End turn", "Ride on", "Land on Trooper 2 for 18" (with the fight; "Land on foe 3" without it). */
function nameOf(payload: string, fight?: EncSim): string {
  const p = parsePayload(payload);
  if (p === null) return payload;
  if (p.t === "none") return "End turn";
  if (p.t === "ride") return "Ride on";
  if (fight === undefined) return `Land on foe ${p.foe}`;
  const s = lineOf(fight);
  const on = `Land on ${foeLabel(fight, p.foe)}`;
  return s === null || enemyByUid(fight, p.foe as EnemyUid) === null ? on : `${on} for ${landingOf(fight, s, p.foe).deals}`;
}

/**
 * A turn's end typed in the line's words, or null: "end turn"; "ride", "ride on"; "land:3", "land 3", "land on #3", and
 * a name with its number as the screen numbers twins ("Land on Trooper 2 for 18"). A lone foe named without its number
 * is the listed action's own name, which the text game takes before it asks the module.
 */
function readTyped(typed: string): string | null {
  const w = typed.trim().toLowerCase().replace(/\s+/g, " ");
  if (w === "end turn" || w === "end") return payloadText({ t: "none" });
  if (w === "ride" || w === "ride on") return payloadText({ t: "ride" });
  const bare = /^land(?::| on| at)? ?#?(\d+)$/.exec(w) ?? /^land (?:on|at) .*? #?(\d+)(?: for \d+)?$/.exec(w);
  return bare === null ? null : payloadText({ t: "land", foe: Number(bare[1]) });
}

/** The end that does least, which the line takes in every state (see the header). */
function noneOf(es: EncSim): string {
  const s = lineOf(es);
  if (!hasLine(s)) return payloadText({ t: "none" });
  if (rideRefusal(es, s) === null) return payloadText({ t: "ride" });
  // T5 r3 (looker-first-timer 4): she cannot ride and must land, and the intents and Incoming are read on this end, so
  // a landing on the first foe that felled the Provost's Man read "it will not live to act" over a landing she had not
  // chosen. The end that does least lands on the sturdiest foe (most health and Block), so no foe is read as felled
  // where another landing leaves him standing.
  const sturdy = (uid: number): number => {
    const e = enemyByUid(es, uid as EnemyUid);
    return e === null ? -1 : e.hp + e.block;
  };
  const foe = [...landable(es, s)].sort((a, b) => sturdy(b) - sturdy(a))[0];
  return foe === undefined ? payloadText({ t: "none" }) : payloadText({ t: "land", foe });
}

export const lineEndTurn: EndTurnPayloads = {
  none: noneOf,
  menu: menuOf,
  problem: problemOf,
  name: (payload, _card, fight): string => nameOf(payload, fight),
  cards: (_payload: string) => [],
  read: (typed, _card) => readTyped(typed),
  search: {
    seeds: (es: EncSim, _all: boolean): readonly string[] => menuOf(es),
  },
};

/** The payload a turn ended on, or null for one the line did not list or take (the engine checks `problem` first). */
const payloadOf = (end: TurnEnd): LinePayload | null => parsePayload(end.payload);

/** The defining module's turn end: land on the foe the payload names, or ride on; nothing with an empty line. */
export function lineTurnEnd(es: EncSim, s: LineState, end: TurnEnd): void {
  const p = payloadOf(end);
  if (p !== null && s.tricks.length > 0) {
    if (p.t === "land" && enemyByUid(es, p.foe as EnemyUid) !== null) land(es, s, p.foe);
    else if (p.t === "ride") ride(es, s);
  }
  // A Wind Up with no trick in the line has no line to ride in: it ends with the turn.
  if (s.tricks.length === 0) s.windUps = 0;
  settleFoes(es, s);
  // Whistled and Roped are put on her in their turn for her next one, and end with it (13.4; ride.ts's header says why
  // Roped does not end at her turn's start).
  s.whistled = false;
  s.roped = false;
}
