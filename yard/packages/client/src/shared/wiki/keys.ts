// The wiki's key on Harrow's pages (the shell's wiki/key.ts says what it does), and where a thing on them leads: the
// page's own explanations say it (ui/Tip.tsx). It takes no key from a page: W and ? were nobody's in a fight or on the map.

import { isWikiKey, openByKey, pointedEl } from "../../../../shell/src/wiki/key.ts";
import { hasPage, pageNamed } from "./pages.ts";
import { termPage } from "./terms.ts";
import { wiki } from "./store.ts";

/** The wiki's page of a thing that explains itself by this title, or null. */
export function pageOfThing(el: Element, title: string): string | null {
  // A place of the office is a thing of the office's by name and says its page beside it (run/hub/Office.tsx).
  const thing = el.getAttribute("data-page") ?? el.getAttribute("data-thing"), term = el.getAttribute("data-term");
  const page = hasPage(thing) ? thing : term !== null ? termPage(term) : pageNamed(title);
  return hasPage(page) ? page : null;
}

/** The key with the wiki shut, on every page and over a drawer. True where it opened the wiki. */
export function wikiTakes(e: KeyboardEvent): boolean {
  if (!isWikiKey(e.key)) return false;
  e.preventDefault();
  const el = pointedEl();
  openByKey(wiki, el === null ? null : pageOfThing(el, el.getAttribute("data-tip") ?? ""), e);
  return true;
}
