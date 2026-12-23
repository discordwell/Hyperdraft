import { expect, test } from "vitest";
import { CHART_CSS, partWide, partsRoom } from "../client/chart-css.ts";

/** The number a rule of the chart's css gives, in pixels. */
const css = (rule: string, what: RegExp): number => {
  const body = CHART_CSS.slice(CHART_CSS.indexOf(`\n${rule} {`) >= 0 ? CHART_CSS.indexOf(`\n${rule} {`) : CHART_CSS.indexOf(` ${rule} {`)).match(/\{([^}]*)\}/)?.[1] ?? "";
  const n = Number(body.match(what)?.[1]);
  if (!(n > 0)) throw new Error(`no ${what} in ${rule}`);
  return n;
};

// Three ships that carry ten parts wanted five in a row, had room for four, and the last two fell off the page (2026-12-23).
test("the parts a fight's ships may carry stand in their row on the stop's card, at every width of the page", () => {
  const T = '.pl-told[data-tight="true"]', base = /flex(?:-basis)?: (?:0 0 )?(\d+)px/, gap = /gap: (\d+)px/, side = /padding: \d+px (\d+)px/;
  const inset = css(".pl-told", /max-width: calc\(100% - (\d+)px\)/);
  for (const tight of [true, false]) for (const full of [true, false]) for (const locked of [true, false]) {
    const card = tight ? T : ".pl-told";
    const there = css(`${tight ? `${T} ` : ""}.pl-there${full ? '[data-full="true"]' : ""}`, base);
    const others = inset + 2 * css(card, side) + 3 * css(card, gap) + there + css(`${tight ? `${T} ` : ""}.pl-pays${locked ? '[data-locked="true"]' : ""}`, base);
    for (let w = tight ? 1280 : 1600; w < (tight ? 1600 : 2100); w += 7) for (const who of locked ? [tight ? 104 : 130] : [130, 274, 324, 340, 361]) for (let n = 1; n <= 6; n++) {
      const wide = partWide(partsRoom(w, tight, full, who, locked), n);
      expect(n * wide + (n - 1) * 8, `${n} parts, page ${w}, ships ${who}, ${tight ? "tight" : "wide"}${full ? ", full" : ""}${locked ? ", somebody locked up" : ""}`).toBeLessThanOrEqual(w - others - who);
    }
  }
});
