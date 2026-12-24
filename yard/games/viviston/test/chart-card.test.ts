import { expect, test, vi } from "vitest";
import { charted, cityRects, layout, nameAt, solidsOf } from "../client/berths.ts";
import { run } from "../content/index.ts";
import { CHART_CSS, partWide, partsRoom } from "../client/chart-css.ts";
import { fresh, letGo } from "../client/local.ts";
import { OFF, astray } from "../client/mouse.ts";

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

// 2026-12-23: once a stop had been pointed at its card stayed until the page was loaded again, and "New run" with it stayed away.
test("the card of a stop goes when the mouse has left the stop and the card, and not while it is on its way from one to the other", () => {
  vi.useFakeTimers();
  try {
    let gone = 0; const at = astray(() => { gone++; });
    at(null); vi.advanceTimersByTime(60_000); expect(gone, "on the stop").toBe(0);
    for (let gap = 400; gap > 0; gap -= 20) { at(gap); vi.advanceTimersByTime(OFF.ms * 0.8); }
    expect(gone, "slowly on the way to the card").toBe(0);
    at(null); vi.advanceTimersByTime(60_000); expect(gone, "on the card").toBe(0);
    for (const gap of [30, 80, 140, 141, 139]) { at(gap); vi.advanceTimersByTime(OFF.ms * 0.2); }
    vi.advanceTimersByTime(1); expect(gone, "away from both").toBe(1);
    at(200); vi.advanceTimersByTime(OFF.ms / 2); at(null); vi.advanceTimersByTime(60_000); expect(gone, "back on the stop in time").toBe(1);
  } finally { vi.useRealTimers(); }
  expect(letGo({ ...fresh, stop: "s3" })).toEqual(fresh);
});

// An act may end at any of several ships, so its chart is made for whichever it is, one without a picture of its own too (2026-12-23).
test.each(["usualChannels", "ram", "everythingInItsPlace"])("the name of the ship at the end of the act, here %s, stands clear of every stop and every other ship from the first step on", (id) => {
  for (const [size, phone] of [[{ w: 1728, h: 934 }, false], [{ w: 1280, h: 692 }, false], [{ w: 844, h: 390 }, true]] as const) for (let seed = 1; seed <= 30; seed++) {
    const seen = run.observe(run.newRun({ seed, difficulty: "hard" })), stops = seen.chart.stops.map((s) => (s.kind === "boss" ? { ...s, foes: [{ id, parts: [] }] } : s)), end = stops.find((s) => s.kind === "boss")!;
    const l = layout(size, phone, phone ? 40 : 54), chart = charted(seen.act, stops, size, l), name = nameAt(end, 14, stops, chart, cityRects(seen.act, size, l), size, l), on = `${size.w} wide, seed ${seed}`;
    expect(name.x - name.w, on).toBeGreaterThanOrEqual(0); expect(name.x + name.w, on).toBeLessThanOrEqual(size.w); expect(name.y - name.h, on).toBeGreaterThan(l.bar); expect(name.y + name.h, on).toBeLessThan(size.h);
    expect(solidsOf(end.id, stops, chart, phone).filter((r) => Math.abs(r.x - name.x) < r.w + name.w && Math.abs(r.y - name.y) < r.h + name.h), on).toEqual([]);
  }
});
