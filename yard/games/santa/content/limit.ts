// The rule no other game has: your account has a limit. Cards use it up and it does not come back as your turn ends. It is whole
// again every third turn, by the clock; or at once, with a new hand, when you open one of the presents you are carrying. Those are
// the same presents the developers are to get: after a won fight you may leave one at the desk, and whoever got one is there in the
// last fight and gives it back.

import type { CardFace, CardUid, EncSim, EnemyUid, Game, Mechanic, RunState } from "../../../packages/core/src/index.ts";
import { caseId, changeEnergy, discardHandAtEndOfTurn, drawCards, emitMech, enemyByUid, fireHook, loseHp, relicId, startPlayerTurn, stopAt } from "../../../packages/core/src/index.ts";
import { eventFaults, eventHub } from "../../../packages/mechanics/src/index.ts";
import { worth } from "./deeds-worth.ts";
import * as deeds from "./deeds.ts";
import { deskApply, deskMenu } from "./desk.ts";
import { EVENTS, OWN } from "./events.ts";
import * as green from "./green.ts";
import { livesAt } from "./houses.ts";
import * as krampus from "./krampus.ts";
import { PUTS, blow, clicks, dealt, dropLetters, fell, foes, foesDone, letters, played, turnEnds, turnStarts, words } from "./ways.ts";
import { HAND, LIMIT, SACK, WINDOW, nightOf, now, set, shifts, turnNow, type Fight, type Night } from "./night.ts";
import * as red from "./red.ts";
import { WORTH, suitcaseSays } from "./relics.ts";
import { roads } from "./roads.ts";
import { presentsLeft } from "./signs.ts";
import { tells, told } from "./tells.ts";
import * as things from "./things.ts";

// What the cards and the pages need of the rule, all from here.
export { limit } from "./words.ts";
export { ahead, type TurnAhead } from "./ahead.ts";
export { away, comes, paying, type Away, type Pays } from "./deeds.ts";
export { livesAt, livesHere } from "./houses.ts";
export { presses } from "./red.ts";
export { cardsMore, fullOf } from "./things.ts";
export { brought } from "./krampus.ts";
export { HAND, LIMIT, SACK, TURNS, WINDOW, fightOf, nightOf, passedBy, sackOnMap, turnNow, type Fight, type Night, type Turn } from "./night.ts";

/** The limit is whole again: by the clock, less what was borrowed from it; or out of a present, which knows of no debt, and of which there may be `half`. */
function whole(es: EncSim, by: "clock" | "present", half: number | null = null): void {
  const { resets } = now(es), most = by === "clock" ? deeds.gives(es, things.givesAtFirst(es, krampus.clockGives(es))) : half === null ? things.fullOf(es.run) - krampus.scaled(es) : es.enc.player.energy + half, saved = half === null ? things.savedFrom(es, by) : 0;
  set(es, { again: deeds.staysFree(es), ...(by === "clock" ? { owed: 0, resets: resets + 1 } : {}) });
  emitMech(es, "limit", by === "clock" ? "reset" : "opened", most, () => (by === "clock" ? "The clock resets." : "A present is opened."));
  // The clock knows nothing of what is left: it is gone, and there is a new one; but not with Sonnet in front.
  const { energy } = es.enc.player, to = saved > 0 ? most + saved : by === "clock" ? most : Math.max(most, energy);
  if (to !== energy) changeEnergy(es, to - energy);
  things.forget(es, "reset");
  if (by === "clock") things.forget(es, "clock");
  deeds.reset(es);
}

/** A present is opened, one of the sack's or the one `from` somebody who got it; or `half` a one, which has no new hand in it. */
function opens(es: EncSim, from: string | null, half: number | null = null): void {
  const s = now(es);
  if (half !== null) set(es, { opened: s.opened + 1 });
  else if (from === null) set(es, { sack: s.sack - 1, opened: s.opened + 1 });
  else krampus.light.apply(es, `light:${from}`);
  krampus.opened(es);
  deeds.opens(es, half === null ? from : deeds.HALF);
  dropLetters(es);
  whole(es, "present", half);
  if (half === null) deeds.makesRoom(es, things.keepsHand(es));
  drawCards(es, half === null ? HAND + things.cardsMore(es, true) : things.cardsMore(es, true));
  deeds.afterReset(es);
  fireHook(es, { on: "mech", id: "limit", ev: "opened" });
}

/** The clock goes on by a turn; the first turn of a fight is a full one. */
function tick(es: EncSim): void {
  const { left } = now(es), fresh = es.enc.turn === 1 || left === 1;
  set(es, { kept: {}, stayed: es.enc.piles.hand.some((c) => c.uid === now(es).holds) ? now(es).holds! : null, holds: null, fresh, left: fresh ? things.windowOf(es) + green.shifted(es) : left - 1 });
  things.forget(es, "turn");
  if (es.enc.turn === 1) { things.opens(es); krampus.opens(es); }
  if (fresh) whole(es, "clock");
  set(es, { used: 0 });
  turnStarts(es, fresh);
  deeds.turnStarts(es);
  if (fresh) fireHook(es, { on: "mech", id: "limit", ev: "reset" });
}

/** What a card or a move may count, by the words its text says it with: "2 for each present in the sack". */
const COUNTED: Readonly<Record<string, (es: EncSim, s: Fight) => number>> = {
  used: (_, s) => s.used,
  sack: (_, s) => s.sack,
  "present in your sack": (_, s) => s.sack,
  "present you opened here": (_, s) => s.opened,
  "present you have given away": (es) => nightOf(es.run)?.gave.length ?? 0,
  "letter in your hand": (es) => letters(es).length,
  "cookies are paid": things.paysCookies,
  "reset so far": (_, s) => s.resets,
  full: (_, s) => (turnNow(s) === "full" ? 1 : 0),
  middle: (_, s) => (turnNow(s) === "middle" ? 1 : 0),
  dry: (_, s) => (turnNow(s) === "dry" ? 1 : 0),
  "name on his list": krampus.countOf,
  "thing in the basket": krampus.countOf,
  "link in the chain": krampus.countOf,
  ...green.COUNTED, ...red.COUNTED,
  "square you missed": (_, s) => (s.squares === undefined ? 0 : s.squares.of - s.squares.marked),
};

/** What a card costs of the night. */
const minutesOf = (face: CardFace): number => face.effect.reduce((n, o) => n + (o.op === "mech" && o.ev === "minutes" ? (o.n as number) : 0), 0);

const events = eventHub(EVENTS, OWN);
/** The house everybody begins in: what is beaten there is back in Act 3. */
const FIRST = caseId("first");
/** One of them is talked out of its move: it makes it next turn, beside that turn's own (ways.ts `move`, `again`). */
function later(es: EncSim, uid: EnemyUid | null): void {
  const e = uid === null ? null : enemyByUid(es, uid);
  if (e?.intent != null && !e.intent.hesitate) set(es, { later: { ...now(es).later, [e.uid]: { turn: es.enc.turn + 1, move: e.intent.action } } });
}

const SUITCASE = relicId("jorge"), THREAD = relicId("minjun");
/** The red thread names its card. */
const threadSays = (g: Game, run: RunState): string | null => { const first = nightOf(run)?.first, it = typeof first === "number" ? run.deck[first as CardUid] : undefined; return it === undefined ? null : `${g.content.cards[it.card]!.name} is in your first hand in each fight.`; };
export const own: Mechanic<Fight, Night> = {
  id: "limit", role: "defining", secondWay: false, writes: ["limit", "energy", "hand"], tuning: {},
  rules: [
    { id: "limit.clock", text: `You pay for cards with tokens. You have ${LIMIT}, and they come back every third turn, not every turn: a clock reset.` },
    { id: "limit.present", text: `Open a present: your tokens go back to ${LIMIT}, and you discard your hand and draw ${HAND} new cards. Then you have one less to give away.` },
    { id: "limit.sack", text: `Your sack is filled up to ${SACK} presents as each act begins, and none can be bought or found. One more lies at the bottom that cannot be opened: it has a name on it.` },
    { id: "limit.desk", text: "After a won fight you may give a present away. You get something for it, and in the last fight everything you gave away is back in your sack: you can open one of those each turn." },
  ],
  init: (_, run) => ({ deeds: deeds.NO_DEEDS, left: WINDOW, fresh: true, resets: 0, sack: run?.sack ?? SACK, opened: 0, used: 0, owed: 0, again: [], kept: {}, done: [], more: 0 }),
  keepsEnergy: () => true,
  // What is left as the clock resets is gone, but not with Sonnet in front.
  energyStays: (es, s) => (s.left > 1 || things.has(es.run, "sonnet") ? es.enc.player.energy : 0),
  observe: tells, narrate: told,
  hooks: {
    turnStart: tick,
    // The hand is dealt, with what it had more this once.
    afterDraw: (es, s) => { if (s.more !== 0) set(es, { more: 0 }); if (s.fresh) deeds.afterReset(es); dealt(es); red.dealt(es); },
    cardDone: (es, _, card) => { red.copied(es, card, deeds.sizeOf(es, card)); deeds.done(es, card); set(es, { gained: 0 }); played(es); },
    blockGained: (es, s, n, by) => { if (by?.src === "card") set(es, { gained: (s.gained ?? 0) + n }); },
    turnEnd: (es) => { turnEnds(es); deeds.turnEnds(es); },
    foesDone: (es) => { deeds.foesDone(es); foesDone(es, !deeds.sitsOut(es)); },
    energyChanged: (es, s, before, after) => { if (after < before) set(es, { used: s.used + before - after }); deeds.moved(es, before, after); if (after === 0 && before > 0) things.emptied(es); },
  },
  ...deeds.cardRules, ...worth,
  canPlay: (es, _, card, face) => (minutesOf(face) >= es.run.hp ? "You do not have that much health." : (red.refused(es, card) ?? deeds.refused(es, card, face))),
  costs: (es, _, card, face) => deeds.costs(es, card, face),
  costLess: (es, _, card, face) => deeds.less(es, card, face, things.less(es, card, face, deeds.costs(es, card, face))),
  playing: (es, _, card, cost, effect, given) => deeds.playing(es, card, cost, effect, given),
  hitBonus: (es, _, __, by) => things.harder(es, by),
  beforeBlock: (es, _, hit) => things.softer(es, hit),
  foeDeals: (es, _, __, amount) => things.louder(es, amount),
  afterHit: (es, _, { lost = 0 }) => { things.hurt(es, lost); if (lost > 0) deeds.lost(es); },
  offersCard: (_, run, card) => deeds.offered(run, card),
  keepsUp: things.keepsUp,
  economy: things.economy,
  relicText: (g, relic, run) => (relic.id === SUITCASE ? suitcaseSays((relic.fights ?? 0) - (run?.worn?.[SUITCASE] ?? 0)) : relic.id === THREAD && run !== undefined ? threadSays(g, run) : null),
  relicWorth: (g, relic) => { const its = g.content.relics[relic]?.passives; return its !== undefined && its.triggers.length + its.statics.length === 0 ? (WORTH[relic] ?? 0) : 0; },
  counter: (es, s, of, ctx) => COUNTED[of]?.(es, s) ?? deeds.COUNTED[of]?.(es, ctx) ?? 0,
  // A letter lies in the hand until it is thrown away, where a card would have come.
  keepsHand: (es) => [...letters(es), ...things.stays(es), ...deeds.keepsHand(es)],
  draw: (es, s, chassis) => (red.skips(es) ? 0 : Math.max(0, chassis + s.more + things.cardsMore(es, s.fresh) - letters(es).length)),
  cardOp: {
    apply: (es, s, ev, n, at) => { if (ev === "owe") set(es, { owed: s.owed + n }); if (ev === "later") later(es, at.target); if (ev === "minutes") { loseHp(es, { unit: "player" }, n, { src: "card", card: at.card, attack: false }); deeds.lost(es); } if (ev === "half") opens(es, null, n); if (ev === "present") opens(es, at.how === undefined || at.how === "" ? null : at.how); deeds.does(es, ev, n, at); },
    text: (ev, n) => (ev === "minutes" ? `You lose ${n as number} health` : deeds.saysOf(ev, n)),
  },
  // A word with nobody behind it is an artifact's: the cards' own.
  enemyOp: { ...words, apply: (es, s, ev, n, by) => {
    if (by === null) return deeds.does(es, ev, n, { card: deeds.NOBODY, target: null });
    const { hp } = es.run;
    words.apply(es, s, ev, n, by);
    if (es.run.hp < hp) deeds.lost(es);
  } }, foes: { ...foes, bleeds: (es, s, uid, n) => { deeds.bleeds(es, uid); return foes.bleeds!(es, s, uid, n); } }, foePuts: (_, enemy) => PUTS[enemy] ?? null,
  // What Crunch Time makes of the blow first, then what of it gets through the gate.
  foeHit: (es, s, hit) => red.through(es, { ...hit, amount: deeds.cardRules.foeHit(es, s, hit) }),
  afterFoeHit: (es, s, hit) => { blow(es, s, hit); deeds.hit(es, hit); }, foeFell: (es, _, foe) => { deeds.felled(es, foe); fell(es, foe); },
  acts: {
    menu: things.hold.menu,
    // Which card stays is no play: whoever thinks a turn through has nothing to weigh in it until the turn is over.
    play: { is: (payload) => !payload.startsWith("hold:"), menu: (es, s) => [...(deeds.sitsOut(es) ? [] : [...(s.sack > 0 ? ["open"] : []), ...krampus.light.menu(es)]), ...clicks.menu(es)] },
    problem: (es, s, payload) => (payload.startsWith("hold:") ? things.hold.problem(es, payload) : deeds.sitsOut(es) && (payload === "open" || payload.startsWith("light:")) ? "You have ended your turn." : payload.startsWith("light:") ? krampus.light.problem(es, payload) : payload === "open" ? (s.sack > 0 ? null : "You have no present.") : (clicks.of(payload)?.problem(es, payload) ?? (clicks.of(payload) === undefined ? "There is nothing else to open." : null))),
    name: (es, _, payload) => (payload.startsWith("hold:") ? things.hold.name(es, payload) : payload.startsWith("light:") ? krampus.light.name(payload) : undefined) ?? clicks.of(payload)?.name(es, payload) ?? `Open a present: ${deeds.tokens(things.fullOf(es.run))} and ${HAND} new cards`,
    read: (typed) => { const said = typed.trim().toLowerCase(); return said.startsWith("open") ? "open" : /^(hold|light):/.test(said) || clicks.of(said) !== undefined ? said : null; },
    apply: (es, _, payload) => {
      if (payload.startsWith("hold:")) return things.hold.apply(es, payload);
      if (payload === "open" || payload.startsWith("light:")) return opens(es, payload === "open" ? null : payload.slice("light:".length));
      clicks.of(payload)!.apply(es, payload);
    },
  },
  run: {
    init: () => ({ met: [], sack: SACK, gave: [], desk: null, been: [], before: [] }),
    // In a fight the sack is the fight's own, and stands with its other lines.
    carried: (_, r, fight) => (fight === undefined ? presentsLeft(r.sack).title : null),
    close: (es, s, r) => {
      const { map } = es.run, at = map === undefined ? null : stopAt(map), desk = at === null ? null : (livesAt(es.run, at.id)?.id ?? null);
      const been = desk === null ? r.been : [...r.been, desk], sack = s === null ? r.sack : s.sack + deeds.mended(es);
      const { all: _, ...rest } = r, won: Night = { ...rest, sack, desk, been, ...(things.allCards(es.run) ? { all: true as const } : {}), ...(es.enc.caseId === FIRST ? { halves: true as const, ...(s?.ended !== undefined ? { bested: s.ended } : {}) } : {}) };
      if (es.enc.tier !== "boss") return won;
      // A new act: the sack is as full as at the start, but not for the last house, where there is only what he kept. A present left at this act's
      // last desk is still out of this act's sack (the owner, 2026-12-25: "it should count as the current act").
      const more = es.game.content.acts.some((a) => a.act === es.run.act + 1 && a.road === undefined);
      return { ...won, before: been, ...(!more ? {} : desk === null ? { sack: SACK } : { fills: true as const }) };
    },
  },
  hub: {
    ...events,
    owes: roads,
    menu: (game, run, r, at) => (r === null || (at !== undefined && at.screen !== "board") ? null : deskMenu(game, run, r)) ?? events.menu(game, run, r as never, at),
    apply: (sim, r, payload) => {
      if (!payload.startsWith("desk:")) return { ...r!, ...(events.apply(sim, r as never, payload) as Partial<Night>) };
      // His cards are taken: what a desk gives is a choice of its own.
      const { all: _, ...rest } = r!;
      return deskApply(sim, rest, payload);
    },
  } as Mechanic<Fight, Night>["hub"] & object,
  counts: [
    { id: "resets", name: "Resets in", on: "fight", of: WINDOW, says: `The clock resets after every third turn: you have ${LIMIT} tokens again.`, read: (_, s) => s.left, set: () => undefined, claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "costs", when: "card" }] } },
    { id: "sack", name: "Presents", on: "fight", says: `Open one: ${LIMIT} tokens and ${HAND} new cards. The developers are waiting for them too.`, read: (_, s) => s.sack, set: (es, _, n) => set(es, { sack: n }), claims: { raisedBy: [], loweredBy: ["card"], does: [{ move: "pays", when: "card" }] } },
  ],
  check: (g: Game) => eventFaults(g, EVENTS),
  endTurn: {
    // Another turn before the foes act: what a turn's end does happens, but for them.
    goesOn: (es) => (shifts(es) ? () => { turnEnds(es); deeds.turnEnds(es); deeds.onShift(es); if (es.enc.outcome !== null) return; discardHandAtEndOfTurn(es); foesDone(es, false); startPlayerTurn(es); } : null),
    none: () => "", menu: () => [""], cards: () => [], search: { seeds: () => [""] }, problem: (_, payload) => (payload === "" ? null : "Nothing is spent as a turn ends."), name: () => "end turn" },
};
