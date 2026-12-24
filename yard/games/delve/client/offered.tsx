// The cards a player meets next, their pictures asked for before their page opens (skin/stills.ts): the lesson's and the
// first hand's on the title, a reward's while the Work that wins it is still played, a stall's while the map is open.
// After them comes every card of the game, once, so that whatever page shows one has a picture of it.
//
// Reported 2026-12-22: a new player on a slow machine met three offered cards as their signs, beside starting cards that
// had their pictures.
//
// So is the rock of the act's map (hillmap.tsx), while the page before it still stands.

import { useEffect } from "react";
import type { DesignBox, Size } from "../../../packages/shell/src/game.ts";
import { windowWhole } from "../../../packages/shell/src/ui/card/Card.tsx";
import { game } from "../content/index.ts";
import { LESSON_CARDS } from "../content/lesson.ts";
import { usePixels } from "./card.tsx";
import { mapsNext, onMap, pagesNext } from "./engine.tsx";
import { mapOver } from "./map-over.tsx";
import type { Rock } from "./hillmap.tsx";
import { paintRockAhead } from "./hillmap.tsx";
import { stripPic } from "./listed.tsx";
import { deskPair } from "./pair.tsx";
import { phoneRewardLayout, phoneTraderLayout } from "./phone/pages.tsx";
import { phoneRock } from "./phone/views.tsx";
import type { DelveObs, Model } from "./shape.tsx";
import { askStill, askedStill, stillKey, stillSize } from "./skin/stills.ts";
import type { When } from "./skin/asked.ts";
import { stallOf } from "./stall.tsx";
import { handCardOf } from "./table.tsx";
import { CARD, OFFERED, deskRock, route } from "./views.tsx";

/** A card a page offers, and how wide it is laid out there, in the page's px; `pic`: the size of its picture where it stands as a strip of a list (listed.tsx). */
export type Offered = { readonly card: string; readonly w: number; readonly pic?: Size };
type Box = { readonly size: Size; readonly form?: DesignBox["form"] | undefined };

/** The cards a reward's or a stall's page offers, in the order they stand there; none on any other. */
export function offeredOn(o: DelveObs, box: Box): readonly Offered[] {
  const phone = box.form === "phone", s = o.inner.screen;
  if (s.view === "reward" && s.choice?.choice === "card") {
    const { options } = s.choice, pairs = options.some((f) => f.partner !== undefined);
    const l = phone ? phoneRewardLayout(box.size, { kind: s.opening === true ? "opening" : "fight", cards: options.length, relics: 0, gains: 0, next: false, skip: false, tiles: 0, leftover: 0, relicChars: 0, openingChars: 0, pairs }) : null;
    const pair = l === null ? deskPair(box.size.w) : l.pair;
    return options.flatMap((f) => (f.partner === undefined || pair === null ? [{ card: f.card, w: l?.face.w ?? OFFERED.laid }] : [{ card: f.card, w: pair.front.w }, { card: f.partner.card, w: pair.behind.w }]));
  }
  const stall = stallOf(o, o.legal);
  if (stall === null) return [];
  const w = phone ? phoneTraderLayout(box.size, { first: stall.first.length, own: stall.own.length, keepsakes: stall.fence.relics.length, line: "", leftover: 0 }).face.w : CARD.w;
  return [...stall.first, ...stall.own].map((c) => ({ card: c.slot.card.card, w }));
}

/** The picture a card `w` wide has in its window, on a screen of `px` of its own pixels to one of the page's: before the card is laid out. */
export function stillAt(card: string, w: number, px: number): string {
  // The window's width as the shell lays it: `windowWhole` is half of it, rounded up.
  const across = 2 * windowWhole(w, 2 * w) - (w % 2);
  return stillKey(card, stillSize(across * px, (across / 2) * px));
}

/** The cards whose pictures a page wants first: those it offers, then the deck's, which stand beside them there as strips on the forge or in the pack. */
export function wantedOn(o: DelveObs, box: Box): readonly Offered[] {
  const offered = offeredOn(o, box), pic = stripPic(box.form === "phone");
  if (offered.length === 0) return [];
  return [...offered, ...[...new Set(o.inner.run.deck.map((c) => c.card as string).filter((card) => offered.every((x) => x.card !== card)))].map((card) => ({ card, w: pic.w, pic }))];
}

/** The cards of a new player's first pages, in the order he meets them: the lesson's, then those a run starts with. */
export const FIRST_CARDS: readonly string[] = [...new Set([...LESSON_CARDS, ...(game.content.starterDeck as readonly string[])])];

/** What the title and the page a run starts from ask for: the first pages' cards at a hand's size, and then every other card not asked for yet. */
export function askedFirst(size: Size, px: number): readonly { readonly key: string; readonly when: When }[] {
  const { w } = handCardOf(size.w, size.h), rest = Object.keys(game.content.cards).filter((card) => !FIRST_CARDS.includes(card) && !askedStill(card));
  const at = (when: When) => (card: string) => ({ key: stillAt(card, w, px), when });
  return [...FIRST_CARDS.map(at("next")), ...rest.map(at("later"))];
}

export function useFirstPictures(size: Size): void {
  const px = usePixels(), { w, h } = size;
  useEffect(() => {
    for (const { key, when } of askedFirst({ w, h }, px)) askStill(key, when);
  }, [px, w, h]);
}

/** What the rock of the map `m` stands on is drawn from, in either form; null without a map. */
export const rockOf = (m: Model, box: Box): Rock | null => (box.form === "phone" ? phoneRock(m, box.size) : deskRock(m, box.size));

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
  const rockAt = (o: DelveObs): Ahead | null => {
    const rock = rockOf({ ...m, obs: o, shown: o }, box);
    return rock && { rock };
  };
  yield { cards: wantedOn(obs, box) };
  // The page of a night spent stands over the map it leads to, too.
  if (onMap(obs)) yield rockAt(obs);
  if (shown !== obs) return;
  for (const open of pagesNext(obs)) {
    const page = open();
    yield page && { cards: wantedOn(page, box) };
  }
  for (const open of mapsNext(obs)) {
    const map = open();
    yield map && rockAt(map);
    if (map !== null) break;
  }
  // And the act's map as it would open over this page, unless the page is the map.
  const { view, part } = route(m), over = view === "run" && part === undefined ? null : mapOver(m, box);
  yield over && { rock: over.rock };
}

/** Has what the page after this one shows drawn next: what is known of it at once, and one way on looked behind in an idle moment. */
export function useDrawnAhead(m: Model, box: Box): void {
  const px = usePixels(), { obs, shown } = m, { w, h } = box.size, { form } = box;
  useEffect(() => {
    for (const card of Object.keys(game.content.cards)) if (!askedStill(card)) askStill(stillAt(card, CARD.w, px), "later");
    const all = aheadOf(m, { size: { w, h }, form });
    let call = 0;
    const one = () => {
      const { done, value } = all.next();
      if (done) return;
      if (value !== null && "rock" in value) paintRockAhead(value.rock, px);
      else for (const c of value?.cards ?? []) askStill(c.pic === undefined ? stillAt(c.card, c.w, px) : stillKey(c.card, stillSize(c.pic.w * px, c.pic.h * px)), "next");
      if (typeof requestIdleCallback === "function") call = requestIdleCallback(one, { timeout: 200 });
    };
    one();
    return () => {
      if (call !== 0) cancelIdleCallback(call);
    };
  }, [obs, shown, px, w, h, form]);
}
