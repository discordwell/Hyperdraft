// What each keeper of an act does as it comes up out of the dark water, and no other does: the Buoy King's lamp comes on to
// its bell, the Whale blows, the Lighthouse throws its beam once over all of the bay (from film, 2026-12-24: the King and the
// Whale came with one and the same entrance). The way up itself is rise.ts; this is drawn over it, on the same clock.

import type { Tint } from "./pen.ts";
import type { Cut, P } from "./strikes.ts";
import { C, clamp, crest, fade, lerp, mix, out, part, ripple, rnd, scatter, shine, smoke, soft, splash, trail } from "./strikes.ts";

const { sin, cos, PI, max, min } = Math;
type Gift = (c: Cut, ms: number) => void;
/** A place on the one who comes: `x` in halves of its height from its middle, `h` in heights over the water. */
const on = (c: Cut, x: number, h: number): P => [c.to.x + 0.5 * x * c.to.size, c.spots.ground + h * c.to.size];
/** A light that comes on and goes again, `ms` after it began. */
const blinks = (ms: number, long: number): number => (ms < 0 || ms > long ? 0 : min(1, ms / 50) * (1 - ms / long) ** 1.3);
/** A ring of sound: thin, wide, and gone before it reaches the edge. */
function tolls(c: Cut, [x, y]: P, ms: number, size: number, t: Tint, long = 900) {
  const p = ms / long;
  if (p <= 0 || p >= 1) return;
  c.pen.put("ring", x, y, size * out(p), size * out(p), 0, t, 0.75 * fade(p), 1, 0.05, 2.7);
  c.pen.put("ring", x, y, 0.72 * size * out(p), 0.72 * size * out(p), 0, t, 0.4 * fade(p), 1, 0.05, 2.7);
}
/** Water blown up: a stem that opens into a fountain, whose arms curl over and come down as rain. */
function spouts(c: Cut, x: number, y: number, ms: number, high: number, wide: number, t: Tint = C.foam, reach = 0.46) {
  if (ms <= 0) return;
  const up = out(ms / 460), falls = part(ms, 480, 1250), alive = 1 - soft(falls), arms = wide > 0.2 ? 9 : 5;
  if (alive > 0) for (let i = 0; i < arms; i++) {
    const f = (2 * i) / (arms - 1) - 1, far = f * high * reach * (0.85 + 0.3 * rnd(i, 7)), top = high * (1 - 0.3 * f * f) * (0.9 + 0.2 * rnd(i, 8)), over = 0.62 + 0.1 * rnd(i, 9);
    // Straight up first, then over: what falls of an arm falls further the longer it has been out.
    const path = trail(18, (u) => { const v = u * up, w = v / over; return [x + far * v ** 1.8 + 0.03 * sin(u * 12 - ms / 60 + i), y + top * (w <= 1 ? 1 - (1 - w) ** 2 : 1 - (0.5 + 1.2 * falls) * ((w - 1) / (1 - over)) ** 2 * 0.62)]; });
    c.pen.band(path, (u) => wide * (0.3 + 1.1 * u) * (1 - 0.6 * falls), t, (u) => 0.34 * alive * min(1, u * 8) * (1 - 0.75 * u), "smoke", 0.35, 2.8);
    c.pen.band(path, (u) => wide * (0.12 + 0.26 * u) * (1 - 0.8 * falls), t, (u) => 0.75 * alive * min(1, u * 8) * (1 - 0.8 * u), "solid", 0.25, 2.9);
  }
  for (const [late, n] of [[260, 26], [460, 30], [680, 24]] as const) scatter(c, "drop", [x, y + high * 0.86], ms - late, { n: Math.round(n * (wide > 0.2 ? 1 : 0.35)), far: max(0.5, reach) * high, size: 0.11, tint: t, up: 0.7, fall: 3.4, life: 1100, way: PI / 2, spread: 3.6, salt: late });
}

const OWN: Readonly<Record<string, Gift>> = {
  // Its lamp comes on, and on again, and each time the bell under it is heard over the water.
  moth_1_boss(c, ms) {
    const lamp = on(c, 0, 0.98);
    for (const at of [560, 1080, 1600]) {
      const lit = blinks(ms - at, 460);
      if (lit > 0) { c.pen.put("star", lamp[0], lamp[1], 2.2 * lit, 1.2 * lit, 0.2, C.fire, lit); c.pen.put("dot", lamp[0], lamp[1], 1.3, 1.3, 0, C.ember, 0.6 * lit); shine(c, lamp, 4.2, 1.8 * lit, C.ember); }
      tolls(c, lamp, ms - at, 2.6, C.warm);
      ripple(c, c.to.x, ms - at, 0.8);
    }
  },
  // One arm after the other is laid down on the water, from the outermost in.
  moth_1_master(c, ms) {
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1, x = c.to.x + side * (0.86 - 0.12 * Math.floor(i / 2)) * c.to.size, t = ms - 420 - 150 * i;
      splash(c, x, t, 0.42 * c.to.size, C.foam);
      ripple(c, x, t, 0.7);
      scatter(c, "drop", [x, c.spots.ground + 0.1], t, { n: 10, far: 0.6, size: 0.09, tint: C.foam, up: 2, fall: 5, life: 620, way: PI / 2, spread: 2.4 });
    }
  },
  // The fog comes up with it, and lies about it on the water until it thins.
  moth_1_catfish(c, ms) {
    const g = c.spots.ground;
    for (let i = 0; i < 9; i++) {
      const p = clamp((ms - 560 - 60 * i) / 1500), side = i % 2 ? 1 : -1;
      if (p > 0 && p < 1) c.pen.put("smoke", c.to.x + side * (0.2 + 0.14 * i) * c.to.size * out(p), g + 0.16 + 0.1 * rnd(i, 4), 1.5 + 1.4 * p, 0.55 + 0.3 * p, side * 0.3 * p, C.moon, 0.42 * sin(PI * p), 0.3, i, i % 3 ? 2.7 : 3);
    }
  },
  // Three great strokes, each a ring over all of the bay, and the gilt shaken off her.
  moth_2_boss(c, ms) {
    const from = on(c, 0, 0.5);
    [420, 900, 1380].forEach((at, i) => {
      tolls(c, from, ms - at, 5.4 - 0.9 * i, i % 2 ? C.moon : C.gold, 1100);
      ripple(c, c.to.x, ms - at, 1.2);
      scatter(c, "star", from, ms - at, { n: 12, far: 0.62 * c.to.size, size: 0.1, tint: C.gold, fall: 0.7, life: 900, salt: i });
      shine(c, from, 3.4, 1.1 * blinks(ms - at, 500), C.gold);
    });
  },
  // Rank by rank it finds its breath: water is blown out of the pipes, the longest first, as a scale runs up.
  moth_2_organ(c, ms) {
    for (let i = 0; i < 7; i++) {
      const x = -0.62 + 0.207 * i, t = ms - 380 - 130 * i, [px, py] = on(c, x, 0.98 - 0.16 * Math.abs(x));
      spouts(c, px, py, t, 0.95 - 0.07 * i, 0.09, C.glass);
      tolls(c, [px, py + 0.25], t, 0.9, C.pale, 520);
    }
  },
  // Each sends his wave to the other, and between them the two go through one another.
  moth_2_ebb(c, ms) { goesOver(c, ms - 420, C.deep); },
  moth_2_flow(c, ms) { goesOver(c, ms - 420, C.glass); },
  // The candles on his back catch, one from the next.
  moth_2_abbot(c, ms) {
    for (let i = 0; i < 9; i++) {
      const a = PI * (0.12 + 0.76 * (i / 8)), at = on(c, 0.82 * cos(PI - a), 0.42 + 0.46 * sin(a)), t = ms - 620 - 90 * i, lit = blinks(t, 760);
      if (lit <= 0) continue;
      c.pen.put("star", at[0], at[1], 0.95 * lit, 0.6 * lit, 0.3, C.gold, lit);
      c.pen.put("fire", at[0], at[1] + 0.1, 0.2, 0.36 * min(1, t / 160), 0, C.fire, lit, 0.4, c.spots.time * 2 + i);
      shine(c, at, 1.8, 0.8 * lit, C.warm);
      smoke(c, at[0], at[1] + 0.3 + 0.0006 * t, 0.3, 0.25 * lit, i);
    }
  },
  // The light goes behind it: long pale rays stand out all round, turn a little, and are drawn in.
  moth_3_boss(c, ms) {
    const mid = on(c, 0, 0.56), u = part(ms, 360, 2100), alive = sin(PI * u) ** 0.7;
    if (u <= 0 || u >= 1) return;
    c.sky.dark = max(c.sky.dark, 0.5 * alive);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 2 * PI + 0.35 * u, far = c.to.size * (0.75 + 0.6 * rnd(i, 2)) * (0.55 + 0.45 * alive), near = 0.42 * c.to.size;
      c.pen.band(trail(6, (v) => [mid[0] + cos(a) * mix(near, far, v), mid[1] + sin(a) * mix(near, far, v)]), (v) => 0.16 * (1 - 0.8 * v), i % 3 ? C.pale : C.gold, (v) => 0.6 * alive * (1 - v) ** 1.2, "light", 1, -1);
    }
    c.pen.put("ring", mid[0], mid[1], 0.62 * c.to.size, 0.62 * c.to.size, 0, C.white, 0.8 * alive, 1, 0.1, -1);
    shine(c, mid, 5, 1.3 * alive, C.pale);
  },
  // Its lamp is lit, and the beam goes once over the whole bay, across Pip, and away.
  moth_3_light(c, ms) {
    const lamp = on(c, 0.58, 0.9), u = part(ms, 1000, 2500), alive = min(1, u * 8) * (1 - part(u, 0.88, 1));
    if (u <= 0 || u >= 1) return;
    const a = mix(PI * 0.62, PI * 1.32, soft(u)), far = 11, tip: P = [lamp[0] + cos(a) * far, lamp[1] + sin(a) * far], path = trail(14, (v) => lerp(lamp, tip, v));
    c.pen.band(path, (v) => 0.08 + 2.1 * v, C.warm, (v) => 0.42 * alive * (1 - v) ** 0.8, "light", 1, 2.9);
    c.pen.band(path, (v) => 0.05 + 0.8 * v, C.white, (v) => 0.5 * alive * (1 - v), "light", 1, 3);
    c.pen.put("star", lamp[0], lamp[1], 2 * alive, 1.1 * alive, 0.6 * u, C.white, alive);
    shine(c, lamp, 4, 1.4 * alive, C.gold);
    const near = lerp(lamp, tip, clamp((lamp[1] - c.pip.y) / max(0.2, lamp[1] - tip[1])));
    if (sin(a) < -0.05) shine(c, near, 2.6, 1.5 * alive, C.gold);
  },
  // It blows: one column as high as the picture, and the rain of it comes down over everybody.
  moth_3_whale(c, ms) {
    const [x, y] = on(c, 0.18, 0.93), t = ms - 860;
    // As high as there is sky over it, and wide: the whole of it is to be seen, the crown and what falls.
    spouts(c, x, y, t, 0.3 * c.to.size, 0.2001, C.foam, 1.15);
    if (t > 0) c.sky.knock = max(c.sky.knock, 0.05 * fade(t / 420));
    for (let i = 0; i < 26; i++) {
      const p = clamp((t - 520 - 700 * rnd(i, 6)) / 620);
      if (p <= 0 || p >= 1) continue;
      const rx = mix(c.pip.x - 0.6, c.to.x + 0.5 * c.to.size, rnd(i, 3));
      c.pen.put("dot", rx + 0.1 * p, mix(5, c.spots.ground, p * p), 0.03, 0.34, 0, C.foam, 0.55 * sin(PI * p), 1, 0, 3);
      if (p > 0.93) ripple(c, rx, (p - 0.93) * 4000, 0.3);
    }
  },
  // The one bright place on it runs once round its edge, and stands still at the top.
  moth_3_ring(c, ms) {
    const mid = on(c, 0, 0.52), u = part(ms, 300, 1500), a = PI / 2 - 2 * PI * soft(u), r = 0.42 * c.to.size, alive = min(1, u * 6) * (1 - part(ms, 1500, 2100)), at: P = [mid[0] + cos(a) * r, mid[1] + sin(a) * r];
    if (alive <= 0) return;
    for (let i = 0; i < 9; i++) { const b = a + 0.1 * i * (1 - u); c.pen.put("star", mid[0] + cos(b) * r, mid[1] + sin(b) * r, 0.9 * (1 - i / 9), 0.6 * (1 - i / 9), i, C.white, alive * (1 - i / 9)); }
    c.pen.put("star", at[0], at[1], 2.4 * alive, 1.2 * alive, 0.4 + u, C.white, alive);
    shine(c, at, 3.4, 1.6 * alive, C.pale);
  },
  // What light there was goes into it.
  moth_3_total(c, ms) { drawnIn(c, ms, 0.62, 26); },
  moth_3_last(c, ms) { drawnIn(c, ms, 0.8, 40); },
  // Fire goes round it once from the water up.
  moth_3_lit(c, ms) {
    const mid = on(c, 0, 0.5), r = 0.52 * c.to.size;
    for (let i = 0; i < 20; i++) {
      const side = i % 2 ? 1 : -1, k = Math.floor(i / 2) / 9, a = -PI / 2 + side * PI * k, lit = blinks(ms - 260 - 700 * k, 900);
      if (lit > 0) c.pen.put("fire", mid[0] + cos(a) * r, mid[1] + sin(a) * r + 0.12, 0.42, 0.7 * lit, 0, i % 3 ? C.fire : C.ember, lit, 0.4, c.spots.time * 2 + i * 1.7);
    }
    shine(c, mid, 4.4, 1.4 * blinks(ms - 300, 1500), C.fire);
  },
  // One stroke, larger than all of hers.
  moth_2_bell(c, ms) {
    const from = on(c, 0, 0.42), t = ms - 700;
    for (const late of [0, 120, 260]) tolls(c, from, t - late, 7.2, late ? C.moon : C.gold, 1300);
    for (const late of [0, 160, 320]) ripple(c, c.to.x, t - late, 1.4);
    shine(c, from, 4.6, 1.5 * blinks(t, 800), C.gold);
    if (t > 0) c.sky.knock = max(c.sky.knock, 0.06 * fade(t / 380));
  },
};
/** The wave one brother sends out to the other's side, past him and away. */
function goesOver(c: Cut, t: number, tint: Tint) {
  const other = c.spots.list.find((s) => s.foe && s.id !== c.to.id), way = other === undefined || other.x > c.to.x ? 1 : -1, p = t / 1100;
  if (p <= 0 || p >= 1) return;
  crest(c, c.to.x + way * 2.6 * soft(p), 0.75 * sin(PI * p) ** 0.7, 1.7, 0.75 * sin(PI * p), tint, C.foam, way > 0 ? 3 : 2.7, way);
}
/** The dark comes over the water from all sides and is drawn into the one who came. */
function drawnIn(c: Cut, ms: number, dark: number, n: number) {
  const mid = on(c, 0, 0.5), u = part(ms, 100, 1900);
  if (u <= 0 || u >= 1) return;
  c.sky.dark = max(c.sky.dark, dark * sin(PI * u) ** 0.6);
  for (let i = 0; i < n; i++) {
    const p = clamp((ms - 200 - 800 * rnd(i, 1)) / 760);
    if (p <= 0 || p >= 1) continue;
    const a = rnd(i, 2) * 2 * PI, r = (1 - p * p) * (2.2 + 2.4 * rnd(i, 3)) + 0.2, turn = a + 1.4 * p;
    c.pen.put("star", mid[0] + cos(turn) * r, max(c.spots.ground, mid[1] + 0.7 * sin(turn) * r), 0.26 * (1 - 0.6 * p), 0.26 * (1 - 0.6 * p), i, i % 4 ? C.pale : C.gold, sin(PI * p));
  }
}

/** How long what it does as it comes may last, in ms from the first of it. */
export const ENTRANCE_MS = 2700;
/** What the one of this art does as it comes; null for one that has nothing of its own. */
export const entranceOf = (art: string): Gift | null => OWN[art.replace(/^enemy\//, "")] ?? null;
/** All that have one. */
export const ENTRANCES: readonly string[] = Object.keys(OWN);
