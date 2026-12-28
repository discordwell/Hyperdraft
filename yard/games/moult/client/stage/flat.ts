// The painter for a browser with no WebGL: the same figures, blows and falls (company.ts), each figure its whole picture and
// its limbs over it, leaned, stretched and turned. The page draws the ground (book/Leaf.tsx). She is laid on plate by plate as
// far as her Shell goes, as the other painter does it (laid.ts): how much of her is painted is how much of it she has.

import type { Ink, Sink } from "./bits.ts";
import { LET_DOWN, lay } from "./bits.ts";
import type { Look, Seen } from "./company.ts";
import type { Dye } from "./dye.ts";
import { dyedPicture, isHers, letDown } from "./dye.ts";
import type { Ground, Painter } from "./paint.ts";
import { imageOf } from "./fetched.ts";
import { layer } from "./laid.ts";
import { onPins } from "./limbs.ts";
import { PICTURES } from "./pictures.ts";
import { standIn } from "./outline.ts";

type Held = { readonly img: CanvasImageSource; readonly dark: HTMLCanvasElement; readonly pale: HTMLCanvasElement; readonly over: HTMLCanvasElement };
/** The line round one that a card can go to, and round the one pointed at, px. */
const AIMED = { 1: 3.5, 2: 6 } as const;
const ROUND = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)] as const);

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
  const g = canvas.getContext("2d", { alpha: true })!;
  const held = new Map<string, Held | null>();
  const laid = layer(() => { if (!dead) again(); });
  const waits = new Set<Promise<void>>();
  let page = { w: 1, h: 1 }, per = 1, dead = false, dye: Dye | null = null;

  const both = (img: CanvasImageSource, w: number, h: number): Held => ({ img, dark: inked(img, w, h, "#2b3440"), pale: inked(img, w, h, "#fbf7ec"), over: inked(img, w, h, "#fcdb5c") });
  /** A picture, or the nth of what turns on a pin over it (`<name>#<n>`). */
  function has(named: string): Held | null {
    const had = held.get(named);
    if (had !== undefined) return had;
    held.set(named, null);
    const [pic, part] = named.split("#") as [string, string?], whole = PICTURES[pic];
    const def = part === undefined || whole === undefined ? whole : { ...whole, url: whole.arm![Number(part)]!.url };
    if (def === undefined) {
      if (pic.startsWith("ground/")) return null;
      const o = standIn(pic), made = both(o.canvas, o.w, o.h);
      held.set(named, made);
      return made;
    }
    const img = imageOf(def.url);
    const wait: Promise<void> = img.decode().then(() => {
      if (dye !== null && isHers(pic)) { held.set(named, both(dyedPicture(img, def.w, def.h, dye), def.w, def.h)); if (!dead) again(); return; }
      held.set(named, pic.startsWith("ground/") ? { img, dark: canvas, pale: canvas, over: canvas } : both(img, def.w, def.h));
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
    poly: (pts, ink) => { outline(pts); g.fillStyle = css(ink === LET_DOWN ? letDown(dye) ?? ink : ink); g.fill(); },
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
  function stand(l: Look): { readonly w: number; readonly h: number; readonly foot: readonly [number, number] } {
    const def = PICTURES[l.pic] ?? standIn(l.pic), s = l.s, high = def.tall * l.tall, wide = (high * def.w) / def.h;
    g.translate(l.x + s.x * l.face * l.tall, l.y - (s.y - s.sink) * l.tall);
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
    g.clearRect(0, 0, page.w, page.h);
    g.setTransform(k, 0, 0, k, per * (seen.shove.x - seen.shove.cx * seen.shove.near), per * (seen.shove.y - seen.shove.cy * seen.shove.near));
    for (const b of seen.bursts) if (b.lies === true && t - b.t > 900) lay(b, t, sink);
    for (const l of seen.looks) {
      const arms = PICTURES[l.pic]?.arm ?? [], parts = [has(l.pic), ...arms.map((_, i) => has(`${l.pic}#${i}`))], off = l.made?.scraped ?? 0;
      if (parts.includes(null) || l.made?.fell !== undefined || off >= 2 || (l.inside === true && l.aim === undefined)) continue;
      g.save();
      if (l.s.sink > 0) { g.beginPath(); g.rect(l.x - l.tall * 3, l.y - l.tall * 3, l.tall * 6, l.tall * 3); g.clip(); }
      if (l.comes !== undefined) { const [from, to] = ground.sides, out = 400 * l.comes ** 6; g.beginPath(); g.rect(from - out, -1000, to - from + 2 * out, 9000); g.clip(); }
      const at = stand(l);
      const box = [-at.foot[0] * at.w, -at.foot[1] * at.h, at.w, at.h] as const;
      // Forward, as a pin is told, is to the picture's right or its left.
      const way = l.turned === true ? -l.face : l.face, wide = at.w / l.tall, tall = at.h / l.tall;
      const pins = arms.map((a) => ({ x: (a.pin[0] - at.foot[0]) * wide * way, y: (at.foot[1] - a.pin[1]) * tall, on: a.on }));
      const turns = l.arm?.turns === undefined ? arms.map((a) => ({ turn: (l.arm?.turn ?? 0) * a.share, large: 1 + ((l.arm?.large ?? 1) - 1) * a.share, x: 0, y: 0 })) : onPins(l.arm.turns, pins);
      /** It and its limbs, each on its pin, `by` px from where they are. */
      const each = (of: (h: Held, i: number) => CanvasImageSource, by: readonly [number, number] = [0, 0]): void => parts.forEach((h, i) => {
        const pin = pins[i - 1], turn = turns[i - 1];
        g.save();
        g.translate(...by);
        if (pin !== undefined && turn !== undefined) { g.translate((pin.x + turn.x) * way * l.tall, -(pin.y + turn.y) * l.tall); g.rotate(-turn.turn * way); g.scale(turn.large, turn.large); g.translate(-pin.x * way * l.tall, pin.y * l.tall); }
        g.drawImage(of(h!, i), ...box);
        g.restore();
      });
      if (l.aim !== undefined) {
        const px = AIMED[l.aim];
        for (const [ink, wide] of [["dark", px + 1.5], [l.aim === 2 ? "over" : "pale", px]] as const) for (const [x, y] of ROUND) each((h) => h[ink], [x * wide, y * wide]);
      }
      // Dead, its colour goes off the leaf.
      g.globalAlpha = (1 - off / 2) * (1 - 0.6 * (l.pale ?? 0));
      each((h, i) => laid(l.pic, i, l.made, isHers(l.pic) ? dye : null) ?? h.img);
      if (l.dark > 0) { g.globalAlpha = l.dark; each((h) => h.dark); }
      if (l.flash > 0) { g.globalAlpha = l.flash; each((h) => h.pale); }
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
    dye: (to) => {
      if (to === dye) return;
      dye = to;
      for (const named of [...held.keys()]) if (isHers(named)) held.delete(named);
    },
    want: (pic) => void has(pic),
    has: (pic) => [pic, ...(PICTURES[pic]?.arm ?? []).map((_, i) => `${pic}#${i}`)].map(has).every((h) => h !== null),
    ready: async () => { while (waits.size > 0) await Promise.all(waits); },
    keeps: () => undefined,
    work: () => ({ draws: 0, triangles: 0, pixels: canvas.width * canvas.height }),
    destroy: () => { dead = true; },
  };
}
