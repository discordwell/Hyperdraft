// A painting on its way to a page. Its own small copy stands in its place, where the page was opened with one (the build
// writes in those the title brings, packages/shell/src/art/use-coming.ts), and the painting takes it over in one frame,
// whole. On a line of 75 KB a second half of the title stood empty for ten seconds, and then she came from the head down (2026-12-23).

import type { CSSProperties } from "react";
import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { stillOf } from "../../../../packages/shell/src/art/coming.ts";
import type { Coming, Lies } from "../../../../packages/shell/src/art/use-coming.ts";
import { useComing } from "../../../../packages/shell/src/art/use-coming.ts";

const NOTHING = (): string => svgUrl('<svg xmlns="http://www.w3.org/2000/svg"/>');
/** In Node, where the build draws the title, a picture's address is its file's, and the build looks for it by its path (packages/shell/node/early.ts `fileOf`). */
const pathOf = (url: string): string => url.replace(/^file:\/\//, "");
/** How the sheet of rules lays it in its frame. How wide its small copy is `Brings` says, and nobody else. */
type Laid = Omit<Lies, "across">;
export const usePainting = (url: string, lies: Laid): Coming => useComing(pathOf(url), NOTHING, { ...lies, across: 0 });

export function Painting(props: { readonly url: string; readonly lies: Laid; readonly className?: string; readonly of?: string | undefined; readonly style?: CSSProperties }) {
  const here = usePainting(props.url, props.lies);
  return <img ref={here.ref} src={here.src} className={props.className} data-of={props.of} alt="" draggable={false} onLoad={here.onLoad} onError={here.onError} style={{ ...props.style, ...here.style }} />;
}

/** The small copies the page is opened with, each so many px wide: the build writes in those it finds on the title. Every KB of them holds the title back by a seventieth of a second on such a line. */
export function Brings(props: { readonly of: readonly (readonly [url: string, px: number])[] }) {
  if (typeof document !== "undefined") return null;
  return <>{props.of.map(([url, px]) => { const still = stillOf(pathOf(url), px); return still === null ? null : <i key={url} hidden style={{ backgroundImage: `url("${still}")` }} />; })}</>;
}
