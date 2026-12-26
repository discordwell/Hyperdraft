// The title before its script has come (asked for so, 2026-12-23: the very first paint is the title page itself, and it is one picture that
// fills). The build draws the title in Node (the shell's `node/early.ts`) and writes it into the page: its words, its buttons
// and a picture of her (`bake.mjs`): she is the first thing anybody sees of this game (asked for so, 2026-12-24). What lies behind the page is then taken over as it
// stands (`her-layer.tsx` `under`), and she herself takes the place of her picture when all of her is there (`stands.ts`).

import type { ReactNode } from "react";
import { CSS } from "../css.ts";
import type { Stand } from "../her-layer.tsx";
import { MOVE_CSS } from "../move/css.ts";
import { LOOK_TITLE_CSS } from "../../look/title-css.ts";
import { lies } from "../../look/flank.ts";
import { inked, styleA } from "../../look/dress.ts";
import { wanted } from "../../look/wanted.ts";
import { cloth } from "../ink/cloth.ts";
import { IN, INK_SHEET, SKIES } from "../ink/sheet.ts";
import { stillOf } from "../../../../packages/shell/src/art/coming.ts";
import plumHer from "./her.webp?inline";
import plumLoad from "./load.webp?inline";
import plumWork from "./work.webp?inline";
import plumBaked from "./her.json";
import inkHer from "./ink/her.webp?inline";
import inkLoad from "./ink/load.webp?inline";
import inkWork from "./ink/work.webp?inline";
import inkShut from "./ink/shut.webp?inline";
import inkBaked from "./ink/her.json";

/** What of the game's style sheets the title is drawn with. */
const WORN = /\.hf-(?:title|name|hook|ways|start|steel|go|plain|corner|which|notice|open|sky|place|light|fog|water|her|first|mark)(?![\w-])|#hf-under/;
const MOVES = /^@keyframes hf-(?:sail|drift)\b/;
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
@media (prefers-reduced-motion: reduce) { [data-early] * { animation: none !important; } }`;
/** In ink: the same sheets as the game wears them, its own after them, and for the sky its very small copy, which the page has in itself; the painting is asked for with the page, before its script, and comes over that (`Sky`; reported 2026-12-26: the title stood for seconds without it). The page has no `data-dress` yet: what stands for it weighs as much. */
const SKY = styleA ? "linear-gradient(180deg, #caabcb, #cfaecc 25%, #deb6ce 50%, #f3c4cc 75%, #fcdcc7)" : "linear-gradient(180deg, #c4acc3, #cfb0bf 25%, #e2b7be 50%, #f1c2ba 75%, #fad3b9)", FIRST_INK = `
html, body { background: ${SKY} fixed; } #hf-under { background: none; } :root:root #hf-under .hf-water.hf-water[data-place="title"] { background: ${SKY} !important; } :root:root #hf-under .hf-water.hf-water > .hf-sky1.hf-sky1 { display: block !important; position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background-size: cover; background-position: center; }
[data-early] { --font-display: "Hold Fast Caps", sans-serif; --font-body: "Hold Fast Hand", sans-serif; }`;
const inInk = (): readonly string[] => [...rules(INK_SHEET ?? "")].filter((rule) => worn(rule.replaceAll(IN, "")) || /--rim-of:|-webkit-text-stroke/.test(rule)).map((rule) => rule.replaceAll(IN, ":root:root"));
let sheet = "";
const css = (): string => (sheet ||= [...[CSS, MOVE_CSS, ...(wanted ? [LOOK_TITLE_CSS] : [])].flatMap((all) => [...rules(cloth(all))]).filter(worn), ...(inked ? inInk() : [])].join("\n") + FIRST + (inked ? FIRST_INK : ""));

/** Her body with its doors open, as it is at the start of every run; what is about her on the title besides, her containers and her hands at work with two of them; and her containers on the first page of a run (`bake.mjs`). Where each lies in her painting (`look/flank.ts`), in dots of that. */
const [her, load, work, { cuts }] = inked ? [inkHer, inkLoad, inkWork, inkBaked] : [plumHer, plumLoad, plumWork, plumBaked];
type Picture = keyof typeof cuts | "shut";
/** Whoever has not read the intro sees her shut, with no arm and no container, from the first paint on (`title.tsx`). */
const UNTOLD = `
:root:not([data-early-knows~="comic"]) .hf-first:not([data-of="shut"]), :root[data-early-knows~="comic"] .hf-first[data-of="shut"] { display: none !important; }`;
/** Where it lies for the middle of her place and her length, in the same measure. */
function lay(of: Picture, place: { readonly x: number; readonly y: number }, long: number): Record<"left" | "top" | "width" | "height", number> {
  const { x, y, k } = lies(place, long), cut = (cuts as Readonly<Record<Picture, typeof cuts.her>>)[of];
  return { left: x + cut.x * k, top: y + cut.y * k, width: cut.w * k, height: cut.h * k };
}

/** The first act's sky: the page before the script asks for a picture whose small copy it shows (the shell's `app/early.ts`, `comingPictures`). So broad is it drawn as its copy is measured by, px. */
const BROAD = 300;
function Sky(): ReactNode { const still = stillOf(SKIES[0], BROAD); return still === null ? null : <img alt="" className="hf-sky1" style={{ backgroundImage: `url("${still}")` }} />; }
/** `other`: the run that goes on has made another of her. What she carries there comes with her, and nothing that stood here goes away for it. */
export function First({ stand, other }: { readonly stand: Stand; readonly other: boolean }): ReactNode {
  return (
    <>
      <style>{inked ? css() + UNTOLD : css()}</style>
      <div id="hf-under" data-first="">
        <div className="hf-water" data-place="title">{inked && <Sky />}</div><div className="hf-sheet" /><div className="hf-hold" />
        <div className="hf-her">
          <i className="hf-first" data-of="her" style={{ ...lay("her", stand, stand.w), backgroundImage: `url("${her}")` }} />
          {inked && <i className="hf-first" data-of="shut" style={{ ...lay("shut", stand, stand.w), backgroundImage: `url("${inkShut}")` }} />}
          {!other && <><i className="hf-first" data-of="work" style={{ ...lay("work", stand, stand.w), backgroundImage: `url("${work}")` }} /><i className="hf-first" data-of="load" hidden style={{ ...lay("load", stand, stand.w), backgroundImage: `url("${load}")` }} /></>}
        </div>
        <div className="hf-front" />
      </div>
    </>
  );
}

/** Her picture lies where she will, in the window's own pixels, on whatever page he has come to before she has. */
export function pictureLies(place: { readonly x: number; readonly y: number }, long: number): void {
  for (const el of document.body.querySelectorAll<HTMLElement>("#hf-under .hf-first")) for (const [side, px] of Object.entries(lay(el.dataset["of"] as Picture, place, long))) el.style.setProperty(side, `${px}px`);
}
/** The sky comes up out of the dark once it can be drawn: only the first of the page does, for the others are fetched before they are wanted. */
let first = true;
export function skyComes(sky: HTMLElement, url: string, calm: boolean): void {
  if (!first) return;
  first = false;
  sky.style.opacity = "0";
  const image = Object.assign(new Image(), { fetchPriority: "high", src: url });
  image.decode().catch(() => undefined).then(() => { sky.style.transition = calm ? "" : "opacity .7s ease-out"; sky.style.opacity = ""; });
}
