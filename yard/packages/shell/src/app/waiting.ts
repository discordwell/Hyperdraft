// The page that says the game is on its way: its name over a moving line. A game's page opens on it before its script has
// come (node/waiting.ts writes it into the built page, where no other file has loaded, so its look is all its own), and
// it stands over a fight whose stage is still coming (App.tsx).

import type { CSSProperties, ReactElement } from "react";
import { createElement as h } from "react";

/** The page's colours: the ground, the words on it, and the line's moving part. */
export type WaitingInks = { readonly ground: string; readonly paper: string; readonly hot: string };

/** The skin's own, once the page has it. */
export const SKIN_INKS: WaitingInks = { ground: "var(--ground)", paper: "var(--paper)", hot: "var(--hot)" };

const MOVES = "@keyframes yard-waiting{to{transform:translateX(150%)}}@media (prefers-reduced-motion:reduce){[data-loading] i{animation-duration:6s!important}}";
const LINE: CSSProperties = { width: "min(240px,60vw)", height: 4, borderRadius: 2, overflow: "hidden", background: "color-mix(in srgb,currentColor 25%,transparent)" };

/** `says`: words under the line, for a page the player pressed his way to. */
export function Waiting(props: { readonly title: string; readonly inks: WaitingInks; readonly at: "fixed" | "absolute"; readonly says?: string }): ReactElement {
  const { inks } = props;
  const page: CSSProperties = { position: props.at, inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: 24, background: inks.ground, color: inks.paper, font: "700 clamp(28px,5vw,60px)/1.1 system-ui,sans-serif", textAlign: "center" };
  const run: CSSProperties = { display: "block", width: "40%", height: "100%", borderRadius: 2, background: inks.hot, animation: "yard-waiting 1.3s ease-in-out infinite alternate" };
  return h(
    "div",
    { "data-loading": "", role: "status", "aria-label": `${props.title} is loading`, style: page },
    h("style", { dangerouslySetInnerHTML: { __html: MOVES } }),
    h("span", null, props.title),
    h("span", { style: LINE }, h("i", { style: run })),
    props.says === undefined ? null : h("span", { style: { fontSize: 18, fontWeight: 400 } }, props.says),
  );
}
