// What a great foe leaves to choose from, or an oyster, and the one thing a hard fight leaves. Each is an entry of the book:
// the thing as it is painted, its name beside it, its words on the lines. None of them says more for itself than the others.
// The ground of the fight stands along the head of the page with whoever fell on it, and what they leave under it, side by
// side; one alone has the whole leaf. The oyster stands beside what is in it.

import type { ReactNode } from "react";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { WorksWith } from "../../../../packages/shell/src/ui/WorksWith.tsx";
import { INK } from "../inks.ts";
import { LINE, Slip } from "./entry.tsx";
import { painted } from "./figures.tsx";
import type { Grows } from "./grown.ts";
import { asItIs } from "./grown.ts";
import { useGrows } from "./grows.ts";
import { Killed } from "./killed.tsx";
import { Marked } from "./marked.tsx";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { Beside, Picture, fieldIn, onPhone, roomOf, unitOf } from "./page.tsx";

type Thing = { readonly id: string; readonly name: string; readonly says: string; readonly k: ActionKey | null };
/** All of it, px: how far in it stands and from where down, its heading, how wide and how far apart the things are, how large a thing is painted, its words and how many lines of them there are, and the last line. */
type Laid = { readonly side: number; readonly top: number; readonly head: number; readonly wide: number; readonly between: number; readonly thing: number; readonly e: number; readonly lines: number; readonly foot: number; /** The last line stands beside the heading: under the things there is no room for it. */ readonly up?: boolean };

/** How wide a letter of the words is, and what a line loses at its end, in their own size. */
const LETTER = 0.47, ENDS = 1.1;
const linesOf = (longest: number, e: number, wide: number): number => Math.ceil((longest * LETTER * e) / (wide - ENDS * e));
/** The words as large as they go in with the picture no lower than it has to be; the picture has what they leave. */
export function layPrize(box: Props["box"], n: number, longest: number, grows: Grows = asItIs): Laid & { readonly picture: number } {
  const { w, h } = roomOf(box), phone = onPhone(box), u = phone ? 1 : unitOf(box);
  const [side, top, head, between, thing, foot, most, least, low] = phone ? [14, 5, 32, 24, 46, 44, 16, 14, 118] : [48 * u, 22 * u, 74 * u, 52 * u, 122 * u, 62 * u, 28 * u, 23 * u, 330 * u];
  const wide = (w - 2 * side - (Math.max(3, n) - 1) * between) / Math.max(3, n);
  for (let e = grows(most, phone); ; e -= 0.25) {
    const lines = linesOf(longest, e, wide), picture = h - top - head - thing - (lines + 0.4) * LINE * e - foot;
    if (picture >= low || e <= least) return { side, top: top + picture, picture, head, wide, between, thing, e, lines, foot };
  }
}
/** One alone: the thing large, and its words beside it across the leaf, on as many lines as go there. */
export function layOne(box: Props["box"], longest: number, grows: Grows = asItIs): Laid & { readonly picture: number } {
  const { w, h } = roomOf(box), phone = onPhone(box), u = phone ? 1 : unitOf(box);
  const [side, top, head, between, thing, foot, words] = phone ? [14, 5, 32, 6, 92, 44, 17] : [48 * u, 22 * u, 74 * u, 18 * u, 236 * u, 62 * u, 31 * u];
  const wide = w - 2 * side, e = grows(words, phone), lines = Math.max(linesOf(longest, e, wide - thing - GAP * e), Math.floor((thing / e - NAME) / LINE)), picture = h - top - head - 2 * between - Math.max(thing, (lines * LINE + NAME) * e) - foot;
  return { side, top: top + picture, picture, head, wide, between, thing, e, lines, foot };
}
/** The things under one another, each with its words beside it, and the picture from `from` on. */
export function layOyster(box: Props["box"], n: number, longest: number, grows: Grows = asItIs): Laid & { readonly from: number } {
  const { w, h } = roomOf(box), phone = onPhone(box), u = phone ? 1 : unitOf(box);
  const [side, top, head, apart, thing, foot, most, least, from] = phone ? [14, 5, 32, 5, 62, 44, 16, 14, 0.657 * w] : [48 * u, 22 * u, 74 * u, 24 * u, 166 * u, 62 * u, 28 * u, 23 * u, 836 * u];
  const wide = from - side - (phone ? 14 : 44 * u);
  // On a low phone the way to leave it all there was pushed off the page (2026-12-24).
  for (const under of phone ? [foot, 0] : [foot]) for (let e = grows(most, phone); e >= least; e -= 0.25) {
    const lines = linesOf(longest, e, wide - thing - GAP * e), between = (h - top - head - under - n * Math.max(thing, (lines * LINE + NAME) * e)) / (n + 1);
    if (between >= apart || (e - 0.25 < least && (under === 0 || !phone))) return { side, top, head, wide, between: Math.max(0, between), thing, e, lines, foot, up: under === 0, from };
  }
  throw new Error("no size for the words");
}
/** What a name takes over its words, and what lies between a thing and them, in their size. */
const NAME = 1.42, GAP = 0.7;

type Offers = { readonly box: Props["box"]; readonly act: number; readonly things: readonly Thing[]; /** The one she has just taken, while the page is held. */ readonly took: string | null; readonly paid: ReactNode; readonly none: ReactNode };
const longestOf = (things: readonly Thing[]): number => Math.max(...things.map((t) => t.says.length));

export function Prize(props: Offers & { readonly ground: string | null; readonly fell: readonly string[]; /** What a great one's own is made of is on him still. */ readonly his: boolean }) {
  const { box, things } = props, grows = useGrows(), alone = things.length === 1, at = alone ? layOne(box, longestOf(things), grows) : layPrize(box, things.length, longestOf(things), grows), phone = onPhone(box), u = phone ? 1 : unitOf(box), edge = phone ? 8 : 26 * u;
  return (
    <>
      <Picture figures={painted("her", "hero/idle")} field={fieldIn(props.act)} ground={props.ground} at={{ x: edge, y: at.top - at.picture, w: box.size.w - 2 * edge, h: at.picture }} k={phone ? 0.5 : 0.8} clear={0} stand={(of, room) => <Killed foes={props.fell} her={of[0]} room={room} his={props.his} />} />
      <Offered {...props} at={at} low={alone} />
    </>
  );
}

/** `over`: what the oyster does. */
export function InOyster(props: Offers & { readonly over: ((room: { readonly w: number; readonly h: number }) => ReactNode) | undefined }) {
  const { box, things, took } = props, at = layOyster(box, things.length, longestOf(things), useGrows());
  return (
    <>
      <Beside box={box} act={props.act} picture={took === null ? "page/chest-1" : "page/chest-shut"} over={props.over} from={at.from / unitOf(box)} fromPhone={at.from} />
      <Offered {...props} at={at} low />
    </>
  );
}

/** With one thing there, the red words take it as the thing itself does: a stranger read them as the button (2026-12-23). */
function Offered(props: Offers & { readonly at: Laid; /** They lie under one another. */ readonly low?: boolean }) {
  const { things, took, at, low = false } = props, [one, two] = things;
  return (
    <div className="m-prize" data-low={low ? "" : undefined} data-up={at.up === true ? "" : undefined} style={{ left: at.side, width: low ? at.wide : undefined, right: low ? undefined : at.side, top: at.top, ["--e" as string]: `${at.e}px`, ["--thing" as string]: `${at.thing}px`, ["--wide" as string]: `${at.wide}px`, ["--apart" as string]: `${at.between * 0.5}px` }}>
      <header style={{ height: at.head }}><h1 className="m-rubric">{two !== undefined ? "Take one" : <ActionButton actionKey={one?.k ?? null} tip={null} moveOn="relic">Take it</ActionButton>}</h1>{props.paid}</header>
      <div data-region="options" style={low ? { rowGap: at.between, paddingBlock: at.between } : { columnGap: at.between }}>
        {things.map((t) => <ThingEntry key={t.id} of={t} gone={took !== null && took !== t.id} wide={at.wide} lines={at.lines} />)}
      </div>
      <div className="m-foot" style={{ height: at.foot }}>{props.none}</div>
    </div>
  );
}

/** One of them. All of it is the press that takes it, and what points at it takes it up as a slip of the leaf. */
function ThingEntry(props: { readonly of: Thing; readonly gone: boolean; readonly wide: number; readonly lines: number }) {
  const { id, name, says, k } = props.of, store = useStore();
  const tip = useTipOn(useForm() === "phone" ? { title: name, line: says } : { title: (k === null ? undefined : store.nameOf(k)) ?? name, line: "" }, says);
  return (
    <ActionButton actionKey={k} tip={tip} className="m-thing-entry" moveOn="relic" attrs={props.gone ? { "data-gone": "" } : {}} style={{ width: props.wide }}>
      <Slip />
      <span className="m-thing-art" data-goes={`relic:${id}`}><Art artKey={`relic/${id}`} w={200} h={200} fit="contain" /></span>
      <b>{name}</b>
      <span data-words="rules" style={{ minHeight: `${props.lines * LINE}em` }}><Marked text={says} /></span>
      <WorksWith thing={{ name, text: says }} />
    </ActionButton>
  );
}

export const PRIZE_CSS = `
.m-prize { position: absolute; }
.m-prize > header { display: flex; align-items: center; justify-content: flex-start; gap: calc(44 * var(--u)); }
.m-prize > [data-region="options"] { display: flex; align-items: flex-start; }
.m-prize .m-rubric > button, .m-prize .m-rubric > button:hover { position: relative; min-height: 0; padding: 0; margin: 0; border: none; background: none; box-shadow: none; color: inherit; font: inherit; letter-spacing: inherit; text-transform: none; opacity: 1; filter: none; cursor: pointer; text-decoration: underline ${INK.horn} max(2px, .07em); text-underline-offset: .15em; } .m-prize .m-rubric > button::after { content: ""; position: absolute; inset: -9px -12px; } .m-prize .m-rubric > button:active { translate: 0 2px; } .m-prize .m-rubric > button:disabled { cursor: default; }
.m-prize:has(.m-rubric > button:not(:disabled):hover) .m-slip, .m-prize:has(.m-rubric > button:focus-visible) .m-slip { opacity: 1; }
.m-thing-entry.m-thing-entry.m-thing-entry { position: relative; flex: none; display: grid; grid-template: var(--thing) auto / var(--thing) minmax(0, 1fr); column-gap: calc(.7 * var(--e)); align-items: center; padding: 0; border: none; border-radius: 0; background: none; box-shadow: none; color: ${INK.iron}; font-size: var(--e); text-align: left; white-space: normal; opacity: 1; translate: none; filter: none; cursor: pointer; } .m-thing-entry.m-thing-entry.m-thing-entry:active { translate: 0 2px; }
.m-thing-entry:disabled { cursor: default !important; }
.m-thing-entry > :not(.m-slip) { position: relative; }
.m-thing-entry > .m-thing-art { width: var(--thing); height: var(--thing); } .m-thing-art > * { width: 100% !important; height: 100% !important; }
.m-thing-entry > b { font-family: var(--font-display); font-weight: 700; font-size: calc(1.36 * var(--e)); line-height: 1.04; text-wrap: balance; }
.m-thing-entry > [data-words] { grid-column: 1 / 3; align-self: start; font-family: var(--font-body); font-weight: 500; line-height: ${LINE}; background: repeating-linear-gradient(180deg, transparent 0 calc(${LINE}em - 1px), ${INK.line}42 calc(${LINE}em - 1px) ${LINE}em); }
.m-prize[data-low] > [data-region="options"] { flex-direction: column; } [data-low] .m-thing-entry.m-thing-entry.m-thing-entry { grid-template: auto 1fr / var(--thing) minmax(0, 1fr); min-height: var(--thing); } [data-low] .m-thing-entry > .m-thing-art { grid-row: 1 / 3; } [data-low] .m-thing-entry > [data-words] { grid-column: 2; }
.m-thing-entry > .m-slip { left: calc(-.6 * var(--apart)); top: calc(-.35 * var(--apart)); width: calc(100% + 1.2 * var(--apart)); height: calc(100% + .9 * var(--apart)); }
.m-thing-entry:not(:disabled):hover, .m-thing-entry:focus-visible { z-index: 1; outline: none; } .m-thing-entry:not(:disabled):hover > .m-slip, .m-thing-entry:focus-visible > .m-slip { opacity: 1; } .m-thing-entry:focus-visible > .m-slip path { stroke-width: 3; }
.m-thing-entry[data-gone] > * { visibility: hidden; }
.m-prize > .m-foot { align-items: flex-end; justify-content: flex-start; min-height: 0; } .m-prize[data-up] > .m-foot { position: absolute; right: 0; top: -6px; } .m-prize > .m-foot .m-way { padding-left: 0; padding-right: 0; }
.m-killed > [data-his] { transition: clip-path .2s linear; clip-path: inset(0); } .m-killed > [data-his="off"] { clip-path: inset(100% 0 0); }
[data-form="phone"] .m-prize > .m-foot .m-way { min-height: 44px; } [data-form="phone"] .m-thing-entry > b { font-size: min(1.22 * var(--e), .088 * var(--wide)); } [data-form="phone"] .m-prize .m-paid svg { width: 27px; height: 27px; }
`;
