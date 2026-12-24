// The Tide: part of this turn given up for a larger next one, and what counts the lines that wait.

import type { CardDef, Op } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, grit, status, next, nextTurns, does, feeds, onTop, pause, atLeast, energy, plays, own, scale, just, rule, card, habit } from "./kit.ts";

const lines = own("lines");
/** One blow, so that Flame counts once, and it takes the 1 energy your lantern wants. */
const poured = just(own("spent"), 16);
/** One blow, and how great waits for the turn's end. */
const comet: Op = { op: "delay", fixed: "turnEnd", effect: [sweep(just(plays, 7))] };

export const tideCards: CardDef[] = [
  card("dusk", "Dusk Oil", "common", 1, (up) => [block(7), next(oil(2), ...(up ? [draw(2)] : []))],
    ["Gain $0. @1, gain $1.0.",
    "Gain $0. @1, gain $1.0 and draw $1.1."], { burns: true }),
  // What it does too much is not lost. It opened the next fight, and so the last foe was kept alive for a bigger blow and the
  // deck gone through for this card (2026-12-24): it is for whoever is here.
  card("bow", "Bow Wave", "common", 1, (up) => [hit(18), does("rolls", 1 + up)],
    ["Deal $0. If that fells the foe, what is left over hits every other foe, or whoever comes next.",
    "Deal $0. If that fells the foe, twice what is left over hits every other foe, or whoever comes next."]),
  card("owe", "Owe the Ferryman", "common", 0, (up) => [oil(up ? just(energy) : 2), next(does("debt"))],
    ["Gain $0. Your next turn starts with only 1 energy.",
    "Double your energy. Your next turn starts with only 1 energy."], { burns: true, needs: (up) => ({ is: atLeast(energy, up), why: "It needs energy to double." }) }),
  // Bow Wave came in its place on 2026-12-24: `GONE` (content/cards.ts).
  card("flare", "Signal Flare", "special", 1, (up) => [hit(14), next(draw(2), ...(up ? [oil(1)] : []))],
    ["Deal $0. @1, draw $1.0.",
    "Deal $0. @1, draw $1.0 and gain $1.1."]),
  card("ripples", "Ripples", "common", 1, (up) => [sweep(12), nextTurns(1 + up, sweep(12))],
    "Deal $0. @1, deal $1.0~bare again."),
  card("mooring", "Mooring Line", "common", 1, (up) => [block(5), nextTurns(1 + up, block(7))],
    "Gain $0. @1, gain $1.0."),
  card("soundings", "Soundings", "common", 1, (up) => [draw(3 + up), block(7), onTop(1 + up)],
    ["Draw $0 and gain $1. Put one from your hand on top of your draw pile.",
    "Draw $0 and gain $1. Put #2 from your hand on top of your draw pile."]),
  card("swell", "Long Swell", "common", 1, (up) => [hit(up ? just(own("doubled"), 12) : scale(own("stayed"), 12, 8))],
    "Deal $0.", { stays: true }),
  card("under", "Undertow", "common", 1, (up) => [hit(scale(lines, 14, 10)), ...(up ? [next(hit(scale(lines, 14, 10)))] : [])],
    ["Deal $0.",
    "Deal $0. @1, deal it again."]),
  card("sandbar", "Sandbar", "common", 1, (up) => [block(scale(lines, 7, 6 + 3 * up)), next(block(5))],
    "Gain $0. @1, gain $1.0."),
  card("current", "Cold Current", "common", 1, (up) => [status("bleeding", 7, "allEnemies"), nextTurns(1 + up, does("bleedAll"))],
    "Apply $0. @1, every foe bleeds at once."),
  // Moth to a Flame came in its place on 2026-12-24: one of those cards that are `GONE` (content/cards.ts).
  card("low", "Deep Water", "special", 1, (up) => [hit(scale(own("pile"), 11), up ? scale(own("pileEmpty"), 1) : 1)],
    ["Deal $0. Costs nothing while your draw pile is empty.",
    "Deal $0~once. While your draw pile is empty, costs nothing and hits twice."], { less: () => ({ free: atLeast(own("pileEmpty"), 1) }) }),
  card("sluice", "Open the Sluice", "uncommon", 0, (up) => [does("spend", 0), sweep(poured), ...(up ? [next(sweep(poured))] : [])],
    ["Spend all your energy. Deal $1.",
    "Spend all your energy. Deal $1. @2, deal it again."], { needs: () => ({ is: atLeast(energy, 1), why: "It needs energy to spend." }) }),
  card("tonight", "Moonrise", "uncommon", 1, (up) => [block(6), nextTurns(1 + up, grit(7))],
    "Gain $0. @1, gain $1.0.", { burns: true }),
  card("comet", "Comet Tail", "uncommon", 1, () => [block(9), comet],
    "Gain $0. @1, deal 7 damage to every foe for each card you play this turn.", { burns: true, stays: (up) => up === 1 }),
  card("groundswell", "Groundswell", "uncommon", 3, (up) => [up ? sweep(18, 2) : sweep(30)],
    "Costs 1 less for each turn it stayed. Deal $0.", { stays: true, less: () => ({ by: just(own("stayed")) }) }),
  card("hush", "Hush", "uncommon", 2, (up) => [pause("chosen"), ...(up ? [draw(2)] : [])],
    ["A foe loses its next move. Costs 1 less for each thing set for next turn.",
    "A foe loses its next move. Draw $1. Costs 1 less for each thing set for next turn."], { burns: true, less: () => ({ by: just(lines) }) }),
  card("still", "Dead Calm", "rare", 3, () => [block(9), pause("allEnemies"), feeds(3), does("calm")],
    // Three of them in a deck, and the foes of the last act never moved (a guest, 2026-12-23): what is held back comes harder.
    "Gain $0. No foe moves this turn, and each gains $2~bare. Your hand and Block stay.", { burns: true, stays: (up) => up === 1 }),
  card("spring", "Spring Tide", "rare", 0, () => [draw(2), does("spring")],
    "Draw $0. Everything set for next turn happens now, and again next turn.", {
    burns: true, stays: (up) => up === 1,
  }),
  habit("highwater", "High Water", "rare", 1, () => [block(6), next(draw(1))], (up) => [rule("waves", 2 + up)],
    ["Gain $0. @1, draw $1.0. Everything set for next turn happens twice.",
    "Gain $0. @1, draw $1.0. Everything set for next turn happens 3 times."]),
];
