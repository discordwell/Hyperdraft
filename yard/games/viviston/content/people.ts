// Who may come aboard, by the story's ids (story/people.ts). Until the real rules come, all but three have their words and
// nothing behind them.

import type { Person } from "../rules/types.ts";
import type { RunUse } from "./verbs.ts";

export const PEOPLE = {
  tam: { tier: "ship", looks: "horn", run: { n: {}, text: "The third turn ends: every foe is hurt by 12. Hands on foes let go." } },
  pim: { tier: "ship", looks: "nerve", run: { n: {}, text: "Hands can throw a thing the turn they grab it. None is held past two turns." } },
  ulla: { tier: "ship", looks: "clamp", run: { n: {}, text: "The first hand that would slip in a fight never tires again. Nor lets go." } },
  keepDry: { tier: "ship", looks: "container", run: { n: {}, text: "A hand that lifts a container lifts two, as one of 14. Lost as one." } },
  sixtieth: { tier: "ship", looks: "tongue", run: { n: {}, text: "On the first turn no foe acts. She has two hands fewer." } },
  lunt: { tier: "ship", looks: "fan", run: { n: {}, text: "She sees what the foes will do next turn, too. Every foe has 1 more pull." } },
  bashir: { tier: "ship", looks: "lamp", run: { n: {}, text: "The first turn, one new hand comes for every eight quarters that have gone out." } },
  colin: { tier: "ship", looks: "lung", run: { n: {}, text: "As each turn ends, every wound closes by the number of the turn. Held ones too." } },
  esperanza: { tier: "ship", looks: "gland", run: { n: {}, text: "A part that grows further has a twin. The twin takes a rack.", when: [{ on: "furthered", does: [{ v: "twin" }] }] } },
  szabo: { tier: "plain", looks: "furnace", run: { n: {}, text: "A wreck she eats can be stripped as well. Eating gives half.", always: [{ v: "feasts" }, { v: "eats", by: -0.5 }] } },
  petty: { tier: "plain", looks: "spine", run: { n: {}, text: "Each wound of 8 or more still there when a fight ends pays a container." } },
  luis: { tier: "plain", looks: "plate", run: { n: {}, text: "A hand that slips has 2 more grip for the rest of the fight." } },
  agnieszka: { tier: "plain", looks: "eye", run: { n: {}, text: "A hand on the largest wound: no other bleeds. None on it: each bleeds 2 more." } },
  abernathys: { tier: "plain", looks: "sail", run: { n: {}, text: "The smallest container or wreck adrift each turn is back on her stacks. As a container." } },
  ngaire: { tier: "plain", looks: "net", run: { n: {}, text: "A hand that holds a thing can grab another: they are one. And pay as one." } },
  lucian: { tier: "plain", looks: "tongue", run: { n: {}, text: "Shells and plates she holds when a fight ends pay a container each." } },
  fatoumata: { tier: "plain", looks: "maw", run: { n: {}, text: "One more place. The smallest thing in her hands when a fight ends does not pay." } },
  warden: { tier: "plain", looks: "plate", run: { n: {}, text: "The first shot at the middle rib each turn does nothing. Nothing can stand there." } },
  sunny: { tier: "plain", looks: "lamp", run: { n: {}, text: "A fight that costs her 20 blood pays two containers. One that costs none takes one." } },
  junho: { tier: "plain", looks: "hook", run: { n: {}, text: "The first thing each turn that would drift goes to an empty hand. Wanted or not." } },
  wiebke: { tier: "plain", looks: "claw", run: { n: {}, text: "A foe that breaks with two hands on it leaves two wrecks. Half as large." } },
  norm: { tier: "plain", looks: "engine", run: { n: {}, text: "A foe hit by a thrown foe does nothing this turn. Nor does the thrown one." } },
  bernadette: { tier: "ship", looks: "mast", great: true, run: { n: {}, text: "The first foe grabbed in a fight is caught that turn. Next turn, a place less." } },
  obuya: { tier: "ship", looks: "gland", great: true, run: { n: {}, text: "A part that has grown further can grow the other way too. It takes two days.", always: [{ v: "bothWays", n: 2 }] } },
  usher: { tier: "signal", looks: "bell", great: true, run: { n: {}, text: "The first hand to let go each turn is there again next turn. One fewer comes." } },
  wilf: { tier: "signal", looks: "lamp", great: true, run: { n: {}, text: "The first thing thrown each turn comes back to that hand, half as large." } },
  maud: { tier: "signal", looks: "mast", great: true, run: { n: {}, text: "As a turn ends, each hand that did nothing hits the weakest foe for 3." } },
  ifeoma: { tier: "signal", looks: "eye", great: true, run: { n: {}, text: "Once a fight, her blood falls under 20: no foe acts, and every hand is rested." } },
} as const satisfies Record<string, Person<RunUse>>;
