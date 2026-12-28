// Which of the cards about to be spent come to nothing, asked of the engine itself: the turn is ended on a copy with
// them and without each, and a card is waste where nothing else that happens is different. So whatever a card may be
// spent for (a Spent: text, a Habit that watches, a second card that makes a bad hand, one saved from being thrown out
// of the deck) is counted without this file knowing of it. Unit: protocol (U7).

import type { CardUid } from "./ids.ts";
import type { GameEvent } from "./events.ts";
import type { EventLog, Game } from "./rules.ts";
import type { GameState } from "./state.ts";
import { encSim } from "./engine/lookup.ts";
import { forecastTurn } from "./engine/forecast.ts";
import type { SentTo } from "./engine/turn.ts";
import { spendPayload } from "./engine/turn.ts";
import { legalAction } from "./engine/step.ts";

const quiet: EventLog = { enabled: false, emit() {}, open() {}, close() {}, take: () => [] };

const TALLY: ReadonlySet<GameEvent["e"]> = new Set(["spent", "hunch", "floor", "symbolsLost"]);

/** All that happens from the end of this turn to the next one, as far as you can see; null where the turn cannot end so. */
type Ending = { readonly said: string; /** Where each card went, by card. */ readonly went: ReadonlyMap<CardUid, string> };

function ending(game: Game, state: GameState, spend: readonly CardUid[], optionalFirst: boolean, sent: SentTo): Ending | null {
  const payload = spendPayload(spend, optionalFirst, sent);
  if (spend.length > 0 && legalAction(game, state, `endTurn:${payload}`) === null) return null;
  const said: unknown[] = [];
  const went = new Map<CardUid, string>();
  let waits = 0;
  const fc = forecastTurn(encSim({ game, state, log: quiet }), {
    payload,
    listen(e) {
      if (e.e === "cardMoved") went.set(e.card, e.to);
      // That a card was spent, that it gave a wild and that symbols were lost is no use in itself: what a wild does is told
      // by the step it goes on, and which symbol it is that lies there makes no difference.
      else if (e.e === "placed") said.push([e.step, e.n, e.after]);
      else if (e.e === "matched") waits = e.left;
      else if (!TALLY.has(e.e)) said.push(e);
    },
  });
  return { said: JSON.stringify([said, waits, fc.lost, fc.falls, fc.closes, fc.closesThen, fc.foes, fc.bleedNext, fc.drunk]), went };
}

/**
 * The cards of this spend that come to nothing: without them all the rest happens just the same. Of two that do the
 * same thing once, the one staged last is the waste.
 */
export function wastedSpend(game: Game, state: GameState, spend: readonly CardUid[], optionalFirst: boolean, sent: SentTo): readonly CardUid[] {
  const wasted: CardUid[] = [];
  let kept = spend;
  let now = spend.length === 0 ? null : ending(game, state, spend, optionalFirst, sent);
  for (const card of [...spend].reverse()) {
    if (now === null) return [];
    const rest = kept.filter((uid) => uid !== card);
    const without = ending(game, state, rest, optionalFirst, sent);
    if (without === null || !same(now, without, card)) continue;
    wasted.push(card);
    kept = rest;
    now = without;
  }
  return wasted;
}

/** Whether two endings are the same but for `card` itself, which spent goes to the discard pile, and unspent goes there too or stays in the hand. */
function same(a: Ending, b: Ending, card: CardUid): boolean {
  const own = b.went.get(card);
  if (a.said !== b.said || (own !== undefined && own !== a.went.get(card))) return false;
  const others = new Set([...a.went.keys(), ...b.went.keys()]);
  others.delete(card);
  return [...others].every((uid) => a.went.get(uid) === b.went.get(uid));
}
