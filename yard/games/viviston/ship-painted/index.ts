// The living ship, made out of paintings: her body is a painted sheet with depth that swims and breathes, what she carries stands in her bays, and what
// joins her is a painted part grown out of one. Same calls as ../ship, and `wound`, `arms`, and `place('rib:0')` to `place('rib:4')`.
import places from "./places.json";
import type { Part, Ship as Bones, View } from "../ship/index.ts";
import { BODY_F, BODY_V, BOX_F, BOX_V, DROP_F, DROP_V } from "./body.ts";
import type { GL, Grid, Pic, Program } from "./gl.ts";
import { Pictures, grid, pictures, program } from "./gl.ts";
import type { Limb } from "./limb.ts";
import { Limbs } from "./limb.ts";
import { PART_F, PART_V } from "./part.ts";
import type { Stage, V3 } from "./warp.ts";
import { FIN, Spine, live, outline, smooth, stations } from "./warp.ts";

export type { Origin, Part, View } from "../ship/index.ts";
export type Ship = Pick<Bones, "set" | "view" | "act" | "hit" | "place" | "pick" | "still" | "dispose" | "draw"> & {
  /** A dark wet slit at rib 0..4, 0 closed to 1 wide open. `held`: how hard a hand keeps it shut, 0..1: it puckers. */
  wound(rib: number, size: number, held?: number): void;
  /** Her hanging arms: folded away for a fight, whose page draws its own. */
  arms(shown: boolean): void;
  readonly facts: { frame: number; parts: number; stage: number; triangles: number };
  /** For the bench: stops the clock at a time, in seconds; null lets it run. */
  freeze(t: number | null): void;
};
const STAGES = (places.stages as unknown as Stage[]).filter((s) => pictures.includes(`ship/${s.pic}`));
const numberOf = (s: Stage): number => Number(s.pic.slice(-1));
const PAINTS = ["moss", "brick", "mustard", "blue", "white", "moss", "blue", "brick", "white", "blue", "mustard", "brick", "white", "moss", "blue", "mustard"] as const;
/** Which stage of the five she is in with so many parts: quick at first, 0 to 4. */
export const stageOf = (parts: number): number => 4 * Math.pow(Math.min(1, Math.max(0, parts) / 45), 0.62);

const hashed = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
const STAND: Record<string, string> = { gun: "stand-gun", battery: "stand-gun", engine: "stand-gun", mast: "stand-horns", spine: "stand-horns", claw: "stand-horns", plate: "stand-plates", rib: "stand-plates", sail: "stand-horns", gland: "stand-heart", lung: "stand-heart", maw: "stand-coil", nerve: "stand-coil", tendril: "stand-coil", eye: "stand-heart" };
export const pictureOf = (p: Part & { readonly art?: string }): string | null => {
  const own = `part/${p.art ?? p.kind}`; if (pictures.includes(own)) return own;
  const stand = `part/${STAND[p.kind] ?? "stand-heart"}`; return pictures.includes(stand) ? stand : null;
};
/** A thing on her: a container or a part in a bay, or a part on her skin where the bays are full. */
type Thing = { part: Part; bay: number; spot: readonly [number, number, number] | null; pic: string | null; seed: number; grown: number; to: number; lit: number; hurt: number; blow: number; blowTo: readonly [number, number] };

const pairOf = (f: number): readonly [Stage, Stage, number] => {
  let i = 0; while (i < STAGES.length - 1 && numberOf(STAGES[i + 1] as Stage) <= f) i++;
  const a = STAGES[i] as Stage, b = STAGES[Math.min(STAGES.length - 1, i + 1)] as Stage; return [a, b, a === b ? 0 : clamp((f - numberOf(a)) / (numberOf(b) - numberOf(a)))];
};
/** Places for what finds no bay, along her: s, q, and how it is turned. */
const SPOTS: readonly (readonly [number, number, number])[] = [[0.3, 0.95, 0], [0.5, 1.0, 0.1], [0.66, 0.95, 0.2], [0.2, 0.92, -0.2], [0.42, -0.85, 3.1], [0.6, -0.8, 3], [0.26, -0.72, 2.9], [0.78, 0.9, 0.3], [0.14, 0.55, -0.4], [0.86, 0.2, 0.8]];

export function createShip(host: HTMLElement | HTMLCanvasElement, opts: { quality?: "low" | "high"; still?: boolean; seed?: number } = {}): Ship {
  const canvas = host instanceof HTMLCanvasElement ? host : Object.assign(document.createElement("canvas"), { style: "position:absolute;inset:0;width:100%;height:100%;display:block" });
  if (canvas !== host) host.append(canvas);
  const got = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: false, powerPreference: "high-performance" });
  if (got === null) throw new Error("no WebGL 2 here");
  const gl: GL = got, first = STAGES[0];
  if (first === undefined) throw new Error("no picture of her");
  const low = opts.quality === "low";
  const sheet: Grid = grid(gl, low ? 160 : 260, low ? 64 : 104), leaf = grid(gl, 20, 20), plain = grid(gl, 3, 3), pics = new Pictures(gl, plain);
  const body = program(gl, BODY_V, BODY_F), box = program(gl, BOX_V, BOX_F), part = program(gl, PART_V, PART_F), drop = program(gl, DROP_V, DROP_F);
  const limbs = new Limbs(gl, pics), spine = new Spine(), table = new Map(STAGES.map((s) => [s, stations(s)] as const));
  const things = new Map<string, Thing>(), wounds = Array.from({ length: 5 }, () => ({ size: 0, held: 0, to: 0, hold: 0 }));
  let hung: readonly Part[] = [], out = 1, outTo = 1;
  const eye = { zoom: 1, x: 0, y: 0, yaw: 0, pitch: 0 }, want = { ...eye }; let look: View = {};
  let grownTo = 0, grown = 0, time = 0, frozen: number | null = null, last = 0, raf = 0, dead = false, started = false, drawn = 0, flash = [0, 0, 0, 0], wide = 1, high = 1;
  const facts = { frame: 0, parts: 0, stage: 0, triangles: 0 };

  const order = (s: number, flip: number): number => (flip > 0.5 ? 1 - s : s);
  /** The two stages she is between, and how far the later has come. */
  const now = (): { a: Stage; b: Stage; gone: number; flip: number } => { const [a, b, gone] = pairOf(grown); return { a, b, gone, flip: 1 }; };
  const formed = (s: number, gone: number, flip: number): number => { const o = order(s, flip) * 0.5; return smooth(o - 0.06, o + 0.56, gone * 1.12 - 0.06); };
  /** A place that both stages know, at rest now. */
  const between = (of: (st: Stage) => readonly [number, number]): { x: number; y: number; s: number; mid: number } => {
    const { a, b, gone, flip } = now(), p = of(a), q = of(b), s = (a.bow - p[0]) / (a.bow - a.stern), e = formed(s, gone, flip), x = p[0] + (q[0] - p[0]) * e, y = p[1] + (q[1] - p[1]) * e;
    const oa = outline(table.get(a) as Float32Array, s), ob = outline(table.get(b) as Float32Array, s), mix = (i: 1 | 2): number => oa[i] + (ob[i] - oa[i]) * e;
    return { x: (x - 1024) / 2048, y: (512 - y) / 2048, s, mid: (mix(1) + mix(2)) / 2 };
  };
  const bayAt = (i: number): ReturnType<typeof between> => between((st) => [st.bays.x[i >> 1] as number, st.bays.y[i & 1] as number]);
  const ribAt = (i: number): ReturnType<typeof between> => between((st) => st.ribs[clamp(i, 0, 4)] as readonly [number, number]);
  const onSkin = (spot: readonly [number, number, number]): ReturnType<typeof between> => between((st) => { const o = outline(table.get(st) as Float32Array, spot[0]), q = spot[1], m = (o[1] + o[2]) / 2, y = q > 1 ? o[1] + (q - 1) * FIN : m + (q * (o[1] - o[2])) / 2; return [st.bow - (st.bow - st.stern) * spot[0], 512 - y * 2048]; });
  const whereIs = (t: Thing): ReturnType<typeof between> => (t.bay >= 0 ? bayAt(t.bay) : onSkin(t.spot ?? [0.5, 0.5, 0]));

  // ---- the eye
  const turnOf = (): Float32Array => { const cy = Math.cos(eye.yaw), sy = Math.sin(eye.yaw), cp = Math.cos(eye.pitch), sp = Math.sin(eye.pitch); return new Float32Array([cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]); };
  const lens = (): readonly [number, number, number, number] => { const k = 2 * 0.875 * eye.zoom; return [k, (k * wide) / high, eye.x * 2, -eye.y * 2]; };
  const seen = (p: V3): { x: number; y: number } => { const m = turnOf(), g = (r: number): number => (m[r] as number) * p[0] + (m[r + 3] as number) * p[1] + (m[r + 6] as number) * p[2], w = 1 - g(2) / 2.6, l = lens(); return { x: ((g(0) * l[0]) / w + l[2] + 1) * 0.5 * wide, y: (1 - (g(1) * l[1]) / w - l[3]) * 0.5 * high }; };
  const screen = (at: ReturnType<typeof between>, z: number): { x: number; y: number } => seen(live([at.x, at.y, z], at.s, at.mid, spine));
  const settle = (): void => {
    const from = look.from ?? "side", sway = opts.still === true ? 0 : 0.045 * Math.sin(time * 0.17) + 0.02 * Math.sin(time * 0.29 + 1), rock = opts.still === true ? 0 : 0.02 * Math.sin(time * 0.13 + 2);
    want.zoom = look.zoom ?? 1; want.x = look.x ?? 0; want.y = look.y ?? 0;
    want.yaw = clamp((look.turn ?? 0) + (from === "bow" ? -0.24 : from === "stern" ? 0.24 : 0) + sway, -0.27, 0.27); want.pitch = clamp((from === "above" ? 0.22 : 0) + rock, -0.24, 0.24);
    if (from === "close") {
      const t = look.part === undefined ? undefined : things.get(look.part); want.zoom = 2.7 * (look.zoom ?? 1);
      if (t !== undefined || look.part?.startsWith("rib:") === true) { const at = t === undefined ? ribAt(Number((look.part ?? "rib:0").slice(4))) : whereIs(t), k = 0.875 * want.zoom; want.x -= at.x * k; want.y += (at.y * k * wide) / high; want.yaw += at.x * -0.25; }
    }
  };
  const ease = (dt: number): void => { settle(); const k = opts.still === true || frozen !== null ? 1 : 1 - Math.exp(-dt * 4.2); for (const n of ["zoom", "x", "y", "yaw", "pitch"] as const) eye[n] += (want[n] - eye[n]) * k; };

  // ---- drawing
  const bind = (p: Program, name: string, unit: number, t: WebGLTexture): void => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.at(name), unit); };
  const common = (p: Program, a: Stage, b: Stage): void => {
    gl.useProgram(p.it); gl.uniform4fv(p.at("joint[0]"), spine.joints); gl.uniform4f(p.at("life"), time, spine.breath, spine.heart, spine.squeeze);
    gl.uniform3fv(p.at("stA[0]"), table.get(a) as Float32Array); gl.uniform3fv(p.at("stB[0]"), table.get(b) as Float32Array); gl.uniformMatrix3fv(p.at("turn"), false, turnOf()); gl.uniform4f(p.at("lens"), ...lens());
  };
  const put = (g: Grid): void => { gl.bindVertexArray(g.vao); gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_INT, 0); drawn += g.count / 3; };
  /** The pictures of the two bodies; the nearest that has come, where one has not. */
  const skins = (a: Stage, b: Stage): readonly [Pic, Pic] => { const A = pics.now(`ship/${a.pic}`), B = pics.now(`ship/${b.pic}`); return [A ?? B ?? pics.blank, B ?? A ?? pics.blank]; };
  const drawBody = (side: number): void => {
    const { a, b, gone, flip } = now(), [A, B] = skins(a, b), p = body; common(p, a, b);
    bind(p, "skinA", 0, A.skin); bind(p, "reliefA", 1, A.relief); bind(p, "skinB", 2, B.skin); bind(p, "reliefB", 3, B.relief);
    gl.uniform2f(p.at("tops"), A.top * 0.92, B.top * 0.92); gl.uniform1f(p.at("side"), side < 0 ? -0.85 : 1); gl.uniform1f(p.at("gone"), gone); gl.uniform1f(p.at("flip"), flip);
    gl.uniform4f(p.at("flash"), flash[0] as number, flash[1] as number, flash[2] as number, flash[3] as number); gl.uniform1f(p.at("pale"), 0);
    gl.uniform4fv(p.at("wound[0]"), wounds.flatMap((w, i) => { const at = ribAt(i); return [at.x, at.y, w.size, w.held]; }));
    put(sheet);
  };
  const drawDrops = (): void => {
    if (!wounds.some((w) => w.size > 0.02 && w.held < 0.98)) return; const { a, b } = now(), p = drop, at = wounds.map((_, i) => ribAt(i)); common(p, a, b);
    gl.uniform4fv(p.at("wound[0]"), wounds.flatMap((w, i) => [(at[i] as { x: number }).x, (at[i] as { y: number }).y, w.size, w.held])); gl.uniform4fv(p.at("seat[0]"), at.flatMap((o) => [o.s, o.mid, 0.06, 0]));
    gl.bindVertexArray(plain.vao); gl.drawElementsInstanced(gl.TRIANGLES, plain.count, gl.UNSIGNED_INT, 0, 35); drawn += 35 * plain.count / 3;
  };
  const FRONT = 0.03, BACK = -0.045;
  const drawBox = (t: Thing, i: number): void => {
    const { a, b, gone, flip } = now(), [A, B] = skins(a, b), at = bayAt(t.bay), pic = pics.now(`ship/box-${PAINTS[i % 16]}`); if (pic === null) return;
    const p = box; common(p, a, b); const e = formed(at.s, gone, flip), late = e > 0.5, st = late ? b : a, w = (a.bays.w + (b.bays.w - a.bays.w) * e) / 4096, h = (a.bays.h + (b.bays.h - a.bays.h) * e) / 4096;
    const own = [st.bays.x[t.bay >> 1] as number, st.bays.y[t.bay & 1] as number] as const;
    bind(p, "skin", 0, pic.skin); bind(p, "relief", 1, pic.relief); bind(p, "over", 2, (late ? B : A).skin);
    const out = 1 - t.grown, gust = Math.sin(time * 0.9 + t.seed * 6) * 0.0006;
    gl.uniform4f(p.at("box"), at.x, at.y + gust - out * 0.12, w * (1 - out * 0.2), h * (1 - out * 0.2)); gl.uniform2f(p.at("deep"), FRONT, BACK); gl.uniform1f(p.at("where"), at.s); gl.uniform1f(p.at("mid"), at.mid);
    gl.uniform1f(p.at("rock"), Math.sin(time * 0.6 + t.seed * 9) * 0.006 + (t.seed - 0.5) * 0.02 + out * 0.6); gl.uniform1f(p.at("lit1"), t.lit); gl.uniform1f(p.at("gonebox"), clamp(out * 1.3)); gl.uniform2f(p.at("shift"), (own[0] - 1024) / 2048 - at.x, ((own[1] - 512) / 1024 + at.y * 2));
    for (const face of [1, 2, 3, 4, 0]) { gl.uniform1f(p.at("face"), face); put(plain); }
  };
  const drawPart = (t: Thing, layer: number): void => {
    if (t.pic === null) return; const pic = pics.now(t.pic); if (pic === null) return;
    const { a, b, gone, flip } = now(), [A, B] = skins(a, b), at = whereIs(t), e = formed(at.s, gone, flip), p = part; common(p, a, b);
    const level = t.part.level ?? 0, metal = level > 0 && t.part.origin === "taken" ? 1 : 0, own = level > 0 && metal === 0 ? 1 : 0, half = sizeIn(t) * (1 + 0.16 * own * level), turn = t.bay >= 0 ? 0 : t.spot?.[2] ?? 0;
    bind(p, "skin", 0, pic.skin); bind(p, "relief", 1, pic.relief); bind(p, "overA", 2, A.skin); bind(p, "overB", 3, B.skin);
    gl.uniform4f(p.at("spot"), at.x, at.y, half, turn); gl.uniform2f(p.at("bay"), a.bays.w / 4096, a.bays.h / 4096); gl.uniform2f(p.at("deep"), t.bay >= 0 ? 0.02 : 0.05, 0.085);
    gl.uniform1f(p.at("where"), at.s); gl.uniform1f(p.at("mid"), at.mid); gl.uniform1f(p.at("seed"), t.seed); gl.uniform1f(p.at("layer"), layer); gl.uniform1f(p.at("flip"), 0); gl.uniform4f(p.at("blow"), t.blowTo[0] * t.blow, t.blowTo[1] * t.blow, t.blow * 0.06, pic.top);
    gl.uniform1f(p.at("mixAB"), e > 0.5 ? 1 : 0); gl.uniform2f(p.at("shiftB"), 0, 0); gl.uniform1f(p.at("own"), own); gl.uniform1f(p.at("metal"), metal); gl.uniform1f(p.at("lit1"), t.lit); gl.uniform1f(p.at("hurt"), t.hurt); gl.uniform1f(p.at("grown"), t.grown);
    put(leaf);
  };
  /** Half the width of a part's picture, in her lengths. */
  const sizeIn = (t: Thing): number => { const size = t.part.size ?? 1, near = { "part/stand-heart": 0.036, "part/stand-coil": 0.036, "part/stand-gun": 0.062, "part/stand-horns": 0.075, "part/stand-plates": 0.036 }[t.pic ?? ""]; return (near ?? 0.085) * Math.sqrt(size); };

  /** Where the arm at place `i` of `n` leaves her keel, and where its hand hangs when it has nothing to do. */
  const hangs = (i: number, n: number, id: string): { root: { x: number; y: number }; palm: { x: number; y: number }; size: number } => {
    const seed = hashed(id), s = 0.77 - (0.50 * (i + 0.5)) / Math.max(1, n) + (seed - 0.5) * 0.02, root = screen(onSkin([s, -0.62, 0]), 0.02), unit = wide * 0.875 * eye.zoom, long = (0.105 + 0.06 * hashed(`${id}l`)) * (0.35 + 0.65 * out);
    // Each hand hangs in water: it follows her late, and drifts at its own time.
    const late = spine.joint(clamp(s + 0.12)), slow = opts.still === true ? 0 : 1, x = (seed - 0.6) * 0.085 + slow * (0.010 * Math.sin(time * 0.53 + seed * 20) + 0.005 * Math.sin(time * 0.91 + i * 2)) - late[2] * 0.03, y = long + slow * 0.006 * Math.sin(time * 0.44 + seed * 11) - late[0] * 0.5;
    return { root, palm: { x: root.x + x * unit, y: root.y + y * unit }, size: (0.0105 + 0.002 * hashed(`${id}w`)) * unit };
  };
  const drawArms = (): void => {
    if (out < 0.02) return; const n = hung.length, dark = clamp((grown - 1.6) / 1.2);
    limbs.draw(hung.map((p, i): Limb => { const h = hangs(i, n, p.id); return { id: p.id, looks: (p as { art?: string }).art ?? p.kind, metal: false, root: h.root, palm: h.palm, on: null, size: h.size, shut: 0.12 + 0.2 * hashed(`${p.id}s`) + 0.6 * (1 - out), tremble: 0, tired: p.hurt ?? 0, limp: 0.25, lit: p.lit ?? 0, dark, thick: 1.9, hangs: true }; }), time, opts.still === true, wide, high);
  };

  function frame(): void {
    drawn = 0; gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    const all = [...things.values()], crates = all.filter((t) => t.part.origin === "cargo"), parts = all.filter((t) => t.part.origin !== "cargo" && t.pic !== null && (t.bay >= 0 || t.spot !== null));
    const alone = things.size === 1 && parts.length === 1;
    if (!alone) { drawBody(-1); for (const t of crates) drawBox(t, t.bay); }
    for (const t of parts) if (t.bay >= 0) drawPart(t, 0);
    if (!alone) { drawArms(); drawBody(1); }
    for (const t of parts) if (!alone) drawPart(t, -1);
    for (const t of parts) drawPart(t, 1);
    if (!alone) drawDrops();
    facts.triangles = drawn; facts.parts = parts.length; facts.stage = grown;
  }
  const fit = (): void => { const r = canvas.getBoundingClientRect(), d = Math.min(2, globalThis.devicePixelRatio || 1); wide = Math.max(1, r.width); high = Math.max(1, r.height); const w = Math.round(wide * d), h = Math.round(high * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
  function step(dt: number): void {
    time = frozen ?? (opts.still === true ? 2.4 : time + dt); spine.step(time, dt); ease(dt); const quick = opts.still === true || frozen !== null, k = quick ? 1 : 1 - Math.exp(-dt * 1.1), f = quick ? 1 : 1 - Math.exp(-dt * 7);
    grown += (grownTo - grown) * k; if (Math.abs(grownTo - grown) < 1e-3) grown = grownTo;
    for (const [id, t] of things) { t.grown = quick ? t.to : t.grown + clamp(t.to - t.grown, -dt * 1.4, dt * 0.55); t.lit += ((t.part.lit ?? 0) - t.lit) * f; t.hurt += ((t.part.hurt ?? 0) - t.hurt) * f; t.blow *= Math.exp(-dt * 5); if (t.to === 0 && t.grown <= 0.001) things.delete(id); }
    for (const w of wounds) { w.size += (w.to - w.size) * f; w.held += (w.hold - w.held) * f; }
    out = quick ? outTo : out + clamp(outTo - out, -dt * 1.6, dt * 1.2); flash[3] = (flash[3] as number) * Math.exp(-dt * 6);
  }
  const loop = (ms: number): void => { if (dead) return; raf = requestAnimationFrame(loop); const dt = Math.min(0.1, (ms - last) / 1000); last = ms; if (document.hidden || frozen !== null) return; const t0 = performance.now(); fit(); step(dt); frame(); facts.frame = facts.frame * 0.95 + (performance.now() - t0) * 0.05; };

  const bayOf = (p: Part): number => (p.at === undefined ? -1 : clamp(Math.round(((0.83 - p.at) / 0.66) * 16 - 0.5), 0, 15));
  function take(parts: readonly Part[]): void {
    const here = new Set(parts.map((p) => p.id)), taken = new Set<number>(); let spare = 0; for (const t of things.values()) if (!here.has(t.part.id)) t.to = 0;
    let count = 0;
    for (const p of parts) {
      if (p.id.startsWith("arm:")) continue; if (p.origin !== "cargo") count++;
      let bay = p.kind === "container" || p.at !== undefined ? bayOf(p) : -1; if (bay >= 0 && taken.has(bay)) bay = -1; if (bay >= 0) taken.add(bay);
      const spot = bay >= 0 || p.at === undefined || spare >= SPOTS.length ? null : (SPOTS[spare++] as readonly [number, number, number]);
      const had = things.get(p.id); if (had !== undefined) { had.part = p; had.to = 1; had.bay = bay; had.spot = spot; had.pic = p.origin === "cargo" ? null : pictureOf(p); continue; }
      things.set(p.id, { part: p, bay, spot, pic: p.origin === "cargo" ? null : pictureOf(p), seed: hashed(p.id), grown: started && opts.still !== true ? 0 : 1, to: 1, lit: p.lit ?? 0, hurt: p.hurt ?? 0, blow: 0, blowTo: [0, 0] });
    }
    hung = parts.filter((p) => p.id.startsWith("arm:")); grownTo = stageOf(count - 10);
  }
  const wait = async (): Promise<void> => {
    const [a, b] = pairOf(grownTo), [c, d] = pairOf(grown); await Promise.all([...new Set([a, b, c, d])].map((s) => pics.get(`ship/${s.pic}`)));
    if (hung.length > 0) await limbs.ready(hung.map((p) => (p as { art?: string }).art ?? p.kind));
    await Promise.all([...things.values()].map((t) => (t.part.origin === "cargo" ? pics.get(`ship/box-${PAINTS[t.bay % 16]}`) : t.pic === null ? null : pics.get(t.pic))));
  };
  const ship: Ship = {
    facts,
    async set(parts) { take(parts); if (!started) { grown = grownTo; started = true; } await wait(); if (opts.still === true || frozen !== null) { fit(); step(0); frame(); } },
    view(v) { look = { ...v }; if (last === 0 || opts.still === true) { settle(); Object.assign(eye, want); } if (opts.still === true) { fit(); frame(); } },
    async act(id, what, to) {
      const t = things.get(id); if (t === undefined) return; const at = whereIs(t), p = screen(at, 0.05), dx = to === undefined ? 1 : to.x - p.x, dy = to === undefined ? 0.3 : p.y - to.y, l = Math.hypot(dx, dy) || 1, way = what === "fire" || what === "flinch" ? -1 : 1;
      t.blowTo = [(way * dx) / l * 0.03, (way * dy) / l * 0.03]; t.blow = 1; if (what === "fire" || what === "glow") flash = [at.x + (dx / l) * 0.05, at.y + (dy / l) * 0.05, 700, 1]; if (what === "fire") spine.knock(at.s, 0.25, -Math.sign(dy) || -1); await new Promise((done) => setTimeout(done, 420));
    },
    hit(at, how) {
      let s = 0.5, p: { x: number; y: number } = { x: 0, y: 0 }; const t = at.part === undefined ? undefined : things.get(at.part), rib = at.part?.startsWith("rib:") === true ? ribAt(Number(at.part.slice(4))) : undefined, w = t === undefined ? rib : whereIs(t);
      if (w !== undefined) { s = w.s; p = w; } else if (at.x !== undefined && at.y !== undefined) { const k = 0.875 * eye.zoom; p = { x: (at.x / wide - 0.5 - eye.x) / k, y: ((0.5 - at.y / high + eye.y) * high) / wide / k }; s = clamp(0.5 - p.x); }
      spine.knock(s, how, -1); flash = [p.x, p.y, 420, 0.5 + how];
    },
    place(id) {
      if (id.startsWith("rib:")) return { ...screen(ribAt(Number(id.slice(4))), 0.06), r: 0.02 * wide * 0.875 * eye.zoom };
      const arm = hung.findIndex((p) => p.id === id); if (arm >= 0) { const h = hangs(arm, hung.length, id); return { ...h.palm, r: h.size * 2 }; }
      const t = things.get(id); if (t === undefined) return { x: 0, y: 0, r: 0 };
      if (t.bay < 0 && t.spot === null) return { ...screen(onSkin([0.12 + 0.7 * t.seed, 0.8, 0]), 0.04), r: 0.02 * wide * 0.875 * eye.zoom };
      return { ...screen(whereIs(t), 0.05), r: (t.part.origin === "cargo" ? 0.026 : sizeIn(t) * 0.75) * wide * 0.875 * eye.zoom };
    },
    pick(x, y) { let best: string | null = null, far = 1; if (out > 0.5) for (const a of hung) { const p = ship.place(a.id), d = Math.hypot(p.x - x, p.y - y) / p.r; if (d < far) { far = d; best = a.id; } } for (const [id, t] of things) { if (t.bay < 0 && t.spot === null) continue; const p = ship.place(id), d = Math.hypot(p.x - x, p.y - y) / p.r; if (d < far) { far = d; best = id; } } return best; },
    async still(parts, v, w, h) {
      const el = document.createElement("canvas"); el.style.cssText = `position:fixed;left:-9999px;width:${w}px;height:${h}px`; document.body.append(el);
      const one = createShip(el, { ...opts, still: true, quality: "low" }); try { one.view(v as View); await one.set([...parts]); one.view(v as View); one.draw(); return el.toDataURL("image/webp", 0.9); } finally { one.dispose(); el.remove(); }
    },
    wound(rib, size, held = 0) { const w = wounds[rib]; if (w === undefined) return; w.to = clamp(size); w.hold = clamp(held); },
    arms(shown) { outTo = shown ? 1 : 0; },
    draw() { fit(); step(0); frame(); },
    freeze(t) { frozen = t; },
    dispose() { dead = true; cancelAnimationFrame(raf); gl.getExtension("WEBGL_lose_context")?.loseContext(); if (canvas !== host) canvas.remove(); },
  };
  fit(); if (opts.still !== true) raf = requestAnimationFrame((ms) => { last = ms; loop(ms); });
  return ship;
}
