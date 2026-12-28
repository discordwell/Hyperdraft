// For a page that draws a picture by its address and nothing in its place while it comes: one that does not come is asked
// for again for as long as the page stands (again.ts). Regression (2026-12-28, a build put up while somebody played): the
// face of who is next and the board under RIDE ON stayed gone for the rest of the fight, though the files were there a minute later.

import { useEffect, useState } from "react";
import { again } from "./again.ts";
import { NOTHING, hasCome, hasLanded } from "./coming.ts";

/** Asks again for `url` while it is `lost`; what is lost, and how to say so. */
function useLost(url: string | null): readonly [lost: boolean, gone: () => void] {
  const [gone, setGone] = useState<string | null>(null), lost = url !== null && gone === url;
  useEffect(() => (lost ? again(url, () => setGone(null)) : undefined), [url, lost]);
  return [lost, () => setGone(url)];
}

/** What an `<img>` is given for its picture: its address, or one with nothing in it while it is asked for again. */
export function useAgain(url: string): { readonly src: string; readonly onError: () => void } {
  const [lost, gone] = useLost(url);
  return { src: lost ? NOTHING : url, onError: gone };
}

/** A picture as a ground ("url(…)", or "none" with no picture): a sheet's own is never asked for twice by a browser, and says nothing when it does not come. */
export function useGround(url: string | null): string {
  const [lost, gone] = useLost(url);
  useEffect(() => {
    if (url === null || lost || hasCome(url)) return;
    const img = new Image();
    img.onload = () => hasLanded(url);
    img.onerror = gone;
    img.src = url;
    return () => {
      img.onload = img.onerror = null;
    };
  }, [url, lost]);
  return url === null || lost ? "none" : `url("${url}")`;
}
