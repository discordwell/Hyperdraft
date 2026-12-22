// A card taken out of the deck, for any game's shop (the owner, 2026-12-19: "card removal (should only show your deck when
// you click and should allow you to back out)"). The deck laid over the page: a click on a card only picks it, the card
// then stands large beside what taking it out costs, and only the button under it takes it. Back, or Escape, shuts the
// deck with nothing taken and nothing paid. The page that opens it keeps it open or shut and puts itself out of reach
// (`inert`) under it; a game's gesture for the removal names the ways in: `TAKE_OUT.open`, then `TAKE_OUT.pick(uid)`.

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "../app/box.ts";
import type { ActionKey, CardFace } from "../game.ts";
import { WAY_BACK } from "../page.ts";
import { PHONE } from "../theme/css.ts";
import { ActionButton, UiButton } from "./Button.tsx";
import { Card } from "./card/Card.tsx";
import { ScrollMore } from "./ScrollMore.tsx";
import { useTip } from "./Tip.tsx";

/** The names of the controls (`data-control`): the page's own that opens the deck, a card of it picked, the one that takes it. */
export const TAKE_OUT = { open: "take-out-open", pick: (uid: number): string => `pick-out:${uid}`, take: "take-out" } as const;

export type TakeOutCard = { readonly uid: number; readonly face: CardFace; /** The removal's key, or null for a card that stays in. */ readonly key: ActionKey | null };

export type TakeOutWords = {
  /** Over the deck, before a card is picked: "Which one goes?" */
  readonly ask: string;
  /** Under the card picked, what taking it out means: "It's gone for good." */
  readonly gone: string;
  /** The button that takes it: "Take it out". */
  readonly take: string;
};

const DESK = { side: 260, small: { w: 124, h: 173 }, big: { w: 200, h: 279 }, gap: 12 } as const;
const HAND = { side: 170, small: { w: 92, h: 128 }, big: { w: 116, h: 162 }, gap: 8 } as const;

export function TakeOut(props: { readonly cards: readonly TakeOutCard[]; readonly words: TakeOutWords; /** What it costs, drawn on the button that takes it. */ readonly price: ReactNode; readonly zone: string; /** Where it starts, under the page's bar. */ readonly top: number; readonly onBack: () => void }) {
  const phone = useForm() === "phone";
  const at = phone ? HAND : DESK;
  const [picked, setPicked] = useState<number | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const { onBack } = props;
  useEffect(() => {
    const shut = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      onBack();
    };
    addEventListener("keydown", shut);
    return () => removeEventListener("keydown", shut);
  }, [onBack]);
  const card = props.cards.find((c) => c.uid === picked) ?? null;
  const back = useTip({ title: "Back", line: "Nothing is taken out and nothing is paid." });
  return (
    <div data-region="take-out" role="dialog" aria-label={props.words.ask} className="row" style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: props.top, zIndex: 3, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap", gap: phone ? 10 : 32, padding: phone ? PHONE.edge : "24px 32px", boxSizing: "border-box", background: "color-mix(in srgb, var(--back) 84%, transparent)", backdropFilter: "blur(16px)", color: "var(--on-back)" }}>
      <div className="col" style={{ flex: "0 1 auto", minWidth: 0, minHeight: 0, gap: at.gap, alignItems: "center", justifyContent: phone ? "flex-start" : "center" }}>
        <h2 className="display" style={{ margin: 0, flex: "none", fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.1 }}>
          {props.words.ask}
        </h2>
        <div ref={list} data-region="take-out-deck" className="row" style={{ gap: at.gap, flexWrap: "wrap", justifyContent: "center", maxWidth: 8 * (at.small.w + at.gap), padding: 4, overflowY: "auto", overflowX: "hidden", minHeight: 0 }}>
          {props.cards.map((c) => (
            <UiButton key={c.uid} control={TAKE_OUT.pick(c.uid)} label={`Pick ${c.face.title}`} selected={picked === c.uid} disabled={c.key === null} onClick={() => setPicked((p) => (p === c.uid ? null : c.uid))} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", ...(c.key === null ? { opacity: 0.4 } : {}) }}>
              <Card face={c.face} w={at.small.w} h={at.small.h} zone={props.zone} selected={picked === c.uid} tips kindWord={false} />
            </UiButton>
          ))}
        </div>
        <ScrollMore list={list} name="take-out-deck" />
      </div>
      <div className="col" style={{ flex: `0 0 ${at.side}px`, alignItems: "center", justifyContent: "center", gap: phone ? 6 : 16, fontFamily: "var(--font-display)", letterSpacing: "var(--track-display)" }}>
        {card !== null && card.key !== null && (
          <>
            <Card face={card.face} w={at.big.w} h={at.big.h} zone={`${props.zone}-picked`} tips kindWord={false} />
            <span>{props.words.gone}</span>
            <ActionButton actionKey={card.key} control={TAKE_OUT.take} style={{ display: "inline-flex", alignItems: "center", gap: 10, textTransform: "none", whiteSpace: "nowrap", ...(phone ? { fontSize: "var(--fs-md)", padding: "0 14px" } : {}) }}>
              <span className="display">{props.words.take}</span>
              {props.price}
            </ActionButton>
          </>
        )}
        <UiButton control={WAY_BACK} tip={back} onClick={onBack}>
          Back
        </UiButton>
      </div>
    </div>
  );
}
