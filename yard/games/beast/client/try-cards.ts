// A way to look at a new card (2026-12-24, asked for so: "a `?start=` in which each of your three lies in the first
// hand"): the page of `?start=try-hold-it-in` opens on a fight of Act 1 with that card among the first five, and
// `-better` after it on the better one. One of the shell's starts (`Engine.starts`), so it is saved and counted nowhere,
// and the run he has under way stays as he left it. A card nothing offers yet can be tried here too.
//
// And a way to look at a room (2026-12-24, asked for so): `?start=room-small-arms` opens on that room's fight with the deck
// he starts with, `room-a2-lunch` on one of Act 2, each by its key in content/act1 to act3. The bosses have pages of their own (gate.ts).

import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, createLog, ensureMap, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { fightId } from "../content/keys.ts";
import { pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { gameOf } from "./acts.ts";

/** A card's page: the fight it opens on, the other four of the first hand, what else is in the deck, and his prize money. */
type Try = { readonly room: string; readonly beside: readonly KindKey[]; readonly deck: readonly KindKey[]; readonly gold: number };
const TRIES = {
  // Three horns to strike through, and three things to hear them all at once.
  hold_it_in: { room: fightId("moths"), beside: ["encore", "hype_man", "found_you", "put_up_bars"], deck: ["air_horn", "lights_out"], gold: 20 },
  just_a_rehearsal: { room: pieceCaseId({ key: "gym" }), beside: ["surprise", "hello", "found_you", "put_up_bars"], deck: ["encore", "domino"], gold: 20 },
  // The large one asks 10, and after one Surprise! it asks 8.
  pay_you_to_get_in: { room: fightId("eyes"), beside: ["surprise", "put_up_bars", "put_up_bars", "duck"], deck: ["found_you", "give_away"], gold: 8 },
} as const satisfies Partial<Record<KindKey, Try>>;
const KEYS = Object.keys(TRIES) as readonly (keyof typeof TRIES)[];

const nameOf = (k: keyof typeof TRIES, better: boolean): string => `try-${k.replaceAll("_", "-")}${better ? "-better" : ""}`;

function firstHand(n: number, k: keyof typeof TRIES, better: boolean): GameState {
  const { room, beside, deck, gold }: Try = TRIES[k];
  const first = [k, ...beside];
  const state = newRun(game, { seed: seed(n >>> 0), difficulty: "regular", profile: NEW_PROFILE, deck: [...first, ...STARTER, ...deck].map((x, i) => ({ card: kindId(x), upgraded: better && i === 0 })) });
  if (state.run.map !== undefined) delete state.run.map.scenes;
  state.run.gold = gold;
  startEncounter({ game, state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error(`${nameOf(k, better)} opens on no fight`);
  const { piles } = state.screen.enc;
  const cards = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen];
  const hand = [...cards].sort((a, b) => a - b).slice(0, first.length);
  piles.hand = hand.map((uid) => ({ uid, paired: false }));
  piles.window = [];
  piles.unseen = cards.filter((uid) => !hand.includes(uid));
  return state;
}

const ROOMS = Object.values(game.content.cases).filter((c) => c.tier !== "boss");

/** A run that stands at the start of the room's act and is in that room. */
function inRoom(n: number, room: CaseId): GameState {
  const { act } = game.content.cases[room]!, state = newRun(game, { seed: seed(n >>> 0), difficulty: "regular", profile: NEW_PROFILE });
  if (act !== state.run.act) {
    state.run.act = act;
    delete state.run.map;
  }
  const sim = { game: gameOf(state), state, log: createLog(false) }, map = ensureMap(sim);
  delete map.scenes;
  startEncounter(sim, { caseId: room, soured: false, street: null });
  return state;
}

/** The game's starts for a look at a card, by the names the page's address says. */
export const TRY_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries(KEYS.flatMap((k) => [false, true].map((better) => [nameOf(k, better), (n: number) => firstHand(n, k, better)])));
/** The same for a look at a room. */
export const ROOM_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries(ROOMS.map(({ id }) => [`room-${id.replace(/^beast_/, "").replaceAll("_", "-")}`, (n: number) => inRoom(n, id)]));
