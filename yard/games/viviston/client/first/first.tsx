// The title before its script has come (asked for so, 2026-12-23: the very first paint is the title page itself, and it is one picture that
// fills). The build draws the title in Node (the shell's `node/early.ts`) and writes it into the page: its words, its buttons, the sky small,
// and a picture of her (`bake.mjs`). What lies behind the page is then taken over as it stands (`her-layer.tsx` `under`), and the sky and she
// herself come up over their own pictures: nothing that was there goes away.

import type { ReactNode } from "react";
import { stillOf } from "../../../../packages/shell/src/art/coming.ts";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { painted } from "../art.ts";
import { CSS } from "../css.ts";
import type { Stand } from "../her-layer.tsx";
import { MOVE_CSS } from "../move/css.ts";
import { LOOK_TITLE_CSS } from "../../look/title-css.ts";
import { wanted } from "../../look/wanted.ts";
import { TITLE_CSS } from "../spine.ts";
import picture from "./her.webp?inline";
import at from "./her.json";

/** What of the game's style sheets the title is drawn with. */
const WORN = /\.hf-(?:title|name|hook|ways|new|go|plain|corner|which|notice|open|sky|place|light|fog|water|her|first|mark)(?![\w-])|#hf-under/;
const MOVES = /^@keyframes hf-(?:sail|drift|first)\b/;
/** The rules of a sheet, each whole. */
function* rules(sheet: string): Iterable<string> {
  const css = sheet.replace(/\/\*[^]*?\*\//g, "");
  let from = 0, deep = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === "{") deep++;
    else if (css[i] === "}" && --deep === 0) { yield css.slice(from, i + 1).trim(); from = i + 1; }
  }
}
const worn = (rule: string): boolean => {
  const on = rule.slice(0, rule.indexOf("{")).trim();
  if (on.startsWith("@")) return MOVES.test(on);
  if (/\[data-(?:page|place|act|came)(?!="title")[^\]]*\]/.test(on) && !on.includes('="title"')) return false;
  return WORN.test(on) || (/^\.hf(?![-\w])/.test(on) && !/[.#](?!hf(?![-\w]))/.test(on));
};
/** Its buttons look as they will, and one that was pressed stays in until the script has done what it asks. */
const GROUND = wanted ? "#0d0310" : "var(--game-dusk)", FIRST = `
html, body, #hf-under, .hf-water[data-place="title"] { background: ${GROUND}; }
[data-early] { --font-display: "First Serif", "Averia Serif", Georgia, serif; --font-body: "First Sans", "Averia Sans", sans-serif; }
[data-early] > [role="status"]:not(:has([data-lost])) { display: none !important; } [data-early] > [role="status"] { bottom: 62% !important; }
[data-early] .hf button { opacity: 1; cursor: pointer; }
[data-early] .hf button[data-kept-press] { scale: .965; filter: brightness(1.16); }
[data-early] .hf button small { visibility: hidden; } [data-early] .hf .hf-open { opacity: .86; }
/* Nothing is drawn in these before the script. */ [data-early] :is(.hf-sheet, .hf-hold, .hf-front) { display: none; }
[data-early] :is(.hf-water, .hf-her) { animation: hf-first .5s ease-out both; } @keyframes hf-first { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { [data-early] * { animation: none !important; } }`;
let sheet = "";
const css = (): string => (sheet ||= [CSS, MOVE_CSS, ...(wanted ? [TITLE_CSS, LOOK_TITLE_CSS] : [])].flatMap((all) => [...rules(all)]).filter(worn).join("\n") + FIRST);

/** `other`: the run that goes on has made another of her, so she is only seen as a shape in the dark until she comes. */
export function First({ stand, other }: { readonly size: DesignBox; readonly stand: Stand; readonly other: boolean }): ReactNode {
  const sky = wanted ? null : painted("sky/title"), still = sky === null ? null : stillOf(sky, 1800);
  return (
    <>
      <style>{css()}</style>
      <div id="hf-under">
        <div className="hf-water" data-place="title">
          {/* The new look stands on black, and she comes up on it herself. */}
          {!wanted && still !== null && <i className="hf-sky" style={{ backgroundImage: `url("${still}")` }} />}
          {!wanted && <div className="hf-place"><i className="hf-light" /><i className="hf-fog" /><i className="hf-fog" data-near="true" /></div>}
        </div>
        <div className="hf-sheet" /><div className="hf-hold" />
        <div className="hf-her">{!wanted && <i className="hf-first" {...(other ? { "data-other": "true" } : {})} style={{ left: stand.x + at.x * stand.w, top: stand.y + at.y * stand.w, width: at.w * stand.w, height: at.h * stand.w, backgroundImage: `url("${picture}")` }} />}</div>
        <div className="hf-front" />
      </div>
    </>
  );
}

/** Takes what stood behind the title out of the page the build drew, before the script's own page takes that one's place. */
export function takeOver(layers: HTMLElement): void {
  const her = layers.querySelector<HTMLElement>(".hf-first"), r = her?.getBoundingClientRect();
  document.body.prepend(layers);
  if (her && r) { Object.assign(her.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` }); addEventListener("resize", () => her.remove(), { once: true }); }
}
/** She is there herself, and has come up over her picture. */
export function pictureGoes(): void {
  const her = document.querySelector<HTMLElement>("#hf-under .hf-first");
  if (her === null) return;
  setTimeout(() => { her.style.transition = "opacity .4s"; her.style.opacity = "0"; }, 400);
  setTimeout(() => her.remove(), 900);
}
/** The place on the water that the build drew gives way to the script's, which is the same: it does not come up anew. True where there was one. */
export function placeGoes(water: HTMLElement): boolean {
  const old = water.querySelector(":scope > .hf-place:not([data-live])");
  old?.remove();
  return old !== null;
}
/** The sky comes up over the small one, or out of the dark, once it can be drawn: only the first of the page does, for the others are fetched before they are wanted. */
let first = true;
export function skyComes(sky: HTMLElement, url: string, calm: boolean): void {
  if (!first) return;
  first = false;
  const small = sky.parentElement?.querySelector<HTMLElement>(":scope > .hf-sky:not([data-of])");
  sky.style.opacity = "0";
  const image = Object.assign(new Image(), { fetchPriority: "high", src: url });
  image.decode().catch(() => undefined).then(() => { sky.style.transition = calm ? "" : "opacity .7s ease-out"; sky.style.opacity = ""; setTimeout(() => small?.remove(), 800); });
}
