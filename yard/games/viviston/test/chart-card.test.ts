import { expect, test, vi } from "vitest";
import { badgeSize, berth, charted, cityRects, covers, faceWide, groundOf, herLong, layout, lineOf, markOf, nameAt, solidsOf } from "../client/berths.ts";
import { HULL, inkOf } from "../client/ships.ts";
import { BOSS_STARTS } from "../client/boss-starts.ts";
import { book, run } from "../content/index.ts";
import { drawChart } from "../rules/chart.ts";
import { loose } from "../rules/dice.ts";
import type { RunState } from "../rules/types.ts";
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
    const l = layout(size, phone, phone ? 40 : 54), chart = charted(seen.act, stops, size, l, seen.difficulty), name = nameAt(end, 14, stops, chart, cityRects(seen.act, size, l), size, l, null), on = `${size.w} wide, seed ${seed}`;
    expect(name.x - name.w, on).toBeGreaterThanOrEqual(0); expect(name.x + name.w, on).toBeLessThanOrEqual(size.w); expect(name.y - name.h, on).toBeGreaterThan(l.bar); expect(name.y + name.h, on).toBeLessThan(size.h);
    expect(solidsOf(end.id, stops, chart, phone).filter((r) => Math.abs(r.x - name.x) < r.w + name.w && Math.abs(r.y - name.y) < r.h + name.h), on).toEqual([]);
  }
});

// At 1440 wide she lay at the top of the map with a red line across a fight and two ways, for the name of the last ship had her place (2026-12-24).
test("she lies close to her stop at every size, the line to her crosses no stop and no ship, and the name of the last ship gives way to her", () => {
  const states: RunState[] = [BOSS_STARTS["winterGarden"]!()];
  for (const act of [1, 2, 3]) for (const seed of [2, 3]) {
    const chart = drawChart(loose(seed * 7 + act), book, act), been = [chart.stops[0]!.id], at = (): RunState => ({ ...run.newRun({ seed, difficulty: "hard" }), act, chart, at: been.at(-1)!, been: [...been] });
    for (let i = 0; i < 9; i++) { if (i % 3 === 0) states.push(at()); const on = run.observe(at()).chart.stops.find((s) => s.open && !s.been && s.kind !== "boss"); if (on === undefined) break; been.push(on.id); }
  }
  for (const s of states) for (const [size, phone] of [[{ w: 1440, h: 800 }, false], [{ w: 1280, h: 692 }, false], [{ w: 844, h: 390 }, true]] as const) {
    const o = run.observe(s), { stops } = o.chart, l = layout(size, phone, phone ? 40 : 54), chart = charted(o.act, stops, size, l, o.difficulty), at = chart.spots.get(o.chart.at)!, city = cityRects(o.act, size, l), solids = [...solidsOf(o.chart.at, stops, chart, phone), ...city], on = `act ${o.act} at ${o.chart.at}, ${size.w} wide`;
    const open = new Set(stops.filter((x) => x.open).flatMap((x) => x.way.slice(1).map((b, i) => [x.way[i]!, b].sort().join()))), ways = chart.ways.map((x) => ({ points: x.fall.points, dear: open.has([x.a, x.b].sort().join()) }));
    const her = berth(at, solids, ways, herLong(phone), groundOf(size, l, false, false)), line = Array.from({ length: 101 }, (_, i) => ({ x: at.x + ((her.x - at.x) * i) / 100, y: at.y + ((her.y - at.y) * i) / 100 }));
    expect(lineOf(at, her, her.w), on).toBeLessThan(herLong(phone));
    expect(solids.filter((r) => covers(her, her.w, r) || line.some((p) => Math.abs(p.x - r.x) < r.w - 1 && Math.abs(p.y - r.y) < r.h - 1)), on).toEqual([]);
    const end = stops.find((x) => x.kind === "boss")!; if (end.foes.length > 0) expect(covers(her, her.w, nameAt(end, 17, stops, chart, city, size, l, her)), on).toBe(false);
  }
}, 60_000);

// Whoever comes back is seen beside their stop from the first look at the chart, and stood nowhere before (asked for so, 2026-12-24).
test("the face of whoever has come back lies beside its own stop, on no other stop, ship, name, number or mark of a day, at every size, and keeps its place all through the act", () => {
  const ids = Object.keys(book.signals).filter((id) => book.signals[id]?.back !== undefined);
  let faces = 0, onWay = 0;
  for (const [size, phone] of [[{ w: 1728, h: 934 }, false], [{ w: 1440, h: 800 }, false], [{ w: 844, h: 390 }, true]] as const) for (let seed = 1; seed <= 24; seed++) {
    const act = 2 + (seed % 2), began = run.newRun({ seed, difficulty: "hard" }), opens = { ...began, act: act - 1, asks: [], place: { at: "seam" as const }, promises: [0, 3, 7].map((k) => ({ id: ids[(seed + k) % ids.length]!, act: act - 1 })) }, r = run.step(opens, "on");
    if (!r.ok) throw new Error(r.why);
    const o = run.observe(r.state), { stops } = o.chart, l = layout(size, phone, phone ? 40 : 54), chart = charted(act, stops, size, l, o.difficulty), city = cityRects(act, size, l), half = faceWide(phone) / 2, end = stops.find((s) => s.kind === "boss")!, on = `act ${act}, seed ${seed}, ${size.w} wide`;
    expect(half * 2, on).toBeGreaterThanOrEqual(phone ? 26 : 28);
    expect([...chart.faces.keys()].toSorted(), on).toEqual(r.state.returns.map((x) => x.stop).toSorted());
    const her = berth(chart.spots.get(o.chart.at)!, [...solidsOf(o.chart.at, stops, chart, phone), ...city], chart.ways.map((x) => ({ points: x.fall.points, dear: false })), herLong(phone), groundOf(size, l, false, false)), name = nameAt(end, 17, stops, chart, city, size, l, her);
    for (const [id, c] of chart.faces) {
      const touches = (q: { x: number; y: number; w: number; h: number }): boolean => Math.hypot(Math.max(0, Math.abs(q.x - c.x) - q.w), Math.max(0, Math.abs(q.y - c.y) - q.h)) < half, at = chart.spots.get(id)!, kind = stops.find((s) => s.id === id)!.kind;
      const [w] = markOf(kind, 0, phone);
      expect(Math.hypot(c.x - at.x, c.y - at.y), on).toBeLessThan(Math.max(w / 2, badgeSize(kind, phone) / 2) + half + 26);
      for (const s of stops) if (s.kind !== "gate" && s.id !== id) { const [w, h] = markOf(s.kind, 0, phone); expect(touches({ ...chart.spots.get(s.id)!, w: w / 2, h: h / 2 }), `${on}: ${id} on ${s.id}`).toBe(false); }
      for (const { wide, at } of chart.moored.values()) for (const p of at) expect(touches({ ...p, w: (wide * HULL.w) / 2 - 2, h: (wide * HULL.h) / 2 - 2 }), `${on}: ${id} on a ship`).toBe(false);
      for (const q of [...city, name]) expect(touches(q), `${on}: ${id} on a word or the city`).toBe(false);
      expect(covers(her, her.w, { ...c, w: half, h: half }), `${on}: ${id} under her`).toBe(false);
      expect([c.x - half, c.y - half - l.bar, size.w - c.x - half, size.h - c.y - half].every((x) => x > 0), on).toBe(true);
      faces++; if (inkOf(chart.ways, phone ? 0.6 : 1).some((p) => Math.hypot(p.x - c.x, p.y - c.y) < half - 2)) onWay++;
    }
    const later = stops.map((s) => (s.kind === "signal" ? { ...s, been: true } : s));
    expect(charted(act, later, size, l, o.difficulty).faces, on).toEqual(chart.faces);
  }
  expect(faces).toBeGreaterThan(200);
  // Where many ways meet there is no place off them all.
  expect(onWay / faces).toBeLessThan(0.04);
}, 60_000);

// Which of two ways she is made for has to be seen before the first step (asked for so, 2026-12-24).
test("what a ship asks for stands under its stop from the first step of the act on, clear of every other stop, every ship beside one, the boss's name and her", () => {
  for (const [size, phone] of [[{ w: 1728, h: 934 }, false], [{ w: 1440, h: 800 }, false], [{ w: 1280, h: 692 }, false], [{ w: 844, h: 390 }, true]] as const) for (let seed = 1; seed <= 30; seed++) {
    const difficulty = seed % 2 === 0 ? "hard" : "regular", drawn = drawChart(loose(seed), book, 2), begun: RunState = { ...run.newRun({ seed, difficulty }), act: 2, chart: drawn, at: drawn.stops[0]!.id, been: [drawn.stops[0]!.id], place: { at: "chart" } };
    const { stops, at } = run.observe(begun).chart, l = layout(size, phone, phone ? 40 : 54), chart = charted(2, stops, size, l, difficulty), signs = [...chart.signs], on = `${size.w} wide, seed ${seed}`, city = cityRects(2, size, l);
    expect(signs.map(([, s]) => `${s.icon} ${s.n}`).sort(), on).toEqual([difficulty === "hard" ? "catch 18" : "catch 24", "thick 9"]);
    const solids = solidsOf(at, stops, chart, phone), end = stops.find((s) => s.kind === "boss")!, name = nameAt(end, 14, stops, chart, city, size, l, null);
    for (const [id, s] of signs) {
      const own = chart.spots.get(id)!, meets = (r: { x: number; y: number; w: number; h: number }): boolean => Math.abs(r.x - s.x) < r.w + s.w && Math.abs(r.y - s.y) < r.h + s.h;
      expect(solids.filter((r) => r !== s && !(r.x === own.x && r.y === own.y) && meets(r)), on).toEqual([]);
      expect([meets(name), s.y + s.h < size.h, s.x - s.w > 0], on).toEqual([false, true, true]);
    }
  }
});
