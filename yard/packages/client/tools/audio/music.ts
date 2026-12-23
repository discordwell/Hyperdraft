// Music and ambience (SPEC §8.8, audio.md section 2): downloads each bed from
// the checked shortlist, reads its licence from the page itself and refuses
// anything but CC0, checks the file is whole (the byte count the page
// declares, the pinned sha256, a decode with no errors), trims or loops it,
// normalizes it to -18 LUFS integrated under -1 dBTP, and encodes WebM Opus
// and AAC. Writes public/audio/music/, public/audio/CREDITS.md,
// src/audio/manifest.gen.ts and public/audio/index.json.
//
// `pnpm client:music` rereads every licence page and rebuilds what changed.
// `--ensure` (run before every dev server and build) builds only beds that are
// missing, from the download cache when it can, and warns instead of failing.
//
// owner 2026-12-02, BRIEF §5: music is CC0.

import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { BedId } from "../../src/audio/beds.ts";
import { BED_IDS } from "../../src/audio/beds.ts";
import type { AudioFile } from "../../src/audio/files.ts";
import { AUDIO_MANIFEST } from "../../src/audio/manifest.gen.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { ebur128, seconds as probeSeconds } from "./measure.ts";
import { CACHE_DIR, CREDITS_FILE, MANIFEST_FILE, MUSIC_DIR, writeIndex } from "./paths.ts";

const RATE = 48_000;
/** A generic browser string: OpenGameArt refuses clients without one (audio.md notes). Nothing here names the user. */
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
/** Gain leaves this much under -1 dBTP before encoding, because a lossy codec lifts true peak a little. */
const CODEC_HEADROOM = 1.5;
/** Leading and trailing samples under this are cut from a track. */
const SILENCE_DB = -60;

export type Source =
  /** An OpenGameArt page and the exact file link it lists; `member` picks a file out of a zip. */
  | { readonly site: "oga"; readonly page: string; readonly file: string; readonly member?: string }
  /** A Freesound page; its HQ preview is what anyone can download without an account. */
  | { readonly site: "freesound"; readonly page: string };

export type Cut =
  /**
   * Leading and trailing silence cut; plays as it is, looping at its end. `even`: its swells held down and its hollows
   * brought up, so that no 400 ms of it stands more than this many dB over the whole (absent: as published).
   */
  | { readonly kind: "track"; readonly even?: number }
  /** `seconds` taken from the steadiest stretch, its tail crossfaded over its head so it loops without a seam. */
  | { readonly kind: "loop"; readonly seconds: number; readonly xfade: number };

type Track = {
  readonly bus: "music" | "ambience";
  readonly source: Source;
  readonly channels: 1 | 2;
  readonly cut: Cut;
  /** sha256 of the downloaded file, pinned on the first verified download. */
  readonly sha256: string;
};

const oga = (slug: string, file: string, member?: string): Source => ({ site: "oga", page: `https://opengameart.org/content/${slug}`, file: `https://opengameart.org/sites/default/files/${file}`, ...(member === undefined ? {} : { member }) });
const fs = (path: string): Source => ({ site: "freesound", page: `https://freesound.org/people/${path}/` });
const TRACK: Cut = { kind: "track" };

/** audio.md section 2's shortlist, as SPEC §8.8 places it. */
export const TRACKS: { readonly [K in BedId]: Track } = {
  "once-in-a-while": { bus: "music", source: oga("once-in-a-while", "Once%20In%20A%20while_4.mp3"), channels: 2, cut: TRACK, sha256: "96bf593530c58fc4dbfa2a231f91d283a83555681c788c96c8c16942eb19d283" },
  "stay-around": { bus: "music", source: oga("stay-around", "StayAround_0.mp3"), channels: 2, cut: TRACK, sha256: "3534d5c6bde65b91f60f66507363304600a4f004738b5908a06c8d3bc79071ab" },
  "drunken-saloon": { bus: "music", source: oga("drunken-saloon", "drunken_saloon_0.mp3"), channels: 2, cut: TRACK, sha256: "6cea4a3565c6aeed74603fed61bdbb052ae26ac547522e954673b6ac826d05ab" },
  moil: { bus: "music", source: oga("moil", "ruskerdax_-_moil.mp3"), channels: 2, cut: TRACK, sha256: "d496edafbca02a2a84ae1150e11b2e4d46b8a15e2ee081a676d1ae3ce996dc25" },
  "spy-loop": { bus: "music", source: oga("spy-loop", "Spy_2.mp3"), channels: 2, cut: TRACK, sha256: "ae206e485393f06f9f9d087357b0ef117bf36035bfa9c8e451b2a343a03a8547" },
  passenger: { bus: "music", source: oga("passenger", "Passenger_0.mp3"), channels: 2, cut: TRACK, sha256: "51e19a2196402e709d76d5b842d2599f43628f1064e3d2794e9a9c48875065de" },
  "ambient-horror": { bus: "music", source: oga("ambient-horror-track-01", "ambient_horror_track_01_0.zip", ""), channels: 2, cut: TRACK, sha256: "b08345334b3178e6d340328787f7edefef8fde6545c86e8487a18d567e31671f" },
  "shadows-gather": { bus: "music", source: oga("when-the-shadows-gather", "when_the_shadows_gather_0.ogg"), channels: 2, cut: TRACK, sha256: "8aa56ebc57d73757b22190dc4f97679e861a7b6d8d203ebeb5a5787cfeee1e5b" },
  rain: { bus: "ambience", source: fs("AugustSandberg/sounds/508527"), channels: 2, cut: { kind: "loop", seconds: 40, xfade: 4 }, sha256: "2c2c45e6d4fc87fcfdfe97b46b4704163257c30453a20c46b0607ce079f7b672" },
  bar: { bus: "ambience", source: fs("Dokuta_Gerovv/sounds/661686"), channels: 2, cut: { kind: "loop", seconds: 34, xfade: 3 }, sha256: "eaaa89f65692a05b345177935b56809b3da4d4a163c3b5fd3ee6bc526c03e750" },
  "room-tone": { bus: "ambience", source: fs("Julien_Matthey/sounds/837886"), channels: 1, cut: { kind: "loop", seconds: 40, xfade: 4 }, sha256: "41305d12ffb024480acaea3a061eea217719fe7169da43dc519c01c5ea600dae" },
};

/** Loops under 45 s play from a buffer; longer tracks stream through a media element (SPEC §8.8). */
const BUFFER_MAX_S = 45;

// ---------------------------------------------------------------------------
// The page: licence, title, author, and the file it vouches for

export type PageFacts = { readonly licence: string; readonly title: string; readonly author: string; readonly url: string; readonly declaredBytes: number | null; readonly declaredSeconds: number | null };

const decode = (s: string): string => s.replace(/&amp;/g, "&").replace(/&#039;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").trim();

/** Reads an OpenGameArt page: its licence field, title, author, and the declared length of `file`. */
export function readOga(html: string, file: string): PageFacts {
  const licence = /license-name'>([^<]+)</.exec(html)?.[1];
  const title = /<title>([^|<]+)\|/.exec(html)?.[1];
  const author = /field-name-author-submitter[\s\S]{0,400}?href="\/users\/[^"]+">([^<]+)</.exec(html)?.[1];
  const link = new RegExp(`href="${file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}" type="[^";]+; length=(\\d+)"`).exec(html);
  if (licence === undefined || title === undefined || author === undefined) throw new Error("page: no licence, title or author field");
  if (link === null) throw new Error(`page does not list ${file}`);
  return { licence: decode(licence), title: decode(title), author: decode(author), url: file, declaredBytes: Number(link[1]), declaredSeconds: null };
}

/** Reads a Freesound page: the CC0 deed link, title, author, the HQ preview and its declared duration. */
export function readFreesound(html: string): PageFacts {
  const deeds = [...html.matchAll(/creativecommons\.org\/(licenses|publicdomain)\/[a-z0-9./-]+/g)].map((m) => m[0]);
  const cc0 = deeds.length > 0 && deeds.every((d) => d.startsWith("creativecommons.org/publicdomain/zero/1.0"));
  const title = /og:audio:title" content="([^"]+)"/.exec(html)?.[1];
  const author = /og:audio:artist" content="([^"]+)"/.exec(html)?.[1];
  const preview = /https:\/\/cdn\.freesound\.org\/previews\/\d+\/[\w-]+-hq\.mp3/.exec(html)?.[0];
  const dur = /data-duration="([\d.]+)"/.exec(html)?.[1];
  if (title === undefined || author === undefined || preview === undefined) throw new Error("page: no title, author or preview");
  return { licence: cc0 ? "CC0" : deeds.join(", ") || "none", title: decode(title), author: decode(author), url: preview, declaredBytes: null, declaredSeconds: dur === undefined ? null : Number(dur) };
}

/** Longest wait for the next piece of an answer. How long all of it takes is the site's affair: one sends a track at 80 KB a second. */
const NEXT_MS = 60_000;

/** What a site answers, whole; an answer that stops coming is asked for once more. */
async function whole(url: string): Promise<{ readonly body: Buffer; readonly declared: string | null }> {
  const once = async (): Promise<{ readonly body: Buffer; readonly declared: string | null }> => {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(new Error(`${url}: nothing came for ${NEXT_MS / 1000} s`)), NEXT_MS);
    try {
      const r = await fetch(url, { headers: { "user-agent": UA }, signal: stop.signal });
      if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
      const declared = r.headers.get("content-length");
      if (Number(declared) > 5e6) console.log(`fetching ${url} (${Math.round(Number(declared) / 1e6)} MB)`);
      const parts: Uint8Array[] = [];
      for await (const part of r.body!) (parts.push(part), timer.refresh());
      return { body: Buffer.concat(parts), declared };
    } finally {
      clearTimeout(timer);
    }
  };
  return once().catch((e: unknown) => {
    if (!(e instanceof Error) || !e.message.includes("nothing came")) throw e;
    console.log(`${e.message}: asked once more`);
    return once();
  });
}

const fetchPage = async (url: string): Promise<string> => (await whole(url)).body.toString("utf8");

/** Reads a bed's own page, where its licence is stated: an OpenGameArt page's licence field, a Freesound page's deeds. */
export async function readPage(source: Source): Promise<PageFacts> {
  return source.site === "oga" ? readOga(await fetchPage(source.page), source.file) : readFreesound(await fetchPage(source.page));
}

// ---------------------------------------------------------------------------
// The download: whole, and the file we pinned

/** Each build's stamp (download hash and recipe), kept with the cache so the site ships none of it. */
const STAMPS = join(CACHE_DIR, "stamps");

const cachePath = (id: BedId, url: string): string => join(CACHE_DIR, `${id}--${decodeURIComponent(url.split("/").pop()!)}`);

const sha256 = (b: Buffer | Uint8Array): string => createHash("sha256").update(b).digest("hex");

async function download(url: string, dest: string): Promise<Buffer> {
  const { body, declared } = await whole(url);
  if (declared !== null && Number(declared) !== body.length) throw new Error(`${url}: got ${body.length} bytes, the server declared ${declared}`);
  mkdirSync(dirname(dest), { recursive: true });
  const tmp = `${dest}.part${process.pid}`;
  writeFileSync(tmp, body);
  renameSync(tmp, dest);
  return body;
}

/** A decode with no errors at all; a truncated download raises them (audio.md: the false seam finding). */
function decodeClean(path: string): void {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", path, "-f", "null", "-"], { encoding: "utf8" });
  if (r.status !== 0 || r.stderr.trim() !== "") throw new Error(`${path} decodes with errors: ${r.stderr.trim().slice(0, 300)}`);
}

function pcm(path: string, channels: number): Float32Array {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", path, "-f", "f32le", "-ac", String(channels), "-ar", String(RATE), "-"], { maxBuffer: 1 << 30 });
  return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4).slice();
}

// ---------------------------------------------------------------------------
// Trims and loops, on interleaved float PCM

/** Cuts leading and trailing frames whose every channel is under SILENCE_DB. */
export function trimSilence(x: Float32Array, ch: number): { readonly pcm: Float32Array; readonly leadS: number; readonly tailS: number } {
  const floor = 10 ** (SILENCE_DB / 20);
  const frames = x.length / ch;
  const loud = (f: number) => {
    for (let c = 0; c < ch; c++) if (Math.abs(x[f * ch + c]!) > floor) return true;
    return false;
  };
  let a = 0;
  while (a < frames && !loud(a)) a++;
  let b = frames;
  while (b > a && !loud(b - 1)) b--;
  return { pcm: x.slice(a * ch, b * ch), leadS: a / RATE, tailS: (frames - b) / RATE };
}

/** The start (frames) of the `len`-frame stretch whose 1 s levels vary least: no thunderclap, no door. */
export function steadiest(x: Float32Array, ch: number, len: number): number {
  const block = RATE;
  const frames = x.length / ch;
  const levels: number[] = [];
  for (let s = 0; s + block <= frames; s += block) {
    let sum = 0;
    for (let i = s * ch; i < (s + block) * ch; i++) sum += x[i]! * x[i]!;
    levels.push(10 * Math.log10(sum / (block * ch) + 1e-12));
  }
  const need = Math.ceil(len / block);
  let best = 0;
  let bestSpread = Number.POSITIVE_INFINITY;
  for (let i = 0; i + need <= levels.length; i++) {
    const w = levels.slice(i, i + need);
    const spread = Math.max(...w) - Math.min(...w);
    if (spread < bestSpread) {
      bestSpread = spread;
      best = i;
    }
  }
  return best * block;
}

/**
 * A seamless loop of `len` frames from `start`: the `xf` frames after the
 * loop's end are crossfaded (equal power) over its head, so the last frame
 * runs straight into the first.
 */
export function bakeLoop(x: Float32Array, ch: number, start: number, len: number, xf: number): Float32Array {
  if ((start + len + xf) * ch > x.length) throw new Error("loop runs past the end of the file");
  const out = x.slice(start * ch, (start + len) * ch);
  for (let i = 0; i < xf; i++) {
    const t = i / xf;
    const fin = Math.sin((Math.PI / 2) * t);
    const fout = Math.cos((Math.PI / 2) * t);
    for (let c = 0; c < ch; c++) out[i * ch + c] = x[(start + i) * ch + c]! * fin + x[(start + len + i) * ch + c]! * fout;
  }
  return out;
}

/**
 * A look-ahead peak limiter in place: no sample passes `ceilingDb` dBFS (sample
 * peak, with the codec headroom standing in for the inter-sample margin). The
 * gain is the minimum required over the next `look` frames, averaged over
 * `look` frames so it ramps down before a peak instead of stepping, and it
 * recovers over about 80 ms. Returns the most it reduced, in dB.
 */
export function limit(x: Float32Array, ch: number, ceilingDb: number): number {
  const c = 10 ** (ceilingDb / 20);
  const frames = x.length / ch;
  const look = Math.round(0.005 * RATE);
  const need = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let p = 0;
    for (let k = 0; k < ch; k++) p = Math.max(p, Math.abs(x[f * ch + k]!));
    need[f] = p > c ? c / p : 1;
  }
  // h[f]: the least gain needed over [f, f + look) (a sliding minimum, by a monotonic queue), recovering toward 1 after a peak.
  const h = new Float32Array(frames);
  const rel = 1 - Math.exp(-1 / (0.08 * RATE));
  const q = new Int32Array(frames + look);
  let qh = 0;
  let qt = 0;
  let held = 1;
  for (let f = 0; f < frames + look - 1; f++) {
    if (f < frames) {
      while (qt > qh && need[q[qt - 1]!]! >= need[f]!) qt--;
      q[qt++] = f;
    }
    const start = f - look + 1;
    if (start < 0) continue;
    while (q[qh]! < start) qh++;
    held = Math.min(need[q[qh]!]!, held + (1 - held) * rel);
    h[start] = held;
  }
  // g[f], the average of h over [f - look + 1, f], is never above need[f] (each of those h covers f), and has no step.
  let sum = 0;
  let most = 1;
  for (let f = 0; f < frames; f++) {
    sum += h[f]!;
    if (f >= look) sum -= h[f - look]!;
    const g = sum / Math.min(f + 1, look);
    most = Math.min(most, g);
    for (let k = 0; k < ch; k++) x[f * ch + k]! *= g;
  }
  return most < 1 ? -20 * Math.log10(most) : 0;
}

// ---------------------------------------------------------------------------
// Building one bed

type Built = { readonly file: AudioFile };

/** Runs ffmpeg on raw input and returns its stderr, where it reports. */
function runFfmpeg(args: readonly string[], input: Buffer): string {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-y", ...args], { input, encoding: "utf8", maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(" ")}: ${r.stderr.slice(-400)}`);
  return r.stderr;
}

function eburPcm(raw: Buffer, ch: number): string {
  return runFfmpeg(["-f", "f32le", "-ar", String(RATE), "-ac", String(ch), "-i", "-", "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], raw);
}

/** The loudness of each 400 ms, one every 100 ms and each by its end (LUFS), and of the whole. */
function momentary(x: Float32Array, ch: number): { readonly each: readonly number[]; readonly whole: number } {
  const text = runFfmpeg(["-v", "verbose", "-f", "f32le", "-ar", String(RATE), "-ac", String(ch), "-i", "-", "-af", "ebur128=framelog=verbose", "-f", "null", "-"], Buffer.from(x.buffer, x.byteOffset, x.byteLength));
  return { each: [...text.matchAll(/\bM:\s*(-?[\d.]+|-?inf|nan)\s+S:/g)].map((m) => (Number.isFinite(Number(m[1])) ? Number(m[1]) : -120)), whole: integratedIn(text) };
}
const loudestOver = (x: Float32Array, ch: number): number => {
  const { each, whole } = momentary(x, ch);
  return Math.max(...each) - whole;
};

/**
 * Its swells pressed down under `even` dB over the whole, the more the higher they stand, and what lies more than 6 dB
 * under it brought half the way up, by 8 at most. The gain moves over half a second, ahead of what it answers, and round
 * the loop's end into its beginning.
 */
function evened(x: Float32Array, ch: number, even: number): Float32Array {
  const { each, whole } = momentary(x, ch);
  const n = each.length, at = (i: number): number => ((i % n) + n) % n;
  const want = each.map((m) => {
    const over = m - whole;
    return over > 0 ? -(over - even * (1 - Math.exp(-over / even))) : over < -6 ? Math.min(8, (-6 - over) / 2) : 0;
  });
  // The least of what is near, so a swell is held from before it begins; then round.
  const near = want.map((_, i) => Math.min(...[-3, -2, -1, 0, 1, 2, 3, 4, 5].map((k) => want[at(i + k)]!)));
  const round = near.map((_, i) => [-3, -2, -1, 0, 1, 2, 3].reduce((sum, k) => sum + near[at(i + k)]!, 0) / 7);
  const out = new Float32Array(x.length), step = RATE / 10;
  for (let f = 0; f < x.length / ch; f++) {
    // Each value stands for the middle of its 400 ms.
    const i = f / step + 1, k = Math.floor(i), w = i - k;
    const g = 10 ** ((round[at(k)]! * (1 - w) + round[at(k + 1)]! * w) / 20);
    for (let c = 0; c < ch; c++) out[f * ch + c] = x[f * ch + c]! * g;
  }
  return out;
}

/**
 * The download, whole and the file pinned: the copy at `dest` when it has the pinned sha256, else a fresh download
 * there. Throws when the page's declared byte count or the pinned sha256 disagrees with what came. Every game's beds are
 * fetched here (a game's own bed list, games/<id>/audio).
 */
export async function fetchPinned(url: string, dest: string, pinned: string, declaredBytes: number | null, label: string): Promise<Buffer> {
  const have: Buffer | null = existsSync(dest) ? readFileSync(dest) : null;
  const body: Buffer = have === null || (pinned !== "" && sha256(have) !== pinned) ? await download(url, dest) : have;
  if (declaredBytes !== null && body.length !== declaredBytes) throw new Error(`${label}: ${body.length} bytes, the page declares ${declaredBytes}`);
  const hash = sha256(body);
  if (pinned !== "" && hash !== pinned) throw new Error(`${label}: sha256 ${hash}, pinned ${pinned}`);
  return body;
}

/**
 * The audio file of a download: the download itself, or, of a zip, the member its source names (its first .ogg, else its
 * first .wav, where it names none), read alone into a fresh folder beside the zip. `done` clears that folder away.
 */
export function opened(download: string, source: Source, label: string): { readonly path: string; readonly done: () => void } {
  if (source.site !== "oga" || source.member === undefined) return { path: download, done: () => {} };
  const work = mkdtempSync(join(dirname(download), `${label}-unzip-`));
  const done = () => rmSync(work, { recursive: true, force: true });
  try {
    const listing = execFileSync("unzip", ["-Z1", download], { encoding: "utf8" }).split("\n").filter((l) => l.trim() !== "");
    const member = source.member !== "" ? source.member : listing.find((l) => /\.ogg$/i.test(l)) ?? listing.find((l) => /\.wav$/i.test(l));
    if (member === undefined || !listing.includes(member)) throw new Error(`${label}: zip holds ${listing.join(", ")}`);
    const path = join(work, "member" + member.slice(member.lastIndexOf(".")));
    writeFileSync(path, execFileSync("unzip", ["-p", download, member], { maxBuffer: 1 << 30 }));
    return { path, done };
  } catch (e) {
    done();
    throw e;
  }
}

/**
 * Masters a downloaded file for its bus: a decode with no errors, the cut (silence trimmed, or a seamless loop from its
 * steadiest stretch), a gain to `lufs` integrated, and a look-ahead limiter under `truePeak` less the codec's headroom.
 * Returns the interleaved PCM at 48 kHz and what was done to it, in words.
 */
export function masterBed(audioPath: string, ch: 1 | 2, cut: Cut, lufs: number, truePeak: number, declaredSeconds: number | null, label: string): { readonly pcm: Float32Array; readonly trim: string } {
  decodeClean(audioPath);
  let x = pcm(audioPath, ch);
  const total = x.length / ch / RATE;
  if (declaredSeconds !== null && Math.abs(total - declaredSeconds) > 0.5) throw new Error(`${label}: decodes to ${total.toFixed(2)} s, the page says ${declaredSeconds}`);
  let trim: string;
  if (cut.kind === "track") {
    const r = trimSilence(x, ch);
    x = r.pcm;
    trim = r.leadS < 0.01 && r.tailS < 0.01 ? "as published" : `silence cut: ${r.leadS.toFixed(2)} s lead, ${r.tailS.toFixed(2)} s tail`;
    if (cut.even !== undefined) {
      const was = loudestOver(x, ch);
      for (let pass = 0; pass < 3; pass++) x = evened(x, ch, cut.even);
      trim += `; evened: its loudest 400 ms ${was.toFixed(1)} dB over the whole, now ${loudestOver(x, ch).toFixed(1)}`;
    }
  } else {
    const len = Math.round(cut.seconds * RATE);
    const xf = Math.round(cut.xfade * RATE);
    const start = steadiest(x.subarray(0, x.length - xf * ch), ch, len);
    x = bakeLoop(x, ch, start, len, xf);
    trim = `${cut.seconds} s loop from ${(start / RATE).toFixed(0)} s of ${total.toFixed(0)} s, ${cut.xfade} s crossfade`;
  }
  // Loudness: a linear gain to the target, then a look-ahead limiter at -1 dBTP less the codec's
  // headroom for the few peaks that would pass it; twice, since limiting takes a little loudness.
  const ceiling = truePeak - CODEC_HEADROOM;
  const src = x;
  let limited = 0;
  let gainDb = 0;
  for (let pass = 0; pass < 2; pass++) {
    const m = parseSummary(eburPcm(Buffer.from(x.buffer, x.byteOffset, x.byteLength), ch));
    if (pass === 1 && Math.abs(m.integrated - lufs) < 0.1) break;
    gainDb += lufs - m.integrated;
    const g = 10 ** (gainDb / 20);
    x = src.map((v) => v * g);
    limited = limit(x, ch, ceiling);
  }
  if (limited > 0.05) trim += `; peaks limited by up to ${limited.toFixed(1)} dB`;
  return { pcm: x, trim };
}

/**
 * Encodes mastered PCM as `<base>.webm` (Opus) and `<base>.m4a` (AAC), with no metadata, and measures the WebM: its
 * integrated loudness and true peak to a tenth, and its length to the sample (a container rounds it up to its frames).
 */
export function encodeBed(x: Float32Array, ch: 1 | 2, bus: "music" | "ambience", base: string, label: string): { readonly lufs: number; readonly truePeak: number; readonly seconds: number } {
  mkdirSync(dirname(base), { recursive: true });
  const raw = Buffer.from(x.buffer, x.byteOffset, x.byteLength);
  const input = ["-f", "f32le", "-ar", String(RATE), "-ac", String(ch), "-i", "-"];
  const webm = `${base}.webm`;
  const m4a = `${base}.m4a`;
  runFfmpeg([...input, "-c:a", "libopus", "-b:a", bus === "music" ? "96k" : "64k", "-vbr", "on", "-map_metadata", "-1", `${webm}.part.webm`], raw);
  runFfmpeg([...input, "-c:a", "aac", "-b:a", bus === "music" ? "128k" : "96k", "-movflags", "+faststart", "-map_metadata", "-1", `${m4a}.part.m4a`], raw);
  renameSync(`${webm}.part.webm`, webm);
  renameSync(`${m4a}.part.m4a`, m4a);
  const after = ebur128(webm);
  const secs = x.length / ch / RATE;
  if (Math.abs(probeSeconds(webm) - secs) > 0.05) throw new Error(`${label}: the WebM is ${probeSeconds(webm)} s, the PCM ${secs} s`);
  return { lufs: round1(after.integrated), truePeak: round1(after.truePeak), seconds: Math.round(secs * 1e6) / 1e6 };
}

async function build(id: BedId, t: Track, facts: PageFacts, today: string): Promise<Built> {
  mkdirSync(CACHE_DIR, { recursive: true });
  mkdirSync(MUSIC_DIR, { recursive: true });
  const cached = cachePath(id, facts.url);
  const body = await fetchPinned(facts.url, cached, t.sha256, facts.declaredBytes, id);
  const hash = sha256(body);

  const audio = opened(cached, t.source, id);
  try {
    const target = t.bus === "music" ? skin.audio.musicLufs : skin.audio.ambienceLufs;
    const { pcm: x, trim } = masterBed(audio.path, t.channels, t.cut, target, skin.audio.truePeak, facts.declaredSeconds, id);
    const m = encodeBed(x, t.channels, t.bus, join(MUSIC_DIR, id), id);
    const file: AudioFile = {
      id,
      file: id,
      title: facts.title,
      author: facts.author,
      licence: "CC0 1.0",
      evidence: t.source.page,
      source: facts.url,
      checked: today,
      bus: t.bus,
      play: m.seconds < BUFFER_MAX_S ? "buffer" : "element",
      trim,
      lufs: m.lufs,
      truePeak: m.truePeak,
      seconds: m.seconds,
      sha256: hash,
    };
    mkdirSync(STAMPS, { recursive: true });
    writeFileSync(join(STAMPS, `${id}.json`), `${JSON.stringify({ sha256: hash, recipe: recipeOf(t) })}\n`);
    return { file };
  } finally {
    audio.done();
  }
}

const round1 = (n: number): number => Math.round(n * 10) / 10;

function parseSummary(text: string): { readonly integrated: number; readonly truePeak: number } {
  const s = text.slice(text.lastIndexOf("Summary:"));
  const p = /Peak:\s+(-?[\d.]+) dBFS/.exec(s);
  if (p === null) throw new Error(`ebur128: ${s.slice(0, 300)}`);
  return { integrated: integratedIn(text), truePeak: Number(p[1]) };
}
function integratedIn(text: string): number {
  const s = text.slice(text.lastIndexOf("Summary:"));
  const i = /I:\s+(-?[\d.]+) LUFS/.exec(s);
  if (i === null) throw new Error(`ebur128: ${s.slice(0, 300)}`);
  return Number(i[1]);
}

/** What decides a bed's output; a change rebuilds it. */
function recipeOf(t: Track): string {
  return JSON.stringify({ cut: t.cut, ch: t.channels, bus: t.bus, lufs: t.bus === "music" ? skin.audio.musicLufs : skin.audio.ambienceLufs, tp: skin.audio.truePeak, v: 1 });
}

/** A bed whose files and stamp match its recipe and pinned download. */
function current(id: BedId, t: Track): boolean {
  const stamp = join(STAMPS, `${id}.json`);
  if (!existsSync(stamp) || !existsSync(join(MUSIC_DIR, `${id}.webm`)) || !existsSync(join(MUSIC_DIR, `${id}.m4a`))) return false;
  const s = JSON.parse(readFileSync(stamp, "utf8")) as { sha256: string; recipe: string };
  return s.recipe === recipeOf(t) && (t.sha256 === "" || s.sha256 === t.sha256) && AUDIO_MANIFEST.some((f) => f.id === id);
}

// ---------------------------------------------------------------------------
// Credits and the manifest

function manifestSource(files: readonly AudioFile[]): string {
  return `// Generated by tools/audio/music.ts (SPEC §8.8): every music and ambience file
// with its author, licence, evidence and loudness. Do not edit; rerun
// \`pnpm client:music\`. The Credits drawer lists these.

import type { AudioFile } from "./files.ts";

export const AUDIO_MANIFEST: readonly AudioFile[] = ${JSON.stringify(files, null, 2)};
`;
}

function credits(files: readonly AudioFile[]): string {
  const lines = [
    "# Audio credits",
    "",
    "Written by `tools/audio/music.ts`. Every music and ambience file below is CC0 1.0: the script read the licence from the page named under Evidence on the date given, and refuses any other licence. Credit is not required by CC0; it is given anyway.",
    "",
    "The sound effects are not here: the page draws them itself from seeded patches (`src/audio/patches.ts`), and no recording is used.",
    "",
    "| File | Title | Author | Licence | Evidence | Checked | Source file | sha256 | Prepared |",
    "|---|---|---|---|---|---|---|---|---|",
  ];
  for (const f of files) lines.push(`| \`${f.file}.webm\`, \`${f.file}.m4a\` | ${f.title} | ${f.author} | ${f.licence} | ${f.evidence} | ${f.checked} | ${f.source} | \`${f.sha256.slice(0, 16)}\` | ${f.trim}; ${f.lufs} LUFS, ${f.truePeak} dBTP, ${f.seconds} s |`);
  return `${lines.join("\n")}\n`;
}

// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const ensure = process.argv.includes("--ensure");
  const only = process.argv.filter((a) => (BED_IDS as readonly string[]).includes(a)) as BedId[];
  const today = new Date().toISOString().slice(0, 10);
  const files = new Map<BedId, AudioFile>(AUDIO_MANIFEST.map((f) => [f.id, f]));
  const problems: string[] = [];
  let changed = false;
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
  } catch {
    const msg = "ffmpeg is not installed: the music and ambience beds cannot be built";
    if (ensure) {
      console.warn(`audio: ${msg}`);
      writeIndex();
      return;
    }
    throw new Error(msg);
  }
  for (const id of BED_IDS) {
    if (only.length > 0 && !only.includes(id)) continue;
    const t = TRACKS[id];
    if (ensure && current(id, t)) continue;
    try {
      // --ensure rebuilds from a pinned download it already has without the network; the licence
      // stands as read on the manifest's `checked` day. Everything else rereads the page.
      const prior = files.get(id);
      const offline = ensure && prior !== undefined && existsSync(cachePath(id, prior.source)) && sha256(readFileSync(cachePath(id, prior.source))) === t.sha256;
      let facts: PageFacts;
      if (offline) {
        facts = { licence: "CC0", title: prior.title, author: prior.author, url: prior.source, declaredBytes: null, declaredSeconds: null };
      } else {
        facts = await readPage(t.source);
      }
      if (facts.licence !== "CC0") throw new Error(`${id}: the page's licence is ${facts.licence}, not CC0`);
      const { file } = await build(id, t, facts, offline ? prior!.checked : today);
      files.set(id, file);
      changed = true;
      console.log(`${id}: ${file.title} by ${file.author}, CC0; ${file.trim}; ${file.lufs} LUFS, ${file.truePeak} dBTP, ${file.seconds} s, ${file.play}`);
      if (t.sha256 === "") console.log(`  pin sha256 for ${id}: "${file.sha256}"`);
    } catch (e) {
      problems.push(`${id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const ordered = BED_IDS.flatMap((id) => {
    const f = files.get(id);
    return f === undefined ? [] : [f];
  });
  if (changed) {
    writeFileSync(MANIFEST_FILE, manifestSource(ordered));
    writeFileSync(CREDITS_FILE, credits(ordered));
  }
  writeIndex(ordered);
  for (const p of problems) console.error(`audio: ${p}`);
  if (problems.length > 0 && !ensure) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
