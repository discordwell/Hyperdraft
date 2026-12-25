// The rule no other game has: your account has a limit. Cards use it up and it does not come back as your turn ends. It is whole
// again every third turn, by the clock; or at once, with a new hand, when you open one of the presents you are carrying. Those are
// the same presents the developers are to get: after a won fight you may leave one at the desk, and whoever got one is there in the
// last fight and gives it back.

import type { CardUid, EncSim, Game, HubOffer, Mechanic, Op } from "../../../packages/core/src/index.ts";
import { changeEnergy, drawCards, emitMech, give, giftWords, giftWorth, openGifts, stopAt, toDiscard } from "../../../packages/core/src/index.ts";
import { eventFaults, eventHub } from "../../../packages/mechanics/src/index.ts";
import { DEVELOPERS, type Developer } from "./developers.ts";
import { EVENTS } from "./events.ts";
import { livesAt } from "./houses.ts";
import { HAND, LIMIT, SACK, WINDOW, now, set, turnNow, type Fight, type Night } from "./night.ts";

// What the pages need of the rule, all from here.
export { ahead, type TurnAhead } from "./ahead.ts";
export { livesAt, livesHere } from "./houses.ts";
export { HAND, LIMIT, NAMED, SACK, TURNS, TURN_WORDS, WINDOW, fightOf, nightOf, turnNow, type Fight, type Night, type Turn } from "./night.ts";

/** The words of the rule, on a card's face or in a foe's move. */
export const limit = (ev: "owe" | "again" | "onlyEmpty" | "eats", n: number): Op => ({ op: "mech", id: "limit", ev, n });

const cardOf = (es: EncSim, uid: CardUid): string => es.run.deck[uid]?.card ?? "";

/** The limit is whole again: by the clock, less what was borrowed from it; or out of a present, which knows of no debt. */
function whole(es: EncSim, by: "clock" | "present"): void {
  const { owed, resets } = now(es), most = Math.max(0, LIMIT - (by === "clock" ? owed : 0));
  set(es, { again: [], ...(by === "clock" ? { owed: 0, resets: resets + 1 } : {}) });
  emitMech(es, "limit", by === "clock" ? "reset" : "opened", most, () => (by === "clock" ? "The limit resets." : "A reset is opened."));
  // The clock knows nothing of what is left: it is gone, and there is a new one.
  const { energy } = es.enc.player, to = by === "clock" ? most : Math.max(most, energy);
  if (to !== energy) changeEnergy(es, to - energy);
}

/** The clock goes on by a turn; the first turn of a fight is a full one. */
function tick(es: EncSim): void {
  const { left } = now(es), fresh = es.enc.turn === 1 || left === 1;
  set(es, { kept: {}, fresh, left: fresh ? WINDOW : left - 1 });
  if (fresh) whole(es, "clock");
  set(es, { used: 0 });
}

const events = eventHub(EVENTS);
const deskOf = (r: Night): Developer | undefined => DEVELOPERS.find((d) => d.id === r.desk);

export const own: Mechanic<Fight, Night> = {
  id: "limit", role: "defining", secondWay: false, writes: ["limit", "energy", "hand"], tuning: {},
  rules: [
    { id: "limit.clock", text: `Your limit is ${LIMIT}. It does not come back as a turn ends: it is whole again every ${WINDOW} turns.` },
    { id: "limit.present", text: `Open a present: your limit is whole at once and you draw a new hand of ${HAND}. That present is gone, and somebody gets none.` },
    { id: "limit.sack", text: `The sack holds ${SACK} presents as an act begins, and none can be bought or found. One more lies at the bottom that cannot be opened: it has a name on it.` },
    { id: "limit.desk", text: "After a won fight you may leave a present at the desk. They give you something for it, and in the last fight they give it back." },
  ],
  init: (_, run) => ({ left: WINDOW, fresh: true, resets: 0, sack: run?.sack ?? SACK, opened: 0, used: 0, owed: 0, again: [], kept: {} }),
  keepsEnergy: () => true,
  hooks: {
    turnStart: tick,
    energyChanged: (es, s, before, after) => { if (after < before) set(es, { used: s.used + before - after }); },
  },
  canPlay: (es, _, __, face) => (es.enc.player.energy > 0 && face.effect.some((o) => o.op === "mech" && o.id === "limit" && o.ev === "onlyEmpty") ? "Only once your limit is used up." : null),
  costLess: (es, s, card, face) => (s.again.includes(cardOf(es, card)) ? (typeof face.cost === "number" ? face.cost : 0) : 0),
  counter: (_, s, of) => (of === "used" ? s.used : of === "sack" ? s.sack : 0),
  cardOp: {
    apply: (es, s, ev, n, at) => { if (ev === "owe") set(es, { owed: s.owed + n }); if (ev === "again") set(es, { again: [...s.again, cardOf(es, at.card)] }); },
    text: (ev, n) => (ev === "owe" ? `The next reset gives ${typeof n === "number" ? n : 0} less` : ev === "again" ? "Costs nothing again until the limit resets" : "Only when your limit is used up"),
  },
  enemyOp: { apply: (es, _, ev, n) => { if (ev === "eats") changeEnergy(es, -n); }, text: (_, n) => `uses up ${n} of your limit` },
  acts: {
    menu: () => [],
    play: { is: (payload) => payload === "open", menu: (_, s) => (s.sack > 0 ? ["open"] : []) },
    problem: (_, s, payload) => (payload !== "open" ? "There is nothing else to open." : s.sack > 0 ? null : "The sack is empty."),
    name: () => "Open a present: the limit is whole, and a new hand",
    read: (typed) => (/^open/i.test(typed.trim()) ? "open" : null),
    apply: (es, s) => {
      set(es, { sack: s.sack - 1, opened: s.opened + 1 });
      whole(es, "present");
      for (const c of [...es.enc.piles.hand]) toDiscard(es, c.uid);
      drawCards(es, HAND);
    },
  },
  run: {
    init: () => ({ met: [], sack: SACK, gave: [], desk: null, been: [], before: [] }),
    close: (es, s, r) => {
      const { map } = es.run, at = map === undefined ? null : stopAt(map), desk = at === null ? null : (livesAt(es.run, at.id)?.id ?? null);
      const been = desk === null ? r.been : [...r.been, desk], sack = s?.sack ?? r.sack;
      if (es.enc.tier !== "boss") return { ...r, sack, desk, been };
      // A new act: the sack is as full as at the start, but not for the last house, where there is only what he kept.
      const more = es.game.content.acts.some((a) => a.act === es.run.act + 1 && a.road === undefined);
      return { ...r, sack: more ? Math.max(SACK, sack) : sack, desk, been, before: been };
    },
  },
  hub: {
    ...events,
    menu: (game, run, r, at) => {
      const d = r === null ? undefined : deskOf(r);
      if (d === undefined || r === null || (at !== undefined && at.screen !== "board")) return events.menu(game, run, r as never, at);
      const leave: HubOffer = { payload: "desk:leave", name: `Leave a reset for ${d.name}`, price: "a present", gives: d.gives.map((g) => giftWords(game, run, g)).join(" and "), forced: true, leave: { worth: d.gives.reduce((n, g) => n + giftWorth(game, run, g), 0) / 10 } };
      return [...(r.sack > 0 ? [leave] : []), { payload: "desk:keep", name: "Go on", price: "nothing", forced: true, leave: { worth: 0 } }];
    },
    apply: (sim, r, payload) => {
      const d = deskOf(r!);
      if (!payload.startsWith("desk:")) return { ...r!, ...(events.apply(sim, r as never, payload) as Partial<Night>) };
      if (d === undefined || payload === "desk:keep") return { ...r!, desk: null };
      const later = d.gives.flatMap((g) => give(sim, d.id, g));
      if (later.length > 0) openGifts(sim, later);
      return { ...r!, desk: null, sack: r!.sack - 1, gave: [...r!.gave, d.id] };
    },
  } as Mechanic<Fight, Night>["hub"] & object,
  counts: [
    { id: "resets", name: "Resets in", on: "fight", of: WINDOW, says: `Your limit is whole again every ${WINDOW} turns.`, read: (_, s) => s.left, set: () => undefined, claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "costs", when: "card" }] } },
    { id: "sack", name: "Presents", on: "fight", says: "Each makes your limit whole at once and deals a new hand. The developers are waiting for them too.", read: (_, s) => s.sack, set: (es, _, n) => set(es, { sack: n }), claims: { raisedBy: [], loweredBy: ["card"], does: [{ move: "pays", when: "card" }] } },
  ],
  check: (g: Game) => eventFaults(g, EVENTS),
  endTurn: { none: () => "", menu: () => [""], cards: () => [], search: { seeds: () => [""] }, problem: (_, payload) => (payload === "" ? null : "Nothing is spent as a turn ends."), name: () => "end turn" },
};
