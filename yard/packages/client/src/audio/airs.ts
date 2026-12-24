// The air of the places (SPEC §8.8), low under the tune: a street by night, the river under a pier, a roof, a room, a
// cellar, a hall, a works, a dance, a car on its rails, a fire, and the office. Each is a loop drawn in the page as the
// sounds are (strokes.ts): the place's own tone all the way round, and a few things far off in it that fall unevenly, none
// as loud as the least the hand makes. What has a recorded bed already (the rain, a bar, the ninth floor) keeps it.
//
// owner 2026-12-02, BRIEF §5: sound effects are synthesized; no samples are downloaded.

import { spread } from "../../../shell/src/audio/spread.ts";
import { Synth, takeSeed } from "../../../shell/src/audio/synth.ts";
import type { Points } from "./strokes.ts";
import { along, at, band, BAR, boot, breath, cloth, ding, into, iron, key, knock, level, metal, paper, push, room, struck, wood } from "./strokes.ts";

/** How long a loop is, how long its end runs on over its start, s, and the rate it is drawn at: nothing in it is bright. */
const LONG = 40, TAIL = 5, RATE = 24_000;
const ALL = LONG + TAIL;

/** Something off to one side: -1 left, 1 right. */
function aside(s: Synth, pan: number): Synth {
  const p = s.ctx.createStereoPanner();
  p.pan.value = pan;
  p.connect(s.out);
  return into(s, p);
}

/** Behind walls and a long way off: nothing left of it over `hz`. */
function far(s: Synth, hz: number, loud: number): Synth {
  const f = s.filter("lowpass", hz, 0.5), g = s.ctx.createGain();
  g.gain.value = loud;
  f.connect(g).connect(s.out);
  return into(s, f);
}

/** What sounds all the way round: in over the loop's start as its end goes out over it, so there is no join. */
function round(s: Synth): Synth {
  const g = s.ctx.createGain(), n = 64, up = Float32Array.from({ length: n }, (_, i) => Math.sin((Math.PI / 2) * (i / (n - 1))));
  g.gain.value = 0;
  g.gain.setValueCurveAtTime(up, 0, TAIL);
  g.gain.setValueCurveAtTime(up.slice().reverse(), LONG, TAIL - 0.01);
  g.connect(s.out);
  return into(s, g);
}

const NOISE = new WeakMap<BaseAudioContext, AudioBuffer>();
/** The noise an air is made of, as long as its loop: one that came round again each second would be heard to. It is a million numbers, so many at a time. */
async function blow(s: Synth, spare: () => Promise<void>): Promise<void> {
  const long = Math.ceil(s.ctx.sampleRate * ALL), buffer = s.ctx.createBuffer(1, long, s.ctx.sampleRate), d = buffer.getChannelData(0);
  for (let i = 0; i < long; ) {
    await spare();
    for (const end = Math.min(long, i + 200_000); i < end; i++) d[i] = s.rng() * 2 - 1;
  }
  NOISE.set(s.ctx, buffer);
}
/** It, read from a place of its own by each that asks. */
function hiss(s: Synth): AudioBufferSourceNode {
  const src = s.ctx.createBufferSource();
  src.buffer = NOISE.get(s.ctx)!;
  src.loop = true;
  src.start(0, s.between(0, ALL - 1));
  return src;
}

/** A value that wanders between `low` and `high`, a new one about every `every` seconds. */
function gusts(s: Synth, every: number, low: number, high: number): Points {
  const out: [number, number][] = [[0, s.between(low, high)]];
  for (let t = 0; t < ALL; ) {
    t = Math.min(ALL, t + every * s.between(0.55, 1.5));
    out.push([t, low + (high - low) * s.rng() ** 1.4]);
  }
  return out;
}

type Hum = { readonly bands: readonly (readonly [hz: number, q: number, loud: number])[]; readonly every: number; readonly least: number };

/** The tone of a place: one long noise through a few bands, each a little to one side, that swell and sink together. */
function tone(s0: Synth, o: Hum): void {
  const s = round(s0), { ctx } = s, gust = gusts(s, o.every, o.least, 1);
  o.bands.forEach(([hz, q, loud], i) => {
    const f = s.filter("bandpass", hz, q), g = ctx.createGain(), p = ctx.createStereoPanner();
    along(f.frequency, gust.map(([t, v]) => [t, hz * (0.8 + 0.4 * v)]));
    along(g.gain, gust.map(([t, v]) => [t, loud * 0.4 * v ** (1 + 0.35 * i)]));
    p.pan.value = [-0.35, 0.4, 0, -0.6][i % 4]!;
    s.chain(hiss(s), f, g, p);
  });
}

/** Moments about `every` seconds apart, never evenly, all inside the loop. */
function scattered(s: Synth, every: number, first: number): number[] {
  const out: number[] = [];
  for (let t = first; t < LONG - 0.4; t += every * s.between(0.6, 1.5)) out.push(t);
  return out;
}

/** Somebody walking far off, `steps` of him, going away. */
function walker(s: Synth, from: number, steps: number, pace: number, loud: number): void {
  for (let i = 0; i < steps; i++) {
    const t = from + i * pace + s.between(-0.02, 0.02), k = loud * (1 - (0.7 * i) / steps);
    knock(s, t, 1050, k * 2.6, 0.02, 1.1);
    boot(s, t, k);
  }
}

/** A motor going by at the end of the street, `long` seconds of it, from one side to the other. */
function motor(s: Synth, from: number, long: number, loud: number, left: boolean): void {
  const p = s.ctx.createStereoPanner(), mid = from + long * 0.5;
  along(p.pan, [[0, left ? -0.8 : 0.8], [from, left ? -0.8 : 0.8], [from + long, left ? 0.8 : -0.8]]);
  p.connect(s.out);
  const here = into(s, p), swell: Points = [[from, 0], [from + long * 0.3, loud * 0.35], [mid, loud], [from + long * 0.7, loud * 0.4], [from + long, 0]];
  const g = level(here, swell), f = here.filter("lowpass", 240, 0.8);
  const o = here.osc("sawtooth", 47, from, long, 40), o2 = here.osc("sawtooth", 71.3, from, long, 60);
  o.connect(f);
  here.chain(o2, f, g);
  band(here, { at: from, dur: long, freq: [[from, 500], [mid, 900], [from + long, 420]], q: 0.5, loud: swell.map(([t, v]) => [t, v * 0.7]) });
}

/** The gong of a tram, two strokes of it, and its wheels in the bend. */
function tram(s: Synth, t: number, loud: number): void {
  ding(s, t, 622, 0.9, loud * 0.5);
  ding(s, t + 0.34, 622, 1.2, loud * 0.42);
  band(s, { at: t + 0.7, dur: 4.6, freq: [[t + 0.7, 210], [t + 2.6, 330], [t + 5.3, 180]], q: 1.1, loud: [[t + 0.7, 0], [t + 2.8, loud * 1.1], [t + 5.3, 0]], shake: { hz: 9, depth: 0.6 } });
  band(s, { at: t + 2.1, dur: 1.9, freq: [[t + 2.1, 1480], [t + 3, 1620], [t + 4, 1390]], q: 30, loud: [[t + 2.1, 0], [t + 3, loud * 1.6], [t + 4, 0]] });
}

/** A great bell across the city: its hum, its strike and its minor third, `f` the strike's own note. */
function bell(s: Synth, t: number, f: number, loud: number): void {
  for (const [r, amp, decay] of [[0.5, 0.5, 6], [1, 1, 4.6], [1.19, 0.62, 3.6], [1.5, 0.32, 3], [2, 0.5, 2.2], [2.67, 0.16, 1.4]] as const) s.tone({ type: "sine", freq: f * r, at: t, dur: decay, peak: loud * amp, attack: 0.02 });
}

/** One drop into standing water: the plink is the bubble it leaves, going up as it closes. */
function drop(s: Synth, t: number, f: number, loud: number): void {
  s.tone({ type: "sine", freq: f, to: f * 1.75, at: t, dur: 0.075, peak: loud, attack: 0.0015 });
  s.burst({ at: t, dur: 0.012, type: "bandpass", freq: f * 2, q: 1.2, attack: 0.0006, peak: loud * 0.5 });
}

/** Many voices and no word: each a throat's note and its mouth, going and stopping as talk does. */
function murmur(s0: Synth, voices: number, loud: number): void {
  const s = round(s0);
  for (let i = 0; i < voices; i++) {
    const p = aside(s, s.between(-0.8, 0.8)), g = p.ctx.createGain(), f0 = s.between(95, 190), o = p.osc("sawtooth", f0, 0, ALL, f0);
    along(o.detune, gusts(s, 0.4, -260, 180));
    const talk: [number, number][] = [[0, 0]];
    for (let t = s.between(0.1, 3); t < ALL - 1; ) {
      for (let k = Math.floor(s.between(3, 12)); k > 0 && t < ALL - 1; k--) {
        const long = s.between(0.12, 0.26);
        talk.push([t + long * 0.35, loud * s.between(0.4, 1)], [t + long, loud * 0.08]);
        t += long + 0.01;
      }
      talk.push([t + 0.05, 0]);
      t += s.between(0.5, 3.2);
      talk.push([t, 0]);
    }
    along(g.gain, talk);
    for (const [hz, q, k] of [[430, 3, 1], [980, 5, 0.5], [2300, 6, 0.12]] as const) {
      const f = p.filter("bandpass", hz * s.between(0.85, 1.2), q), m = p.ctx.createGain();
      m.gain.value = k;
      o.connect(f);
      f.connect(m).connect(g);
    }
    g.connect(p.out);
  }
}

// ---- the places --------------------------------------------------------------------------------------------------------

/** A street by night: the city's low breath, a motor at the end of it, somebody going home, the church's quarter. */
function street(s: Synth): void {
  tone(s, { bands: [[120, 0.8, 1], [330, 1, 0.34], [900, 0.8, 0.07]], every: 5.2, least: 0.45 });
  const walls = room(far(s, 1500, 1), { long: 1.7, wet: 0.7, bright: 1400, near: 0.05 });
  motor(far(s, 900, 1), 3.4, 8.5, 0.08, true);
  motor(far(s, 700, 1), 25.2, 10, 0.06, false);
  walker(aside(walls, 0.55), 14.8, 9, 0.58, 0.11);
  tram(far(aside(s, -0.6), 1500, 1), 19.6, 0.045);
  bell(room(far(aside(s, 0.4), 800, 1), { long: 3.4, wet: 0.8, bright: 800, near: 0.09 }), 35.1, 146.8, 0.012);
  for (const t of [31.4, 31.52]) metal(aside(walls, -0.5), t, 610, 0.2, 0.05);
}

/** The river under a pier: water at the piles, a rope drawn tight, a buoy, and the fog signal at the breakwater. */
function dock(s: Synth): void {
  tone(s, { bands: [[105, 0.8, 0.8], [260, 1, 0.3], [700, 0.7, 0.06]], every: 6, least: 0.5 });
  for (const t of scattered(s, 1.9, 0.6)) {
    const p = aside(s, s.between(-0.7, 0.7)), long = s.between(0.7, 1.3), f = s.between(340, 620), k = s.between(0.22, 0.5);
    band(p, { at: t, dur: long, freq: [[t, f], [t + long * 0.4, f * 1.7], [t + long, f * 0.8]], q: 1.1, loud: [[t, 0], [t + long * 0.35, k], [t + long, 0]], shake: { hz: 13, depth: 0.85 } });
    if (s.rng() < 0.5) drop(at(p, 0.4), t + long * 0.7, s.between(420, 760), 0.07);
  }
  const wide = room(far(s, 700, 1), { long: 3.6, wet: 0.9, bright: 700, near: 0.12 });
  for (const [t, long] of [[8.2, 2.2], [28.4, 2.4]] as const)
    for (const [f, k] of [[92, 1], [138.6, 0.6], [185, 0.35]] as const) s.chain(wide.osc("triangle", f, t, long + 0.3, f * 0.985), level(aside(wide, -0.35), [[t, 0], [t + 0.3, 0.034 * k], [t + long * 0.85, 0.03 * k], [t + long + 0.2, 0]]));
  const buoy = far(aside(s, 0.65), 1800, 1);
  for (const t of [4.1, 5.6, 16.3, 17.2, 19.4, 33.8, 35.1]) ding(buoy, t, s.vary(523, 0.004), 1.1, s.between(0.008, 0.02));
  for (const t of [12.4, 23.1, 37.2]) creak(aside(s, -0.4), t, s.between(0.5, 0.9), 0.05);
}

/** Wood under a strain: a string of small catches, the pitch of it going up as it gives. */
function creak(s: Synth, t: number, long: number, loud: number): void {
  const n = Math.round(long * 34);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    s.burst({ at: t + long * (u + s.between(-0.4, 0.4) / n), dur: 0.018, type: "bandpass", freq: s.vary(310 + 190 * u, 0.05), q: 7, attack: 0.001, peak: loud * 4 * Math.sin(Math.PI * (0.1 + 0.85 * u)) });
  }
}

/** The roofs: the wind over them and in the wires, washing on a line, and the whole of the city down there. */
function roof(s: Synth): void {
  tone(s, { bands: [[210, 0.9, 0.9], [460, 1.3, 0.5], [950, 2, 0.14]], every: 3.4, least: 0.2 });
  const g = round(s), gust = gusts(s, 3.4, 0, 1);
  for (const [hz, k] of [[392, 5], [587, 3]] as const) {
    const f = g.filter("bandpass", hz, 55), w = g.ctx.createGain();
    along(w.gain, gust.map(([t, v]) => [t, k * Math.max(0, v - 0.35) ** 2]));
    g.chain(hiss(g), f, w);
  }
  for (const t of scattered(s, 6, 2.2)) for (let i = 0; i < 3; i++) cloth(aside(far(s, 2000, 1), 0.55), t + i * s.between(0.16, 0.24), 0.17, 0.09 * (1 - 0.25 * i), 760);
  motor(far(s, 420, 1), 9.5, 12, 0.048, false);
  bell(room(far(aside(s, -0.5), 900, 1), { long: 3.8, wet: 0.8, bright: 900, near: 0.09 }), 26.3, 146.8, 0.014);
}

/** A room with the door shut: its own still air, the pipes, somebody on the floor above, the street through the glass. */
function closed(s: Synth): void {
  tone(s, { bands: [[95, 0.9, 1], [240, 1.2, 0.3], [620, 0.8, 0.05]], every: 7, least: 0.75 });
  motor(far(s, 300, 1), 6.2, 9, 0.052, true);
  const up = far(aside(s, 0.35), 420, 1);
  for (let i = 0; i < 6; i++) push(up, 19.2 + i * 0.66 + s.between(-0.03, 0.03), 96, 58, 0.16, 0.07);
  creak(far(aside(s, 0.4), 1100, 1), 23.6, 0.5, 0.09);
  const pipe = far(aside(s, -0.6), 1500, 1);
  for (const t of [11.4, 11.95, 12.3, 31.7, 32.1]) struck(pipe, { at: t, f: 330, peak: s.between(0.02, 0.05), ring: 0.2, modes: BAR });
}

/** Under the ground: a low weight of air, water finding its way down, something heavy going by above. */
function cellar(s: Synth): void {
  tone(s, { bands: [[88, 1.8, 1], [190, 3, 0.45], [480, 1.2, 0.05]], every: 7.5, least: 0.6 });
  const wet = room(far(s, 2600, 1), { long: 2.2, wet: 0.5, bright: 1800, near: 0.035 });
  for (const [every, f, pan, loud] of [[3.7, 720, -0.5, 0.13], [6.1, 510, 0.5, 0.17]] as const) for (const t of scattered(s, every, every * s.between(0.2, 0.9))) drop(aside(wet, pan), t, s.vary(f, 0.06), loud * s.between(0.6, 1));
  s.chain(hiss(s), s.filter("lowpass", 95, 0.8), level(aside(s, 0.2), [[15, 0], [18.5, 0.5], [22.5, 0]]));
  creak(aside(wet, 0.3), 29.4, 0.6, 0.03);
}

/** A great room, a church's or a court's: air you can hear the size of, a bench, a cough behind a hand, a far door. */
function hall(s: Synth): void {
  tone(s, { bands: [[92, 1.4, 1], [215, 2.4, 0.4], [640, 1.2, 0.07]], every: 6.5, least: 0.6 });
  const big = room(far(s, 1700, 1), { long: 3.6, wet: 0.7, bright: 1500, near: 0.07 });
  creak(aside(big, -0.45), 5.2, 0.35, 0.09);
  creak(aside(big, 0.3), 26.8, 0.45, 0.08);
  for (const [t, f] of [[12.6, 620], [12.86, 540]] as const) big.burst({ at: t, dur: 0.12, type: "bandpass", freq: f, q: 1.6, attack: 0.008, peak: 0.2 });
  walker(aside(big, 0.55), 17.3, 6, 0.64, 0.09);
  wood(aside(big, -0.65), 34.4, 92, 0.12, 0.16);
}

/** A works at night: the shaft that turns everything, a hammer in the next shed, steam let go. */
function works(s: Synth): void {
  tone(s, { bands: [[82, 1.2, 1], [170, 1.6, 0.6], [520, 1, 0.12]], every: 5, least: 0.8 });
  const shed = room(far(s, 1500, 1), { long: 1.8, wet: 0.6, bright: 1300, near: 0.03 });
  // The shaft: forty turns to a loop, so that it comes round on its own beat.
  for (let i = 0; i < LONG; i++) {
    push(s, i + 0.05, 78, 50, 0.16, 0.09);
    knock(shed, i + 0.55, 420, 0.24 * s.between(0.8, 1), 0.04, 1.4);
  }
  for (let t = 5; t < 13; t += 2) iron(aside(shed, 0.5), t, [410, 660, 1030], 0.3, 0.08);
  for (let t = 25; t < 33; t += 2) iron(aside(shed, 0.5), t, [410, 660, 1030], 0.3, 0.06);
  for (const [t, long] of [[16.2, 1.7], [35.4, 1.3]] as const) band(far(aside(s, -0.6), 5200, 1), { at: t, dur: long, freq: [[t, 3400], [t + long, 2300]], q: 0.6, loud: [[t, 0], [t + 0.08, 0.09], [t + long * 0.6, 0.05], [t + long, 0]] });
}

/** A ballroom late on: soles that are dragged and no longer lifted, and a crowd that talks low. */
function dance(s: Synth): void {
  tone(s, { bands: [[110, 1, 0.8], [260, 1.4, 0.4], [700, 1, 0.08]], every: 6, least: 0.7 });
  murmur(room(far(s, 1500, 1), { long: 1.3, wet: 0.6, bright: 1500, near: 0.03 }), 7, 0.11);
  const floor = far(s, 2600, 1);
  // Eighty beats a minute's half: a drag, and the other foot after it.
  for (let i = 0; i < LONG / 1.25; i++) for (const [d, k] of [[0, 1], [0.62, 0.7]] as const) {
    const t = 0.1 + i * 1.25 + d + s.between(0, 0.06);
    if (t < LONG) paper(aside(floor, s.between(-0.5, 0.5)), t, s.between(0.22, 0.34), 760, 420, 0.2 * k * s.between(0.6, 1), 0.7);
  }
}

/** On the rails: the floor's drone, the joints of the track two by two, a strap that swings. */
function rails(s: Synth): void {
  tone(s, { bands: [[84, 1, 1.2], [190, 1.4, 0.7], [560, 1, 0.14]], every: 4, least: 0.7 });
  // Thirty-two pairs to a loop, so that they come round on their own beat.
  for (let i = 0; i < 32; i++) for (const [d, k] of [[0, 1], [0.21, 0.75]] as const) {
    const t = 0.08 + i * 1.25 + d, loud = k * s.between(0.75, 1);
    push(s, t, 92, 54, 0.11, 0.12 * loud);
    knock(far(s, 2400, 1), t, 640, 0.26 * loud, 0.03, 1.2);
  }
  for (const t of scattered(s, 7.4, 3)) creak(far(aside(s, 0.5), 1600, 1), t, s.between(0.3, 0.6), 0.04);
  band(far(aside(s, -0.3), 2500, 1), { at: 21, dur: 2.4, freq: [[21, 1350], [22.3, 1530], [23.4, 1290]], q: 26, loud: [[21, 0], [22.2, 0.09], [23.4, 0]] });
}

/** Beside a fire: its draught, and the wood giving way in it. */
function fire(s: Synth): void {
  tone(s, { bands: [[105, 0.8, 0.8], [290, 0.9, 0.5], [760, 0.8, 0.14]], every: 1.5, least: 0.35 });
  const near = far(s, 4200, 1);
  for (const t of scattered(s, 0.42, 0.2)) near.burst({ at: t, dur: s.between(0.004, 0.012), type: "bandpass", freq: s.between(900, 3000), q: 1.6, attack: 0.0004, peak: 0.05 + 0.4 * s.rng() ** 4 });
  for (const t of scattered(s, 8, 4)) {
    wood(aside(near, 0.2), t, 210, 0.09, 0.05);
    near.grains({ at: t + 0.03, span: 0.4, count: 9, dur: [0.003, 0.01], freq: [1200, 3400], q: 1.8, db: [-28, -14] });
  }
}

/** Her own office: the clock on the wall, the radiator, a typewriter down the hall for a line, and the tram, far off. */
function office(s: Synth): void {
  tone(s, { bands: [[98, 0.9, 0.9], [250, 1.2, 0.26], [640, 0.8, 0.045]], every: 7, least: 0.75 });
  const wall = far(aside(s, 0.5), 3400, 1);
  // Forty beats to a loop, so that it comes round on its own.
  for (let i = 0; i < LONG; i++) {
    const tick = i % 2 === 0;
    wall.burst({ at: i + 0.03, dur: 0.012, type: "bandpass", freq: tick ? 1900 : 1560, q: 5, attack: 0.0005, peak: 0.55 });
    struck(wall, { at: i + 0.03, f: tick ? 640 : 560, peak: 0.04, ring: 0.03 });
  }
  tram(far(aside(s, -0.65), 1300, 1), 7.4, 0.042);
  motor(far(s, 380, 1), 27, 9, 0.048, false);
  const pipe = far(aside(s, -0.35), 1500, 1);
  for (const t of [17.3, 17.62, 18.4, 36.2]) struck(pipe, { at: t, f: 330, peak: s.between(0.02, 0.04), ring: 0.16, modes: BAR });
  const down = room(far(aside(s, 0.7), 900, 1), { long: 0.9, wet: 0.6, bright: 900, near: 0.03 });
  for (let t = 20.6; t < 23.6; t += s.between(0.12, 0.31)) key(down, t, 0.08);
  breath(far(s, 700, 1), 38.1, 0.9, 300, 240, 0.02);
}

type Air = { /** Over how loud it is laid: `listen.ts --airs` measures it against the beds that are files. */ readonly loud: number; readonly lay: (s: Synth) => void };

const AIRS = {
  "air.street": { loud: 3.6, lay: street },
  "air.dock": { loud: 3.6, lay: dock },
  "air.roof": { loud: 3.4, lay: roof },
  "air.room": { loud: 3.4, lay: closed },
  "air.cellar": { loud: 4.6, lay: cellar },
  "air.hall": { loud: 5, lay: hall },
  "air.works": { loud: 3, lay: works },
  "air.dance": { loud: 2, lay: dance },
  "air.rails": { loud: 2.9, lay: rails },
  "air.fire": { loud: 3.8, lay: fire },
  "air.office": { loud: 3.6, lay: office },
} as const satisfies Readonly<Record<`air.${string}`, Air>>;

export type AirId = keyof typeof AIRS;
export const AIR_IDS = Object.keys(AIRS) as readonly AirId[];

/** The loop of an air, its end already laid over its start. `spare`: what the page's own thread does of it waits for this, a few milliseconds at a time. */
export async function drawAir(make: (channels: number, length: number, rate: number) => OfflineAudioContext, id: AirId, spare: () => Promise<void> = async () => {}): Promise<AudioBuffer> {
  const ctx = make(2, ALL * RATE, RATE), { loud, lay } = AIRS[id];
  await spread(ctx, async (page) => {
    const s = new Synth(page, takeSeed(id, 0));
    await blow(s, spare);
    lay(at(s, loud));
  }, spare);
  const all = await ctx.startRendering(), loop = ctx.createBuffer(2, LONG * RATE, RATE);
  for (let c = 0; c < 2; c++) {
    const from = all.getChannelData(c), to = loop.getChannelData(c);
    to.set(from.subarray(0, LONG * RATE));
    for (let i = 0; i < TAIL * RATE; i++) to[i]! += from[LONG * RATE + i]!;
  }
  return loop;
}
