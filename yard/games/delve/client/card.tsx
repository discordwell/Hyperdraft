// A card as every page of Delve draws it: the shell's card, with the still of its own act in its window (skin/stills.ts) at
// that window's own size, and its sign until the still is there.

import type { ComponentProps, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useDesignBox } from "../../../packages/shell/src/app/box.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card as ShellCard } from "../../../packages/shell/src/ui/card/Card.tsx";
import { askStill, onStill, stillKey, stillOf, stillSize } from "./skin/stills.ts";

/** Every still in whole cells, on the pages the shell draws too (the wiki, a card held in a drag). The run bar's page states it. */
export const STILL_CSS = '[data-art^="card/"] { image-rendering: pixelated; }';

/** The least a window is cut to by its card's words and still holds a picture, in px. */
const LEAST = 14;

/** `card`'s picture for a window `w` by `h` of the page's px, by its key: until it is there the last one made of the card at another size, and null before the first. */
function useStill(card: string | undefined, at: { readonly w: number; readonly h: number } | null, ahead?: string): string | null {
  const px = (useDesignBox()?.scale ?? 1) * (typeof devicePixelRatio === "number" ? devicePixelRatio : 1);
  const size = at === null || at.h < LEAST ? null : stillSize(at.w * px, at.h * px);
  const key = size === null || card === undefined ? null : stillKey(card, size);
  const art = key ?? `card/${card ?? ""}`, read = () => stillOf(art);
  const there = useSyncExternalStore(onStill, read, read) !== null;
  useEffect(() => {
    if (key !== null) askStill(key);
  }, [key]);
  useEffect(() => {
    if (size !== null && ahead !== undefined) for (const id of ahead.split(" ")) askStill(stillKey(id, size), true);
  }, [size, ahead]);
  return there ? art : null;
}

/** `ahead`: the ids of the cards that may come to this one's place, a space between them, pictured once the page's own are. */
export function Card(props: ComponentProps<typeof ShellCard> & { readonly ahead?: string }) {
  const { ahead, ...card } = props, at = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ readonly w: number; readonly h: number } | null>(null);
  // The window is as tall as the card's words leave it (the shell's `fitText`), so its picture is made for what it is.
  useLayoutEffect(() => {
    const pic = at.current?.querySelector<HTMLElement>(".card-window");
    if (pic == null) return;
    const read = () => setSize((was) => (was?.w === pic.offsetWidth && was.h === pic.offsetHeight ? was : { w: pic.offsetWidth, h: pic.offsetHeight }));
    read();
    const seen = new ResizeObserver(read);
    seen.observe(pic);
    return () => seen.disconnect();
  }, []);
  const art = useStill(card.face.id, size, ahead);
  return (
    <span ref={at} style={{ display: "contents" }}>
      <ShellCard {...card} face={{ ...card.face, art }} />
    </span>
  );
}

/** A card's picture by itself, `w` by `h`: on the forge's tile, a phone's block and a phone's hand. Its sign until it is there. */
export function Still(props: { readonly card: string; readonly w: number; readonly h: number; readonly sign: ReactNode }) {
  const key = useStill(props.card, props);
  return key === null ? props.sign : (
    <span style={{ display: "block", width: props.w, height: props.h }}>
      <Art artKey={key} w={props.w} h={props.h} fit="cover" />
    </span>
  );
}
