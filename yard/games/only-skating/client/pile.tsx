// A pile of her cards beside the hand, on the desk and on a phone: a small stack of the very stickers, thicker the more of
// them there are. The ones to be drawn lie on their faces; of the ones she has played the last lies on top, picture up. How
// many there are stands on the strip a card has its name on, large enough to be read across a table (the owner,
// 2026-12-23: the piles by the energy were thin lines, and very small).

import type { CSSProperties, ReactNode } from "react";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { OPENS_ONLY } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CardPicture, type SmallCard } from "./card-plus.tsx";
import type { Model } from "./shape.tsx";
import { CONTROL, DRAWER, ZONE } from "./shape.tsx";
import { pileOf } from "./table.tsx";

/** This many cards make the stack one thicker, up to so many. */
const EACH = 5, MOST = 4;

/** The room of a pile, the cards over the lowest one included: on the desk, and on a phone, where it fills a finger's own room. */
export const PILE_DESK = { w: 54, h: 66 } as const, PILE_PHONE = { w: 42, h: 45 } as const;

/** `n`: how many, null before the fight is dealt. `top`: the card on top, null where they lie on their faces. The children are the count, as the page writes its numbers. */
export function CardPile(props: { readonly n: number | null; readonly top: SmallCard | null; readonly w: number; readonly h: number; readonly children: ReactNode }) {
  const { n, top, w, h } = props, some = (n ?? 0) > 0, under = some ? Math.min(MOST, Math.ceil(n! / EACH)) - 1 : 0, strip = Math.max(25, Math.round(h * 0.46)), up = h > 50 ? 3 : 1;
  const card: CSSProperties = { position: "absolute", inset: 0, boxSizing: "border-box", border: "2px solid var(--game-bone)", borderRadius: 4, overflow: "hidden", background: "var(--game-ink)" };
  return (
    <span data-pile-thick={under} style={{ position: "relative", display: "block", flex: "none", width: w, height: h, marginTop: up * (MOST - 1) }}>
      {Array.from({ length: under }, (_, i) => under - i).map((k) => (
        <span key={k} aria-hidden="true" style={{ ...card, background: "var(--game-bone-dim)", border: "1px solid var(--game-ink)", translate: `${k % 2 === 0 ? 1 : -1}px ${-up * k}px`, rotate: `${[0, 3, -2, 4][k]}deg` }} />
      ))}
      <span style={{ ...card, ...(some ? {} : { borderColor: "transparent", background: "color-mix(in srgb, var(--game-iron) 45%, var(--game-ink))" }) }}>
        {some && (
          <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: h - strip, overflow: "hidden" }}>
            {top !== null ? <CardPicture of={top} w={w} h={h - strip} /> : <Back w={w - 4} h={h - strip} />}
          </span>
        )}
        <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: some ? strip - 2 : "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: strip, lineHeight: 1, color: "var(--game-bone)", textShadow: "0 0 2px var(--game-ink), 0 0 4px var(--game-ink)" }}>{props.children}</span>
      </span>
    </span>
  );
}

const PILES = {
  draw: { title: "Draw pile", line: "Cards still to draw.", then: " Their order stays hidden.", opens: { drawer: DRAWER.draw, control: CONTROL.draw, key: "A" }, zone: ZONE.draw },
  discard: { title: "Discard pile", line: "Played and spent cards.", then: "", opens: { drawer: DRAWER.discard, control: CONTROL.discard, key: "S" }, zone: ZONE.discard },
} as const;

/** A pile where it lies, and a press on it shows what is in it (card-drawers.tsx). An empty one shows nothing and is no button. */
export function PileDoor(props: { readonly of: keyof typeof PILES; readonly n: number | null; /** What else is so of the cards in it. */ readonly says?: string | undefined; readonly phone: boolean; readonly onOpen: (drawer: string) => void; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const { of, n, phone } = props, { title, line, then, opens, zone } = PILES[of], full = (n ?? 0) > 0;
  const tip = useTip({ title, line: full ? `${line} ${phone ? "Tap it" : `Click it or press ${opens.key}`} to look through them.${then}${props.says === undefined ? "" : ` ${props.says}`}` : line }, full ? {} : { focusable: false });
  const label = n === null ? title : `${title} ${n}`, style: CSSProperties = { display: "inline-flex", ...props.style };
  return (
    // The keys stay on the card they are on: a press here is none of the hand's.
    <span data-zone={zone} className="display" onMouseDown={(e) => e.preventDefault()} style={{ display: "inline-flex" }}>
      {full ? (
        <UiButton control={opens.control} label={label} tip={tip} attrs={OPENS_ONLY} onClick={() => props.onOpen(opens.drawer)} style={{ ...style, padding: 0, border: "none", background: "none", color: "inherit", minWidth: 0, minHeight: 0, textTransform: "none", letterSpacing: "inherit" }}>
          {props.children}
        </UiButton>
      ) : (
        <span {...tip} role="img" aria-label={label} style={style}>
          {props.children}
        </span>
      )}
    </span>
  );
}

const pileOfKey = (key: string): keyof typeof PILES | undefined => (["draw", "discard"] as const).find((p) => PILES[p].opens.key === key.toUpperCase());
/** Whether the key is a pile's, whether or not anything lies in it. */
export const isPileKey = (key: string): boolean => pileOfKey(key) !== undefined;
/** The two piles by their keys, beside the E that ends the turn; an empty one does not open. */
export function drawerKey(key: string, m: Model): string | null {
  const pile = pileOfKey(key);
  return pile === undefined || pileOf(m, pile).length === 0 ? null : PILES[pile].opens.drawer;
}

/** What is printed on the back of every card: one of her wheels. */
const Back = (props: { readonly w: number; readonly h: number }) => (
  <svg width={props.w} height={props.h} viewBox="-20 -14 40 28" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
    <path d="M-40-14h80v28h-80Z" fill="var(--game-iron-edge)" />
    <circle r="8.5" fill="none" stroke="var(--game-bone)" strokeWidth="5" />
    <circle r="2.6" fill="var(--game-bone)" />
  </svg>
);
