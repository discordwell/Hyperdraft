// The picture of an event on its leaf, and the room it leaves the words (leaves.ts says where, for each). It is painted
// on the leaf itself: under the running head and the tabs sewn to it, and cut off where the leaf is.

import type { CSSProperties, ReactNode } from "react";
import type { EventAt } from "../../mechanics/road.ts";
import { TRIMS } from "../book/Border.tsx";
import type { FieldOf } from "../book/Field.tsx";
import { GreatLetter } from "../book/Great.tsx";
import { MANNER } from "../book/manner.ts";
import { PANEL_CSS, Panel } from "../book/Panel.tsx";
import { INK } from "../inks.ts";
import { ANSWERED } from "./answered.ts";
import { IVY } from "./entry.tsx";
import type { Lay, Part, Piece } from "./leaves.ts";
import { FULL, LEAVES } from "./leaves.ts";
import { wholeOf } from "./frame.ts";
import type { Moves } from "./lively.tsx";
import { Lively } from "./lively.tsx";
import type { Props } from "./page.tsx";
import { fieldIn, onPhone, pictureOf, unitOf } from "./page.tsx";
import { SHAPES } from "./pictures.ts";

/** A leaf with a picture on it: what is painted under the words and over the edge of the book, and what the words are told. */
export type Leafed = { readonly under: ReactNode; readonly over: ReactNode; readonly words: { readonly [data: `data-${string}`]: string | undefined; readonly style: CSSProperties } };

const { fillet } = MANNER.book;
const keyOf = (p: Piece): string => `event/${p.piece}`;
/** The rooms the two phone leaves were drawn for, and how much of the leaf lies under the tabs. The large one stood on every room from 640 on until 2026-12-24, and ran its words under its picture on a phone 812 wide. */
const SMALL = 571, LARGE = 730, TABS = 26;
const layOf = (id: string, box: Props["box"]): Lay | undefined => {
  const of = LEAVES[id];
  if (of === undefined || !onPhone(box)) return of?.desk;
  return box.size.w >= LARGE - 8 ? of.phone : between(of, box.size.w, wholeOf(box).size.h);
};
/** The small leaf in a room so much wider: the words take what there is, up to what the large one gives them. Where they filled it they stay, and its picture comes in beside them as large as it can. */
function between({ small, phone }: { readonly small: Lay; readonly phone: Lay }, room: number, high: number): Lay {
  if (high < (small.alone ?? 0)) return { words: FULL, parts: [] };
  const { words, parts } = small, { columns: [says, pays] = [150, 74] } = words, more = Math.max(0, room - SMALL);
  if (parts.length === 0) {
    const wide = Math.max(...phone.parts.map((p) => ("r" in p ? p.r : 0) + wideOf(p))), k = Math.min(1, (SMALL + TABS + more - words.x - words.w - 8) / wide);
    return k < 0.5 ? small : { words, parts: phone.parts.map((p) => sized(p, k)) };
  }
  // They end where the tabs begin.
  const w = Math.min(Math.max(words.w, Math.min(566, words.w + more)), room - 8 - words.x), got = Math.max(0, w - words.w);
  return { words: { ...words, w, ...(words.tale === undefined ? {} : { tale: words.tale + got }), columns: [says + 0.3 * got, pays + 0.2 * got] }, parts: parts.map((p) => ("ground" in p && p.ground === "band" ? { ...p, w: p.w + more } : small.goes === true && "x" in p ? { ...p, x: p.x + more } : p)) };
}
const wideOf = (p: Part): number => ("piece" in p ? p.h * SHAPES[keyOf(p)]! : p.w);
const sized = (p: Part, k: number): Part => ({ ...p, ...("r" in p ? { r: p.r * k } : {}), ...("y" in p ? { y: p.y * k } : {}), ...("w" in p ? { w: p.w * k } : {}), ...("h" in p ? { h: p.h * k } : {}), ...("ground" in p && typeof p.ground === "object" ? { ground: { step: [p.ground.step[0] * k, p.ground.step[1] * k] } } : {}) }) as Part;

/** Every picture an event's leaf is made of, on a desk and on phones. */
export const madeOf = (id: string): readonly (string | undefined)[] => [...new Set(Object.values(LEAVES[id] ?? {}).flatMap((lay) => lay.parts).flatMap((p) => ("piece" in p ? [keyOf(p)] : [])))].map(pictureOf);

/** The bar of a leaf's foot: a thin one of the act's colour between two lines of ink, cusped, a leaf of ivy at either end. */
function Along(props: { readonly w: number; readonly of: FieldOf; readonly style: CSSProperties }): ReactNode {
  const { w } = props, cusps = Math.max(1, Math.round(w / 210));
  return (
    <svg className="m-along" aria-hidden="true" width={w} height={22} viewBox={`0 0 ${w} 22`} style={props.style}>
      <g stroke={INK.iron} strokeWidth={1.5} strokeLinejoin="round">
        {Array.from({ length: cusps }, (_, i) => ((i + 0.5) * w) / cusps).map((x) => <path key={x} d={`M${x - 12} 9C${x - 6} 12 ${x - 3} 16 ${x} 21C${x + 3} 16 ${x + 6} 12 ${x + 12} 9Z`} fill={fillet.gold} />)}
        <path d={`M14 1H${w - 14}V9H14Z`} fill={TRIMS[props.of].bar} />
        <path d={IVY} transform="translate(15 5) rotate(90) scale(.8)" fill={fillet.gold} /><path d={IVY} transform={`translate(${w - 15} 5) rotate(-90) scale(.8)`} fill={fillet.gold} />
      </g>
      <path d={`M20 4H${w - 20}`} stroke={INK.flake} strokeWidth={1} />
    </svg>
  );
}

/** What she answered here, by its place among the choices, and how long ago, in ms. */
export type Answered = { readonly choice: number; readonly since: number };
function Drawn(props: { readonly id: string; readonly of: Part; /** Its place among the parts of the leaf. */ readonly nth: number; readonly did: Answered | null; readonly u: number; readonly phone: boolean; readonly field: FieldOf }): ReactNode {
  const { of, u, field } = props;
  const at: CSSProperties = { position: "absolute", ...("x" in of ? { left: of.x * u } : { right: of.r * u }), ...("y" in of ? { top: of.y * u } : { bottom: of.f * u }) };
  if ("ground" in of) return <Panel shape={typeof of.ground === "string" ? of.ground : { step: [of.ground.step[0] * u, of.ground.step[1] * u] }} of={field} w={of.w * u} h={of.h * u} k={props.phone ? 0.42 : 0.86 * u} style={at} />;
  if ("letter" in of) return <div style={at}><GreatLetter letter={of.letter} of={field} w={of.w * u} h={of.h * u} /></div>;
  if ("bar" in of) return <Along w={of.w * u} of={field} style={at} />;
  const key = keyOf(of), h = of.h * u, w = h * SHAPES[key]!, stirs = ANSWERED[props.id], does = props.did === null ? undefined : stirs?.answers[props.did.choice];
  return <Lively className="m-piece" of={key} url={pictureOf(key)!} w={w} limbs={stirs?.limbs[of.piece] ?? NONE} does={does?.limbs && ownOf(does.limbs, props.nth)} whole={does?.pieces?.[props.nth] ?? does?.pieces?.[of.piece]} since={props.did?.since ?? 0} style={{ ...at, height: h, width: w, ...(of.turned === true ? { scale: "-1 1" } : {}), ...(of.upto === undefined ? {} : { clipPath: `inset(0 0 ${100 * (1 - of.upto)}% 0)` }) }} />;
}
const NONE = {};
/** What the piece at this place does: what every one of its name does, and what is said of it alone. */
const ownOf = (moves: Moves, nth: number): Moves => ({ ...moves, ...Object.fromEntries(Object.entries(moves).flatMap(([k, m]) => (k.startsWith(`${nth} `) ? [[k.slice(`${nth} `.length), m]] : []))) });

/** The leaf of an event, and the same of what came of it. */
export function leafOf(id: EventAt["id"], box: Props["box"], act: number, did: Answered | null = null): Leafed {
  const lay = layOf(id, box), phone = onPhone(box), u = phone ? 1 : unitOf(box), field = fieldIn(act), px = (n: number): string => `${n * u}px`;
  if (lay === undefined) return { under: null, over: null, words: { style: {} } };
  const { words, parts } = lay, over = parts.filter((p) => "over" in p), draw = (of: readonly Part[]): ReactNode => of.map((p) => { const nth = parts.indexOf(p); return <Drawn key={nth} id={id} of={p} nth={nth} did={did} u={u} phone={phone} field={field} />; });
  return {
    under: <div className="m-leafed" data-of={id} aria-hidden="true">{draw(parts.filter((p) => !over.includes(p)))}</div>,
    over: over.length === 0 ? null : <div className="m-leafed" data-over="" aria-hidden="true">{draw(over)}</div>,
    words: {
      "data-field": field, "data-begun": words.begun === true ? "" : undefined, "data-apart": words.apart === undefined ? undefined : "", "data-leave": words.leave, "data-wide": phone && words.w - (words.columns?.[0] ?? 156) > 380 ? "" : undefined,
      style: {
        ["--words-x" as string]: px(words.x), ["--words" as string]: px(words.w), ["--tale" as string]: px(words.tale ?? words.w), ["--under" as string]: px(words.under ?? 0), ["--low" as string]: px(words.low ?? 0),
        ...(words.columns === undefined ? {} : { ["--says" as string]: px(words.columns[0]), ["--pays" as string]: px(words.columns[1]) }),
        ...(words.apart === undefined ? {} : { ["--apart-x" as string]: px(words.apart.x), ["--apart" as string]: px(words.apart.w), ["--apart-y" as string]: px(words.apart.y ?? 0) }),
      },
    },
  };
}

const INITIAL: Readonly<Record<FieldOf, readonly [ground: string, letter: string]>> = { gold: [`#d3ad5c url("${MANNER.book.gold.url}") 0 0 / ${MANNER.book.gold.px / 2}px`, MANNER.book.initial.skill], blue: [MANNER.book.initial.skill, fillet.lit], dark: [TRIMS.dark.bar, TRIMS.dark.stop] };
export const WHERE_CSS = `
${PANEL_CSS}
/* As wide as the leaf is seen to be, and as high as the window: what goes off it is cut off there. */
.m-leafed { position: absolute; left: var(--f-left); right: calc(var(--f-leaves) + var(--f-board)); top: var(--f-top); bottom: 0; clip-path: inset(calc(-1 * var(--f-top)) 0 0 0); pointer-events: none; }
.m-leafed[data-over] { clip-path: none; }
.m-piece { max-width: none; }
${(Object.keys(INITIAL) as FieldOf[]).map((f) => `.m-event[data-field="${f}"] h1::first-letter { background: ${INITIAL[f][0]}; color: ${INITIAL[f][1]}; }`).join("\n")}
/* The picture is its first letter: that is still there to be read out. */
.m-event.m-event[data-begun] h1::first-letter { font-size: 0; padding: 0; margin: 0; background: none; box-shadow: none; }
`;
