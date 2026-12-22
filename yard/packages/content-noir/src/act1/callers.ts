// Who calls in Act 1 (docs/yard/four-dollars/fights.md 9), and what comes back of it in the later acts. The numbers are
// said once: a line about later reads them from here.

import type { CallerDef, CallerGift, CallerPrice, CallerWay, CardDef } from "@yard/core";
import { cardId } from "@yard/core";
import { BIG_SAL_OFFICE } from "./cases.ts";
import { TORPEDO } from "../act2/enemies.ts";
import { EMIL_OSTROW, KID_DONNELLY, MR_PLUMB, MRS_SABO, SPARROW_QUINN } from "../favors.ts";
import { FELDS_NAMES } from "../exhibits.ts";

export const SEALED_LETTER = cardId("sealed_letter");
const STATEMENT = cardId("signed_statement");

/** What an answer can leave in the deck, that no fight gives. */
export const callerCards: readonly CardDef[] = [{ type: "junk", id: SEALED_LETTER, name: "Sealed Letter", rarity: "special", leaves: "shop", says: "You can open it on the first morning of the Long Night." }];

const way = (id: string, label: string, pays: readonly CallerPrice[], gets: readonly CallerGift[], later?: string): CallerWay => ({ id, label, pays, gets, ...(later === undefined ? {} : { later }) });
const gold = (n: number) => ({ gold: n });

const ROSA = { asks: 60, back: 30, pays: 140, small: 20, smallBack: 45 } as const;
const SAL = { big: 120, bigDue: 170, small: 50, smallDue: 65, day: 6 } as const;

const caller = (c: Omit<CallerDef, "act">): CallerDef => ({ act: 1, ...c });

/** What he wants on the day, and who is waiting with the boss if he doesn't get it. */
const salCollects = (id: string, from: string, due: number): CallerDef => ({
  id, act: 2, name: "Big Sal's Terms", by: "bust/big_sal", says: `${due}, Sloane. I came up all those stairs myself.`,
  on: { act: 2, day: SAL.day, answered: { caller: "big_sals_terms", way: from } },
  ways: [way("pay", "Count it out", [gold(due)], []), way("not_today", "\"I haven't got it\"", [], [{ sends: TORPEDO }])],
});

export const act1Callers: readonly CallerDef[] = [
  caller({
    id: "the_sealed_letter", name: "The Sealed Letter", by: "bust/telegram_boy", says: "Not to be opened before the Long Night. That's all it says, mister.",
    ways: [
      way("keep", "Keep it shut", [{ holds: SEALED_LETTER }], [], "It opens on Act 3's first morning: 1 of 3 rare cards, upgraded."),
      way("open", "Open it now", [], [{ cards: "any", better: true }]),
      way("sell", "Sell it to Sorkin", [], [gold(45)]),
    ],
  }),
  caller({
    id: "sorkins_window", name: "Sorkin's Window", by: "bust/sorkin", says: "I never heard of anybody. What have you got?", needs: { relic: true },
    ways: [
      way("pawn", "Pawn it", [{ relic: "last" }], [gold(90)]),
      way("ticket", "Leave it on a ticket", [{ relic: "last" }], [], "On Act 3's first morning the ticket is worth 1 of 3 boss relics."),
      way("window", "Just look in the window", [], [gold(10)]),
    ],
  }),
  caller({
    id: "the_barber_on_ninth", name: "The Barber on Ninth", by: "bust/carmine", says: "Little off the top? Trust me. Nobody trusts me.",
    ways: [
      way("trim", "A trim, and you say where", [gold(40)], [{ work: "remove" }]),
      way("trust", "\"Whatever you think\"", [], [{ cuts: "oldAndNew" }]),
      way("shave", "Just a shave", [gold(10)], [{ heal: 8 }]),
    ],
  }),
  caller({
    id: "rosa_wants_a_partner", name: "Rosa Wants a Partner", by: "bust/rosa", says: "The Gilded Bell needs a roof. You'd own a piece of the noise, honey.",
    ways: [
      way("partner", "Go in with her", [gold(ROSA.asks)], [], `In Act 2 she gives you ${ROSA.back} back. In Act 3 the place pays you ${ROSA.pays} gold and 1 of 2 relics.`),
      way("small", "Lend her a little", [gold(ROSA.small)], [], `In Act 2 she gives you ${ROSA.smallBack} back.`),
      way("supper", "\"Another time\"", [], [{ heal: 6 }]),
    ],
  }),
  caller({
    id: "friday_money", name: "Friday Money", by: "bust/desk_sergeant", says: "Every Friday, Augie. I never knew what to do with yours.",
    ways: [
      way("take", "Take the envelope", [{ holds: STATEMENT }], [gold(80)]),
      way("give", "Give it to a family in the book", [], [{ favors: [KID_DONNELLY, MR_PLUMB, SPARROW_QUINN, MRS_SABO, EMIL_OSTROW] }]),
      way("burn", "Burn it on his desk", [], [{ work: "upgrade" }]),
    ],
  }),
  caller({
    id: "irma_krantz", name: "Irma Krantz, Tattoos", by: "bust/irma_krantz", says: "Hold still. This one's forever.",
    ways: [
      way("arm", "A matching pair", [{ maxHp: 5 }], [{ work: "copy" }]),
      way("cover", "Cover up an old one", [{ maxHp: 3 }], [{ work: "remove" }]),
      way("anchor", "Just the anchor", [gold(25)], [{ maxHp: 4 }]),
    ],
  }),
  caller({
    id: "felds_shelf", name: "Feld's Shelf", by: "bust/cobbler", says: "Forty pairs nobody came back for. Take. They only look at me.",
    ways: [
      way("pair", "Take a pair. They pinch", [{ maxHp: 6 }], [{ relics: 2 }]),
      way("names", "Pay for three pairs, and hear the names", [gold(40)], [{ heal: 6 }, { exhibit: FELDS_NAMES }], "In Act 3 it is one symbol already served on Ashworth."),
      way("tea", "Stay for tea", [], [{ heal: 8 }]),
    ],
  }),
  caller({
    id: "big_sals_terms", name: "Big Sal's Terms", by: "bust/big_sal", says: "I like you, Sloane. I like everybody who pays.", needs: { open: BIG_SAL_OFFICE },
    ways: [
      way("big", "The thick envelope", [], [gold(SAL.big)], `On day ${SAL.day} of Act 2 he wants ${SAL.bigDue}. Without it, one of his men is in that act's boss fight.`),
      way("small", "The thin one", [], [gold(SAL.small)], `On day ${SAL.day} of Act 2 he wants ${SAL.smallDue}, or the man is there just the same.`),
      way("no", "\"No, sir\"", [], [{ heal: 6 }]),
    ],
  }),

  // What comes back.
  {
    id: "the_letter_opens", act: 3, name: "The Sealed Letter", by: "bust/telegram_boy", says: "It's the Long Night, mister. You can open it.", needs: { card: SEALED_LETTER },
    on: { act: 3, day: 1, answered: { caller: "the_sealed_letter", way: "keep" } },
    ways: [way("open", "Open it", [{ opens: SEALED_LETTER }], [{ cards: "rare", better: true }])],
  },
  {
    id: "the_ticket", act: 3, name: "Sorkin's Window", by: "bust/sorkin", says: "You kept the ticket. Nobody keeps the ticket.",
    on: { act: 3, day: 1, answered: { caller: "sorkins_window", way: "ticket" } },
    ways: [way("redeem", "Slide it across", [], [{ bossRelics: true }])],
  },
  {
    id: "rosa_pays_a_little", act: 2, name: "Rosa Pays Up", by: "bust/rosa", says: "A little something on account, partner.",
    on: { act: 2, day: 2, answered: { caller: "rosa_wants_a_partner", way: "partner" } },
    ways: [way("take", "Put it in your pocket", [], [gold(ROSA.back)])],
  },
  {
    id: "rosa_pays_back", act: 2, name: "Rosa Pays Up", by: "bust/rosa", says: "I pay what I owe, honey. Ask anybody but the liquor man.",
    on: { act: 2, day: 2, answered: { caller: "rosa_wants_a_partner", way: "small" } },
    ways: [way("take", "Put it in your pocket", [], [gold(ROSA.smallBack)])],
  },
  {
    id: "rosa_cuts_you_in", act: 3, name: "Rosa Pays Up", by: "bust/rosa", says: "Best year the Bell ever had. Half of Harrow wants to be drunk for this.",
    on: { act: 3, day: 2, answered: { caller: "rosa_wants_a_partner", way: "partner" } },
    ways: [way("take", "Take your cut", [], [gold(ROSA.pays), { relics: 2 }])],
  },
  salCollects("sal_collects", "big", SAL.bigDue),
  salCollects("sal_collects_a_little", "small", SAL.smallDue),
];
