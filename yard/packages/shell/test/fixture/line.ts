// The browser's line, by hand, for tests of pictures that do not come: every address asked for over it is kept with its
// time, and while it is down nothing comes but what an address holds itself. A picture that comes is `PICTURE` px across,
// a drawing made in code as the page draws one that says no size, so a test can tell which of the two it is given.

import { vi } from "vitest";

/** How long a picture takes to come, or not to. */
export const COMES_MS = 10;
/** How wide and tall a picture that comes is, in its own px. */
export const PICTURE = 64;

const held = (url: string): boolean => url.startsWith("data:");

/** Lays the line: `Image`, a canvas, and the window's word that the line is back. With fake timers; `vi.unstubAllGlobals` takes it up. */
export function layLine() {
  const from = Date.now();
  const page = new EventTarget();
  const line = {
    /** The files asked for, in order, and when each was, in ms since the line was laid. */
    asked: [] as { readonly url: string; readonly at: number }[],
    down: false,
    /** The browser says the line is back. */
    online: (): void => void page.dispatchEvent(new Event("online")),
  };

  class Picture {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    naturalWidth = 0;
    naturalHeight = 0;
    isConnected = true;
    private here: Promise<boolean> = Promise.resolve(false);
    private url = "";
    get width(): number {
      return this.naturalWidth;
    }
    get height(): number {
      return this.naturalHeight;
    }
    get src(): string {
      return this.url;
    }
    set src(url: string) {
      this.url = url;
      if (!held(url)) line.asked.push({ url, at: Date.now() - from });
      const lost = line.down && !held(url);
      this.here = new Promise((come) => {
        setTimeout(() => {
          if (!lost && !held(url)) this.naturalWidth = this.naturalHeight = PICTURE;
          come(!lost);
          if (lost) this.onerror?.();
          else this.onload?.();
        }, COMES_MS);
      });
    }
    /** As a browser's: kept once the picture is here, refused where it did not come. */
    decode(): Promise<void> {
      return this.here.then((came) => {
        if (!came) throw new Error("the picture did not come");
      });
    }
  }

  /** A canvas every pixel of which is drawn on. */
  const pixels = (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h).fill(255) });
  const flat = new Proxy<Record<string, unknown>>({ createImageData: pixels, getImageData: (_x: number, _y: number, w: number, h: number) => pixels(w, h) }, { get: (own, name) => own[name as string] ?? (() => {}) });
  class Canvas extends EventTarget {
    width = 10;
    height = 10;
    style = {};
    getContext = (kind: string) => (kind === "2d" ? flat : null);
  }

  vi.stubGlobal("Image", Picture);
  vi.stubGlobal("HTMLImageElement", Picture);
  vi.stubGlobal("HTMLCanvasElement", Canvas);
  vi.stubGlobal("document", Object.assign(new EventTarget(), { images: [], querySelector: () => null, createElement: () => new Canvas() }));
  vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
  vi.stubGlobal("removeEventListener", page.removeEventListener.bind(page));
  return line;
}
