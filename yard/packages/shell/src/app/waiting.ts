// The page that says the game is on its way: its name over a moving line. A game's page opens on it before its script has
// come (node/waiting.ts writes it into the built page, where no other file has loaded, so its look is all its own), and
// it stands in place of a fight whose stage is still coming (App.tsx). Its words stand in the game's own faces where the page
// has them. The line alone is in a panel whose words are
// coming (wiki/Layer.tsx).

import type { CSSProperties, ReactElement } from "react";
import { createElement as h } from "react";

/** The page's colours: the ground, the words on it, and the line's moving part; and `letters`, the family its words are in, absent the device's. */
export type WaitingInks = { readonly ground: string; readonly paper: string; readonly hot: string; readonly letters?: string };

/** The skin's own, once the page has it. */
export const SKIN_INKS: WaitingInks = { ground: "var(--ground)", paper: "var(--on-ground, var(--paper))", hot: "var(--hot)", letters: "var(--font-display)" };

const MOVES = "@keyframes yard-waiting{to{transform:translateX(150%)}}@media (prefers-reduced-motion:reduce){[data-loading] i{animation-duration:6s!important}}";
const LINE: CSSProperties = { display: "block", width: "min(240px,60vw)", height: 4, borderRadius: 2, overflow: "hidden", background: "color-mix(in srgb,currentColor 25%,transparent)" };

/** The moving line. */
export function Moving(props: { readonly hot: string }): ReactElement {
  const run: CSSProperties = { display: "block", width: "40%", height: "100%", borderRadius: 2, background: props.hot, animation: "yard-waiting 1.3s ease-in-out infinite alternate" };
  return h("span", { "data-loading": "", style: LINE }, h("style", { dangerouslySetInnerHTML: { __html: MOVES } }), h("i", { style: run }));
}

/** `says`: words under the line, for a page the player pressed his way to. */
export function Waiting(props: { readonly title: string; readonly inks: WaitingInks; readonly at: "fixed" | "absolute"; readonly says?: string }): ReactElement {
  const { inks } = props;
  const page: CSSProperties = { position: props.at, inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: 24, background: inks.ground, color: inks.paper, font: `700 clamp(28px,5vw,60px)/1.1 ${inks.letters ?? "system-ui,sans-serif"}`, fontSynthesis: "none", textAlign: "center" };
  return h(
    "div",
    // Nothing else stands on it: the page before it stays as long as this one would (whole.ts `BARE`).
    { "data-loading-page": "bare", role: "status", "aria-label": `${props.title} is loading`, style: page },
    h("span", null, props.title),
    h(Moving, { hot: inks.hot }),
    props.says === undefined ? null : h("span", { style: { fontSize: 18, fontWeight: 400, fontFamily: "var(--font-body,inherit)" } }, props.says),
  );
}
