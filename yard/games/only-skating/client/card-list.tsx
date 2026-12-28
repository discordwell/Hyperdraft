// Cards of her deck, to be read and to pick from: at a Fix and what else is worked on them, taken out at the cart, and in
// the deck's drawer. Every one is read where it lies, its words whole and never smaller than LISTED says: more of them
// than the page holds scroll. Cards alike stand once, as a pile with how many. The one pointed at stands large in one
// place beside the list and over none of it (`Beside`): at a fix as it is and as it becomes, what changes marked. What a
// press does is the page's: it brings the card up with what it takes (closer.tsx).

import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { wordsOf } from "../../../packages/shell/src/ui/card/faces.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { cardPage } from "../../../packages/shell/src/wiki/pages.ts";
import { CardBarred } from "./barred.tsx";
import { faceTitle } from "./card-plus.tsx";
import { CLOSER } from "./closer-names.ts";
import { BARE, Cards, largeIn } from "./closer.tsx";
import type { Size } from "./shop.tsx";
import { HandStamp, type Stamp } from "./line.tsx";
import { askew, lineFor, oneLine, roomier, tallIn } from "./stickers.ts";

/** A card of a list and the least its words are drawn at, px of the page's design: 15 (the owner, 2026-12-23), on a phone too, where a list may scroll and its words may not shrink. Five stand side by side on a phone; `low`: on one no higher than one row of those, they give of their pictures. `room`: the size the room for the words is reckoned by (`lineFor`), so that the longest rule there is stands in it at `words`. */
export const LISTED = { desk: { w: 156, h: 244, words: 15, room: 16, gap: 12 }, phone: { w: 131, h: 224, words: 15, room: 15, gap: 6 }, low: { w: 131, h: 190, words: 15, room: 15, gap: 6 } } as const;
/** The least room a list on a phone has for a whole row of `LISTED.phone`, a drawer's button for more of them included. */
const PHONE_ROW = 248;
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
  /** What lies on it as on one of her hand. */
  readonly stamp?: Stamp;
  /** What it becomes is what it is. Regression (played by thumb, 2026-12-28): Ollie+ beside what Razor Tail had made of her Ollie already, with nothing to say that the fix would be for nothing. */
  readonly same?: true;
};

/** What two cards alike share: every word and number of them, as they are and as they become. */
const likeOf = (c: Listed): string => JSON.stringify([...[c.face, c.now].map((f) => f && [f.id, f.tier, f.title, f.text, f.cost]), c.stamp?.glyph]);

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

type Shape = (typeof LISTED)[keyof typeof LISTED];

/** A card with its words whole, in a list or on a phone's shelf. The dearer the taller, all of a row on one foot and with their names on one line (stickers.ts). */
export function ListFace(props: { readonly face: CardFace; readonly zone: string; readonly at: Shape }) {
  const { face, at } = props, h = tallIn(at.h, face.cost), text = useTextFactor();
  return (
    <CardBarred face={face} w={at.w}>
      <span {...oneLine(roomier(lineFor(at.w, at.room), h, text), { display: "flow-root", width: at.w, height: at.h })}>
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
  const name = faceTitle(c.face);
  // What it says stands beside the list: held, it opens as everywhere.
  const says = c.tip ?? { title: name, line: `${wordsOf(c.face)}${c.stamp === undefined ? "" : ` ${c.stamp.line}`}` };
  const tip = useTip(says, { hovers: false, page: cardPage(c.face), ...(onLook === undefined && at === LISTED.desk ? { acts: false } : {}) });
  const show = () => props.onShow(c.uid);
  const face = (
    <>
      {c.same === true ? <span style={{ display: "block", opacity: 0.5 }}><ListFace face={c.face} zone={props.zone} at={at} /></span> : <ListFace face={c.face} zone={props.zone} at={at} />}
      {c.same === true && <span data-same="" className="display" style={{ position: "absolute", left: at.w / 2, bottom: 12, translate: "-50% 0", padding: "3px 10px 2px", background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--paper)", borderRadius: 6, fontSize: "var(--fs-sm)", whiteSpace: "nowrap" }}>NO CHANGE</span>}
      {c.stamp !== undefined && <HandStamp stamp={c.stamp} left={-2} top={at.h - tallIn(at.h, c.face.cost) + 4} />}
    </>
  );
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
        <span data-copies={n} aria-label={`${n} of them`} role="img" className="display" style={{ position: "absolute", right: 0, top: at.h - tallIn(at.h, c.face.cost) - 6, padding: "3px 8px 2px", background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--paper)", borderRadius: 6, fontSize: at === LISTED.desk ? "var(--fs-lg)" : "var(--fs-md)", lineHeight: 1, pointerEvents: "none" }}>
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
      <Cards cards={now === undefined ? [face] : [now, face]} room={props.room} zone={props.zone} arrow={ARROW(props.room)} />
    </div>
  );
}

/** The same place before any is pointed at: as large as the card that will stand in it, and empty. Regression (played by somebody new, 2026-12-24): the list's first card stood there, and was read as the one chosen. */
function LargePlace(props: { readonly two: boolean; readonly room: Size }) {
  const { w, h } = largeIn(props.room, props.two ? 2 : 1, ARROW(props.room));
  return <span aria-hidden="true" data-region="card-large-place" style={{ boxSizing: "border-box", width: w, height: h, border: "var(--stroke) dashed var(--line)", borderRadius: 8, opacity: 0.6 }} />;
}
const ARROW = (room: Size): number => (room.w < 420 ? 18 : 28);

/** How wide the place beside a list is on a desk's page: two cards at a fix, and one elsewhere. */
const beside = (room: number, two: boolean): number => Math.round(two ? Math.min(600, room * 0.46) : Math.min(300, room * 0.3));

/**
 * A page's list or a drawer's, `room` large; `tail`: so much of the room's foot at the right is the way on's (way-on.tsx), and
 * the large card stands over it (played by mouse, 2026-12-28: BACK lay on its last word). On a phone nothing is pointed at: a press brings a card up over the page, large. */
export function CardList(props: { readonly cards: readonly Listed[]; readonly room: Size; readonly zone: string; readonly tail?: number; readonly onLook?: (name: string) => void }) {
  const { cards, room, tail = 0 } = props;
  const phone = useForm() === "phone", at = !phone ? LISTED.desk : room.h < PHONE_ROW ? LISTED.low : LISTED.phone;
  const [uid, setUid] = useState<number | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const shown = cards.find((c) => c.uid === uid), two = cards.some((c) => c.now !== undefined);
  const w = beside(room.w, two), high = { w, h: room.h - tail }, rows = <Rows piles={pilesOf(cards)} zone={props.zone} at={at} onShow={setUid} onLook={props.onLook} />;
  if (phone) return rows;
  return (
    <div data-region="card-list" style={{ flex: "1 1 0", minHeight: 0, width: room.w, display: "flex", alignItems: "stretch", justifyContent: "center", gap: APART }}>
      <div style={{ position: "relative", flex: "1 1 0", minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div ref={list} style={{ minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
          {rows}
        </div>
        <ScrollMore list={list} name="card-list" bare />
      </div>
      <div style={{ flex: `0 0 ${w}px`, boxSizing: "border-box", paddingBottom: tail, display: "flex", alignItems: "center", justifyContent: "center" }}>{shown === undefined ? <LargePlace two={two} room={high} /> : <Large card={shown} room={high} zone={props.zone} />}</div>
    </div>
  );
}

/** The room of a list's rows: from one card to the next each way, and what lies over and under them. */
const ACROSS = (at: Shape): number => at.w + PILE + at.gap, DOWN = (at: Shape): number => at.h + at.gap + 6, ROWS_PAD = 16;
/** Between the list and the place beside it, how wide that is in a drawer, and what a browser may take for the bar the list scrolls by. */
const APART = 32, IN_DRAWER = 300, SCROLLBAR = 16;

/** How wide a drawer's list of `n` piles is in the `room` there is for it: as many side by side as have them all in sight, no fewer than two and no more than fit. */
export function drawerListW(n: number, room: Size, phone: boolean): number {
  const at = phone ? LISTED.phone : LISTED.desk, more = phone ? SCROLLBAR : SCROLLBAR + APART + IN_DRAWER;
  const most = Math.max(1, Math.floor((room.w - more + at.gap) / ACROSS(at))), high = Math.max(1, Math.floor((room.h - ROWS_PAD + at.gap + 6) / DOWN(at)));
  return Math.min(most, Math.max(2, Math.ceil(n / high))) * ACROSS(at) - at.gap + more;
}
