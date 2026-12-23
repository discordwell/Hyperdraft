// A container is painted as a long one. In her cubicles short ones stand, of the same make: the middle is taken out of the picture, so that its posts and its ribs stay as they are and nothing is pressed together (asked for so, 2026-12-23).

const made = new Map<string, HTMLCanvasElement>();
/** This picture as a container of that shape (`ratio`: how high for its width). One that is as long as it is painted is the picture itself. */
export function shortened(im: HTMLImageElement, ratio: number): HTMLImageElement | HTMLCanvasElement {
  const w = im.naturalWidth, h = im.naturalHeight, half = Math.round(h / ratio / 2); if (2 * half > 0.94 * w) return im;
  const key = `${half} ${im.src}`, had = made.get(key); if (had !== undefined) return had;
  const c = document.createElement("canvas"), g = c.getContext("2d") as CanvasRenderingContext2D; c.width = 2 * half; c.height = h;
  g.drawImage(im, 0, 0, half, h, 0, 0, half, h); g.drawImage(im, w - half, 0, half, h, half, 0, half, h); made.set(key, c); return c;
}
