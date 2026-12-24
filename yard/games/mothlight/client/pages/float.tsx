// A card's lantern on the water: the float it stands on, its two posts, the light in it and what of that lies on the sea.

import type { CSSProperties } from "react";
import { crestSvg, floatSvg } from "../skin/float.ts";

/** In widths of a card: what a float takes under it with its light on the water, and what lies between two; in heights, what stands over one. */
export const SITS = { desk: 0.24, phone: 0.1 }, APART = 0.19, ABOVE = 0.03;

const boardOf = (w: number, low: boolean): number => w * (low ? 0.1 : 0.14);

/** What a row of floats and each lantern on it measure by (../skin/float.ts), under cards `w` wide. `low`: a phone's, whose board is thinner. */
export const floatVars = (w: number, low: boolean): CSSProperties => ({ "--sits": `${boardOf(w, low)}px`, "--post": `${Math.max(4, w * 0.026)}px` }) as CSSProperties;

export function Float(props: { readonly w: number; readonly low: boolean }) {
  const w = Math.round(props.w * 1.18), h = Math.round(boardOf(props.w, props.low));
  return (<>
    <span className="float" aria-hidden="true">
      <i className="float-light" />
      <i className="float-paper" />
      <i className="float-post" />
      <i className="float-post" />
      <i className="float-board" dangerouslySetInnerHTML={{ __html: floatSvg(Math.round(props.w * 1.15), h) }} />
    </span>
    <span className="float-sea" aria-hidden="true">
      <i className="float-deep" />
      <i className="float-wet" />
      <i className="float-ring" />
      <i className="float-crest" dangerouslySetInnerHTML={{ __html: crestSvg(w, Math.round(h * 0.8)) }} />
    </span>
  </>);
}
