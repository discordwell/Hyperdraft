// A card of the deck picked up to be worked on, or a thing on the shop's counter picked up to be bought: drawn large, a
// card as it is and as it becomes, with the one press that does it. A thing of the counter comes over the page it lay on,
// and on a phone so does a card; on the desk a list has a place for it beside it (CardRoom.tsx). A press on the grid or the
// counter itself spends nothing.
//
// The lead, 2026-12-22, for a player whose one press on a list that had scrolled upgraded the card beside the one he meant:
// "a press picks the card up large (what it is, what it becomes), a second one does it".

import type { ReactNode } from "react";
import { useContext, useLayoutEffect } from "react";
import type { CardFaceView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { useFrameNow } from "../shared/layout/phone.ts";
import { RUN_PHONE } from "../shared/layout/run-phone.ts";
import { phoneTextFloor } from "../shared/layout/run-phone.ts";
import type { Frame } from "../shared/layout/screens.ts";
import { skin } from "../shared/theme/skin.ts";
import { Beside } from "../shared/ui/Beside.tsx";
import { ActionButton, LookRouteContext } from "../shared/ui/Button.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import type { TipProps } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { undoAt } from "../shared/ui/Undo.tsx";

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
export function PickedUp(props: { readonly actionKey: string; readonly label: string; readonly press: ReactNode; readonly now: CardFaceView; readonly up?: CardFaceView | undefined; readonly foot?: ReactNode; readonly act: number; readonly frame: Frame }) {
  const { size, form } = props.frame;
  const { w, h } = skin.card.wide;
  const faces = props.up === undefined ? 1 : 2;
  const k = Math.min(2, (size.h - 170) / h, (size.w - 160) / (faces * w));
  const floor = form === "phone" ? phoneTextFloor(k) : undefined;
  return (
    <InHand actionKey={props.actionKey} label={props.label} press={props.press}>
      <div className="row" style={{ ["--face-k" as string]: k, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", gap: 16 }}>
        <div data-in-hand="" data-flies={`card:${props.now.card}`}>
          <ScaledCard face={props.now} act={props.act} textFloor={floor} foot={props.foot} />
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

/**
 * What the first thing done in a day off costs beside money while it is only looked at: a day off, its sign and number on
 * the press itself, and the press's words. Regression (a stranger on a phone, 2026-12-24): it stood in a sentence under the
 * buttons, below the screen's edge, and he learned it when the day was gone.
 */
export function useDayPrice(): { readonly sign: ReactNode; readonly tip: TipProps | undefined } {
  const look = useContext(LookRouteContext);
  const tip = useTip({ page: "t:off-duty", title: "Day off", line: "It takes today and one of your days off." });
  if (look === null || look.closed !== null) return { sign: null, tip: undefined };
  const sign = (
    <span className="price" data-day-price="1">
      <Sym name="dayOff" size={20} />
      <span>1</span>
    </span>
  );
  return { sign, tip };
}

/** PUT IT BACK, and the press that does it. */
export function InHandPresses(props: { readonly actionKey: string; readonly press: ReactNode }) {
  const store = useStore();
  const day = useDayPrice();
  // The second press is a key's too: Enter does it, Esc puts the thing back (store.cancel).
  useLayoutEffect(() => {
    document.querySelector<HTMLElement>("[data-region=picked-up] .btn-big")?.focus({ preventScroll: true });
  }, [props.actionKey]);
  return (
    <>
      <div className="row" style={{ alignItems: "center", justifyContent: "center", flexWrap: "nowrap", gap: 16 }}>
        <button type="button" onClick={() => store.pickUp(null)}>
          PUT IT BACK
        </button>
        <ActionButton actionKey={props.actionKey} className="btn-big" tip={day.tip}>
          {props.press} {day.sign}
        </ActionButton>
      </div>
    </>
  );
}

/** Whatever is picked up, over the page it came from. */
export function InHand(props: { readonly actionKey: string; readonly label: string; readonly press: ReactNode; readonly children: ReactNode }) {
  const store = useStore();
  const snap = useSnap();
  // On a phone it stands in the middle of what UNDO leaves free.
  const frame = useFrameNow();
  const undo = frame?.form === "phone" ? undoAt(frame, snap) : null;
  const aside = frame === null || undo === null ? 0 : undo.x > frame.size.w / 2 ? undo.x - 8 - frame.size.w : undo.x + undo.w + 8 - RUN_PHONE.beside;
  return (
    <>
      <Beside className="picked-up-behind" shut={() => store.pickUp(null)} />
      <div role="dialog" aria-modal="true" aria-label={props.label} data-region="picked-up" className="dialog picked-up" style={aside === 0 ? undefined : { left: `calc(50% + ${aside / 2}px)` }}>
        {props.children}
        <InHandPresses actionKey={props.actionKey} press={props.press} />
      </div>
    </>
  );
}
