// The cards that put Shell on, take it off, or do something with what she wears or has had knocked off her.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { atLeast, card, cracked, does, draw, each, hit, just, lasts, next, nextTurns, on, own, rule, scale, shell, sweep, worn } from "./kit.ts";

const someShell = (n = 1) => ({ is: atLeast(worn, n), why: "You have no Shell to take off." });

export const shellCards: CardDef[] = [
  card("plate", "Plate", "starter", 1, (up) => (up ? [each(scale(own("soft"), 1), shell(6))] : [shell(6)]), ["Gain #0 Shell.", "Gain #0.0 Shell, twice if you are Soft."]),
  card("brace", "Brace", "common", 2, (up) => [shell(just(own("coming"), up ? 2 : 1))], ["Gain Shell equal to the damage coming at you%0.", "Gain Shell equal to twice the damage coming at you%0."]),
  card("cover", "Cover Up", "common", 1, (up) => [shell(scale(own("might"), 4, up ? 2 : 1))], ["Gain #0 Shell. Might adds to it.", "Gain #0 Shell. Might counts twice."]),
  card("elbow", "Take It on the Elbow", "common", 1, (up) => [shell(7), does(up ? "elbowEach" : "elbow", 2)], ["Gain #0 Shell. A foe whose hit does not get through this turn is Cracked #1.", "Gain #0 Shell. A foe whose hit does not get through this turn is Cracked #1 for each such hit."]),
  card("buckram", "Buckram", "common", 1, (up) => (up ? [does("buckram", 4), nextTurns(2, does("buckram", 4))] : [shell(4), nextTurns(2, shell(4))]), ["Gain #0 Shell now and at the start of your next two turns.", "Gain #0 Shell now and at the start of your next two turns. Any of it that finds you Soft is 9."]),
  card("pick", "Pick at It", "common", 0, (up) => (up ? [does("stripAll"), draw(scale(own("droppedFives"), 2))] : [does("strip", 5), draw(2)]), ["Lose #0 Shell. Draw #1 cards.", "Lose all your Shell. Draw =1 cards, and 1 more for every 5 lost%1."]),
  card("shoulder", "Shoulder Through", "common", 1, (up) => [does("stripAll"), hit(just(own("dropped"))), ...(up ? [does("dropCast")] : [])], ["Lose all your Shell. Deal that much damage%1.", "Lose all your Shell. Deal that much damage%1. What you lost is your cast now."]),
  card("back", "Give It Him Back", "common", 1, (up) => [hit(just(own(up ? "knockedAll" : "knocked")))], ["Deal damage equal to the Shell knocked off you since your last turn%0.", "Deal damage equal to the Shell and health knocked off you since your last turn%0."]),
  card("sit", "Sit on Them", "common", 1, (up) => [sweep(just(up ? worn : own("halfWorn")))], ["Every foe takes damage equal to half the Shell you are wearing%0.", "Every foe takes damage equal to the Shell you are wearing%0."]),
  card("nail", "Hang It on the Nail", "uncommon", 0, (up) => [does("stripAll"), next(shell(just(own(up ? "droppedHalfAgain" : "dropped"))))], ["Take off your Shell. It goes back on next turn.", "Take off your Shell. It goes back on next turn, with half as much again."], { needs: () => someShell() }),
  card("straps", "Let Out the Straps", "uncommon", 1, (up) => [does("straps", up ? 3 : 2)], ["Your shell holds twice as much. You cannot moult until it is full.", "Your shell holds three times as much. You cannot moult until it is full."]),
  lasts("rivets", "Rivets Going", "uncommon", 1, () => [], (up) => [on("over", [sweep(just(own("came"), up ? 2 : 1))])], ["Every foe takes the Shell you have no room for.", "Every foe takes twice the Shell you have no room for."]),
  lasts("isthat", "Is That It?", "uncommon", 2, () => [], (up) => [on("shrugged", up ? [does("hitBack", 4), does("hitBack", 4)] : [does("hitBack", 4)])], ["When a foe's hit costs you no health, hit back for #t0.0.", "When a foe's hit costs you no health, hit back twice for #t0.0."]),
  lasts("barely", "Barely Felt It", "rare", 3, () => [], (up) => [rule("barely", up ? 2 : 1)], ["Hits no bigger than your Might do nothing to you.", "Hits no bigger than your Might do nothing to you, and land on whoever threw them."]),
];
