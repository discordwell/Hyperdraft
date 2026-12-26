// When the moves come that stand in no order of a foe's, because one of its rules puts them in (mechanics/beasts/ `put`), as
// what opens the sentence that names them (packages/wiki/src/behaviour.ts `Called`). The kit's own words for such a move,
// "When the fight calls for it", tell a player nothing to go by. test/wiki.test.ts asks for a line for each.

import type { ActionDef, Game } from "../../../packages/core/src/index.ts";
import { isLoy } from "../mechanics/beasts/loy.ts";

const GUARDS = "Once you have broken its order: ", SOFT = "If you end your turn Soft: ", FELL = "When the shell Loy wore has broken: ";

/** By foe and move; null for one that no fight has it make, and for what Loy does at the very end, which no page tells. */
const WHEN: Readonly<Record<string, Readonly<Record<string, string | null>>>> = {
  watchman: { back: "When your Shell has stopped all of its charge: " },
  trapjaw: { spent: "Once its jaws have gone off: " },
  corpse_carrier: { without: "Once it has dropped its bodies: " },
  sexton: { buries: "While it buries one of the dead: " },
  sexton_hen: { buries: "While it buries one of the dead: " },
  ked: { drinks: "Once it is on you: " },
  squire: { swings: "In your old shell: " },
  antlion: { jaws: "At the bottom of the pit: " },
  annis: { cutter: SOFT, waits: SOFT, cutter2: SOFT, kicks: SOFT },
  wallfish: { shut: "While it is shut in: ", out: null },
  hornet: { carries: "In place of its Sting, when you have no limb to spare: " },
  dor: { over: "When the ball is near enough to reach you: ", butts_over: "When the ball is near enough to reach you: " },
  victuallers_man: { opens: "When its wait is over: ", lunge: "When you are Soft, or have just moulted: " },
  chinch: { full: "Once it has drunk: " },
  queue_1: { steps: null },
  queue_2: { steps: null },
  blackbeetle: { kicks: "Without its head: ", blunders: "Without its head: " },
  earwig: { pincers: "Once you have hit it: ", nips: "Once you have hit it: " },
  victualler: { eats: "When you are red enough: " },
  master_gunner: { fires: "With the claw full, or when you moult: " },
  barber_surgeon: { sews: "The first time you end a turn in Shell: ", razor: "When you have no limb to spare: " },
  headsman: { spares: "When it sways, and another foe has lost more health than you: " },
  petitioner: { sucks: "Once it is on you: " },
  sac: { feeds: "Once it has grown into you: " },
  bet_hannaway: { slaps: "With both Stingers dead: " },
  kings_leg: { scrapes: "When one of the lords has struck harder than you: " },
  kings_tongue: { licks_g: GUARDS, swells_g: GUARDS, laps_g: GUARDS, feet_g: GUARDS, lunge_g: GUARDS },
  dowager_1: { steps_out: null },
  dowager_2: { steps_out: "In the turn it climbs out: " },
  dowager_3: { steps_out: "In the turn it climbs out: " },
  lord_claw: { pulls: "When you moult: ", kneels: "The turn after you moult: " },
  lord_legs: { pulls: "When you moult: ", kneels: "The turn after you moult: " },
  lord_head: { pulls: "When you moult: ", kneels: "The turn after you moult: " },
  loy_victualler: { eats: "When you are red enough: " },
  loy_hornet: { carries: "In place of the Sting, when you have no limb to spare: " },
  loy_dor: { over: "When the ball is near enough to reach you: ", butts_over: "When the ball is near enough to reach you: " },
  loy_her: { tumbles_king: FELL, tumbles: FELL },
  loy_open: { tumbles_king: FELL, tumbles: FELL, takes_cast: "When your old shell lies there: " },
  loy: { sits: null },
};

/** What opens the sentence that names a move no order has; undefined where nothing is said of it here. */
export const called = (foe: string, move: string): string | null | undefined =>
  WHEN[foe]?.[move] ?? (WHEN[foe]?.[move] === null ? null : move === "lunge" ? `If you moult while ${isLoy(foe) ? "Loy" : "it"} is not attacking: ` : undefined);

/**
 * The foes as their pages tell them. A foe that smells a moult strikes at once, and what it was winding up still comes: its
 * data has that in the same move, and the page read as if the blow at once were wound up too ("Hooks at you: 15 damage and
 * winds up"). That the other blow still comes stands under "Smells a moult".
 */
export function asTold(enemies: Game["content"]["enemies"]): Game["content"]["enemies"] {
  const only = (effect: ActionDef["effect"]): ActionDef["effect"] => effect.filter((o) => !(o.op === "mech" && o.ev === "winds"));
  const told = (a: ActionDef): ActionDef => ((a.id as string) !== "lunge" ? a : { ...a, effect: only(a.effect), ...(a.hardEffect === undefined ? {} : { hardEffect: only(a.hardEffect) }) });
  return Object.fromEntries(Object.entries(enemies).map(([id, e]) => [id, { ...e, pattern: { ...e.pattern, actions: e.pattern.actions.map(told) as unknown as typeof e.pattern.actions } }])) as typeof enemies;
}
