// Hanger Wood. Stand-ins for the proof of the rule; the beasts of ~foes-act1 take their places.

import type { CaseDef, EnemyDef } from "../../../../packages/core/src/index.ts";
import { beast, cracks, fight, grows, leaks, move, plates, strikes } from "./kit.ts";

export const beasts1: EnemyDef[] = [
  beast("hornet", "Hornet", { hp: 52, moves: [move("sting", "Sting", "bite", strikes(11)), move("jaws", "Jaws", "bite", strikes(7, 2)), move("stoop", "Stoop", "bite", strikes(18))] }),
  beast("sexton", "Sexton", { hp: 58, lunge: move("lunge", "Goes for her", "bite", strikes(13)), moves: [move("shove", "Shove", "bite", strikes(10)), move("dig", "Digs", null, grows(3)), move("bury", "Bury", "bite", strikes(15))] }),
  beast("tiger", "Tiger Beetle", { hp: 48, lunge: move("lunge", "Goes for her", "bite", strikes(16)), moves: [move("crouch", "Crouch", null, plates(8), grows(1)), move("rush", "Rush", "bite", strikes(24)), move("nip", "Nip", "bite", strikes(9))] }),
  beast("ant", "Wood Ant", { hp: 22, lunge: move("lunge", "Goes for her", "bite", strikes(6)), moves: [move("bite", "Bite", "bite", strikes(6)), move("spray", "Acid", null, cracks(1)), move("hold", "Hold", "bite", strikes(8), leaks(1))] }),
  beast("stag", "Stag Beetle", { hp: 200, role: "boss", lunge: move("lunge", "Goes for her", "bite", strikes(18)), moves: [move("under", "Gets Under", "bite", strikes(14)), move("lift", "Lift", null, grows(3), plates(12)), move("throw", "Throw", "bite", strikes(28)), move("jaws", "Jaws", "bite", strikes(9, 2))] }),
];

export const fights1: CaseDef[] = [
  fight(1, "a1_hornet", "One Hornet", "normal", "hornet"),
  fight(1, "a1_sexton", "The Sexton", "normal", "sexton"),
  fight(1, "a1_tiger", "Tiger Beetle", "normal", "tiger"),
  fight(1, "a1_ants", "Three Ants", "normal", "ant", "ant", "ant"),
  fight(1, "a1_stag", "The Stag", "boss", "stag"),
];
