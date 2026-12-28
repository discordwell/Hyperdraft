// A list of cards and its fixed place in one, for whatever page shows cards or has one chosen: the deck, a pile, a card to
// make better, copy, sell or take out. As asked for every game, 2026-12-23: "All cards are read at once, without pointing:
// words whole, 15 px or more, equal cards once with their count. It may scroll; it may not shrink." and "Pointing at one
// shows it large in a fixed place beside the list, never over the others; at an upgrade today's card and tomorrow's stand
// there side by side, with what changes marked."
//
// Where something is done to a card (`act`), a press on one, or Enter, only picks it: it stays in its place while the
// pointer crosses others, and the button by it does the deed. Where cards are only looked at, a press holds one large.
// On a phone each is a line (CardLine.tsx) and a tap shows it large beside them.
//
// It takes the room it is given: all that is left of a column, or the whole of a drawer that stands wide (game.ts
// `Views.wide`). `over` stands over the list, `under` under the button.

import type { CSSProperties, FocusEvent, MouseEvent, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useDesignBox, useForm } from "../app/box.ts";
import { useStore } from "../app/context.tsx";
import type { ActionKey, CardFace, Size } from "../game.ts";
import { type Gesture, sel } from "../page.ts";
import { PHONE } from "../theme/css.ts";
import { cardPage } from "../wiki/pages.ts";
import { ActionButton, UiButton } from "./Button.tsx";
import { CardLine, LINE, Many } from "./CardLine.tsx";
import type { ListLay, ListSizes } from "./CardList.tsx";
import { CardList, LISTED, LISTED_WORDS, PartHead, listArrows, listLay, startsPart, usePutBack } from "./CardList.tsx";
import { Card, saidText } from "./card/Card.tsx";
import { wordsOf } from "./card/faces.ts";
import { titleOf } from "./card/name.ts";
import { swallowAgain } from "./click.ts";
import { useEscape } from "./escape.ts";
import { ScrollBack, ScrollMore } from "./ScrollMore.tsx";
import { useTextPx } from "./text-px.ts";
import { TAP_WHOLE, against, useThing, useTip } from "./Tip.tsx";

/** A card of a list. */
export type ListedCard = {
  /** The card as it is now: what the list shows. */
  readonly face: CardFace;
  /** How many of it there are, where whoever lists them has counted. */
  readonly n?: number;
  /** The action that does the page's deed to it, or null where it can't be done to this one. */
  readonly takes?: ActionKey | null;
  /** The card it would be: beside the list the two stand side by side, what is new marked. */
  readonly becomes?: CardFace | undefined;
  /** What is said of this one under the large card, where that is not the same for all (`Act.says`). */
  readonly says?: ReactNode;
  /** What the button says for this one, where that is not the same for all. */
  readonly word?: ReactNode;
  /** Why it can't be done to this one. */
  readonly why?: string | null | undefined;
  /** The part of the list it stands in, by the word over it: the cards of a part come one after another, those of none first. */
  readonly part?: string;
};

/** What the page does to the card picked: the button's word, what comes of it, and the button's name (page.ts `data-control`). */
export type Act = { readonly word: ReactNode; readonly title: string; readonly says?: ReactNode; readonly control?: string; readonly onPressed?: (card: ListedCard) => void };

/** The controls of a list: a card that can be picked, one that is only read, and the button by the large one. */
export const LISTS = { pick: (uid: number): string => `pick-out:${uid}`, reads: "read-out:", act: "list-act" } as const;
/**
 * What a hand does for a deed done to a card of a list the page itself holds (page.ts `Gesture`), `uid` the first of equal ones and `key` its action: the card pressed,
 * then the button beside the list. Two presses in turn and no `via`: a pick opens nothing, so there is no way back to hold it to.
 */
export const pickThen = (uid: number, key: string): Gesture => ({ kind: "steps", steps: [sel.control(LISTS.pick(uid)), sel.action(key)].map((at) => ({ kind: "click", at })) });

/** All that is seen of a listed card: two that are drawn alike, and come to the same, are equal. */
const alike = (c: ListedCard): string => {
  const drawn = (f: CardFace | undefined) => (f === undefined ? null : { ...f, uid: 0 });
  return JSON.stringify([drawn(c.face), drawn(c.becomes), c.takes == null, c.why ?? null, c.part ?? null, ...[c.says, c.word].map((s) => (typeof s === "string" ? s : null))]);
};
/** Equal cards once with their count, in the place of the first, by `copy`: what equal ones share. */
export function onceEach(cards: readonly ListedCard[], copy: (c: ListedCard) => string = alike): readonly ListedCard[] {
  const each = new Map<string, ListedCard>();
  for (const c of cards) {
    const its = copy(c), first = each.get(its);
    each.set(its, first === undefined ? c : { ...first, n: (first.n ?? 1) + (c.n ?? 1) });
  }
  return [...each.values()];
}

/** On a phone: between the lines and the large card, between two large ones, and how wide one is. */
const HAND = { gap: 10, between: 24, large: { least: 100, most: 200 } } as const;
/** Between what stands over one another in the column beside the list, and over the list. */
const GAP = 14;
/** What is said under the large card: how high a line is, and how wide a letter at the most, on the whole. */
const SAYS = { line: 21, letter: 8 } as const;
/** How much taller than its width a listed card may come to be, for one whose words stand whole in it at no size that is read. */
const TALLEST = 1.9;

/**
 * How a list and its place lie in `room` on a desk, `rest` px of its height taken under the large card: as many to a row as
 * `listLay` gives, the large ones as large as those leave them room for, and no listed card so large that the one beside the list is no larger.
 */
export function besideLay(room: Size, z: ListSizes, beside: 1 | 2, rest: number): ListLay {
  const h = Math.max(0, room.h - rest), { perRow } = listLay({ w: room.w, h: h + z.apart.y }, z, beside);
  const between = (beside - 1) * z.between, across = room.w - z.aside - 2 * (z.ends ?? 0) + z.apart.x;
  const large = Math.max(z.large.least, Math.min(z.large.most, Math.floor(h / z.tall), Math.floor((across - perRow * (z.listed.least + z.apart.x) - between) / beside)));
  const side = beside * large + between, w = Math.min(z.listed.most, Math.floor(large / 1.12), Math.floor((across - side) / perRow) - z.apart.x);
  return { card: { w, h: Math.round(w * z.tall) }, perRow, large: { w: large, h: Math.round(large * z.tall) }, side };
}

/** The large card's size beside a phone's lines. */
export function besideLines(room: Size, tall: number, beside: 1 | 2): Size {
  const between = (beside - 1) * HAND.between;
  const w = Math.max(HAND.large.least, Math.min(HAND.large.most, Math.floor(room.h / tall), Math.floor((room.w - LINE.least - HAND.gap - between) / beside)));
  return { w, h: Math.round(w * tall) };
}

type Room = Size & { readonly over: number; readonly rest: number };
/** The room the page gives the list, and what stands over it and under the large card, as they are laid; before that, a share of the page. */
function useRoom() {
  const page = useDesignBox()?.size ?? { w: 1280, h: 800 };
  const box = useRef<HTMLDivElement>(null), over = useRef<HTMLDivElement>(null), rest = useRef<HTMLDivElement>(null);
  const [laid, setLaid] = useState<Room | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (el === null || el.clientWidth === 0 || el.clientHeight === 0) return;
    const now = { w: el.clientWidth, h: el.clientHeight, over: over.current?.offsetHeight ?? 0, rest: rest.current?.offsetHeight ?? 0 };
    if (laid === null || laid.w !== now.w || laid.h !== now.h || laid.over !== now.over || laid.rest !== now.rest) setLaid(now);
  });
  return { box, over, rest, room: laid ?? { w: Math.round(page.w * 0.8), h: Math.round(page.h * 0.7), over: 0, rest: 0 } };
}

export type BesideProps = {
  /** Its cards, each by itself: equal ones are put together here (`copy`, else all that is seen of them). */
  readonly cards: readonly ListedCard[];
  readonly copy?: (c: ListedCard) => string;
  /** The zone they are drawn in (page.ts `data-card-zone`), and the list's name. */
  readonly zone: string;
  readonly act?: Act;
  readonly over?: ReactNode;
  readonly under?: ReactNode;
  /** The card picked, or held large, as the list opens. */
  readonly first?: number | null;
  /** The page's way back, where Escape is that. Absent: Escape and the other button put back the card picked, and are else the page's. */
  readonly onBack?: () => void;
  /** A card as the game draws its own, where that is more than the shell's face. */
  readonly draw?: (face: CardFace, at: DrawnAt) => ReactNode;
  readonly sizes?: ListSizes;
};
/** Where a card is drawn: its size, its zone, whether it is the large one, and whether it is picked in the list. */
export type DrawnAt = Size & { readonly zone: string; readonly large: boolean; readonly selected: boolean };

export function CardsBeside(props: BesideProps) {
  const { act, zone, sizes = LISTED } = props, { glyphs } = useStore().game;
  const phone = useForm() === "phone";
  const { box, over, rest, room } = useRoom();
  const cards = onceEach(props.cards, props.copy);
  const pair = cards.some((c) => c.becomes !== undefined), beside = pair ? 2 : 1;
  // A list whose cards' words stand whole at no size that is read has taller cards, all of them alike.
  const [tall, setTall] = useState(sizes.tall);
  const taller = tall >= TALLEST ? undefined : () => setTall((now) => (now === tall ? tall + 0.15 : now));
  const z = tall === sizes.tall ? sizes : { ...sizes, tall };

  // The card picked, or held by a press where the list only shows; and the one the pointer or the keys are on.
  const [picked, setPicked] = useState<number | null>(props.first ?? null), [pointed, setPointed] = useState<number | null>(null);
  const has = (uid: number | null) => (uid === null ? undefined : cards.find((c) => c.face.uid === uid));
  const large = has(picked) ?? has(pointed) ?? (act === undefined ? cards[0] : undefined) ?? null;
  const takes = has(picked)?.takes ?? null;

  // Picked by the keys, the button has them: what is next is there. Put back, the card has them again.
  const side = useRef<HTMLDivElement>(null), lines = useRef<HTMLDivElement>(null), byKeys = useRef(false);
  const button = () => box.current?.querySelector<HTMLElement>(`[data-list-act] button`) ?? null;
  useLayoutEffect(() => {
    if (!byKeys.current) return;
    byKeys.current = false;
    if (takes !== null) button()?.focus();
  }, [picked]);
  // After a deed done by the keys they go on to the card now in its place, where there is another to do.
  const next = useRef<number | null>(null), listing = cards.map((c) => `${c.face.uid} ${c.n ?? 1} ${c.takes == null}`).join();
  useLayoutEffect(() => {
    const left = [...(box.current?.querySelectorAll<HTMLElement>(`[data-control^="${LISTS.pick(0).slice(0, -1)}"]`) ?? [])];
    if (next.current !== null) left[Math.min(next.current, left.length - 1)]?.focus();
    next.current = null;
  }, [listing]);
  const done = () => {
    act?.onPressed?.(has(picked)!);
    setPicked(null);
    setPointed(null);
  };
  const putBack = () => {
    if (button() === document.activeElement) box.current?.querySelector<HTMLElement>(`[data-control="${LISTS.pick(picked!)}"]`)?.focus();
    setPointed(picked);
    setPicked(null);
  };
  usePutBack(act !== undefined && picked !== null && props.onBack === undefined, putBack);
  useEscape(() => props.onBack?.(), props.onBack !== undefined);
  // The keys come to another card: that one stands large, and the one picked is let go.
  const comes = (e: FocusEvent<HTMLElement>, uid: number) => {
    if (picked === null || picked === uid || !e.target.matches(":focus-visible")) return;
    setPicked(null);
    setPointed(uid);
  };

  const draw = props.draw ?? ((face: CardFace, at: DrawnAt) => {
    // The large one is a listed card grown whole, its words with it: what was read in the list is found again where it was.
    const by = at.large ? Math.max(1, at.w / z.listed.least) : 1;
    const card = <Card face={face} w={Math.round(at.w / by)} h={Math.round(at.h / by)} zone={at.zone} selected={at.selected} read pick={act !== undefined && !at.large} tips={at.large} kindWord={at.large} textLeast={LISTED_WORDS} wordsFirst {...(at.large ? {} : { onCut: taller, readAt: LISTED_WORDS })} />;
    return by === 1 ? card : <span style={{ display: "block", width: at.w / by, height: at.h / by, transformOrigin: "0 0", transform: `scale(${by})` }}>{card}</span>;
  });
  const listed = (c: ListedCard, at: Size | null) => {
    const { uid } = c.face, can = act !== undefined && c.takes != null, words = saidText(wordsOf(c.face), glyphs), said = [words, c.takes == null ? (c.why ?? "") : ""].join(" ").trim(), n = c.n ?? 1;
    return (
      <Listed
        key={uid}
        face={c.face}
        words={words}
        control={can ? LISTS.pick(uid) : `${LISTS.reads}${uid}`}
        label={`${can ? "Pick" : "Read"} ${titleOf(c.face)}${n > 1 ? `, ${n} of them` : ""}. ${said}`}
        selected={picked === uid}
        shown={large === c}
        out={act !== undefined && c.takes == null}
        line={at === null}
        onFocus={(e) => comes(e, uid)}
        onClick={(e) => {
          byKeys.current = e.detail === 0 && picked !== uid;
          setPicked(uid);
          setPointed(uid);
        }}
      >
        {at === null ? (
          <CardLine face={c.face} n={n} selected={large === c} says={c.takes == null ? c.why : c.says} />
        ) : (
          <>
            {draw(c.face, { ...at, zone, large: false, selected: act !== undefined && picked === uid })}
            {n > 1 && <span className="display" style={CHIP}><Many n={n} /></span>}
          </>
        )}
      </Listed>
    );
  };

  // The second of two quick presses on the button presses nothing of what comes after it.
  const once = (e: MouseEvent) => {
    if (e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
    else next.current = cards.filter((c) => c.takes != null).findIndex((c) => c.face.uid === picked);
  };
  const first = useTip({ title: act?.title ?? "", line: "Pick a card first." });
  const deed = act !== undefined && (
    <span data-list-act="" onClickCapture={once} style={{ display: "inline-flex", flex: "none", maxWidth: "100%" }}>
      <ActionButton pays actionKey={takes} {...(takes === null ? { tip: first } : {})} control={act.control ?? LISTS.act} onPressed={done} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 10, whiteSpace: "nowrap", ...(phone ? { minHeight: PHONE.tap, padding: "0 12px", fontSize: "var(--fs-md)" } : { minHeight: 48, minWidth: 160 }) }}>
        {(has(picked)?.word ?? act.word)}
      </ActionButton>
    </span>
  );
  const lay = phone ? null : besideLay({ w: room.w, h: room.h }, z, beside, room.rest === 0 ? 0 : room.rest + GAP);
  const size = lay?.large ?? besideLines(room, sizes.tall, beside);
  const place = (face: CardFace | undefined, is: "now" | "next") => (
    <span data-beside={is} {...(face === undefined ? { "aria-hidden": true } : {})} style={{ display: "block", flex: "none", boxSizing: "border-box", width: size.w, height: size.h, ...(face === undefined ? EMPTY : {}) }}>
      {face !== undefined && <Read face={face} words={saidText(wordsOf(face), glyphs)}>{draw(face, { ...size, zone: `${zone}-large`, large: true, selected: false })}</Read>}
    </span>
  );
  const wide = beside * size.w + (beside - 1) * (phone ? HAND.between : z.between);
  // What is said there has room for the longest of it, so that the button keeps its place whatever is said.
  const said = [act?.says, ...cards.flatMap((c) => [c.says, c.why])].filter((x) => x != null && x !== "");
  const px = useTextPx(), says = { line: Math.ceil(px(SAYS.line)), letter: px(SAYS.letter) };
  const saying = Math.max(0, ...said.map((x) => (typeof x === "string" ? Math.ceil((x.length * says.letter) / wide) : 1)));
  const name = `${zone}-list`;
  const attrs = { "data-region": name, "data-beside-list": "" }, rows = { "data-zone": zone, "data-glide": "" };
  return (
    <div ref={box} data-cards-beside={zone} className="row" style={{ flex: "1 1 0", alignSelf: "stretch", width: "100%", height: "100%", minHeight: 0, minWidth: 0, flexWrap: "nowrap", alignItems: "stretch", justifyContent: "center", gap: phone ? HAND.gap : z.aside }}>
      <div className="col" style={{ flex: phone ? "1 1 0" : "none", minWidth: 0, minHeight: 0, alignItems: phone ? "stretch" : "center", justifyContent: phone ? "flex-start" : "center", gap: phone ? 6 : GAP }}>
        {phone ? (
          (props.over !== undefined || deed !== false || props.under !== undefined) && (
            <div className="row" data-beside-side="" style={{ flex: "none", flexWrap: "nowrap", alignItems: "center", justifyContent: "flex-end", gap: PHONE.gap }}>
              <div style={{ flex: "1 1 0", minWidth: 0 }}>
                {props.over}
                {/* Beside a pair the lines are narrow, and the two cards say what comes of it. */}
                {act?.says !== undefined && !pair && <span style={{ display: "block", fontSize: px(13), lineHeight: 1.2, opacity: 0.85 }}>{act.says}</span>}
              </div>
              {deed}
              {props.under}
            </div>
          )
        ) : (
          props.over !== undefined && <div ref={over} style={{ flex: "none" }}>{props.over}</div>
        )}
        {cards.length === 0 && <p style={{ margin: 0 }}>No cards.</p>}
        {lay !== null ? (
          <CardList items={cards} keyOf={(c) => String(c.face.uid)} draw={(c) => listed(c, lay.card)} lay={lay} sizes={z} tall={room.h - (room.over === 0 ? 0 : room.over + GAP)} name={name} point={(c) => setPointed(c?.face.uid ?? null)} rests={act !== undefined} attrs={attrs} rows={rows} part={(c) => c.part} />
        ) : (
          <div className="col" style={{ position: "relative", flex: "0 1 auto", minHeight: 0 }}>
            <div ref={lines} {...attrs} {...rows} onKeyDown={listArrows} style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${LINE.least}px, 1fr))`, gridAutoRows: "max-content", gap: 6, padding: 4, overflowY: "auto", minHeight: 0 }}>
              {cards.map((c, i) => [startsPart(c.part, cards[i - 1]?.part) && <PartHead key={`part ${c.part}`} says={c.part!} />, listed(c, null)])}
            </div>
            <ScrollMore list={lines} name={name} bare wayUp />
            {/* The way up at the right, beside the way down, and over the end of the last line (a player on a phone, 2026-12-27: one round button led down, and none up again). */}
            <ScrollBack list={lines} pieces="[data-card-line]" style={{ position: "absolute", right: 8, bottom: 2, zIndex: 2 }} />
          </div>
        )}
      </div>
      {cards.length > 0 && (
        <div ref={side} className="col" style={{ flex: "none", width: wide, minHeight: 0, alignItems: "center", justifyContent: "center", gap: GAP }}>
          <div className="row" data-beside-place="" style={{ flex: "none", flexWrap: "nowrap", alignItems: "center", gap: 0, justifyContent: "space-between", alignSelf: "stretch" }}>
            {place(large?.face, "now")}
            {pair && <To w={phone ? HAND.between : z.between} />}
            {pair && place(large?.becomes === undefined ? undefined : against(large.face, [large.becomes])[0], "next")}
          </div>
          {!phone && (saying > 0 || deed !== false || props.under !== undefined) && (
            <div ref={rest} className="col" data-beside-side="" style={{ flex: "none", alignSelf: "stretch", alignItems: "center", gap: GAP }}>
              {saying > 0 && <span data-beside-says="" style={{ height: says.line * saying, lineHeight: `${says.line}px`, textAlign: "center", textWrap: "balance" }}>{large === null ? null : act !== undefined && large.takes == null ? large.why : (large.says ?? act?.says)}</span>}
              {deed}
              {props.under}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** A listed card's control: a press takes it up and does nothing else. `out`: one the deed can't be done to; `shown`: the one that stands large. */
function Listed(props: { readonly face: CardFace; readonly words: string; readonly control: string; readonly label: string; readonly selected: boolean; readonly shown: boolean; readonly out: boolean; readonly line: boolean; readonly onFocus: (e: FocusEvent<HTMLElement>) => void; readonly onClick: (e: MouseEvent) => void; readonly children: ReactNode }) {
  const { face } = props;
  // What explains it opens on a finger's hold or a right click alone: under the pointer it would lie over the others, and all it says stands on it.
  const tip = useTip({ title: titleOf(face), line: props.words }, { page: cardPage(face), hovers: false, focusOpens: false });
  return (
    <span onFocus={props.onFocus} style={{ display: props.line ? "block" : "flex" }}>
      <UiButton
        control={props.control}
        label={props.label}
        selected={props.selected}
        tip={tip}
        attrs={{ [TAP_WHOLE]: "", ...(props.line ? { "data-list-card": "" } : {}), ...(props.out ? { "data-stays-in": "" } : {}), ...(props.shown ? { "data-stands-large": "" } : {}) }}
        onClick={props.onClick}
        style={{ ...BARE, position: "relative", ...(props.line ? { display: "block", width: "100%", textAlign: "left" } : { display: "flex", borderRadius: 14, ...(props.shown ? SHOWN : {}) }), ...(props.out ? { opacity: 0.6 } : {}) }}
      >
        {props.children}
      </UiButton>
    </span>
  );
}

/** A large card is a thing on the page: a click or a tap on it goes on to its page. All it says stands on it, so a pointer that crosses it opens nothing. */
function Read(props: { readonly face: CardFace; readonly words: string; readonly children: ReactNode }) {
  const thing = useThing(cardPage(props.face), { title: titleOf(props.face), line: props.words }, { hovers: false, focusOpens: false, focusable: false, acts: false });
  return <span {...thing} style={{ display: "block" }}>{props.children}</span>;
}

const BARE: CSSProperties = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" };
/** Round the listed card that stands large beside the list. */
const SHOWN: CSSProperties = { boxShadow: "0 0 0 3px color-mix(in srgb, var(--focus) 60%, transparent)" };
/** How many there are, over a listed card's lower corner. */
const CHIP: CSSProperties = { position: "absolute", right: -5, bottom: -9, padding: "1px 8px", borderRadius: 999, fontSize: 16, lineHeight: 1.25, background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--card)" };
/** Where a large card will stand: its outline and nothing in it, so that nothing moves as one comes. */
const EMPTY: CSSProperties = { border: "2px dashed color-mix(in srgb, var(--on-back) 34%, transparent)", borderRadius: 12 };

/** From today's card to tomorrow's. */
const To = (props: { readonly w: number }) => (
  <svg aria-hidden="true" width={props.w} height={props.w} viewBox="0 0 24 24" style={{ flex: "none" }}>
    <path d="M8 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
