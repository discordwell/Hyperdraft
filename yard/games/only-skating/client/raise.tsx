// What is given for nothing and one of which she takes, the cards and the parts a fight pays and Wheels's first three: a
// press chooses one, and takes none (the owner, 2026-12-12, BRIEF 5.99: a click never spends a card; his sheet, 2026-12-24).
// The one chosen is lifted, the others go back into the dark, and the tail says TAKE IT (`TakeIt`): that takes it, and so
// does a second press on it. A press on another chooses that one; a press beside them, or Escape, puts it down again.
// Regression (played by thumb at 844 by 390, 2026-12-24): one tap, meant to read it, took a card for good.
//
// A card can be dragged as well, as every card of a fight can: let go over the free place on her board it is taken, and
// anywhere else it goes home (`onto`). Regression (2026-12-24): the place was drawn there, and a card dragged to it did
// nothing at all.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, CardFace, Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { TAP_WHOLE, TIP_ON, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { DragState, HeldSize } from "../../../packages/shell/src/ui/drag.ts";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { CLOSER } from "./closer-names.ts";
import { useEscape } from "./escape.ts";
import { useGoneOn } from "./gone-on.ts";
import { DROP, ZONE } from "./shape.tsx";
import { OnTail, Tail } from "./way-on.tsx";

/** On each of them, the act that takes it: what is taken flies from there, and the others drop (takings.tsx). */
export const RAISES = "data-raises";

/** Which of the things on this page is chosen, by the act that takes it; the next page has none. `laid`: it was let go on her board, and is not where it hung any more. */
export type Raised = { readonly up: string | null; readonly laid: boolean; readonly raise: (key: string, laid?: boolean) => void };
export function useRaised(): Raised {
  const { shown } = useSnap();
  const [at, setAt] = useState<{ readonly key: string; readonly laid: boolean; readonly shown: typeof shown } | null>(null);
  const down = useCallback(() => setAt(null), []), past = useGoneOn(at === null ? null : at.shown, down), up = at === null || past ? null : at.key;
  useEscape(up !== null, down);
  useEffect(() => {
    if (up === null) return;
    const beside = (e: MouseEvent): void => {
      if (e.detail !== 0 && e.target instanceof Element && e.target.closest(`[${RAISES}], button, [data-action-key]`) === null) down();
    };
    window.addEventListener("click", beside);
    return () => window.removeEventListener("click", beside);
  }, [down, up]);
  return { up, laid: up !== null && at?.laid === true, raise: (key, laid = false) => setAt({ key, laid, shown }) };
}

/** Where a card dragged to her board was let go, and as large as it was there: it goes on from there (takings.tsx). */
export const laidDown: { at: { readonly key: string; readonly rect: Rect | null } | null } = { at: null };

/** What a card is for the drag: its own number, where it hangs. */
export type Onto = { readonly uid: number };
/** The card of a page like this one that is in the air, and the place it is over. */
const offeredInAir = (): DragState | null => (drags.get()?.from === ZONE.reward ? drags.get() : null);
/** The same as the page draws it: which card, and whether it would be taken if it were let go now. */
export function useOfferedInAir(): { readonly uid: number; readonly over: boolean } | null {
  const at = useSyncExternalStore(drags.subscribe, () => { const s = offeredInAir(); return s === null ? "" : `${s.uid} ${s.over ?? ""}`; }, () => "");
  if (at === "") return null;
  const [uid, over] = at.split(" ");
  return { uid: Number(uid), over: over !== "" };
}
/** Whether it is away from where it hangs: in the air, or on its way home. */
const useAway = (uid: number | null): boolean => useSyncExternalStore(drags.subscribe, () => uid !== null && ((offeredInAir()?.uid === uid) || (drags.getBack()?.uid === uid && drags.getBack()?.from === ZONE.reward)), () => false);

/** Over the place it is this much of its size, and hangs clear over it: what the board becomes is seen under it. */
const OVER_BOARD = 0.42;
const overBoard = (held: DragState): HeldSize | null => (held.over === DROP.board && held.on != null ? { w: held.w * OVER_BOARD, h: held.h * OVER_BOARD, above: Math.max(0, held.y - held.on.y) + 6 } : null);
/** The card of the page in the air, as large as it hung there. */
export function OfferedInAir(props: { readonly faceOf: (uid: number) => CardFace | null; readonly own: { readonly w: number; readonly h: number }; readonly draw: (face: CardFace) => ReactNode }) {
  const { own } = props;
  return (
    <DragLayer
      faceOf={props.faceOf}
      sizeAt={overBoard}
      draw={(face, w, h) => (
        <div style={{ width: w, height: h, filter: "drop-shadow(0 14px 12px var(--shadow))" }}>
          <div style={{ width: own.w, height: own.h, transform: `scale(${w / own.w})`, transformOrigin: "0 0" }}>{props.draw(face)}</div>
        </div>
      )}
    />
  );
}

/** One of them: how it is lifted and how the others go dark is the page's rule for it (sheet.ts). `line`: what taking it does. */
export function Raise(props: { readonly k: ActionKey | null; readonly raised: Raised; readonly name: string; readonly line: string; readonly page?: string; readonly moveOn?: string; /** Taking one takes them all: none of them goes dark. */ readonly all?: boolean; /** A card that can be dragged to the free place on her board, where the page shows her board. */ readonly onto?: Onto | null; /** Where it stands. */ readonly at?: CSSProperties; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const { k, raised } = props, phone = useForm() === "phone", press = phone ? "Tap" : "Click";
  const store = useStore(), { offered } = useSnap();
  const legal = k !== null && offered.some((l) => l.key === k), up = legal && raised.up === k;
  const onto = legal ? (props.onto ?? null) : null, away = useAway(onto?.uid ?? null) || (up && raised.laid);
  const lift = (e: PointerEvent<HTMLElement>): void => {
    const card = e.currentTarget.querySelector(".card");
    if (card === null) return;
    startDrag({
      uid: onto!.uid,
      from: ZONE.reward,
      event: e.nativeEvent,
      card: designRect(card),
      blocked: () => !store.getSnapshot().offered.some((l) => l.key === k),
      takes: (target) => target === DROP.board,
      onDrop: (uid, target) => {
        if (target !== DROP.board) return "none";
        raised.raise(k!, true);
        laidDown.at = { key: k!, rect: drags.letGo(uid) };
        store.send({ kind: "act", key: k! });
        return "taken";
      },
    });
  };
  const tip = useTip({ title: props.name, line: `${props.line} ${up ? `${press} it again to take ${props.all === true ? "them" : "it"}.` : `${press} it to choose it.`}` }, props.page === undefined ? {} : { page: props.page });
  return (
    <span {...{ [RAISES]: k ?? "", ...(phone ? { [TIP_ON]: "" } : {}) }} {...(up ? { "data-raised": "" } : raised.up !== null && props.all !== true ? { "data-not": "" } : {})} {...(onto === null ? {} : { onPointerDown: lift })} style={{ position: "relative", display: "flex", ...(onto === null ? {} : { touchAction: "none" }), ...(away ? { opacity: 0 } : {}), ...props.at }}>
      <UiButton
        control={CLOSER.at(k ?? props.name)}
        label={up ? store.nameOf(k) ?? props.name : props.name}
        disabled={!legal}
        selected={up}
        tip={tip}
        attrs={{ [TAP_WHOLE]: "", ...(up ? { "data-action-key": k, "data-action-name": store.nameOf(k) ?? props.name, ...(props.moveOn === undefined ? {} : { "data-move-on": props.moveOn }) } : { "data-tip-through": "" }) }}
        onClick={() => {
          if (k === null) return;
          if (up) store.send({ kind: "act", key: k });
          else raised.raise(k);
        }}
        style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", ...props.style }}
      >
        {props.children}
      </UiButton>
    </span>
  );
}

/** The page's way on: with one of them chosen, what takes it; before that, `children`, which takes none. `all`: one press takes them all. */
export function TakeIt(props: { readonly raised: Raised; readonly all?: boolean; readonly children: ReactNode }) {
  const { up } = props.raised;
  if (up === null) return <>{props.children}</>;
  return (
    <Tail>
      <ActionButton actionKey={up} control="take-it" moveOn="take">
        <OnTail word={props.all === true ? "Take all" : "Take it"} />
      </ActionButton>
    </Tail>
  );
}
