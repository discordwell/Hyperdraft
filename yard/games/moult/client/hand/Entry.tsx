// A card of the hand as an entry of the page (pages/entry.tsx is the pen it is drawn by): the initial with its cost, its
// name, its miniature, its words on the ruled lines, and the penwork down its left. What she can play is painted. What
// she cannot is there in ink on the bare skin: the paint lies over the ink, and only it comes and goes. Pointed at, held
// or dragged a card is a slip cut out of the leaf, whole, whatever is written of it in the row.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { CardFace, CardMark } from "../../../../packages/shell/src/game.ts";
import type { Says } from "../../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../../packages/shell/src/page.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { useFontsIn } from "../../../../packages/shell/src/ui/fonts.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { RulesText, useFlying } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { setCardFace } from "../../../../packages/shell/src/ui/card/faces.ts";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { Named, Penwork, Slip, nameOf } from "../pages/entry.tsx";
import { INTO_HAND } from "../pages/times.ts";
import type { Form, Measure, SlipLaid } from "./lay.ts";
import { BESIDE_X, CLOSE_INITIAL, CLOSE_SUM, CLOSE_X, HEAD, LINE, NAME_PX, NAME_X, ROWS, UNDER_INITIAL, WORDS_X, closeName, footPx, longName, nameAt, nameNeeds, signAt, sumWide, wordsFrom, wrapped } from "./lay.ts";
import { forget, measure } from "./measure.ts";

const { initial, fillet } = MANNER.book;
const px = (n: number): string => `${Math.round(n * 10) / 10}px`;
const colourOf = (face: CardFace): string => initial[face.kind as keyof typeof initial] ?? INK.iron;

/** The measure as the fonts stand: another one each time some have come in, so that what is laid by it is laid again. */
export function useMeasure(): Measure {
  const fonts = useFontsIn();
  return useMemo(() => { forget(); return (...of) => measure(...of); }, [fonts]);
}

/** What it says, for the rule that lays it out. */
export const wordedOf = (face: CardFace) => ({ title: nameOf(face), text: face.text, was: face.was?.text });
/** What a card with no room for its words does first, and how much of it. A sign with no number tells her nothing, and beside a cost it can be taken for a gain. */
export function sumOf(face: CardFace): CardMark | undefined {
  const first = face.marks?.[0]?.[0];
  return first?.text === undefined ? undefined : first;
}
function Figure(props: { readonly of: CardMark; readonly size: number; readonly at: CSSProperties }) {
  const { of, size } = props;
  return <span className="h-figure" data-card-marks="" style={{ ...props.at, fontSize: px(size) }}>{of.glyph !== undefined && <Glyph name={of.glyph} size={signAt(size)} />}{of.text}</span>;
}

/** A picture in ink alone, and over it as it is painted. */
export function Mini(props: { readonly face: CardFace; readonly style: CSSProperties }) {
  const art = props.face.art ?? "", drawn = <Art artKey={art} w={300} h={200} fit="cover" style={{ objectPosition: "50% 6%" }} />;
  return (
    <span className="h-mini" style={props.style}>
      <span className="h-ink" aria-hidden="true">{drawn}</span>
      <span className="h-paint" data-kind={props.face.kind} data-rarity={props.face.rarity}>{drawn}</span>
    </span>
  );
}

/** The initial, `size` px square: its cost, or nothing for a card that has none. */
export function Letter(props: { readonly face: CardFace; readonly size: number; readonly says?: Says | null | undefined; readonly paint: boolean }) {
  const { cost, was } = props.face, turned = was?.cost !== undefined && was.cost !== cost;
  return (
    <span className="h-initial" {...(props.says == null ? {} : saysAttrs(props.says))} data-new={turned ? "" : undefined} aria-label={cost === null ? undefined : `costs ${cost}${props.paint ? "" : ", cannot be played now"}`} style={{ width: px(props.size), height: px(props.size), fontSize: px(props.size * 0.76) }}>
      <i className="m-initial h-ink" aria-hidden="true" data-n={cost ?? ""} />
      <i className="m-initial h-paint">{cost ?? ""}</i>
    </span>
  );
}

function Bar(props: { readonly face: CardFace; readonly top: number; readonly h: number; readonly left: number; readonly k: number }) {
  if (props.h < 34 * props.k) return null;
  const at = { left: px(props.left), top: px(props.top) }, bar = <Penwork h={props.h} k={props.k} colour={colourOf(props.face)} />;
  return <><span className="h-bar h-ink" aria-hidden="true" style={at}>{bar}</span><span className="h-bar h-paint" style={at}>{bar}</span></>;
}

type EntryProps = {
  readonly face: CardFace; readonly w: number; readonly h: number;
  readonly written: Form;
  /** She can play it now. */
  readonly paint: boolean;
  readonly says?: Says | null | undefined;
  /** It stands out of the page, to be given: its edge is cut. */
  readonly cut?: boolean;
  readonly measure: Measure;
};

/** Tells the page which card this is: what is held over it shows its upgrade, and what it says is read from its face. */
export function useCard(face: CardFace) {
  const el = useRef<HTMLSpanElement>(null), flying = useFlying(face.uid);
  useLayoutEffect(() => {
    const on = el.current!;
    setCardFace(on, face);
    return () => setCardFace(on, null);
  });
  return { ref: el, "data-card": face.title, "data-card-uid": face.uid, "data-kind": face.kind, "data-rarity": face.rarity, "data-upgraded": face.upgraded ? "true" : undefined, flying };
}

/** A card in its place in the row. */
export function Entry(props: EntryProps): ReactNode {
  const { face, w, h, written, measure: m } = props, { flying, ...card } = useCard(face), name = nameOf(face);
  const sum = sumOf(face), inside = written.form === "long" ? longIn(name, face, w, written, m) : written.form === "close" ? closeIn(name, face, w, h, written, m) : besideIn(name, sum, w, h, written.form === "rows" ? BESIDE.desk : h < 70 ? BESIDE.low : BESIDE.phone, m);
  return (
    <span {...card} className="h-entry" data-card-zone="hand" data-form={written.form} data-paint={props.paint ? "on" : "off"} data-cut={props.cut === true ? "" : undefined} style={{ width: w, height: h, ...(flying ? { visibility: "hidden" } : {}) }}>
      <span className="h-cut" style={{ height: px(inside.foot + 8) }}><Slip /></span>
      {inside.bar !== null && <Bar face={face} {...inside.bar} />}
      <Letter face={face} size={inside.initial} says={props.says} paint={props.paint} />
      {inside.figure !== null && sum !== undefined && <Figure of={sum} {...inside.figure} />}
      <b className="h-name" data-card-name="true" style={inside.name}><span><Named face={face} /></span></b>
      {inside.mini !== null && <Mini face={face} style={inside.mini} />}
      {inside.words !== null && <span className="h-words" data-words="rules" style={inside.words}><RulesText text={face.text} size={13} tips was={face.was?.text} /></span>}
    </span>
  );
}

type Inside = {
  readonly initial: number; readonly name: CSSProperties; readonly mini: CSSProperties | null; readonly words: CSSProperties | null;
  readonly bar: { readonly top: number; readonly h: number; readonly left: number; readonly k: number } | null;
  /** Where its sum stands, if it is written. */ readonly figure: { readonly at: CSSProperties; readonly size: number } | null;
  /** Where it ends. */ readonly foot: number;
};

function longIn(name: string, face: CardFace, w: number, { px: size, mini }: Extract<Form, { form: "long" }>, m: Measure): Inside {
  const wide = w - WORDS_X, top = (HEAD + mini) * LINE, foot = top + wrapped(face.text, size, wide, "book", m, face.was?.text).lines * LINE;
  return {
    initial: HEAD * LINE - 2, figure: null, foot,
    name: { left: NAME_X, width: w - NAME_X, top: 0, height: HEAD * LINE - 2, fontSize: px(longName(name, w, m).px) },
    mini: { left: WORDS_X, width: wide, top: HEAD * LINE + 5, height: mini * LINE - 8 },
    words: { left: WORDS_X, width: wide, top: top + 3, fontSize: px(size), lineHeight: px(LINE) },
    bar: { left: -8, top: HEAD * LINE - 2, h: foot - HEAD * LINE + 8, k: 0.74 },
  };
}

function closeIn(name: string, face: CardFace, w: number, h: number, { px: size, head, whole }: Extract<Form, { form: "close" }>, m: Measure): Inside {
  const initial = head.beside ? CLOSE_INITIAL : UNDER_INITIAL, left = head.beside ? BESIDE_X : CLOSE_X, wide = w - CLOSE_X, from = wordsFrom(head) * LINE, foot = h - 14, named = closeName(name, w, head, m);
  const under = from + (whole ? wrapped(face.text, size, wide, "book", m, face.was?.text).lines : 0) * LINE + (whole ? 9 : 6), drawn = foot - under >= 2 * LINE, end = drawn ? foot : under - 6;
  return {
    initial, foot: end + 6,
    // On three lines it is higher than the initial: it goes down over the words' first bare line, and not up into the frame.
    name: { left, width: w - left, fontSize: px(named.px), ...(head.beside ? { top: 0, height: Math.max(CLOSE_INITIAL, named.lines * named.px * 1.02) } : { top: HEAD * LINE + 1, lineHeight: px(LINE), alignItems: "flex-start" }) },
    words: whole ? { left: CLOSE_X, width: wide, top: from + 3, fontSize: px(size), lineHeight: px(LINE) } : null,
    figure: whole ? null : { at: { left: CLOSE_SUM.x, top: 0, height: initial, flexDirection: "column" }, size: CLOSE_SUM.px },
    mini: drawn ? { left: CLOSE_X, width: wide, top: under, height: foot - under } : null,
    bar: { left: -7, top: initial, h: end + 6 - initial, k: 0.46 },
  };
}

/** Where there is little height the sum stands beside the initial and the name under both; what is left under that is the miniature's, if it is enough to know it by. */
const BESIDE = {
  phone: { initial: 32, under: 3, sum: 19, name: [17, 16, 15, 14], lines: 2 },
  low: { initial: 22, under: 1, sum: 17, name: [15, 14], lines: 2 },
  desk: { initial: ROWS.top - 4, under: 4, sum: 20, name: NAME_PX, lines: ROWS.lines },
} as const;
function besideIn(name: string, sum: CardMark | undefined, w: number, h: number, by: (typeof BESIDE)[keyof typeof BESIDE], m: Measure): Inside {
  const { initial } = by, figure = [by.sum, 17, 16, 15].find((size) => sum === undefined || initial + 5 + sumWide(sum, size, false, m) <= w) ?? 14, of = nameAt(name, w, by.lines, by.name, m), top = initial + by.under, under = top + Math.max(2, of.lines) * of.px * 1.04;
  return {
    initial, foot: Math.max(h - 4, under), words: null, bar: null,
    figure: { at: { left: initial + 5, top: 0, height: initial }, size: figure },
    name: { left: 0, width: w, top, fontSize: px(of.px), lineHeight: 1.02, alignItems: "flex-start" },
    mini: h - under < 22 ? null : { left: 0, width: w, top: under + 3, height: h - under - 5 },
  };
}

/** The narrowest a phone's card stands in: its name on two lines, and its sum beside its initial. */
export function phoneNeeds(face: CardFace, h: number, measure: Measure): number {
  const by = h < 70 ? BESIDE.low : BESIDE.phone, sum = sumOf(face);
  return Math.max(nameNeeds(nameOf(face), by.name.at(-1)!, measure) + 1, Math.ceil(by.initial + 5 + (sum === undefined ? 0 : sumWide(sum, by.sum, false, measure))));
}

/** A card taken up: whole, on a piece of the leaf cut out by hand. */
export function EntrySlip(props: { readonly face: CardFace; readonly laid: SlipLaid; readonly paint: boolean; /** Its rules' words explain themselves to a mouse. */ readonly tips?: boolean; readonly foot?: ReactNode; /** Its foot is a word one can press. */ readonly press?: boolean; readonly zone?: string }): ReactNode {
  const { face, laid: l } = props, { flying: _, ...card } = useCard(face), { pad, inset: x } = l, wide = l.w - 2 * pad, words = l.close ? l.head : l.head + l.mini;
  return (
    <span {...card} className="h-entry h-slip" data-card-zone={props.zone ?? "peek"} data-paint={props.paint ? "on" : "off"} style={{ width: l.w, height: l.h }}>
      <Slip />
      <span style={{ position: "absolute", left: pad, top: pad, width: wide, height: l.h - 2 * pad }}>
        <Bar face={face} top={l.initial} {...(l.close ? { left: -7, h: l.head + l.mini + l.words + 3 - l.initial, k: 0.46 } : { left: -l.px * 0.42, h: l.head + l.mini + l.words - l.initial, k: l.px / 24 })} />
        <Letter face={face} size={l.initial} paint={props.paint} />
        <b className="h-name" data-card-name="true" style={{ left: l.initial + l.px * 0.5, right: 0, top: 0, height: Math.max(l.initial, l.head - l.px * 0.45), fontSize: px(l.name) }}><span><Named face={face} /></span></b>
        {l.mini > 0 && <Mini face={face} style={{ left: x, right: 0, top: l.close ? l.head + l.words + l.line * 0.35 : l.head, height: l.mini - l.line * 0.35 }} />}
        <span className="h-words" data-words="rules" style={{ left: x, right: 0, top: words, fontSize: px(l.px), lineHeight: px(l.line) }}><RulesText text={face.text} size={l.px} tips={props.tips === true} was={face.was?.text} /></span>
        {props.foot !== undefined && <span className="h-foot" data-region="waits" data-press={props.press === true ? "" : undefined} style={{ left: x, right: 0, bottom: 0, fontSize: px(footPx(l.px)), lineHeight: px(l.line) }}>{props.foot}</span>}
      </span>
    </span>
  );
}

/**
 * A picture as it was drawn before it was painted: its contour, which is darker than what is on both sides of it, however
 * dark the paint there is; and what is nearly black is washed in, thinly, so that a picture with little contour is one too.
 */
export const Inked = (): ReactNode => (
  <svg aria-hidden="true" width={0} height={0} style={{ position: "absolute" }}>
    <filter id="m-inked" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feFlood floodColor={INK.flake} result="skin" />
      <feMerge><feMergeNode in="skin" /><feMergeNode in="SourceGraphic" /></feMerge>
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .2 .3 .5 0 0" result="light" />
      <feGaussianBlur in="light" stdDeviation="2.4" />
      <feComposite in2="light" operator="arithmetic" k2={1} k3={-1} />
      <feColorMatrix values={`${IRON} 0 0 0 14 -.42`} result="line" />
      <feColorMatrix in="light" values={`${IRON} 0 0 0 -3 1.05`} result="wash" />
      <feMerge><feMergeNode in="wash" /><feMergeNode in="line" /></feMerge>
    </filter>
  </svg>
);
const IRON = "0 0 0 0 .165  0 0 0 0 .11  0 0 0 0 .075 ";

const kinds = (["attack", "skill", "habit", "junk"] as const).map((k) => `.h-entry[data-kind="${k}"] { --kind: ${initial[k]}; }`).join("\n");
/** How long the paint takes to come or go. */
const PAINTS_MS = 160;
/** A card that has come is written in: the pen goes over it from the left, and the paint follows it. Its penwork stands out so far at its left, and goes with it. */
const OUT = 14, over = (left: string): string => `inset(-24px ${left} -24px -${OUT}px)`, NONE = over(`calc(100% + ${OUT}px)`);
const WRITTEN = `@keyframes h-pen { from { clip-path: ${NONE}; } to { clip-path: ${over("-14px")}; } }
@keyframes h-brush { from { opacity: 0; } }
@keyframes h-knife { from { clip-path: ${over("-14px")}; } to { clip-path: ${NONE}; } }
[data-zone="hand"] .h-entry { animation: h-pen calc(${INTO_HAND.ms}ms * var(--pace, 1)) cubic-bezier(.4, .1, .6, 1) backwards; }
[data-zone="hand"] [data-paint="on"] .h-paint { animation: h-brush calc(${INTO_HAND.ms - 70}ms * var(--pace, 1)) calc(70ms * var(--pace, 1)) ease-in backwards; }
/* The fight is won: what is left of the hand loses its paint, and is scraped off the page from its end, the last card first. */
[data-region="fight"][data-over] [data-zone="hand"] { pointer-events: none; }
[data-region="fight"][data-over] [data-zone="hand"] .h-paint { animation: none; opacity: 0; }
[data-region="fight"][data-over] [data-zone="hand"] .h-entry { animation: h-knife calc(220ms * var(--pace, 1)) cubic-bezier(.5, 0, .7, 1) calc((120ms + 45ms * var(--after, 0)) * var(--pace, 1)) both; }
${Array.from({ length: 10 }, (_, i) => `[data-region="fight"][data-over] [data-zone="hand"] > [data-hand-card]:nth-last-of-type(${i + 1}) { --after: ${i}; }`).join("\n")}`;

export const HAND_CSS = `
${kinds}
.h-entry { position: relative; display: block; text-align: left; color: ${INK.iron}; }
.h-entry > *, .h-entry .h-bar, .h-entry .h-name, .h-entry .h-words, .h-entry .h-foot, .h-entry .h-mini, .h-entry .h-initial { position: absolute; }
.h-paint { transition: opacity ${PAINTS_MS}ms ease-out; }
[data-paint="off"] .h-paint { opacity: 0; }
${WRITTEN}
.h-initial { left: 0; top: 0; line-height: 1; }
.h-initial > .m-initial { position: absolute; inset: 0; box-shadow: inset 0 0 0 1.6px ${INK.iron}, inset 0 0 0 .07em var(--kind), inset 0 0 0 calc(.07em + 1.1px) ${INK.flake}; }
[data-rarity="uncommon"] > .h-initial > .h-paint, [data-rarity="uncommon"] .h-initial > .h-paint { box-shadow: inset 0 0 0 1.6px ${INK.iron}, inset 0 0 0 .07em var(--kind), inset 0 0 0 calc(.07em + 1.8px) ${fillet.gold}; }
[data-rarity="rare"] .h-initial > .h-paint { box-shadow: inset 0 0 0 1.6px ${INK.iron}, inset 0 0 0 .13em ${fillet.gold}, inset 0 0 0 calc(.13em + 1.2px) ${INK.iron}; }
.h-initial > .h-ink { background: none; color: ${INK.iron}; box-shadow: inset 0 0 0 1.6px ${INK.iron}; }
.h-initial > .h-ink::after { content: attr(data-n); }
.h-initial[data-new] > * { text-decoration: underline; text-decoration-thickness: 2.5px; }
.h-bar { pointer-events: none; }
.h-bar.h-ink [fill]:not([fill="none"]) { fill: ${INK.flake}; }
.h-bar.h-ink g + path { display: none; }
.h-name { display: flex; align-items: center; font-family: var(--font-display); font-weight: 700; line-height: 1.02; text-wrap: balance; }
/* Broken as they are counted (lay.ts wrapped): in Safari's engine "pretty" takes ten lines for what is six. */
.h-words { font-family: var(--font-body); font-weight: 500; }
.h-figure { display: flex; align-items: center; gap: 2px; font-family: var(--font-display); font-weight: 700; line-height: 1; white-space: nowrap; }
/* Its sign is painted or in ink as the card is. */
.h-figure [data-sign][data-sign] { display: inline; transition: opacity ${PAINTS_MS}ms ease-out; }
[data-paint="on"] .h-figure [data-sign="ink"], [data-paint="off"] .h-figure [data-sign="paint"] { opacity: 0; }
.h-mini { box-sizing: border-box; border: 1.5px solid ${INK.iron}; overflow: hidden; }
.h-mini > span { position: absolute; inset: 0; }
.h-mini > .h-ink { filter: url(#m-inked); }
.h-mini > .h-ink [data-art] { background: none !important; }
.h-foot { text-wrap: balance; font-family: var(--font-display); font-weight: 700; color: ${initial.attack}; }
.h-foot[data-press] { color: ${INK.iron}; line-height: 1.1 !important; border-bottom: 2px solid ${fillet.gold}; right: auto !important; box-sizing: border-box; }
/* The number that picks it, at the square's own lower corner, where nothing of any entry is written: over the entry it lay half under the picture's frame. */
[data-hand-key] { left: 12px !important; top: -22px !important; width: 20px !important; height: 20px !important; font-size: 16.6px !important; background: ${INK.flake} !important; color: ${INK.iron} !important; border: 1.4px solid ${INK.iron} !important; }
[data-hand-card]:has(.h-entry) [data-hand-key] { left: -12px !important; top: 24px !important; }
[data-hand-card]:has([data-form="long"]) [data-hand-key] { top: 32px !important; }
.h-cut { left: -9px; right: -9px; top: -8px; display: none; }
/* Whatever is off its lines is cut out of the leaf: one that stands out of the row, and one on its way. */
[data-cut] > .h-cut, [data-region="fx"] .h-cut { display: block; }
[data-form="phone"] > .h-cut, [data-form="rows"] > .h-cut { left: -6px; right: -6px; top: -5px; }
.h-cut > .m-slip.m-slip, .h-slip > .m-slip.m-slip { left: 0; top: 0; width: 100%; height: 100%; opacity: 1; }
[data-hand-card] { transition: opacity .1s; }
/* While a card is read its slip says why it cannot be played, and no tip does but that of a word of it. Out of sight, but there: one that opened in that moment with no size got no place, and stayed unseen for as long as the pointer rested on its thing (2026-12-23). */
:root:has([data-slip]):not(:has([data-slip] [data-tip]:hover)) #yard-tip:not([data-pinned]), [data-slip]:has([data-tip]:hover) > .tip { visibility: hidden !important; }
/* What it waits for stands on it too. */
[data-where-it-goes] { display: none !important; }
/* The keys' place is told by a gold line, and once its card is raised by that. */
[data-raised]:has([data-slip]) { outline: none !important; }
[data-hand-card]:has(.h-entry) > button { outline: none !important; translate: none; }
[data-hand-card]:has([data-fan]:focus-visible) .h-name { text-decoration: underline 3px ${fillet.gold}; text-underline-offset: 3px; }
`;
