// What a hand does at the stall by the road, seen and heard together (2026-12-23, as asked: "the stall's own moments, by
// mouse, picture and sound together ... Each has a start, a contact and a consequence, 300 to 500 ms, shorter at Fast, and
// the next press hurries it"). Every length is ms at Normal; `pace` is lively.ts `usePace`.

import type { CSSProperties, ReactNode } from "react";
import { Component, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { Size } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { Box } from "./gave.tsx";
import { boxIn, first, wholePage } from "./gave.tsx";
import { hurried } from "./hurry.ts";
import { usePace } from "./lively.ts";
import type { DelveObs, PaidNow } from "./shape.tsx";
import { CONTROL, CRUSHER_TURNS_ART, VALUE } from "./shape.tsx";
import { ROWS } from "./skin/digs.ts";
import type { CartAt } from "./skin/stall.ts";
import { CRUSHER, IN_MOUTH, SCRAPS, TURN, UNDER_STONES, slotOf } from "./skin/stall.ts";
import { COINS, CRUSHED, GIVEN, coinsFor } from "./stall-times.ts";
import { faceOf } from "./table.tsx";
import { CARD, SMALL, SMALL_LAYOUT, SmallCard } from "./views.tsx";

// ---- a ware under the pointer --------------------------------------------------------------------------------------------

/** How far a ware comes up off its shelf, and how far it stands up while it is pressed, in px. */
const UP = 8, PRESSED = 3;
const COMES_UP = { up: 220, down: 160, press: 60 } as const;

/** The price tag of a ware the pointer comes to swings a little by its point and hangs still again (2026-12-23, as asked: "hanging wares that swing a little when one points at them"). */
const TAG = { ms: 900, name: "delve-tag-swings" } as const;
const SWINGS = `@keyframes ${TAG.name}{${[[0, 0], [16, 5], [38, -4], [60, 2.5], [80, -1], [100, 0]].map(([at, by]) => `${at}%{rotate:${by}deg}`).join("")}}`;

/** On what comes up of a ware's button: the thing, and not its price, which stands on the shelf's board. `over`: a card held is over it. */
export const comesUp = (over = false) => ({ "data-comes-up": over ? "over" : "" });

const moves = (ms: number, easing: string): string => `transition:translate ${ms}ms ${easing},filter ${ms}ms ${easing}`;
const stands = (on: string, by: number, ms: number, easing: string): string => `${on}{translate:0 ${-by}px;filter:drop-shadow(0 ${by}px 0 rgb(0 0 0/.42));${moves(ms, easing)}}`;

/** A ware the pointer, the keys or a card held comes to rises a little from its shelf, its shadow left on the board, and is set down again as they go. */
export function WaresComeUp() {
  const pace = usePace();
  if (pace === 0) return null;
  const thing = (state: string): string => `button:enabled${state}>[data-comes-up]`, rises = [UP, COMES_UP.up * pace, "cubic-bezier(.2,1.5,.4,1)"] as const;
  return (
    <style>
      {`[data-comes-up]{${moves(COMES_UP.down * pace, "cubic-bezier(.5,0,.8,.6)")}}` +
        // The ring the shell draws round a button the pointer is on would stay on the shelf as its ware comes up out of it: the rise says the same.
        `@media(hover:hover){${stands(thing(":hover"), ...rises)}button:enabled:hover:not(:focus-visible):has(>[data-comes-up]){outline:none}}` +
        stands(`${thing(":focus-visible")},button>[data-comes-up=over]`, ...rises) +
        stands(thing(":active"), PRESSED, COMES_UP.press * pace, "ease-out") +
        `${SWINGS}@media(hover:hover){:is([data-trade],[data-ware],[data-keepsake-ware]):hover [data-price-tag]{animation:${TAG.name} ${TAG.ms * pace}ms ease-in-out;transform-origin:0 50%}}`}
    </style>
  );
}

// ---- what pays for a ware ------------------------------------------------------------------------------------------------

/** The honesty box's slot on the page, over the painted one, in a picture of the stall `h` high: where what is paid goes, and what lights as it gets there. */
export function Slot({ cart, h }: { readonly cart: CartAt; readonly h: number }) {
  const at = slotOf(cart), cell = h / ROWS;
  return <span aria-hidden="true" data-slot="" style={{ position: "absolute", left: (at.x - at.w / 2) * cell, top: h - at.y * cell - 3, width: at.w * cell, height: 6, background: "var(--game-lit)", opacity: 0, pointerEvents: "none" }} />;
}

/** Where things stood on the page as a step was made: the card given, wherever the hand had it, and the cards of the pack, each where its kind stands. */
type Stood = { readonly gave: Box | null; readonly pack: ReadonlyMap<string, Box> };

const PACK = "[data-pack-card]";
const uidsAt = (el: Element): readonly string[] => (el.getAttribute("data-pack-card") ?? "").split(" ");

/** Where a card given may stand, the first of these the page has: let go over a ware, agreed to beside it, picked for the crusher, or in the pack; at an event's place, the deck's own tile. */
const HELD = (uid: string): readonly string[] => [`[data-drag-ghost="${uid}"]`, `[data-pair-card="give"] [data-card-uid="${uid}"]`, `[data-take-out-large] [data-card-uid="${uid}"]`, `[data-pack-card~="${uid}"]`, `[data-control="${CONTROL.deck}"]`];

function stood({ card }: PaidNow): Stood | null {
  const host = wholePage();
  if (host === null) return null;
  const boxOf = boxIn(host), gave = card === null ? null : first(HELD(String(card.uid)));
  return { gave: gave === null ? null : boxOf(gave), pack: new Map([...document.querySelectorAll(PACK)].flatMap((el) => uidsAt(el).map((uid) => [uid, boxOf(el)] as const))) };
}

/** Reads the page as it was just before a step's own is drawn over it. */
class AsItStood extends Component<{ readonly paid: PaidNow | null; readonly then: (stood: Stood) => void }> {
  override getSnapshotBeforeUpdate(was: AsItStood["props"]): Stood | null {
    const { paid } = this.props;
    return paid === null || paid === was.paid ? null : stood(paid);
  }
  override componentDidUpdate(_was: unknown, _state: unknown, was: Stood | null): void {
    if (was !== null) this.props.then(was);
  }
  override render(): ReactNode {
    return null;
  }
}

/** How long the cards of the pack take to close up over the one that left. */
const CLOSES = 260;

/** Each card of the pack goes from where it stood to where it stands now. */
function closeUp(was: Stood["pack"], boxOf: (el: Element) => Box, pace: number): void {
  for (const el of document.querySelectorAll(PACK)) {
    const a = was.get(uidsAt(el).find((uid) => was.has(uid)) ?? ""), b = boxOf(el);
    if (a === undefined || b.w === 0 || (Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1)) continue;
    hurried(el.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.w / b.w})`, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: CLOSES * pace, easing: "cubic-bezier(.3, 0, .2, 1)" }));
  }
}

/** A thing paid, on its way to the slot: a card, or one of its coins. `w` and `h`: its size as it sets out. */
type Going = { readonly key: string; readonly card: CardView | null; readonly from: { readonly x: number; readonly y: number }; readonly w: number; readonly h: number; readonly wait: number; readonly mouth?: Mouth };
/** Where a card stands over the crusher's stones as it comes to them: its middle, and its width there. */
type Mouth = { readonly x: number; readonly y: number; readonly w: number };
type Paid = { readonly things: readonly Going[]; readonly slot: Element; readonly to: Box };

const middle = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
/** How large a coin is drawn on the run bar, and how much of the slot's width a card and a coin take. */
const COIN = 18, FILLS = { card: 0.8, coin: 0.5 } as const;

/**
 * What a step at the stall paid, on its way (2026-12-23, as asked: "the card given goes into the honesty box ..., the ware
 * comes off its place to your pack, the empty place is left standing empty"; "gold paid: coins into the box, and the bar's
 * gold runs down"; "the crusher: takes the card"). gave.tsx draws the ware's way, bar.tsx the gold's.
 */
export function HandedOver(props: { readonly paid: PaidNow | null; readonly o: DelveObs }) {
  const { paid, o } = props;
  const pace = usePace();
  const [going, set] = useState<Paid | null>(null);
  const then = (was: Stood): void => {
    const host = wholePage(), slot = document.querySelector("[data-slot]"), count = document.querySelector(`[data-region="run-bar"] [data-value-of="${VALUE.gold}"]`);
    if (host === null || slot === null || paid === null || pace === 0 || typeof host.animate !== "function") return;
    const boxOf = boxIn(host), { card, gold } = paid;
    // Gold leaves from the bar's own coin, so that its number can be read as it runs down.
    const purse = count?.previousElementSibling ?? count;
    closeUp(was.pack, boxOf, pace);
    const things: Going[] = [];
    if (card !== null && was.gave !== null) {
      // A phone's tab goes as the card it stands for.
      const w = was.gave.w > was.gave.h ? SMALL.w : was.gave.w;
      const taken = paid.crushed ? document.querySelector<HTMLElement>("[data-removed]") : null, mouth = taken === null ? null : middle(boxOf(taken));
      if (!paid.crushed || mouth !== null) things.push({ key: String(card.uid), card, from: middle(was.gave), w, h: (w * CARD.h) / CARD.w, wait: 0, ...(mouth === null ? {} : { mouth: { x: mouth.x, y: mouth.y - (RISES + UNDER_STONES) * taken!.offsetHeight, w: taken!.offsetWidth } }) });
    }
    if (purse !== null) things.push(...Array.from({ length: coinsFor(gold) }, (_, i): Going => ({ key: `coin ${i}`, card: null, from: middle(boxOf(purse)), w: COIN, h: COIN, wait: i * COINS.apart })));
    set(things.length === 0 ? null : { things, slot, to: boxOf(slot) });
  };
  const host = going === null ? null : wholePage();
  const gone = (key: string): void => set((now) => (now === null || now.things.length <= 1 ? null : { ...now, things: now.things.filter((x) => x.key !== key) }));
  return (
    <>
      <AsItStood paid={paid} then={then} />
      {going !== null && host !== null && createPortal(going.things.map(({ key, ...x }) => <IntoSlot key={key} {...x} slot={going.slot} to={going.to} o={o} pace={pace} over={() => gone(key)} />), host)}
    </>
  );
}

/** A thing on its way to the slot, and down through it, which lights as it goes in; or to the crusher's mouth, where the stones take it (`Crushing`). */
function IntoSlot(props: Omit<Going, "key"> & { readonly slot: Element; readonly to: Box; readonly o: DelveObs; readonly pace: number; readonly over: () => void }) {
  const { card, from, w, h, wait, mouth, slot, to, pace } = props;
  const at = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const el = at.current;
    if (el === null) return;
    if (mouth !== undefined) {
      const into = hurried(el.animate(
        [
          { transform: "none", easing: "cubic-bezier(.2, .7, .4, 1)" },
          { transform: "translateY(-12px) scale(1.05)", offset: 0.25, easing: "cubic-bezier(.5, 0, .8, .7)" },
          { transform: `translate(${mouth.x - from.x}px, ${mouth.y - from.y}px) rotate(${IN_MOUTH.leans}deg) scale(${mouth.w / w})` },
        ],
        { duration: CRUSHED.goes * pace, fill: "both" },
      ));
      into.onfinish = props.over;
      return () => into.cancel();
    }
    const { goes, sinks } = card === null ? COINS : GIVEN, all = goes + sinks, k = ((card === null ? FILLS.coin : FILLS.card) * to.w) / w;
    const x = to.x + to.w / 2 - from.x, y = to.y + to.h / 2 - (h * k) / 2 - from.y, over = "inset(0 0 0 0)";
    const runs = [
      hurried(el.animate(
        [
          { transform: "none", clipPath: over, easing: "cubic-bezier(.2, .7, .4, 1)" },
          // A card is taken up; coins are thrown, and fall.
          { transform: card === null ? `translate(${x * 0.2}px, 10px) scale(1.2)` : "translateY(-12px) scale(1.05)", clipPath: over, offset: 0.2, easing: "cubic-bezier(.5, 0, .7, .8)" },
          { transform: `translate(${x}px, ${y}px) scale(${k})`, clipPath: over, offset: goes / all },
          { transform: `translate(${x}px, ${y + h * k}px) scale(${k})`, clipPath: "inset(0 0 100% 0)" },
        ],
        { duration: all * pace, delay: wait * pace, fill: "both" },
      )),
      hurried(slot.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 240 * pace, delay: (wait + goes - 20) * pace })),
    ];
    runs[0]!.onfinish = props.over;
    return () => {
      for (const a of runs) a.cancel();
    };
  }, []);
  const layout = w > SMALL_LAYOUT.w * 1.2 ? CARD : SMALL_LAYOUT, style: CSSProperties = { position: "absolute", left: from.x - w / 2, top: from.y - h / 2, width: w, height: h, zIndex: "calc(var(--z-dialog) + 1)", pointerEvents: "none", lineHeight: 0 };
  return (
    <div ref={at} aria-hidden="true" {...(card === null ? { "data-coin": "" } : { "data-paid": String(card.uid) })} style={style}>
      {card === null ? (
        <Glyph name="gold" size={COIN} />
      ) : (
        <SmallCard layout={layout} size={{ w, h }}>
          <Card face={faceOf(card, card.uid as unknown as number, props.o.inner).face} w={layout.w} h={layout.h} zone="paid" kindWord={false} short={layout === SMALL_LAYOUT ? "sentences" : undefined} />
        </SmallCard>
      )}
    </div>
  );
}

// ---- the crusher ---------------------------------------------------------------------------------------------------------

/** How far over its place in the crusher's mouth a card stands as it comes there, in shares of its height. */
const RISES = 0.4;

/** Where each scrap leaves the stones and lands on the heap, in cells from the crusher's left and foot; and when it leaves, in shares of the turns. */
const FALLS = [[19, 16, 0.05], [24, 27, 0.2], [21, 12, 0.35], [23, 21, 0.45], [18, 24, 0.6], [25, 15, 0.7], [22, 19, 0.85]] as const;
const FALL = { from: 24, to: 9, ms: 170 } as const;

/** The cards the crusher has been seen to take, so that one drawn again there goes in once. */
const seen = new WeakSet<CardView>();

/**
 * The crusher at work on the card it just took (2026-12-23, as asked: "takes the card, turns twice, scraps fall"): its
 * stones go round and draw the card down between them, its scraps fall, and the heap under it stands higher after. Drawn
 * over the crusher's own picture (`data-crusher`), `size` large, and unseen until then, so that it is painted beforehand.
 */
export function Crushing({ gone, size }: { readonly gone: CardView | null; readonly size: Size }) {
  const pace = usePace(), cell = size.h / CRUSHER.h;
  const at = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    const el = at.current, all = el?.parentElement ?? null;
    if (gone === null || el === null || all === null || pace === 0 || seen.has(gone) || typeof el.animate !== "function") return;
    seen.add(gone);
    const { goes, turn, turns } = CRUSHED, runs: Animation[] = [];
    const run = (x: Element | null, frames: Keyframe[], ms: number, o: KeyframeAnimationOptions & { readonly delay?: number } = {}): void => {
      if (x !== null) runs.push(hurried(x.animate(frames, { ...o, duration: ms * pace, delay: (o.delay ?? 0) * pace })));
    };
    const [still, card] = [all.querySelector("[data-crusher]"), all.querySelector("[data-removed]")], draws = "cubic-bezier(.4, 0, .3, 1)", work = turns * turn;
    run(el, [{ opacity: 1 }, { opacity: 1 }], goes + work);
    run(still, [{ opacity: 0 }, { opacity: 0 }], goes + work);
    run(el.querySelector("[data-turns]"), [{ transform: "none" }, { transform: "translateX(-100%)" }], turn, { delay: goes, iterations: turns, easing: `steps(${TURN})`, fill: "backwards" });
    run(card, [{ opacity: 0 }, { opacity: 0 }], goes);
    run(card, [{ translate: `0 ${-100 * RISES}%`, easing: draws }, { translate: `0 ${50 * (UNDER_STONES - RISES)}%`, offset: 0.5, easing: draws }, { translate: `0 ${100 * UNDER_STONES}%` }], work, { delay: goes, fill: "backwards" });
    for (const [i, scrap] of [...el.querySelectorAll("[data-scrap]")].entries())
      run(scrap, [{ opacity: 1, transform: `translate(${(FALLS[i]![0] - FALLS[i]![1]) * cell}px, ${(FALL.to - FALL.from) * cell}px)`, easing: "cubic-bezier(.5, 0, .9, .6)" }, { opacity: 1, transform: "none" }], FALL.ms, { delay: goes + FALLS[i]![2] * (work - FALL.ms) });
    return () => {
      for (const a of runs) a.cancel();
    };
  }, [gone]);
  if (pace === 0) return null;
  return (
    <span ref={at} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
      <span data-turns="" style={{ position: "absolute", left: 0, top: 0, width: size.w * TURN, height: size.h }}>
        <Art artKey={CRUSHER_TURNS_ART} w={size.w * TURN} h={size.h} fit="contain" />
      </span>
      {FALLS.map(([, lands], i) => (
        <span key={i} data-scrap="" style={{ position: "absolute", left: lands * cell, bottom: FALL.to * cell, width: (2 + (i % 2)) * cell, height: (3 - (i % 2)) * cell, background: SCRAPS[i], opacity: 0 }} />
      ))}
    </span>
  );
}
