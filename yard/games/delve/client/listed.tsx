// A card in a list: made better, sold, taken out, a pile, the deck (2026-12-23, as asked: every card of a list is read
// without pointing at it). A list draws each card with all it says or it scrolls; it never draws one smaller, and never
// part of what one says. On a desk that is the card itself at `LISTED`; on a phone, and where a desk's page has no room
// for so many cards, a strip of its picture and its words.

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardView, Observation } from "../../../packages/core/src/index.ts";
import type { CardFace, Size } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { RarityCorner } from "../../../packages/shell/src/ui/card/rarity.tsx";
import type { TipProps, TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { Pluses, Still } from "./card.tsx";
import { useSaid } from "./phone/words.tsx";
import { cardFrame, voxel } from "./skin.tsx";
import type { Faced } from "./table.tsx";
import { faceOf } from "./table.tsx";

/** On a listed card that is a control with no words of its own to hold: it says what the card does itself, so it has a label and no tooltip. */
export const LISTS = { "data-listed": "" } as const;

/** A kind of card in a list: the first of it, and every one of it there is. */
export type Each = { readonly card: CardView; readonly uids: readonly number[] };

/** A list's cards in their order, those that are the same card at the same level and say the same once. */
export function eachOnce(cards: readonly CardView[], o: Observation): readonly Each[] {
  const each = new Map<string, Each>();
  for (const card of cards) {
    const uid = card.uid as unknown as number, { first, text } = faceOf(card, uid, o).face, kind = [card.card, card.tier, first, text].join("|");
    const same = each.get(kind);
    each.set(kind, same === undefined ? { card, uids: [uid] } : { ...same, uids: [...same.uids, uid] });
  }
  return [...each.values()];
}

/** The handlers of a listed card: a finger's words as anywhere. Under a mouse it says them itself, so none open over the rest of the list as it passes, and a right click holds them. */
export function useListed(words: TipWords, page: string | null = null): TipProps {
  return useSaid(words, useForm() === "phone" ? { page } : { page, hovers: false });
}

/** The least a card is drawn at in a desk's list: every card at every level says all it says here at the hand's size, under a picture (test/face-room.test.tsx). */
export const LISTED = { w: 160, h: 224 } as const satisfies Size;

/** The least a strip is tall, and wide with its words beside its picture; its picture's width, its name's size and its words', and the frame and room beside its words, in px. */
export const STRIP = { least: 64, wide: 240, pic: 54, name: 15, words: 15.5, round: 20 } as const;

/** A strip's picture, beside its words or, `narrow`, under a phone's thumb over them. */
export const stripPic = (narrow: boolean): Size => (narrow ? { w: 44, h: 44 } : { w: STRIP.pic, h: STRIP.least });

/** What a card's face says: its first thing, and the rest. */
type Told = Pick<CardFace, "first" | "text">;
/** A run of a listed card's words: said today and after a raise, said today alone, or said after it alone; `strong`: of the first thing the card does. */
export type Say = { readonly words: string; readonly is: "both" | "today" | "raised"; readonly strong: boolean };

/** A word or a mark of a sentence, whether a space goes before it, and whether it is of the card's first thing. */
type Bit = { readonly bit: string; readonly spaced: boolean; readonly strong: boolean };
/** A face's words as one line: its first thing, and the rest on from it as a sentence goes on. */
function bitsOf({ first = "", text }: Told): readonly Bit[] {
  const rest = text.replaceAll("\n", " ");
  const on = first === "" || rest === "" ? " " : /^[a-z]/.test(rest) ? (first.startsWith("+") ? ": " : " ") : /^[A-Z]/.test(rest) ? ". " : ", ";
  const cut = (words: string, strong: boolean): Bit[] => [...words.matchAll(/(\s*)([.,:;]|[^\s.,:;]+)/g)].map((m) => ({ bit: m[2]!, spaced: m[1] !== "", strong }));
  return [...cut(first, true), ...cut(`${on}${rest}`, false)];
}

/** What a card says today, and after a raise, as one sentence: the words they share once, and where they part today's and then the raise's. */
export function changed(today: Told, raised: Told): readonly Say[] {
  const a = bitsOf(today), b = bitsOf(raised);
  // The longest run of words they share from each place on.
  const far = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) far[i]![j] = a[i]!.bit === b[j]!.bit ? far[i + 1]![j + 1]! + 1 : Math.max(far[i + 1]![j]!, far[i]![j + 1]!);
  const says: Say[] = [];
  const say = (is: Say["is"], { bit, spaced, strong }: Bit): void => {
    const last = says.at(-1), words = `${spaced && says.length > 0 ? " " : ""}${bit}`;
    if (last?.is === is && last.strong === strong) says[says.length - 1] = { ...last, words: last.words + words };
    else says.push({ words, is, strong });
  };
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i]!.bit === b[j]!.bit) say("both", b[j]!), i++, j++;
    else if (i < a.length && (j === b.length || far[i + 1]![j]! >= far[i]![j + 1]!)) say("today", a[i++]!);
    else say("raised", b[j++]!);
  }
  return says;
}

/** A listed card's words: as they are, or what a raise changes on them, a number or a word beside the one it becomes. `done`: raised already, so only what it says now. */
function Says(props: { readonly says: readonly Say[]; readonly done?: boolean }) {
  const says = props.done === true ? props.says.filter((s) => s.is !== "today") : props.says;
  return says.map(({ words, is, strong }, i) => {
    const terms = <Words text={words.trimStart()} way="mark" />, said = strong ? <b>{terms}</b> : terms, gap = /^\s/.test(words) ? " " : "";
    if (is === "both" || props.done === true) return <span key={i}>{gap}{said}</span>;
    const next = says[i + 1]?.is === "raised", after = says[i - 1]?.is === "today";
    if (is === "raised") return <span key={i}>{after ? <span aria-hidden="true">→</span> : gap}<mark className="card-new">{said}</mark></span>;
    return <span key={i}>{gap}{next ? said : <s style={{ opacity: 0.6 }}>{said}</s>}</span>;
  });
}

/**
 * A card as a strip, as wide as its place and as tall as its words: its picture in the frame of its metal, with the notches
 * of its level, its name, how many just like it there are or what else the list says of it (`aside`), and all it says.
 * `says`: its words where a raise is on offer; `done`: it was raised here, and keeps the room it took. `narrow`: its words
 * under its picture and its name, for a phone's column. `rarity`: with the corner of its rarity, where a list goes by that. `children`: what the list says of it under that.
 */
export function Strip(props: { readonly card: CardView; readonly o: Observation; readonly says?: readonly Say[]; readonly done?: boolean; readonly alike?: number; readonly aside?: ReactNode; readonly rarity?: boolean; readonly dim?: boolean; readonly narrow?: boolean; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const { card: c, narrow = false, alike = 1 } = props;
  const { face } = faceOf(c, c.uid as unknown as number, props.o);
  const says = props.says ?? changed(face, face), pic = stripPic(narrow);
  const words = (
    // Its rules' words are marked as a card's own are (the shell's card/style.ts), bold where they have to be learned. None
    // opens as the pointer passes: at 1024 wide the words of "last foe" lay over three cards of the pack (2026-12-23). They open in the words a right click or a finger's hold keeps.
    <span className="card-text" data-words="rules" data-worded="" style={{ display: "grid", fontFamily: "var(--font-body)", fontWeight: 500, fontSize: STRIP.words, lineHeight: 1.18, ...(narrow ? { padding: "2px 6px 4px" } : {}) }}>
      {props.done === true && <span aria-hidden="true" style={{ gridArea: "1/1", visibility: "hidden" }}><Says says={says} /></span>}
      <span style={{ gridArea: "1/1" }}><Says says={says} done={props.done === true} /></span>
    </span>
  );
  return (
    <span data-strip={c.card} data-tier={c.tier} style={{ display: "flex", flexDirection: narrow ? "column" : "row", width: "100%", height: "100%", minHeight: STRIP.least, boxSizing: "border-box", background: props.dim === true ? "color-mix(in srgb, var(--paper) 66%, var(--board))" : "var(--paper)", color: "var(--on-paper)", borderWidth: "var(--stroke)", borderStyle: "solid", borderColor: "var(--card-frame)", borderRadius: 8, overflow: "hidden", textAlign: "left", letterSpacing: "normal", ...cardFrame(c.tier), ...props.style }}>
      <span style={{ display: "flex", flex: narrow ? "none" : "1 1 0", minWidth: 0 }}>
        <span style={{ position: "relative", flex: "none", width: pic.w, minHeight: pic.h, background: "var(--board)", overflow: "hidden" }}>
          <span style={{ display: "grid", placeItems: "center", height: pic.h, ...(props.dim === true ? { opacity: 0.6 } : {}) }}>
            <Still card={c.card} w={pic.w} h={pic.h} sign={<Glyph name={face.glyph ?? "card"} size={36} />} />
          </span>
          {/* The notches hang where a whole face has them, under its name; here from the picture's top. */}
          {props.rarity === true && <RarityCorner rarity={c.rarity} w={96} radius={0} words={false} />}
          {face.pinned !== undefined && <span style={{ position: "absolute", left: 6, top: -36 }}>{voxel.card?.pinned?.(face.pinned, 157)}</span>}
        </span>
        <span className="col" style={{ flex: "1 1 0", minWidth: 0, justifyContent: "center", gap: 1, padding: narrow ? "2px 6px" : "4px 8px" }}>
          <span className="display" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: narrow ? "1px 6px" : "0 8px", fontSize: narrow ? 13 : STRIP.name, lineHeight: 1.1 }}>
            <span data-tile-name="">{c.name}<Pluses of={face} /></span>
            {(props.aside != null || alike > 1) && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, ...(narrow ? {} : { marginLeft: "auto" }) }}>
                {props.aside}
                {alike > 1 && <span data-alike={String(alike)} aria-label={`${alike} of them`}>×{alike}</span>}
              </span>
            )}
          </span>
          {!narrow && words}
          {props.children}
        </span>
      </span>
      {narrow && words}
    </span>
  );
}

/** A raised face that marks what it says anew, read against the card as it is. */
export const markedNew = (raised: Faced, is: Faced): Faced => ({ ...raised, face: { ...raised.face, was: { cost: null, text: is.face.text, ...(is.face.first === undefined ? {} : { first: is.face.first }) } } });

/** The least of a strip in sight, and out of it, at a list's foot for the strip to read as cut there, in px. */
const CUT = { shown: 24, hidden: 20 } as const;
/** How much shorter a list `room` tall stands, so that its foot cuts through one of the strips that lie from `top` to `foot` in it: 0 where it does, or where all of them are in sight. */
export function cutBy(strips: readonly { readonly top: number; readonly foot: number }[], room: number): number {
  const at = strips.findIndex((s) => s.foot > room);
  if (at < 0) return 0;
  const { top, foot } = strips[at]!, before = strips[at - 1];
  if (room - top >= CUT.shown) return Math.max(0, CUT.hidden - (foot - room));
  return before === undefined ? 0 : room - (before.foot - CUT.hidden);
}
/**
 * On a phone, where a list has no room for an arrow under it (the shell's `ScrollMore`), its foot cuts through a strip, so
 * it is seen to go on. Reported 2026-12-23 (a fight by finger): the forge's list and the pack's ended at a strip's edge,
 * and nothing said that more came. It goes on the box that scrolls, `box-sizing: border-box`.
 */
export function useCutFoot(): RefObject<HTMLDivElement | null> {
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = list.current;
    if (el === null || el.scrollTop > 0) return;
    el.style.borderBottom = "0 solid transparent";
    const box = el.getBoundingClientRect(), k = el.offsetHeight / (box.height || 1);
    const strips = [...el.querySelectorAll("[data-strip]")].map((c) => c.getBoundingClientRect()).map((r) => ({ top: (r.top - box.top) * k, foot: (r.bottom - box.top) * k }));
    el.style.borderBottomWidth = `${Math.round(cutBy(strips, el.clientHeight))}px`;
  });
  return list;
}
