// The rule no other game has: your account has a limit. Cards use it up and it does not come back as your turn ends. It is whole
// again every third turn, by the clock; or at once, with a new hand, when you open one of the presents you are carrying. Those are
// the same presents the developers are to get: after a won fight you may leave one at the desk, and whoever got one is there in the
// last fight and gives it back.

import type { CardUid, EncSim, Game, HubOffer, Mechanic, Op } from "../../../packages/core/src/index.ts";
import { changeEnergy, drawCards, emitMech, give, giftWords, giftWorth, openGifts, toDiscard } from "../../../packages/core/src/index.ts";
import { eventFaults, eventHub } from "../../../packages/mechanics/src/index.ts";
import { DEVELOPERS, type Developer } from "./developers.ts";
import { EVENTS } from "./events.ts";

export const LIMIT = 10;
/** It is whole again as every third turn is over. */
export const WINDOW = 3;
const HAND = 5, SACK = 3;

/** The words of the rule, on a card's face or in a foe's move. */
export const limit = (ev: "owe" | "again" | "onlyEmpty" | "eats", n: number): Op => ({ op: "mech", id: "limit", ev, n });

/** `sack`: presents he can open now; `used`: of the limit, this turn; `owed`: so much less at the next reset; `again`: cards that cost nothing until then. */
type Fight = { readonly sack: number; readonly used: number; readonly owed: number; readonly again: readonly string[]; readonly opened: number };
type Night = { readonly met: readonly { readonly act: number; readonly stop: string; readonly event: string }[]; readonly sack: number; readonly gave: readonly string[]; readonly desk: string | null; readonly been: readonly string[] };

const set = (es: EncSim, s: Partial<Fight>): void => void (es.enc.mech = { ...es.enc.mech, limit: { ...(es.enc.mech!["limit"] as Fight), ...s } });
const now = (es: EncSim): Fight => es.enc.mech!["limit"] as Fight;
/** Turns until it is whole again, this one counted. */
export const resetsIn = (turn: number): number => WINDOW - ((Math.max(1, turn) - 1) % WINDOW);
const cardOf = (es: EncSim, uid: CardUid): string => es.run.deck[uid]?.card ?? "";

function whole(es: EncSim, by: "clock" | "present"): void {
  const { owed } = now(es), most = Math.max(0, LIMIT - (by === "clock" ? owed : 0));
  set(es, { again: [], ...(by === "clock" ? { owed: 0 } : {}) });
  emitMech(es, "limit", by === "clock" ? "reset" : "opened", most, () => (by === "clock" ? "The limit resets." : "A reset is opened."));
  if (es.enc.player.energy < most) changeEnergy(es, most - es.enc.player.energy);
}

const events = eventHub(EVENTS);
const deskOf = (r: Night): Developer | undefined => DEVELOPERS.find((d) => d.id === r.desk);

export const own: Mechanic<Fight, Night> = {
  id: "limit", role: "defining", secondWay: false, writes: ["limit", "energy", "hand"], tuning: {},
  rules: [
    { id: "limit.clock", text: `Your limit is ${LIMIT}. It does not come back as a turn ends: it is whole again every ${WINDOW} turns.` },
    { id: "limit.present", text: `Open a present: your limit is whole at once and you draw a new hand of ${HAND}. That present is gone, and somebody gets none.` },
    { id: "limit.desk", text: "After a won fight you may leave a present at the desk. They give you something for it, and in the last fight they give it back." },
  ],
  init: (_, run) => ({ sack: run?.sack ?? SACK, used: 0, owed: 0, again: [], opened: 0 }),
  keepsEnergy: () => true,
  hooks: {
    turnStart: (es) => { set(es, { used: 0 }); if (resetsIn(es.enc.turn) === WINDOW) whole(es, "clock"); },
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
    init: () => ({ met: [], sack: SACK, gave: [], desk: null, been: [] }),
    close: (es, s, r) => {
      const left = DEVELOPERS.filter((d) => !r.been.includes(d.id)), desk = left[(es.run.seed + r.been.length * 7) % Math.max(1, left.length)]?.id ?? null;
      return { ...r, sack: s?.sack ?? r.sack, desk, been: desk === null ? r.been : [...r.been, desk] };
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
    { id: "resets", name: "Resets in", on: "fight", of: WINDOW, says: `Your limit is whole again every ${WINDOW} turns.`, read: (es) => resetsIn(es.enc.turn), set: () => undefined, claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "costs", when: "card" }] } },
    { id: "sack", name: "Presents", on: "fight", says: "Each makes your limit whole at once and deals a new hand. The developers are waiting for them too.", read: (_, s) => s.sack, set: (es, _, n) => set(es, { sack: n }), claims: { raisedBy: [], loweredBy: ["card"], does: [{ move: "pays", when: "card" }] } },
  ],
  check: (g: Game) => eventFaults(g, EVENTS),
  endTurn: { none: () => "", menu: () => [""], cards: () => [], search: { seeds: () => [""] }, problem: (_, payload) => (payload === "" ? null : "Nothing is spent as a turn ends."), name: () => "end turn" },
};
