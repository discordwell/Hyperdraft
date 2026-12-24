// A relic on her side of the page: the thing itself, cut to its outline and held down on the vellum by a few threads of its
// own colour. Where they go through the page, and their colour, are read once off the picture.

import type { ReactNode, SyntheticEvent } from "react";
import { useState } from "react";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { imageOf, isForeign } from "../stage/fetched.ts";

/** In hundredths of the thing's box: from inside its edge to the hole in the page beside it. */
type Thread = { readonly from: readonly [number, number]; readonly to: readonly [number, number] };
type Sewn = { readonly colour: string; readonly threads: readonly Thread[] };
const NONE: Sewn = { colour: "", threads: [] };

/** Px the picture is read at; how far a thread lies in over its edge and out beyond it, in hundredths; and the ways round where one is, none of them straight. */
const READ = 40, IN = 12, OUT = 10, WAYS = [-62, 24, 118, 205] as const;
const sewn = new Map<string, Sewn>();

function sew(img: HTMLImageElement, turn: number): Sewn {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
  if (g === null || img.naturalWidth === 0) return NONE;
  c.width = c.height = READ;
  const k = READ / Math.max(img.naturalWidth, img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
  g.drawImage(img, (READ - w) / 2, (READ - h) / 2, w, h);
  const d = g.getImageData(0, 0, READ, READ).data, full = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < READ && y < READ && d[(y * READ + x) * 4 + 3]! > 150;
  let n = 0, mx = 0, my = 0;
  const sum = [0, 0, 0];
  for (let y = 0; y < READ; y++) for (let x = 0; x < READ; x++) if (full(x, y)) {
    n++; mx += x; my += y;
    for (let i = 0; i < 3; i++) sum[i]! += d[(y * READ + x) * 4 + i]!;
  }
  // A picture that is no cut-out has no outline to be sewn along.
  if (n === 0 || n > READ * READ * 0.96) return NONE;
  const [cx, cy] = [mx / n, my / n], per = 100 / READ;
  const threads = WAYS.flatMap((way): Thread[] => {
    const a = ((way + turn) * Math.PI) / 180, [dx, dy] = [Math.cos(a), Math.sin(a)];
    for (let r = READ; r > 2; r--) {
      const x = cx + dx * r, y = cy + dy * r;
      if (!full(Math.round(x), Math.round(y))) continue;
      const at = (by: number): readonly [number, number] => [(x + 0.5) * per + dx * by, (y + 0.5) * per + dy * by];
      return [{ from: at(-IN), to: at(OUT) }];
    }
    return [];
  });
  // Its own colour, as deep as a thread has to be to be seen on vellum.
  const [r, b, l] = sum.map((s) => s / n) as [number, number, number], light = 0.3 * r + 0.59 * b + 0.11 * l, deep = Math.min(1, 104 / Math.max(1, light));
  return { colour: `rgb(${[r, b, l].map((s) => Math.round(s * deep)).join(" ")})`, threads };
}

export function SewnOn(props: { readonly art: string; readonly size: number }): ReactNode {
  const { art, size } = props, [, drawn] = useState(0), on = sewn.get(art);
  // The threads belong to the picture itself, never to what stands in for it until it is here.
  const read = (e: SyntheticEvent): void => {
    const img = e.target as HTMLImageElement;
    if (sewn.has(art) || img.src.startsWith("data:") || img.src.startsWith("blob:")) return;
    // A canvas gives nothing back of the page's own <img> from another place.
    const from = isForeign(img.src) ? imageOf(img.src) : img;
    void (from === img ? Promise.resolve() : from.decode()).then(() => sew(from, [...art].reduce((s, c) => s + c.charCodeAt(0), 0) % 40 - 20)).catch(() => NONE).then((s) => { sewn.set(art, s); drawn((n) => n + 1); });
  };
  return (
    <span className="m-sewn" onLoadCapture={read}>
      <Art artKey={art} w={size} h={size} fit="contain" />
      {on !== undefined && on.threads.length > 0 && (
        <svg viewBox="0 0 100 100" aria-hidden="true" stroke={on.colour} fill={on.colour}>
          {on.threads.map(({ from, to }, i) => <g key={i}><path d={`M${from.join(" ")}L${to.join(" ")}`} /><circle cx={from[0]} cy={from[1]} r={2} stroke="none" /><circle cx={to[0]} cy={to[1]} r={2} stroke="none" /></g>)}
        </svg>
      )}
    </span>
  );
}
