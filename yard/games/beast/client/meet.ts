// A way to look at one kind of thing (2026-12-24), as try-cards.ts has one for a card: the page of `?start=meet-ink` opens
// on a fight with SCP-2303 alone, `?start=meet-ink-row` on one with the company it is made for, and `-hard` after either
// on Hard. Each stands in a room of its act that a run deals, in the place of whoever is there. And `?start=room-a2_nets` opens on
// a room as a run deals it, by its piece's key, with everybody it holds. `?start=run-room_173` and `?start=run-a3_out_173` open
// the same rooms on Hard with what one whole run held as it came to that act's middle rows. One of the shell's starts
// (`Engine.starts`), so it is saved and counted nowhere, and the run he has under way stays as he left it.

import type { ActNo, CaseDef, EnemySlot, Game, GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, createLog, enemyId, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { PIECES, pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { TrophyKey } from "../mechanics/types.ts";

/** A kind's page: whose room it stands in, by that piece's key, and the row it is made for, front first, by the keys behind `beast_`. */
type Meet = { readonly room: string; readonly row: readonly string[] };
export const MEETS: Readonly<Record<string, Meet>> = {
  squonk: { room: "showers", row: ["squonk", "guard", "squonk"] },
  robot: { room: "a2_rats", row: ["a2_robot", "a2_brass"] },
  brass: { room: "a2_lab", row: ["a2_brass", "a2_brass", "a2_brass", "a2_brass"] },
  ink: { room: "a2_white_room", row: ["a2_ink", "a2_grub"] },
  grub: { room: "a2_lunch", row: ["a2_gull", "a2_grub"] },
  hawk: { room: "a2_typing", row: ["a2_balloons", "a2_hawk", "a2_balloons"] },
  hider: { room: "a2_meeting", row: ["a2_suit", "a2_chair", "a2_hider"] },
  snake: { room: "a2_burned", row: ["a2_third_chair", "a2_snake", "a2_brass"] },
  squid: { room: "a3_dock", row: ["a3_squid", "a3_squid", "a3_squid"] },
  corgi: { room: "a3_kennels", row: ["a3_corgi", "a3_corgi", "a3_corgi"] },
  goat: { room: "a3_assembly", row: ["a3_goat", "a3_scrap", "a3_scrap"] },
  gator: { room: "a3_storm_drains", row: ["a3_gator", "a3_gator", "a3_gator"] },
  truck: { room: "a3_floodlights", row: ["a3_truck", "a3_scrap", "a3_scrap"] },
  crab: { room: "a3_watchtower", row: ["a3_crab", "a3_squid"] },
};

/** The first five cards, the same each time: two aimed scares, one for everybody, Block and bars. Then what a rule may want to be tried with: a loud one and more bars. */
const HAND: readonly KindKey[] = ["surprise", "surprise", "hello", "duck", "put_up_bars"];
const REST: readonly KindKey[] = ["air_horn", "put_up_bars", "surprise", "found_you", "duck", "put_up_bars", "hello", "surprise"];

/** One run of a test player's on Hard: its deck, a card made better with a plus after it, its trophies and its health on the fifth or sixth row of each act. */
const STARTER = ["put_up_bars", "put_up_bars", "put_up_bars", "duck", "duck", "buffering"];
const LATER = [...STARTER, "surprise+", "surprise+", "surprise+", "surprise+", "got_your_nose", "lose_count+", "dont_flinch+", "double_feature+", "prize+", "ghost_story+", "trick_or_treat", "pay_you_to_get_in"];
const OF_A_RUN: Readonly<Partial<Record<ActNo, { readonly cards: readonly string[]; readonly trophies: readonly string[]; readonly health: number; readonly money: number }>>> = {
  1: { cards: [...STARTER, "hello", "surprise+", "surprise+", "surprise+", "surprise", "got_your_nose", "lose_count"], trophies: ["snack_bag"], health: 70, money: 47 },
  2: { cards: [...LATER, "hello", "look_behind", "just_a_rehearsal", "boo", "gift_card", "overnight"], trophies: ["snack_bag", "bedtime", "commentary", "night_vision", "folding_chairs", "indoor"], health: 70, money: 9 },
  3: {
    cards: [...LATER, "hello+", "look_behind+", "just_a_rehearsal+", "boo+", "gift_card+", "overnight+", "cardboard_box", "check_locks", "check_locks+", "check_locks+", "crowd_wild+"],
    trophies: ["snack_bag", "bedtime", "commentary", "night_vision", "folding_chairs", "indoor", "foam_finger", "found_footage", "studio_audience"],
    health: 67,
    money: 68,
  },
};

/** The game with one room's things in the place of another's, for the moment a fight is laid: what is laid holds them, and nothing of this game. */
export function held(id: CaseDef["id"], row: readonly string[]): Game {
  const { mech: _own, hardWaves: _door, ...room } = game.content.cases[id]!;
  const enemies = row.map((k): EnemySlot => ({ enemy: enemyId(`${PREFIX}${k}`), cast: null, ownStep: null }));
  return { ...game, content: { ...game.content, cases: { ...game.content.cases, [id]: { ...room, enemies, waves: [] } } } };
}

/** One kind, alone or with its company, in its room. */
function meeting(n: number, name: string, alone: boolean, hard: boolean): GameState {
  const { room, row } = MEETS[name]!, id = pieceCaseId({ key: room });
  const state = laid(n, held(id, alone ? row.filter((k) => k.replace(/^a\d_/, "") === name).slice(0, 1) : row), id, hard);
  if (state.screen.screen !== "encounter") throw new Error(`meet-${name} opens on no fight`);
  // The first five cards, the same each time. In a room as it is dealt they come as they come: a net may have one already.
  const { piles } = state.screen.enc;
  const cards = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen];
  const hand = [...cards].sort((a, b) => a - b).slice(0, HAND.length);
  piles.hand = hand.map((uid) => ({ uid, paired: false }));
  piles.window = [];
  piles.unseen = cards.filter((uid) => !hand.includes(uid));
  return state;
}

/** A fight in this room of this game, on his first turn, with a deck of the cards above. */
function laid(n: number, there: Game, id: CaseDef["id"], hard: boolean): GameState {
  const state = newRun(game, { seed: seed(n >>> 0), difficulty: hard ? "hard" : "regular", profile: NEW_PROFILE, deck: [...HAND, ...REST].map((k) => ({ card: kindId(k), upgraded: false })) });
  if (state.run.map !== undefined) delete state.run.map.scenes;
  state.run.act = game.content.cases[id]!.act;
  startEncounter({ game: there, state, log: createLog(false) }, { caseId: id, soured: false, street: null });
  return state;
}

/** A room as a run on Hard comes to it, with what that run held there. */
function onARun(n: number, id: CaseDef["id"]): GameState {
  const { act } = game.content.cases[id]!, { cards, trophies, health, money } = OF_A_RUN[act]!;
  const deck = cards.map((k) => ({ card: kindId(k.replace(/\+$/, "") as KindKey), upgraded: k.endsWith("+") }));
  const state = newRun(game, { seed: seed(n >>> 0), difficulty: "hard", profile: NEW_PROFILE, deck, relics: trophies.map((k) => trophyId(k as TrophyKey)) });
  if (state.run.map !== undefined) delete state.run.map.scenes;
  Object.assign(state.run, { act, hp: health, gold: money });
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: null });
  return state;
}

/** The game's starts for a look at a thing or at a room, by the names the page's address says. */
export const MEET_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries([
  ...PIECES.map((p) => [`run-${p.key}`, (n: number) => onARun(n, pieceCaseId(p))] as const),
  ...PIECES.flatMap((p) => [false, true].map((hard) => [`room-${p.key}${hard ? "-hard" : ""}`, (n: number) => laid(n, game, pieceCaseId(p), hard)] as const)),
  ...Object.keys(MEETS).flatMap((name) => [true, false].flatMap((alone) => [false, true].map((hard) => [`meet-${name}${alone ? "" : "-row"}${hard ? "-hard" : ""}`, (n: number) => meeting(n, name, alone, hard)] as const))),
]);
