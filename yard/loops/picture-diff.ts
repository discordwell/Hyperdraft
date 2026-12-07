// The picture diff (docs/yard/harness/BUILD.md X2): the screens' half of a refactor's proof. Photograph the recorded
// frames on one build, then on another, and compare the pictures pixel by pixel; a refactor of the client passes when
// nothing moved. A refactor that moves state needs the frames made again for the new build first: `record` writes, in
// the build that recorded them, what any build can replay (packages/protocol/src/runlog/convert-frames.ts), and
// `convert` makes them again in the new one.
//
//   node loops/picture-diff.ts take <dir> [--build] [--dist DIR] [--frames FILE] [--tag T]... [--id I]...
//        [--size 1440x900]... [--render software|gpu] [--port 4877]
//     photographs each frame (motion frozen, as `pnpm gfx` does; in software, which gives the same pixels each time,
//     unless --render gpu) in two browsers into <dir> (a name alone means loops/.cache/pictures/<name>), with
//     take.json beside; a frame the two drew differently is listed unsteady. The build served: --dist, or with --build
//     the client built anew into <dir>/dist, else packages/client/dist. The frames: --frames, else loops/frames.jsonl
//     and the client's own. About 1 s a frame.
//   node loops/picture-diff.ts diff <dirA> <dirB>
//     every picture of one take against the other's: clean, or each that differs with its pixels, the box they lie in
//     and the shift that explains them; a picture on one side only fails. A picture either take found unsteady is
//     listed and not judged. Exit 1 unless clean.
//   node loops/picture-diff.ts record <frames.jsonl> --out <records.jsonl>
//     in the build that recorded the frames: each frame's path, by the sim's players replaying the play its id names.
//   node loops/picture-diff.ts convert <records.jsonl> --out <frames.jsonl>
//     in this build: each record made again at this build's schema; exit 1 when one is refused or does not load.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { crc32, deflateSync, inflateSync } from "node:zlib";
import type { Game } from "../packages/core/src/index.ts";
import { caseDef, caseId } from "../packages/core/src/index.ts";
import { noir } from "../packages/content-noir/src/index.ts";
import type { Frame, FramePath, FrameRecord, SampledStart } from "../packages/protocol/src/runlog/convert-frames.ts";
import { convertFrame, frameLoads, parseRecords, recordFrame, recordsText } from "../packages/protocol/src/runlog/convert-frames.ts";
import type { Play } from "../packages/sim/src/behaviour-digest.ts";
import { CORE, playThrough, sampledSetup } from "../packages/sim/src/behaviour-digest.ts";
import type { SkillName } from "../packages/sim/src/cli.ts";
import { SKILLS } from "../packages/sim/src/cli.ts";

const YARD = fileURLToPath(new URL("..", import.meta.url));

// ---------------------------------------------------------------------------
// PNG, as the browser writes a screenshot: 8 bits a channel, not interlaced.

/** A picture as RGBA bytes, row after row. */
export type Picture = { readonly width: number; readonly height: number; readonly rgba: Uint8Array };

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export function decodePng(buf: Buffer): Picture {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error("not a PNG");
  let at = 8;
  let width = 0;
  let height = 0;
  let type = -1;
  let palette: Buffer | null = null;
  let alpha: Buffer | null = null;
  const data: Buffer[] = [];
  while (at < buf.length) {
    const len = buf.readUInt32BE(at);
    const kind = buf.toString("latin1", at + 4, at + 8);
    const body = buf.subarray(at + 8, at + 8 + len);
    at += 12 + len;
    if (kind === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      type = body[9]!;
      if (body[8] !== 8) throw new Error(`a PNG of ${body[8]} bits a channel; the diff reads 8`);
      if (body[12] !== 0) throw new Error("an interlaced PNG; the diff reads plain ones");
    } else if (kind === "PLTE") palette = body;
    else if (kind === "tRNS") alpha = body;
    else if (kind === "IDAT") data.push(body);
    else if (kind === "IEND") break;
  }
  const channels = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[type];
  if (channels === undefined) throw new Error(`a PNG of colour type ${type}`);
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * channels;
  const px = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]!;
    const row = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? px[y * stride + x - channels]! : 0;
      const b = y > 0 ? px[(y - 1) * stride + x]! : 0;
      const c = x >= channels && y > 0 ? px[(y - 1) * stride + x - channels]! : 0;
      const v = raw[row + x]!;
      let p: number;
      if (filter === 0) p = v;
      else if (filter === 1) p = v + a;
      else if (filter === 2) p = v + b;
      else if (filter === 3) p = v + ((a + b) >> 1);
      else if (filter === 4) {
        const e = a + b - c;
        const pa = Math.abs(e - a);
        const pb = Math.abs(e - b);
        const pc = Math.abs(e - c);
        p = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      } else throw new Error(`PNG filter ${filter}`);
      px[y * stride + x] = p & 255;
    }
  }
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const s = i * channels;
    let r: number, g: number, b: number, a = 255;
    if (type === 0) r = g = b = px[s]!;
    else if (type === 4) ((r = g = b = px[s]!), (a = px[s + 1]!));
    else if (type === 3) {
      const k = px[s]!;
      if (palette === null) throw new Error("a palette PNG without its palette");
      ((r = palette[k * 3]!), (g = palette[k * 3 + 1]!), (b = palette[k * 3 + 2]!), (a = alpha?.[k] ?? 255));
    } else ((r = px[s]!), (g = px[s + 1]!), (b = px[s + 2]!), (a = type === 6 ? px[s + 3]! : 255));
    rgba.set([r, g, b, a], i * 4);
  }
  return { width, height, rgba };
}

function chunk(kind: string, body: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(kind, 4, "latin1");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])) >>> 0, 0);
  return Buffer.concat([head, body, crc]);
}

/** An RGBA PNG (filter 0 on every row). */
export function encodePng(p: Picture): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(p.width, 0);
  ihdr.writeUInt32BE(p.height, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  const raw = Buffer.alloc((p.width * 4 + 1) * p.height);
  for (let y = 0; y < p.height; y++) raw.set(p.rgba.subarray(y * p.width * 4, (y + 1) * p.width * 4), y * (p.width * 4 + 1) + 1);
  return Buffer.concat([SIGNATURE, chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

// ---------------------------------------------------------------------------
// Comparing two pictures

/** Where two pictures differ: how many pixels, the box they lie in (inclusive), the largest channel difference. */
export type PictureDiff =
  | { readonly same: true }
  | { readonly same: false; readonly size: string }
  | { readonly same: false; readonly pixels: number; readonly box: { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number }; readonly most: number; readonly shift: Shift | null };

/** A shift that explains a difference: B is A moved by (dx, dy) over the share of the box's pixels given. */
export type Shift = { readonly dx: number; readonly dy: number; readonly share: number };

/** The farthest shift looked for, in pixels. */
const MAX_SHIFT = 4;

export function diffPictures(a: Picture, b: Picture): PictureDiff {
  if (a.width !== b.width || a.height !== b.height) return { same: false, size: `${a.width}x${a.height} against ${b.width}x${b.height}` };
  let pixels = 0;
  let most = 0;
  let x0 = a.width, y0 = a.height, x1 = -1, y1 = -1;
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4;
      let d = 0;
      for (let c = 0; c < 4; c++) d = Math.max(d, Math.abs(a.rgba[i + c]! - b.rgba[i + c]!));
      if (d === 0) continue;
      pixels++;
      most = Math.max(most, d);
      x0 = Math.min(x0, x), y0 = Math.min(y0, y), x1 = Math.max(x1, x), y1 = Math.max(y1, y);
    }
  if (pixels === 0) return { same: true };
  const box = { x0, y0, x1, y1 };
  return { same: false, pixels, box, most, shift: shiftOf(a, b, box) };
}

/**
 * The shift of up to MAX_SHIFT pixels that makes B most like A inside the box where they differ, when it explains at
 * least 99% of the box: B(x, y) = A(x - dx, y - dy). Null when none does.
 */
export function shiftOf(a: Picture, b: Picture, box: { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number }): Shift | null {
  const at = (p: Picture, x: number, y: number) => ((y * p.width + x) * 4) | 0;
  let best: Shift | null = null;
  for (let dy = -MAX_SHIFT; dy <= MAX_SHIFT; dy++)
    for (let dx = -MAX_SHIFT; dx <= MAX_SHIFT; dx++) {
      if (dx === 0 && dy === 0) continue;
      let match = 0;
      let seen = 0;
      for (let y = box.y0; y <= box.y1; y++) {
        const sy = y - dy;
        if (sy < 0 || sy >= a.height) continue;
        for (let x = box.x0; x <= box.x1; x++) {
          const sx = x - dx;
          if (sx < 0 || sx >= a.width) continue;
          seen++;
          const i = at(b, x, y);
          const j = at(a, sx, sy);
          if (b.rgba[i] === a.rgba[j] && b.rgba[i + 1] === a.rgba[j + 1] && b.rgba[i + 2] === a.rgba[j + 2] && b.rgba[i + 3] === a.rgba[j + 3]) match++;
        }
      }
      const share = seen === 0 ? 0 : match / seen;
      if (share >= 0.99 && (best === null || share > best.share)) best = { dx, dy, share: Math.round(share * 10000) / 10000 };
    }
  return best;
}

/** Two takes compared: the pictures that differ, those that differ where a take found them unsteady, those on one side only. */
export type TakeDiff = {
  readonly compared: number;
  readonly differ: readonly { readonly file: string; readonly diff: Exclude<PictureDiff, { same: true }> }[];
  readonly unjudged: readonly string[];
  readonly onlyA: readonly string[];
  readonly onlyB: readonly string[];
};

/** The pictures a take found unsteady (its take.json), none when it has no record. */
function unsteadyIn(dir: string): Set<string> {
  const p = join(dir, "take.json");
  if (!existsSync(p)) return new Set();
  return new Set((JSON.parse(readFileSync(p, "utf8")) as { unsteady?: string[] }).unsteady ?? []);
}

const pngsIn = (dir: string): string[] => readdirSync(dir).filter((f) => f.endsWith(".png")).sort();

export function diffTakes(dirA: string, dirB: string): TakeDiff {
  const a = pngsIn(dirA);
  const b = new Set(pngsIn(dirB));
  const shaky = new Set([...unsteadyIn(dirA), ...unsteadyIn(dirB)]);
  const differ: { file: string; diff: Exclude<PictureDiff, { same: true }> }[] = [];
  const unjudged: string[] = [];
  let compared = 0;
  for (const f of a) {
    if (!b.has(f)) continue;
    compared++;
    const ba = readFileSync(join(dirA, f));
    const bb = readFileSync(join(dirB, f));
    if (ba.equals(bb)) continue;
    const d = diffPictures(decodePng(ba), decodePng(bb));
    if (d.same) continue;
    if (shaky.has(f)) unjudged.push(f);
    else differ.push({ file: f, diff: d });
  }
  return { compared, differ, unjudged, onlyA: a.filter((f) => !b.has(f)), onlyB: [...b].filter((f) => !a.includes(f)) };
}

export const clean = (d: TakeDiff): boolean => d.differ.length === 0 && d.onlyA.length === 0 && d.onlyB.length === 0;

/** One line a picture that differs. */
export function diffLine(file: string, d: Exclude<PictureDiff, { same: true }>): string {
  if ("size" in d) return `${file}: the size differs, ${d.size}`;
  const shift = d.shift === null ? "" : `; B is A shifted by (${d.shift.dx}, ${d.shift.dy}) over ${(d.shift.share * 100).toFixed(2)}% of the box`;
  return `${file}: ${d.pixels} pixels differ in x ${d.box.x0}..${d.box.x1}, y ${d.box.y0}..${d.box.y1}, by up to ${d.most}${shift}`;
}

// ---------------------------------------------------------------------------
// A frame's path, from the play its id names (packages/sim/src/frames.ts frameId)

/**
 * The play a frame's id names and how many actions in, or null for a frame no player recorded (ref/, ex/, made/). A
 * place drawn from a frame's state (loops/frames.ts: `<id>#map`, `#district-flats`) is that state's play.
 */
export function playOfId(id: string): { readonly play: Play; readonly at: number; readonly key: string } | null {
  const p = id.replace(/#[^/]*$/, "").split("/");
  const skill = p[1] as SkillName;
  if (p.length < 4 || !Object.hasOwn(SKILLS, skill)) return null;
  const at = Number(p.at(-1));
  const s = Number(p.at(-2));
  if (!Number.isInteger(at) || !Number.isInteger(s)) return null;
  const key = p.slice(0, -1).join("/");
  if (p[0] === "run" && p.length === 5 && (p[2] === "regular" || p[2] === "hard")) return { play: { kind: "run", skill, seed: s, difficulty: p[2] }, at, key };
  if (p[0] === "encounter" && (p.length === 4 || p.length === 5)) return { play: { kind: "encounter", skill, seed: s, ...(p.length === 5 ? { setup: { ...sampledSetup(noir, s), caseId: caseId(p[2]!) } } : {}) }, at, key };
  return null;
}

/** Where the play starts, as a frame record holds it. */
function startOf(game: Game, play: Play): FramePath["start"] {
  if (play.kind === "run") return { kind: "run", setup: { seed: play.seed, difficulty: play.difficulty, coldOpen: CORE.newRun(game, play.seed, play.difficulty).run.coldOpen } };
  const setup = play.setup ?? sampledSetup(game, play.seed);
  // The sim's encounterState: 99 gold, and a street case as on day 2 of the first act.
  const start: SampledStart = {
    seed: play.seed,
    difficulty: setup.difficulty,
    caseId: setup.caseId,
    soured: setup.soured,
    deck: setup.deck,
    relics: setup.relics,
    flags: setup.flags,
    hp: setup.hp,
    gold: 99,
    street: caseDef(game.content, setup.caseId).street ? { act: game.content.acts[0].act, day: 2 } : null,
  };
  return { kind: "encounter", setup: start };
}

/** Each frame's record, by replaying its play once as far as its last frame; the frames no player recorded refused. */
export function recordFrames(game: Game, frames: readonly Frame[]): { readonly records: FrameRecord[]; readonly refused: { readonly id: string; readonly reason: string }[] } {
  const records: FrameRecord[] = [];
  const refused: { id: string; reason: string }[] = [];
  const plays = new Map<string, { play: Play; frames: { frame: Frame; at: number }[] }>();
  for (const f of frames) {
    const p = playOfId(f.id);
    if (p === null) {
      refused.push({ id: f.id, reason: "its id names no play the sim's players can replay" });
      continue;
    }
    const g = plays.get(p.key) ?? { play: p.play, frames: [] };
    g.frames.push({ frame: f, at: p.at });
    plays.set(p.key, g);
  }
  for (const { play, frames: fs } of plays.values()) {
    const last = Math.max(...fs.map((f) => f.at));
    const keys: string[] = [];
    if (last > 0) playThrough(game, play, CORE, (met) => keys.push(met.key) >= last);
    const start = startOf(game, play);
    for (const { frame, at } of fs) {
      const r = recordFrame(game, frame, { start, keys: keys.slice(0, at) });
      if (r.ok) records.push(r.record);
      else refused.push({ id: r.id, reason: r.reason });
    }
  }
  return { records, refused };
}

// ---------------------------------------------------------------------------
// Taking pictures

type Size = { readonly width: number; readonly height: number };

const fileOf = (id: string, s: Size) => `${id.replace(/[^a-zA-Z0-9_.-]+/g, "__")}@${s.width}x${s.height}.png`;

/**
 * How the browser draws: in software (the default), or on the GPU as `pnpm gfx` does. On the GPU two takes of one build
 * differed on 55 to 62 of 328 frames (card art and scenes resampled up to about 30 in a channel); in software, on 1 of
 * 328, a chip that lands a few pixels off (see `take`).
 */
export type Render = "gpu" | "software";

/** Chromium's switches for software drawing that gives the same pixels each time: SwiftShader, no GPU raster or compositing, one raster thread. */
export const SOFTWARE = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-gpu-compositing", "--disable-gpu-rasterization", "--disable-accelerated-2d-canvas", "--disable-checker-imaging", "--disable-partial-raster", "--num-raster-threads=1"];

// The browser's types, as the graphics loop's launcher has them (Playwright is the client's dependency).
type Browser = Awaited<ReturnType<(typeof import("../packages/client/gfx/browser.ts"))["launch"]>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type Chromium = { launch(o: (typeof import("../packages/client/gfx/browser.ts"))["LAUNCH"] & { readonly args?: string[] }): Promise<Browser> };

/**
 * Photographs every frame in two browsers, and keeps a picture as steady only when both drew it pixel for pixel alike.
 * The client does not always draw one frame alike (X2, 2026-12-07, notes/harness-X2.notes.md): on some fights the wave's
 * tell chip, a status chip and the Block chip land 2 to 4 pixels from where they did on another load, which no picture
 * diff can tell from a real move; on the GPU, card art and scenes also come out resampled. A frame the two browsers drew
 * differently is written as the first drew it and listed `unsteady` in take.json, and `diff` lists it and does not judge
 * it. Each browser draws every frame on one page in the list's order, so each frame has the same history in both.
 */
async function take(dir: string, a: { readonly dist: string; readonly frames: readonly Frame[]; readonly sizes: readonly Size[]; readonly port: number; readonly render: Render }): Promise<{ readonly taken: number; readonly failed: readonly string[]; readonly unsteady: readonly string[] }> {
  const { LAUNCH, FROZEN_PAGE } = await import("../packages/client/gfx/browser.ts");
  const { serve } = await import("../packages/client/gfx/serve.ts");
  // Playwright is the client's dependency, so it is found from there.
  const pw = createRequire(join(YARD, "packages/client/package.json")).resolve("@playwright/test");
  const mod = (await import(pathToFileURL(pw).href)) as { readonly chromium?: Chromium; readonly default?: { readonly chromium: Chromium } };
  const chromium = mod.chromium ?? mod.default!.chromium;
  for (const f of pngsIn(dir)) rmSync(join(dir, f));
  const jobs = a.frames.flatMap((frame) => a.sizes.map((size) => ({ frame, size, file: fileOf(frame.id, size) })));
  const failed = new Set<string>();
  const server = await serve(a.port, undefined, a.dist);
  const draws = [join(dir, ".draw-1"), join(dir, ".draw-2")];
  try {
    await Promise.all(
      draws.map(async (into) => {
        rmSync(into, { recursive: true, force: true });
        mkdirSync(into, { recursive: true });
        const browser = await chromium.launch({ ...LAUNCH, ...(a.render === "software" ? { args: SOFTWARE } : {}) });
        try {
          const ctx = await browser.newContext({ viewport: a.sizes[0]!, deviceScaleFactor: 1 });
          const page: Page = await ctx.newPage();
          await page.goto(`${server.url}${FROZEN_PAGE}`);
          await page.evaluate("window.__yard.ready()");
          for (const { frame, size, file } of jobs) {
            try {
              const vp = page.viewportSize();
              if (vp?.width !== size.width || vp.height !== size.height) await page.setViewportSize(size);
              await page.evaluate((save) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(save), frame.save as unknown);
              await page.evaluate((tags) => (window as unknown as { __yard: { place(t: readonly string[]): Promise<void> } }).__yard.place(tags), frame.tags);
              await page.evaluate("window.__yard.settled()");
              writeFileSync(join(into, file), await page.screenshot());
            } catch (e) {
              failed.add(`${frame.id} @${size.width}x${size.height}: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
            }
          }
        } finally {
          await browser.close();
        }
      }),
    );
  } finally {
    server.close();
  }
  const unsteady: string[] = [];
  let taken = 0;
  for (const { file } of jobs) {
    const [one, two] = draws.map((d) => join(d, file));
    if (!existsSync(one!) || !existsSync(two!)) continue;
    const x = readFileSync(one!);
    const y = readFileSync(two!);
    if (!x.equals(y) && !diffPictures(decodePng(x), decodePng(y)).same) unsteady.push(file);
    writeFileSync(join(dir, file), x);
    taken++;
  }
  for (const d of draws) rmSync(d, { recursive: true, force: true });
  return { taken, failed: [...failed], unsteady };
}

function readFrameFile(path: string): Frame[] {
  return readFileSync(path, "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l) => JSON.parse(l) as Frame);
}

// ---------------------------------------------------------------------------

async function main(argv: readonly string[]): Promise<number> {
  const values = (name: string): string[] => argv.flatMap((x, i) => (x === name && argv[i + 1] !== undefined ? [argv[i + 1]!] : []));
  const one = (name: string): string | undefined => values(name).at(-1);
  const [cmd, first, second] = argv.filter((x, i) => !x.startsWith("--") && (i === 0 || !argv[i - 1]!.startsWith("--") || argv[i - 1] === "--build"));
  const t0 = performance.now();
  const secs = () => ((performance.now() - t0) / 1000).toFixed(1);

  if (cmd === "take" && first !== undefined) {
    const dir = isAbsolute(first) || first.includes("/") ? resolve(first) : join(YARD, "loops/.cache/pictures", first);
    mkdirSync(dir, { recursive: true });
    let dist = one("--dist") ?? join(YARD, "packages/client/dist");
    if (argv.includes("--build")) {
      dist = join(dir, "dist");
      // vite alone: the art, sounds and music are already in public/, which the client's own build syncs first.
      execFileSync(join(YARD, "packages/client/node_modules/.bin/vite"), ["build", "--outDir", dist, "--emptyOutDir", "--logLevel", "warn"], { cwd: join(YARD, "packages/client"), stdio: "inherit" });
    }
    if (!existsSync(join(dist, "index.html"))) throw new Error(`no build at ${dist}: pass --build, or build the client first`);
    const named = one("--frames");
    let paths: string[];
    if (named !== undefined) paths = [resolve(named)];
    else {
      const { clientFrames } = await import("../packages/client/gfx/client-frames.ts");
      await clientFrames();
      const { framePaths } = await import("../packages/client/gfx/frames.ts");
      paths = [...framePaths(undefined)];
    }
    const tags = values("--tag");
    const ids = values("--id");
    const frames = paths.flatMap(readFrameFile).filter((f) => (ids.length === 0 || ids.includes(f.id)) && tags.every((t) => f.tags.includes(t)));
    const sizes = (values("--size").length === 0 ? ["1440x900"] : values("--size")).map((s) => {
      const [w, h] = s.split("x").map(Number);
      if (!Number.isInteger(w) || !Number.isInteger(h)) throw new Error(`--size takes WxH, not ${s}`);
      return { width: w!, height: h! };
    });
    const render = (one("--render") ?? "software") as Render;
    if (render !== "gpu" && render !== "software") throw new Error("--render takes gpu or software");
    const r = await take(dir, { dist, frames, sizes, port: Number(one("--port") ?? 4877), render });
    writeFileSync(join(dir, "take.json"), `${JSON.stringify({ frames: paths.map((p) => basename(p)), count: frames.length, sizes: sizes.map((s) => `${s.width}x${s.height}`), render, dist: dist === join(dir, "dist") ? "built for this take" : dist, failed: r.failed, unsteady: r.unsteady }, null, 1)}\n`);
    for (const f of r.failed) console.log(`did not draw: ${f}`);
    for (const f of r.unsteady) console.log(`unsteady: two browsers drew it differently: ${f}`);
    console.log(`picture diff: took ${r.taken} pictures of ${frames.length} frames into ${dir} in ${secs()} s, ${r.unsteady.length} unsteady`);
    return r.failed.length === 0 ? 0 : 1;
  }

  if (cmd === "diff" && first !== undefined && second !== undefined) {
    const where = (d: string) => (isAbsolute(d) || d.includes("/") ? resolve(d) : join(YARD, "loops/.cache/pictures", d));
    const d = diffTakes(where(first), where(second));
    for (const x of d.differ) console.log(diffLine(x.file, x.diff));
    for (const f of d.onlyA) console.log(`only in ${first}: ${f}`);
    for (const f of d.onlyB) console.log(`only in ${second}: ${f}`);
    for (const f of d.unjudged) console.log(`not judged, a take found it unsteady: ${f}`);
    const judged = d.compared - d.unjudged.length;
    console.log(clean(d) ? `picture diff: clean, ${judged} pictures the same, ${d.unjudged.length} unsteady and not judged (${secs()} s)` : `picture diff: ${d.differ.length} of ${judged} pictures differ, ${d.onlyA.length + d.onlyB.length} on one side only, ${d.unjudged.length} unsteady and not judged (${secs()} s)`);
    return clean(d) ? 0 : 1;
  }

  if ((cmd === "record" || cmd === "convert") && first !== undefined) {
    const out = one("--out");
    if (out === undefined) throw new Error(`${cmd} needs --out`);
    if (cmd === "record") {
      const r = recordFrames(noir, readFrameFile(resolve(first)));
      writeFileSync(out, recordsText(r.records));
      for (const x of r.refused) console.log(`not recorded: ${x.id}: ${x.reason}`);
      console.log(`picture diff: ${r.records.length} frames recorded to ${out}, ${r.refused.length} not (${secs()} s)`);
      return 0;
    }
    const frames: Frame[] = [];
    let bad = 0;
    for (const rec of parseRecords(readFileSync(resolve(first), "utf8"))) {
      const c = convertFrame(noir, rec);
      const why = c.ok ? frameLoads(noir, c.frame) : `${c.reason}${c.at === null ? "" : ` (action ${c.at})`}`;
      if (c.ok && why === null) frames.push(c.frame);
      else (bad++, console.log(`not converted: ${rec.id}: ${why}`));
    }
    writeFileSync(out, frames.map((f) => JSON.stringify(f)).join("\n") + "\n");
    console.log(`picture diff: ${frames.length} frames made again at this build's schema into ${out}, ${bad} refused (${secs()} s)`);
    return bad === 0 ? 0 : 1;
  }

  console.error("usage: picture-diff.ts take <dir> [...] | diff <dirA> <dirB> | record <frames.jsonl> --out F | convert <records.jsonl> --out F");
  return 2;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await main(process.argv.slice(2)));
