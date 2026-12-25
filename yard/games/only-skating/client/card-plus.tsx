// The small + of a card that is fixed.
//
// 2026-12-24, the owner, for every game: "cards should show if they have an upgrade or not. Little + next to the card
// title!" An exact wish: it stays through later changes. So wherever a card stands or is spoken of, a fixed one bears it:
//   its name in a sentence, a tooltip or a label: core's `cardLabel`, or `faceTitle` for a face the shell draws;
//   its name on a card: the shell's own frame, outside the part of the title that shrinks;
//   its name in a phone's one row of Styles in play, which cuts it at its end: `CutPlus`, behind what is left of it;
//   its picture with no name on it: `CardPicture`, the + in the corner where its title would end.
// Nothing else reads a card's bare name or its bare picture (test/card-plus.test.tsx draws every page with a deck of
// fixed cards and looks for one).

import type { CSSProperties } from "react";
import { useLayoutEffect } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { look } from "./art.tsx";

/** A face's name as it is said (`faceOf` in table.tsx leaves the last + of it to the frame that draws it). */
export const faceTitle = (f: Pick<CardFace, "title" | "upgraded">): string => `${f.title}${f.upgraded ? "+" : ""}`;

/** A card where only its picture stands. */
export type SmallCard = { readonly art: string; readonly fixed: boolean };

/** The picture of a card of hers, or null where none is painted. */
export function smallCard(c: Pick<CardFaceView, "card" | "tierMark"> | undefined): SmallCard | null {
  const art = c === undefined ? null : look.cardArt(c.card as string);
  return art === null ? null : { art, fixed: c!.tierMark.plus > 0 };
}

/** The + by itself, on the black a card's name stands on, over a picture `h` px high whose box is its own frame of reference. */
export function PicturePlus(props: { readonly h: number; readonly style?: CSSProperties }) {
  const px = Math.max(11, Math.min(20, Math.round(props.h * 0.38)));
  return (
    <svg data-plus="true" aria-hidden="true" width={px} height={px} viewBox="0 0 12 12" style={{ position: "absolute", right: 0, top: 0, display: "block", ...props.style }}>
      <path d="M0 0H12V12H3.5A3.5 3.5 0 0 1 0 8.5Z" fill="var(--ink)" />
      <path d="M6 2.3V9.7M2.3 6H9.7" stroke="var(--paper)" strokeWidth={2.3} />
    </svg>
  );
}

/** The narrowest picture that is a card one can tell, and bears its +: on a phone the deck's sign has three of 9 px, and a + would be all there is of them. */
const TOLD = 16;
/** A card's picture alone, `w` by `h` px, filling the positioned box it is put in; `plus`: where its + lies, if not in the corner. */
export function CardPicture(props: { readonly of: SmallCard; readonly w: number; readonly h: number; readonly plus?: CSSProperties }) {
  return (
    <>
      <Art artKey={props.of.art} w={props.w} h={props.h} fit="cover" />
      {props.of.fixed && props.w >= TOLD && <PicturePlus h={props.h} {...(props.plus === undefined ? {} : { style: props.plus })} />}
    </>
  );
}

/** How far right the first `n` letters of a name reach, and how far they are seen, in px of the page. */
function rightOf(name: HTMLElement, n: number): number {
  const range = document.createRange();
  range.setStart(name.firstChild!, 0);
  range.setEnd(name.firstChild!, n);
  return range.getBoundingClientRect().right;
}
const ends = (name: HTMLElement): number => name.getBoundingClientRect().right + 0.5;
/** As much of a Style's name as tells it from the others: about three letters of the phone's text. */
const TELLS = 21;
/** Whether the row leaves out its signs: some name shows less than tells it, of the `whole` it is, in px. */
export const signsGo = (names: readonly { readonly shown: number; readonly whole: number }[]): boolean => names.some((n) => n.shown < Math.min(TELLS, n.whole));
/**
 * What a phone's Styles in play keep when their `rows` are full: with two of them each row then has half of them, side by side. The shell's plaque (ui/InPlay.tsx) cuts a name at its
 * end and gives the room to the sign before it, which every Style shares, and to the count behind it. So where a name
 * would keep less than TELLS, the whole row leaves its signs out (ROW); and the + that is cut off with the end of a name comes
 * again behind what is left of it, before the count. `on`: what the row shows and how wide it is, for it is measured
 * anew when that changes.
 */
export function CutPlus(props: { readonly on: string; readonly rows: number }) {
  useLayoutEffect(() => {
    const row = document.querySelector<HTMLElement>('[data-region="in-play"]');
    if (row === null) return;
    const plaques = [...row.querySelectorAll<HTMLElement>("[data-in-play]")].map((plaque) => ({ plaque, name: plaque.querySelector<HTMLElement>(".display > span") }));
    row.removeAttribute("data-no-signs");
    row.removeAttribute("data-halved");
    if (new Set(plaques.map((p) => p.plaque.offsetTop)).size > props.rows) {
      row.style.setProperty("--across", `${Math.ceil(plaques.length / props.rows)}`);
      row.setAttribute("data-halved", "");
    }
    for (const { plaque, name } of plaques) {
      plaque.removeAttribute("data-cut-plus");
      name?.style.removeProperty("clip-path");
    }
    if (signsGo(plaques.flatMap(({ name }) => (name === null ? [] : [{ shown: name.clientWidth, whole: name.scrollWidth }])))) row.setAttribute("data-no-signs", "");
    for (const { plaque, name } of plaques) if (name?.textContent?.endsWith("+") === true && rightOf(name, name.textContent.length) > ends(name)) plaque.setAttribute("data-cut-plus", "");
    // Whole letters only: no sliver of the next one, nor of the + that is cut before the one that stands.
    for (const { plaque, name } of plaques) {
      const words = name?.textContent ?? "";
      let n = words.length - (plaque.hasAttribute("data-cut-plus") ? 1 : 0);
      if (name === null || (n === words.length && rightOf(name, n) <= ends(name))) continue;
      while (n > 1 && rightOf(name, n) > ends(name)) n--;
      name.style.clipPath = `inset(0 ${name.getBoundingClientRect().right - rightOf(name, n)}px 0 0)`;
    }
  }, [props.on, props.rows]);
  return <style>{ROW}</style>;
}
/** The + stands before the count, which is the plaque's second span; in a full row the count stands on the plaque's corner and takes no room of the name. */
const ROW = `[data-halved] { display: grid !important; grid-template-columns: repeat(var(--across), minmax(0, auto)); justify-content: start; }
[data-no-signs] { gap: 4px !important; }
[data-no-signs] .display { padding: 0 3px !important; }
[data-no-signs] .display > svg { display: none; }
[data-no-signs] .display > span:nth-of-type(2):not([data-lit]) { position: absolute; top: -8px; right: -4px; padding: 1px 2px; background: var(--chip); border-radius: 3px; }
[data-cut-plus] > .display { gap: 1px !important; }
[data-cut-plus] > .display::after { content: "+"; flex: none; order: 1; }
[data-cut-plus] > .display > span:nth-of-type(n+2) { order: 2; }`;
