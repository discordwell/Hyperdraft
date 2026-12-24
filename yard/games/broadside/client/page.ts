// What the page's window is filled with: the address of its script, the one that makes its sound beside it, and the document
// it runs in. Fetched when a run is opened (play.tsx), and in the browser only.

import pageUrl from "../play/grid/shadow/page.js?worker&url";
import steelUrl from "../play/grid/her/steel.worker.js?worker&url";
import { lettered } from "../play/grid/board/letters.js";
import tableCss from "../play/grid/board/table.css?inline";
import { FONT_CSS } from "./theme.ts";

export { pageUrl, steelUrl };
export const HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${FONT_CSS}${lettered(tableCss)}</style></head><body><div id="table"></div></body></html>`;
