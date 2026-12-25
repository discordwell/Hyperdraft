// Four exhausts per revolution. Distance places the billows, so a slow frame never misses a chuff.
import { Container, Graphics, Sprite, type Texture } from "pixi.js";
import { gaitOf, type Gait } from "./ride.ts";
import { AXLES, DRIVER, ENGINE_WIDTH } from "./gear.ts";
import { FULL_ENGINE, type Going, type Smoke, type Standing } from "./parts.ts";
import { DRAW } from "../skin.tsx";
import type { SmokeAtlas } from "./smoke-atlas.ts";

/** So far apart her puffs leave the stack, px of the land. */
export const BEAT = DRIVER * Math.PI / 2;
/** Of so many beats of her steam one shows at the stack while she is near her end. */
const GAPS = 3;
/** Her last: the stack gives nothing for so long after the blow, then one thin wisp rises for so long, so high (px at the train's largest size). */
const WISP = { after: 160, ms: 1350, high: 150 } as const;
/** The headlamp's glass in her painting, from her feet: how far ahead and up its middle is, and half its width and height. */
const GLASS = { ahead: 560, up: 325, w: 17.5, h: 30 } as const;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** A number from 0 to 1 by a whole one, the same each time. */
export function seed(n: number) {
  let v = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  v = Math.imul(v ^ (v >>> 15), 0x846ca68b);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
}

/** Px a ms her smoke goes on by while she stands: two puffs a second, a quarter of the steam a cruise takes. */
export const IDLES = 0.11;
/** How many puffs are in the air at the most. */
const PUFFS = 16;

/**
 * How far her smoke has gone, in px as the land's: by the land while she rolls, and by the clock while she stands with her
 * fire up. A puff leaves the stack every `BEAT` of it and is as old as what has gone since; the land has drawn it out behind
 * her only as far as that has gone since. Regression (a player's look, 2026-12-24): it all went by the land, and stood in
 * the air as she did.
 */
export class Flow {
  at = 0;
  private way = 0;
  /** Where the land was as each puff left. */
  private readonly left = new Map<number, number>();
  private moving = false;

  step(g: Pick<Going, "moving" | "way" | "dt" | "rolls" | "idles">): void {
    if (!g.moving || !this.moving) {
      // A page that opens on her standing has her smoke straight up over her.
      this.left.clear();
      this.at = this.way = g.way;
      const last = Math.floor(this.at / BEAT);
      for (let n = last - PUFFS; n <= last; n++) this.left.set(n, g.rolls === 0 ? g.way : n * BEAT);
      this.moving = g.moving;
      return;
    }
    const [at, way, went] = [this.at, this.way, g.way - this.way];
    const by = went < 0 || !g.idles ? went : Math.max(went, IDLES * g.dt);
    // To the digit, so that what has never stood is drawn as the land goes.
    this.at = by === went && at === way ? g.way : at + by;
    this.way = g.way;
    for (let n = Math.floor(at / BEAT) + 1; n * BEAT <= this.at; n++) this.left.set(n, way + ((n * BEAT - at) / by) * went);
    for (const n of this.left.keys()) if (n < Math.floor(this.at / BEAT) - PUFFS || n * BEAT > this.at) this.left.delete(n);
  }

  /** How far the land has drawn puff `n` out behind her. */
  drawn(n: number): number {
    const left = this.left.get(n);
    return left === undefined ? this.at - n * BEAT : this.way - left;
  }
}

/** As many sprites as `count`, laid out anew each frame: what is not put this frame is not drawn. */
export function pool(count: number, first: Texture) {
  const layer = new Container();
  const sprites = Array.from({ length: count }, () => {
    const s = layer.addChild(new Sprite(first));
    s.anchor.set(0.5);
    s.scale.set(0);
    return s;
  });
  let used = 0;
  let last = 0;
  function put(tex: Texture, x: number, y: number, w: number, h: number, alpha: number, angle = 0) {
    if (alpha < 0.003 || used >= count) return;
    const s = sprites[used++]!;
    s.texture = tex;
    s.position.set(x, y);
    s.scale.set(w / tex.width, h / tex.height);
    s.alpha = alpha;
    s.rotation = angle;
  }
  function end() {
    for (let i = used; i < last; ++i) sprites[i]!.scale.set(0);
    last = used;
    used = 0;
  }
  return { layer, put, end };
}

export function makeSmoke(t: SmokeAtlas): Smoke {
  const back = pool(168, t.soot);
  const front = pool(144, t.spark);
  /** The glass as the light goes out behind it, over the painted one, which burns. */
  const glass = front.layer.addChildAt(new Graphics().ellipse(0, 0, GLASS.w, GLASS.h).fill(DRAW.ironDeep), 0);
  /** Where her last puff was and when, and how her smoke came until then; null while she has her health. */
  let last: { readonly way: number; readonly at: number; readonly low: boolean } | null = null;
  /** How it came the frame before; null before the first. */
  let low: boolean | null = null;
  const flow = new Flow();

  /** The last of her breath, at `u` of its way: a thread that thins from the foot as it rises, and leans the way the land goes. */
  function wisp(rolls: readonly Texture[], u: number, x: number, y: number, k: number) {
    if (u <= 0 || u >= 1) return;
    for (let i = 0; i < 9; ++i) {
      const v = u * 1.4 - i * 0.05;
      if (v <= 0 || v >= 1) continue;
      const rise = 1 - (1 - v) ** 1.8;
      const sway = Math.sin(v * 9 - 0.4) * 13 * v + 58 * v * v;
      const w = (20 + 44 * v) * k * (1 - 0.055 * i);
      back.put(rolls[i % 3]!, x + sway * k, y - rise * WISP.high * k, w, w * 0.86, 0.85 * clamp(v * 12) * (1 - v) ** 1.1, 0.6 * Math.cos(v * 9));
    }
  }

  function plume(g: Going, x: number, y: number, k: number) {
    const rolls = t.smoke[g.act];
    const { rush, fire, breath, rolls: rolling } = g;
    const way = flow.at;
    // Near her end the puffs come thin, two beats missed after each; the last of all rise and are gone where she stands.
    // Regression (a film, 2026-12-23): at the blow that killed her the thin puffs became a full plume, and only then went out.
    const low = last?.low ?? g.low;
    const thin = low ? 0.62 : 1;
    const lifts = 46 * (1 - breath);
    const beat = Math.floor(way / BEAT);
    const length = 432 + 150 * fire + 315 * rush;
    const wind = 1 + 0.35 * rush;
    const heat = Math.max(fire, rush * 0.56);
    // The big curls meet in a second, narrower current, rising fastest just above the funnel.
    for (let i = PUFFS; i >= 0; --i) {
      const id = beat - i;
      const d = way - id * BEAT;
      const u = d / length;
      if (u >= 1 || (low && id % GAPS !== 0) || (last !== null && id * BEAT > last.way)) continue;
      const rise = 1 - Math.exp(-d / 58);
      const v = seed(id + 521);
      // Where the land has not drawn it out it goes up, leaning on what air there is, and curls.
      const out = flow.drawn(id), up = d - out;
      const dx = (out - (1 - Math.exp(-out / 58)) * 36) * wind + 0.2 * up + 13 * Math.sin(id * 2.2 + up * 0.021) * clamp(up / 90);
      const dy = ((1 - Math.exp(-d / (58 + 90 * (up / Math.max(1, d))))) * (41 + 12 * fire) + 0.145 * d) * (1 - 0.62 * rush) + 0.3 * up;
      const bend = (v - 0.5) * (12 + 26 * u) + 11 * Math.sin(id * 1.08 + u * 2.5);
      const px = x + k * dx;
      const py = y - k * (dy + bend * rise + lifts);
      const w = thin * k * (45 + 49 * rise + u * 72) * wind;
      const h = thin * k * (29 + (15 + 22 * heat) * rise + u * 64) * (0.76 + 0.45 * v);
      const opacity = breath * (0.78 + heat * 0.22) * (1 - u) ** 1.33 * clamp(d / 22);
      const rake = (0.52 - rise * 0.32) * (1 - 0.72 * rush) + 0.0042 * up * (v < 0.5 ? -1 : 1);
      const roll = rolls[Math.floor(seed(id + 427) * 3)]!;
      back.put(roll, px + 0.3 * w, py - 0.16 * h, w, h * 0.78, opacity * 0.56, -rake);
      back.put(roll, px, py, w * (0.78 + v * 0.24), h, opacity, -rake - 0.17 * (v - 0.5));
      if (g.act === 2) front.put(roll, px - 0.1 * w, py - 0.08 * h, w * 0.96, h * 0.94, opacity * 0.24, -rake - 0.17 * (v - 0.5));
      back.put(roll, px + 0.15 * w, py - (0.15 + v * 0.28) * h, 0.63 * w, 0.61 * h, opacity * v, -rake + 0.3);
      back.put(t.soot, px, py + 0.03 * h, w * 0.85, h * 0.96, heat * opacity * (1 - u));
    }
    const pulse = Math.sin(way / BEAT * Math.PI * 2);
    if (!low && last === null) back.put(rolls[2]!, x + 4*k, y - 5*k, (44 + 4*pulse)*k, 34*k, 0.79 * breath, -0.7);
    if (last !== null && g.moving) wisp(rolls, (g.clock - last.at - WISP.after) / WISP.ms, x + 3 * k, y, k);
    back.put(t.soot, x + 6*k, y - 6*k, 51*k, 38*k, heat, -0.7);
    if (!heat) return;
    back.put(t.glow, x, y - 3*k, 102*k, 88*k, heat * 0.91);
    const danger = clamp(g.heat / 50);
    const flame = clamp((g.heat - 18) / 32);
    const flameHeight = (22 + 78 * clamp((g.heat - 28) / 72)) * k;
    for (let j = 0; j < 3; ++j) {
      const h = (flameHeight + 11 * Math.sin(g.clock * 0.021 - j * 4) + j * 4 * danger) * flame;
      front.put(t.flame, x + (j - 1) * 10 * k, y - h * 0.52, (24 + 13 * danger) * k, h, flame * (0.82 + 0.1 * j), -0.18 * rush);
    }
    const cx = g.engine.x + 84*k;
    const cy = g.engine.y;
    back.put(t.glow, cx, cy - 21*k, 247*k, 100*k, heat * 0.82);
    front.put(t.glow, cx, cy - 2*k, 224*k, 18*k, heat * 0.81);
    front.put(t.glow, cx, cy - 59*k, 145*k, 54*k, heat * 0.41);
    for (let j = 0; j < 22; ++j) {
      const cycle = way / (226 + j*3) + seed(j + 919);
      const n = Math.floor(cycle);
      const age = cycle - n;
      const a = seed(n + j*89);
      const b = seed(n + j*89 + 93);
      const dx = (a - 0.5) * 33 + (38 * age + 192 * age ** 2) * wind * (0.15 + 0.85 * rolling);
      const dy = (64 + b*90) * (1 - Math.exp(-age*3)) * (1 - 0.55 * rush);
      const angle = Math.atan2(-(64 + b*90)*3*Math.exp(-age*3)*(1-0.55*rush), (38+384*age)*wind);
      const power = clamp(heat * 2 - a * 0.93) * (1 - age ** 2);
      back.put(t.spark, x + dx*k, y - dy*k, (6 + 8*rush + a*4)*k, (3 + b*3)*k, power, angle);
    }
  }

  // Timed bursts remember their point of origin through the kick of a car.
  type Cue = Parameters<Smoke["burst"]>[0];
  const cues = Array.from({ length: 8 }, () => ({
    kind: "knock" as Cue, at: null as Standing | null, age: 0, way: 0,
  }));
  let next = 0;
  let lastWay = 0;

  function jets(g: Going, power: number, k: number) {
    if (power <= 0) return;
    for (let i = 0; i < 2; ++i) {
      const unit = g.engine.w / ENGINE_WIDTH;
      // The cylinder face is ahead of the pilot wheel. Three compact puffs leave it, then fall to the rail.
      const x = g.engine.x + (-620 + i * 25) * unit;
      const y = g.engine.y - (40 - i * 8) * unit;
      for (let j = 0; j < 3; ++j) {
        const age = (flow.at / 112 + j / 3 + i * 0.21) % 1;
        const dx = -(18 + 104 * age + 28 * g.rush * age) - i * 6;
        const dy = 8 + 54 * age;
        const puff = (1 - age) ** 0.34;
        back.put(t.steam[(j + i) % 3]!, x + dx * unit, y + dy * unit,
          (14 + 24 * puff) * k, (10 + 17 * puff) * k, power * (1 - age) ** 1.55 * 0.9, -0.16 - age * 0.45);
        if (age > 0.42) {
          const ground = y + (54 + 60 * age) * unit;
          front.put(t.haze, x + dx * unit, ground, (18 + 42 * age) * k, (6 + 7 * age) * k,
            power * (age - 0.42) * 0.23, 0);
        }
      }
    }
  }

  function bursts(g: Going, k: number) {
    let pressure = 0;
    for (let i = 0; i < cues.length; ++i) {
      const cue = cues[i]!;
      const at = cue.at;
      if (!at) continue;
      cue.age += g.dt;
      if (!g.moving || cue.age > 950) {
        cue.at = null;
        continue;
      }
      if (cue.kind === "whistle") {
        const x = g.engine.x - 96 * k;
        const y = g.engine.y - 147 * k;
        pressure = Math.max(pressure, clamp((600 - cue.age) / 370));
        front.put(t.haze, x, y - 17 * k, 28 * k, 68 * k, pressure, 0.09);
        for (let j = 0; j < 16; ++j) {
          const age = (cue.age - j * 20) / 640;
          if (age < 0 || age >= 1) continue;
          const dx = (seed(j + 813) - 0.5) * (8 + age * 49) + age ** 2 * 205;
          const dy = (119 + 36 * seed(j + 97)) * (1 - Math.exp(-age * 3.1));
          const w = (10 + 90 * age) * k;
          front.put(t.steam[j % 3]!, x + dx * k, y - dy * k, w, w * 0.71,
            (1 - age) ** 1.45 * (1 - j / 22), -1.46 + 1.63 * age);
        }
        continue;
      }
      if (cue.kind === "sigh") {
        // What is left in the cylinders comes out at the rail, and lies down there.
        const unit = g.engine.w / ENGINE_WIDTH;
        for (let j = 0; j < 9; ++j) {
          const age = (cue.age - j * 38) / 620;
          if (age < 0 || age >= 1) continue;
          const go = 1 - Math.exp(-age * 2.6);
          const x = g.engine.x + (-600 + 46 * (j % 3)) * unit - (30 + 60 * seed(j + 41)) * go * k;
          const y = g.engine.y - 34 * unit + (20 - 34 * seed(j + 59) * age) * go * k;
          const w = (20 + 66 * go) * k;
          front.put(t.steam[j % 3]!, x, y, w, w * 0.62, (1 - age) ** 1.2 * (1 - j / 14), -0.2 - 0.3 * age);
        }
        continue;
      }
      const fired = cue.kind === "fire";
      const age = cue.age / (fired ? 450 : 190);
      if (age >= 1) continue;
      const x = at.x - at.w * (fired ? 0.24 : 0.49);
      const y = at.y - at.h * (fired ? 0.74 : 0.16);
      const size = fired ? Math.min(1, at.w / 174) : k * 0.45;
      const wind = (g.way - cue.way) * g.scale;
      front.put(t.glow, x, y, size * 115, size * 83, (1 - age) ** 4);
      if (fired) {
        for (let j = 0; j < 5; ++j) {
          const w = size * (22 + age * 64);
          const dx = wind * 0.25 * age + (seed(j + 513) - 0.7) * w;
          const dy = (age * 73 + 3) * (seed(j + 17) + 0.6) * size;
          front.put(t.smoke[g.act][j % 3]!, x + dx, y - dy, w, w * 0.72, 0.77 * (1 - age) ** 2, -0.4);
        }
      }
      for (let j = 0; j < (fired ? 11 : 4); ++j) {
        const vx = (seed(j + 861) - 0.55) * 184;
        const vy = -(seed(j + 617) * 75 + 31);
        const dx = age * vx * size + wind * age * 0.21;
        const dy = age * (vy + age * 54) * size;
        front.put(t.spark, x + dx, y + dy, 17 * size, 5 * size, 1 - age ** 1.5, Math.atan2(vy + 108 * age, vx));
      }
    }
    jets(g, Math.max(pressure, g.rush * 0.83, g.moving ? 0.6 * g.breath * (0.3 + 0.7 * g.rolls) : 0), k);
  }

  function strike(g: Going, k: number) {
    if (!g.rush) return;
    for (let i = 0; i < AXLES.length; ++i) {
      const x = g.engine.x + (AXLES[i]! - 711) * g.engine.w / ENGINE_WIDTH;
      const y = g.engine.y - 2 * k;
      const sparkle = 0.68 + 0.27 * Math.sin(g.way / 29 - i * 2);
      front.put(t.glow, x + 7 * k, y, 68 * k, 24 * k, g.rush * sparkle);
      for (let j = 0; j < 8; ++j) {
        const cycle = g.way / (147 + 13 * j) + seed(i * 13 + j + 741);
        const age = cycle % 1;
        const n = (i * 59 + j * 13) + Math.floor(cycle);
        const run = 68 + 108 * seed(n);
        const lift = 12 + 72 * seed(n + 881) ** 2;
        const dx = age * run;
        const dy = lift * age * (age - 1);
        const angle = Math.atan2(lift * (2 * age - 1), run);
        front.put(t.spark, x + dx * k, y + dy * k, (10 + 16 * seed(n + 303)) * k, (2.8 + 3 * seed(n + 599)) * k,
          g.rush * (1 - age ** 1.4) * sparkle, angle);
      }
    }
  }

  const gaits = new Map<string, Gait | null>();
  const dust = Array.from({ length: 48 }, () => ({ x: 0, y: 0, age: 1, r: 0, air: false, speed: 0 }));
  let nextDust = 0;

  function wake(g: Going, k: number) {
    for (let i = 0; i < 22; ++i) {
      const d = (flow.at + i * 53) % 1166;
      const v = seed(i + 12);
      const x = g.engine.x + (d - 174) * k;
      const y = g.engine.y - (2 + v * 7 + d * 0.004) * k;
      const h = (12 + 19 * v) * k;
      const a = (0.19 + g.rush * 0.09) * (0.4 + 0.6 * g.rolls) * clamp(d / 70) * clamp(2 - d / 583);
      back.put(t.steam[i % 3]!, x, y, (3.6 + g.rush * 3) * h, h, a, -0.06);
      if (i % 2 === 0) front.put(t.haze, x, y + h * 0.21, h * 6, h * 1.2, a * 0.85);
    }
    if (g.moving) {
      for (let i = 0; i < g.standing.length; ++i) {
        const at = g.standing[i]!;
        if (!at.art.startsWith("enemy/")) continue;
        let gait = gaits.get(at.art);
        if (gait === undefined) {
          gait = gaitOf(at.art);
          gaits.set(at.art, gait);
        }
        if (gait !== "paws" && gait !== "hooves" && gait !== "legs" && gait !== "air") continue;
        const air = gait === "air";
        const interval = air ? 26 : 34;
        const offset = i * 83;
        const first = Math.floor((lastWay + offset) / interval) + 1;
        const last = Math.floor((g.way + offset) / interval);
        for (let j = Math.max(last - 4, first); j <= last; ++j) {
          const p = dust[nextDust++ % dust.length]!;
          const v = seed(j + i * 31);
          const behind = (g.way + offset - j * interval) * g.scale;
          p.x = at.x + at.w * (v - 0.3) * 0.77 + behind;
          p.y = at.y - 2;
          p.age = behind / (g.speed * g.scale) / 500;
          p.air = air;
          p.r = (air ? 34 : 19) * (0.8 + seed(j + 336));
          p.speed = 14 + 26 * v;
        }
      }
    }
    for (let i = 0; i < dust.length; ++i) {
      const p = dust[i]!;
      if (!g.moving) p.age = 1;
      if (p.age >= 1) continue;
      const a = p.age;
      const w = p.r * (1 + a * 1.45);
      const y = p.y - a * p.speed;
      const alpha = clamp(a * 11) * (1 - a) ** 1.45;
      const roll = p.air ? t.steam[i % 3]! : t.smoke[g.act][i % 3]!;
      back.put(roll, p.x, y, w * 1.7, w * 0.84, alpha * (p.air ? 0.61 : 0.34), -0.19);
      front.put(t.haze, p.x, y, w * 2, w, alpha * 0.22);
      p.age += g.dt / 500;
      p.x += g.speed * g.scale * g.dt;
    }
  }

  return {
    back: back.layer,
    front: front.layer,
    draw(g) {
      const e = g.engine;
      const k = e.w / FULL_ENGINE;
      const unit = e.w / ENGINE_WIDTH;
      const headX = e.x - 580 * unit;
      const headY = e.y - 312 * unit;
      front.put(t.beam, headX - 150 * k, headY + 25 * k, 315 * k, 72 * k, (0.055 + 0.15 * g.rush + 0.3 * g.night) * g.breath, 0);
      glass.visible = g.breath < 1;
      glass.alpha = 0.82 * (1 - g.breath);
      glass.position.set(e.x - (GLASS.ahead - GLASS.up * e.turn) * unit, e.y - (GLASS.up + GLASS.ahead * e.turn) * unit);
      glass.scale.set(unit);
      glass.rotation = e.turn;
      flow.step(g);
      if (!g.out) [last, low] = [null, g.low];
      // A page that opens on a train already lost shows no last of it.
      else last ??= { way: flow.at, at: low === null ? Number.NEGATIVE_INFINITY : g.clock, low: low ?? g.low };
      const caboose = g.standing.find((s) => s.id === "caboose");
      if (caboose !== undefined) front.put(t.glow, caboose.x + caboose.w * 0.47, caboose.y - caboose.h * 0.58, 24 * k, 24 * k, 0.26);
      // The stage anchors a figure at the mean of its feet (x 711), not the file centre.
      plume(g, e.x - (431 - 481 * e.turn) * unit, e.y - (481 + 431 * e.turn) * unit, k);
      bursts(g, k);
      strike(g, k);
      wake(g, k);
      lastWay = g.way;
      back.end();
      front.end();
    },
    burst(kind, at) {
      const cue = cues[next++ % cues.length]!;
      cue.kind = kind;
      cue.at = at;
      cue.age = 0;
      cue.way = lastWay;
    },
    destroy() {
      back.layer.destroy({ children: true });
      front.layer.destroy({ children: true });
    },
  };
}
