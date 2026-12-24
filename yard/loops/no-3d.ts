// A page's 3D on a machine with no graphics card. There a browser draws WebGL on the processor: one frame of Student
// Driver's title took four seconds, and no press on it ever landed. What the browser run asks of a page (does it load, take
// what it offers, go on and end) needs none of the picture, so there the page is given a WebGL that takes every call and
// draws nothing. The page's own code runs as it is.

import type { Browser } from "./whole.ts";

/** Whether this browser draws WebGL on the processor, or not at all. */
export async function drawsSlowly(browser: Browser): Promise<boolean> {
  const page = await browser.newPage();
  try {
    return await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl");
      if (gl === null) return true;
      const names = gl.getExtension("WEBGL_debug_renderer_info");
      const by = String(gl.getParameter(names === null ? gl.RENDERER : names.UNMASKED_RENDERER_WEBGL));
      return /swiftshader|llvmpipe|software|basic render/i.test(by);
    });
  } finally {
    await page.close();
  }
}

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
