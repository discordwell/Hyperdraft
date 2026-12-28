// A card in a list: made better, sold, taken out, a pile, the deck (2026-12-23, as asked: every card of a list is read
// without pointing at it). A list draws each card with all it says or it scrolls; it never draws one smaller, and never
// part of what one says. On a desk that is the card itself at `LISTED`; on a phone, and where a desk's page has no room
// for so many cards, a strip of its picture and its words.

import type { CSSProperties, ReactNode } from "react";
import type { CardView, Observation } from "../../../packages/core/src/index.ts";
import type { CardFace, Size } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { RarityCorner } from "../../../packages/shell/src/ui/card/rarity.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import type { TipProps, TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { plusesOf } from "../../../packages/shell/src/ui/card/name.ts";
import { Pluses, Still } from "./card.tsx";
import { lineW, wrap } from "./phone/rect.tsx";
import { useSaid } from "./phone/words.tsx";
import { blocksPinned } from "./pins.ts";
import { Blocks, cardFrame, voxel } from "./skin.tsx";
import { sharesOf } from "./reads.ts";
import type { Faced } from "./table.tsx";
import { faceOf } from "./table.tsx";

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

/** The least a card is drawn at in a desk's list: every card at every level says all it says here at the hand's size, under a picture. */
export const LISTED = { w: 160, h: 224 } as const satisfies Size;

/** The least a strip is tall, and wide with its words beside its picture; its picture's width, a phone's sizes of its name and its words, the one size of both on a desk, and the frame and room beside its words, in px. As asked (2026-12-24): 16 px on the glass at least on a desk, at 1280 by 720 too, where the page is drawn at 15/16. */
export const STRIP = { least: 64, wide: 240, pic: 54, name: 15, words: 15.5, desk: 17.1, round: 20 } as const;

/** A strip in a phone's one row, which is low (phone/views.tsx `LedgeTiles`): its picture's width, its name's size and the most its words stand at, two lines of them under the name. */
export const LOW = { pic: 44, name: 14, words: 14 } as const;

/** A strip's picture, beside its words or, `narrow`, under a phone's thumb over them. */
export const stripPic = (narrow: boolean): Size => (narrow ? { w: 44, h: 44 } : { w: STRIP.pic, h: STRIP.least });

/** The most a strip stands tall on a phone for a player who has the text larger than normal: a list there shows 160 px of itself at the least, and a card of it is seen whole. */
const PHONE_MOST = 150;
/** How much larger a phone's strip has its name and its words: as much as the player asks for, or as far as it stands no taller than that, or than at the normal size. */
function stripBy(name: string, says: readonly Say[], narrow: boolean, larger: number): number {
  const text = says.map((s) => s.words).join(""), inner = narrow ? NARROW - 2 * 3 - 2 * 6 : STRIP.wide - STRIP.pic - STRIP.round;
  const tall = (by: number): number => {
    const words = 1.18 * STRIP.words * by * wrap(text, STRIP.words * by, inner).lines;
    const own = ownRow(name, by), line = 1.1 * 13 * by;
    return narrow ? (own ? line : 0) + Math.max(44, line * (own ? 1 : 2) + 4) + words + 6 : 1.1 * STRIP.name * by + words + 8;
  };
  return sharesOf(larger).find((by) => by === 1 || tall(by) <= Math.max(PHONE_MOST, tall(1)))!;
}

/** How wide a strip is in a phone's column (phone/pages.tsx `COL_W`). */
const NARROW = 148;
/**
 * Whether a name is longer than the room beside its picture there: it has the row over both, for it stands on one line on every card
 * (typefaces.ts). Regression (a player on a phone, 2026-12-28): "Spit on Your Hands++" ended at the paper's edge, half an "s" and no marks of its level.
 */
const ownRow = (name: string, by: number): boolean => lineW(name, 13 * by, "display") > NARROW - 44 - 2 * 6 - 2 * 3;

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
 * `says`: its words where a raise is on offer; `done`: it was raised here, and keeps the room it took. `goUp`: how many go up with it, beside its name and not beside its price, which it does not change. `narrow`: its words
 * under its picture and its name, for a phone's column; `low`: in a phone's one row, as tall as that is, its words at this size. `rarity`: with the corner of its rarity, where a list goes by that. `children`: what the list says of it under that.
 * `by`: how many times as large its name and its words stand, where the list reckons that (forge.tsx `onLedge`): else as many as the player has the text. One in a phone's one row has no room for more.
 */
export function Strip(props: { readonly card: CardView; readonly o: Observation; readonly says?: readonly Say[]; readonly done?: boolean; readonly goUp?: number; readonly alike?: number; readonly aside?: ReactNode; readonly rarity?: boolean; readonly dim?: boolean; readonly narrow?: boolean; readonly low?: number | undefined; readonly by?: number | undefined; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const { card: c, narrow = false, low, alike = 1 } = props, desk = useForm() !== "phone";
  const { face } = faceOf(c, c.uid as unknown as number, props.o);
  const says = props.says ?? changed(face, face), larger = useTextFactor(), name = `${c.name}${plusesOf(face)}`, by = low !== undefined ? 1 : (props.by ?? (desk ? larger : stripBy(name, says, narrow, larger)));
  const pic = low === undefined ? stripPic(narrow) : { w: LOW.pic, h: STRIP.least };
  const words = (
    // Its rules' words are marked as a card's own are (the shell's card/style.ts), bold where they have to be learned. None
    // opens as the pointer passes: at 1024 wide the words of "last foe" lay over three cards of the pack (2026-12-23). They open in the words a right click or a finger's hold keeps.
    <span className="card-text" data-words="rules" data-worded="" style={{ display: "grid", fontFamily: "var(--font-body)", fontWeight: 500, fontSize: low ?? (desk ? STRIP.desk : STRIP.words) * by, lineHeight: 1.18, ...(narrow ? { padding: "2px 6px 4px" } : {}) }}>
      {props.done === true && <span aria-hidden="true" style={{ gridArea: "1/1", visibility: "hidden" }}><Says says={says} /></span>}
      <span style={{ gridArea: "1/1" }}><Says says={says} done={props.done === true} /></span>
    </span>
  );
  const named = <span data-tile-name="">{c.name}<Pluses of={face} /></span>, own = narrow && ownRow(name, by);
  return (
    <span data-strip={c.card} data-tier={c.tier} style={{ display: "flex", flexDirection: narrow ? "column" : "row", width: "100%", height: "100%", minHeight: low === undefined ? STRIP.least : 0, boxSizing: "border-box", background: props.dim === true ? "color-mix(in srgb, var(--paper) 66%, var(--board))" : "var(--paper)", color: "var(--on-paper)", borderWidth: "var(--stroke)", borderStyle: "solid", borderColor: "var(--card-frame)", borderRadius: 8, overflow: "hidden", textAlign: "left", letterSpacing: "normal", ...cardFrame(c.tier), ...props.style }}>
      {own && <span className="display" data-own-row="" style={{ padding: "3px 6px 2px", fontSize: 13 * by, lineHeight: 1.1 }}>{named}</span>}
      <span style={{ display: "flex", flex: narrow ? "none" : "1 1 0", minWidth: 0 }}>
        <span style={{ position: "relative", flex: "none", width: pic.w, minHeight: low === undefined ? pic.h : 0, background: "var(--board)", overflow: "hidden" }}>
          <span style={{ display: "grid", placeItems: "center", height: pic.h, ...(props.dim === true ? { opacity: 0.6 } : {}) }}>
            <Still card={c.card} w={pic.w} h={pic.h} sign={<Glyph name={face.glyph ?? "card"} size={36} />} />
          </span>
          {/* The notches hang where a whole face has them, under its name; here from the picture's top. */}
          {props.rarity === true && <RarityCorner rarity={c.rarity} w={96} radius={0} words={false} />}
          {face.pinned !== undefined && <span style={{ position: "absolute", left: 6, top: -36 }}>{voxel.card?.pinned?.(face.pinned, 157)}</span>}
          <span style={{ position: "absolute", left: 0, right: 0, top: pic.h - 9 }}><Blocks n={blocksPinned(face.pinned)} w={Math.min(pic.w, 72)} h={pic.h} /></span>
        </span>
        <span className="col" style={{ flex: "1 1 0", minWidth: 0, justifyContent: "center", gap: 1, padding: narrow ? "2px 6px" : low === undefined ? "4px 8px" : "2px 8px" }}>
          <span className="display" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: narrow ? "1px 6px" : "0 8px", fontSize: (desk ? STRIP.desk : narrow ? 13 : low === undefined ? STRIP.name : LOW.name) * by, lineHeight: 1.1 }}>
            {!own && named}
            {(props.goUp ?? 1) > 1 && <span data-go-up={String(props.goUp)} aria-label={`all ${props.goUp}`}>×{props.goUp}</span>}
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
