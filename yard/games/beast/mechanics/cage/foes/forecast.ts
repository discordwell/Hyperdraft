// What the things' own rules will do, heard on a copy of the fight before it happens (2026-12-22): the cage as the door
// at the turn's end will judge it, and every sign from his press of End turn to the end of their moves.

import type { EncSim, GameEvent, MechEvent } from "../../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, forecastTurn } from "../../../../../packages/core/src/index.ts";
import type { CageState, FoeSign } from "../../types.ts";
import { CAGE, OUT_KINDS } from "../../types.ts";
import { bracedNow } from "../ops/build.ts";
import { strikesAlone } from "../ops/dread.ts";
import { at } from "../ops/index.ts";
import { pointOf } from "../point.ts";
import { foesWalk, foesWalkIn } from "./index.ts";
import { SIGN, UNSEEN_CARD } from "./words.ts";

const cageIn = (es: EncSim): CageState => es.enc.mech![CAGE] as unknown as CageState;

/** Whether what he is given as his turn ends, before the door, may count at it: Block with Brace Yourself played, Wait For It's Hype for a held door. */
const givesFirst = (s: CageState): boolean => bracedNow(s) || (s.fam?.turn?.waits ?? 0) > 0;

/**
 * The fight as the door at the turn's end will judge it (rules.ts `endOfTurn`): a copy with what his cards and trophies do as the turn
 * ends, what walks in and what is taken out done, or the fight itself where none of it counts at the door.
 */
export function atTheDoor(es: EncSim): EncSim {
  if (!foesWalkIn(cageIn(es)) && !strikesAlone(cageIn(es)) && !givesFirst(cageIn(es))) return es;
  const copy = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) });
  at.turnEnd({ ...pointOf(copy, cageIn(copy)), payload: "press" });
  foesWalk(pointOf(copy, cageIn(copy)));
  return copy;
}

/** The sign an event of the log carries, or null. */
export function signIn(e: GameEvent | MechEvent): FoeSign | null {
  if ("e" in e && e.e !== "mech") return null;
  const m = e as MechEvent;
  return m.by === CAGE && m.ev === SIGN ? ((m.about?.own ?? null) as unknown as FoeSign | null) : null;
}

/**
 * Hears a copy's events in order, and gives the sign each carries as it may be told ahead: a card drawn on the way there is one he has
 * not seen, so the sign says that there is one and not which. Regression (2026-12-28): somebody walked in as the turn ended,
 * Turnstile drew a card for it, and SCP-7416's cut was told for a card out of the copy's own shuffle, where the turn then drew another.
 */
export function signsUnseen(): (e: GameEvent | MechEvent) => FoeSign | null {
  const drawn = new Set<number>(), told = (card: number): number => (drawn.has(card) ? UNSEEN_CARD : card);
  return (e) => {
    if ("e" in e && e.e === "cardMoved" && e.from === "unseen") drawn.add(e.card);
    const sign = signIn(e);
    if (sign === null || drawn.size === 0) return sign;
    return "card" in sign.on ? { ...sign, on: { card: told(sign.on.card) } } : "cards" in sign.on ? { ...sign, on: { cards: sign.on.cards.map(told) } } : sign;
  };
}

/** What a card says as it lets a thing out of the cage: Not You and Force It Shut, and Fire Drill, which has each run back in. */
const LETS_OUT: ReadonlySet<string> = new Set(["build:released", "build:releasedNear", "crowd:drill"]);

/** The thing an event says got out of the cage, by a thing's own rule or a card's word, or null. */
export function outIn(e: GameEvent | MechEvent): number | null {
  const m = e as MechEvent;
  if (m.by === CAGE && LETS_OUT.has(m.ev)) return (m.about?.foe as unknown as number | undefined) ?? null;
  const sign = signIn(e);
  return sign !== null && (OUT_KINDS as readonly string[]).includes(sign.kind) && "thing" in sign.on ? sign.on.thing : null;
}

/** Who steps back into the cage out of a cell by a card of his (Group Photo, 2026-12-24): its uid now, and the one it was shut in under. Null for any other event. */
export function backIn(e: GameEvent): { readonly uid: number; readonly was: number } | null {
  // At the end of its nerve, as nobody else who comes in is: a cell a thing burns open lets it out loose.
  return e.e === "arrived" && e.was !== undefined && e.hp === 0 ? { uid: e.enemy as unknown as number, was: e.was as unknown as number } : null;
}

/** Every sign of the turn's end and of the things' moves after it, in order, as ending the turn on `payload` now would play them. */
export function signsAhead(es: EncSim, payload = "press"): readonly FoeSign[] {
  if (cageIn(es).foes === undefined) return [];
  const out: FoeSign[] = [], signOf = signsUnseen();
  forecastTurn(es, {
    payload,
    listen: (e) => {
      const sign = signOf(e);
      if (sign !== null) out.push(sign);
    },
  });
  return out;
}

const alike = (a: FoeSign): string => JSON.stringify(a);

/**
 * The signs of pressing on, each that the door he may hold in its place would not bring marked so (`FoeSign.burst`). `held`: the signs of that
 * door, null where he may not hold it. Regression (a reader, 2026-12-26): they were the burst's alone, and "As your turn ends" stood over a shot
 * that nobody fires behind a held door.
 */
export function burstOnly(pressed: readonly FoeSign[], held: readonly FoeSign[] | null): readonly FoeSign[] {
  if (held === null) return pressed;
  const holding = new Set(held.map(alike));
  return pressed.map((s) => (holding.has(alike(s)) ? s : { ...s, burst: true as const }));
}
