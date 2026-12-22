// The Tide: part of this turn given up for a larger next one, and what counts the lines that wait.

import type { CardDef, Op } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, grit, next, nextTurns, does, each, onTop, pause, atLeast, plays, own, scale, just, rule, card, habit } from "./kit.ts";
import { spending } from "./glow.ts";

const lines = own("lines");
/** Its number of blows waits for the turn's end. */
const comet: Op = { op: "delay", fixed: "turnEnd", effect: [sweep(12, just(plays))] };

export const tideCards: CardDef[] = [
  card("dusk", "Dusk Oil", "common", 1, (up) => [block(4), next(oil(2), ...(up ? [draw(2)] : []))],
    ["Gain $0. @1, gain $1.0.",
    "Gain $0. @1, gain $1.0 and draw $1.1."], { burns: true }),
  card("flare", "Signal Flare", "common", 1, (up) => [hit(13), next(draw(2), ...(up ? [oil(1)] : []))],
    ["Deal $0. @1, draw $1.0.",
    "Deal $0. @1, draw $1.0 and gain $1.1."]),
  card("ripples", "Ripples", "common", 1, (up) => [nextTurns(1 + up, sweep(25))],
    "@0, deal $0.0."),
  card("mooring", "Mooring Line", "common", 1, (up) => [block(5), nextTurns(1 + up, block(7))],
    "Gain $0. @1, gain $1.0."),
  card("soundings", "Soundings", "common", 1, (up) => [draw(3 + up), block(4), onTop(1 + up)],
    ["Draw $0 and gain $1. Put one from your hand on top of your draw pile.",
    "Draw $0 and gain $1. Put #2 from your hand on top of your draw pile."]),
  card("swell", "Long Swell", "common", 1, (up) => [hit(up ? just(own("doubled"), 9) : scale(own("stayed"), 8, 8))],
    "Deal $0.", { stays: true }),
  card("under", "Undertow", "common", 1, (up) => [hit(scale(lines, 12, 9)), ...(up ? [next(hit(scale(lines, 12, 9)))] : [])],
    ["Deal $0.",
    "Deal $0. @1, deal it again."]),
  card("low", "Low Water", "common", 1, (up) => [hit(scale(own("pile"), 10), up ? scale(own("pileEmpty"), 1) : 1)],
    ["Deal $0. Costs nothing while that pile is empty.",
    "Deal $0~once. While it is empty, costs nothing and hits twice."], { less: () => ({ free: atLeast(own("pileEmpty"), 1) }) }),
  card("sluice", "Open the Sluice", "uncommon", 0, (up) => [does("spend"), each(own("spent"), sweep(10)), ...(up ? [next(each(own("spent"), sweep(10)))] : [])],
    ["Spend all but 1 energy. For each, deal $1.0.",
    "Spend all but 1 energy. For each, deal $1.0. @2, do it again."], spending),
  card("tonight", "Moonrise", "uncommon", 1, (up) => [block(6), nextTurns(1 + up, grit(7))],
    "Gain $0. @1, gain $1.0.", { burns: true }),
  card("comet", "Comet Tail", "uncommon", 1, () => [comet],
    "@0, deal 12 damage to every foe, once for each card you play this turn.", { stays: (up) => up === 1 }),
  card("groundswell", "Groundswell", "uncommon", 3, (up) => [up ? sweep(12, 3) : sweep(30)],
    "Costs 1 less for each turn it stayed. Deal $0.", { stays: true, less: () => ({ by: just(own("stayed")) }) }),
  card("hush", "Hush", "uncommon", 3, (up) => [pause("chosen"), ...(up ? [draw(2)] : [])],
    ["A foe loses its next move. Costs 1 less for each thing set for next turn.",
    "A foe loses its next move. Draw $1. Costs 1 less for each thing set for next turn."], { burns: true, less: () => ({ by: just(lines) }) }),
  card("still", "Dead Calm", "rare", (up) => 3 - up, () => [pause("allEnemies"), does("calm")],
    "No foe moves this turn. Your hand and your Block stay for your next turn.", { burns: true }),
  card("spring", "Spring Tide", "rare", 0, () => [does("spring")],
    "Everything set for next turn happens now, and again next turn.", {
    burns: true, stays: (up) => up === 1,
    needs: () => ({ is: atLeast(lines, 1), why: "Nothing is set for next turn." }),
  }),
  habit("highwater", "High Water", "rare", 1, () => [block(6), next(draw(1))], (up) => [rule("waves", 2 + up)],
    ["Gain $0. @1, draw $1.0. Whatever you set for next turn happens twice.",
    "Gain $0. @1, draw $1.0. Whatever you set for next turn happens 3 times."]),
];
