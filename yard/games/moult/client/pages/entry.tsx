// An entry of the bestiary, which is what a card is on a page of this book: a painted initial, that is its cost in the
// colour of its kind, a bar of penwork growing out of it down the left, its name, its miniature, and its words. It has no
// frame. Taken up, it is a slip cut out of the leaf. Laid wide and low here, for entries that stand under one another.

import type { ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { setCardFace } from "../../../../packages/shell/src/ui/card/faces.ts";
import { CardWorksWith } from "../../../../packages/shell/src/ui/WorksWith.tsx";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { withArt } from "../pack.tsx";
import { Marked } from "./marked.tsx";

const { initial, fillet } = MANNER.book;

/** A leaf of ivy, its stalk at 0 0, that a bar or its barb ends in. */
export const IVY = "M0 0C-1 5 -5 6 -8 4C-11 8 -9 12 -5 13C-6 17 -3 20 0 23C3 20 6 17 5 13C9 12 11 8 8 4C5 6 1 5 0 0Z";
/** How far to the left of the bar's own line its cusps and its last leaf reach, and how wide the whole is, px. */
const OUT = 13, WIDE = 34;

/** The bar, `h` px high, of a kind's colour: a thin rule between two lines of ink, cusped where it is long, a leaf at its foot and a barb over it. */
export function Penwork(props: { readonly h: number; readonly colour: string; readonly k?: number }): ReactNode {
  const k = props.k ?? 1, h = props.h / k, foot = h - 30, cusps = Math.max(1, Math.round(foot / 150));
  const at = Array.from({ length: cusps }, (_, i) => ((i + 1) * foot) / (cusps + 1));
  const x = OUT, w = 5;
  return (
    <svg className="m-penwork" aria-hidden="true" width={WIDE * k} height={props.h} viewBox={`0 0 ${WIDE} ${h}`}>
      <g stroke={INK.iron} strokeWidth={1.3} strokeLinejoin="round" strokeLinecap="round">
        {at.map((y) => <path key={y} d={`M${x} ${y - 9}C${x - 3} ${y - 4} ${x - 7} ${y - 2} ${x - 11} ${y}C${x - 7} ${y + 2} ${x - 3} ${y + 4} ${x} ${y + 9}Z`} fill={fillet.gold} />)}
        <path d={`M${x} 0V${foot - 8}C${x} ${foot + 4} ${x + 4} ${foot + 9} ${x + 12} ${foot + 8}C${x + 8} ${foot + 5} ${x + w} ${foot} ${x + w} ${foot - 8}V0Z`} fill={props.colour} />
        <path d={`M${x} ${foot - 12}C${x - 6} ${foot - 8} ${x - 9} ${foot} ${x - 6} ${foot + 6}`} fill="none" />
        <circle cx={x - 5.4} cy={foot + 8} r={2.3} fill={props.colour} />
        <path d={IVY} transform={`translate(${x + 11} ${foot + 7}) rotate(-28) scale(.88)`} fill={fillet.gold} />
      </g>
      <path d={`M${x + 1.6 + w / 4} 3V${foot - 12}`} stroke={INK.flake} strokeWidth={1} fill="none" />
    </svg>
  );
}

/** The edge of a slip, cut by hand: a contour in hundredths of its size, not quite straight. */
const EDGE = [[0.4, 1.4], [23, 0.3], [51, 1.1], [78, 0.2], [99.7, 1], [99.4, 34], [99.9, 68], [99.5, 98.8], [71, 99.6], [44, 98.7], [18, 99.7], [0.2, 98.9], [0.6, 63], [0.1, 30]] as const;
const edge = `M${EDGE.map(([x, y]) => `${x} ${y}`).join("L")}Z`;
export const Slip = (): ReactNode => <svg className="m-slip" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d={edge} vectorEffect="non-scaling-stroke" /></svg>;

/** A thing not painted yet: its place in the field is bare skin, and on that is its contour in ink. */
export const Bare = (): ReactNode => (
  <svg aria-hidden="true" width={0} height={0} style={{ position: "absolute" }}>
    <filter id="m-bare" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feFlood floodColor={INK.flake} /><feComposite in2="SourceAlpha" operator="in" result="skin" />
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .2 .3 .5 0 0" result="light" />
      <feGaussianBlur in="light" stdDeviation="1.6" /><feComposite in2="light" operator="arithmetic" k2={1} k3={-1} />
      <feColorMatrix values={`${IRON} 0 0 0 12 -.42`} /><feComposite in2="SourceAlpha" operator="in" result="line" />
      <feColorMatrix in="light" values={`${IRON} 0 0 0 -3 .8`} /><feComposite in2="SourceAlpha" operator="in" result="wash" />
      <feMerge><feMergeNode in="skin" /><feMergeNode in="wash" /><feMergeNode in="line" /></feMerge>
    </filter>
  </svg>
);
const IRON = "0 0 0 0 .165  0 0 0 0 .11  0 0 0 0 .075 ";

/** The painted initial: what the card costs, in the colour of its kind, in a frame of gold where it is rare, a hair of gold where it is not common; a card with no cost has its colour alone. */
export const Initial = (props: { readonly cost: number | null }): ReactNode => <i className="m-initial">{props.cost ?? ""}</i>;

export const nameOf = (face: CardFace): string => `${face.title}${face.upgraded ? "+" : ""}`;
/**
 * The name as it is written on a card and in every list. The owner, 2026-12-24, for every game: "cards should show if they have an upgrade
 * or not. Little + next to the card title!" An exact wish, and it stays through later changes: the + has a colour of its own, goes with
 * the last word of the name and is never what a narrow place leaves out.
 */
export const Named = (props: { readonly face: CardFace }): ReactNode => <>{props.face.title}{props.face.upgraded && <i className="m-plus">+</i>}</>;
/** Larger than the name, for a hand of ten has names of 14 px; it gives back more width than that adds, and before itself, where the line is still being filled, so that no name takes another line for it (two of eight did). */
export const PLUS_CSS = `.m-plus { font-style: normal; font-weight: 700; font-size: 1.4em; line-height: 0; position: relative; left: .3em; margin-left: -.3em; color: ${INK.hornDark}; }`;

/**
 * What it costs now, where that is other than it was: marked as a changed word is, and first among its words. A cost that
 * was new in the initial alone went unseen (a player, 2026-12-23). Asked for on 2026-12-23: "Costs 0." and no more; with the
 * old cost struck beside it, it read as "Costs 10."
 */
export const Costs = ({ face }: { readonly face: CardFace }): ReactNode => (costsAnew(face) ? <><mark className="card-new">Costs {face.cost}.</mark>{" "}</> : null);
export const costsAnew = (face: CardFace): boolean => face.was !== undefined && face.was.cost !== face.cost;

/** How large its initial is, how high a line of its words, and how large its name is written, in the size of the words. */
export const INITIAL = 2.35, LINE = 1.17, TITLE = 1.36;

/** For what draws a card: so that what is held over it shows what it would be made better (packages/shell/src/ui/card/faces.ts). */
export function useFace(face: CardFace): RefObject<HTMLSpanElement | null> {
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const on = el.current!;
    setCardFace(on, face);
    return () => setCardFace(on, null);
  });
  return el;
}

/** `h`: how high it stands; `e`: how large its words are written, px; `k`: how large its penwork is drawn. */
export function EntryFace(props: { readonly face: CardFace; /** How many alike there are, where that is said. */ readonly n?: number; /** What is written in red under its words. */ readonly note?: string | null; readonly h: number; readonly e: number; readonly k: number; /** Where it stands, for what is told and heard of it. */ readonly zone?: string; /** It is what is said of one of the cards, and none of them itself. */ readonly said?: boolean }): ReactNode {
  const face = withArt(props.face), el = useFace(face);
  return (
    <span ref={el} className="m-entry" data-card={nameOf(face)} data-card-uid={face.uid} data-card-zone={props.zone ?? "reward"} data-pick={props.said === true ? undefined : ""} data-kind={face.kind} data-rarity={face.rarity} style={{ height: props.h }}>
      <Slip />
      <Initial cost={face.cost} />
      <span className="m-bar"><Penwork h={Math.max(0, props.h - INITIAL * props.e)} k={props.k} colour={initial[face.kind as keyof typeof initial] ?? INK.iron} /></span>
      <b className="m-entry-name"><span><Named face={face} /></span>{props.n !== undefined && props.n > 1 && <i data-less={props.n - 1} aria-label={`${props.n} of them`}><s>×{props.n}</s></i>}</b>
      <span className="m-entry-mini" data-kind={face.kind} data-rarity={face.rarity}><Art artKey={face.art ?? ""} w={300} h={200} fit="cover" style={{ objectPosition: "50% 6%" }} /></span>
      <span className="m-entry-says" data-words="rules"><Costs face={face} />{face.was === undefined ? <Marked text={face.text} /> : <RulesText text={face.text} size={props.e} tips={false} was={face.was.text} />}{props.note != null && <span className="m-not">{props.note}</span>}</span>
      {props.said !== true && <CardWorksWith face={face} zone={props.zone ?? "reward"} />}
    </span>
  );
}

const kinds = (["attack", "skill", "habit", "junk"] as const).map((k) => `.m-entry[data-kind="${k}"], .m-line[data-kind="${k}"] { --kind: ${initial[k]}; }`).join("\n");

/** `--e` is the size its words are written at, px, `--name` how high the line of its name is in that, `--title` how large the name, and `--apart` what is between it and the next. */
export const ENTRY_CSS = `
${kinds}
.m-initial { box-sizing: border-box; display: grid; place-items: center; background: var(--kind); color: ${INK.flake}; font-family: var(--font-display); font-style: normal; font-weight: 700; line-height: 1; box-shadow: inset 0 0 0 1.4px ${INK.iron}; }
/* What cannot be played has a level stroke of the pen where another has its cost: no cross, which players of such games read as "all you have". */
.m-initial:empty:not([data-n])::after, .m-initial.h-ink[data-n=""]::after { content: ""; width: .52em; height: .13em; background: currentcolor; clip-path: polygon(0 22%, 52% 0, 100% 14%, 97% 88%, 45% 100%, 3% 90%); }
.m-entry { position: relative; display: grid; grid-template: auto 1fr / calc(${INITIAL} * var(--e)) minmax(0, 1fr) auto; column-gap: calc(.62 * var(--e)); align-items: start; text-align: left; color: ${INK.iron}; font-size: var(--e); }
.m-entry > :not(.m-slip) { position: relative; }
.m-entry > .m-initial { grid-area: 1 / 1 / 3 / 2; width: calc(${INITIAL} * var(--e)); height: calc(${INITIAL} * var(--e)); font-size: calc(1.8 * var(--e)); box-shadow: inset 0 0 0 1.6px ${INK.iron}, inset 0 0 0 calc(1.6px + .06 * var(--e)) var(--kind), inset 0 0 0 calc(2.6px + .06 * var(--e)) ${INK.flake}; }
.m-entry[data-rarity="rare"] > .m-initial { box-shadow: inset 0 0 0 1.6px ${INK.iron}, inset 0 0 0 calc(1.6px + .17 * var(--e)) ${fillet.gold}, inset 0 0 0 calc(2.6px + .17 * var(--e)) ${INK.iron}; }
.m-entry[data-rarity="uncommon"] > .m-initial { box-shadow: inset 0 0 0 1.6px ${INK.iron}, inset 0 0 0 calc(1.6px + .06 * var(--e)) var(--kind), inset 0 0 0 calc(3.2px + .06 * var(--e)) ${fillet.gold}; }
.m-entry > .m-bar { position: absolute; left: 0; top: calc(${INITIAL} * var(--e)); }
.m-penwork { display: block; overflow: visible; }
.m-entry-name { grid-area: 1 / 2; align-self: start; height: calc(var(--name) * var(--e)); display: flex; align-items: center; font-family: var(--font-display); font-weight: 700; font-size: calc(var(--title, ${TITLE}) * var(--e)); line-height: 1.02; }
.m-entry-says { grid-area: 2 / 2; font-family: var(--font-body); font-weight: 500; line-height: ${LINE}; }
.m-entry-mini { grid-area: 1 / 3 / 3 / 4; align-self: start; box-sizing: border-box; border: 1.6px solid ${INK.iron}; overflow: hidden; }
.m-slip { position: absolute; left: calc(-.6 * var(--e)); top: calc(-.5 * var(--apart)); width: calc(100% + 1.2 * var(--e)); height: calc(100% + var(--apart)); opacity: 0; transition: opacity .1s; overflow: visible; }
.m-slip path { fill: ${INK.flake}; stroke: ${INK.iron}; stroke-width: 1.5; }
`;
