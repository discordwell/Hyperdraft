// What a page of the road stands on: its place on the sea's own stage once that has it, and till then its picture, which
// thins away before it.

import { useState } from "react";
import { usePlaceOnSea } from "../sea.tsx";
import type { Picture } from "./place.tsx";

export type Stands = { readonly open: boolean; readonly picture?: Picture; readonly goes?: () => void; readonly shade: string };
/** `shades`: what lies over the picture, and what over the place. */
export function useStands(place: string, picture: () => Picture, shades: { readonly painted: string; readonly open: string }): Stands {
  const open = usePlaceOnSea(place), [gone, setGone] = useState(open);
  if (gone && !open) setGone(false);
  return { open, shade: open ? shades.open : shades.painted, ...(gone ? {} : { picture: picture() }), ...(open && !gone ? { goes: () => setGone(true) } : {}) };
}
