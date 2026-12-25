// How large the words stand, as the player has it (theme/text.ts): every size of the shell's grows, a card's own do not,
// and at the normal one the page is as it is without.

import { describe, expect, it } from "vitest";
import { parseSettings } from "../src/session/save.ts";
import { PLAN_CSS } from "../../wiki/src/plan/look.ts";
import { METRICS, skinCss, skinVars } from "../src/theme/css.ts";
import { TEXT_MORE, asText, textFactor } from "../src/theme/text.ts";
import { planAsText } from "../src/wiki/plan-text.ts";
import { tinySkin } from "./fixture/game.tsx";

/** As much of a page's root as says how large its words are. */
const rootOf = (at: Map<string, string>): HTMLElement => ({ getAttribute: (k: string) => at.get(k) ?? null, setAttribute: (k: string, v: string) => void at.set(k, v), removeAttribute: (k: string) => void at.delete(k) }) as unknown as HTMLElement;

describe("how large the words stand", () => {
  it("moves every size of the shell's but a title's, on a desk and on a phone, and none on a card", () => {
    const vars = skinVars(tinySkin), css = skinCss(tinySkin);
    for (const [k, px] of Object.entries(METRICS.fontSize)) expect(vars[`--fs-${k}`]).toBe(k === "title" ? `${px}px` : asText(px));
    for (const [k, px] of Object.entries(METRICS.deskSize)) expect(css).toContain(`--fs-${k}: ${asText(px)}`);
    const onCard = [...css.matchAll(/^:root\[data-text\] .*\.card \{(.*)\}$/gm)].map((m) => m[1]!);
    expect(onCard).toHaveLength(2);
    for (const k of Object.keys(METRICS.fontSize)) expect(onCard[0]).toMatch(new RegExp(`--fs-${k}: [\\d.]+px;`));
    expect(onCard.join()).not.toContain("calc");
  });

  // Regression (a stranger on a phone, 2026-12-24): with the text at Largest the page of plans stayed as it was, a page of its own in a frame.
  it("moves every size on the page of plans, whose sheets come in bare px, and leaves them alone at the normal one", () => {
    const own = ".pl-in .pl-tabs { font: 700 20px/1 var(--pl-head); }", sheets = [PLAN_CSS, own].map((textContent) => ({ textContent })), at = new Map<string, string>(), more = new Map<string, string>();
    const page = { documentElement: Object.assign(rootOf(at), { hasAttribute: (k: string) => at.has(k), style: { setProperty: (k: string, v: string) => void more.set(k, v) } }), querySelectorAll: () => sheets } as unknown as Document;
    planAsText(page, textFactor("normal"));
    expect([sheets[0]!.textContent === PLAN_CSS, sheets[1]!.textContent]).toEqual([true, own]);
    planAsText(page, textFactor("largest"));
    expect(sheets.map((s) => s.textContent).join("\n")).not.toMatch(/font-size: ?[\d.]+px|font: [^;(]*[\d.]+px/);
    expect([sheets[1]!.textContent, Number(more.get("--text-more"))]).toEqual([`.pl-in .pl-tabs { font: 700 ${asText(20)}/1 var(--pl-head); }`, expect.closeTo(TEXT_MORE.largest)]);
    // Another size chosen while it stands is one number, and its sheets are not written twice.
    const was = sheets.map((s) => s.textContent);
    planAsText(page, textFactor("large"));
    expect([sheets.map((s) => s.textContent), Number(more.get("--text-more"))]).toEqual([was, expect.closeTo(TEXT_MORE.large)]);
  });

  it("is kept, and one that is none is the normal one", () => {
    expect(parseSettings({ text: "largest" }).text).toBe("largest");
    for (const text of [undefined, "huge", 2]) expect(parseSettings({ text }).text).toBe("normal");
  });
});
