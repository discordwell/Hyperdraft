// What the page's window is filled with: the address of its script, and the document it runs in. Fetched when a run is
// opened (play.tsx), and in the browser only.

import pageUrl from "../play/grid/shadow/page.js?worker&url";
import tableCss from "../play/grid/board/table.css?inline";
import { FONT_CSS } from "./theme.ts";

export { pageUrl };
export const HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Slow Ahead</title><style>${FONT_CSS}${tableCss}</style></head><body><div id="table"></div></body></html>`;
