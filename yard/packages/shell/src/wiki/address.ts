// A place of the wiki in the page's own address, as the wiki's links say it (`#/foes/slag-ladle`): somebody was sent it, or
// pressed such a link with the key that opens a new tab. It is opened once and taken out of the address again, so that a
// page loaded anew in the middle of a run is the run and not the wiki.

import { wiki } from "./store.ts";

/** The place a hash names, or null where it names none of the wiki's. */
export function placeIn(hash: string): string | null {
  if (!/^#\/[a-z]/.test(hash)) return null;
  try {
    return decodeURI(hash.slice(1));
  } catch {
    return null;
  }
}

/** Opens the place the page's address names, and each that comes into it later (an address typed over). */
export function followAddress(): void {
  const look = (): void => {
    const place = placeIn(location.hash);
    if (place === null) return;
    history.replaceState(history.state, "", location.pathname + location.search);
    wiki.open(place);
  };
  look();
  addEventListener("hashchange", look);
}
