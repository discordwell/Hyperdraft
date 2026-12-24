// The Wake for Augie Sloane (fights.md 50): five mourners sit with your five best cards in their laps, the best with the
// last of the row. Give one the symbol he weeps for, and his comes back, free; from then on he is on his feet. Beat him,
// and the next one along picks it up: what they hold comes back by fists alone with the last of them. From the second turn
// the row gets up by itself too, one a turn from your end, and one on his feet can only be beaten.

import type { ActionId, CardUid, EncSim, EnemyId } from "@yard/core";
import { dearestFirst, defOf, giveBack, heldBy, rouse, takeCard } from "@yard/core";
import { keep, roomOf, ruledFoes } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: who mourns, what each does in his chair, along the row, and what they do on their feet. */
type Numbers = { readonly who: EnemyId; readonly weeps: readonly ActionId[]; readonly stands: ActionId };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;
/** What each of them weeps for, and the turn he gets up by himself. */
type Row = { readonly [uid: string]: { readonly weeps: ActionId; readonly up: number } };

const RARITIES = ["starter", "common", "uncommon", "rare"];

/** How good a card of yours is by its look: the rarer, then the better made. */
export const worth = (es: EncSim, uid: CardUid): number => 2 * RARITIES.indexOf(defOf(es.game, es.run, uid).rarity) + ((es.run.deck[uid]?.tier ?? 0) > 0 ? 1 : 0);

/** Your deck, the dearest first; of two at one price the rarer, then the better made. */
function best(es: EncSim): CardUid[] {
  return dearestFirst(es, [...es.enc.piles.window, ...es.enc.piles.unseen].sort((a, b) => worth(es, b) - worth(es, a) || a - b));
}

/** How many who weep now are on their feet next turn: the one whose turn it is by the row, and whoever has been given his symbol. */
const rising = (es: EncSim, row: Row | null): number =>
  es.enc.enemies.filter((e) => {
    const he = row?.[e.uid];
    return he !== undefined && e.hp > 0 && e.intent?.action === he.weeps && (he.up <= es.enc.turn + 1 || heldBy(es, e.uid).length === 0);
  }).length;

export const wakeRule: RoomRule = {
  id: "wake",
  // Regression (played on Hard, 2026-12-24): the sign said that another stands up every turn, and two turns running nobody
  // did, for the one whose turn it was had been spoken to and was up already.
  observe: (es, s) => {
    const n = rising(es, s as Row | null);
    return { sign: { n: `+${n}` }, short: n === 0 ? "Nobody else stands up next turn" : n === 1 ? "Another stands up next turn" : `${n} more stand up next turn` };
  },
  hooks: {
    turnStart: (es) => {
      if (es.enc.turn !== 1) return;
      const { who, weeps } = numbers(es);
      const row = es.enc.enemies.filter((e) => e.enemy === who);
      const cards = best(es).slice(0, row.length).reverse();
      const sits = row.slice(0, cards.length).map((e, i) => ({ foe: e.uid, card: cards[i]!, weeps: weeps[i % weeps.length]!, up: i + 2 }));
      keep(es, Object.fromEntries(sits.map((x) => [x.foe, { weeps: x.weeps, up: x.up }])));
      for (const x of sits) {
        takeCard(es, x.card, x.foe);
        // They weep from the first turn on, and one who weeps can be spoken to.
        rouse(es, x.foe, x.weeps);
      }
    },
  },
  foes: {
    // Asked as a turn ends, for the turn to come.
    move: (es, s, foe, picked) => {
      if (!ruledFoes(es).some((e) => e.uid === foe)) return picked;
      const he = (s as Row | null)?.[foe];
      return he !== undefined && heldBy(es, foe).length > 0 && es.enc.turn + 1 < he.up ? he.weeps : numbers(es).stands;
    },
    answered: (es, _, foe) => giveBack(es, foe),
    // The next along the row, and round to the front of it.
    heir: (es, _, foe) => {
      const row = es.enc.enemies.filter((e) => e.enemy === numbers(es).who && e.hp > 0);
      return (row.find((e) => e.uid > foe) ?? row[0])?.uid ?? null;
    },
  },
};
