// The game's own style sheets, in the order in which they count: of two rules that weigh the same the later one holds. The sheets of the pages that neither the title nor the chart is drawn with come with those pages (`late-css.ts`), each
// into the place that is kept for it here, for they were a sixth of what comes before the title answers (measured 2026-12-24).
import { LOOK_CITY_CSS } from "../look/city/css.ts";
import { LOOK_DRAWER_CSS } from "../look/drawer-css.ts";
import { LOOK_TITLE_CSS } from "../look/title-css.ts";
import { CSS } from "./css.ts";
import { cloth } from "./ink/cloth.ts";
import { INK_SHEET } from "./ink/sheet.ts";
import type { Late } from "./late-css.ts";
import { MOVE_CSS } from "./move/css.ts";
import { SHORT_CSS } from "./short.tsx";
import { BAR_CSS } from "./spine.ts";
import { WAY_CSS } from "./way.ts";

const ORDER: readonly (string | { readonly late: keyof Late })[] = [CSS, { late: "stops" }, MOVE_CSS, { late: "held" }, SHORT_CSS + BAR_CSS, { late: "offers" }, LOOK_CITY_CSS, { late: "ends" }, LOOK_TITLE_CSS + LOOK_DRAWER_CSS, { late: "picked" }, WAY_CSS];
const places = new Map<keyof Late, HTMLStyleElement>();
let here: Late | null = null;

/** Puts them into the page, once; false when they are there already. */
export function putOn(): boolean {
  if (document.getElementById("hf-css") !== null) return false;
  document.head.append(...ORDER.map((one, i) => {
    const style = Object.assign(document.createElement("style"), { id: i === 0 ? "hf-css" : "", textContent: cloth(typeof one === "string" ? one : (here?.[one.late] ?? "")) });
    if (typeof one !== "string") places.set(one.late, style);
    return style;
  }), ...(INK_SHEET === null ? [] : [Object.assign(document.createElement("style"), { textContent: INK_SHEET })]));
  return true;
}
/** The others, as their script comes. */
export function comeOn(late: Late): void { here = late; for (const [name, style] of places) style.textContent = cloth(late[name]); }
