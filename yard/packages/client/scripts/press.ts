// A browser with no window, as the build's picture press: it draws a painting smaller, writes it as WebP, and reads the
// alpha of a figure's. Nothing the lock file brings resizes a picture but the browser the tests already drive, so where no
// browser is on the machine there is no press (`openPress` gives null) and the caller keeps its pictures as they are.

import { readFileSync } from "node:fs";
import type { Browser, Page } from "@playwright/test";
import { chromium } from "@playwright/test";

export type Press = {
  /** The picture `w` by `h`, as WebP at `quality` (0 to 1). */
  shrink(file: string, w: number, h: number, quality: number): Promise<Buffer>;
  /** The square of the picture round (`x`, `y`), `side` of its pixels across, drawn `to` across, as WebP at `quality`. */
  cut(file: string, x: number, y: number, side: number, to: number, quality: number): Promise<Buffer>;
  /** The picture's own size and the alpha of a copy of it, `w` by `h` as `size` says. */
  alpha(file: string, size: (w: number, h: number) => { readonly cw: number; readonly ch: number }): Promise<{ readonly w: number; readonly h: number; readonly alpha: Uint8Array }>;
  close(): Promise<void>;
};

/** Playwright's own browser, then a Chrome of the machine's. */
async function launch(): Promise<Browser | null> {
  for (const how of [{}, { channel: "chromium" }, { channel: "chrome" }]) {
    try {
      return await chromium.launch(how);
    } catch {
      // not on this machine
    }
  }
  return null;
}

/** A WebP without the colour profile the browser writes into each (sRGB, which is what a picture without one is): 480 bytes less. */
export function bare(webp: Buffer): Buffer {
  const parts: { readonly id: string; readonly whole: Buffer }[] = [];
  for (let at = 12; at + 8 <= webp.length; ) {
    const size = webp.readUInt32LE(at + 4);
    const end = at + 8 + size + (size & 1);
    const id = webp.toString("latin1", at, at + 4);
    if (id !== "ICCP") parts.push({ id, whole: Buffer.from(webp.subarray(at, end)) });
    at = end;
  }
  const ext = parts.find((p) => p.id === "VP8X");
  // What is left of an extended file with no alpha is a plain one; with alpha, its head stops promising a profile.
  const kept = ext !== undefined && !parts.some((p) => p.id === "ALPH" || p.id === "VP8L") ? parts.filter((p) => p !== ext) : parts;
  if (ext !== undefined) ext.whole[8] = ext.whole[8]! & ~0x20;
  const body = Buffer.concat([Buffer.from("WEBP", "latin1"), ...kept.map((p) => p.whole)]);
  const head = Buffer.alloc(8);
  head.write("RIFF", 0, "latin1");
  head.writeUInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
}

const base64 = (file: string): string => readFileSync(file).toString("base64");

export async function openPress(): Promise<Press | null> {
  const browser = await launch();
  if (browser === null) return null;
  const page: Page = await browser.newPage();
  await page.evaluate(() => {
    const w = globalThis as unknown as { bytes(s: string): Blob; text(b: ArrayBuffer): Promise<string> };
    w.bytes = (s) => new Blob([Uint8Array.from(atob(s), (c) => c.charCodeAt(0))]);
    w.text = (b) =>
      new Promise((done) => {
        const r = new FileReader();
        r.onload = () => done(String(r.result).split(",")[1] ?? "");
        r.readAsDataURL(new Blob([b]));
      });
  });
  return {
    shrink: async (file, w, h, quality) =>
      bare(Buffer.from(
        await page.evaluate(
          async ([src, w, h, quality]) => {
            const lib = globalThis as unknown as { bytes(s: string): Blob; text(b: ArrayBuffer): Promise<string> };
            const small = await createImageBitmap(lib.bytes(src), { resizeWidth: w, resizeHeight: h, resizeQuality: "high" });
            const c = new OffscreenCanvas(w, h);
            c.getContext("2d")!.drawImage(small, 0, 0);
            return lib.text(await (await c.convertToBlob({ type: "image/webp", quality })).arrayBuffer());
          },
          [base64(file), w, h, quality] as const,
        ),
        "base64",
      )),
    cut: async (file, x, y, side, to, quality) =>
      bare(Buffer.from(
        await page.evaluate(
          async ([src, x, y, side, to, quality]) => {
            const lib = globalThis as unknown as { bytes(s: string): Blob; text(b: ArrayBuffer): Promise<string> };
            const small = await createImageBitmap(lib.bytes(src), Math.round(x - side / 2), Math.round(y - side / 2), Math.round(side), Math.round(side), { resizeWidth: to, resizeHeight: to, resizeQuality: "high" });
            const c = new OffscreenCanvas(to, to);
            c.getContext("2d")!.drawImage(small, 0, 0);
            return lib.text(await (await c.convertToBlob({ type: "image/webp", quality })).arrayBuffer());
          },
          [base64(file), x, y, side, to, quality] as const,
        ),
        "base64",
      )),
    alpha: async (file, size) => {
      const src = base64(file);
      const [w, h] = await page.evaluate(async (s) => {
        const b = await createImageBitmap((globalThis as unknown as { bytes(s: string): Blob }).bytes(s));
        return [b.width, b.height] as const;
      }, src);
      const { cw, ch } = size(w, h);
      const alpha = await page.evaluate(
        async ([s, cw, ch]) => {
          const lib = globalThis as unknown as { bytes(s: string): Blob; text(b: ArrayBuffer): Promise<string> };
          const c = new OffscreenCanvas(cw, ch);
          const g = c.getContext("2d", { willReadFrequently: true })!;
          g.drawImage(await createImageBitmap(lib.bytes(s)), 0, 0, cw, ch);
          const a = g.getImageData(0, 0, cw, ch).data;
          return lib.text(Uint8Array.from({ length: cw * ch }, (_, i) => a[i * 4 + 3]!).buffer);
        },
        [src, cw, ch] as const,
      );
      return { w, h, alpha: new Uint8Array(Buffer.from(alpha, "base64")) };
    },
    close: () => browser.close(),
  };
}
