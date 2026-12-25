// A way to look at a new card (2026-12-24, asked for so: "a `?start=` in which each of your three lies in the first
// hand"): the page of `?start=try-hold-it-in` opens on a fight of Act 1 with that card among the first five, and
// `-better` after it on the better one. One of the shell's starts (`Engine.starts`), so it is saved and counted nowhere,
// and the run he has under way stays as he left it. A card nothing offers yet can be tried here too.

import type { GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, createLog, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { fightId } from "../content/keys.ts";
import { pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";

/** A card's page: the fight it opens on, the other four of the first hand, what else is in the deck, and his prize money. */
type Try = { readonly room: string; /** The better one's own fight, where the two are seen best in different rooms. */ readonly better?: string; readonly beside: readonly KindKey[]; readonly deck: readonly KindKey[]; readonly gold: number };
const TRIES = {
  // Three horns to strike through, and three things to hear them all at once.
  hold_it_in: { room: fightId("moths"), beside: ["encore", "hype_man", "found_you", "put_up_bars"], deck: ["air_horn", "lights_out"], gold: 20 },
  just_a_rehearsal: { room: pieceCaseId({ key: "gym" }), beside: ["surprise", "hello", "found_you", "put_up_bars"], deck: ["encore", "domino"], gold: 20 },
  // The large one asks 10, and after one Surprise! it asks 8.
  pay_you_to_get_in: { room: fightId("eyes"), beside: ["surprise", "put_up_bars", "put_up_bars", "duck"], deck: ["found_you", "give_away"], gold: 8 },
  // A boss by itself and a bet on two; and the better one in a crowd, some of whom run in first.
  leave_the_light_on: { room: fightId("boss"), better: fightId("moths"), beside: ["last_to_leave", "surprise", "found_you", "put_up_bars"], deck: ["winner_takes", "peer_pressure"], gold: 20 },
} as const satisfies Partial<Record<KindKey, Try>>;
const KEYS = Object.keys(TRIES) as readonly (keyof typeof TRIES)[];

const nameOf = (k: string, better: boolean): string => `try-${k.replaceAll("_", "-")}${better ? "-better" : ""}`;

/** Opens a new run on a fight of Act 1, the first five of its deck in the first hand and, where `hands` is 2, the next five in the second. */
export function onFight(state: GameState, room: string, hands: 1 | 2): GameState {
  if (state.run.map !== undefined) delete state.run.map.scenes;
  startEncounter({ game, state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error(`${room} is no fight`);
  const { piles } = state.screen.enc;
  const cards = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen];
  const uids = [...cards].sort((a, b) => a - b).slice(0, 5 * hands);
  piles.hand = uids.slice(0, 5).map((uid) => ({ uid, paired: false }));
  piles.window = [];
  piles.unseen = [...uids.slice(5), ...cards.filter((uid) => !uids.includes(uid))];
  return state;
}

function firstHand(n: number, k: keyof typeof TRIES, better: boolean): GameState {
  const { room, better: other, beside, deck, gold }: Try = TRIES[k];
  const state = newRun(game, { seed: seed(n >>> 0), difficulty: "regular", profile: NEW_PROFILE, deck: [k, ...beside, ...STARTER, ...deck].map((x, i) => ({ card: kindId(x), upgraded: better && i === 0 })) });
  state.run.gold = gold;
  return onFight(state, better ? (other ?? room) : room, 1);
}

/** The game's starts for a look at a card, by the names the page's address says. */
export const TRY_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries([false, true].flatMap((better) => KEYS.map((k) => [nameOf(k, better), (n: number) => firstHand(n, k, better)] as const)));
