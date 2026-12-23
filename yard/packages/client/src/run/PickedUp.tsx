// A card of the deck picked up to be worked on, or a thing on the shop's counter picked up to be bought: drawn large over the
// place it came from, a card as it is and as it becomes, with the one press that does it. A press on the grid or the counter
// itself spends nothing.
//
// The lead, 2026-12-22, for a player whose one press on a list that had scrolled upgraded the card beside the one he meant:
// "a press picks the card up large (what it is, what it becomes), a second one does it".

import type { ReactNode, RefObject } from "react";
import { useContext, useLayoutEffect, useState } from "react";
import type { CardFaceView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { phoneTextFloor } from "../shared/layout/run-phone.ts";
import type { Frame } from "../shared/layout/screens.ts";
import { skin } from "../shared/theme/skin.ts";
import { ActionButton, LookRouteContext } from "../shared/ui/Button.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import type { TipProps } from "../shared/ui/Tip.tsx";
import { fitFaces } from "./parts.tsx";

/** The scale of a grid of `n` cards that keeps them all in sight in `room`, measured as it is drawn; `most` until then. */
export function useFitted(room: RefObject<HTMLElement | null>, n: number, most: number, least: number): number {
  const [k, setK] = useState(most);
  useLayoutEffect(() => {
    const el = room.current;
    if (el === null) return;
    const fit = () => setK(fitFaces(n, { w: el.clientWidth, h: el.clientHeight }, most, least));
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const seen = new ResizeObserver(fit);
    seen.observe(el);
    return () => seen.disconnect();
  }, [room, n, most, least]);
  return k;
}

/** A face of the grid, or a ware (`className`): a press picks it up. Its key is what the second press will send. */
export function PickTile(props: { readonly actionKey: string | null; readonly tip: TipProps; readonly className?: string; readonly children: ReactNode }) {
  const store = useStore();
  useSnap();
  const look = useContext(LookRouteContext);
  const key = props.actionKey;
  const legal = key !== null && (look === null ? store.isLegal(key) : look.isLegal(key));
  return (
    <button
      type="button"
      {...props.tip}
      className={props.className ?? "study-card"}
      data-pick=""
      data-pick-up={legal ? key : undefined}
      aria-haspopup="dialog"
      aria-label={key !== null && legal ? (look === null ? store.nameOf(key) : look.nameOf(key)) : undefined}
      disabled={!legal}
      title={legal ? undefined : (look?.closed ?? undefined)}
      onClick={() => store.pickUp(key)}
    >
      {props.children}
    </button>
  );
}

/** The card picked up, over everything: what it is and, where `up` is given, what it becomes; `press` does it. */
export function PickedUp(props: { readonly actionKey: string; readonly label: string; readonly press: ReactNode; readonly note?: string | undefined; readonly now: CardFaceView; readonly up?: CardFaceView | undefined; readonly act: number; readonly frame: Frame }) {
  const { size, form } = props.frame;
  const { w, h } = skin.card.wide;
  const faces = props.up === undefined ? 1 : 2;
  const k = Math.min(2, (size.h - 170) / h, (size.w - 160) / (faces * w));
  const floor = form === "phone" ? phoneTextFloor(k) : undefined;
  return (
    <InHand actionKey={props.actionKey} label={props.label} press={props.press} note={props.note}>
      <div className="row" style={{ ["--face-k" as string]: k, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", gap: 16 }}>
        <div data-in-hand="" data-flies={`card:${props.now.card}`}>
          <ScaledCard face={props.now} act={props.act} textFloor={floor} />
        </div>
        {props.up !== undefined && (
          <>
            <Sym name="chevron" size={40} />
            <ScaledCard face={props.up} was={props.now} act={props.act} textFloor={floor} />
          </>
        )}
      </div>
    </InHand>
  );
}

/** Whatever is picked up, over the page it came from: PUT IT BACK, and the press that does it; `note`, what else that costs. */
export function InHand(props: { readonly actionKey: string; readonly label: string; readonly press: ReactNode; readonly note?: string | undefined; readonly children: ReactNode }) {
  const store = useStore();
  // The second press is a key's too: Enter does it, Esc puts the thing back (store.cancel).
  useLayoutEffect(() => {
    document.querySelector<HTMLElement>("[data-region=picked-up] .btn-big")?.focus({ preventScroll: true });
  }, [props.actionKey]);
  return (
    <>
      <div data-dialog-outside="true" aria-hidden="true" className="picked-up-behind" onPointerDown={() => store.pickUp(null)} />
      <div role="dialog" aria-modal="true" aria-label={props.label} data-region="picked-up" className="dialog picked-up">
        {props.children}
        <div className="row" style={{ alignItems: "center", justifyContent: "center", flexWrap: "nowrap", gap: 16 }}>
          <button type="button" onClick={() => store.pickUp(null)}>
            PUT IT BACK
          </button>
          <ActionButton actionKey={props.actionKey} className="btn-big">
            {props.press}
          </ActionButton>
        </div>
        {props.note !== undefined && (
          <span className="serif" style={{ textAlign: "center" }}>
            {props.note}
          </span>
        )}
      </div>
    </>
  );
}
