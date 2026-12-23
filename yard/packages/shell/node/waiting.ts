// What stands on a game's page until its script has come and drawn it: the page that says it is on its way
// (src/app/waiting.ts). Until 2026-12-22 the page was empty all that time, and on a slow network the Beast's script took
// more than a minute to come. It stands inside the element the app draws into, so the app's first draw takes its place.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { WaitingInks } from "../src/app/waiting.ts";
import { Waiting } from "../src/app/waiting.ts";

/** The element the app draws into, and the page's own title, as a game's `index.html` writes them. */
const ROOT = '<div id="root"></div>';
const NAME = "<title></title>";

/** The waiting page's markup: whole in itself, for nothing else has loaded when it is read. */
export const waitingPage = (title: string, inks: WaitingInks): string => renderToStaticMarkup(createElement(Waiting, { title, inks, at: "fixed" }));

/** A game's page with the waiting page in it (`page`: the game's own), under the game's name in the browser's tab. A page with no empty root is refused: the game would open on nothing. */
export function withWaitingPage(html: string, title: string, inks: WaitingInks, page: string = waitingPage(title, inks)): string {
  if (!html.includes(ROOT)) throw new Error(`the page has no ${ROOT} to put the waiting page in`);
  const named = renderToStaticMarkup(createElement("title", null, title));
  return html.replace(ROOT, () => `<div id="root">${page}</div>`).replace(NAME, () => named);
}
