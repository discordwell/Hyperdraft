// What a great foe leaves to choose from. The ground they fought on stands along the head of the page, and he lies on it;
// under it, side by side, the things she can have one of, each an entry of the book: the thing as it is painted, its name
// beside it, its words on the lines. None of them says more for itself than the others.

import type { ReactNode } from "react";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { INK } from "../inks.ts";
import { LINE, Slip } from "./entry.tsx";
import { painted } from "./figures.tsx";
import { Killed } from "./killed.tsx";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { Picture, fieldIn, onPhone, roomOf, unitOf } from "./page.tsx";

type Thing = { readonly id: string; readonly name: string; readonly says: string; readonly k: ActionKey | null };
/** All of it, px: how far in it stands, how high the picture is, the line under it, how wide and how far apart the things are, how large a thing is painted, its words and how many lines of them there are, and the last line. */
type Laid = { readonly side: number; readonly top: number; readonly picture: number; readonly head: number; readonly wide: number; readonly between: number; readonly thing: number; readonly e: number; readonly lines: number; readonly foot: number };

/** How wide a letter of the words is, and what a line loses at its end, in their own size. */
const LETTER = 0.47, ENDS = 1.1;
/** The words as large as they go in with the picture no lower than it has to be; the picture has what they leave. */
export function layPrize(box: Props["box"], n: number, longest: number): Laid {
  const { w, h } = roomOf(box), phone = onPhone(box), u = phone ? 1 : unitOf(box);
  const [side, top, head, between, thing, foot, most, least, low] = phone ? [14, 5, 32, 24, 46, 44, 16, 14, 118] : [48 * u, 22 * u, 74 * u, 52 * u, 122 * u, 62 * u, 28 * u, 23 * u, 330 * u];
  const wide = (w - 2 * side - (Math.max(3, n) - 1) * between) / Math.max(3, n);
  for (let e = most; ; e -= 0.25) {
    const lines = Math.ceil((longest * LETTER * e) / (wide - ENDS * e)), picture = h - top - head - thing - (lines + 0.4) * LINE * e - foot;
    if (picture >= low || e <= least) return { side, top, picture, head, wide, between, thing, e, lines, foot };
  }
}

export function Prize(props: { readonly box: Props["box"]; readonly act: number; readonly ground: string | null; readonly foe: string; /** What his own is made of is on him still. */ readonly his: boolean; readonly things: readonly Thing[]; /** The one she has just taken, while the page is held. */ readonly took: string | null; readonly paid: ReactNode; readonly none: ReactNode }) {
  const { box, things, took } = props, at = layPrize(box, things.length, Math.max(...things.map((t) => t.says.length))), phone = onPhone(box), u = phone ? 1 : unitOf(box), edge = phone ? 8 : 26 * u;
  return (
    <>
      <Picture figures={painted("her", "hero/idle")} field={fieldIn(props.act)} ground={props.ground} at={{ x: edge, y: at.top, w: box.size.w - 2 * edge, h: at.picture }} k={phone ? 0.5 : 0.8} clear={0} stand={(of, room) => <Killed foe={props.foe} her={of[0]} room={room} his={props.his} />} />
      <div className="m-prize" style={{ left: at.side, right: at.side, top: at.top + at.picture, ["--e" as string]: `${at.e}px`, ["--thing" as string]: `${at.thing}px`, ["--wide" as string]: `${at.wide}px`, ["--apart" as string]: `${at.between * 0.5}px` }}>
        <header style={{ height: at.head }}><h1 className="m-rubric">{things.length > 1 ? "Take one" : "Take it"}</h1>{props.paid}</header>
        <div data-region="options" style={{ columnGap: at.between }}>
          {things.map((t) => <Entry key={t.id} of={t} gone={took !== null && took !== t.id} wide={at.wide} lines={at.lines} />)}
        </div>
        <div className="m-foot" style={{ height: at.foot }}>{props.none}</div>
      </div>
    </>
  );
}

/** One of them. All of it is the press that takes it, and what points at it takes it up as a slip of the leaf. */
function Entry(props: { readonly of: Thing; readonly gone: boolean; readonly wide: number; readonly lines: number }) {
  const { id, name, says, k } = props.of, store = useStore();
  const tip = useTipOn(useForm() === "phone" ? { title: name, line: says } : { title: (k === null ? undefined : store.nameOf(k)) ?? name, line: "" }, says);
  return (
    <ActionButton actionKey={k} tip={tip} className="m-thing-entry" moveOn="relic" attrs={props.gone ? { "data-gone": "" } : {}} style={{ width: props.wide }}>
      <Slip />
      <span className="m-thing-art" data-goes={`relic:${id}`}><Art artKey={`relic/${id}`} w={200} h={200} fit="contain" /></span>
      <b>{name}</b>
      <span data-words="rules" style={{ minHeight: `${props.lines * LINE}em` }}><Words text={says} way="mark" /></span>
    </ActionButton>
  );
}

export const PRIZE_CSS = `
.m-prize { position: absolute; }
.m-prize > header { display: flex; align-items: center; justify-content: space-between; gap: calc(28 * var(--u)); }
.m-prize > [data-region="options"] { display: flex; align-items: flex-start; }
.m-thing-entry.m-thing-entry.m-thing-entry { position: relative; flex: none; display: grid; grid-template: var(--thing) auto / var(--thing) minmax(0, 1fr); column-gap: calc(.7 * var(--e)); align-items: center; padding: 0; border: none; border-radius: 0; background: none; box-shadow: none; color: ${INK.iron}; font-size: var(--e); text-align: left; white-space: normal; opacity: 1; translate: none; filter: none; cursor: pointer; } .m-thing-entry.m-thing-entry.m-thing-entry:active { translate: 0 2px; }
.m-thing-entry:disabled { cursor: default !important; }
.m-thing-entry > :not(.m-slip) { position: relative; }
.m-thing-entry > .m-thing-art { width: var(--thing); height: var(--thing); } .m-thing-art > * { width: 100% !important; height: 100% !important; }
.m-thing-entry > b { font-family: var(--font-display); font-weight: 700; font-size: calc(1.36 * var(--e)); line-height: 1.04; text-wrap: balance; }
.m-thing-entry > [data-words] { grid-column: 1 / 3; align-self: start; font-family: var(--font-body); font-weight: 500; line-height: ${LINE}; text-wrap: pretty; background: repeating-linear-gradient(180deg, transparent 0 calc(${LINE}em - 1px), ${INK.line}42 calc(${LINE}em - 1px) ${LINE}em); }
.m-thing-entry > .m-slip { left: calc(-.6 * var(--apart)); top: calc(-.35 * var(--apart)); width: calc(100% + 1.2 * var(--apart)); height: calc(100% + .9 * var(--apart)); }
.m-thing-entry:not(:disabled):hover, .m-thing-entry:focus-visible { z-index: 1; outline: none; } .m-thing-entry:not(:disabled):hover > .m-slip, .m-thing-entry:focus-visible > .m-slip { opacity: 1; } .m-thing-entry:focus-visible > .m-slip path { stroke-width: 3; }
.m-thing-entry[data-gone] > * { visibility: hidden; }
.m-prize > .m-foot { align-items: flex-end; justify-content: flex-start; min-height: 0; } .m-prize > .m-foot .m-way { padding-left: 0; padding-right: 0; }
.m-killed > [data-his] { transition: clip-path .2s linear; clip-path: inset(0); } .m-killed > [data-his="off"] { clip-path: inset(100% 0 0); }
[data-form="phone"] .m-prize > .m-foot .m-way { min-height: 44px; } [data-form="phone"] .m-thing-entry > b { font-size: min(1.22 * var(--e), .088 * var(--wide)); } [data-form="phone"] .m-prize .m-paid svg { width: 27px; height: 27px; }
`;
