// Targeting (SPEC §6.1, §6.2, §6.4): what PLAY does for a selected card, the
// HP cut a play would make on each target, and the energy, Drunk and spend
// limit a play would leave, all read from a sampled step of the core.

import type { CardUid, CountsTwice, DrinkingView, EndTurnPlan, EnemyId, IfClearedView, Statuses, StepKey } from "@yard/core";
import type { Session } from "../shared/session/session.ts";
import { eventsOf } from "../shared/preview/preview.ts";
import { answerKey, answersHim, stopsOf } from "./answer.ts";
import type { ComingRewrite } from "./band.ts";
import type { Held } from "./places.ts";
import type { EncounterModel, PlayOption } from "./model.ts";

export type PlayControl =
  | { readonly kind: "none" }
  | { readonly kind: "play"; readonly key: string }
  | { readonly kind: "playOn"; readonly key: string; readonly target: number }
  | { readonly kind: "aim"; readonly options: readonly PlayOption[] };

/** PLAY for a card with no target, PLAY ON one legal target, AIM for two or more (SPEC §1 #6). */
export function playControl(options: readonly PlayOption[]): PlayControl {
  if (options.length === 0) return { kind: "none" };
  if (options.length === 1) {
    const o = options[0]!;
    return o.target === null ? { kind: "play", key: o.key } : { kind: "playOn", key: o.key, target: o.target };
  }
  return { kind: "aim", options };
}

/** Whether a card let go there is played: over an answer slot, a step or the clip it does something else, and nothing of its play comes. */
export const playsThere = (held: Pick<Held, "zone"> | null): boolean => held === null || held.zone === null || held.zone === "play";

/**
 * The plays the page shows beforehand (falling health, statuses, who falls, the energy left): of a card being aimed the one
 * on whoever is in focus, of a card carried over somebody the one on him, else every one it has. Regression (a player,
 * 2026-12-24): over the box that stops him the page showed the stop and the blow at once.
 */
export function shownPlays(options: readonly PlayOption[], held: Pick<Held, "zone" | "target"> | null, focus: number | null, aiming: boolean): readonly PlayOption[] {
  if (!playsThere(held)) return [];
  if (aiming) return options.filter((o) => o.target === focus);
  return held?.target != null ? options.filter((o) => o.target === held.target) : options;
}

/** Each enemy's statuses that the play changes, as they stand after it (the preview's ghost chips, SPEC §6.4). */
export function statusGhosts(session: Session | null, options: readonly PlayOption[]): Map<number, Partial<Statuses>> {
  const out = new Map<number, Partial<Statuses>>();
  if (session === null) return out;
  for (const o of options) {
    const p = session.previewPlay(o.key);
    if (p === null) continue;
    for (const { e } of eventsOf(p.events)) {
      if (e.e !== "status" || e.unit.unit !== "enemy") continue;
      // A card that hits one target previews on that target; a card that reaches every enemy previews on each.
      if (o.target !== null && e.unit.uid !== o.target) continue;
      out.set(e.unit.uid, { ...out.get(e.unit.uid), [e.status]: e.after });
    }
  }
  return out;
}

/**
 * The aim preview's targets (ui-v2 D13; rules 39, 180 to 182): each target whose play, as the core's own step on a
 * public sample has it, leaves no enemy of the board standing, with what that play then did: the case closed, or who
 * came in (the preview's `cleared`). Screen look 2, defect 1 (2026-12-04): the tag read the observation's ifCleared,
 * which read only the waves, so a kill that filled the case's last steps promised a wave. Nothing on a play that leaves
 * anyone up (a kill that is not the last brings no one), or one that closes nothing and brings no one.
 */
export function clearTags(session: Session | null, options: readonly PlayOption[], board: readonly { readonly uid: number }[]): Map<number, IfClearedView> {
  const out = new Map<number, IfClearedView>();
  for (const o of options) {
    const c = o.target === null ? null : clearedBy(session, o, board);
    if (c !== null) out.set(o.target!, c);
  }
  return out;
}

/** The same of a card that names nobody and fells everybody standing, for the sign at the door (WayChips.tsx): who comes in then. */
export function clearsAll(session: Session | null, options: readonly PlayOption[], board: readonly { readonly uid: number }[]): IfClearedView | null {
  const o = options.length === 1 && options[0]!.target === null ? options[0]! : null;
  return o === null ? null : clearedBy(session, o, board);
}

function clearedBy(session: Session | null, o: PlayOption, board: readonly { readonly uid: number }[]): IfClearedView | null {
  const p = session === null || board.length === 0 ? null : session.previewPlay(o.key);
  // One raised where he fell is up again: the room is not clear.
  if (p === null || p.cleared === null || p.cleared.then === "up") return null;
  const down = new Set<number>();
  for (const { e } of eventsOf(p.events)) if (e.e === "defeated") down.add(e.enemy);
  return board.every((x) => down.has(x.uid)) ? p.cleared : null;
}

/**
 * The card the case makes better for good if the next press closes it (a kind of lead's: core run/off-duty.ts): the one held
 * out, where a play of it does (`options`), else the one the end of the turn does it with. Null where nothing closes it yet.
 */
export function betteredNext(session: Session | null, options: readonly PlayOption[], ends: Pick<EndTurnPlan, "betters"> | null): CardUid | null {
  for (const o of session === null ? [] : options) {
    const better = session!.previewPlay(o.key)?.betters ?? null;
    if (better !== null) return better;
  }
  return ends?.betters ?? null;
}

/**
 * Each enemy's HP after the play, from the preview's kept events: of the one play shown, everybody it hits, so a card that
 * names nobody too, and whoever a blow goes on to once the man it was aimed at is down (core rule 70's re-aim); of several
 * choices, each man's as it would be were he the one. Regression (played on Hard, 2026-12-24): Rough Up+ over the room
 * showed the Exposed it leaves and not the 13 it takes, and Kick Him over a dick nothing of its third blow, on Benny.
 */
export function hpCuts(session: Session | null, options: readonly PlayOption[]): Map<number, number> {
  const out = new Map<number, number>();
  for (const o of session === null ? [] : options)
    for (const { e } of eventsOf(session!.previewPlay(o.key)?.events ?? [])) if (e.e === "hp" && e.unit.unit === "enemy" && (options.length === 1 || e.unit.uid === o.target)) out.set(e.unit.uid, e.after);
  return out;
}

/** The enemies a card that names nobody gives another blow to than they show (Crack Wise): their new numbers show while it is only raised. */
export function provoked(session: Session | null, options: readonly PlayOption[]): Set<number> {
  const out = new Set<number>();
  const only = options.length === 1 && options[0]!.target === null ? options[0]! : null;
  for (const { e } of session === null || only === null ? [] : eventsOf(session.previewPlay(only.key)?.events ?? [])) if (e.e === "intent" && e.goaded === true) out.add(e.actor!);
  return out;
}

/** Whom a card calls in now (Come On In): who they are and the way they come by, and what its blow leaves each of them. */
export type CalledIn = { readonly comes: IfClearedView; readonly men: readonly { readonly enemy: EnemyId; readonly hp: number; readonly left: number }[] };

export function callsIn(session: Session | null, options: readonly PlayOption[]): CalledIn | null {
  const p = session === null || options.length !== 1 || options[0]!.target !== null ? null : session.previewPlay(options[0]!.key);
  if (p === null || p.cleared === null) return null;
  const men = new Map<number, { enemy: EnemyId; hp: number; left: number }>();
  for (const { e } of eventsOf(p.events)) {
    if (e.e === "arrived" && e.told === true) men.set(e.enemy, { enemy: e.def, hp: e.hp, left: e.hp });
    else if (e.e === "hp" && e.unit.unit === "enemy" && men.has(e.unit.uid)) men.get(e.unit.uid)!.left = e.after;
  }
  return men.size === 0 ? null : { comes: p.cleared, men: [...men.values()] };
}

/** How many symbols lie on each step a play puts any on, after it (a Fill, The Old One-Two's neighbour), the optional one too; none where it depends on whom it is played on. */
export function putOn(session: Session | null, options: readonly PlayOption[]): Map<StepKey, number> {
  const each = options.map((o) => {
    const out = new Map<StepKey, number>();
    for (const { e } of eventsOf(session?.previewPlay(o.key)?.events ?? [])) if (e.e === "placed") out.set(e.step, e.after);
    return out;
  });
  const [one, ...rest] = each;
  return one !== undefined && rest.every((x) => x.size === one.size && [...one].every(([k, n]) => x.get(k) === n)) ? one : new Map();
}

/**
 * Whether the next press closes the case with its optional step not filled: the play of the card held out, on whomever it is
 * let go, or else the end of the turn. Regression (a player on Hard, 2026-12-24): the case shut on a cake at 2 of 3 without a word.
 */
export function leftBehind(session: Session | null, options: readonly PlayOption[], ends: Pick<EndTurnPlan, "closes" | "closesThen" | "landing"> | null, optional: { readonly key: StepKey; readonly size: number | null; readonly filled: boolean } | null): boolean {
  if (session === null || optional === null || optional.filled) return false;
  const closes = (o: PlayOption): boolean => {
    const p = session.previewPlay(o.key);
    return (p?.cleared?.then === "cracked" || p?.cleared?.then === "passed") && ![...eventsOf(p.events)].some(({ e }) => e.e === "placed" && e.step === optional.key && e.after >= (optional.size ?? 0));
  };
  return (options.length > 0 && options.every(closes)) || ((ends?.closes === true || ends?.closesThen === true) && !ends.landing.filled.some((f) => f.optional));
}

/** The steps the one play held out asks something else of (Judge Birdsall): the pencil on them says so before it is played. */
export function rewrittenBy(session: Session | null, options: readonly PlayOption[]): Map<StepKey, ComingRewrite> {
  const only = options.length === 1 ? options[0]! : null;
  const out = new Map<StepKey, ComingRewrite>();
  for (const { e } of session === null || only === null ? [] : eventsOf(session.previewPlay(only.key)?.events ?? [])) if (e.e === "rewritten") out.set(e.step, { n: null, later: false, stop: null, against: false, says: null });
  return out;
}

/** What each man a card can be pinned on would then be worth to the case (Pin It on Him), with what is on him already. */
export function pinnedOn(session: Session | null, options: readonly PlayOption[]): Map<number, number> {
  const out = new Map<number, number>();
  for (const o of session === null ? [] : options) for (const { e } of eventsOf(session!.previewPlay(o.key)?.events ?? [])) if (e.e === "pinned") out.set(e.enemy, e.total);
  return out;
}

/** The enemies a play sends off (rule 58, Talk Him Down): their plates say so where a blow's cut would stand. */
export function sentOff(session: Session | null, options: readonly PlayOption[]): Set<number> {
  const out = new Set<number>();
  for (const o of session === null ? [] : options) for (const { e } of eventsOf(session!.previewPlay(o.key)?.events ?? [])) if (e.e === "defeated" && e.how === "fled") out.add(e.enemy);
  return out;
}

/**
 * What a play leaves for the turn: energy, Drunk and the spend limit. Read
 * from the sampled step's events before its first reveal, so a Drink that
 * also draws still warns when its Drink comes before the draw; `then` names
 * what the preview stopped at.
 */
/** `next`: the sampled result's next turn's Drunk (rule 172), or "unknown" when the preview stopped at a reveal. */
export type PlayAfter = { readonly energy: number; readonly block: number; readonly drunk: number; readonly spendLimit: number; /** With this play you mean to sleep on it (EncounterView.sleepsOn). */ readonly sleepsOn?: CountsTwice; readonly then: string | null; readonly next: DrinkingView["next"] | "unknown" };

export function playAfter(session: Session | null, key: string | null): PlayAfter | null {
  if (session === null || key === null) return null;
  const obs = session.obs();
  if (obs.screen.view !== "encounter") return null;
  const p = session.previewPlay(key);
  if (p === null) return null;
  if (p.obs !== null && p.obs.screen.view === "encounter") {
    const e = p.obs.screen;
    return { energy: e.energy, block: e.block, drunk: e.drunk, spendLimit: e.spendLimit, ...(e.sleepsOn === undefined ? {} : { sleepsOn: e.sleepsOn }), then: null, next: e.drinking.next };
  }
  let { energy, block, drunk, spendLimit } = obs.screen;
  for (const { e } of eventsOf(p.events)) {
    if (e.e === "energy") energy = e.after;
    else if (e.e === "block" && e.unit.unit === "player") block = e.after;
    else if (e.e === "drunk") drunk = e.after;
    else if (e.e === "spendLimit") spendLimit += e.delta;
  }
  return { energy, block, drunk, spendLimit, then: p.cut === "draw" ? "then draws" : p.cut === "scry" ? "then scries" : p.cut === null ? null : "then more", next: "unknown" };
}

/**
 * While aiming (SPEC §6.2): each legal target's key, left to right as the plates stand, and the one in focus,
 * the enemy pointed at or moved to with Left and Right, else the first. Its preview is the one drawn.
 */
export type Aim = { readonly keys: ReadonlyMap<number, string>; readonly order: readonly number[]; readonly focus: number | null; /** The card is given to one of them for what stops him, and not played. */ readonly stops?: true };

export function aimOf(aiming: number | null, aimAt: number | null, options: readonly PlayOption[], enemies: readonly { readonly uid: number }[]): Aim {
  const keys = new Map<number, string>();
  if (aiming !== null) for (const o of options) if (o.target !== null) keys.set(o.target, o.key);
  const order = enemies.map((e) => e.uid).filter((u) => keys.has(u));
  const focus = aimAt !== null && keys.has(aimAt) ? aimAt : (order[0] ?? null);
  return { keys, order, focus };
}

/**
 * While a card is given to one of several men it stops (Snapshot.aimStops): the men who take it, each with the press that
 * gives it to him, the move he makes this turn before the one he shows for the next. None of them is in focus before one
 * is pointed at, for none is chosen. Regression (a phone at the Wake, 2026-12-24): the press asked HIRED MOURNER 3 or
 * HIRED MOURNER 5, no number stood on the men, and the raised card lay over one of them.
 */
export function stopAim(m: EncounterModel, snap: { readonly aiming: number | null; readonly aimAt: number | null }): Aim {
  const keys = new Map<number, string>();
  if (snap.aiming !== null) for (const s of stopsOf(m, snap.aiming as CardUid)) if (!keys.has(s.uid)) keys.set(s.uid, answerKey(s.uid, snap.aiming as CardUid, s.ahead));
  const order = m.pv.enemies.map((e) => e.uid as number).filter((u) => keys.has(u));
  return { keys, order, focus: snap.aimAt !== null && keys.has(snap.aimAt) ? snap.aimAt : null, stops: true };
}

/**
 * The play of the raised card on the enemy `uid`, where it has one: a press on the enemy's plate, figure or chips plays it,
 * so a card plays, or answers him (`answersHim`), by a press on the card, then one on the enemy (LN503, for the phone; the owner, 2026-12-12, BRIEF 5.99,
 * for every game: a second act on the target plays it). Regression (2026-12-22): on the desk the arrow ran from the raised
 * card to the enemy, and a click on that enemy opened its panel. While aimed, the plates carry their own keys (`aimOf`).
 */
export function raisedPlayOn(m: EncounterModel, snap: { readonly selected: number | null; readonly aiming: number | null }, uid: number): string | null {
  const plays = raisedPlay(m, snap);
  if (plays === null) return null;
  const card = snap.selected as CardUid;
  const ahead = [false, true].find((later) => answersHim(m, uid, card, later));
  return plays.find((o) => o.target === uid)?.key ?? (ahead === undefined ? null : answerKey(uid, card, ahead));
}

/** The raised card's plays, while it waits for its second press; null with none raised, or one spent or being aimed. */
export function raisedPlay(m: EncounterModel, snap: { readonly selected: number | null; readonly aiming: number | null }): readonly PlayOption[] | null {
  if (snap.aiming !== null || snap.selected === null) return null;
  const mine = m.hand.find((h) => h.uid === snap.selected)?.staged === false || (m.enc.rack ?? []).some((f) => f.card.uid === snap.selected);
  return mine ? m.playsOf(snap.selected) : null;
}
