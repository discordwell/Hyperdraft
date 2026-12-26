// A picture from the game's art table (SPEC §10): its own picture or the drawing that stands in for it. The stage
// draws its figures and backdrops itself; this is for a page's cards, faces and objects. A picture still on its way
// shows its stand-in in its own box (art/use-coming.ts), so no frame is ever empty.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect } from "react";
import { useStore } from "../app/context.tsx";
import { useComingPart } from "../app/later.ts";
import { stillOf } from "../art/coming.ts";
import { useHeld } from "../art/held.ts";
import { resolveArt, standInUrl, standInWaits } from "../art/resolve.ts";
import { svgUrl } from "../art/seed.ts";
import { smallAddress } from "../art/small.ts";
import type { Lies } from "../art/use-coming.ts";
import { useComing } from "../art/use-coming.ts";

type Props = { readonly artKey: string; readonly w: number; readonly h: number; readonly alt?: string; readonly style?: CSSProperties; readonly fit?: "cover" | "contain" | "fill" };

export function Art(props: Props) {
  const art = useStore().game.art;
  const coming = useComingPart(art.part ?? null);
  if (coming && art.picture(props.artKey) === null) return <span data-art={props.artKey} data-art-status="coming" style={{ display: "block", width: "100%", height: "100%", ...props.style }} />;
  return <Drawn {...props} />;
}

/** How a stand-in lies in its frame (use-coming.ts), by each property's name in a sheet and in React's. */
const LAID = [["background-image", "backgroundImage"], ["background-size", "backgroundSize"], ["background-position", "backgroundPosition"], ["background-repeat", "backgroundRepeat"]] as const;

function Drawn(props: Props) {
  const art = useStore().game.art;
  const size = { w: props.w, h: props.h };
  const r = resolveArt(art, props.artKey, size);
  const waits = r.status === "drawn" ? standInWaits(art, props.artKey, size) : [];
  useHeld(waits);
  const middle = art.middle?.(props.artKey) ?? null;
  const at = props.style?.objectPosition ?? (middle === null ? undefined : middle.map((share) => `${share * 100}%`).join(" "));
  const c = useComing(r.url, () => standInUrl(art, props.artKey, size), { across: props.w, fit: props.fit ?? "cover", ...(typeof at === "string" ? { at } : {}) });
  // A picture's own small copy is seen on whatever ground the game's sheet lays behind its pictures. Regression
  // (2026-12-24): one game's lays one by `background: … !important`, and until they came its cards' pictures were boxes of
  // one colour.
  useLayoutEffect(() => {
    const img = c.ref.current;
    if (img === null || !c.coming || (stillOf(r.url, props.w) ?? smallAddress(r.url)) === null) return;
    for (const [name, is] of LAID) img.style.setProperty(name, String(c.style[is]), "important");
  });
  return (
    <img
      ref={c.ref}
      src={c.src}
      alt={props.alt ?? ""}
      draggable={false}
      data-art={props.artKey}
      data-art-status={r.status}
      data-art-coming={c.mark}
      // The files a drawing is still drawn without: the `<img>` itself is whole, and its frame is not.
      data-art-waits={waits.length === 0 ? undefined : waits.length}
      decoding={c.decoding}
      onLoad={c.onLoad}
      onError={c.onError}
      style={{ display: "block", width: "100%", height: "100%", objectFit: props.fit ?? "cover", ...(at === undefined ? {} : { objectPosition: at }), ...props.style, ...c.style }}
    />
  );
}

const BARE = svgUrl('<svg xmlns="http://www.w3.org/2000/svg"/>');

/** A picture by its file's address, in a place the page makes for it: nothing stands there until it is here, whole (`onHere`, once it is), or its small copy where the page knows how it `lies`. */
export function Picture(props: { readonly url: string; readonly style: CSSProperties; readonly artKey?: string | undefined; readonly lies?: Lies; readonly onHere?: () => void }) {
  const c = useComing(props.url, () => BARE, props.lies ?? null), { onHere } = props;
  useEffect(() => {
    if (!c.coming) onHere?.();
  }, [c.coming]);
  return <img ref={c.ref} src={c.src} alt="" draggable={false} data-art={props.artKey} data-art-coming={c.mark} decoding={c.decoding} onLoad={c.onLoad} onError={c.onError} style={{ ...props.style, ...c.style }} />;
}
