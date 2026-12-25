// The rule no other game has: your account has a limit. Cards use it up and it does not come back as your turn ends. It is whole
// again every third turn, by the clock; or at once, with a new hand, when you open one of the presents you are carrying. Those are
// the same presents the developers are to get: after a won fight you may leave one at the desk, and whoever got one is there in the
// last fight and gives it back.

import type { CardUid, EncSim, EnemyUid, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { changeEnergy, drawCards, emitMech, enemyByUid, fireHook, stopAt, toDiscard } from "../../../packages/core/src/index.ts";
import { eventFaults, eventHub } from "../../../packages/mechanics/src/index.ts";
import { deskApply, deskMenu } from "./desk.ts";
import { EVENTS } from "./events.ts";
import { livesAt } from "./houses.ts";
import * as krampus from "./krampus.ts";
import { PUTS, beforeReset, blow, clicks, dealt, dropLetters, fell, foes, letters, turnEnds, turnStarts, words } from "./ways.ts";
import { HAND, LIMIT, SACK, WINDOW, nightOf, now, set, turnNow, type Fight, type Night } from "./night.ts";
import { WORTH } from "./relics.ts";
import * as things from "./things.ts";

// What the cards and the pages need of the rule, all from here.
export { limit } from "./words.ts";
export { ahead, type TurnAhead } from "./ahead.ts";
export { livesAt, livesHere } from "./houses.ts";
export { clockAhead, tonight } from "./krampus.ts";
export { HAND, LIMIT, NAMED, SACK, TURNS, TURN_WORDS, WINDOW, fightOf, nightOf, turnNow, type Fight, type Night, type Turn } from "./night.ts";

const cardOf = (es: EncSim, uid: CardUid): string => es.run.deck[uid]?.card ?? "";

/** The limit is whole again: by the clock, less what was borrowed from it; or out of a present, which knows of no debt. */
function whole(es: EncSim, by: "clock" | "present"): void {
  const { owed, resets } = now(es), most = Math.max(0, by === "clock" ? things.givesAtFirst(es, krampus.clockGives(es)) - owed : LIMIT), saved = things.savedFrom(es, by);
  set(es, { again: [], ...(by === "clock" ? { owed: 0, resets: resets + 1 } : {}) });
  emitMech(es, "limit", by === "clock" ? "reset" : "opened", most, () => (by === "clock" ? "The limit resets." : "A reset is opened."));
  // The clock knows nothing of what is left: it is gone, and there is a new one; but not with Sonnet in front.
  const { energy } = es.enc.player, to = saved > 0 ? most + saved : by === "clock" ? most : Math.max(most, energy);
  if (to !== energy) changeEnergy(es, to - energy);
  things.forget(es, "reset");
}

/** The clock goes on by a turn; the first turn of a fight is a full one. */
function tick(es: EncSim): void {
  const { left } = now(es), fresh = es.enc.turn === 1 || left === 1;
  set(es, { kept: {}, holds: null, fresh, left: fresh ? WINDOW : left - 1 });
  things.forget(es, "turn");
  if (es.enc.turn === 1) things.opens(es);
  if (fresh) whole(es, "clock");
  set(es, { used: 0 });
  turnStarts(es, fresh);
  if (fresh) fireHook(es, { on: "mech", id: "limit", ev: "reset" });
}

/** What a card or a move may count, by the words its text says it with: "2 for each present in the sack". */
const COUNTED: Readonly<Record<string, (es: EncSim, s: Fight) => number>> = {
  used: (_, s) => s.used,
  sack: (_, s) => s.sack,
  "1 you have used this turn": (_, s) => s.used,
  "present in the sack": (_, s) => s.sack,
  "present you opened here": (_, s) => s.opened,
  "present you have given tonight": (es) => nightOf(es.run)?.gave.length ?? 0,
  "letter in your hand": (es) => letters(es).length,
  "reset so far": (_, s) => s.resets,
  full: (_, s) => (turnNow(s) === "full" ? 1 : 0),
  middle: (_, s) => (turnNow(s) === "middle" ? 1 : 0),
  dry: (_, s) => (turnNow(s) === "dry" ? 1 : 0),
  "name on his list": krampus.countOf,
  "thing in the basket": krampus.countOf,
  "link in the chain": krampus.countOf,
  "square you missed": (_, s) => (s.squares === undefined ? 0 : s.squares.of - s.squares.marked),
};

const events = eventHub(EVENTS);
/** One of them is talked out of its move: it makes it next turn, beside that turn's own (ways.ts `move`, `again`). */
function later(es: EncSim, uid: EnemyUid | null): void {
  const e = uid === null ? null : enemyByUid(es, uid);
  if (e?.intent != null && !e.intent.hesitate) set(es, { later: { ...now(es).later, [e.uid]: { turn: es.enc.turn + 1, move: e.intent.action } } });
}

export const own: Mechanic<Fight, Night> = {
  id: "limit", role: "defining", secondWay: false, writes: ["limit", "energy", "hand"], tuning: {},
  rules: [
    { id: "limit.clock", text: `Your limit is ${LIMIT}. It does not come back as a turn ends: it is whole again every ${WINDOW} turns.` },
    { id: "limit.present", text: `Open a present: your limit is whole at once and you draw a new hand of ${HAND}. That present is gone, and somebody gets none.` },
    { id: "limit.sack", text: `The sack holds ${SACK} presents as an act begins, and none can be bought or found. One more lies at the bottom that cannot be opened: it has a name on it.` },
    { id: "limit.desk", text: "After a won fight you may leave a present at the desk. They give you something for it, and in the last fight they give it back." },
  ],
  init: (_, run) => ({ left: WINDOW, fresh: true, resets: 0, sack: run?.sack ?? SACK, opened: 0, used: 0, owed: 0, again: [], kept: {}, done: [], more: 0 }),
  keepsEnergy: () => true,
  hooks: {
    turnStart: tick,
    // The hand is dealt, with what it had more this once.
    afterDraw: (es, s) => { if (s.more > 0) set(es, { more: 0 }); dealt(es); },
    turnEnd: turnEnds,
    foesDone: beforeReset,
    energyChanged: (es, s, before, after) => { if (after < before) set(es, { used: s.used + before - after }); if (after === 0 && before > 0) things.emptied(es); },
  },
  canPlay: (es, _, __, face) => (es.enc.player.energy > 0 && face.effect.some((o) => o.op === "mech" && o.id === "limit" && o.ev === "onlyEmpty") ? "Only once your limit is used up." : null),
  costs: (es, _, card, face) => krampus.costs(es, card, face.cost),
  costLess: (es, s, card, face) => { const cost = krampus.costs(es, card, face.cost); return s.again.includes(cardOf(es, card)) ? cost : things.less(es, face, cost); },
  playing: (es, s, card, cost, effect) => { krampus.paid(es, card); return things.plays(es, card, cost, effect, s.again.includes(cardOf(es, card))); },
  hitBonus: (es, _, __, by) => things.harder(es, by),
  afterHit: (es, _, hit) => things.hurt(es, hit.lost ?? 0),
  keepsUp: things.keepsUp,
  economy: things.economy,
  relicWorth: (g, relic) => { const its = g.content.relics[relic]?.passives; return its !== undefined && its.triggers.length + its.statics.length === 0 ? (WORTH[relic] ?? 0) : 0; },
  counter: (es, s, of) => COUNTED[of]?.(es, s) ?? 0,
  // A letter lies in the hand until it is thrown away, where a card would have come.
  keepsHand: (es) => [...letters(es), ...things.stays(es)],
  draw: (es, s, chassis) => Math.max(0, chassis + s.more - letters(es).length),
  cardOp: {
    apply: (es, s, ev, n, at) => { if (ev === "owe") set(es, { owed: s.owed + n }); if (ev === "again") set(es, { again: [...s.again, cardOf(es, at.card)] }); if (ev === "later") later(es, at.target); },
    text: (ev, n) => (ev === "owe" ? `The next reset gives ${typeof n === "number" ? n : 0} less` : ev === "again" ? "Costs nothing again until the limit resets" : ev === "later" ? "Next turn one of them does this turn's move as well" : "Only when your limit is used up"),
  },
  enemyOp: words, foes, foePuts: (_, enemy) => PUTS[enemy] ?? null, afterFoeHit: blow, foeFell: (es, _, foe) => fell(es, foe),
  acts: {
    menu: things.hold.menu,
    // Which card stays is no play: whoever thinks a turn through has nothing to weigh in it until the turn is over.
    play: { is: (payload) => !payload.startsWith("hold:"), menu: (es, s) => [...(s.sack > 0 ? ["open"] : []), ...krampus.light.menu(es), ...clicks.menu(es)] },
    problem: (es, s, payload) => (payload.startsWith("hold:") ? things.hold.problem(es, payload) : payload.startsWith("light:") ? krampus.light.problem(es, payload) : payload === "open" ? (s.sack > 0 ? null : "The sack is empty.") : (clicks.of(payload)?.problem(es, payload) ?? (clicks.of(payload) === undefined ? "There is nothing else to open." : null))),
    name: (es, _, payload) => (payload.startsWith("hold:") ? things.hold.name(es, payload) : payload.startsWith("light:") ? krampus.light.name(payload) : undefined) ?? clicks.of(payload)?.name(es, payload) ?? "Open a present: the limit is whole, and a new hand",
    read: (typed) => { const said = typed.trim().toLowerCase(); return said.startsWith("open") ? "open" : /^(hold|light):/.test(said) || clicks.of(said) !== undefined ? said : null; },
    apply: (es, s, payload) => {
      if (payload.startsWith("hold:")) return things.hold.apply(es, payload);
      if (payload.startsWith("light:")) krampus.light.apply(es, payload);
      else if (payload === "open") set(es, { sack: s.sack - 1, opened: s.opened + 1 });
      else return clicks.of(payload)!.apply(es, payload);
      krampus.opened(es);
      dropLetters(es);
      whole(es, "present");
      if (!things.keepsHand(es)) for (const c of [...es.enc.piles.hand]) toDiscard(es, c.uid);
      drawCards(es, HAND);
      fireHook(es, { on: "mech", id: "limit", ev: "opened" });
    },
  },
  run: {
    init: () => ({ met: [], sack: SACK, gave: [], desk: null, been: [], before: [] }),
    close: (es, s, r) => {
      const { map } = es.run, at = map === undefined ? null : stopAt(map), desk = at === null ? null : (livesAt(es.run, at.id)?.id ?? null);
      const been = desk === null ? r.been : [...r.been, desk], sack = s?.sack ?? r.sack;
      const { all: _, ...rest } = r, won: Night = { ...rest, sack, desk, been, ...(things.allCards(es.run) ? { all: true as const } : {}) };
      if (es.enc.tier !== "boss") return won;
      // A new act: the sack is as full as at the start, but not for the last house, where there is only what he kept.
      const more = es.game.content.acts.some((a) => a.act === es.run.act + 1 && a.road === undefined);
      return { ...won, sack: more ? Math.max(SACK, sack) : sack, before: been };
    },
  },
  hub: {
    ...events,
    menu: (game, run, r, at) => (r === null || (at !== undefined && at.screen !== "board") ? null : deskMenu(game, run, r)) ?? events.menu(game, run, r as never, at),
    apply: (sim, r, payload) => {
      if (!payload.startsWith("desk:")) return { ...r!, ...(events.apply(sim, r as never, payload) as Partial<Night>) };
      // His cards are taken: what a desk gives is a choice of its own.
      const { all: _, ...rest } = r!;
      return deskApply(sim, rest, payload);
    },
  } as Mechanic<Fight, Night>["hub"] & object,
  counts: [
    { id: "resets", name: "Resets in", on: "fight", of: WINDOW, says: `Your limit is whole again every ${WINDOW} turns.`, read: (_, s) => s.left, set: () => undefined, claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "costs", when: "card" }] } },
    { id: "sack", name: "Presents", on: "fight", says: "Each makes your limit whole at once and deals a new hand. The developers are waiting for them too.", read: (_, s) => s.sack, set: (es, _, n) => set(es, { sack: n }), claims: { raisedBy: [], loweredBy: ["card"], does: [{ move: "pays", when: "card" }] } },
  ],
  check: (g: Game) => eventFaults(g, EVENTS),
  endTurn: { none: () => "", menu: () => [""], cards: () => [], search: { seeds: () => [""] }, problem: (_, payload) => (payload === "" ? null : "Nothing is spent as a turn ends."), name: () => "end turn" },
};
