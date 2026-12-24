// The Wings: many cheap plays in a turn, Fireflies among them.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, status, does, when, either, atLeast, left, opener, sparked, kill, plays, heat, own, scale, just, on, rule, card, habit } from "./kit.ts";

export const wingCards: CardDef[] = [
  card("openjar", "Open the Jar", "common", 1, (up) => [block(4), up ? either(sparked, [does("firefly", 5)], [does("firefly", 3)]) : does("firefly", 3)],
    ["Gain $0. Put $1 in your hand.",
    "Gain $0. Put $1!0 in your hand, or #1.0 with 1 energy left."]),
  card("foam", "Sea Foam", "common", 1, () => [block(scale(plays, 4, 4))],
    ["Gain $0.",
    "Gain $0. After 4 cards, costs nothing."], { less: (up) => (up ? { free: atLeast(plays, 4) } : null) }),
  card("launch", "Cast Off", "common", 1, (up) => [block(7), when(opener, oil(1), ...(up ? [does("firefly")] : []))],
    ["Gain $0. If this is your first card this turn, gain $1.0.",
    "Gain $0. If this is your first card this turn, gain $1.0 and $1.1."]),
  card("swoop", "Low Flight", "common", 1, (up) => [hit(12), when(left(0), hit(12, up ? just(plays) : 1))],
    ["Deal $0. With 0 energy left, $1.0~again.",
    "Deal $0. With 0 energy left, $1.0~again."]),
  card("nest", "Leave the Nest", "common", 1, (up) => [hit(18), when(atLeast(plays, 4), ...(up ? [hit(18)] : []), oil(2))],
    ["Deal $0. After 4 other cards this turn, gain $1.0.",
    "Deal $0. After 4 other cards this turn, hit again and gain $1.1."], { burns: true }),
  card("diver", "Kingfisher", "common", 1, (up) => [hit(16), when(kill, oil(1), draw(2), ...(up ? [does("back")] : []))],
    ["Deal $0. If it fells the foe, gain $1.0 and draw $1.1.",
    "Deal $0. If it fells the foe, gain $1.0, draw $1.1 and take this card back."]),
  // The five cards that ask for a second kind (Sandflies, Round the Lamp, Rock Salt, Sandbar and Cold Current) were left
  // lying by the strongest player, and lost with where it had to take them (sixty runs, 2026-12-24): each is of use alone now.
  card("sandflies", "Sandflies", "common", 1, (up) => [status("bleeding", scale(plays, 6, 3 + up)), draw(1)],
    "Apply $0. Draw $1."),
  card("round", "Round the Lamp", "uncommon", 1, (up) => [does("firefly", 3), either(sparked, [does("brighter", 5 + 2 * up)], [does("brighter", 3 + up)])],
    "Put $0 in your hand. Fireflies deal #1!0 more this fight, or #1.0 more with 1 energy left."),
  card("stream", "Slipstream", "uncommon", 4, (up) => [hit(12, 2 + up)],
    "Deal $0. Costs 1 less for each card you played this turn.", { less: () => ({ by: just(plays) }) }),
  habit("dance", "Moth Dance", "uncommon", 2, () => [does("firefly", 2)], (up) => [on("free", [sweep(5 + 3 * up)])],
    "Put $0 in your hand. Whenever you play a card that costs nothing, deal $t0.0."),
  card("updraft", "Updraft", "uncommon", 0, (up) => [does("lose", 1), draw(up ? just(own("lacks")) : 2)],
    ["Lose #0 Flame. Draw $1.",
    "Lose #0 Flame. Draw until you hold 6 cards."], {
    needs: () => ({ is: atLeast(heat, 1), why: "It needs a Flame." }),
  }),
  // Free: at 1 it was laid on turn 2 or 3, and in 71 of its 93 turns there was one foe left (test players, 2026-12-24).
  habit("goesround", "Round She Goes", "uncommon", 0, () => [does("firefly", 2)], (up) => [rule("beam", up)],
    ["Put $0 in your hand. With 1 energy left, what you aim at one foe reaches every foe.",
    "Put $0 in your hand. With 1 or 2 energy left, what you aim at one foe reaches every foe."]),
  // Round She Goes came in its place on 2026-12-24: one of those cards that are `GONE` (content/cards.ts).
  card("swarm", "Firefly Swarm", "special", 1, (up) => [does("firefly", scale(plays, 1)), ...(up ? [does("brighter", 2)] : [])],
    ["Put a Firefly in your hand for each card you played this turn, this one too.",
    "Put a Firefly in your hand for each card you played this turn, this one too. Fireflies deal #1 more this fight."], { burns: true }),
  card("echo", "Echo Chamber", "rare", 1, (up) => [(up ? sweep : hit)(10, just(plays))],
    "Deal $0."),
  habit("chorus", "Dawn Chorus", "rare", 1, () => [draw(2)], (up) => [on("drew", [sweep(9 + 4 * up)], atLeast(own("drew"), 1))],
    // The hand a turn begins with struck too, and won three fights before a card was played (a test player, 2026-12-22).
    "Draw $0. From then on, each card you draw after your first play of a turn deals $t0.0."),
  habit("third", "Every Third Wave", "rare", 2, () => [draw(1)], (up) => [rule("third", up)],
    ["Draw $0. Every third card you play in a turn happens twice.",
    "Draw $0. Every third card you play happens twice, counted on from turn to turn."]),
];
