// The painter for a browser with no WebGL: the same figures, blows and falls (company.ts), each figure its whole picture
// leaned, stretched and turned, and its shadow the same picture in the shadow's ink laid down along the ground.

import type { Ink, Sink } from "./bits.ts";
import { BOOK } from "./bestiary.ts";
import { lay } from "./bits.ts";
import type { Look, Seen } from "./company.ts";
import type { Ground, Painter } from "./paint.ts";
import { imageOf } from "./fetched.ts";
import { PICTURES } from "./pictures.ts";
import { standIn } from "./outline.ts";

type Held = { readonly img: CanvasImageSource; readonly dark: HTMLCanvasElement; readonly pale: HTMLCanvasElement };

/** The picture in one ink, for a shadow and for a flash. */
function inked(img: CanvasImageSource, w: number, h: number, ink: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.round(w / 2);
  c.height = Math.round(h / 2);
  const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0, c.width, c.height);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = ink;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

export function flatPainter(canvas: HTMLCanvasElement, again: () => void): Painter {
  const g = canvas.getContext("2d", { alpha: BOOK })!;
  const held = new Map<string, Held | null>();
  const waits = new Set<Promise<void>>();
  let page = { w: 1, h: 1 }, per = 1, dead = false;

  function has(pic: string): Held | null {
    const had = held.get(pic);
    if (had !== undefined) return had;
    held.set(pic, null);
    const def = PICTURES[pic];
    if (def === undefined) {
      if (pic.startsWith("ground/")) return null;
      const o = standIn(pic), made: Held = { img: o.canvas, dark: inked(o.canvas, o.w, o.h, "#2b3440"), pale: inked(o.canvas, o.w, o.h, "#fbf7ec") };
      held.set(pic, made);
      return made;
    }
    const img = imageOf(def.url);
    const wait: Promise<void> = img.decode().then(() => {
      held.set(pic, { img, dark: pic.startsWith("ground/") ? document.createElement("canvas") : inked(img, def.w, def.h, "#2b3440"), pale: pic.startsWith("ground/") ? document.createElement("canvas") : inked(img, def.w, def.h, "#fbf7ec") });
      if (!dead) again();
    }).catch(() => undefined).finally(() => waits.delete(wait));
    waits.add(wait);
    return null;
  }

  const css = (i: Ink, k = 1): string => `rgba(${Math.round(i[0] * 255 * k)},${Math.round(i[1] * 255 * k)},${Math.round(i[2] * 255 * k)},${i[3]})`;
  function outline(pts: readonly number[]): void {
    g.beginPath();
    g.moveTo(pts[0]!, pts[1]!);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i]!, pts[i + 1]!);
    g.closePath();
  }
  const sink: Sink = {
    poly: (pts, ink) => { outline(pts); g.fillStyle = css(ink); g.fill(); },
    piece: (pic, pts, uvs, shade) => {
      const h = has(pic), def = PICTURES[pic];
      if (h === null || def === undefined || pts.length < 6) return;
      // The three first corners say how the picture lies under the piece.
      const [x0, y0, x1, y1, x2, y2] = pts as [number, number, number, number, number, number];
      const [u0, v0, u1, v1, u2, v2] = uvs.map((n, i) => n * (i % 2 === 0 ? def.w : def.h)) as [number, number, number, number, number, number];
      const det = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0);
      if (Math.abs(det) < 0.01) return;
      const a = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / det, c = ((x2 - x0) * (u1 - u0) - (x1 - x0) * (u2 - u0)) / det;
      const b = ((y1 - y0) * (v2 - v0) - (y2 - y0) * (v1 - v0)) / det, d = ((y2 - y0) * (u1 - u0) - (y1 - y0) * (u2 - u0)) / det;
      g.save();
      outline(pts);
      g.clip();
      g.transform(a, b, c, d, x0 - a * u0 - c * v0, y0 - b * u0 - d * v0);
      g.globalAlpha = Math.min(1, shade);
      g.drawImage(h.img, 0, 0);
      g.restore();
    },
  };

  /** A figure's own axes: forward and up, in heights of it, from its feet. */
  function stand(l: Look, shadow: boolean): { readonly w: number; readonly h: number; readonly foot: readonly [number, number] } {
    const def = PICTURES[l.pic] ?? standIn(l.pic), s = l.s, high = def.tall * l.tall, wide = (high * def.w) / def.h;
    if (shadow) g.transform(1, 0, -0.62, 0.17, l.x + (s.x * l.face) * l.tall, l.y - Math.max(0, s.y) * l.tall * 0.17 + 0);
    else g.translate(l.x + s.x * l.face * l.tall, l.y - (s.y - s.sink) * l.tall);
    const mid = s.about * high * 0.5 * s.sy;
    g.translate(0, -mid);
    g.rotate(s.rot * l.face);
    g.translate(0, mid);
    g.transform(1, 0, -(s.lean + s.bend * 0.3) * l.face, 1, 0, 0);
    g.scale(s.sx * (1 + s.reach * 0.6) * (l.turned === true ? -1 : 1), s.sy + s.breath * 0.6);
    return { w: wide, h: high, foot: def.foot };
  }

  function draw(seen: Seen, ground: Ground, t: number): void {
    const k = per * (1 + seen.shove.near);
    g.setTransform(per, 0, 0, per, 0, 0);
    // On a leaf the page draws the ground (book/Leaf.tsx); and here she is finished or bare, and nothing between.
    if (BOOK) g.clearRect(0, 0, page.w, page.h);
    else {
      g.fillStyle = "#cbcabf";
      g.fillRect(0, 0, page.w, page.h);
    }
    g.setTransform(k, 0, 0, k, per * (seen.shove.x - seen.shove.cx * seen.shove.near), per * (seen.shove.y - seen.shove.cy * seen.shove.near));
    const under = BOOK ? null : has(ground.pic);
    if (under !== null) {
      g.save();
      g.translate(0, 2 * (ground.y + ground.h));
      g.scale(1, -1);
      g.drawImage(under.img, ground.x, ground.y, ground.w, ground.h);
      g.restore();
      g.drawImage(under.img, ground.x, ground.y, ground.w, ground.h);
    }
    g.globalAlpha = 0.42;
    for (const l of seen.looks) {
      const h = has(l.pic);
      if (h === null || l.shade <= 0 || BOOK) continue;
      g.save();
      const at = stand(l, true);
      g.drawImage(h.dark, -at.foot[0] * at.w, -at.foot[1] * at.h, at.w, at.h);
      g.restore();
    }
    g.globalAlpha = 1;
    for (const b of seen.bursts) if (b.lies === true && t - b.t > 900) lay(b, t, sink);
    for (const l of seen.looks) {
      const h = has(l.pic);
      if (h === null || l.made?.fell !== undefined || (l.made?.scraped ?? 0) >= 2) continue;
      g.save();
      if (l.s.sink > 0) { g.beginPath(); g.rect(l.x - l.tall * 3, l.y - l.tall * 3, l.tall * 6, l.tall * 3); g.clip(); }
      if (l.comes !== undefined) { const [from, to] = ground.sides, out = 400 * l.comes ** 6; g.beginPath(); g.rect(from - out, -1000, to - from + 2 * out, 9000); g.clip(); }
      const at = stand(l, false);
      if (l.ring !== undefined) {
        g.beginPath();
        if (!l.ring.inside) g.rect(-l.tall * 2, -l.tall * 2, l.tall * 4, l.tall * 4);
        g.ellipse(0, -0.52 * l.tall, l.ring.r * l.tall * 0.8, l.ring.r * l.tall, 0, 0, Math.PI * 2, !l.ring.inside);
        g.clip();
      }
      const box = [-at.foot[0] * at.w, -at.foot[1] * at.h, at.w, at.h] as const;
      g.drawImage(h.img, ...box);
      if (l.dark > 0) { g.globalAlpha = l.dark; g.drawImage(h.dark, ...box); }
      if (l.flash > 0) { g.globalAlpha = l.flash; g.drawImage(h.pale, ...box); }
      g.restore();
    }
    for (const b of seen.bursts) if (!(b.lies === true && t - b.t > 900)) lay(b, t, sink);
  }

  return {
    size: (w, h, p) => {
      page = { w, h };
      // Drawn by the processor: no more pixels than the page has.
      per = Math.min(p, 1.1);
      canvas.width = Math.round(w * per);
      canvas.height = Math.round(h * per);
    },
    draw,
    want: (pic) => void has(pic),
    has: (pic) => has(pic) !== null,
    ready: async () => { while (waits.size > 0) await Promise.all(waits); },
    keeps: () => undefined,
    work: () => ({ draws: 0, triangles: 0, pixels: canvas.width * canvas.height }),
    destroy: () => { dead = true; },
  };
}
