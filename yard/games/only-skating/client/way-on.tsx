// The way on: a board's tail over the kerb's right end, on every page in that one place and of that one size, as in a
// fight (docs/yard/only-skating/frame.md, section 1; the owner's sheet, 2026-12-24). The one control in it is the whole of
// the tail, and what is written on it is `OnTail`: a word, and under it what that costs. What else the page can do stands
// over it on strips of paper (`OverTail`), the way back among them.

import type { CSSProperties, ReactNode } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { CORNER_CONTROL } from "../../../packages/shell/src/app/corner.ts";
import { Strip, useThing } from "./cost.tsx";
import { u, unit, unitOf } from "./unit.ts";

/** The tail in px of the page as drawn (unit.ts): its size, how far over the page's edge at the right and at the foot it goes, and that of its picture the grain of the wood begins at, all of it in a fight as well (tail.tsx). */
export const TAIL = { desk: { w: 236, h: 262, right: -4, foot: -2 }, phone: { w: 124, h: 138, right: -2, foot: -1 } } as const;
/** Where a word stands on it: in its middle, or higher with a price under it; and the tape where it takes no press. */
const ON = {
  desk: { x: 36, w: 172, y: 98, f: 56, high: 66, under: 130, line: 52, tape: { x: 6, right: 14, y: 112, h: 30 } },
  phone: { x: 21, w: 88, y: 50, f: 29, high: 34, under: 68, line: 28, tape: { x: 4, right: 8, y: 58, h: 17 } },
} as const;
/** How wide a word is in the display face, of its size. */
export const wideOf = (word: string): number => [...word.toUpperCase()].reduce((all, x) => all + (x === "I" || x === " " ? 0.22 : x === "W" ? 0.62 : x === "M" ? 0.54 : 0.45), 0);

/** How much of the page's right end the tail takes, in design px. */
export const tailW = (box: Parameters<typeof unitOf>[0]): number => { const t = TAIL[box.form ?? "desk"]; return Math.round((t.w + t.right) * unitOf(box)); };
/** How high it stands over the page's foot. */
export const tailH = (box: Parameters<typeof unitOf>[0]): number => { const t = TAIL[box.form ?? "desk"]; return Math.round((t.h + t.foot) * unitOf(box)); };

/** How far it stands up into what ends `foot` over the page's foot. */
export const tailOver = (box: Parameters<typeof unitOf>[0], foot: number): number => Math.max(0, tailH(box) - foot);

/** The tail as a page's way on: the one control in it is the whole of the tail (sheet.ts). It is put away while the act's map lies over the page, which ends on the kerb the tail stands up over. `foot`: how far under what it is drawn in the page ends; `over`: what is painted on it that is no part of the control. */
export function Tail(props: { readonly children: ReactNode; readonly foot?: number; readonly over?: ReactNode }) {
  const box = useDesignBox(), form = useForm(), t = TAIL[form], k = box === null ? 1 : unitOf(box), away = useSnap().shell.drawer === CORNER_CONTROL.map;
  return (
    <div data-region="tail" style={{ position: "absolute", ...(away ? { visibility: "hidden" } : {}), right: t.right * k, bottom: t.foot * k - (props.foot ?? 0), width: t.w * k, height: t.h * k, zIndex: 3, pointerEvents: "auto", ...unit(k), ["--tail" as string]: useThing("tail") }}>
      {props.children}
      {props.over !== undefined && <span style={{ position: "absolute", inset: 0, pointerEvents: "none" }} data-tail-over="">{props.over}</span>}
    </div>
  );
}

/** What stands on the tail: its word, as large as there is room for it, and under it what it costs. `cannot`: it takes no press now, and there is tape over it. */
export function OnTail(props: { readonly word: string; readonly under?: ReactNode; readonly cannot?: boolean; readonly attrs?: object }) {
  const z = ON[useForm()], { word, under, cannot = false } = props;
  const row: CSSProperties = { position: "absolute", left: u(z.x), width: u(z.w), display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", lineHeight: 1, ...(cannot ? { opacity: 0.35 } : {}) };
  return (
    <>
      <span {...props.attrs} data-tail-word="" style={{ ...row, top: u(under === undefined ? z.y : z.high), height: u(z.f), fontSize: u(Math.min(z.f, (z.w * 0.97) / wideOf(word))), textTransform: "uppercase", textShadow: `0 0 ${u(7)} rgba(241,235,216,.35)` }}>{word}</span>
      {under !== undefined && <span style={{ ...row, top: u(z.under), height: u(z.line) }}>{under}</span>}
      {cannot && <span aria-hidden="true" data-tape="" style={{ position: "absolute", left: u(z.tape.x), right: u(z.tape.right), top: u(z.tape.y), height: u(z.tape.h), rotate: "-5deg", background: `repeating-linear-gradient(90deg, #8f1626 0 ${u(26)}, #e9dfc6 ${u(26)} ${u(52)})`, boxShadow: `0 ${u(3)} ${u(4)} #000` }} />}
    </>
  );
}

/** What else can be pressed there: strips of paper over the tail, the nearest first. */
export function OverTail(props: { readonly children: ReactNode; readonly foot?: number }) {
  const box = useDesignBox(), form = useForm(), t = TAIL[form], k = box === null ? 1 : unitOf(box);
  return (
    <div data-region="over-tail" style={{ position: "absolute", right: t.right * k, bottom: (t.h + t.foot + (form === "phone" ? 2 : 6)) * k - (props.foot ?? 0), width: t.w * k, boxSizing: "border-box", paddingLeft: (form === "phone" ? 6 : 14) * k, zIndex: 3, display: "flex", flexDirection: "column-reverse", alignItems: "center", gap: 6 * k, pointerEvents: "none", ...unit(k) }}>
      {props.children}
    </div>
  );
}
/** A word on a strip of paper, for a control to be made of: the largest on a page's strip of tail, `h` high where it is another. */
export function OnPaper(props: { readonly children: ReactNode; readonly h?: number }) {
  const phone = useForm() === "phone", h = props.h ?? (phone ? 40 : 56);
  return <Strip h={h} f={h * (phone ? 0.58 : 0.6)} pad={`0 ${u(h * 0.36)}`}>{props.children}</Strip>;
}
