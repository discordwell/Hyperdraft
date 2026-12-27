// Which cards the player may see next, so that each has its picture before it is shown (skin/queue.ts draws them in this
// order): those the newest page holds (a hand; a reward's, while the door that won it is still slamming), then the draw
// pile, which the next hand comes from, then the rest of his deck, then what the shops ahead on the plan sell, or Free Samples would lay out. Every
// other card of the game comes after them, in moments the page is idle. Before a run, the cards one starts with.

import { useEffect } from "react";
import { game } from "../content/index.ts";
import { look } from "./art.tsx";
import { foesNext, pagesNext } from "./engine.tsx";
import { ruthIsThere } from "./ruth-there.ts";
import { photosNow } from "./next.ts";
import { RUTH_ART } from "./table.tsx";
import type { BeastObs, Model } from "./shape.tsx";
import { keyOf } from "./skin/acts.ts";
import { drawSoon, fetchFoes } from "./skin/site.tsx";
import { pileCards } from "./table.tsx";

const isCard = (x: unknown): x is string => typeof x === "string" && Object.hasOwn(game.content.cards, x);

/** Every card a page's own facts name, in the order they stand there. */
function cardsOn(o: BeastObs): readonly string[] {
  const found: string[] = [];
  const look = (x: unknown): void => {
    if (x === null || typeof x !== "object") return;
    if ("card" in x && isCard(x.card)) found.push(x.card);
    for (const y of Object.values(x)) look(y);
  };
  look(o.screen);
  return found;
}

/** The cards to draw next, nearest first, each once. */
function cardsNext(m: Pick<Model, "obs" | "shown" | "view">): readonly string[] {
  if (m.obs === null) return [...new Set(game.content.starterDeck.map(String))];
  return [...new Set([...cardsOn(m.obs), ...pileCards(m, "draw").map((c) => c.card as string), ...m.obs.run.deck.map((c) => c.card as string)])];
}

/** Has them drawn, on every page: as each step's newest page is known, before its replay is over. The bodies of whoever he meets next come by the same call. */
export function useCardsNext(m: Model): void {
  const { obs } = m;
  useEffect(() => {
    photosNow(obs);
    const next = cardsNext(m), keys = (cards: readonly string[]) => [...new Set(cards.map(keyOf))];
    const all = keys(Object.keys(game.content.cards));
    drawSoon(keys(next), all);
    // Ruth is no foe, and stands behind him in room after room (ruth-there.ts): her body comes before theirs where she is, else after them.
    const foes = foesNext(obs).map(look.figureArt);
    fetchFoes(obs === null ? foes : ruthIsThere(obs) ? [RUTH_ART, ...foes] : [...foes, RUTH_ART]);
    if (obs === null) return;
    // A shop is stepped into to see what it sells: one in an idle moment.
    const pages = [...pagesNext(obs)], sold: string[] = [];
    if (pages.length === 0 || typeof requestIdleCallback !== "function") return;
    let call = 0;
    const one = (): void => {
      const page = pages.shift()?.();
      if (page === undefined) return;
      if (page !== null) sold.push(...cardsOn(page));
      drawSoon(keys([...next, ...sold]), all);
      call = requestIdleCallback(one, { timeout: 200 });
    };
    call = requestIdleCallback(one, { timeout: 200 });
    return () => cancelIdleCallback(call);
    // The piles are read as they stand on the newest page: a card played changes no picture there is to draw.
  }, [obs]);
}
