// A trade by presses at a stall (2026-12-22): a card on its cart pressed and a card of the pack that pays for it, in either order,
// stand side by side over the stall with what the trade costs, and one button makes it. Until that button nothing is spent:
// Back, Escape or a press outside leaves everything as it was. A drag of the card onto hers still trades at once (stall.tsx).

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { ActionKey, Size } from "../../../packages/shell/src/game.ts";
import { WAY_BACK, saysAttrs } from "../../../packages/shell/src/page.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { swallowAgain, useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { Card, Together } from "./card.tsx";
import { changes } from "./found.tsx";
import { useSaid } from "./phone/words.tsx";
import { VALUE } from "./shape.tsx";
import { cardFrame } from "./skin.tsx";
import { faceOf } from "./table.tsx";
import { GoldPrice } from "./takeout.tsx";
import { CARD, SmallCard } from "./views.tsx";
import { asHigh, laidAs } from "./wide.ts";
import { widthOf } from "./plays.ts";

/** The names of the controls (`data-control`): a card of the pack, one of hers, and the button that trades them. */
export const TRADE = { mine: (uid: number): string => `trade-mine:${uid}`, hers: (card: string): string => `trade-hers:${card}`, take: "trade-take" } as const;

/** One card of the two: its face, and the uid it is drawn under. */
export type PairCard = { readonly card: CardFaceView; readonly uid: number };

const DESK = { card: { w: 240, h: 336 }, caption: 30, foot: 48, gap: 16, edge: 24 } as const;
const HAND = { card: { w: 148, h: 207 }, caption: 20, foot: PHONE.tap, gap: 8, edge: PHONE.edge } as const;

/** How large each of the two cards stands in a page with `h` px over her belt. */
export function pairCard(h: number, phone: boolean): Size {
  const at = phone ? HAND : DESK;
  const tall = Math.min(at.card.h, h - 2 * at.edge - at.caption - at.foot - 2 * at.gap);
  return { w: Math.round((tall * at.card.w) / at.card.h), h: tall };
}

export function TradePair(props: { readonly give: PairCard; readonly get: PairCard; readonly gold: number; readonly actionKey: ActionKey; readonly o: Observation; readonly onBack: () => void }) {
  const phone = useForm() === "phone";
  const box = useDesignBox();
  const at = phone ? HAND : DESK;
  const size = pairCard(box?.size.h ?? 720, phone), wide = box?.size.w ?? 1024;
  // On a phone Wren and the menu stand at the two sides, and the arrow between the cards.
  const [give, get] = asHigh(size, [props.give, props.get].map((c) => widthOf(c.card.card)), phone ? wide - 240 : wide * 0.64) as [Size, Size];
  const back = useTip({ title: "Back", line: "Nothing is traded and nothing is paid." });
  // The press that opened it may be the first of two quick ones: the second neither trades nor shuts it. Nor does the
  // second of two that shut it press what of the page stood under it.
  useOpenedByPress();
  const once = (e: MouseEvent<HTMLElement>) => {
    if (e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
  };
  const outside = (e: MouseEvent<HTMLElement>) => {
    if (e.target instanceof Element && e.target.closest("[data-pair-card], button") === null) props.onBack();
  };
  const costs = props.gold === 0 ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.gold, on: [props.actionKey] });
  const tall: CSSProperties = phone ? { minHeight: PHONE.tap } : {};
  return (
    <div data-region="trade-pair" {...changes({ adds: [props.get.card.card], drops: [props.give.uid] }, true)} role="dialog" aria-label="Trade" className="col" onClick={outside} style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 0, zIndex: 3, alignItems: "center", justifyContent: "center", gap: at.gap, padding: at.edge, boxSizing: "border-box", background: `color-mix(in srgb, var(--back) ${phone ? 96 : 84}%, transparent)`, backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", color: "var(--paper)" }}>
      <div className="row" style={{ alignItems: "flex-end", flexWrap: "nowrap", gap: phone ? 20 : 36 }}>
        <Together faces={([[props.give, give], [props.get, get]] as const).map(([c, size]) => ({ face: faceOf(c.card, c.uid, props.o).face, ...laidAs(size, CARD) }))}>
        <Captioned text="You give" h={at.caption} side="give">
          <Large of={props.give} o={props.o} size={give} />
        </Captioned>
        <span aria-hidden="true" style={{ display: "grid", placeItems: "center", height: give.h }}>
          <Glyph name="trade" size={phone ? 36 : 56} />
        </span>
        <Captioned text="You get" h={at.caption} side="get">
          <Large of={props.get} o={props.o} size={get} />
        </Captioned>
        </Together>
      </div>
      <div className="row" onClickCapture={once} style={{ flexWrap: "nowrap", alignItems: "center", gap: 12 }}>
        <ActionButton pays actionKey={props.actionKey} control={TRADE.take} style={{ display: "inline-flex", alignItems: "center", gap: 10, textTransform: "none", whiteSpace: "nowrap", ...tall }}>
          <span className="display">Trade</span>
          {props.gold > 0 && (
            <span {...costs}>
              <GoldPrice n={props.gold} />
            </span>
          )}
        </ActionButton>
        <UiButton control={WAY_BACK} tip={back} onClick={props.onBack} style={tall}>
          Back
        </UiButton>
      </div>
    </div>
  );
}

function Captioned(props: { readonly text: string; readonly h: number; readonly side: "give" | "get"; readonly children: ReactNode }) {
  return (
    <span className="col" data-pair-card={props.side} style={{ alignItems: "center", gap: 0 }}>
      <span className="display" style={{ height: props.h, lineHeight: `${props.h - 4}px`, fontSize: props.h > 24 ? "var(--fs-lg)" : "var(--fs-md)" }}>
        {props.text}
      </span>
      {props.children}
    </span>
  );
}

/** A card of the two, in its metal, its words its explanation: laid out as in her row and drawn larger, words and all. */
function Large(props: { readonly of: PairCard; readonly o: Observation; readonly size: Size }) {
  const f = faceOf(props.of.card, props.of.uid, props.o), layout = laidAs(props.size, CARD);
  const tip = useSaid(f.said);
  return (
    <span {...tip} role="img" aria-label={f.said.title} style={{ display: "block", ...cardFrame(props.of.card.tier) }}>
      <SmallCard layout={layout} size={props.size}>
        <Card face={f.face} w={layout.w} h={layout.h} zone="trade-pair" tips kindWord={false} />
      </SmallCard>
    </span>
  );
}
