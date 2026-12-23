// What is said of a card pointed at on a page of entries: the words of the game in it, and what it becomes, written as an
// entry. The shell would lay it out by the thing pointed at; it lies where the page has told it to before it comes.

import type { ReactNode } from "react";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { betterWith, underRelics } from "../pack.tsx";
import { INK } from "../inks.ts";
import { Initial, nameOf } from "./entry.tsx";

/** What it leaves free between it and the thing it is of, too little for what is under it to look out there, and at the window's edge, px; and how high the longest is, in the size of its letters. */
const AIR = 2, EDGE = 12, LONGEST = 16;
/** It lies under `of`, or over it where a long one has no room there, as wide as `of` and in letters of `e` px. */
export function saidAt(app: HTMLElement, of: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }, e: number): void {
  const under = app.offsetHeight - of.y - of.h, up = under < LONGEST * e && of.y > under, px = (n: number): string => `${n.toFixed(1)}px`;
  const said = { x: px(of.x), w: px(of.w), top: up ? "auto" : px(of.y + of.h + AIR), foot: up ? px(app.offsetHeight - of.y + AIR) : "auto", h: px(Math.max(under, of.y) - EDGE), e: px(e) };
  for (const [key, to] of Object.entries(said)) app.style.setProperty(`--said-${key}`, to);
}

/** What it becomes, its new words marked; and where her relics change what is printed on it, which they are and what that is. */
export const Becomes = (props: { readonly face: CardFace; readonly relics: readonly string[] }): ReactNode => {
  const up = betterWith(props.face, props.relics), { printed, by } = underRelics(props.face, props.relics);
  return <>
    <span className="m-becomes-head">{up === undefined ? "No further upgrade." : "Upgraded"}</span>
    {up !== undefined && (
      <span className="m-entry m-becomes" data-kind={up.kind} data-rarity={up.rarity}>
        <Initial cost={up.cost} />
        <b className="m-entry-name">{nameOf(up)}</b>
        <span className="m-entry-says" data-words="rules"><RulesText text={up.text} was={props.face.text} size={15} tips={false} /></span>
      </span>
    )}
    {by.length > 0 && <span className="m-without">Without {by.map((name, i) => <b key={name}>{i > 0 && " and "}{name}</b>)}: {printed}</span>}
  </>;
};

const SAID = ".tip:has(.m-becomes-head)";
export const SAID_CSS = `
${SAID} { left: var(--said-x) !important; top: var(--said-top) !important; bottom: var(--said-foot) !important; width: var(--said-w) !important; max-width: none !important; max-height: var(--said-h) !important; --fs-sm: var(--said-e); }
/* Its name stands on the page already. */
${SAID} > .display, ${SAID} > [data-tip-head] > .display { position: absolute; width: 1px !important; height: 1px; overflow: hidden; clip-path: inset(50%); }
${SAID} > [data-tip-head] { position: relative !important; margin-bottom: -44px !important; background: none !important; }
${SAID} :is([data-tip-wiki], [data-tip-close]) { margin-top: 2px !important; } ${SAID} > [data-tip-head] > [data-tip-close] { margin-left: auto !important; }
/* The way out of anything, and the way to the wiki, are ink on the leaf and no boxes. */
:is([data-control="drawer-close"], [data-tip-close], [data-tip-wiki]), :is([data-control="drawer-close"], [data-tip-close], [data-tip-wiki]):is(:hover, :active) { min-width: 44px; min-height: 44px; background: none !important; border: none !important; border-image: none !important; box-shadow: none !important; color: ${INK.iron}; font-size: 25px !important; line-height: 1; }
[role="dialog"]:not([data-sheet]) [data-control="drawer-close"][data-control] { font-size: 33px !important; }
:is([data-control="drawer-close"], [data-tip-close]):hover { color: ${INK.hornDark}; }
[data-tip-wiki], [data-tip-wiki]:is(:hover, :active) { font-family: var(--font-display); font-size: 17px !important; text-decoration: underline ${INK.horn} 2px; text-underline-offset: 5px; } [data-tip-wiki]:hover { text-decoration-thickness: 4px; }
${SAID} [data-tip-terms] { display: none !important; }
.m-without { display: block; margin: 4px 0 6px; font-size: var(--said-e); line-height: 1.17; }
.m-becomes-head { display: flex; align-items: center; line-height: 1.1; font-size: var(--said-e); font-style: italic; } .tip > [data-tip-head] ~ * .m-becomes-head { min-height: 48px; max-width: 120px; }
.m-becomes { --e: var(--said-e); --name: 1.85; margin: 4px 0 8px; } .m-becomes .m-entry-name { height: auto; min-height: calc(var(--name) * var(--e)); }
`;
