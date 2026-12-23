// The cards the page after this one offers, their pictures drawn before it opens (skin/stills.ts): a reward's while the
// Work that wins it is still played, a stall's while the map is open, a few milliseconds of a frame at most.
//
// Reported 2026-12-22: a new player on a slow machine met three offered cards as their signs, beside starting cards that
// had their pictures.
//
// So is the rock of the act's map (hillmap.tsx), while the page before it still stands.

import { useEffect } from "react";
import type { DesignBox, Size } from "../../../packages/shell/src/game.ts";
import { windowWhole } from "../../../packages/shell/src/ui/card/Card.tsx";
import { usePixels } from "./card.tsx";
import { mapsNext, onMap, pagesNext } from "./engine.tsx";
import type { Rock } from "./hillmap.tsx";
import { paintRockAhead } from "./hillmap.tsx";
import { deskPair } from "./pair.tsx";
import { phoneRewardLayout, phoneTraderLayout } from "./phone/pages.tsx";
import { pageBox, phoneRock } from "./phone/views.tsx";
import type { DelveObs, Model } from "./shape.tsx";
import { askStill, stillKey, stillSize } from "./skin/stills.ts";
import { stallOf } from "./stall.tsx";
import { CARD, deskRock } from "./views.tsx";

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

/** What is drawn before its page comes: the cards it offers, or the rock of the act's map. */
export type Ahead = { readonly cards: readonly Offered[] } | { readonly rock: Rock };

/**
 * What the page after this one shows, a piece at a time: the page a step has led to, while that step is still played; at
 * rest what is behind each way on, stepped to see what is there, and the first map behind any of them.
 *
 * Regression (2026-12-23): it asked for no `shown` at rest, where the shell gives the page itself, and so a stall's cards
 * were never looked for from the map.
 */
export function* aheadOf(m: Model, box: Box): Generator<Ahead | null, void> {
  const { obs, shown } = m;
  if (obs === null) return;
  const rockOf = (o: DelveObs): Ahead | null => {
    const at = { ...m, obs: o, shown: o }, rock = box.form === "phone" ? phoneRock(at, pageBox(box.size)) : deskRock(at, box.size);
    return rock && { rock };
  };
  yield { cards: wantedOn(obs, box) };
  // The page of a night spent stands over the map it leads to, too.
  if (onMap(obs)) yield rockOf(obs);
  if (shown !== obs) return;
  for (const open of pagesNext(obs)) {
    const page = open();
    yield page && { cards: wantedOn(page, box) };
  }
  for (const open of mapsNext(obs)) {
    const map = open();
    yield map && rockOf(map);
    if (map !== null) return;
  }
}

/** Has what the page after this one shows drawn next: what is known of it at once, and one way on looked behind in an idle moment. */
export function useDrawnAhead(m: Model, box: Box): void {
  const px = usePixels(), { obs, shown } = m, { w, h } = box.size, { form } = box;
  useEffect(() => {
    const all = aheadOf(m, { size: { w, h }, form });
    let call = 0;
    const one = () => {
      const { done, value } = all.next();
      if (done) return;
      if (value !== null && "rock" in value) paintRockAhead(value.rock, px);
      else for (const c of value?.cards ?? []) askStill(stillAt(c.card, c.w, px), "next");
      if (typeof requestIdleCallback === "function") call = requestIdleCallback(one, { timeout: 200 });
    };
    one();
    return () => {
      if (call !== 0) cancelIdleCallback(call);
    };
  }, [obs, shown, px, w, h, form]);
}
