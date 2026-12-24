// The Wood Chipper: a machine that stands beside her in every fight. Once a fight she may feed it a card of her hand. That
// card is gone from her deck for good, and copies of it come out for this fight, each free and good for one play. It does
// nothing by itself: what goes in, and when, is hers to say, and it pays there and then.
//
// Feeding is one act of the turn (core `Acts`), weighed with the plays by whoever thinks a turn through and undone like a
// card. What may go in is a card she took on her way, so each meal costs her one she wanted: to be rid of what she started
// with is what a shop is paid for. And of those, what a shop would take (core `removable`): never her last card that scores,
// and never the Pebble.

import type { Acts, CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { createCard, defOf, emitMech, gainPlace, loseForRun, removable, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import type { ChipperView, LineState } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { holds } from "./bar.ts";
import { ANSWER_FIRST, crowdAsks } from "./crowd.ts";
import { partDid } from "./parts.ts";
import { lineTuning } from "./tuning.ts";

const PAYLOAD = "feed:";
const feedOf = (payload: string): CardUid | null => (/^feed:\d+$/.test(payload) ? (Number(payload.slice(PAYLOAD.length)) as CardUid) : null);

/** Why it does not take this card, or null. */
function refuses(es: EncSim, s: LineState, uid: CardUid): string | null {
  if (!holds(es, "wood_chipper")) return "There is no chipper here.";
  if (s.fed === true) return "It has had its card for this fight.";
  if (crowdAsks(es, s)) return ANSWER_FIRST;
  if (!es.enc.piles.hand.some((h) => h.uid === uid)) return "That card isn't in your hand.";
  const card = es.run.deck[uid]!;
  if (card.lifetime !== "run") return "It only eats cards that are yours to keep.";
  if (defOf(es.game, es.run, uid).rarity === "starter") return "It doesn't eat the cards you started with.";
  if (removable(es.game, es.run).some((c) => c.uid === uid)) return null;
  return defOf(es.game, es.run, uid).type === "junk" ? "It spits it back out." : "It won't eat the last card you can score with.";
}

/** The cards of her hand it takes now. */
const takes = (es: EncSim, s: LineState): CardUid[] => (holds(es, "wood_chipper") && s.fed !== true ? es.enc.piles.hand.map((h) => h.uid).filter((uid) => refuses(es, s, uid) === null) : []);

export const chipperActs: Acts<LineState> = {
  menu: (es, s) => takes(es, s).map((uid) => `${PAYLOAD}${uid}`),
  problem: (es, s, payload) => {
    const uid = feedOf(payload);
    return uid === null || es.run.deck[uid] === undefined ? "There is no such card." : refuses(es, s, uid);
  },
  name: (es, _s, payload) => {
    const uid = feedOf(payload);
    return `Feed ${uid === null || es.run.deck[uid] === undefined ? "a card" : defOf(es.game, es.run, uid).name} to the Wood Chipper`;
  },
  read: (typed, at) => {
    const named = /^feed (?:it )?(.+?)(?: to the wood chipper)?$/i.exec(typed.trim())?.[1];
    if (named === undefined) return null;
    const uid = at.card(named);
    return uid === null ? { refused: `you hold no ${named}` } : `${PAYLOAD}${uid}`;
  },
  apply: (es, s, payload) => {
    const uid = feedOf(payload)!;
    const { card, tier } = es.run.deck[uid]!;
    const name = defOf(es.game, es.run, uid).name;
    const n = lineTuning(es.game).parts.chips;
    s.fed = true;
    s.lost = [...(s.lost ?? []), { card, upgraded: tier > 0 }];
    // In the order the screen shows it: said, the card goes in, the machine chews, and what comes out comes out.
    emitMech(es, LINE, LINE_EV.fed, n, () => `The Wood Chipper eats ${name}. ${n} come out.`, { card: uid });
    loseForRun(es, uid);
    partDid(es, "wood_chipper", n);
    const notch = s.notches[uid];
    for (let i = 0; i < n; i++) {
      const copy = createCard(es.run, card, tier, "encounter", gainPlace(es.state));
      es.log.emit({ e: "cardGained", card: copy, def: card, tier, lifetime: "encounter" });
      if (notch !== undefined) s.notches = { ...s.notches, [copy]: notch };
      s.chips = [...(s.chips ?? []), copy as number];
      toHandOrDiscard(es, copy);
    }
  },
  play: true,
};

/** Whether this is one of the copies: it costs nothing, and is gone once it is played. */
export const isChip = (s: LineState, uid: CardUid): boolean => s.chips?.includes(uid as number) === true;

/** What a screen shows of the machine, or null without one. */
export function chipperView(es: EncSim, s: LineState): ChipperView | null {
  if (!holds(es, "wood_chipper")) return null;
  return { fed: s.fed === true, n: lineTuning(es.game).parts.chips, chips: s.chips ?? [] };
}
