// One nearest-sampled sheet per fight. Put the projected room, poses and
// solid marks into the sheet as needed. Each instance addresses its own
// rectangle. The first covers the entire viewport, even during a resize.
export type Stamp = (image: HTMLCanvasElement, x: number, y: number, w: number, h: number, alpha?: number) => void;

const SIDE = 512;
const CAPACITY = 64;
const STRIDE = 9;

// Rows of variable-height tiles. A full sheet must be drawn before starting
// a new one. This bounds texture memory even while dragging a window.
export class Sheet {
  private x = 0;
  private y = 0;
  private bottom = 0;
  private placed = new WeakMap<object, readonly [number, number]>();

  clear() {
    this.x = this.y = this.bottom = 0;
    this.placed = new WeakMap();
  }

  locate(tile: { width: number; height: number }, upload: (x: number, y: number) => void): readonly [number, number] | null {
    const hit = this.placed.get(tile);
    if (hit) return hit;
    const { width, height } = tile;
    if (width > SIDE || height > SIDE) return null;
    if (this.x + width > SIDE) {
      this.x = 0;
      this.y = this.bottom;
    }
    if (this.y + height > SIDE) return null;
    const at = [this.x, this.y] as const;
    upload(...at);
    this.placed.set(tile, at);
    this.x += width;
    this.bottom = Math.max(this.bottom, this.y + height);
    return at;
  }
}

// A panoramic window can exceed the texture width. Cut only at whole
// texels and map adjacent tile boundaries to the same destination point.
// Uploading the next tile uses the normal flush-before-reuse path.
export function partitions(width: number, height: number) {
  const parts = [];
  for (let y=0; y<height; y+=SIDE) for (let x=0; x<width; x+=SIDE)
    parts.push({ x, y, width: Math.min(SIDE,width-x), height: Math.min(SIDE,height-y) });
  return parts;
}

const divided = new WeakMap<HTMLCanvasElement, ReturnType<typeof split>>();
function split(image: HTMLCanvasElement) {
  return partitions(image.width,image.height).map(({x,y,width,height}) => {
    const canvas=document.createElement("canvas");
    canvas.width=width;
    canvas.height=height;
    canvas.getContext("2d", { willReadFrequently: true })!.drawImage(image,x,y,width,height,0,0,width,height);
    return {x,y,canvas};
  });
}

const vertex = `#version 300 es
layout(location=0) in vec4 box;
layout(location=1) in vec4 tile;
layout(location=2) in float alpha;
uniform vec2 viewport;
out vec2 local;
flat out vec4 region;
flat out float opacity;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 p = (box.xy + corner * box.zw) / viewport;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
  local = corner * tile.zw;
  region = tile;
  opacity = alpha;
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D sheet;
in vec2 local;
flat in vec4 region;
flat in float opacity;
out vec4 pixel;
void main() {
  // Round in local space so a different packing order cannot change
  // the choice at a texel boundary.
  ivec2 at = ivec2(clamp(floor(local + 0.0001), vec2(0), region.zw - 1.0));
  vec4 ink = texelFetch(sheet, ivec2(region.xy) + at, 0);
  pixel = vec4(ink.rgb, ink.a * opacity);
}`;

export function batch(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "Cannot link the stage program");
  gl.useProgram(program);
  const viewport = gl.getUniformLocation(program, "viewport");
  gl.disable(gl.DITHER);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const sheet = new Sheet();
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, SIDE, SIDE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

  const data = new Float32Array(CAPACITY * STRIDE);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i === 2 ? 1 : 4, gl.FLOAT, false, STRIDE * 4, i * 16);
    gl.vertexAttribDivisor(i, 1);
  }

  let n = 0;
  function begin(w: number, h: number) {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(viewport, w, h);
    n = 0;
  }
  function flush() {
    if (!n) return;
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, STRIDE * n);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    n = 0;
  }
  const stamp: Stamp = (image, x, y, w, h, alpha = 1) => {
    if (image.width > SIDE || image.height > SIDE) {
      const tiles = divided.get(image) ?? split(image);
      divided.set(image,tiles);
      const sx=w/image.width, sy=h/image.height;
      for (const tile of tiles) {
        stamp(tile.canvas,x+tile.x*sx,y+tile.y*sy,tile.canvas.width*sx,tile.canvas.height*sy,alpha);
      }
      return;
    }
    if (n === CAPACITY) flush();
    const upload = (u: number, v: number) => gl.texSubImage2D(gl.TEXTURE_2D, 0, u, v, gl.RGBA, gl.UNSIGNED_BYTE, image);
    let at = sheet.locate(image, upload);
    if (!at) {
      flush();
      sheet.clear();
      at = sheet.locate(image, upload)!;
    }
    data.set([x, y, w, h, ...at, image.width, image.height, alpha], n++ * STRIDE);
  };
  function dispose() {
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  }
  return { begin, stamp, flush, dispose };
}
