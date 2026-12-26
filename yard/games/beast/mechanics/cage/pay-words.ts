// The words of what a cage and a won fight pay (pays.ts holds the rule): the page's price tags and the text game
// (tells.ts) say them alike.

import { givesBack } from "./foes/lizard.ts";
import type { CagePays, Pay } from "./pays.ts";
import { cageOffer } from "./pays.ts";
import type { CageThing, CageView, SignWords } from "./words.ts";

/** What the game calls its money (content/index.ts `words`). */
export const MONEY = "prize money";
/** When any of it comes. */
export const PAID = "You get it when you win the fight.";
export const amount = (p: Pay): string => (p.least === p.most ? String(p.least) : `${p.least} to ${p.most}`);

/** Those a card of his lets in (FREE PIZZA!): as asked, 2026-12-24, they bring no prize money, and the pay says so. */
const UNPAID = `Whoever comes for the pizza brings no ${MONEY}.`;
/** The same of one of them. */
export const UNPAID_ONE = `It came for the pizza, and brings no ${MONEY}.`;

/** What a door on the cage gives at once beside what the heads pay: what each SCP-1779 in it has eaten, twice over (2026-12-24). `goesIn`: who is in it as it shuts. */
export const givenBack = (things: readonly CageThing[], goesIn: (x: CageThing) => boolean = (x) => x.inCage): number => things.reduce((n, x) => n + (x.foe !== undefined && goesIn(x) ? givesBack(x.foe) : 0), 0);

/**
 * The tag's words: what each number of things pays while the cage is empty, then what one more would make it. `back`: what a door
 * gives at once beside that (`givenBack`). `free`: how many of those here bring nothing.
 */
export function payTip(pays: CagePays, back = 0, free = pays.free ?? 0): SignWords {
  if (free > 0) {
    const { free: _, ...paid } = pays, words = payTip(paid, back, 0);
    return pays.rungs.length === 0 ? { title: "What the cage pays", line: UNPAID } : { ...words, line: `${words.line} ${UNPAID}` };
  }
  const { at, rungs } = pays;
  if (at === 0) {
    const each = rungs.slice(0, 3).map((p, i) => (i === 0 ? `1 thing shut in it pays ${amount(p)} ${MONEY}` : i === 1 ? `2 together pay ${amount(p)}` : `${i + 1} pay ${amount(p)}`));
    return { title: "What the cage pays", line: `${each.join(", ")}. ${PAID}` };
  }
  const next = rungs[at], p = rungs[at - 1]!;
  if (back > 0) return { title: `This cage pays ${amount({ least: p.least + back, most: p.most + back })}`, line: `${back} at once, as the door shuts: twice what was eaten. ${amount(p)} for how many are in it, when you win the fight${next === undefined ? "" : `, or ${amount(next)} with one more`}.` };
  return { title: `This cage pays ${amount(rungs[at - 1]!)}`, line: `${next === undefined ? "" : `One more in it before the door shuts makes it ${amount(next)}. `}${PAID}` };
}

/** What the cells shut so far pay together; null while none does. */
export function shutTip({ shut }: Pick<CagePays, "shut">): SignWords | null {
  const n = shut.reduce((a, b) => a + b, 0);
  return n === 0 ? null : { title: `Your shut cells pay ${n}`, line: PAID };
}

/** The cards he chooses from once the fight is won. Regression (a reader, 2026-12-26): a Hard fight and a boss, which always show three, had the rule of every other fight under them. */
export const offerTip = ({ cards, grows }: Pick<NonNullable<CageView["offer"]>, "cards" | "grows">): SignWords => ({
  title: `Win, and choose from ${cards} cards`,
  line: grows === true ? cageOffer.says : `Always ${cards} after a Hard fight or a boss.`,
});
