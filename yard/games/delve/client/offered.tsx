// The cards the page after this one offers, their pictures drawn before it opens (skin/stills.ts): a reward's while the
// Work that wins it is still played, a stall's while the map is open, a few milliseconds of a frame at most.
//
// Reported 2026-12-22: a new player on a slow machine met three offered cards as their signs, beside starting cards that
// had their pictures.

import { useEffect } from "react";
import type { DesignBox, Size } from "../../../packages/shell/src/game.ts";
import { windowWhole } from "../../../packages/shell/src/ui/card/Card.tsx";
import { usePixels } from "./card.tsx";
import { pagesNext } from "./engine.tsx";
import { deskPair } from "./pair.tsx";
import { phoneRewardLayout, phoneTraderLayout } from "./phone/pages.tsx";
import type { DelveObs, Model } from "./shape.tsx";
import { askStill, stillKey, stillSize } from "./skin/stills.ts";
import { stallOf } from "./stall.tsx";
import { CARD } from "./views.tsx";

/** A card a page offers, and how wide it is laid out there, in the page's px. */
export type Offered = { readonly card: string; readonly w: number };
type Box = { readonly size: Size; readonly form?: DesignBox["form"] | undefined };

/** The cards a reward's or a stall's page offers, in the order they stand there; none on any other. */
export function offeredOn(o: DelveObs, box: Box): readonly Offered[] {
  const phone = box.form === "phone", s = o.inner.screen;
  if (s.view === "reward" && s.choice?.choice === "card") {
    const { options } = s.choice, pairs = options.some((f) => f.partner !== undefined);
    const l = phone ? phoneRewardLayout(box.size, { kind: s.opening === true ? "opening" : "fight", cards: options.length, relics: 0, gains: 0, next: false, skip: false, tiles: 0, leftover: 0, relicChars: 0, openingChars: 0, pairs }) : null;
    const pair = l === null ? deskPair(box.size.w) : l.pair;
    return options.flatMap((f) => (f.partner === undefined || pair === null ? [{ card: f.card, w: l?.face.w ?? CARD.w }] : [{ card: f.card, w: pair.front.w }, { card: f.partner.card, w: pair.behind.w }]));
  }
  const stall = stallOf(o, o.legal);
  if (stall === null) return [];
  const w = phone ? phoneTraderLayout(box.size, { first: stall.first.length, own: stall.own.length, keepsakes: stall.fence.relics.length, pack: stall.pack.length, line: "", leftover: 0 }).face.w : CARD.w;
  return [...stall.first, ...stall.own].map((c) => ({ card: c.slot.card.card, w }));
}

/** The picture a card `w` wide has in its window, on a screen of `px` of its own pixels to one of the page's: before the card is laid out. */
export function stillAt(card: string, w: number, px: number): string {
  // The window's width as the shell lays it: `windowWhole` is half of it, rounded up.
  const across = 2 * windowWhole(w, 2 * w) - (w % 2);
  return stillKey(card, stillSize(across * px, (across / 2) * px));
}

/** The cards whose pictures a page wants first: those it offers, then the deck's, which stand beside them there on the forge or in the pack. */
export function wantedOn(o: DelveObs, box: Box): readonly Offered[] {
  const offered = offeredOn(o, box), first = offered[0];
  if (first === undefined) return [];
  return [...offered, ...new Set(o.inner.run.deck.map((c) => c.card as string).filter((card) => offered.every((x) => x.card !== card)))].map((x) => (typeof x === "string" ? { card: x, w: first.w } : x));
}

/** Has what the page after this one offers drawn next: the page a step has led to while that step is still played, else the one behind each way on. */
export function useOfferedNext(m: Model, box: Box): void {
  const px = usePixels(), { obs, shown } = m, played = shown === null, { w, h } = box.size, { form } = box;
  useEffect(() => {
    if (obs === null) return;
    const ask = (o: DelveObs | null) => {
      if (o !== null) for (const c of wantedOn(o, { size: { w, h }, form })) askStill(stillAt(c.card, c.w, px), "next");
    };
    if (!played) return ask(obs);
    // A way on is stepped to see what is there: one in an idle moment.
    const pages = [...pagesNext(obs)];
    if (pages.length === 0 || typeof requestIdleCallback !== "function") return;
    let call = 0;
    const one = () => {
      const page = pages.shift();
      if (page === undefined) return;
      ask(page());
      call = requestIdleCallback(one, { timeout: 200 });
    };
    call = requestIdleCallback(one, { timeout: 200 });
    return () => cancelIdleCallback(call);
  }, [obs, played, px, w, h, form]);
}
