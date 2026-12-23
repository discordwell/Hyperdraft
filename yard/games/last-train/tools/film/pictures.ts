// A film's pictures through ffmpeg: laid down as they are taken, without loss; read back a frame at a time; and written as
// an mp4 with its sound. The hand is drawn on them last, so that it is on every film and counts as no change.

import { spawn } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { once } from "node:events";
import type { Picture } from "./reading.ts";

/** Where the hand is as a frame is taken, in the page's own pixels, and whether it presses. */
export type Hand = { readonly x: number; readonly y: number; readonly down: boolean };

function ffmpeg(args: readonly string[]): { readonly run: ChildProcess; readonly done: Promise<void> } {
  const run = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-threads", "3", ...args], { stdio: ["pipe", "pipe", "pipe"] });
  let said = "";
  run.stderr!.on("data", (b: Buffer) => (said += b.toString()));
  run.stdin!.on("error", () => undefined);
  const done = new Promise<void>((ok, no) => {
    run.on("error", no);
    run.on("close", (code) => (code === 0 ? ok() : no(new Error(`ffmpeg ${args.join(" ").slice(0, 200)}: ${said || code}`))));
  });
  done.catch(() => undefined);
  return { run, done };
}

const put = async (to: NodeJS.WritableStream, b: Uint8Array): Promise<void> => {
  if (!to.write(b)) await once(to, "drain");
};

/** A film being taken: PNG pictures in, a file without loss out. */
export function reel(file: string): { readonly add: (png: Buffer) => Promise<void>; readonly end: () => Promise<void> } {
  const { run, done } = ffmpeg(["-y", "-f", "image2pipe", "-framerate", "30", "-c:v", "png", "-i", "pipe:0", "-c:v", "libx264rgb", "-qp", "0", "-preset", "ultrafast", file]);
  return {
    add: (png) => put(run.stdin!, png),
    end: async () => {
      run.stdin!.end();
      await done;
    },
  };
}

/** The pictures of a film, one after another. */
export async function* pictures(file: string, w: number, h: number): AsyncGenerator<Picture> {
  const { run, done } = ffmpeg(["-i", file, "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"]);
  const size = w * h * 3;
  let rgb = new Uint8Array(size);
  let at = 0;
  try {
    for await (const chunk of run.stdout as AsyncIterable<Buffer>) {
      for (let from = 0; from < chunk.length; ) {
        const n = Math.min(size - at, chunk.length - from);
        rgb.set(chunk.subarray(from, from + n), at);
        [at, from] = [at + n, from + n];
        if (at < size) continue;
        yield { w, h, rgb };
        [rgb, at] = [new Uint8Array(size), 0];
      }
    }
    await done;
  } finally {
    // Whoever stops before the last picture leaves nothing running.
    run.kill();
  }
}

/** Writes pictures as an mp4 any player shows, with the sound beside them where there is one (`pcm`: two channels of 16 bits at 48,000). */
export function mp4(file: string, w: number, h: number, wav: string | null): { readonly add: (p: Picture) => Promise<void>; readonly end: () => Promise<void> } {
  const sound = wav === null ? [] : ["-f", "s16le", "-ar", "48000", "-ac", "2", "-i", wav];
  const { run, done } = ffmpeg(["-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${w}x${h}`, "-framerate", "30", "-i", "pipe:0", ...sound, "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-pix_fmt", "yuv420p", ...(wav === null ? [] : ["-c:a", "aac", "-b:a", "160k", "-shortest"]), "-movflags", "+faststart", file]);
  return {
    add: (p) => put(run.stdin!, p.rgb),
    end: async () => {
      run.stdin!.end();
      await done;
    },
  };
}

/** Some frames of a film as files, `<dir>/<n>.jpg` from 1 in their order, cut to a box and drawn `wide`. */
export async function stills(film: string, frames: readonly number[], dir: string, o: { readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null; readonly wide: number }): Promise<void> {
  const cut = o.box === null ? "" : `crop=${o.box.w}:${o.box.h}:${o.box.x}:${o.box.y},`;
  const pick = frames.map((n) => `eq(n\\,${n})`).join("+");
  await ffmpeg(["-y", "-i", film, "-vf", `select=${pick},${cut}scale=${o.wide}:-2:flags=lanczos`, "-fps_mode", "passthrough", "-q:v", "3", `${dir}/%d.jpg`]).done;
}

/** A mouse's arrow: `#` its edge, `.` its inside. */
const ARROW = ["#", "##", "#.#", "#..#", "#...#", "#....#", "#.....#", "#......#", "#.......#", "#........#", "#.........#", "#......#####", "#...#..#", "#..##...#", "#.# #...#", "##   #..#", "#    #...#", "      #..#", "       ##"];

/** Draws the hand on a picture: a mouse's arrow, or the mark of a finger while it presses; a ring round either as it presses. */
export function drawHand(p: Picture, hand: Hand, how: { readonly finger: boolean; readonly scale: number }): void {
  const { rgb, w, h } = p;
  const dot = (x: number, y: number, c: readonly [number, number, number], over = 1): void => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (Math.floor(y) * w + Math.floor(x)) * 3;
    for (let k = 0; k < 3; k++) rgb[i + k] = Math.round(rgb[i + k]! * (1 - over) + c[k]! * over);
  };
  const [x0, y0] = [Math.round(hand.x * how.scale), Math.round(hand.y * how.scale)];
  if (hand.down) {
    const [far, near] = [(how.finger ? 24 : 18) * how.scale, (how.finger ? 20 : 14) * how.scale];
    for (let y = -far; y <= far; y++)
      for (let x = -far; x <= far; x++) {
        const d = Math.hypot(x, y);
        if (d <= far && d >= near) dot(x0 + x, y0 + y, [255, 64, 64], 0.9);
        else if (how.finger && d < near) dot(x0 + x, y0 + y, [255, 255, 255], 0.25);
      }
  }
  if (how.finger) return;
  const big = 1.5 * how.scale;
  for (let y = 0; y < ARROW.length * big; y++)
    for (let x = 0; x < 13 * big; x++) {
      const c = ARROW[Math.floor(y / big)]?.[Math.floor(x / big)];
      if (c === "#") dot(x0 + x, y0 + y, [0, 0, 0]);
      else if (c === ".") dot(x0 + x, y0 + y, [255, 255, 255]);
    }
}
