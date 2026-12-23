// What a hand does at the stall by the road, seen and heard together (2026-12-23, as asked: "the stall's own moments, by
// mouse, picture and sound together ... Each has a start, a contact and a consequence, 300 to 500 ms, shorter at Fast, and
// the next press hurries it"). Every length is ms at Normal; `pace` is lively.ts `usePace`.

import type { CSSProperties, ReactNode } from "react";
import { Component, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CardView } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { Box } from "./gave.tsx";
import { boxIn, wholePage } from "./gave.tsx";
import { hurried } from "./hurry.ts";
import { usePace } from "./lively.ts";
import type { DelveObs, PaidNow } from "./shape.tsx";
import { ROWS } from "./skin/digs.ts";
import type { CartAt } from "./skin/stall.ts";
import { slotOf } from "./skin/stall.ts";
import { GIVEN } from "./stall-times.ts";
import { faceFor, faceOf } from "./table.tsx";
import { CARD, SMALL, SMALL_LAYOUT, SmallCard } from "./views.tsx";

// ---- a ware under the pointer --------------------------------------------------------------------------------------------

/** How far a ware comes up off its shelf, and how far it stands up while it is pressed, in px. */
const UP = 8, PRESSED = 3;
const COMES_UP = { up: 220, down: 160, press: 60 } as const;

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
        `@media(hover:hover){${stands(thing(":hover"), ...rises)}}` +
        stands(`${thing(":focus-visible")},button>[data-comes-up=over]`, ...rises) +
        stands(thing(":active"), PRESSED, COMES_UP.press * pace, "ease-out")}
    </style>
  );
}

// ---- what pays for a ware ------------------------------------------------------------------------------------------------

/** The honesty box's slot on the page, over the painted one, in a picture of the stall `h` high: where what is paid goes, and what lights as it gets there. */
export function Slot({ cart, h }: { readonly cart: CartAt; readonly h: number }) {
  const at = slotOf(cart), cell = h / ROWS;
  return <span aria-hidden="true" data-slot="" style={{ position: "absolute", left: (at.x - at.w / 2) * cell, top: h - at.y * cell - 3, width: at.w * cell, height: 6, background: "var(--game-lit)", opacity: 0, pointerEvents: "none" }} />;
}

/** Where things stood on the page as a step was made: the card given, wherever the hand had it, and the cards of the pack. */
type Stood = { readonly gave: Box | null; readonly pack: ReadonlyMap<string, Box> };

const PACK = "[data-pack-card]";
const nameOf = (el: Element): string => el.getAttribute("data-pack-card") ?? "";

function stood({ card }: PaidNow): Stood | null {
  const host = wholePage();
  if (host === null) return null;
  const boxOf = boxIn(host), find = (at: string): Element | null => document.querySelector(at);
  // Let go over a ware, agreed to beside it, or in the pack.
  const gave = card === null ? null : (find(`[data-drag-ghost="${card.uid}"]`) ?? find(`[data-pair-card="give"] [data-card-uid="${card.uid}"]`) ?? find(`[data-pack-card="${card.uid}"]`));
  return { gave: gave === null ? null : boxOf(gave), pack: new Map([...document.querySelectorAll(PACK)].map((el) => [nameOf(el), boxOf(el)])) };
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
    const a = was.get(nameOf(el)), b = boxOf(el);
    if (a === undefined || b.w === 0 || (Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1)) continue;
    hurried(el.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.w / b.w})`, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: CLOSES * pace, easing: "cubic-bezier(.3, 0, .2, 1)" }));
  }
}

type Given = { readonly card: CardView; readonly from: Box; readonly slot: Element; readonly to: Box };

/** What a step at the stall paid, on its way (2026-12-23, as asked: "the card given goes into the honesty box ..., the ware comes off its place to your pack, the empty place is left standing empty"); gave.tsx draws the ware's way. */
export function HandedOver(props: { readonly paid: PaidNow | null; readonly o: DelveObs }) {
  const { paid, o } = props;
  const pace = usePace();
  const [given, set] = useState<Given | null>(null);
  const then = (was: Stood): void => {
    const host = wholePage(), slot = document.querySelector("[data-slot]");
    if (host === null || pace === 0 || typeof host.animate !== "function") return;
    const boxOf = boxIn(host);
    closeUp(was.pack, boxOf, pace);
    set(paid === null || paid.card === null || was.gave === null || slot === null ? null : { card: paid.card, from: was.gave, slot, to: boxOf(slot) });
  };
  const host = given === null ? null : wholePage();
  return (
    <>
      <AsItStood paid={paid} then={then} />
      {given !== null && host !== null && createPortal(<IntoSlot key={String(given.card.uid)} {...given} o={o} pace={pace} over={() => set((now) => (now === given ? null : now))} />, host)}
    </>
  );
}

/** A card on its way to the slot, and down through it, which lights as the card goes in. */
function IntoSlot({ card, from, slot, to, o, pace, over }: Given & { readonly o: DelveObs; readonly pace: number; readonly over: () => void }) {
  const at = useRef<HTMLDivElement | null>(null);
  const names = useSnap().shell.settings.labels;
  // A phone's tab goes as the card it stands for.
  const w = from.w > from.h ? SMALL.w : from.w, h = (w * CARD.h) / CARD.w;
  const x = from.x + from.w / 2, y = from.y + from.h / 2;
  useLayoutEffect(() => {
    const el = at.current;
    if (el === null) return;
    const all = GIVEN.goes + GIVEN.sinks, k = (0.8 * to.w) / w, top = to.y + to.h / 2;
    const goes = (down: number): string => `translate(${to.x + to.w / 2 - x}px, ${top - (h * k) / 2 + down - y}px) scale(${k})`;
    const runs = [
      hurried(el.animate(
        [
          { transform: "none", clipPath: "inset(0 0 0 0)", easing: "cubic-bezier(.2, .7, .4, 1)" },
          { transform: "translateY(-12px) scale(1.05)", clipPath: "inset(0 0 0 0)", offset: 0.2, easing: "cubic-bezier(.5, 0, .7, .8)" },
          { transform: goes(0), clipPath: "inset(0 0 0 0)", offset: GIVEN.goes / all },
          { transform: goes(h * k), clipPath: "inset(0 0 100% 0)" },
        ],
        { duration: all * pace, fill: "both" },
      )),
      hurried(slot.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 240 * pace, delay: (GIVEN.goes - 20) * pace })),
    ];
    runs[0]!.onfinish = over;
    return () => {
      for (const a of runs) a.cancel();
    };
  }, []);
  const layout = w > SMALL_LAYOUT.w * 1.2 ? CARD : SMALL_LAYOUT, style: CSSProperties = { position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, zIndex: "calc(var(--z-dialog) + 1)", pointerEvents: "none" };
  return (
    <div ref={at} aria-hidden="true" data-paid={String(card.uid)} style={style}>
      <SmallCard layout={layout} size={{ w, h }}>
        <Card face={faceFor(faceOf(card, card.uid as unknown as number, o.inner).face, names)} w={layout.w} h={layout.h} zone="paid" kindWord={false} />
      </SmallCard>
    </div>
  );
}
