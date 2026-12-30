// The greys of a city (greys.ts) on what the page draws and paints of it.

import { useEffect, useState } from "react";
import { hasTone, regrey } from "./greys.ts";
export { groundOf, hasTone } from "./greys.ts";

/** The canvases that have been painted anew and have not got their city's greys yet: twice over the same picture would be too much of them. */
export const repainted = new WeakSet<HTMLCanvasElement>();
/** Gives what is on a canvas the greys of a city. */
export function tone(canvas: HTMLCanvasElement, city: string | undefined, room = false): void {
  const to = canvas.getContext("2d");
  if (!hasTone(city) || to === null || canvas.width === 0 || canvas.height === 0) return;
  const picture = to.getImageData(0, 0, canvas.width, canvas.height);
  if (regrey(picture.data, city, room)) to.putImageData(picture, 0, 0);
}

const done = new Map<string, string>();
/** A painting in the greys of a city: undefined until it is there, and the painting itself where the city has none of its own. */
export function useTone(src: string | undefined, city: string | undefined, room = false): string | undefined {
  const key = src !== undefined && hasTone(city) ? `${city} ${room} ${src}` : null, [, came] = useState(0);
  useEffect(() => {
    if (key === null || done.has(key)) return;
    let wanted = true;
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [image.naturalWidth, image.naturalHeight];
      canvas.getContext("2d")!.drawImage(image, 0, 0);
      tone(canvas, city, room);
      done.set(key, canvas.toDataURL());
      if (wanted) came((n) => n + 1);
    };
    image.src = src!;
    return () => void (wanted = false);
  }, [key]);
  return key === null ? src : done.get(key);
}
