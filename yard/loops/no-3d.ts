// A page's 3D on a machine with no graphics card. There a browser draws WebGL on the processor: one frame of Student
// Driver's title took four seconds, and no press on it ever landed. What the browser run asks of a page (does it load, take
// what it offers, go on and end) needs none of the picture, so there the page is given a WebGL that takes every call and
// draws nothing. The page's own code runs as it is.

import { existsSync } from "node:fs";
import type { Browser, Page } from "./whole.ts";

/** On Linux a graphics card is a device here. */
const noCard = (): boolean => process.platform === "linux" && !existsSync("/dev/dri");

/**
 * Whether this browser draws WebGL on the processor, or not at all. One that names a renderer in software does. A card's
 * name says nothing sure, for a Chrome that named an Intel card drew on the processor all the same, and there the time of
 * one drawing tells: a square of 512 px with 256 steps for each point takes a processor of eight cores 20 to 150 ms and a
 * laptop's card a few (2026-12-23). A quiet machine with no card at all was quicker than that now and then, and its runs, their 3D drawn in
 * earnest, took two to six times as long or ended at their limit (2026-12-26): so the card itself is looked for first, where that can be done.
 */
export async function drawsSlowly(browser: Browser): Promise<boolean> {
  if (noCard()) return true;
  const page = await browser.newPage();
  try {
    const ms = await page.evaluate(() => {
      const canvas = Object.assign(document.createElement("canvas"), { width: 512, height: 512 });
      const gl = canvas.getContext("webgl");
      if (gl === null) return Infinity;
      const named = gl.getExtension("WEBGL_debug_renderer_info");
      if (named !== null && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(named.UNMASKED_RENDERER_WEBGL)))) return Infinity;
      const program = gl.createProgram();
      for (const [kind, source] of [
        [gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0, 1); }"],
        [gl.FRAGMENT_SHADER, "precision highp float; void main() { vec2 v = gl_FragCoord.xy * .01; for (int i = 0; i < 256; i++) v = fract(v * v.yx + vec2(.37, .71)); gl_FragColor = vec4(v, 0, 1); }"],
      ] as const) {
        const shader = gl.createShader(kind)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.bindAttribLocation(program, 0, "p");
      gl.linkProgram(program);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      // The first makes the program ready; of the others the quickest, for the machine may be busy. Reading a point waits for the drawing.
      const took = [0, 1, 2, 3].map(() => {
        const from = performance.now();
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        return performance.now() - from;
      });
      return Math.min(...took.slice(1));
    });
    return ms > SLOW_MS;
  } finally {
    await page.close();
  }
}
/** Between a laptop's card and a processor. */
const SLOW_MS = 30;

/** Put in the page before its own code (`addInitScript`), so it stands alone: it names nothing of this file. */
export function no3d(): void {
  const answers: Readonly<Record<string, (...a: number[]) => unknown>> = {
    getError: () => 0,
    isContextLost: () => false,
    getSupportedExtensions: () => [],
    getExtension: () => null,
    getContextAttributes: () => ({ alpha: true, antialias: false, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "default", failIfMajorPerformanceCaveat: false, desynchronized: false }),
    getShaderPrecisionFormat: () => ({ rangeMin: 127, rangeMax: 127, precision: 23 }),
    checkFramebufferStatus: () => WebGLRenderingContext.FRAMEBUFFER_COMPLETE,
    getShaderParameter: () => true,
    getShaderInfoLog: () => "",
    getProgramInfoLog: () => "",
    getAttribLocation: () => 0,
    getUniformLocation: () => ({}),
    getUniformBlockIndex: () => 0,
    clientWaitSync: () => WebGL2RenderingContext.ALREADY_SIGNALED,
    getProgramParameter: (_program, what) => (what === WebGLRenderingContext.ACTIVE_UNIFORMS || what === WebGLRenderingContext.ACTIVE_ATTRIBUTES ? 0 : true),
    getParameter: (what) => {
      if (what === WebGLRenderingContext.VERSION) return "WebGL 2.0";
      if (what === WebGLRenderingContext.SHADING_LANGUAGE_VERSION) return "WebGL GLSL ES 3.00";
      if (what === WebGLRenderingContext.RENDERER || what === WebGLRenderingContext.VENDOR) return "none";
      if (what === WebGLRenderingContext.VIEWPORT || what === WebGLRenderingContext.SCISSOR_BOX) return new Int32Array(4);
      return 4096;
    },
  };
  const real = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, kind: string, o?: unknown) => unknown;
  const made = new WeakMap<HTMLCanvasElement, unknown>();
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, o?: unknown): unknown {
    if (!/^(?:experimental-)?webgl2?$/.test(kind)) return real.call(this, kind, o);
    const before = made.get(this);
    if (before !== undefined) return before;
    const proto = kind.endsWith("2") ? WebGL2RenderingContext.prototype : WebGLRenderingContext.prototype;
    const numbers = proto.constructor as unknown as Readonly<Record<string, unknown>>;
    const own: Record<string | symbol, unknown> = { canvas: this };
    const gl = new Proxy(Object.create(proto) as object, {
      get: (_t, name) => {
        if (name === "drawingBufferWidth") return this.width;
        if (name === "drawingBufferHeight") return this.height;
        if (name in own) return own[name];
        if (typeof name !== "string") return undefined;
        if (/^[A-Z][A-Z0-9_]*$/.test(name)) return numbers[name];
        if (!(name in proto)) return undefined;
        return (own[name] = answers[name] ?? (/^(?:create|fenceSync)/.test(name) ? () => ({}) : /^is[A-Z]/.test(name) ? () => true : () => null));
      },
      set: (_t, name, v) => ((own[name] = v), true),
    });
    made.set(this, gl);
    return gl;
  } as typeof HTMLCanvasElement.prototype.getContext;
}

type Asked = { __draws?: boolean };

/**
 * For a page whose 3D is made in earnest on a machine that draws it by the processor: nothing is drawn but while a picture of
 * the page is taken (`pictureOf`). What is made for it, and whatever throws there, is as it is with a card. Put in like `no3d`.
 */
export function drawsWhenAsked(): void {
  const w = globalThis as Asked;
  for (const proto of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype] as unknown as Record<string, unknown>[])
    for (const name of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced", "drawRangeElements"]) {
      const real = proto[name] as ((...a: unknown[]) => void) | undefined;
      if (real === undefined) continue;
      proto[name] = function (this: unknown, ...a: unknown[]): void {
        if (w.__draws === true) real.apply(this, a);
      };
    }
}

/** A picture of the page with its 3D, whether or not that is drawn all the time. */
export async function pictureOf(page: Page, path: string): Promise<void> {
  const draws = (on: boolean) => page.evaluate((v) => void ((globalThis as Asked).__draws = v), on);
  await draws(true);
  try {
    // The frame it is asked in was begun without it.
    await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    await page.screenshot({ path, timeout: 90_000 });
  } finally {
    await draws(false);
  }
}
