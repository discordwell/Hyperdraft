/**
 * A canvas that draws nothing, for the look's run-time textures: the rigs are built in Node, where there is no page.
 * Every drawing call is a no-op; a read of pixels gives a clear image of the size asked.
 */
export function blankCanvas(): unknown {
  const canvas = { width: 1, height: 1, style: {}, getContext: () => ctx, toDataURL: () => "data:," };
  const image = (w: number, h: number): unknown => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) });
  const made: Record<string, unknown> = {
    canvas,
    getImageData: (_x: number, _y: number, w: number, h: number) => image(w, h),
    createImageData: (w: number, h: number) => image(w, h),
    measureText: () => ({ width: 0 }),
  };
  const ctx: unknown = new Proxy(made, {
    get: (t, k: string) => (k in t ? t[k] : (t[k] = /^create/.test(k) ? () => ({ addColorStop: () => undefined }) : () => undefined)),
    set: () => true,
  });
  return canvas;
}
