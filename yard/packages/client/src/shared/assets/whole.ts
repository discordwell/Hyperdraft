// A picture on its way is not drawn row by row as the line brings it: what stands for it stands until all of it is here
// and unpacked, and then it is there at once.

import type { RefObject } from "react";
import { useLayoutEffect } from "react";

/** Keeps an image element out of sight while its picture comes (theme/css.ts `data-coming`), and takes the small copy from behind it then. `url`: what it shows; null, nothing yet. */
export function useWhole(at: RefObject<HTMLImageElement | null>, url: string | null): void {
  useLayoutEffect(() => {
    const img = at.current;
    if (img === null || url === null) return;
    const here = (): void => {
      delete img.dataset["coming"];
      if (img.style.backgroundImage !== "") img.style.backgroundImage = "none";
    };
    if (img.complete && img.naturalWidth > 0) return here();
    img.dataset["coming"] = "true";
    let live = true;
    const came = () => void img.decode().catch(() => {}).then(() => { if (live) here(); });
    img.addEventListener("load", came);
    return () => {
      live = false;
      img.removeEventListener("load", came);
    };
  }, [at, url]);
}
