// Benny's Envelope (fights.md 6): a drink, and then money, and it is for you. Take it and you go slow for him: on the turn
// after you spend one card and no more, and have one energy less. Tell him no, and he keeps it.

import type { EncSim } from "@yard/core";
import { actionDef, opsIn, patternOf } from "@yard/core";
import type { Shown } from "../again.ts";
import { chargeForAgain, shownNow } from "../again.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";
import { openStrike, roomBlow, strikesNow, strikesOpen } from "../strikes.ts";

/** The turn you are paid to go slow in, and what he has seen of your tricks this turn. */
type Slow = { readonly on?: number; readonly shown?: Shown };

/** What a symbol you play a second time in a turn does to you on Hard: he is an old friend, and has seen it. */
const againOf = (es: EncSim): number | undefined => (roomOf(es).rule as unknown as { readonly again?: number }).again;

/** All you spend in a slow turn: never less, for one card spent always gets the case on. */
const ONE = 1;
const slow = (es: EncSim, s: Slow | null): boolean => s?.on === es.enc.turn;

/** Whether somebody holds it out to you now: nobody does on the turns between, nor once you have told him no. */
const offered = (es: EncSim): boolean =>
  es.enc.enemies.some((e) => e.intent !== null && !e.intent.hesitate && !e.justIn && opsIn(actionDef(patternOf(es.game, es, { actor: "enemy", uid: e.uid }), e.intent.action, es.run.difficulty).effect).some((op) => op.op === "mech" && op.ev === "slow"));

export const boughtRule: RoomRule<Slow | null> = {
  id: "bought",
  hooks: {
    cardDone: (es, s, card) => {
      const hits = againOf(es);
      if (hits !== undefined) keep(es, { ...s, shown: chargeForAgain(es, s?.shown, card, "Benny's people", hits) });
    },
  },
  hears: {
    bought: {
      apply: (es, _s, n) => {
        es.run.gold += n;
        es.log.emit({ e: "gold", delta: n, after: es.run.gold });
      },
      text: (n) => `gives you $${n}`,
    },
    // `n`: the energy you go without.
    slow: {
      apply: (es, s, n, by) => {
        keep(es, { ...s, on: es.enc.turn + 1 });
        if (by !== null) es.enc.delayed.push({ effect: [{ op: "gainEnergy", n: -n }], source: { src: "enemy", enemy: by }, turn: es.enc.turn + 1 });
      },
      text: (n) => `next turn you have ${n} less energy and spend only ${ONE} card`,
    },
  },
  spendLimit: (es, s, n) => (slow(es, s) ? Math.min(n, ONE) : n),
  observe: (es, s) => {
    const hits = againOf(es), again = hits === undefined ? undefined : roomBlow(es, hits);
    const going = slow(es, s) ? { short: "Going slow for Benny" } : {};
    if (again !== undefined) {
      const open = strikesOpen(es), shown = shownNow(es, s?.shown);
      return { ...going, strikes: strikesNow(es), dead: [...shown], ...(open == null ? { ...(shown.length === 0 ? {} : { short: `One of these again hits for ${again}` }), sign: { n: `−${again}` } } : openStrike(open)) };
    }
    if (slow(es, s)) return { ...going, sign: { n: ONE } };
    return offered(es) ? null : { short: "He offers you nothing this turn", sign: { off: true } };
  },
};
