// What a trophy does for a deck (2026-12-23, the run's first offer and the trophies that wait for a deck): a room played with
// the deck, and the same presses again with the trophy held, read by what they come to: his health and Block, the bars,
// each thing's Fright and push, the cards he holds, and the prize money and the cards of the pay. Hype or a turn's Loud that
// no card of the deck reads moves none of these, so a trophy that gives only that does nothing there.

import type { ActNo, ActionKey, CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../../packages/core/src/index.ts";
import type { DeckCard } from "../../../../packages/core/src/index.ts";
import { encounterState, makeBot, publicModel } from "../../../../packages/sim/src/index.ts";
import { ONE_HAND } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import type { CageState, TrophyKey } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";

type Deck = readonly { readonly card: DeckCard["card"]; readonly upgraded: boolean }[];
type Hand = { readonly deck: Deck; readonly trophies: readonly TrophyKey[]; readonly hp: number };
/** A room played through with a deck: what was pressed, and what it came to before each press and at the end. */
export type Played = { readonly from: (more: readonly TrophyKey[]) => GameState; readonly presses: readonly ActionKey[]; readonly came: readonly string[] };

/** The deck a run starts with, at the health it has after a fight or two. */
export const FIRST_HAND: Hand = { deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), trophies: [], hp: 50 };

/** An act's plain fights, but the rooms one hand long. */
export const roomsOf = (act: ActNo): readonly CaseId[] =>
  Object.values(game.content.cases)
    .filter((c) => c.act === act && c.tier === "normal" && !ONE_HAND.flat().includes(c.id))
    .map((c) => c.id);

function comesTo(s: GameState): string {
  if (s.screen.screen !== "encounter") return JSON.stringify([s.run.hp, s.run.gold, s.screen.screen === "reward" ? s.screen.queue.map((c) => c.options.length) : s.screen.screen]);
  const { enc } = s.screen;
  const cage = enc.mech![CAGE] as unknown as CageState;
  return JSON.stringify([s.run.hp, enc.player.block, cage.bars, cage.inCage, cage.panic, enc.piles.hand.length, enc.enemies.map((e) => e.hp)]);
}

/** The room as the measuring player plays it with the deck. */
export function played(room: CaseId, n: number, hand: Hand = FIRST_HAND): Played {
  const { act } = game.content.cases[room]!;
  const from = (more: readonly TrophyKey[]): GameState =>
    encounterState(game, { caseId: room, difficulty: "regular", soured: false, deck: hand.deck, relics: [...hand.trophies, ...more].map(trophyId), flags: [], hp: hand.hp, act }, n);
  const bot = makeBot(game, { bot: "t2" });
  bot.reset();
  const presses: ActionKey[] = [];
  let s = from([]);
  const came = [comesTo(s)];
  while (s.screen.screen === "encounter") {
    if (presses.length > 600) throw new Error(`${room} did not end`);
    const { key } = bot.decide(observe(game, s), publicModel(game, s));
    const r = step(game, s, legalAction(game, s, key)!.action, { events: false });
    if (!r.ok) throw new Error(`${room}: ${key} refused`);
    s = r.state;
    presses.push(key);
    came.push(comesTo(s));
  }
  return { from, presses, came };
}

/** Whether the trophy changes what the same presses come to, at any of them. */
export function moves(k: TrophyKey, p: Played): boolean {
  let s = p.from([k]);
  if (comesTo(s) !== p.came[0]) return true;
  for (const [i, key] of p.presses.entries()) {
    const l = s.screen.screen === "encounter" ? legalAction(game, s, key) : null;
    const r = l === null ? null : step(game, s, l.action, { events: false });
    if (r === null || !r.ok || comesTo(r.state) !== p.came[i + 1]) return true;
    s = r.state;
  }
  return false;
}
