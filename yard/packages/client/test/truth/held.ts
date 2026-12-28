// What the page says over a card before it is let go, held to what the play then does: the health each man would be left
// with, his statuses, the energy, Block and Drunk left, how the turn would end after it, who would come in; and UNDO,
// which leads back to the very same promises.

import type { Action, EndTurnPlan, Game, GameState, LegalAction } from "@yard/core";
import { clearedBy, endTurnPlan, observe, step } from "@yard/core";
import { clearTags, clearsAll, hpCuts, playAfter, provoked, putOn, sentOff, statusGhosts } from "../../src/encounter/targeting.ts";
import type { PlayOption } from "../../src/encounter/model.ts";
import { andThrown, eventsOf, revealOf } from "../../src/shared/preview/preview.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";

export const sessionAt = (game: Game, state: GameState): Session => new Session(game, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });

const optionOf = (a: Action, key: string): PlayOption => ({ key, target: a.t === "play" ? a.target : null });

/** What of an end of turn the page says in numbers. */
const said = (p: EndTurnPlan) => ({ lost: p.lost, falls: p.falls, closes: p.closes, total: p.total, afterBlock: p.afterBlock, gold: p.gold ?? 0, foes: p.foes, meter: p.meter, filled: p.landing.filled.map((x) => x.step) });

export type Held = { readonly bad: string[]; /** It showed all of the play: nothing in it turned something up. */ readonly whole: boolean };

/** One play of the hand, held and then let go. */
export function checkHeld(session: Session, game: Game, state: GameState, play: LegalAction): Held {
  const bad: string[] = [];
  const o = optionOf(play.action, play.key);
  const v = observe(game, state).screen;
  if (v.view !== "encounter" || play.action.t !== "play") return { bad, whole: false };
  const uid = play.action.card;
  const card = v.hand.find((h) => h.uid === uid);
  const say = (what: string) => bad.push(`${card?.name ?? play.key}${card?.upgraded === true ? "+" : ""} "${card?.text ?? ""}" on ${o.target ?? "-"}: ${what}`);
  const p = session.previewPlay(play.key);
  if (p === null) return { bad: ["a legal play has no preview"], whole: false };
  const real = andThrown(game, step(game, state, play.action));
  if (!real.ok) return { bad: ["rejected"], whole: false };
  const all = [...eventsOf(real.events)].filter((x) => !x.within.includes("encounterStart") && !x.within.includes("day")).map((x) => x.e);
  // What the page shows stands before anything the play turns up; the rest it leaves to the card's words ("then draws").
  const up = all.findIndex((e) => ![null, "intent"].includes(revealOf(e)));
  const events = up < 0 ? all : all.slice(0, up);
  const whole = p.cut === null;
  // One that stops where a move nobody sees decides the rest (Smoked Glasses) says no more than he passes through.
  const stops = p.cut === "hiddenMove";
  if (!stops && whole !== up < 0) say(`is ${whole ? "" : "not "}shown whole, and ${up < 0 ? "turns nothing up" : "turns something up"}`);
  const cut = p.cut === null ? "" : ` (up to a ${p.cut})`;
  // Each man as the play leaves him.
  const hp = new Map<number, number>();
  const passed = new Set<string>(v.enemies.flatMap((e) => [`${e.uid} ${e.hp}`, ...Object.entries(e.statuses).map(([k, n]) => `${e.uid} ${k} ${n}`)]));
  const statuses = new Map<number, Record<string, number>>();
  const fled = new Set<number>();
  for (const e of events) {
    if (e.e === "hp" && e.unit.unit === "enemy") hp.set(e.unit.uid, e.after);
    if (e.e === "hp" && e.unit.unit === "enemy") passed.add(`${e.unit.uid} ${e.after}`);
    if (e.e === "status" && e.unit.unit === "enemy") passed.add(`${e.unit.uid} ${e.status} ${e.after}`);
    if (e.e === "stoodUp") hp.set(e.enemy, e.hp);
    if (e.e === "status" && e.unit.unit === "enemy") statuses.set(e.unit.uid, { ...statuses.get(e.unit.uid), [e.status]: e.after });
    if (e.e === "defeated" && e.how === "fled") fled.add(e.enemy);
  }
  const cuts = hpCuts(session, [o]);
  for (const e of v.enemies) {
    const shown = cuts.get(e.uid) ?? e.hp;
    const then = hp.get(e.uid) ?? e.hp;
    if (shown !== then && !(stops && passed.has(`${e.uid} ${shown}`))) say(`${e.name} ${e.uid} is shown left with ${shown} of ${e.hp}, and has ${then}${cut}`);
  }
  const ghosts = statusGhosts(session, [o]);
  for (const e of v.enemies) {
    // On one aimed at somebody the page shows his alone.
    if ((o.target !== null && e.uid !== o.target) || hp.get(e.uid) === 0 || fled.has(e.uid)) continue;
    for (const [status, after] of Object.entries(statuses.get(e.uid) ?? {})) {
      const shown = (ghosts.get(e.uid) as Record<string, number> | undefined)?.[status] ?? (e.statuses as Record<string, number>)[status] ?? 0;
      if (shown !== after && !(stops && (shown === 0 || passed.has(`${e.uid} ${status} ${shown}`)))) say(`${e.name} ${e.uid} is shown with ${status} ${shown}, and has ${after}${cut}`);
    }
  }
  const off = sentOff(session, [o]);
  for (const e of v.enemies) if (off.has(e.uid) !== fled.has(e.uid) && !(stops && !off.has(e.uid))) say(`${e.name} ${e.uid} is ${off.has(e.uid) ? "" : "not "}shown sent off, and ${fled.has(e.uid) ? "goes" : "stays"}${cut}`);
  // Whom it has swing at him, but for one whose move he cannot see.
  const swing = provoked(session, o.target === null ? [o] : []);
  const goaded = new Set(events.flatMap((e) => (e.e === "intent" && e.goaded === true ? [e.actor!] : [])));
  for (const e of v.enemies) if (swing.has(e.uid) !== goaded.has(e.uid) && !(stops && !swing.has(e.uid))) say(`${e.name} ${e.uid} is ${swing.has(e.uid) ? "" : "not "}shown to swing at him for it, and ${goaded.has(e.uid) ? "does" : "does not"}${cut}`);
  // What it puts on the steps, past the cards it draws too.
  const lies = all.flatMap((e) => (e.e === "placed" ? [[e.step, e.after] as const] : [])), puts = putOn(session, [o]);
  for (const [key, n] of puts) if (!lies.some(([k, after]) => k === key && after === n)) say(`${key} is shown with ${n} on it, and has ${JSON.stringify(lies)}${cut}`);
  if (whole) for (const [key, n] of new Map(lies)) if (puts.get(key) !== n) say(`${key} has ${n} on it, and is shown with ${puts.get(key) ?? "none"}`);
  // What is left for the turn.
  const after = playAfter(session, play.key);
  const now = observe(game, real.state).screen;
  const over = all.some((e) => e.e === "encounterEnded");
  if (after !== null && after.then === null && !over && now.view === "encounter") {
    for (const k of ["energy", "block", "drunk", "spendLimit"] as const) if (after[k] !== now[k]) say(`${k} is shown at ${after[k]}, and is ${now[k]}`);
    if (JSON.stringify(after.next) !== JSON.stringify(now.drinking.next)) say(`the next turn's Drunk is shown at ${JSON.stringify(after.next)}, and is ${JSON.stringify(now.drinking.next)}`);
  }
  // Who comes in, or the case closed, once the last one standing is down.
  const tag = o.target === null ? clearsAll(session, [o], v.enemies) : (clearTags(session, [o], v.enemies).get(o.target) ?? null);
  const cleared = clearedBy(game, all);
  if (tag !== null && JSON.stringify(tag) !== JSON.stringify(cleared)) say(`says ${JSON.stringify(tag)} once the room is clear, and it was ${JSON.stringify(cleared)}`);
  // How the turn would end with it played and nothing spent.
  const plan = session.planAfter(play.key, [], false);
  if (plan === "over" && !over) say("says the case ends with it, and it goes on");
  if (over && plan !== "over" && plan !== null) say("says how the turn would end after it, and the case ends with it");
  if (!over && plan !== null && plan !== "over" && real.state.screen.screen === "encounter" && real.state.screen.enc.pending === null) {
    const then = endTurnPlan(game, real.state, "");
    if (then !== null && plan.unknown.length === 0 && then.unknown.length === 0) {
      const [a, b] = [said(plan), said(then)] as [Record<string, unknown>, Record<string, unknown>];
      for (const k of Object.keys(a)) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) say(`after it the turn is said to end with ${k} ${JSON.stringify(a[k])}, and then with ${JSON.stringify(b[k])}`);
    }
  }
  return { bad, whole };
}

/** The play let go and taken back: he stands where he stood, and every promise is what it was. */
export function checkUndo(game: Game, state: GameState, play: LegalAction): { readonly bad: string[]; readonly undone: boolean } {
  const s = sessionAt(game, state);
  const promises = (): string => JSON.stringify([s.obs(), s.plan([], false), s.obs().legal.filter((l) => l.action.t === "play").map((l) => [l.key, s.previewPlay(l.key), s.planAfter(l.key, [], false)])]);
  const before = promises();
  if (!s.act(play.key).ok) return { bad: [`${play.key} is refused`], undone: false };
  if (s.undo() === false) return { bad: [], undone: false };
  return { bad: promises() === before ? [] : [`${play.key} taken back, and the page does not say what it said`], undone: true };
}

