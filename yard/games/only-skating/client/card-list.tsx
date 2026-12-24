// Cards of her deck, to be read and to pick from: at a Fix and what else is worked on them, taken out at the cart, and in
// the deck's drawer. Every one is read where it lies, its words whole and never smaller than LISTED says: more of them
// than the page holds scroll. Cards alike stand once, as a pile with how many. The one pointed at stands large in one
// place beside the list and over none of it (`Beside`): at a fix as it is and as it becomes, what changes marked. What a
// press does is the page's: it brings the card up with what it takes (closer.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { cardPage } from "../../../packages/shell/src/wiki/pages.ts";
import { CardBarred } from "./barred.tsx";
import { CLOSER } from "./closer-names.ts";
import { BARE, Cards } from "./closer.tsx";
import type { Size } from "./shop.tsx";
import { askew, lineFor, oneLine, tallIn } from "./stickers.ts";

/** A card of a list and the least its words are drawn at, px of the page's design: 15 on a desk (the owner, 2026-12-23), a phone's floor on a phone. Two stand side by side in the shell's drawer. */
export const LISTED = { desk: { w: 156, h: 236, words: 15, gap: 12 }, phone: { w: 132, h: 188, words: 12, gap: 6 } } as const;
/** What shows of the cards under the top one of a pile, all of them together. */
const PILE = 14;

export type Listed = {
  readonly uid: number;
  /** As it stands in the list, what is new of it marked (`CardFace.was`). */
  readonly face: CardFace;
  /** As it is now, where the list shows what it becomes. */
  readonly now?: CardFace;
  /** The name a press brings it up by (closer.tsx `CLOSER.at`); none on a list that is only read. */
  readonly at?: string;
  /** Its held explanation, where that is more than its own name and words. */
  readonly tip?: TipWords;
};

/** What two cards alike share: every word and number of them, as they are and as they become. */
const likeOf = (c: Listed): string => JSON.stringify([c.face, c.now].map((f) => f && [f.id, f.tier, f.title, f.text, f.cost]));

/** The list's piles, each in the place of its first card. */
export function pilesOf(cards: readonly Listed[]): readonly (readonly Listed[])[] {
  const piles = new Map<string, Listed[]>();
  for (const c of cards) {
    const its = piles.get(likeOf(c));
    if (its === undefined) piles.set(likeOf(c), [c]);
    else its.push(c);
  }
  return [...piles.values()];
}

type Shape = (typeof LISTED)["desk" | "phone"];

/** A card with its words whole, in a list or on a phone's shelf. The dearer the taller, all of a row on one foot and with their names on one line (stickers.ts). */
export function ListFace(props: { readonly face: CardFace; readonly zone: string; readonly at: Shape }) {
  const { face, at } = props, h = tallIn(at.h, face.cost);
  return (
    <CardBarred face={face} w={at.w}>
      <span {...oneLine(lineFor(at.w, at.words), { display: "flow-root", width: at.w, height: at.h })}>
        <Card face={face} w={at.w} h={h} zone={props.zone} kindWord={false} pick style={{ marginTop: at.h - h, "--askew": `${askew(face.uid)}deg` } as CSSProperties} />
      </span>
    </CardBarred>
  );
}

/** A card under the top one of a pile: what shows of it can be pressed, and says what the top one says. */
function Edge(props: { readonly at: string; readonly name: string; readonly says: TipWords; readonly onLook: (name: string) => void; readonly style: CSSProperties }) {
  const tip = useTip(props.says, { hovers: false });
  return (
    <UiButton control={CLOSER.at(props.at)} label={props.name} tip={tip} attrs={{ tabIndex: "-1" }} onClick={() => props.onLook(props.at)} style={{ ...BARE, position: "absolute", bottom: 0, minWidth: 0, minHeight: 0, ...props.style }}>
      {null}
    </UiButton>
  );
}

/** The one or more cards alike. Each of a pile can be pressed: the top one on its face, the ones under it on their edge. */
function Pile(props: { readonly cards: readonly Listed[]; readonly zone: string; readonly at: Shape; readonly onShow: (uid: number) => void; readonly onLook: ((name: string) => void) | undefined }) {
  const { cards, at, onLook } = props;
  const c = cards[0]!, n = cards.length, step = n === 1 ? 0 : Math.min(6, PILE / (n - 1));
  // What it says stands beside the list: held, it opens as everywhere.
  const says = c.tip ?? { title: c.face.title, line: c.face.text };
  const tip = useTip(says, { hovers: false, page: cardPage(c.face), ...(onLook === undefined && at === LISTED.desk ? { acts: false } : {}) });
  const show = () => props.onShow(c.uid);
  const face = <ListFace face={c.face} zone={props.zone} at={at} />;
  const name = `${c.face.title}${c.face.upgraded ? "+" : ""}`;
  return (
    <div data-pile={cards.map((x) => x.uid).join(" ")} onPointerEnter={(e) => e.pointerType === "mouse" && show()} onFocus={show} style={{ position: "relative", flex: "none", width: at.w + PILE, height: at.h }}>
      {cards.slice(1).map((_, i) => (
        <span key={i} aria-hidden="true" style={{ position: "absolute", left: step * (i + 1), bottom: 0, width: at.w, height: at.h * 0.9 - 3 * i, zIndex: -i - 1, boxSizing: "border-box", background: "var(--card)", border: "2px solid var(--ink)", borderRadius: 8 }} />
      ))}
      {c.at === undefined || onLook === undefined ? (
        <span {...tip} role="img" aria-label={name} onClick={show} style={{ display: "block", width: at.w }}>
          {face}
        </span>
      ) : (
        cards.map((k, i) =>
          i === 0 ? (
            <UiButton key={k.uid} control={CLOSER.at(k.at!)} label={name} tip={tip} onClick={() => onLook(k.at!)} style={{ ...BARE, display: "block", minWidth: 0, minHeight: 0, textTransform: "none" }}>
              {face}
            </UiButton>
          ) : (
            <Edge key={k.uid} at={k.at!} name={name} says={says} onLook={onLook} style={{ left: at.w + step * (i - 1), width: step, height: at.h * 0.85 }} />
          ),
        )
      )}
      {/* Over its picture's corner: its words and its number are under that. */}
      {n > 1 && (
        <span data-copies={n} aria-label={`${n} of them`} role="img" className="display" style={{ position: "absolute", right: 0, top: at.h - tallIn(at.h, c.face.cost) - 6, padding: "3px 8px 2px", background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--paper)", borderRadius: 6, fontSize: at === LISTED.phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1, pointerEvents: "none" }}>
          ×{n}
        </span>
      )}
    </div>
  );
}

/** The piles in rows, scrolling where the page is short of room for them. */
function Rows(props: { readonly piles: readonly (readonly Listed[])[]; readonly zone: string; readonly at: Shape; readonly onShow: (uid: number) => void; readonly onLook: ((name: string) => void) | undefined; readonly style?: CSSProperties }) {
  const { at } = props;
  return (
    <div className="row" data-zone={props.zone} style={{ position: "relative", isolation: "isolate", flexWrap: "wrap", gap: `${at.gap + 6}px ${at.gap}px`, justifyContent: "safe center", alignContent: "flex-start", padding: "4px 0 12px", ...props.style }}>
      {props.piles.map((cards) => (
        <Pile key={cards[0]!.uid} cards={cards} zone={props.zone} at={at} onShow={props.onShow} onLook={props.onLook} />
      ))}
    </div>
  );
}

/** The card pointed at, large: beside it what it becomes. It is read and not pressed, so what lies under a page's own things there still is. */
export function Large(props: { readonly card: Pick<Listed, "face" | "now">; readonly room: Size; readonly zone: string }) {
  const { face, now } = props.card;
  return (
    <div data-region="card-large" style={{ pointerEvents: "none" }}>
      <Cards cards={now === undefined ? [face] : [now, face]} room={props.room} zone={props.zone} arrow={props.room.w < 420 ? 18 : 28} />
    </div>
  );
}

/** How wide the place beside a list is on a desk's page: two cards at a fix, and one elsewhere. */
const beside = (room: number, two: boolean): number => Math.round(two ? Math.min(600, room * 0.46) : Math.min(300, room * 0.3));

/** A page's list, `room` large. On a phone nothing is pointed at: a press brings a card up over the page, large. */
export function CardList(props: { readonly cards: readonly Listed[]; readonly room: Size; readonly zone: string; readonly onLook?: (name: string) => void }) {
  const { cards, room } = props;
  const phone = useForm() === "phone", at = phone ? LISTED.phone : LISTED.desk;
  const [uid, setUid] = useState<number | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const shown = cards.find((c) => c.uid === uid) ?? cards[0];
  const w = beside(room.w, cards.some((c) => c.now !== undefined)), rows = <Rows piles={pilesOf(cards)} zone={props.zone} at={at} onShow={setUid} onLook={props.onLook} />;
  if (phone) return rows;
  return (
    <div data-region="card-list" style={{ flex: "1 1 0", minHeight: 0, width: room.w, display: "flex", alignItems: "stretch", justifyContent: "center", gap: 32 }}>
      <div style={{ position: "relative", flex: "1 1 0", minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div ref={list} style={{ minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
          {rows}
        </div>
        <ScrollMore list={list} name="card-list" bare />
      </div>
      <div style={{ flex: `0 0 ${w}px`, display: "flex", alignItems: "center", justifyContent: "center" }}>{shown !== undefined && <Large card={shown} room={{ w, h: room.h }} zone={props.zone} />}</div>
    </div>
  );
}

/** The same in the shell's drawer, which is as wide as two cards: the one pointed at stands on the page beside it. */
export function DrawerList(props: { readonly cards: readonly Listed[]; readonly zone: string; readonly room: Size; readonly style?: CSSProperties }): ReactNode {
  const at = useForm() === "phone" ? LISTED.phone : LISTED.desk;
  const [uid, setUid] = useState<number | null>(null);
  const [drawer, setDrawer] = useState<HTMLElement | null>(null);
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => setDrawer(el.current?.closest<HTMLElement>('[role="dialog"]') ?? null), []);
  const shown = props.cards.find((c) => c.uid === uid);
  return (
    <div ref={el} style={props.style}>
      <Rows piles={pilesOf(props.cards)} zone={props.zone} at={at} onShow={setUid} onLook={undefined} style={{ justifyContent: "flex-start", columnGap: 6 }} />
      {shown !== undefined && drawer !== null && createPortal(<div style={{ position: "absolute", right: "100%", top: 0, bottom: 0, marginRight: 20, display: "flex", alignItems: "center" }}><Large card={shown} room={props.room} zone={props.zone} /></div>, drawer)}
    </div>
  );
}
