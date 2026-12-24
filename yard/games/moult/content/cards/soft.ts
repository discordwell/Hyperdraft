// The cards that want her Soft.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { atLeast, card, does, draw, energy, exactly, hit, isSoft, just, lasts, might, next, on, own, rule, scale, turnStart, when } from "./kit.ts";

export const softCards: CardDef[] = [
  card("slip", "Slip", "common", 2, (up) => [does("slip", up ? 2 : 1)], ["Only while Soft. The next hit on you misses.", "Only while Soft. The next two hits on you miss."], { needs: () => ({ is: isSoft, why: "You are not Soft." }) }),
  card("left", "Lead With the Left", "common", 0, (up) => [hit(4, up ? 2 : 1), when(isSoft, when(atLeast(own("health"), 2), does("pays"), draw(1)))], ["Deal #0 damage. If you are Soft, lose 1 health and draw a card.", "Deal #0 damage @2. If you are Soft, lose 1 health and draw a card."], { needs: () => ({ is: [exactly(own("soft"), 0), atLeast(own("health"), 2)], why: "You would not live through it." }) }),
  card("count", "On One Knee", "common", 1, (up) => [does(up ? "countsTimes" : "counts", 2)], ["If you end this turn Soft, next turn you have #0 more energy and draw #0 more cards.", "If you end this turn Soft, next turn you have twice the energy and draw twice the cards."]),
  // New (the owner's order, 2026-12-24).
  card("missedme", "Missed Me", "common", 1, (up) => [does("missedMe", up ? 3 : 5)], "If you end this turn Soft, next turn gain 1 Might for every #0 damage thrown at you that did not hurt."),
  // The 2 health are the only price it asks at once: two of them and a Cut went round without end in a deck of five, and a dead foe's blow never lands (2026-12-23).
  card("drop", "Drop Your Guard", "uncommon", 0, (up) => [does("pays", 2), does("drop", 1, true), draw(up ? just(own("aimEights")) : 2), energy(1)], ["Lose #0 health. Double the damage coming from a foe. Draw #2 cards and gain #3 energy.", "Lose #0 health. Double the damage coming from a foe. Then draw a card for every 8 of it%2, and gain #3 energy."], { atBlow: true, needs: () => ({ is: atLeast(own("health"), 3), why: "You would not live through it." }) }),
  card("under", "Duck Under", "uncommon", 2, (up) => [hit(15), when(isSoft, does("slip")), ...(up ? [next(does("fetch"))] : [])], ["Deal #0 damage. If you are Soft, the next hit on you misses.", "Deal #0 damage. If you are Soft, the next hit on you misses. This comes back to your hand next turn."]),
  lasts("stripped", "Lighter Without It", "uncommon", 2, () => [], (up) => [turnStart([energy(1), draw(1), ...(up ? [does("twice")] : [])], isSoft)], ["Each turn you start Soft, gain #t0.0 energy and draw #t0.1 card.", "Each turn you start Soft, gain #t0.0 energy and draw #t0.1 card, and your first attack hits twice."]),
  lasts("teneral", "Nothing in the Way", "rare", 2, () => [], (up) => [rule("softCheap", 1), ...(up ? [rule("softFree", 1)] : [])], ["While you are Soft your attacks cost 1 less.", "While you are Soft your attacks cost 1 less, and the first one each turn costs nothing."]),
  card("legs", "Through His Legs", "rare", 2, (up) => [does(up ? "turnedMight" : "turned", 1, true)], ["Only while Soft. This turn a foe's hits land on itself.", "Only while Soft. This turn a foe's hits land on itself, with your Might added to each."], { atBlow: true, needs: () => ({ is: isSoft, why: "You are not Soft." }) }),
  // 2026-12-23, the lead's words: it held every hit to 3 for the whole fight, and nothing the late beasts showed mattered any more. Its price is time.
  lasts("set", "Don't Let It Set", "rare", 1, () => [does("most", 2)], (up) => [rule("noShell"), ...(up ? [on("hurt", [might(1)])] : [])], ["You gain no more Shell. No hit takes more than #0 health, and 1 more each turn from now on.", "You gain no more Shell. No hit takes more than #0 health, and 1 more each turn from now on. Each hit that takes health gives you #t0.0 Might."]),
];
