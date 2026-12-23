// A page of the game in Chrome whose time stands still until it is moved (held.ts), and a hand on it: a mouse at a desk or
// a finger on a phone. A film is taken a frame at a time: the hand moves, a sixtieth of a second passes, twice, and the
// picture is taken.

import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import type { Drawing, Held, Started, Status } from "./held.ts";
import { holdTime } from "./held.ts";

export type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type CDP = Awaited<ReturnType<ReturnType<Page["context"]>["newCDPSession"]>>;
type InPage = { readonly __film: Held; readonly __yard: ShellHooks };
export type Point = { readonly x: number; readonly y: number };

export type View = "desk" | "phone";
export const VIEWS: { readonly [V in View]: { readonly w: number; readonly h: number; readonly scale: number } } = {
  desk: { w: 1728, h: 934, scale: 1 },
  phone: { w: 844, h: 390, scale: 2 },
};

/** The page's own frame, and a film's: two of them. */
export const TICK = 1000 / 60;
export const FRAME = TICK * 2;

const KINDS: Readonly<Record<string, string>> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".webm": "audio/webm", ".m4a": "audio/mp4", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };

/** Serves a built page's folder on a port of the machine's choosing. */
export async function serve(dir: string): Promise<{ readonly url: string; readonly stop: () => void }> {
  const server = createServer((q, a) => {
    const at = join(dir, normalize(decodeURIComponent(new URL(q.url ?? "/", "http://x").pathname)));
    if (!at.startsWith(dir) || !existsSync(at) || !statSync(at).isFile()) return void a.writeHead(404).end();
    a.writeHead(200, { "content-type": KINDS[extname(at)] ?? "application/octet-stream" });
    createReadStream(at).pipe(a);
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const { port } = server.address() as { port: number };
  return { url: `http://127.0.0.1:${port}/index.html`, stop: () => server.close() };
}

// Each frame whole before it is shown: every picture read, every part drawn at the size it stands at.
const WHOLE = ["--hide-scrollbars", "--disable-checker-imaging", "--run-all-compositor-stages-before-draw", "--disable-threaded-animation", "--disable-partial-raster"];
const channel = "chrome";

/**
 * Chrome drawing with the processor alone, so that a picture is the same on every machine; `gpu` draws with the machine's
 * card. The stage is drawn by Mesa where the machine has it, in a quarter of the time Chrome's own drawer takes.
 */
export async function openBrowser(gpu: boolean): Promise<Browser> {
  if (gpu) return launch(WHOLE, { channel });
  const alone = [...WHOLE, "--disable-gpu-compositing", "--use-gl=angle"];
  if (process.platform === "linux") {
    const env = { ...process.env, LIBGL_ALWAYS_SOFTWARE: "1", GALLIUM_DRIVER: "llvmpipe" } as Record<string, string>;
    const mesa = await launch([...alone, "--use-angle=gl-egl", "--ignore-gpu-blocklist"], { channel, env });
    const page = await mesa.newPage();
    const draws = await page.evaluate(() => document.createElement("canvas").getContext("webgl2") !== null);
    await page.close();
    if (draws) return mesa;
    await mesa.close();
  }
  return launch([...alone, "--use-angle=swiftshader", "--enable-unsafe-swiftshader"], { channel });
}

/** What the page was at a tick: its own word on itself, and whether it takes a press now. */
export type Now = Status & { readonly busy: boolean; readonly moving: boolean; readonly heard: readonly Heard[] };
/** A sound the page asked for, and what became of it (page.ts `SoundLog`). `start` is there where it sounded. */
export type Heard = { readonly sound: string; readonly outcome: string; readonly start: Started | null };

export class Camera {
  readonly view: View;
  readonly errors: string[] = [];
  private readonly page: Page;
  private readonly cdp: CDP;
  private readonly inFlight = new Set<unknown>();
  hand: { x: number; y: number; down: boolean };

  private constructor(page: Page, cdp: CDP, view: View) {
    [this.page, this.cdp, this.view] = [page, cdp, view];
    this.hand = { x: VIEWS[view].w * 0.5, y: VIEWS[view].h - 6, down: false };
    page.on("request", (r) => this.inFlight.add(r));
    page.on("requestfinished", (r) => this.inFlight.delete(r));
    page.on("requestfailed", (r) => this.inFlight.delete(r));
    page.on("pageerror", (e) => this.errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && this.errors.push(m.text()));
  }

  /** Opens the page with its time held from the first moment. `kept`: what this device holds already. */
  static async open(browser: Browser, url: string, view: View, o: { readonly seed: number; readonly kept?: Readonly<Record<string, string>> }): Promise<Camera> {
    const { w, h, scale } = VIEWS[view];
    const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, serviceWorkers: "block", ...(view === "phone" ? { hasTouch: true, isMobile: true } : {}) });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Animation.enable");
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
    // A picture taken over this line is of the size this line was told, whatever the page's own is.
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: scale, mobile: view === "phone", screenWidth: w, screenHeight: h });
    await page.addInitScript(holdTime, { epoch: Date.UTC(2026, 0, 1, 12), soundSeconds: 240 });
    await page.addInitScript((kept) => void Object.entries(kept).forEach(([k, v]) => localStorage.getItem(k) ?? localStorage.setItem(k, v)), o.kept ?? {});
    const cam = new Camera(page, cdp, view);
    const at = new URL(url);
    at.searchParams.set("hooks", "1");
    at.searchParams.set("seed", String(o.seed));
    if (process.env["FILM_MOTION"]) at.searchParams.set("motion", process.env["FILM_MOTION"]);
    await page.goto(at.href, { waitUntil: "load" });
    // Every script of the page fetched and read now, none run: one that came as it was wanted took a time of its own to be
    // read, and whatever waited for it began a frame sooner or later from one film to the next.
    await page.evaluate(async () => {
      const seen = new Set([...document.querySelectorAll<HTMLScriptElement>("script[src]")].map((e) => e.src));
      for (const url of seen) for (const m of (await (await fetch(url)).text()).matchAll(/["'`]\.\/((?:assets\/)?[\w.-]+\.js)["'`]/g)) seen.add(new URL(m[1]!, url).href);
      await Promise.all(
        [...seen].map((href) => {
          const link = Object.assign(document.createElement("link"), { rel: "modulepreload", href });
          const come = new Promise((r) => ["load", "error"].forEach((e) => link.addEventListener(e, r)));
          document.head.append(link);
          return come;
        }),
      );
    });
    await cam.still();
    return cam;
  }

  close = (): Promise<void> => this.page.context().close();

  /** Waits, no time passing, until no file is on its way and the page has done what it had to do with them. */
  private async still(): Promise<void> {
    for (;;) {
      await this.page.evaluate(() => (window as unknown as InPage).__film.quiet());
      if (this.inFlight.size === 0) return;
      while (this.inFlight.size > 0) await new Promise((r) => setTimeout(r, 5));
    }
  }

  /** Lets `ms` of the page's time pass. */
  async tick(ms: number = TICK, drawing: Drawing = "whole"): Promise<Now> {
    const now = await this.page.evaluate(async ([by, all]): Promise<Now> => {
      const { __film: film, __yard: yard } = window as unknown as Partial<InPage>;
      const s = await film!.tick(by, all);
      const starts = [...s.started].filter((x) => !x.loop);
      const heard = (yard?.audio()?.log ?? []).map((l): Heard => ({ sound: l.sound, outcome: l.outcome, start: l.outcome === "played" ? (starts.shift() ?? null) : null }));
      return { ...s, busy: yard === undefined || !yard.idle(), moving: yard?.stage()?.moving ?? false, heard };
    }, [ms, drawing] as const);
    if (this.inFlight.size > 0) await this.still();
    return now;
  }

  /** Does something in the page that waits on the page's time, letting time pass until it has done. */
  async through<T, A>(what: (yard: ShellHooks, arg: A) => Promise<T> | T, arg: A): Promise<T> {
    await this.page.evaluate(
      ([f, a]) => {
        const w = window as unknown as Record<string, unknown>;
        w["__done"] = null;
        const run = async (): Promise<unknown> => (new Function(`return (${f as string})`)() as (y: unknown, x: unknown) => unknown)(w["__yard"], a);
        run().then(
          (v) => (w["__done"] = { v }),
          (e: unknown) => (w["__done"] = { e: String((e as Error).stack ?? e) }),
        );
      },
      [what.toString(), arg] as const,
    );
    // Ten ms at a time: a page that looks again every ten ms finds what it waits for at the same look every time.
    for (let i = 0; i < 6000; i++) {
      await this.still();
      const done = await this.page.evaluate(() => (window as unknown as { __done: { v?: unknown; e?: string } | null }).__done);
      if (done?.e !== undefined) throw new Error(done.e);
      if (done !== null) return done.v as T;
      await this.tick(10, i % 10 === 9 ? "whole" : "none");
    }
    throw new Error("the page never finished what it was asked");
  }

  /** Everything the page has to say of itself, at once. */
  ask = <T, A>(f: (a: A) => T, a: A): Promise<T> => this.page.evaluate(f as never, a as never) as Promise<T>;

  /** What a moment can name on the page as it stands: each control, card, place to drop on and thing with a page of its own. */
  names = (): Promise<string> =>
    this.ask(() => {
      const say = (e: Element, k: string): string | null => {
        const r = e.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return null;
        const words = (e.getAttribute("aria-label") ?? e.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
        return `[${k}="${e.getAttribute(k)}"]  ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}  ${words}`;
      };
      const keys = ["data-region", "data-control", "data-action-key", "data-card-uid", "data-drop", "data-stop", "data-term", "data-aim", "data-lever-grip"];
      return keys.flatMap((k) => [...new Set([...document.querySelectorAll(`[${k}]`)].map((e) => say(e, k)))].filter((x) => x !== null)).join("\n");
    }, null);

  begin = (): Promise<void> => this.ask(() => (window as unknown as InPage).__film.begin(), null);
  heard = (from: number, ms: number): Promise<string | null> => this.page.evaluate(([f, n]) => (window as unknown as InPage).__film.heard(f!, n!), [from, ms]);

  async picture(): Promise<Buffer> {
    const { data } = await this.cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true });
    return Buffer.from(data, "base64");
  }

  // ---- the hand
  async moveTo(p: Point): Promise<void> {
    Object.assign(this.hand, p);
    if (this.view === "desk") await this.page.mouse.move(p.x, p.y);
    else if (this.hand.down) await this.cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [p] });
  }
  async down(button: "left" | "right" = "left"): Promise<void> {
    this.hand.down = true;
    if (this.view === "desk") await this.page.mouse.down({ button });
    else await this.cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: this.hand.x, y: this.hand.y }] });
  }
  async up(button: "left" | "right" = "left"): Promise<void> {
    this.hand.down = false;
    if (this.view === "desk") await this.page.mouse.up({ button });
    else await this.cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  }
  key = (k: string): Promise<void> => this.page.keyboard.press(k);
}
