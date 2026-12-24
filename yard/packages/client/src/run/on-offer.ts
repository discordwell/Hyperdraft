// What the page he is on holds out to him: a reward's cards and relics, a case's gift, the shop's wares, a caller's
// answers. It stays in sight, small, beside the map he opens over that page (hub/OnOffer.tsx), so that whoever weighs three
// cards against what the act still holds need remember neither.

import type { BoardView, CardFaceView, LeadView, Observation, Words } from "@yard/core";
import { exhibitSaid, relicsOffered, thingSaid } from "@yard/core";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { grantMark } from "../shared/theme/symbols.ts";

/** What it costs, and what of that he has not got. */
export type Asked = { readonly price: number; readonly short: number };

export type Offered =
  | { readonly is: "card"; readonly face: CardFaceView; readonly asked?: Asked }
  | { readonly is: "relic"; readonly relic: string; readonly name: string; readonly text: string; readonly asked?: Asked }
  /** Money, a paper for the last act, something done to the deck. */
  | { readonly is: "plain"; readonly sym: SymbolName; readonly name: string; readonly text: string }
  | { readonly is: "lead"; readonly lead: LeadView }
  | { readonly is: "answer"; readonly from: string; readonly way: NonNullable<BoardView["caller"]>["ways"][number] };

/** What stands to be chosen on the page of `obs`, in the page's order; nothing where nothing is held out. */
export function onOffer(obs: Observation, words: Words): readonly Offered[] {
  const s = obs.screen;
  if (s.view === "fence") {
    const asked = (price: number): Asked => ({ price, short: Math.max(0, price - obs.run.gold) });
    return [
      ...s.cards.filter((c) => !c.sold).map((c) => ({ is: "card" as const, face: c.card, asked: asked(c.price) })),
      ...s.relics.filter((r) => !r.sold).map((r) => ({ is: "relic" as const, relic: r.relic, name: r.name, text: r.text, asked: asked(r.price) })),
    ];
  }
  if (s.view === "board" && s.caller !== undefined) {
    const { name, ways } = s.caller;
    return ways.map((way) => ({ is: "answer", from: name, way }));
  }
  if (s.view !== "reward") return [];
  const c = s.choice;
  if (c.choice === "card") return c.options.map((face) => ({ is: "card", face }));
  if (c.choice !== "thing") return relicsOffered(c).map((r) => ({ is: "relic", relic: r.relic, name: r.name, text: r.text }));
  return c.options.map((t): Offered => {
    switch (t.gives) {
      case "card":
        return { is: "card", face: t.card };
      case "relic":
        return { is: "relic", relic: t.relic, name: t.name, text: t.text };
      case "lead":
        return { is: "lead", lead: t.lead };
      case "exhibit":
        return { is: "plain", sym: "casebook", name: t.name, text: `${t.text} ${exhibitSaid(t)}` };
      case "gold":
        return { is: "plain", sym: "coin", name: thingSaid(t, words), text: "" };
      case "deck":
        return { is: "plain", sym: grantMark({ grant: "deck", does: t.does, n: t.n }).sym, name: thingSaid(t, words), text: "" };
    }
  });
}

/** How they lie: the cards in rows of `cols`, each `card` large, and the other things under them. */
export type OfferLay = {
  /** The room the whole of it takes across. */
  readonly w: number;
  readonly cols: number;
  readonly gap: number;
  /** `k`: a whole card's scale; null where its words have no room, and its name, picture and cost stand alone. */
  readonly card: { readonly w: number; readonly h: number; readonly k: number | null; readonly words: boolean };
  /** The other things: how many beside each other, and whether each has room for its words. */
  readonly rest: { readonly cols: number; readonly words: boolean };
};

const FACE = { w: 152, h: 212 } as const;
const DESK = { gap: 12, foot: 30, brief: 92, k: 1.2, words: 0.88 } as const;
const PHONE = { gap: 6, foot: 20, brief: 56, w: 244, card: { w: 119, h: 160 } } as const;

/** The largest that all of it can stand in a column `h` high, its words whole while they can be read; the map gives up what it takes (`mapSheet`). */
export function offerLay(offered: readonly Offered[], phone: boolean, page: { readonly w: number; readonly h: number }): OfferLay {
  const cards = offered.filter((o) => o.is === "card").length, rest = offered.length - cards;
  const { gap, foot, brief } = phone ? PHONE : DESK;
  if (cards === 0) {
    const cols = rest > 4 ? 2 : 1;
    return { w: phone ? PHONE.w : cols === 1 ? 250 : 420, cols: 1, gap, card: { ...FACE, k: null, words: false }, rest: { cols, words: !phone || cols === 1 } };
  }
  const under = foot * (offered.some((o) => "asked" in o) ? 1 : 0);
  const restCols = Math.min(3, Math.max(1, rest));
  const h = page.h - Math.ceil(rest / restCols) * (rest === 0 ? 0 : brief + gap);
  const high = (cols: number) => h / Math.ceil(cards / cols) - gap - under;
  if (phone) {
    const { w, h: least } = PHONE.card;
    if (high(2) >= least - gap) return { w: PHONE.w, cols: 2, gap, card: { w, h: Math.min(178, Math.floor(high(2) + gap / 2)), k: null, words: true }, rest: { cols: restCols, words: false } };
    const cols = 3;
    return { w: PHONE.w, cols, gap, card: { w: Math.floor((PHONE.w - (cols - 1) * gap) / cols), h: Math.min(112, Math.floor(high(cols))), k: null, words: false }, rest: { cols: restCols, words: false } };
  }
  const kAt = (cols: number) => Math.min(DESK.k, high(cols) / FACE.h, (page.w * 0.34 - (cols - 1) * gap) / cols / FACE.w);
  const all = [1, 2, 3, 4].filter((cols) => cols === 1 || cols <= cards);
  const cols = all.find((n) => kAt(n) >= DESK.words) ?? all.reduce((a, b) => (kAt(b) > kAt(a) ? b : a));
  const k = kAt(cols), words = k >= DESK.words, w = Math.floor(FACE.w * k), wide = cols * w + (cols - 1) * gap;
  return { w: Math.max(wide, rest === 0 ? 0 : 190), cols, gap, card: { w, h: Math.floor(FACE.h * k), k: words ? k : null, words }, rest: { cols: restCols, words: false } };
}
