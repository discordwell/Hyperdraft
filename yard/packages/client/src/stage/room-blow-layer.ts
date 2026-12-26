// Draws what a room strikes with (room-blow.ts) from the director's data: an arm, a tongue of fire, a wave, stones, each cut
// out of the place's own painting where it has one, setting out as the room's act begins and on the man as his number
// shows. With motion off it is only there, on him, for as long as the blow stands.

import { Container, Graphics, Mesh, MeshGeometry, Sprite, Texture } from "pixi.js";
import type { Point, Rect } from "../shared/layout/screens.ts";
import { pixiColor, skin } from "../shared/theme/skin.ts";
import type { Fx, Who } from "./director.ts";
import { beat } from "./director.ts";
import type { Spot } from "./effects.ts";
import { puffTexture } from "./effects.ts";
import { ease } from "./motion.ts";
import { loadPlate } from "./plate.ts";
import { hash01 } from "./rig.ts";

type RoomFx = Extract<Fx, { readonly kind: "room" }>;

const INK = pixiColor(skin.color.ink);
const PAPER = pixiColor(skin.color.paper);
const LAMP = pixiColor(skin.stage.later.lamp);

/** The house's right arm in its painting (`scene/landlord`, 991 by 1504), from the shoulder to the finger ends: at each height its two edges, the thumb's first. */
const ARM = {
  key: "scene/landlord",
  w: 991,
  h: 1504,
  wrist: 1260,
  rows: [
    [420, 779, 840], [460, 779, 888], [500, 779, 916], [540, 780, 930], [580, 782, 934], [620, 785, 932], [660, 790, 929], [700, 794, 941], [740, 798, 950], [780, 802, 952],
    [820, 806, 952], [860, 811, 958], [900, 824, 974], [940, 824, 985], [980, 820, 991], [1020, 824, 991], [1060, 833, 991], [1100, 847, 987], [1140, 860, 982], [1180, 871, 978],
    [1220, 879, 979], [1260, 877, 979], [1300, 854, 979], [1340, 846, 985], [1380, 844, 988], [1420, 846, 980], [1460, 850, 962], [1502, 856, 950],
  ],
} as const;

/** Pieces of the roof as they lie in the painting of Section Four, as shares of it. */
const STONES: readonly (readonly (readonly [number, number])[])[] = [
  [[0.825, 0.351], [0.834, 0.311], [0.85, 0.293], [0.88, 0.286], [0.9075, 0.293], [0.915, 0.32], [0.9, 0.36], [0.87, 0.371], [0.845, 0.377]],
  [[0.761, 0.173], [0.77, 0.142], [0.7925, 0.129], [0.81, 0.147], [0.806, 0.178], [0.785, 0.191], [0.7675, 0.188]],
  [[0.65, 0.3375], [0.665, 0.311], [0.69, 0.306], [0.71, 0.324], [0.7125, 0.355], [0.69, 0.373], [0.6625, 0.364]],
  [[0.7725, 0.311], [0.79, 0.284], [0.8125, 0.282], [0.8225, 0.306], [0.8125, 0.333], [0.7875, 0.346]],
];

/** The truck as it stands at the end of the street, and the flames over Tar Street, root to tip. */
const TRUCK = [[0.4305, 0.63], [0.436, 0.622], [0.478, 0.622], [0.482, 0.63], [0.482, 0.7], [0.4305, 0.7]] as const;
const FLAMES = { x0: 0.055, x1: 0.15, root: 0.2, tip: 0.01 } as const;

/** What spills in a place: its water where that is dark, and the light on it. */
const WATER: Readonly<Record<string, { readonly deep: number; readonly mid: number; readonly foam: number }>> = {
  "bg/case/too_heavy": { deep: 0x0d4a47, mid: 0x1f6f68, foam: 0xdff1e6 },
  "bg/case/a_truck_off_pier_nine_act1": { deep: 0x0f4a52, mid: 0x277a7c, foam: 0xe2f1ea },
  "bg/case/sluice_gate_nine": { deep: 0x1c5d63, mid: 0x2f8f8a, foam: 0xd4f3ec },
};
const EARTH = [0x6e3f3a, 0x8f5a48, 0xc98a6c, 0x4d2433] as const;
const SMOKE = [0x3b2a28, 0x5a3c30, 0x2a2430] as const;

const at = (a: Point, b: Point, u: number): Point => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
const bow = (a: Point, c: Point, b: Point, u: number): Point => at(at(a, c, u), at(c, b, u), u);

/** A strip of a painting laid along a line: so many rows across it, each with its two edges. */
class Strip {
  readonly mesh: Mesh;
  private readonly geometry: MeshGeometry;
  constructor(rows: number) {
    const indices = new Uint32Array((rows - 1) * 6);
    for (let i = 0; i < rows - 1; i++) indices.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], i * 6);
    this.geometry = new MeshGeometry({ positions: new Float32Array(rows * 4), uvs: new Float32Array(rows * 4), indices });
    this.geometry.batchMode = "no-batch";
    this.mesh = new Mesh({ geometry: this.geometry, texture: Texture.EMPTY });
    this.mesh.visible = false;
  }
  lay(texture: Texture, uvs: readonly number[], edges: readonly number[]): void {
    this.mesh.texture = texture;
    this.geometry.uvs = new Float32Array(uvs);
    this.geometry.positions = new Float32Array(edges);
    this.mesh.visible = true;
  }
}

/** A piece cut out of a painting: its shape about its own middle, inked round. */
class Piece {
  readonly root = new Container();
  readonly shape: readonly Point[];
  private readonly mesh: Mesh;
  constructor(cut: readonly (readonly [number, number])[], texture: Texture, picture: Rect) {
    const mx = cut.reduce((n, [x]) => n + x, 0) / cut.length;
    const my = cut.reduce((n, [, y]) => n + y, 0) / cut.length;
    this.shape = cut.map(([x, y]) => ({ x: (x - mx) * picture.w, y: (y - my) * picture.h }));
    const positions = new Float32Array([0, 0, ...this.shape.flatMap((p) => [p.x, p.y])]);
    const uvs = new Float32Array([mx, my, ...cut.flat()]);
    const indices = new Uint32Array(cut.flatMap((_, i) => [0, i + 1, ((i + 1) % cut.length) + 1]));
    const geometry = new MeshGeometry({ positions, uvs, indices });
    geometry.batchMode = "no-batch";
    this.mesh = new Mesh({ geometry, texture });
    const ink = new Graphics().poly(this.shape.flatMap((p) => [p.x, p.y])).stroke({ color: INK, width: 5, join: "round" });
    this.root.addChild(ink, this.mesh);
  }
}

/** A bar of something from one point to another, inked round. Drawn in parts of its height, as all that is thrown is. */
function bar(g: Graphics, a: readonly [number, number], b: readonly [number, number], wide: number, color: number): void {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy), [nx, ny] = [(-dy / l) * wide * 0.5, (dx / l) * wide * 0.5];
  g.poly([a[0] + nx, a[1] + ny, b[0] + nx, b[1] + ny, b[0] - nx, b[1] - ny, a[0] - nx, a[1] - ny]).fill({ color }).stroke({ color: INK, width: 0.022, join: "round" });
}

/** What a room throws: how it is drawn, how large it is beside him as he stands, and the colours it flies apart in where it breaks. */
type Thrown = { readonly draw: (g: Graphics) => void; readonly size: number; readonly breaks?: readonly number[] };

/** A folding chair of the hall's rows, open, seen from its side: the far frame, the back and the seat, the near frame. */
function chair(g: Graphics): void {
  const [dark, wood, light] = [0x6b3a22, 0xa8653a, 0xd9995c] as const;
  const frame = (x: number, y: number, on: number) => {
    bar(g, [x + 0.2, y + 0.02], [x - 0.24, y + 0.5], 0.06, on);
    bar(g, [x - 0.26, y - 0.5], [x + 0.22, y + 0.5], 0.065, on);
  };
  frame(0.26, -0.07, dark);
  for (const v of [0.02, 0.17]) {
    const [x, y] = [-0.26 + 0.48 * v, -0.5 + v];
    g.poly([x, y, x + 0.26, y - 0.07, x + 0.3, y + 0.03, x + 0.045, y + 0.1]).fill({ color: light }).stroke({ color: INK, width: 0.022, join: "round" });
  }
  g.poly([-0.12, 0.0, 0.2, 0.05, 0.47, -0.03, 0.15, -0.08]).fill({ color: light }).stroke({ color: INK, width: 0.022, join: "round" });
  g.poly([-0.12, 0.0, 0.2, 0.05, 0.2, 0.09, -0.12, 0.04]).fill({ color: wood }).stroke({ color: INK, width: 0.018, join: "round" });
  frame(0, 0, wood);
}

/** A cut glass off his table, what was in it going over the side. */
function glass(g: Graphics): void {
  g.poly([-0.36, -0.5, 0.36, -0.5, 0.28, 0.5, -0.28, 0.5]).fill({ color: 0xbfe3ea }).stroke({ color: INK, width: 0.07, join: "round" });
  g.poly([-0.33, -0.12, 0.33, -0.2, 0.27, 0.36, -0.27, 0.36]).fill({ color: 0xd98a1e });
  for (const x of [-0.2, 0.0, 0.2]) g.poly([x, -0.02, x + 0.09, 0.18, x, 0.38, x - 0.09, 0.18]).fill({ color: 0xfff3d0, alpha: 0.75 });
  g.poly([-0.36, -0.5, 0.36, -0.5, 0.345, -0.38, -0.345, -0.38]).fill({ color: 0xf4fbfb });
  g.poly([0.2, -0.36, 0.29, -0.36, 0.23, 0.42, 0.17, 0.42]).fill({ color: 0xffffff, alpha: 0.8 });
}

/** A leaf of the undertaker's book, black round the edge as his letters are, with what you owe on it. */
function bill(g: Graphics): void {
  g.poly([-0.36, -0.5, 0.3, -0.5, 0.38, -0.4, 0.36, 0.5, -0.34, 0.47]).fill({ color: 0xf3ead2 }).stroke({ color: INK, width: 0.03, join: "round" });
  g.poly([-0.29, -0.42, 0.29, -0.42, 0.29, 0.41, -0.28, 0.39]).stroke({ color: 0x241b2e, width: 0.045, join: "miter" });
  g.poly([-0.09, -0.35, 0.09, -0.35, 0.13, -0.24, 0.07, -0.08, -0.07, -0.08, -0.13, -0.24]).fill({ color: 0x241b2e });
  for (let i = 0; i < 4; i++) {
    bar(g, [-0.2, 0.02 + i * 0.09], [0.04 - 0.03 * (i % 2), 0.02 + i * 0.09], 0.012, 0x6b5a70);
    bar(g, [0.12, 0.02 + i * 0.09], [0.2, 0.02 + i * 0.09], 0.02, i === 3 ? 0xc8261e : 0x6b5a70);
  }
}

const THROWN = {
  chair: { draw: chair, size: 0.46 },
  glass: { draw: glass, size: 0.16, breaks: [0xbfe3ea, 0xf4fbfb, 0xd98a1e] },
  bill: { draw: bill, size: 0.34 },
} as const satisfies Readonly<Record<string, Thrown>>;

type Shot = { readonly f: RoomFx; readonly t: number; readonly sp: Spot; readonly from: Point; readonly toward: 1 | -1; /** How far on its way, 0 to 1, and ms since it was there. */ readonly u: number; readonly since: number; readonly gone: number; readonly k: number };

export class RoomBlowLayer {
  /** Behind whoever fights, and before them. */
  readonly back = new Container();
  readonly front = new Container();
  private readonly lines = new Graphics();
  private readonly far = new Graphics();
  private readonly light = new Graphics();
  private readonly puffs: Sprite[] = [];
  private arm: Strip | null = null;
  private flame: Strip | null = null;
  private pieces: { readonly key: string; readonly all: readonly Piece[] } | null = null;
  private landlord: Texture | null = null;
  /** What was thrown last, drawn once. */
  private thing: { readonly draw: Thrown["draw"]; readonly g: Graphics } | null = null;

  private readonly track: <T>(p: Promise<T>) => Promise<T>;

  constructor(track: <T>(p: Promise<T>) => Promise<T>) {
    this.track = track;
    this.light.blendMode = "add";
    this.back.addChild(this.light, this.far);
    this.front.addChild(this.lines);
  }

  /** A place whose blow is painted on a picture of its own has it fetched before it is wanted. */
  ready(plateKey: string, act: number): void {
    if (plateKey !== "bg/case/under_crown_hill" || this.landlord !== null) return;
    void this.track(loadPlate(ARM.key, act)).then((p) => {
      if (p !== null && p.status === "real") this.landlord = p.texture;
    });
  }

  draw(t: number, fx: readonly Fx[], spots: ReadonlyMap<Who, Spot>, plate: { readonly key: string; readonly texture: Texture; readonly picture: Rect }, k: number, reduced: boolean): void {
    this.lines.clear();
    this.far.clear();
    this.light.clear();
    for (const s of this.puffs) s.visible = false;
    if (this.arm !== null) this.arm.mesh.visible = false;
    if (this.flame !== null) this.flame.mesh.visible = false;
    for (const p of this.pieces?.all ?? []) p.root.visible = false;
    if (this.thing !== null) this.thing.g.visible = false;
    for (const f of fx) {
      const sp = spots.get(f.who);
      if (f.kind !== "room" || sp === undefined || t < f.t0 || t >= f.t1) continue;
      if (reduced && (t < f.lands || t >= f.lands + Math.max(f.holds, beat.reducedHold))) continue;
      const since = t - f.lands;
      const toward: 1 | -1 = sp.x >= f.by.from.x ? 1 : -1;
      const gone = reduced ? 0 : Math.min(1, Math.max(0, (since - f.holds) / (f.t1 - f.lands - f.holds)));
      this.shoot({ f, t, sp, from: f.by.from, toward, u: reduced ? 1 : Math.min(1, (t - f.t0) / Math.max(1, f.lands - f.t0)), since: reduced ? 0 : since, gone, k }, plate);
    }
  }

  private shoot(s: Shot, plate: { readonly key: string; readonly texture: Texture; readonly picture: Rect }): void {
    switch (s.f.by.with) {
      case "arm":
        return this.reaches(s);
      case "flame":
        return this.burns(s, plate.texture);
      case "smoke":
        return this.chokes(s);
      case "wave":
        return this.breaks(s, WATER[plate.key] ?? WATER["bg/case/sluice_gate_nine"]!);
      case "stones":
        return this.falls(s, plate);
      case "earth":
        return this.pours(s);
      case "truck":
        return this.comesOn(s, plate);
      case "rings":
        return this.rings(s, plate.picture);
      case "chair":
      case "glass":
      case "bill":
        return this.thrown(s, THROWN[s.f.by.with]);
    }
  }

  /** Something is thrown at him out of the room: small and far off where it sets out, over and over on its way, off him as it lands and down before his feet, where it lies till it is gone. What breaks flies apart on him. */
  private thrown(s: Shot, { draw, size, breaks }: Thrown): void {
    const { from, sp, u, toward, k } = s;
    const h = sp.height;
    if (this.thing?.draw !== draw) {
      this.thing?.g.destroy();
      const g = new Graphics();
      draw(g);
      this.front.addChildAt(g, 0);
      this.thing = { draw, g };
    }
    const { g } = this.thing;
    const to = this.side(s, 0.7);
    const over = { x: from.x + (to.x - from.x) * 0.5, y: Math.min(from.y, to.y) - 0.22 * h };
    // Off him and down, on a hop of its own.
    const off = Math.min(1, s.since / 300);
    const lies = { x: to.x - toward * 0.34 * h, y: sp.feetY - 0.12 * h };
    const p = s.since < 0 ? bow(from, over, to, ease.out(u) * 0.35 + u * 0.65) : { x: to.x + (lies.x - to.x) * ease.out(off), y: to.y - 0.16 * h * Math.sin(Math.PI * Math.min(1, off * 1.5)) * (1 - off) + (lies.y - to.y) * ease.fall(off) };
    g.visible = breaks === undefined || s.since <= 0;
    g.position.set(p.x, p.y);
    g.scale.set(h * size * (s.since < 0 ? 0.4 + 0.6 * ease.in(u) : 1) * (toward === 1 ? 1 : -1), h * size * (s.since < 0 ? 0.4 + 0.6 * ease.in(u) : 1));
    g.rotation = toward * (s.since < 0 ? -5.6 * (1 - u) - 0.5 : -0.5 - 1.05 * ease.out(off));
    g.alpha = 1 - ease.in(s.gone);
    if (s.since < 0 && u > 0.1) {
      // The air it goes through.
      for (const [i, side] of [-0.16, 0.02, 0.2].entries()) {
        const a = bow(from, over, to, Math.max(0, u - 0.3 - 0.04 * i)), b = bow(from, over, to, Math.max(0, u - 0.1));
        this.lines.moveTo(a.x, a.y + side * h * size).lineTo(b.x, b.y + side * h * size).stroke({ color: PAPER, width: 4 * k, alpha: 0.55 * u, cap: "round" });
      }
    }
    if (breaks !== undefined) {
      const e = Math.min(1, s.since / 460);
      for (let i = 0; s.since > 0 && i < 16; i++) {
        const r = (salt: number) => hash01(s.f.t0, i * 7 + salt);
        const x = to.x + (-toward * (20 + 120 * r(1)) * ease.out(e) + (r(2) - 0.5) * 70 * e) * k, y = Math.min(sp.feetY, to.y + ((r(3) - 0.5) * 50 - (60 + 130 * r(4)) * e + 520 * e * e) * k);
        const l = (5 + 11 * r(5)) * k * (1 - ease.in(s.gone)), turn = r(6) * 6.3 + e * 7;
        if (l > 1) this.lines.poly([0, 2.1, 4].flatMap((a, n) => [x + Math.cos(turn + a) * l * (n === 1 ? 0.6 : 1), y + Math.sin(turn + a) * l * (n === 1 ? 0.6 : 1)])).fill({ color: breaks[i % breaks.length]! }).stroke({ color: INK, width: 1.4 * k });
      }
      return;
    }
    if (s.since > 240) for (let n = 0; n < 3; n++) this.dustAt(n, lies.x + (n - 1) * 0.16 * h, sp.feetY - 0.02 * h, h * 0.8, Math.min(1, (s.since - 240) / 380), 0xc9a088);
  }

  /** Where on him it lands: his near side at the chest. */
  private side(s: Shot, high = 0.62): Point {
    return { x: s.sp.x - s.toward * Math.abs(s.sp.front - s.sp.x) * 0.6, y: s.sp.feetY - s.sp.height * high };
  }

  /** The house reaches out of the glass, over and down on him, and draws its arm back in. */
  private reaches(s: Shot): void {
    if (this.landlord === null) return;
    this.arm ??= this.added(new Strip(ARM.rows.length));
    const { from, sp, u, toward } = s;
    const to = this.side(s, 0.66);
    const h = sp.height;
    const up = { x: from.x + (to.x - from.x) * 0.45, y: Math.min(from.y, to.y) - 0.06 * h };
    const drawn = { x: up.x - toward * 0.12 * h, y: up.y - 0.06 * h };
    const [out, back] = [0.5, 0.7];
    const through = { x: to.x + toward * 0.03 * h * ease.out(Math.min(1, s.since / 60)), y: to.y };
    const tip = s.since >= 0 ? at(through, from, ease.in(s.gone)) : u < out ? at(from, up, ease.out(u / out)) : u < back ? at(up, drawn, ease.out((u - out) / (back - out))) : at(drawn, to, ease.fall((u - back) / (1 - back)));
    const length = Math.hypot(tip.x - from.x, tip.y - from.y);
    const over = { x: (from.x + tip.x) / 2, y: Math.min(from.y, tip.y) - 0.16 * length * (1 - 0.4 * s.gone) };
    const line = Array.from({ length: 41 }, (_, i) => bow(from, over, tip, i / 40));
    const sum = [0];
    for (let i = 1; i < line.length; i++) sum.push(sum[i - 1]! + Math.hypot(line[i]!.x - line[i - 1]!.x, line[i]!.y - line[i - 1]!.y));
    const whole = sum.at(-1)!;
    // A hand as large beside him as what it takes from him, and an arm that is as long as it has to be.
    const px = (h * (0.3 + 0.14 * Math.min(1, s.f.points / 30))) / (ARM.h - ARM.wrist);
    const [low, wrist, high] = [ARM.rows.at(-1)![0], ARM.wrist, ARM.rows[0]![0]];
    const hand = (low - wrist) * px;
    const stretch = Math.max(1, (whole - hand) / ((wrist - high) * px));
    const uvs: number[] = [];
    const edges: number[] = [];
    for (const [y, thumb, other] of ARM.rows) {
      const d = y >= wrist ? (low - y) * px : hand + (wrist - y) * px * stretch;
      const on = Math.max(0, whole - d);
      let i = 1;
      while (i < line.length - 1 && sum[i]! < on) i++;
      const p = at(line[i - 1]!, line[i]!, Math.min(1, (on - sum[i - 1]!) / Math.max(0.01, sum[i]! - sum[i - 1]!)));
      const [dx, dy] = [line[i]!.x - line[i - 1]!.x, line[i]!.y - line[i - 1]!.y];
      const l = Math.max(0.01, Math.hypot(dx, dy));
      // Across it, the thumb's side up.
      const n = { x: (dy / l) * toward, y: (-dx / l) * toward };
      const axis = 830 + ((y - high) / (low - high)) * 78;
      const wide = px * (0.55 + 0.45 * Math.min(1, on / Math.max(1, whole)));
      uvs.push(thumb / ARM.w, y / ARM.h, other / ARM.w, y / ARM.h);
      edges.push(p.x + n.x * (axis - thumb) * wide, p.y + n.y * (axis - thumb) * wide, p.x - n.x * (other - axis) * wide, p.y - n.y * (other - axis) * wide);
    }
    this.arm.lay(this.landlord, uvs, edges);
    // The glass it comes out of lights up as it sets out.
    const lit = s.since >= 0 ? 1 - s.gone : Math.min(1, u * 3);
    for (const [r, a] of [[0.62, 0.1], [0.42, 0.14], [0.24, 0.2]] as const) this.light.ellipse(from.x, from.y + 0.1 * h, r * h * 0.7, r * h * 1.1).fill({ color: LAMP, alpha: a * lit });
  }

  /** A tongue of what burns over there leaps down to him and licks back. */
  private burns(s: Shot, texture: Texture): void {
    const rows = 16;
    this.flame ??= this.added(new Strip(rows));
    const { from, sp, u } = s;
    const h = sp.height;
    const to = this.side(s, 0.6);
    const reach = s.since >= 0 ? 1.06 - ease.in(s.gone) : 0.12 + 0.94 * (u < 0.45 ? 0.3 * ease.out(u / 0.45) : 0.3 + 0.7 * ease.fall((u - 0.45) / 0.55));
    const over = { x: from.x + (to.x - from.x) * 0.55, y: from.y - 0.1 * h };
    const wide = h * (0.17 + 0.1 * Math.min(1, s.f.points / 16));
    const uvs: number[] = [];
    const edges: number[] = [];
    for (let i = 0; i < rows; i++) {
      const v = i / (rows - 1);
      const p = bow(from, over, to, v * reach);
      const q = bow(from, over, to, v * reach + 0.02);
      const l = Math.max(0.01, Math.hypot(q.x - p.x, q.y - p.y));
      const n = { x: (q.y - p.y) / l, y: -(q.x - p.x) / l };
      const lick = (salt: number) => 0.24 * Math.sin(v * 9 + salt + s.t * 0.021) * v;
      const w = wide * (0.75 + 0.45 * Math.sin(Math.PI * Math.min(1, v * 1.15))) * (1 - v ** 3);
      uvs.push(FLAMES.x0, FLAMES.root + (FLAMES.tip - FLAMES.root) * v, FLAMES.x1, FLAMES.root + (FLAMES.tip - FLAMES.root) * v);
      edges.push(p.x + n.x * w * (1 + lick(0)), p.y + n.y * w * (1 + lick(0)), p.x - n.x * w * (1 + lick(2)), p.y - n.y * w * (1 + lick(2)));
    }
    this.flame.lay(texture, uvs, edges);
    // Sparks go before it and off him.
    for (let i = 0; i < 12; i++) {
      const r = (salt: number) => hash01(s.f.t0, i * 5 + salt);
      const p = bow(from, over, to, Math.min(1, reach * (0.6 + 0.5 * r(1))));
      const off = s.since > 0 ? s.since / 300 : 0;
      this.spark(p.x + (r(2) - 0.5) * wide * 2 + s.toward * off * 120 * r(3) * s.k, p.y + (r(4) - 0.5) * wide * 2 - off * 90 * r(1) * s.k, (3 + 5 * r(3)) * s.k * (1 - s.gone), i % 2 === 0 ? 0xffd34a : 0xff8a1c);
    }
  }

  private spark(x: number, y: number, r: number, color: number): void {
    if (r > 0.5) this.lines.poly([x, y - r * 1.8, x + r, y, x, y + r * 1.8, x - r, y]).fill({ color });
  }

  /** Smoke rolls along under the ceiling and down over his head. */
  private chokes(s: Shot): void {
    const h = s.sp.height;
    const to = { x: s.sp.x, y: s.sp.headY + 0.08 * h };
    const over = { x: to.x - s.toward * 0.2 * h, y: s.from.y - 0.05 * h };
    for (let i = 0; i < 15; i++) {
      const v = 1 - i / 15;
      const reach = s.since >= 0 ? 1 : ease.inOut(s.u);
      const p = bow(s.from, over, to, Math.min(1, reach * (0.35 + 0.65 * v)));
      const r = (salt: number) => hash01(s.f.t0, i * 5 + salt);
      const puff = this.puffAt(i);
      puff.position.set(p.x + (r(1) - 0.5) * 0.3 * h + s.toward * 0.2 * h * s.gone, p.y + (r(2) - 0.5) * 0.2 * h - 0.15 * h * s.gone);
      puff.width = puff.height = h * (0.3 + 0.34 * r(3)) * (0.6 + 0.4 * reach + 0.4 * s.gone);
      puff.rotation = r(4) * 6.3 + s.t * 0.0012 * (r(1) - 0.5);
      puff.tint = SMOKE[i % SMOKE.length]!;
      puff.alpha = Math.min(1, s.u * 4) * (1 - s.gone);
    }
  }

  /** Water gets up where it lies, comes over and breaks on him. */
  private breaks(s: Shot, c: { readonly deep: number; readonly mid: number; readonly foam: number }): void {
    const { from, sp, u, toward, k } = s;
    const h = sp.height;
    const big = 0.75 + 0.35 * Math.min(1, s.f.points / 16);
    const to = this.side(s, 0.7);
    const L = this.lines;
    // How far its foot has come toward him, how high its crest stands, and how far that leans over.
    const comes = s.since >= 0 ? 1 : ease.in(Math.max(0, (u - 0.2) / 0.8));
    const rise = s.since >= 0 ? 1 - ease.fall(s.gone) : ease.out(Math.min(1, u * 1.4));
    const floor = Math.max(from.y, sp.feetY + 0.02 * h);
    const foot = { x: from.x + (to.x - toward * 0.24 * h - from.x) * comes, y: from.y + (floor - from.y) * comes };
    const crest = { x: foot.x + toward * (0.02 + 0.3 * comes) * h * rise, y: foot.y - 1.02 * big * h * rise * (0.5 + 0.5 * comes) };
    const tail = foot.x - toward * (0.5 + 0.35 * comes) * h * big;
    const lip = { x: crest.x + toward * 0.2 * h * comes * rise, y: crest.y + 0.2 * h * comes * rise };
    const wave = (g: Graphics, by: number): Graphics =>
      g
        .moveTo(tail - toward * by, foot.y)
        .quadraticCurveTo(foot.x - toward * 0.26 * h, foot.y - 0.1 * h * rise, crest.x - toward * 0.12 * h, crest.y + 0.12 * h * rise - by)
        .quadraticCurveTo(crest.x, crest.y - by, lip.x + toward * by * 0.4, lip.y)
        .quadraticCurveTo(crest.x + toward * 0.02 * h, crest.y + 0.16 * h * rise, foot.x + toward * (0.02 * h + by), foot.y - 0.3 * h * rise)
        .quadraticCurveTo(foot.x - toward * 0.02 * h, foot.y - 0.08 * h * rise, foot.x + toward * 0.2 * h, foot.y)
        .closePath();
    if (rise > 0.02) {
      wave(L, 0).fill({ color: c.mid }).stroke({ color: INK, width: 5 * k, join: "round" });
      // The hollow under its crest is dark, and light runs up its back.
      L.moveTo(lip.x - toward * 0.02 * h, lip.y - 0.01 * h).quadraticCurveTo(crest.x + toward * 0.01 * h, crest.y + 0.15 * h * rise, foot.x + toward * 0.01 * h, foot.y - 0.3 * h * rise)
        .quadraticCurveTo(foot.x - toward * 0.03 * h, foot.y - 0.08 * h * rise, foot.x + toward * 0.16 * h, foot.y - 2)
        .lineTo(foot.x - toward * 0.12 * h, foot.y - 2)
        .quadraticCurveTo(foot.x - toward * 0.13 * h, foot.y - 0.22 * h * rise, crest.x - toward * 0.05 * h, crest.y + 0.18 * h * rise)
        .quadraticCurveTo(crest.x, crest.y + 0.06 * h * rise, lip.x - toward * 0.02 * h, lip.y - 0.01 * h)
        .fill({ color: c.deep });
      for (const [n, a] of [[0, 0.75], [1, 0.5], [2, 0.32]] as const) {
        const low = foot.x - toward * (0.2 + 0.13 * n) * h * (0.6 + 0.4 * comes);
        L.moveTo(low, foot.y - (0.05 + 0.02 * n) * h * rise).quadraticCurveTo(foot.x - toward * (0.2 - 0.02 * n) * h, foot.y - (0.24 - 0.05 * n) * h * rise, crest.x - toward * (0.09 + 0.015 * n) * h, crest.y + (0.24 + 0.13 * n) * h * rise)
          .stroke({ color: c.foam, width: (4.5 - n) * k, alpha: a, cap: "round" });
      }
      L.moveTo(crest.x - toward * 0.13 * h, crest.y + 0.13 * h * rise).quadraticCurveTo(crest.x, crest.y, lip.x, lip.y).stroke({ color: c.foam, width: 0.035 * h * rise, cap: "round" });
      // Where it goes through the water it stands in, it throws that up.
      for (let i = 0; i < 7; i++) L.ellipse(foot.x + toward * (0.14 - 0.1 * i) * h, foot.y - (i % 2) * 0.012 * h, (0.05 - 0.004 * i) * h * rise, 0.018 * h * rise).fill({ color: c.foam, alpha: 0.85 - 0.08 * i });
      for (let i = 0; i < 5; i++) L.circle(lip.x - toward * i * 0.03 * h, lip.y - (i % 2 === 0 ? 0 : 0.03) * h - i * 0.025 * h, (0.034 - 0.004 * i) * h * rise).fill({ color: c.foam });
    }
    // It breaks: drops off him, on and up, and down again.
    if (s.since >= 0) {
      const e = Math.min(1, s.since / Math.max(1, s.f.t1 - s.f.lands));
      for (let i = 0; i < 22; i++) {
        const r = (salt: number) => hash01(s.f.t0, i * 7 + salt);
        const x = to.x + (toward * (-40 + 230 * r(1)) * ease.out(e) + (r(2) - 0.5) * 60) * k;
        const y = Math.min(sp.feetY, to.y + ((r(3) - 0.5) * 90 - (90 + 200 * r(4)) * e + 520 * e * e) * k);
        const size = (4 + 9 * r(5)) * k * big * (1 - 0.7 * e);
        L.poly([x, y - size * 1.7, x + size * 0.8, y, x, y + size, x - size * 0.8, y]).fill({ color: i % 3 === 0 ? c.mid : c.foam }).stroke({ color: INK, width: 1.4 * k, alpha: 0.7 });
      }
    }
  }

  /** The roof comes down: the first stone on his head as the blow lands, the others about him. */
  private falls(s: Shot, plate: { readonly texture: Texture; readonly picture: Rect; readonly key: string }): void {
    const { sp, k } = s;
    const h = sp.height;
    const many = Math.min(STONES.length, 1 + Math.ceil(s.f.points / 6));
    const all = this.cut(`${plate.key}|${plate.picture.w}`, STONES, plate);
    const top = plate.picture.y - 0.1 * h;
    const long = s.f.lands - s.f.t0;
    for (let i = 0; i < many; i++) {
      const r = (salt: number) => hash01(s.f.t0, i * 7 + salt);
      const p = all[i]!;
      const late = i === 0 ? 0 : 30 + 45 * i;
      const x0 = sp.x + (i === 0 ? 0 : (i % 2 === 0 ? 1 : -1) * (0.22 + 0.12 * i)) * h;
      const y1 = i === 0 ? sp.headY - 0.02 * h : sp.feetY - 0.06 * h;
      const e = s.t - s.f.lands - late;
      const fall = Math.min(1, Math.max(0, 1 + e / (long * 0.72)));
      // Off him and down beside him, and there it lies till the dust has gone.
      const over = Math.max(0, e);
      const down = Math.min(1, over / 190);
      const away = (r(1) < 0.5 ? -1 : 1) * 0.3 * h;
      const x = x0 + (i === 0 ? away * ease.soft(down) : 0);
      const y = e < 0 ? top + (y1 - top) * ease.fall(fall) : i === 0 ? y1 - 0.1 * h * Math.sin(Math.PI * Math.min(1, down * 1.4)) * (1 - down) + (sp.feetY - 0.05 * h - y1) * ease.fall(down) : y1;
      const size = (i === 0 ? 1.15 : 0.8) * (0.8 + 0.4 * Math.min(1, s.f.points / 18));
      p.root.visible = fall > 0;
      p.root.position.set(x, y);
      p.root.rotation = (r(2) - 0.5) * 5 * (e < 0 ? fall : 1 + 0.5 * down);
      p.root.scale.set(size);
      p.root.alpha = 1 - ease.in(s.gone);
      if (e >= 0) for (let n = 0; n < 3; n++) this.dustAt(i * 3 + n, x0 + (n - 1) * 0.14 * h, y1 + 0.05 * h, h, Math.min(1, e / 380), 0xb8ad3a);
    }
    // Grit runs down before them.
    for (let i = 0; i < 14; i++) {
      const r = (salt: number) => hash01(s.f.t0, 200 + i * 5 + salt);
      const g = s.u * 1.5 - 0.5 * r(1);
      if (g > 0 && s.since < 120) this.lines.circle(sp.x + (r(2) - 0.5) * 0.7 * h, top + (sp.feetY - top) * Math.min(1, ease.fall(g)), (2 + 3 * r(3)) * k).fill({ color: r(4) < 0.5 ? 0xe4df4e : 0x8f8a2a });
    }
  }

  /** Earth runs in at the crack and down on him, in lumps: on his head, and all along him where he lies. */
  private pours(s: Shot): void {
    const { from, sp, k } = s;
    const h = sp.height;
    const long = s.f.t1 - s.f.t0;
    const along = sp.feetY - sp.headY < 0.5 * h ? 0.9 : 0.3;
    for (let i = 0; i < 34; i++) {
      const r = (salt: number) => hash01(s.f.t0, i * 7 + salt);
      const starts = (i / 34) * 0.62 * long - 60;
      const e = (s.t - s.f.t0 - starts) / (0.8 * (s.f.lands - s.f.t0));
      if (e <= 0) continue;
      const head = { x: sp.x + (r(1) - 0.5) * along * h, y: sp.headY + 0.02 * h };
      const down = Math.min(1, e);
      const off = Math.max(0, e - 1);
      const x = from.x + (head.x - from.x) * down + (r(1) - 0.5) * 0.9 * h * Math.min(1, off);
      const y = Math.min(sp.feetY - 2, from.y + (head.y - from.y) * ease.fall(down) + (sp.feetY - head.y) * ease.fall(Math.min(1, off)));
      const size = (5 + 13 * r(3)) * k * (0.8 + 0.5 * Math.min(1, s.f.points / 20)) * (1 - ease.in(s.gone));
      const turn = r(4) * 6.3 + e * 3;
      const lump = Array.from({ length: 6 }, (_, n) => [x + Math.cos(turn + n * 1.05) * size * (0.7 + 0.5 * r(n + 5)), y + Math.sin(turn + n * 1.05) * size * (0.7 + 0.5 * r(n + 5))]).flat();
      if (size > 0.5) this.lines.poly(lump).fill({ color: EARTH[i % EARTH.length]! }).stroke({ color: INK, width: 1.8 * k });
    }
    if (s.since >= 0) for (let n = 0; n < 4; n++) this.dustAt(n, sp.x + (n - 1.5) * (along / 3 + 0.06) * h, sp.headY + 0.04 * h, h, Math.min(1, s.since / 420), 0x9a6a5a);
  }

  /** The truck at the end of the street grows, its lamps on them, goes through where they stand and is past. */
  private comesOn(s: Shot, plate: { readonly texture: Texture; readonly picture: Rect; readonly key: string }): void {
    const { from, sp, u } = s;
    const h = sp.height;
    const [truck] = this.cut(`${plate.key}|${plate.picture.w}`, [TRUCK], plate);
    if (truck === undefined) return;
    const small = 0.0515 * plate.picture.w;
    const large = 1.5 * h;
    const past = s.since >= 0 ? Math.min(1, s.since / 240) : 0;
    const near = ease.in(u);
    const size = (small + (large - small) * near) * (1 + 1.6 * ease.fall(past));
    const x = from.x + (sp.x + 0.35 * h - from.x) * near + 0.5 * h * past;
    const y = from.y + (sp.feetY - 0.62 * h - from.y) * near + 0.9 * h * ease.fall(past);
    truck.root.visible = past < 1;
    truck.root.scale.set(size / small);
    truck.root.position.set(x, y);
    truck.root.alpha = 1 - ease.in(past);
    truck.root.rotation = 0.02 * Math.sin(s.t * 0.05);
    (s.since >= 0 ? this.front : this.back).addChild(truck.root);
    const g = s.since >= 0 ? this.lines : this.far;
    if (s.since >= 0) this.front.addChild(this.lines);
    // Its two lamps, and their light before it.
    for (const side of [-1, 1] as const) {
      const [lx, ly, r] = [x + side * 0.36 * size, y + 0.42 * size, 0.09 * size];
      if (past >= 1) continue;
      g.circle(lx, ly, r).fill({ color: LAMP, alpha: 1 - past }).stroke({ color: INK, width: Math.max(1, 0.02 * size), alpha: 1 - past });
      this.light.circle(lx, ly, r * 4).fill({ color: LAMP, alpha: 0.16 * (1 - past) });
      this.light.circle(lx, ly, r * 2.2).fill({ color: LAMP, alpha: 0.26 * (1 - past) });
    }
    if (s.since >= 0) for (let n = 0; n < 7; n++) this.dustAt(n, sp.x + (n - 3) * 0.3 * h, sp.feetY - 0.08 * h, h * 1.3, Math.min(1, s.since / 420), 0xc9b8a8);
  }

  /** Every line rings: the lamps on the board burn, and it goes across the room into his ear. */
  private rings(s: Shot, picture: Rect): void {
    const { sp, k, from } = s;
    const h = sp.height;
    const ear = { x: sp.x, y: sp.headY + 0.09 * h };
    const away = Math.hypot(ear.x - from.x, ear.y - from.y);
    const to = Math.atan2(ear.y - from.y, ear.x - from.x);
    const on = 1 - s.gone;
    for (const [i, [x, c]] of ([[0.36, 0xff4a3a], [0.433, 0xffd34a], [0.503, 0x4fe08a]] as const).entries()) {
      const flick = 0.6 + 0.4 * Math.sin(s.t * 0.06 + i * 2);
      const at0 = { x: picture.x + x * picture.w, y: from.y };
      for (const [r, a] of [[60, 0.16], [34, 0.3], [15, 0.9]] as const) this.light.circle(at0.x, at0.y, r * k).fill({ color: c, alpha: a * flick * on });
    }
    // Rings that widen as they go, each harder than the one before.
    const L = this.lines;
    for (let i = 0; i < 6; i++) {
      const v = s.since >= 0 ? 1 + s.since / 500 - i * 0.17 : s.u * 1.02 - i * 0.17;
      if (v <= 0.04 || v > 1.08) continue;
      const r = away * v;
      const half = 0.34 - 0.16 * v;
      const wide = (5 + 7 * Math.min(1, s.f.points / 24)) * k * (0.5 + 0.7 * v) * on;
      for (const [color, more] of [[INK, 5 * k], [PAPER, 0]] as const) {
        L.moveTo(from.x + Math.cos(to - half) * r, from.y + Math.sin(to - half) * r)
          .arc(from.x, from.y, r, to - half, to + half)
          .stroke({ color, width: wide + more * on, cap: "round" });
      }
    }
    if (s.since < 0) return;
    // And goes round in his head.
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + 0.2;
      const [r0, r1] = [(0.13 + 0.05 * Math.sin(s.t * 0.05 + i)) * h, (0.21 + 0.06 * Math.sin(s.t * 0.05 + i)) * h];
      for (const [color, w] of [[INK, 9], [PAPER, 4.5]] as const) L.moveTo(ear.x + Math.cos(a) * r0, ear.y + Math.sin(a) * r0).lineTo(ear.x + Math.cos(a) * r1, ear.y + Math.sin(a) * r1).stroke({ color, width: w * k * on, cap: "round" });
    }
  }

  /** Cut anew when the picture or its size changes. */
  private cut(key: string, shapes: readonly (readonly (readonly [number, number])[])[], plate: { readonly texture: Texture; readonly picture: Rect }): readonly Piece[] {
    if (this.pieces?.key !== key) {
      for (const p of this.pieces?.all ?? []) p.root.destroy({ children: true });
      this.pieces = { key, all: shapes.map((x) => new Piece(x, plate.texture, plate.picture)) };
      for (const p of this.pieces.all) this.front.addChild(p.root);
    }
    return this.pieces!.all;
  }

  private added(strip: Strip): Strip {
    this.front.addChildAt(strip.mesh, 0);
    return strip;
  }

  private puffAt(i: number): Sprite {
    let s = this.puffs[i];
    if (s === undefined) {
      s = new Sprite(puffTexture());
      s.anchor.set(0.5);
      this.puffs.push(s);
      this.front.addChild(s);
    }
    s.visible = true;
    return s;
  }

  private dustAt(i: number, x: number, y: number, h: number, u: number, tint: number): void {
    if (u >= 1) return;
    const p = this.puffAt(i);
    p.position.set(x, y - 0.16 * h * ease.out(u));
    p.width = p.height = h * (0.16 + 0.3 * ease.out(u));
    p.rotation = i * 2 + u * 0.6;
    p.tint = tint;
    p.alpha = 0.8 * (1 - u);
  }
}
