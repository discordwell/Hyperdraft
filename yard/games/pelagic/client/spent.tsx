// The spent pile opened (the contract's 3.2), while a card that names one of its cards is held: those it can take, in one
// row over the hand, clear of her life, the food and the kin, each a place of the hand's (hand.tsx `placesOf`). They come
// out of the pile as the card is taken up, and go back into it as it is let go; the one she takes goes from where it stands.

import { useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { faceOf } from "./cards.tsx";
import { readable } from "./letters.ts";
import { apartMs, comesMs, goesMs, landed, nudge, swim } from "./offered.tsx";
import { paceOf } from "./pace.ts";
import type { Model } from "./shape.tsx";
import { ZONE } from "./shape.tsx";
import { encounterOf, wordsAt } from "./table.tsx";

/** The water between what she looks at as she picks: from the end of her life to the first of the kin, and down to the food. */
export type Clear = { readonly from: number; readonly to: number; readonly foot: number };

/**
 * Where the row stands and how wide a card is in it: in the clear water, while its cards are wide enough to read there;
 * past that over the kin too, but still right of her life, which the play may change; else over the whole hand, whole
 * cards while they fit, narrower side by side past that.
 */
export function spentRow(hand: Rect, clear: Clear, card: { readonly w: number; readonly h: number }, n: number): { readonly rect: Rect; readonly w: number; readonly gap: number } {
  const gap = 8;
  const inside = (room: number): number => Math.min(card.w, Math.floor((room - gap * (n - 1)) / Math.max(1, n)));
  const end = hand.x + hand.w;
  const reads = (to: number): boolean => inside(to - clear.from) >= Math.min(READS, card.w * NAMED);
  const to = [Math.min(clear.to, end), end].find(reads);
  const w = to === undefined ? Math.max(44, inside(hand.w)) : inside(to - clear.from);
  const all = n * w + (n - 1) * gap;
  const mid = hand.x + Math.max(0, (hand.w - all) / 2);
  return { rect: { x: to === undefined ? mid : Math.min(Math.max(mid, clear.from), to - all), y: clear.foot - card.h, w: all, h: card.h }, w, gap };
}
/** The narrowest a card of the row is read at; and, as a share of its width, one of a phone's, which has its name and its numbers alone. */
const READS = 80;
const NAMED = 0.78;

export type SpentCard = { readonly uid: number; readonly face: CardFaceView };

/** Where each of its cards lies. */
export const spentAt = (row: ReturnType<typeof spentRow>, i: number): Rect => ({ x: row.rect.x + i * (row.w + row.gap), y: row.rect.y, w: row.w, h: row.rect.h });

/** One of its cards on the page: where it stands, whether it is offered now, and whether it is the one she took. */
type Stands = SpentCard & { readonly at: Rect; readonly here: boolean; readonly taken: boolean };

/** `cards`: those the held card can take, none with no such card in hand. */
export function SpentRow(props: { readonly m: Model; readonly cards: readonly SpentCard[]; readonly row: ReturnType<typeof spentRow> }) {
  const { m, cards } = props;
  const pace = paceOf(m.shell.settings);
  const [row, setRow] = useState<readonly Stands[]>([]);
  const now = cards.map((c, i): Stands => ({ ...c, at: spentAt(props.row, i), here: true, taken: false }));
  const spent = new Set(encounterOf(m.obs)?.discard.map((c) => c.uid as number));
  /** The one taken stands till the page moves it, and flies from there (fx.ts finds it by its uid and its pile). */
  const waits = (uid: number): boolean => m.shell.busy && m.view?.encounter?.discard.some((x) => (x as number) === uid) === true;
  const left = pace === 0 || encounterOf(m.obs) === null ? [] : row.flatMap((x): Stands[] => {
    if (now.some((c) => c.uid === x.uid)) return [];
    const taken = !spent.has(x.uid);
    return taken && !waits(x.uid) ? [] : [{ ...x, here: false, taken }];
  });
  const next = [...now, ...left];
  const says = (r: readonly Stands[]): string => r.map((x) => `${x.uid}:${x.at.x}:${x.at.w}:${x.here}:${x.taken}`).join();
  if (says(next) !== says(row)) setRow(next);
  return next.map((x) => <One key={x.uid} card={x} nth={Math.max(0, cards.findIndex((c) => c.uid === x.uid))} pace={pace} onOver={() => setRow((r) => r.filter((y) => y.uid !== x.uid || y.here))} />);
}

/** A card out of the spent pile and back into it, from wherever it is when that changes. */
function One(props: { readonly card: Stands; readonly nth: number; readonly pace: number; readonly onOver: () => void }) {
  const { card, nth, pace } = props;
  const phone = useForm() === "phone";
  const { at: rect, here, taken } = card;
  const el = useRef<HTMLDivElement>(null);
  const moves = useRef<Animation | null>(null);
  const back = !here && !taken;
  useLayoutEffect(() => {
    const pile = document.querySelector(`[data-zone="${ZONE.discard}"] [data-pile-mark]`);
    if (el.current === null || pile === null || pace === 0) return back ? props.onOver() : undefined;
    if (taken) return moves.current?.cancel();
    const [mark, from] = [designRect(pile), moves.current === null && !back ? designRect(pile) : designRect(el.current)];
    moves.current?.cancel();
    const goes = back ? swim(el.current, rect, from, mark, { ms: goesMs(pace), after: nth * apartMs(pace) * 0.4, ease: "in", tilt: 10, under: true }) : swim(el.current, rect, from, rect, { ms: comesMs(pace), after: nth * apartMs(pace) * 0.6, ease: "out", tilt: 12 });
    moves.current = goes;
    if (nth === 0) nudge(pile, pace);
    goes.onfinish = () => {
      if (back) return props.onOver();
      landed("shows", nth);
      goes.cancel();
      moves.current = null;
    };
  }, [back, taken]);
  useLayoutEffect(() => () => moves.current?.cancel(), []);
  return (
    <div ref={el} data-region="spent-open" style={{ ...at(rect), zIndex: "var(--z-live)", ...(here ? {} : { pointerEvents: "none" }) }}>
      <Card face={faceOf(card.face, card.uid)} w={rect.w} h={rect.h} zone={ZONE.discard} playable kindWord={false} brief={rect.w < 92 ? "cut" : false} {...readable(phone, rect.w)} textLeast={wordsAt(rect)} wordsFirst />
    </div>
  );
}
