// A way to look at a new card (2026-12-24, asked for so: "a `?start=` in which each of your three lies in the first
// hand"): the page of `?start=try-hold-it-in` opens on a fight of Act 1 with that card among the first five, and
// `-better` after it on the better one. One of the shell's starts (`Engine.starts`), so it is saved and counted nowhere,
// and the run he has under way stays as he left it. A card nothing offers yet can be tried here too. `try-the-eight`
// has eight cards in its first two hands.

import type { GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, createLog, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { fightId } from "../content/keys.ts";
import { pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";

/** A card's page: the fight it opens on, the other four of the first hand, the second hand where it is a set one, what else is in the deck, and his prize money. */
type Try = { readonly room: string; readonly beside: readonly KindKey[]; readonly then?: readonly KindKey[]; readonly deck: readonly KindKey[]; readonly gold: number };
const TRIES = {
  // Three horns to strike through, and three things to hear them all at once.
  hold_it_in: { room: fightId("moths"), beside: ["encore", "hype_man", "found_you", "put_up_bars"], deck: ["air_horn", "lights_out"], gold: 20 },
  just_a_rehearsal: { room: pieceCaseId({ key: "gym" }), beside: ["surprise", "hello", "found_you", "put_up_bars"], deck: ["encore", "domino"], gold: 20 },
  // The large one asks 10, and after one Surprise! it asks 8.
  pay_you_to_get_in: { room: fightId("eyes"), beside: ["surprise", "put_up_bars", "put_up_bars", "duck"], deck: ["found_you", "give_away"], gold: 8 },
} as const satisfies Partial<Record<KindKey, Try>>;
const KEYS = Object.keys(TRIES) as readonly (keyof typeof TRIES)[];

/** The pool's second eight (2026-12-24, asked for so: "a `?start=` in which all eight lie in the first two hands"): five in the first, three in the second. */
const EIGHT_FIRST = ["turn_it_up", "monster_vents", "stage_dive", "trick_or_treat", "crowd_barrier"] as const satisfies readonly KindKey[];
const EIGHT_THEN = ["final_round", "dinner_gong", "reaction_shot"] as const satisfies readonly KindKey[];

const nameOf = (k: string, better: boolean): string => `try-${k.replaceAll("_", "-")}${better ? "-better" : ""}`;

/** The run opened on a fight with these cards in the first hand; `better` names the ones he has made better. */
function opened(name: string, n: number, first: readonly KindKey[], { room, then = [], deck, gold }: Omit<Try, "beside">, better: readonly KindKey[]): GameState {
  const dealt = [...first, ...then];
  const state = newRun(game, { seed: seed(n >>> 0), difficulty: "regular", profile: NEW_PROFILE, deck: [...dealt, ...STARTER, ...deck].map((x, i) => ({ card: kindId(x), upgraded: i < dealt.length && better.includes(x) })) });
  if (state.run.map !== undefined) delete state.run.map.scenes;
  state.run.gold = gold;
  startEncounter({ game, state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error(`${name} opens on no fight`);
  const { piles } = state.screen.enc;
  const cards = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen];
  const uids = [...cards].sort((a, b) => a - b).slice(0, dealt.length);
  piles.hand = uids.slice(0, first.length).map((uid) => ({ uid, paired: false }));
  piles.window = [];
  piles.unseen = [...uids.slice(first.length), ...cards.filter((uid) => !uids.includes(uid))];
  return state;
}

const firstHand = (n: number, k: keyof typeof TRIES, better: boolean): GameState => opened(nameOf(k, better), n, [k, ...TRIES[k].beside], TRIES[k], better ? [k] : []);
/** The D-Class of D Block, who all go in as one breaks: something to catch him, to calm and to shut in from the second hand on, and Help Me Out there, whose bars Fire Drill has them put up again. */
const theEight = (n: number, better: boolean): GameState =>
  opened(nameOf("the_eight", better), n, EIGHT_FIRST, { room: fightId("moths"), then: [...EIGHT_THEN, "hello", "help_me_out"], deck: ["pile_in"], gold: 20 }, better ? [...EIGHT_FIRST, ...EIGHT_THEN] : []);

/** The game's starts for a look at a card, by the names the page's address says. */
export const TRY_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries([false, true].flatMap((better) => [
  ...KEYS.map((k) => [nameOf(k, better), (n: number) => firstHand(n, k, better)] as const),
  [nameOf("the_eight", better), (n: number) => theEight(n, better)] as const,
]));
