// The cards a player meets next, their pictures asked for before their page opens (skin/stills.ts): the lesson's and the
// first hand's on the title, a reward's while the Work that wins it is still played, a stall's while the map is open.
// After them comes every card of the game, once, so that whatever page shows one has a picture of it.
//
// Reported 2026-12-22: a new player on a slow machine met three offered cards as their signs, beside starting cards that
// had their pictures.
//
// So is the rock of the act's map (hillmap.tsx), while the page before it still stands, and what stands behind each stop
// that is open from the map (skin/grounds.ts).

import { useEffect, useState } from "react";
import type { DesignBox, Size } from "../../../packages/shell/src/game.ts";
import { windowWhole } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { FaceAhead } from "../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { FacesAhead } from "../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { game } from "../content/index.ts";
import { LESSON_CARDS, LESSON_STEPS, lessonStart } from "../content/lesson.ts";
import { darkOf, deskBunk, nightsAt, roomsOn } from "./bunk.tsx";
import { CardAhead, pixelsOf, usePixels } from "./card.tsx";
import { asLaid, engine, mapsNext, onMap, pagesNext, placesNext, turnsNext, whatIf } from "./engine.tsx";
import { facesOn, laidOn, raisedOn } from "./faces.ts";
import { besideHer } from "./frame/herself.tsx";
import { faceUnder } from "./fight.tsx";
import { overBelt, phoneRoom } from "./frame/room.ts";
import { raisesAhead } from "./hand-lifts.tsx";
import { placeOfAct } from "./grid.tsx";
import { mapOver } from "./map-over.tsx";
import type { Rock } from "./hillmap.tsx";
import { paintRockAhead, rockDrawn } from "./hillmap.tsx";
import { stripPic } from "./listed.tsx";
import { deskPair } from "./pair.tsx";
import { phoneBunk, phoneRewardLayout, phoneTraderLayout } from "./phone/pages.tsx";
import { phoneRock } from "./phone/views.tsx";
import { keysOn, roomsAt, shutOf, spotsOn } from "./places.tsx";
import { groundOf, hourOf } from "./plan.ts";
import type { DelveObs, Model } from "./shape.tsx";
import { facePainted, groundAhead, groundsPast } from "./skin/grounds.ts";
import { behindOf } from "./skin/stage.ts";
import { askStill, askedStill, stillKey, stillSize } from "./skin/stills.ts";
import type { When } from "./skin/asked.ts";
import { bunkBehind, gardenBehind, stallBehind, stopBehind } from "./skin/theatre.tsx";
import { stopOf } from "./skin/wayside.ts";
import { wonPlaces } from "./slabs.tsx";
import { shelvesOf, stallLayout, stallOf } from "./stall.tsx";
import { courseOf, handCardOf, layoutOfModel, sceneOf } from "./table.tsx";
import { CARD, OFFERED, offeredAt, deskRock, route } from "./views.tsx";
import { laidAs } from "./wide.ts";
import { widthOf } from "./plays.ts";

/** A card a page offers, and how wide it is laid out there, in the page's px; `pic`: the size of its picture where it stands as a strip of a list (listed.tsx). */
export type Offered = { readonly card: string; readonly w: number; readonly pic?: Size };
type Box = { readonly size: Size; readonly form?: DesignBox["form"] | undefined };

/** The cards a reward's or a stall's page offers, in the order they stand there; none on any other. */
function offeredOn(o: DelveObs, box: Box): readonly Offered[] {
  const phone = box.form === "phone", s = o.inner.screen;
  if (s.view === "reward" && s.choice?.choice === "card") {
    const { options } = s.choice, pairs = options.some((f) => f.partner !== undefined);
    const l = phone ? phoneRewardLayout(box.size, { kind: s.opening === true ? "opening" : "fight", cards: options.length, takes: options.map((f) => (pairs ? 1 : widthOf(f.card))), relics: 0, gains: 0, next: false, skip: false, tiles: 0, leftover: 0, relicChars: 0, openingChars: 0, pairs }) : null;
    const pair = l === null ? deskPair(box.size.w) : l.pair, takes = options.map((f) => widthOf(f.card));
    const won = phone || pairs || s.opening === true ? null : wonPlaces(box.size, null, { n: options.length, takes, least: OFFERED.least, most: OFFERED.most, dig: o.face !== undefined }).offers;
    return options.flatMap((f, i) => (f.partner === undefined || pair === null ? [{ card: f.card, w: won === null ? (l?.wide[i] ?? l?.face.w ?? OFFERED.laid) : offeredAt(won[i]!).w }] : [{ card: f.card, w: pair.front.w }, { card: f.partner.card, w: pair.behind.w }]));
  }
  const stall = stallOf(o, o.legal);
  if (stall === null) return [];
  const shelves = shelvesOf(stall), wide = phone ? phoneTraderLayout(box.size, { ...shelves, line: "", leftover: 0 }).wares.filter((x) => x.group !== "keepsake").map((x) => x.r.w) : ((l) => [...l.first, ...l.own].map((r) => laidAs(r, CARD).w))(stallLayout(box.size, shelves));
  return [...stall.first, ...stall.own].map((c, i) => ({ card: c.slot.card.card, w: wide[i]! }));
}

/** The picture a card `w` wide has in its window, on a screen of `px` of its own pixels to one of the page's: before the card is laid out. */
export function stillAt(card: string, w: number, px: number): string {
  // The window's width as the shell lays it: `windowWhole` is half of it, rounded up.
  const across = 2 * windowWhole(w, 2 * w) - (w % 2);
  return stillKey(card, stillSize(across * px, (across / 2) * px));
}

/** The cards whose pictures a page wants first: those it offers, then the deck's, which stand beside them there as strips on the forge or in the pack. */
function wantedOn(o: DelveObs, box: Box): readonly Offered[] {
  const offered = offeredOn(o, box), pic = stripPic(box.form === "phone");
  if (offered.length === 0) return [];
  return [...offered, ...[...new Set(o.inner.run.deck.map((c) => c.card as string).filter((card) => offered.every((x) => x.card !== card)))].map((card) => ({ card, w: pic.w, pic }))];
}

/** The cards of a new player's first pages, in the order he meets them: the lesson's, then those a run starts with. */
export const FIRST_CARDS: readonly string[] = [...new Set([...LESSON_CARDS, ...(game.content.starterDeck as readonly string[])])];

/** What the title and the page a run starts from ask for: the first pages' cards at a hand's size, and then every other card not asked for yet. */
function askedFirst(size: Size, px: number): readonly { readonly key: string; readonly when: When }[] {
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

/** Comes once the rock is drawn that the map of `m` stands on, for its page to come with (index.tsx `needs`); null where it is. */
export function rockComes(m: Model, box: DesignBox): Promise<void> | null {
  const rock = rockOf(m, box);
  return rock === null ? null : rockDrawn(rock, pixelsOf(box));
}

/** What stands behind the page of `o` as it opens (skin/grounds.ts): a fight's place and the ground under it, the stall, the bunk, an event's place; nothing for any other page. */
function behindOn(m: Model, o: DelveObs, box: DesignBox): readonly string[] {
  const phone = box.form === "phone", place = placeOfAct(o.inner.run.act), page = overBelt(box.size, phone ? "phone" : "desk");
  const there = { ...m, obs: o, shown: o }, scene = sceneOf(there, box);
  if (scene !== null) {
    const { block, w, h } = faceUnder(layoutOfModel(there, box)), hour = hourOf(scene);
    return [behindOf(scene), facePainted(groundOf(courseOf(o)?.place ?? "fell", hour), block, { w, h }, hour)];
  }
  const stall = stallOf(o, o.legal);
  if (stall !== null) {
    if (!phone) return [stallBehind(place, stallLayout(box.size, shelvesOf(stall)).cart, page)];
    const room = phoneRoom(box.size);
    return [stallBehind(place, phoneTraderLayout(room, { ...shelvesOf(stall), line: "", leftover: stall.rest.length }).cart, { w: page.w, h: room.h })];
  }
  const nights = nightsAt(o);
  if (nights !== null) return [bunkBehind(place, roomsOn(page, phone ? phoneBunk(box.size) : deskBunk(box)), darkOf(nights), page)];
  const ev = o.event, stop = ev === undefined || ev.dig !== undefined || ev.chose !== null ? null : stopOf(ev.id);
  if (ev === undefined || stop === null) return [];
  const form = phone ? "phone" : "desk";
  return [stopBehind(stop, place, roomsAt(page, spotsOn(page, besideHer(box), form), form), shutOf(ev, keysOn(o.legal)), page)];
}

const gardenOn = (box: Box): string => gardenBehind(overBelt(box.size, box.form === "phone" ? "phone" : "desk"));

type First = { readonly behind: readonly string[]; readonly faces: readonly FaceAhead[] };
/** What the first pages START may open are drawn with, a piece at a time: the garden, where every run begins, and the lesson's boards, which all lie in one place, with the first board's hand. */
function* firstAhead(m: Model, box: DesignBox): Generator<First | null, void> {
  yield { behind: [gardenOn(box)], faces: [] };
  const board = engine.starts![lessonStart(LESSON_STEPS[0]!)]!(0);
  yield null;
  const o = engine.observe(board);
  yield null;
  yield { behind: behindOn(m, o, box), faces: facesOn(m, o, box) };
}

/** Has them drawn while the title or the new run's page stands. */
export function DrawnFirst({ model: m, box }: { readonly model: Model; readonly box: DesignBox }) {
  const { w, h } = box.size, [faces, setFaces] = useState<readonly FaceAhead[]>([]);
  useEffect(() => {
    if (typeof requestIdleCallback !== "function") return;
    setFaces([]);
    const all = firstAhead(m, box), one = () => {
      const { done, value } = all.next();
      if (done) return;
      value?.behind.forEach(groundAhead);
      if (value !== null && value.faces.length > 0) setFaces(value.faces);
      call = requestIdleCallback(one);
    };
    let call = requestIdleCallback(one);
    return () => cancelIdleCallback(call);
  }, [w, h, box.form]);
  return <FacesAhead key={`${w}:${h}:${box.form}`} faces={faces} card={CardAhead} />;
}

/** What is made before its page comes: the pictures of the cards it offers, what stands behind it, and its cards' faces in their sizes, or the rock of the act's map. */
export type Ahead = { readonly cards: readonly Offered[]; readonly behind: readonly string[]; readonly faces: readonly FaceAhead[] } | { readonly rock: Rock };

/**
 * What the page after this one shows, a piece at a time: the page a step has led to, while that step is still played; at
 * rest what is behind each way on, stepped to see what is there, and the first map behind any of them.
 *
 * Regression (2026-12-23): it asked for no `shown` at rest, where the shell gives the page itself, and so a stall's cards
 * were never looked for from the map.
 */
export function* aheadOf(m: Model, box: DesignBox): Generator<Ahead | null, void> {
  const { obs, shown } = m;
  if (obs === null) return;
  const rockAt = (o: DelveObs): Ahead | null => {
    const rock = rockOf({ ...m, obs: o, shown: o }, box);
    return rock && { rock };
  };
  // Behind the lesson the run waits in its garden.
  yield { cards: wantedOn(obs, box), behind: [...(shown === obs ? [] : behindOn(m, obs, box)), ...((m.shell.boards ?? null) === null ? [] : [gardenOn(box)])], faces: shown === obs ? raisedOn(m, box) : facesOn(m, obs, box) };
  // The page of a night spent stands over the map it leads to, too.
  if (onMap(obs)) yield rockAt(obs);
  if (shown !== obs) return;
  for (const way of pagesNext(obs)) {
    way.step();
    yield null;
    const page = way.page();
    yield page && { cards: wantedOn(page, box), behind: behindOn(m, page, box), faces: facesOn(m, page, box) };
  }
  // At a fight's turn, each card of the hand as it would lie, and what the Work leads to.
  const laid = asLaid(obs);
  for (const way of turnsNext(laid)) {
    way.step();
    yield null;
    const page = way.page();
    yield page && { cards: wantedOn(page, box), behind: [], faces: way.card === null ? facesOn(m, page, box) : laidOn(m, page, way.card, box) };
  }
  // And each place a card can be put, so that all of them are told apart the moment it is picked up (held-places.tsx).
  for (const key of placesNext(laid)) {
    whatIf(laid, key);
    yield null;
  }
  yield* raisesAhead(laid);
  for (const way of mapsNext(obs)) {
    way.step();
    yield null;
    const map = way.page();
    yield map && rockAt(map);
    if (map !== null) break;
  }
  // And the act's map as it would open over this page, unless the page is the map.
  const { view, part } = route(m), over = view === "run" && part === undefined ? null : mapOver(m, box);
  yield over && { rock: over.rock };
}

/** Has what the page after this one shows drawn next: what is known of it at once, and one way on looked behind in an idle moment. It stands beside the page, which is not drawn anew for it. */
export function DrawnAhead({ model: m, box }: { readonly model: Model; readonly box: DesignBox }) {
  const px = usePixels(), { obs, shown } = m, { w, h } = box.size, { form } = box;
  const [faces, setFaces] = useState<{ readonly of: number; readonly all: readonly FaceAhead[] }>({ of: 0, all: [] });
  useEffect(() => {
    setFaces(({ of }) => ({ of: of + 1, all: [] }));
    for (const card of Object.keys(game.content.cards)) if (!askedStill(card)) askStill(stillAt(card, CARD.w, px), "later");
    const all = aheadOf(m, box), behind: string[] = [];
    let call = 0;
    const one = () => {
      const { done, value } = all.next();
      if (done) return groundsPast(behind);
      if (value !== null && "rock" in value) paintRockAhead(value.rock, px);
      else if (value !== null) {
        for (const c of value.cards) askStill(c.pic === undefined ? stillAt(c.card, c.w, px) : stillKey(c.card, stillSize(c.pic.w * px, c.pic.h * px)), "next");
        value.behind.forEach(groundAhead);
        behind.push(...value.behind);
        if (value.faces.length > 0) setFaces(({ of, all }) => ({ of, all: [...all, ...value.faces] }));
      }
      if (typeof requestIdleCallback === "function") call = requestIdleCallback(one, { timeout: 200 });
    };
    one();
    return () => {
      if (call !== 0) cancelIdleCallback(call);
    };
  }, [obs, shown, px, w, h, form]);
  return <FacesAhead key={faces.of} faces={faces.all} card={CardAhead} />;
}
