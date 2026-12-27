// The open shell a find is told on, wherever a page has finds: under those lying by one that was beaten or at the old octopus's
// door (lying.tsx), and under those for sale (shop.tsx). Its picture, behind the words of the box that has it.

import { useMemo } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { HOVER } from "./hover.ts";
import { DRAWINGS } from "./later.tsx";
import type { Model } from "./shape.tsx";
import { pageObs } from "./shape.tsx";

/** What `[data-told]` wears, the box with the words; `press`, the button it lies in: it lights up there under the pointer. */
export const toldIn = (press: string): string => `
[data-told] { position: relative; color: var(--ink); text-shadow: none; }
[data-told] > :not(img) { position: relative; }
[data-told] > img { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; transition: filter 120ms; }
${press}:is(${HOVER}, :focus-visible):enabled [data-told] > img { filter: drop-shadow(0 0 1.5px var(--focus)) drop-shadow(0 0 1.5px var(--focus)) drop-shadow(0 0 10px var(--focus)); }
`;

/** `w` by `h`, as large as the box about is; `seed`: which of them, by its thing's name. */
export function Shell(props: { readonly w: number; readonly h: number; readonly seed: string }) {
  const { w, h } = props, act = pageObs(useSnap().model as Model)?.run.act ?? 1;
  const seed = [...props.seed].reduce((n, c) => n + c.charCodeAt(0), 0);
  const { it } = useLater(DRAWINGS);
  const art = useMemo(() => it?.shellArt(act, w, h, seed) ?? null, [it, act, w, h, seed]);
  return art === null ? null : <img aria-hidden="true" alt="" draggable={false} src={art} />;
}
