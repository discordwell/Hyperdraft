// What an arm of hers grows out of: her own drawn picture, seen small. Whatever body stands there, its colour where the arm leaves it, and where it is skin.
import type { Reach, Spot } from "../client/fight/arms-types.ts";
import type { GL } from "./gl.ts";

type Box = readonly [left: number, top: number, width: number, height: number];
type Light = readonly [r: number, g: number, b: number];
/** A picture of her on its way back from the graphics card. */
type Coming = { readonly done: WebGLSync; readonly w: number; readonly h: number; readonly box: Box; readonly key: string; readonly roots: readonly Spot[] };
/** One dot of the small picture is this many pixels of the page. */
const COARSE = 4;
const straight = (v: number): number => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };

export class Ground {
  /** The small picture, and where on the arms' canvas it lies. No width: she has not been seen yet. */
  there: WebGLTexture; box: Box = [0, 0, 0, 0];
  /** How often she has been seen. */
  seen = 0;
  /** What she is drawn on. */
  her: () => HTMLCanvasElement | null = () => null;
  private next: WebGLTexture; private coming: Coming | null = null; private small: { readonly dots: Uint8Array; readonly w: number; readonly h: number } | null = null;
  private key = ""; private roots: readonly Spot[] = []; private asked = -9; private waits = false; private readonly back: WebGLBuffer;
  private readonly gl: GL; private readonly arms: HTMLCanvasElement; private readonly page = document.createElement("canvas");
  constructor(gl: GL, arms: HTMLCanvasElement) {
    this.gl = gl; this.arms = arms; this.back = gl.createBuffer();
    const empty = (): WebGLTexture => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v); return t;
    };
    this.there = empty(); this.next = empty();
  }
  forget(): void { this.small = null; this.box = [0, 0, 0, 0]; this.key = ""; this.asked = -9; if (this.coming !== null) { this.gl.deleteSync(this.coming.done); this.coming = null; } }
  /** She is looked at when other hands come, when she has another size or has darkened, and when she has moved under them: about once a turn, and never twice in a second. */
  look(arms: readonly Reach[], now: number): void {
    if (this.coming !== null) { this.come(this.coming); return; }
    if (arms.length === 0 || this.waits || Math.abs(now - this.asked) < 1) return; const c = this.her(); if (c === null) return;
    const key = `${c.width} ${c.height} ${arms.map((a) => `${a.id} ${Math.round((a.tone ?? 0) * 50)}`).join()}`, roots = arms.map((a) => ({ x: a.root.x, y: a.root.y }));
    if (this.small !== null && key === this.key && arms.every((a, i) => { const was = this.roots[i] as Spot; return Math.hypot(a.root.x - was.x, a.root.y - was.y) < a.size * 0.4; })) return;
    this.asked = now; this.waits = true;
    // What she has drawn is there to be read only until the page shows it: after her own drawing, in the same frame.
    setTimeout(() => requestAnimationFrame(() => { this.waits = false; this.take(key, roots); }), 0);
  }
  /** Made small on the graphics card, and brought back from there without waiting for it. */
  private take(key: string, roots: readonly Spot[]): void {
    const c = this.her(), { gl, page } = this; if (c === null || c.width < 2 || gl.isContextLost()) return; const at = c.getBoundingClientRect(), on = this.arms.getBoundingClientRect(); if (at.width < 2 || on.width < 2) return;
    const w = Math.ceil(at.width / COARSE), h = Math.ceil(at.height / COARSE); page.width = w; page.height = h; const g = page.getContext("2d") as CanvasRenderingContext2D; g.imageSmoothingQuality = "medium"; g.drawImage(c, 0, 0, w, h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.next); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, page);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.next, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.back); gl.bufferData(gl.PIXEL_PACK_BUFFER, w * h * 4, gl.STREAM_READ); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f);
    const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (done === null) return; gl.flush(); this.coming = { done, w, h, box: [at.left - on.left, at.top - on.top, at.width, at.height], key, roots };
  }
  private come(c: Coming): void {
    const { gl } = this, how = gl.clientWaitSync(c.done, 0, 0); if (how === gl.TIMEOUT_EXPIRED) return; gl.deleteSync(c.done); this.coming = null; if (how === gl.WAIT_FAILED) return;
    const dots = new Uint8Array(c.w * c.h * 4); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.back); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, dots); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    // Where she had drawn nothing just then there is nothing to be seen, and what was seen before still holds.
    let any = 0; for (let i = 3; i < dots.length; i += 4) if (dots[i] === 255) any++; if (any < 40) return;
    [this.there, this.next] = [this.next, this.there]; this.small = { dots, w: c.w, h: c.h }; this.box = c.box; this.key = c.key; this.roots = c.roots; this.seen++;
  }
  /** Her skin round the place where an arm leaves her, as light: the middle of many places, so that a container or a hole beside it does not count. null: she is not seen there. */
  skin({ root, out, size }: Pick<Reach, "root" | "out" | "size">): Light | null {
    const s = this.small; if (s === null || out === undefined) return null; const [x0, y0, bw, bh] = this.box, all: { readonly l: number; readonly c: Light }[] = [];
    for (let i = -4; i <= 4; i++) for (let j = 1; j <= 7; j++) {
      const along = i * 0.34 * size, deep = j * 0.24 * size, x = Math.round(((root.x + out.y * along - out.x * deep - x0) / bw) * s.w), y = Math.round(((root.y - out.x * along - out.y * deep - y0) / bh) * s.h); if (x < 0 || y < 0 || x >= s.w || y >= s.h) continue;
      const o = (y * s.w + x) * 4; if ((s.dots[o + 3] as number) < 250) continue; const c = [straight(s.dots[o] as number), straight(s.dots[o + 1] as number), straight(s.dots[o + 2] as number)] as const; all.push({ l: c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15, c });
    }
    if (all.length < 8) return null; all.sort((a, b) => a.l - b.l);
    // The middle third by how light it is: no shine, no hole.
    const mid = all.slice(Math.floor(all.length / 3), Math.ceil((all.length * 2) / 3)), of = (k: 0 | 1 | 2): number => mid.reduce((n, q) => n + q.c[k], 0) / mid.length; return [of(0), of(1), of(2)];
  }
}
