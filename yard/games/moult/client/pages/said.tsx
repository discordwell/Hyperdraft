// What is said of a card pointed at on a page of entries: the words of the game in it, and what it becomes, written as an
// entry. The shell would lay it out by the thing pointed at; it lies where the page has told it to before it comes.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { betterWith, underRelics } from "../pack.tsx";
import { INK } from "../inks.ts";
import { Initial, Named } from "./entry.tsx";
import { hangs } from "./foot.ts";

const TIP = ".tip:has(.m-becomes-head)";
/** What it leaves free between it and the thing it is of, too little for what is under it to look out there, and at the leaf's edge, px; and how high its foot is where it goes on. */
const AIR = 2, EDGE = 5, FOOT = 30;
/** A thing something is said of, in the app's own px; and in letters how large. */
type Of = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly e: number };
const told = new WeakMap<Element, Of>();
/** Tells where what is said next belongs, or what is being said. */
export function saidAt(app: HTMLElement, of: Of): void {
  told.set(app, of);
  app.style.setProperty("--said-w", `${of.w.toFixed(1)}px`);
  app.style.setProperty("--said-e", `${of.e.toFixed(1)}px`);
  const tip = app.querySelector<HTMLElement>(TIP);
  if (tip !== null) lay(tip);
}
/** As high as it is, under what it is of, or over it; or else where there is most room, to the last line that goes in whole. */
function lay(tip: HTMLElement): void {
  const app = tip.closest<HTMLElement>('[data-region="app"]'), of = app === null ? undefined : told.get(app);
  if (app === null || of === undefined) return;
  const all = app.offsetHeight, whole = Math.ceil(tip.scrollHeight - (tip.dataset["on"] === undefined ? 0 : FOOT) + tip.offsetHeight - tip.clientHeight), under = all - EDGE - of.y - of.h - AIR, over = of.y - AIR - EDGE;
  let y = of.y + of.h + AIR, room = under;
  if (whole > under && (whole <= over || over > under)) { room = over; y = of.y - AIR - Math.min(whole, over); }
  const high = whole <= room ? whole : wholeLines(tip, room - FOOT) + FOOT;
  if (whole > room) tip.dataset["on"] = ""; else delete tip.dataset["on"];
  for (const [key, to] of Object.entries({ x: of.x, y, h: high })) app.style.setProperty(`--said-${key}`, `${to.toFixed(1)}px`);
}
/** How far down the last line goes that ends above `most`. */
function wholeLines(tip: HTMLElement, most: number): number {
  const range = document.createRange(), a = tip.getBoundingClientRect(), k = a.height / tip.offsetHeight || 1;
  range.selectNodeContents(tip);
  return Math.max(most / 2, ...[...range.getClientRects()].filter((r) => r.width > 0 && r.height < 60 * k).map((r) => (r.bottom - a.top) / k + tip.scrollTop + 2).filter((y) => y <= most));
}

/** What it would say without the relics that change it. */
export const Lacks = (props: { readonly by: readonly string[]; readonly says: string }): ReactNode =>
  <span className="m-without">Without {props.by.map((name, i) => <b key={name}>{i === 0 ? "" : i === props.by.length - 1 ? " and " : ", "}{name}</b>)}: {props.says}</span>;

/** What it becomes, its new words marked; and where her relics change what is printed on it, which they are and what that is. */
export const Becomes = (props: { readonly face: CardFace; readonly relics: readonly string[] }): ReactNode => {
  const up = betterWith(props.face, props.relics), { printed, by } = underRelics(props.face, props.relics), head = useRef<HTMLSpanElement>(null);
  // Held, it has more to it than pointed at, and its letters may come after it.
  useLayoutEffect(() => {
    const tip = head.current?.closest<HTMLElement>(".tip");
    if (tip == null) return;
    lay(tip);
    const grows = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => lay(tip)), goes = (): void => void tip.toggleAttribute("data-ends", tip.scrollTop + tip.clientHeight >= tip.scrollHeight - 4);
    for (const el of tip.children) grows?.observe(el);
    tip.addEventListener("scroll", goes, { passive: true });
    return () => { grows?.disconnect(); tip.removeEventListener("scroll", goes); };
  });
  // Marked as the shell marks its own (ui/Tip.tsx `CardSection`).
  return <div data-explain-card={props.face.title} data-upgrades="" data-upgrades-none={up === undefined ? "" : undefined}>
    <span ref={head} className="m-becomes-head">{up === undefined ? "No further upgrade." : "Upgraded"}</span>
    {up !== undefined && (
      <span className="m-entry m-becomes" data-upgrade="1" data-kind={up.kind} data-rarity={up.rarity}>
        <Initial cost={up.cost} />
        <b className="m-entry-name"><span><Named face={up} /></span></b>
        <span className="m-entry-says" data-words="rules"><RulesText text={up.text} was={props.face.text} size={15} tips={false} /></span>
      </span>
    )}
    {by.length > 0 && <Lacks by={by} says={printed} />}
  </div>;
};

const SAID = TIP;
export const SAID_CSS = `
${SAID} { box-sizing: border-box; left: var(--said-x) !important; top: var(--said-y) !important; width: var(--said-w) !important; max-width: none !important; max-height: var(--said-h) !important; --fs-sm: var(--said-e); scrollbar-width: none; }
/* Where it goes on, it has the foot of every list that does. */
${SAID}[data-on]::after { content: ""; display: block; position: sticky; bottom: -7px; height: ${FOOT}px; margin: 0 -10px -7px; background: ${hangs()} 50% 4px / 260px auto no-repeat, inherit; } ${SAID}[data-on][data-ends]::after { visibility: hidden; }
/* Its name stands on the page already. */
${SAID} > .display, ${SAID} > [data-tip-head] > .display { position: absolute; width: 1px !important; height: 1px; overflow: hidden; clip-path: inset(50%); }
/* What it is, the way to the wiki and the way out stand in one row at its head. */
${SAID} > [data-tip-head] { height: 44px; margin: -7px -10px -37px !important; padding: 0 6px 0 10px !important; align-items: center !important; flex-wrap: nowrap !important; }
${SAID} > [data-tip-head] > div { align-items: center !important; } ${SAID} :is([data-tip-wiki], [data-tip-close]) { margin: 0 !important; } ${SAID} > [data-tip-head] > :is([data-tip-close], div) { margin-left: auto !important; }
/* Drawn on, the rest goes in under that row: its name stood through "Wiki" on a small phone (2026-12-24). */
.tip > [data-tip-head] ~ * .m-becomes-head { position: relative; z-index: 2; width: max-content; height: 37px; margin: -11px 0 0; }
/* The way out of anything, and the way to the wiki, are ink on the leaf and no boxes. */
:is([data-control="drawer-close"], [data-tip-close], [data-tip-wiki]), :is([data-control="drawer-close"], [data-tip-close], [data-tip-wiki]):is(:hover, :active) { min-width: 44px; min-height: 44px; background: none !important; border: none !important; border-image: none !important; box-shadow: none !important; color: ${INK.iron}; font-size: 25px !important; line-height: 1; }
[role="dialog"]:not([data-sheet]) [data-control="drawer-close"][data-control] { font-size: 33px !important; }
:is([data-control="drawer-close"], [data-tip-close]):hover { color: ${INK.hornDark}; }
[data-tip-wiki], [data-tip-wiki]:is(:hover, :active) { font-family: var(--font-display); font-size: 17px !important; text-decoration: underline ${INK.horn} 2px; text-underline-offset: 5px; } [data-tip-wiki]:hover { text-decoration-thickness: 4px; }
/* Held by a mouse, it has the mark of that beside its way out. */
${SAID} > [data-tip-head] > [data-held-mark] { margin: 0 0 0 auto !important; } ${SAID} > [data-tip-head] > [data-held-mark] ~ [data-tip-close] { margin-left: 0 !important; }
${SAID} [data-tip-terms] { display: none !important; }
.m-without { display: block; margin: 4px 0 6px; font-size: var(--said-e); line-height: 1.17; }
.m-becomes-head { display: flex; align-items: center; line-height: 1.1; font-size: var(--said-e); font-style: italic; }
.m-becomes { --e: var(--said-e); --name: 1.85; margin: 4px 0 8px; } .m-becomes .m-entry-name { height: auto; min-height: calc(var(--name) * var(--e)); }
`;
