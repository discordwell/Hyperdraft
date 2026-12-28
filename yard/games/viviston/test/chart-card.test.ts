import { crewRow } from "../client/bar.ts";
import { charted, cityRects, drawnOf, herLong, layout, nameAt, type Rect, signAt, signWide, solidsOf } from "../client/berths.ts";
import { engine } from "../client/engine.ts";
import { stopName } from "../client/stop.ts";
import { expect, test, vi } from "vitest";
import { fresh, letGo } from "../client/local.ts";
import { OFF, astray } from "../client/mouse.ts";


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

// Regression (reported 2026-12-26): on a phone, with a stop chosen, the "+8" of those aboard lay on the number before it and on the sign behind it.
test("those aboard never take more of the bar than there is for them", () => {
  for (const many of [1, 4, 8]) for (let room = 0; room <= 400; room += 7) {
    const { shown, size, step, more } = crewRow(many, room, 26), places = shown + Number(more > 0);
    expect(places === 0 ? 0 : size + (places - 1) * step, `${many} in ${room}`).toBeLessThanOrEqual(room + 0.01);
  }
});

// The sign with the name of a stop lay on the stop beside it, on a face and on the whole name of the last ship: on 36 of 172 of them (a player and a count, 2026-12-28).
test("the name of a stop that is pointed at lies on no other stop, no ship, no face and not on the last ship's name", () => {
  const size = { w: 1500, h: 811 }, l = layout(size, false, 54), on: string[] = []; let signs = 0;
  const seen = [...Object.entries(engine.starts ?? {}).map(([name, start]) => [name, start(1)] as const), ...Array.from({ length: 30 }, (_, i) => [`run ${i + 1}`, engine.newRun({ seed: i + 1, difficulty: "hard", variant: null }, engine.profiles.fresh)] as const)];
  for (const [name, state] of seen) {
    const { chart: { stops }, act } = engine.observe(state), at = charted(act, stops, size, l), end = stops.find((s) => s.kind === "boss" && !s.been); if (stops.length === 0) continue;
    const her = { x: -500, y: -500, w: herLong(false) }, ends = end === undefined ? null : nameAt(end, 14, stops, at, cityRects(act, size, l), size, l, null);
    for (const s of stops) if (!s.been) {
      const sign = signAt(s, signWide(s.kind === "boss" ? "" : stopName(s.kind, act), s.days), stops, at, ends, false, size, l, her), meets = (r: Rect): boolean => Math.abs(r.x - sign.x) < r.w + sign.w - 4 && Math.abs(r.y - sign.y) < r.h + sign.h - 4; signs += 1;
      const what = [...solidsOf(s.id, stops, at, false), ...(ends === null ? [] : [ends])].filter(meets); if (what.length > 0) on.push(`${name}, act ${act}, ${s.id} ${s.kind} with ${drawnOf(s).length}: ${what.length}`);
    }
  }
  expect(signs).toBeGreaterThan(300); expect(on).toEqual([]);
});
