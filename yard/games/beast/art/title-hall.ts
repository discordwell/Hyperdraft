// The picture of the title's hall with him in it (client/skin/title-hall.jpg): what the title shows until its 3D draws, and
// the page before the script too. It is taken from that 3D itself, so when he or the hall changes it has to be taken again.
//
// It opens the build's title with its time held, where the 3D stands at its first moment, and photographs its canvas alone.
// Built first (`pnpm client:build --game beast`). Run from yard/:
//
//   node games/beast/art/title-hall.ts                 how far the picture is from what the title draws at each size below;
//                                                      it fails where they no longer lie on each other
//   node games/beast/art/title-hall.ts --take          takes it again
//   node games/beast/art/title-hall.ts --small         makes the small one (client/skin/title-small.ts) of the picture as it is, with
//                                                      no build; --take makes it too
//   ... --dist <build>                                 on another build than the game's

import { mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { FROZEN_PAGE, launch } from "../../../packages/shell/gfx/browser.ts";
import { whereOf } from "../../../packages/shell/gfx/run.ts";
import { serve } from "../../../packages/shell/gfx/serve.ts";

type Page = Awaited<ReturnType<Awaited<ReturnType<typeof launch>>["newPage"]>>;

const FILE = join(import.meta.dirname, "../client/skin/title-hall.jpg");
/** Wider for its height than any window the game is drawn in, a phone's too: the hall keeps its size by a window's height, and a narrower one shows its middle. */
const TAKEN = { width: 2160, height: 900 } as const;
/** What stands there until the picture is here (client/skin/title-soft.ts): the picture itself, so few points by so few. */
const SMALL = { file: join(import.meta.dirname, "../client/skin/title-small.ts"), wide: 48, high: 20 } as const;
/** The most it may weigh, for it stands in the first seconds of a slow line. */
const MOST = 150_000;
/** The windows it is held against: his own, a small desk's, one little wider than tall, and a phone's. */
const HELD: readonly { readonly width: number; readonly height: number }[] = [{ width: 1728, height: 934 }, { width: 1280, height: 800 }, { width: 1024, height: 768 }, { width: 844, height: 390 }];
/** Of 255: how far the two may be from each other on the whole, and in how much of the picture a point may be far (`FAR`) off. A JPEG of the same picture is 5 to 6 off, and 1 in 100 of its points far. */
const MEAN = 7, FAR = 40, SHARE = 0.02;

const CANVAS = 'canvas[data-cinema="title"]', STILL = 'img[data-art="bg/title"]:not([data-breathes] *)';
/** Only the one is seen: no words, no dusk, no other picture. */
const only = (what: string): string => `* { visibility: hidden !important; } ${what} { visibility: visible !important; opacity: 1 !important; }`;

async function shotOf(p: Page, what: string, as: { readonly type: "png" } | { readonly type: "jpeg"; readonly quality: number }): Promise<Buffer> {
  const style = await p.addStyleTag({ content: only(what) });
  const shot = await p.screenshot({ ...as, animations: "disabled" });
  await style.evaluate((e) => (e as Element).remove());
  return shot;
}

async function small(p: Page): Promise<void> {
  const rows = await p.evaluate(
    async ({ src, wide, high }) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height }).getContext("2d")!;
      c.drawImage(img, 0, 0);
      // Each point is the mean of all it stands for: drawn down in one go most of them count for nothing, and halved again and again it is softer than it need be.
      const mean = (x: number, y: number): string => {
        const [left, top] = [Math.round((x * img.width) / wide), Math.round((y * img.height) / high)];
        const { data } = c.getImageData(left, top, Math.round(((x + 1) * img.width) / wide) - left, Math.round(((y + 1) * img.height) / high) - top);
        return [0, 1, 2].map((k) => { let sum = 0; for (let i = k; i < data.length; i += 4) sum += data[i]!; return Math.round((sum * 4) / data.length / 17).toString(16); }).join("");
      };
      return Array.from({ length: high }, (_, y) => Array.from({ length: wide }, (_, x) => mean(x, y)).join(""));
    },
    { src: `data:image/jpeg;base64,${readFileSync(FILE).toString("base64")}`, wide: SMALL.wide, high: SMALL.high },
  );
  writeFileSync(SMALL.file, `// Written by art/title-hall.ts from title-hall.jpg: the picture ${SMALL.wide} points by ${SMALL.high}, a row a line, three hex digits a point.\nexport const TITLE_SMALL: readonly string[] = [\n${rows.map((r) => `  "${r}",\n`).join("")}];\n`);
}

/** How far two photographs of one window are from each other: on the whole, and the share of points far off. */
const apart = (p: Page, a: Buffer, b: Buffer): Promise<{ readonly mean: number; readonly far: number }> =>
  p.evaluate(
    async ({ pictures, FAR }) => {
      const [x, y] = await Promise.all(
        pictures.map(async (src) => {
          const img = new Image();
          img.src = src;
          await img.decode();
          const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height }).getContext("2d")!;
          c.drawImage(img, 0, 0);
          return c.getImageData(0, 0, img.width, img.height).data;
        }),
      );
      let sum = 0, far = 0;
      for (let i = 0; i < x!.length; i += 4) {
        const d = Math.max(...[0, 1, 2].map((k) => Math.abs(x![i + k]! - y![i + k]!)));
        sum += d;
        if (d > FAR) far++;
      }
      return { mean: (sum * 4) / x!.length, far: (far * 4) / x!.length };
    },
    { pictures: [a, b].map((s) => `data:image/png;base64,${s.toString("base64")}`), FAR },
  );

const { values: o } = parseArgs({ options: { take: { type: "boolean", default: false }, small: { type: "boolean", default: false }, dist: { type: "string" } } });
const browser = await launch();
if (o.small) {
  await small(await browser.newPage());
  await browser.close();
  process.exit();
}
const server = await serve(Number(process.env["YARD_GFX_PORT"] ?? 4839), o.dist ?? whereOf("beast", false).dist);
try {
  const open = async (viewport: { readonly width: number; readonly height: number }): Promise<Page> => {
    const p = await browser.newPage({ viewport });
    await p.goto(new URL(FROZEN_PAGE, server.url).href);
    await p.locator(CANVAS).waitFor({ timeout: 120_000 });
    await p.locator(`${STILL}:not([data-art-coming])`).waitFor({ timeout: 120_000 });
    return p;
  };
  if (o.take) {
    const p = await open(TAKEN);
    // The page has a widest it goes to, and the picture goes past it: the canvas alone, as large as the window.
    await p.locator(CANVAS).evaluate((c) => {
      document.body.append(c);
      Object.assign((c as HTMLElement).style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", zIndex: "9999" });
    });
    await p.waitForTimeout(3000);
    let quality = 90;
    let shot = await shotOf(p, CANVAS, { type: "jpeg", quality });
    while (shot.length > MOST && quality > 40) shot = await shotOf(p, CANVAS, { type: "jpeg", quality: (quality -= 5) });
    writeFileSync(FILE, shot);
    await small(p);
    console.log(`${FILE}: ${TAKEN.width} by ${TAKEN.height}, ${Math.round(shot.length / 1000)} KB at quality ${quality}. Build again, and run this without --take.`);
    await p.close();
  } else {
    const kept = mkdtempSync(join(tmpdir(), "title-hall-"));
    console.log(`${Math.round(statSync(FILE).size / 1000)} KB; the photographs are in ${kept}`);
    for (const size of HELD) {
      const p = await open(size);
      const [drawn, still] = [await shotOf(p, CANVAS, { type: "png" }), await shotOf(p, STILL, { type: "png" })];
      const name = `${size.width}x${size.height}`;
      writeFileSync(join(kept, `${name}-drawn.png`), drawn);
      writeFileSync(join(kept, `${name}-still.png`), still);
      const { mean, far } = await apart(p, drawn, still);
      const holds = mean <= MEAN && far <= SHARE;
      console.log(`${name}: ${mean.toFixed(1)} of 255 apart, ${(far * 100).toFixed(2)}% of it far off: ${holds ? "one lies on the other" : "NO LONGER THE SAME PICTURE, take it again (--take)"}`);
      if (!holds) process.exitCode = 1;
      await p.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}
