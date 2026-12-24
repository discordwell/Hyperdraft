// A canvas for the skin's tests in Node, which has none: every drawing call is taken and dropped, and every colour a
// fill, a stroke or a gradient is given is kept, so a test can ask what a place paints. `install` puts it (and Path2D)
// where the skin's paint.ts looks for them.

/** A colour as `#rrggbb`, its alpha dropped. */
export const bare = (colour: string): string => colour.slice(0, 7).toLowerCase();

/** Makes `document.createElement('canvas')` and `Path2D` answer in Node; returns the set every colour painted joins. */
export function install(): Set<string> {
  const painted = new Set<string>();
  const keep = (v: unknown) => {
    if (typeof v === "string" && v.startsWith("#")) painted.add(bare(v));
  };
  const gradient = { addColorStop: (_: number, colour: string) => keep(colour) };
  const pen = (canvas: { width: number; height: number }) => {
    const state: Record<string | symbol, unknown> = { canvas };
    return new Proxy(state, {
      get(target, key) {
        if (key in target) return target[key];
        if (key === "createLinearGradient" || key === "createRadialGradient") return () => gradient;
        if (key === "getImageData") return () => ({ data: new Uint8ClampedArray(4) });
        return () => undefined;
      },
      set(target, key, value) {
        if (key === "fillStyle" || key === "strokeStyle") keep(value);
        target[key] = value;
        return true;
      },
    });
  };
  const g = globalThis as Record<string, unknown>;
  g["document"] = {
    createElement: () => {
      const el = { width: 0, height: 0, getContext: (): unknown => context };
      const context = pen(el);
      return el;
    },
  };
  g["Path2D"] = class {
    lineTo(): void {}
    moveTo(): void {}
    closePath(): void {}
  };
  return painted;
}
