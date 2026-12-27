// How a boss comes (asked for so, 2026-12-23): she holds her breath. As soon as she is there something becomes of the light
// over her, and nothing is heard but her heart, once; then the ship itself is there. The Harrow's shadow goes over her from
// her head on and stays, and each of her hands shuts and draws back as it is reached; then it comes out of the dark behind
// its shadow, further down than its place, stands wide open over her, shuts once before her, and only then goes back up.
// Under the Winter Garden she turns cold and pale from the bow to the stern, her hands go stiff, and it slides in without a
// sound. Before Absolute the light goes out strip by strip, as shutters fall, and with the last of them it stands there. What
// is written of it comes as it rests. Before Appeal it is dark, then a blind wall stands there, and one niche of it after the
// other is light: in each a ship that hurt her in this run, and the blood it took; then the first of them comes out. Sentence is
// a line first: it is drawn in the dark from the middle to both ends, then the joints of twelve blocks over it, and then the stone is there. A press cuts all of it. It is given the board's clock and keeps none of its own.

import { inked } from "../../look/dress.ts";
import type { Painting } from "../../look/softly.ts";
import { INKS } from "../ink/inks.ts";
import { RIPE } from "./fruit.ts";
import type { Spot } from "./arms-types.ts";
import { picture, ship } from "./foes.ts";
import type { Drawn } from "./blocks.ts";
import type { Rises } from "./niches.ts";
import type { Ev } from "./seam.ts";

/** Seconds since the board was there, at the normal pace. The Harrow follows its shadow so closely that this is still at her tail. */
const FALLS = 0.15, PASSES = 1.15, PUSHES = 1.35, HEART = FALLS + PASSES / 2;
/** Its way in is that of a weight that is caught: how fast it is spent, and how fast it gives. It goes some 2 % too far, once, and there it stands still for a moment: that is where the board takes it over. */
const SPENT = 3.7, GIVES = 3, OVER = PUSHES + Math.PI / GIVES;
/** The shutters: how many, one after the other by so much, each down in so long; and when the last one is. */
const STRIPS = 7, APIECE = 0.25, DROPS = 0.2, SHUT = FALLS + (STRIPS - 1) * APIECE + DROPS;
/** What becomes of the light, when the ship sets out, and when its one sound and its music begin. `stiff`: her hands don't draw in, they stop. */
type Way = { readonly light: "shadow" | "cold" | "strips" | "ranks" | "niches" | "lines" | "none"; readonly comes: number; readonly heard: number; readonly stiff: boolean; /** When it rests. */ readonly over: number };
/** The Harrow (asked for so, 2026-12-23): its shadow lies on her after so long; it sets out, and is above its place; it leans down over her, its rake opens, and shuts; it goes back up, and rests. */
const HARROW = { lies: 1.5, sets: 1.2, there: 2.5, leans: [1.8, 3.0], opens: [2.1, 2.95], shuts: 3.12, back: [3.55, 4.6] } as const;
const SHADOW: Way = { light: "shadow", comes: HARROW.sets, heard: HARROW.shuts, stiff: false, over: HARROW.back[1] };
/** The Muster (asked for so, 2026-12-24): one great dark ship, larger than the Harrow, slides in over her, is there, and hangs still for as long as one takes it for one ship. Then its seams open; the first of three falls off it, the others so long after each other; and what is left goes back behind the row. */
const MUSTER = { sets: 0.2, there: 1.45, opens: 2.2, parts: 2.45, apart: 0.2, falls: 0.5 } as const;
/** The Capstan comes as it fights (asked for so, 2026-12-23): its hook is thrown out of the dark, and is in her; then the ship winds itself in, one length at a time, and stands still at once whenever one is in, until five are left.
 *  Each is in as its link is heard to go tight (`tugs`), so long after the ship is heard; `far`: how many lengths go with it, for before the first it is out of the picture. Then its press opens as wide as it can, and shuts on nothing: that is what waits at the end of them. */
const CASTS = { flies: 0.35, bites: 0.62, heard: 1.15, tight: [0.06, 0.2, 0.41, 0.69, 1.05], far: [2.4, 1, 1, 1, 1], goes: 0.11, opens: [2.4, 2.85], shuts: 3.0, over: 3.45 } as const;
/** So many lengths of the chain are out before the first is in, beside those that stay out. */
export const OUTSIDE = CASTS.far.reduce<number>((sum, n) => sum + n, 0);
/** Appeal: when it is heard, and its wall stands so long after that; when each of its niches is light, as its ship is heard behind it (client/sound/appeal.ts), and how long that takes; and when the first ship comes out. */
const HEARD = 0.6, CASES = { heart: 0.25, stone: 0.7, at: [HEARD + 1.12, HEARD + 1.54, HEARD + 1.96], in: 0.26, sets: HEARD + 2.5 } as const;
/** Sentence (asked for so, 2026-12-24): when it is heard, from when to when its line is drawn, and the joints over it; and when the stone is there, with the first beat of what hangs in it (client/sound/sentence.ts). */
const LINES = { heart: 0.2, heard: 0.5, line: [0.55, 1.3], joints: [1.15, 1.7], stone: [1.76, 1.9], over: 2.5 } as const;
/** The Glasshouse (asked for so, 2026-12-24): it sets out, and is heard when its bare frame stands over her: with that sound its nine panes go home, three and three and three (look/corvettes.ts). */
const GLASS = { sets: 0.7, stands: 1.27, over: 3 } as const;
/** The Orchard (asked for so, 2026-12-24): its long bough slides in bare over her and rests; then its fruit swells out of it, the green one first and the ripe one last, which lights as it hangs there. */
const BEARS = { sets: 0.2, first: 1.6, apart: 0.34, swells: 0.8 } as const;
const WAYS: Readonly<Record<string, Way>> = {
  sentence: { light: "lines", comes: LINES.stone[0], heard: LINES.heard, stiff: false, over: LINES.over },
  orchard: { light: "none", comes: BEARS.sets, heard: 0.55, stiff: false, over: BEARS.first + RIPE * BEARS.apart + BEARS.swells },
  capstan: { light: "none", comes: CASTS.heard, heard: CASTS.heard, stiff: false, over: CASTS.over },
  glasshouse: { light: "none", comes: GLASS.sets, heard: GLASS.stands, stiff: false, over: GLASS.over },
  muster: { light: "ranks", comes: MUSTER.sets, heard: MUSTER.there, stiff: false, over: MUSTER.parts + 2 * MUSTER.apart + MUSTER.falls },
  appeal: { light: "niches", comes: CASES.sets, heard: HEARD, stiff: false, over: CASES.sets + 0.75 },
  usualChannels: SHADOW,
  properDistance: { light: "cold", comes: PUSHES, heard: OVER - 0.1, stiff: true, over: OVER },
  everythingInItsPlace: { light: "strips", comes: SHUT, heard: SHUT, stiff: false, over: OVER },
};
/** How far the jaws of the Capstan stand open with all of its chain out (`hauls` in look/corvettes.ts). */
const AJAR = 0.35;
/** One that comes with a shadow is the only thing heard as it comes. */
export const drowns = (kind: string): boolean => WAYS[kind]?.light === "shadow";
/** Whoever comes with it sets out so long after it. */
const COMPANY = 0.2;
/** Her hands draw in one after the other, the nearest to it first; for so long; and hang again. */
const APART = 0.05, IN = 0.3, STAY = 0.65, OUT = 0.5;
/** How much of her light it takes, and how much wider than the page the shadow is; how pale the cold makes her; and how dark it is behind the shutters. */
const DARK = 0.64, WIDE = 1.7, PALE = 0.5, NIGHT = 0.88;

const share = (x: number): number => Math.max(0, Math.min(1, x));
const ease = (x: number): number => { const k = share(x); return k * k * (3 - 2 * k); };
const paper = (w: number, h: number): CanvasRenderingContext2D => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c.getContext("2d") as CanvasRenderingContext2D; };

export class Entry {
  /** The great one. */
  readonly id: string;
  private readonly kind: string;
  /** What every length is multiplied by: the player's own pace. */
  private readonly quick: number;
  private readonly way: Way;
  private began: number | null = null;
  private readonly told = new Set<number>();
  /** Its own painted outline, if it has one. */
  private readonly own: () => Painting | null;
  constructor(id: string, kind: string, quick: number, own: () => Painting | null = () => null) { this.id = id; this.kind = kind; this.quick = quick; this.own = own; this.way = WAYS[kind] ?? SHADOW; }

  private t(now: number): number { return (now - (this.began ??= now)) / this.quick; }
  over(now: number): boolean { return this.t(now) >= this.way.over; }
  /** What is written on the board may come: it is as good as at rest. */
  written(now: number): boolean { return this.t(now) >= this.way.over - 0.1; }
  /** What is heard now, each once: its shadow, for so many ms as it passes; her heart; and the ship with its music, which is owed to whoever cuts it short. */
  tells(now: number, cut = false): readonly Ev[] {
    const t = this.t(now), { id } = this, all = ([[FALLS, { t: "shadows", id, n: 1000 * HARROW.sets * this.quick }], [this.way.light === "niches" ? CASES.heart : this.way.light === "lines" ? LINES.heart : HEART, { t: "beats", id }], [this.way.heard, { t: "pushes", id }], ...(this.kind === "orchard" ? [0, 1, RIPE].map((n) => [BEARS.first + n * BEARS.apart, { t: "swells", id, n }] as const) : []), ...(this.kind === "capstan" ? [[CASTS.bites, { t: "hooked", id }] as const, ...CASTS.tight.map((at, i) => [CASTS.heard + at, { t: "tugs", id, n: i + 1 }] as const), [CASTS.shuts, { t: "clacks", id }] as const] : []), ...(this.way.light === "shadow" ? [[HARROW.shuts, { t: "snaps", id }] as const] : []), ...(this.way.light === "ranks" ? [[MUSTER.parts, { t: "parts", id }] as const] : []), /* each niche is heard as it is light, and the first of the three as it is let out */ ...(this.way.light === "niches" ? [...CASES.at.map((at, i) => [at, { t: "niche", id, at: i }] as const), [CASES.sets, { t: "lets", id }] as const] : [])] as const)
      .filter(([at, e]) => !this.told.has(at) && (e.t !== "shadows" || this.way.light === "shadow") && (cut ? e.t === "pushes" : t >= at));
    for (const [at] of all) this.told.add(at); return all.map(([, e]) => e);
  }
  /** Whether a fruit of that age is on the bough yet. */
  bears(age: number, now: number): boolean { return this.kind !== "orchard" || this.t(now) >= BEARS.first + Math.min(RIPE, age) * BEARS.apart; }
  /** How far a hook that is thrown ahead of its ship is on its way into her, 0 to 1. */
  casts(now: number): number { return this.kind === "capstan" ? share((this.t(now) - CASTS.flies) / (CASTS.bites - CASTS.flies)) ** 1.6 : 1; }
  /** How many lengths of its chain are still to come in before a ship that winds itself in is in its place; null: it comes in another way. */
  hauled(now: number): number | null { if (this.kind !== "capstan") return null; const t = this.t(now) - CASTS.heard; return CASTS.tight.reduce<number>((left, at, i) => left - CASTS.far[i]! * share((t - at + CASTS.goes) / CASTS.goes) ** 2, OUTSIDE); }
  /** Her hands stand still: the cold is at them. */
  stiff(now: number): boolean { return this.way.stiff && this.t(now) >= FALLS + 0.8 * PASSES; }
  /** One that is many ships, plate to plate: how far all of it still is from its place, 1 to 0; how far its seams are open; and how many of them have fallen off it. Null: it is one ship. */
  ranked(now: number): { readonly off: number; readonly open: number; readonly gone: number } | null {
    if (this.way.light !== "ranks") return null; const t = this.t(now), q = share((t - MUSTER.sets) / (MUSTER.there - MUSTER.sets)); return { off: (1 - q) ** 2.6, open: ease((t - MUSTER.opens) / (MUSTER.parts - MUSTER.opens)), gone: Math.max(0, Math.floor((t - MUSTER.parts) / MUSTER.apart) + 1) };
  }
  /** How far a ship still is from its place, 1 out of the picture to 0; null: it goes there by itself. `rides`: it is a part of the great one, or hangs on it. */
  off(id: string, rides: boolean, now: number): number | null {
    const t = this.t(now) - this.way.comes; if (this.way.light === "ranks") return null;
    // The wall is where it is, and its ships stand in it.
    if (this.way.light === "niches" || this.way.light === "lines") return id === this.id ? 0 : null;
    if ((id === this.id || rides) && this.way.light === "shadow") { const q = share(t / (HARROW.there - HARROW.sets)); return (1 - q) ** 2.4; }
    if (id === this.id || rides) return this.way.light === "strips" ? (t < 0 ? 1 : 0) : t <= 0 ? 1 : Math.exp(-SPENT * t) * (Math.cos(GIVES * t) + (SPENT / GIVES) * Math.sin(GIVES * t));
    return t < COMPANY ? 1 : null;
  }
  /** What the Harrow does when it is there: how far it leans over her, 0 to 1, and how wide its rake stands open. Null: it hangs in its place. */
  rears(now: number): { readonly near: number; readonly open: number } | null {
    if (this.kind === "capstan") {
      // Its jaws snap at each link that goes in between them.
      const t = this.t(now), { heard, tight, goes, opens, shuts, over } = CASTS, last = tight.findLast((at) => t >= heard + at - goes), snaps = last === undefined ? 0 : 0.55 * (1 - share((t - heard - last) / 0.13));
      return { near: 0, open: t >= shuts ? AJAR * ease((t - shuts - 0.16) / (over - shuts - 0.16)) : Math.max(AJAR + snaps, AJAR + (1.35 - AJAR) * ease((t - opens[0]) / (opens[1] - opens[0]))) * (t < shuts - 0.07 ? 1 : 1 - ((t - shuts + 0.07) / 0.07) ** 2) };
    }
    if (this.way.light !== "shadow") return null; const t = this.t(now), { leans, opens, shuts, back } = HARROW, part = ([a, b]: readonly [number, number]): number => ease((t - a) / (b - a));
    // It bends back a little before it shuts, and goes on a little as it does.
    const bites = share((t - shuts + 0.09) / 0.09) ** 2; return { near: part(leans) * (1 - part(back)) - 0.10 * ease((t - shuts + 0.35) / 0.25) * (1 - bites) + 0.10 * bites * (1 - ease((t - shuts) / 0.35)), open: part(opens) * (1 - bites) };
  }
  /** How far a hand shuts and draws back, 0 to 1, that lies so far from her head, by parts of the page: as the edge of the shadow comes to it, and until that is off her again. */
  shrinks(along: number, now: number): number { if (this.way.light !== "shadow") return 0; const t = this.t(now); return ease((t - FALLS - along * HARROW.lies * 0.82) / 0.24) * (1 - ease((t - HARROW.back[0] - 0.3 - 0.7 * along) / 0.45)); }
  /** How far a hand is drawn in, 0 to 1: the `i`th from the ship. */
  draws(i: number, now: number): number { if (this.way.stiff) return 0; const t = this.t(now) - this.way.comes - 0.1 - i * APART; return ease(t / IN) * (1 - ease((t - STAY) / OUT)); }

  /** How much is seen of each niche of Appeal and of its stone; and when its first ship comes out, by the board's clock. */
  rises(now: number): Rises | undefined { if (this.way.light !== "niches") return undefined; const t = this.t(now); return { niches: CASES.at.map((at) => ease((t - at) / CASES.in)), stone: ease((t - HEARD) / CASES.stone), full: t < CASES.sets }; }
  /** How much of Sentence is drawn, and how much of its stone is seen; its joints go out as that is there. */
  drawn(now: number): Drawn | null { if (this.way.light !== "lines") return null; const t = this.t(now), part = ([a, b]: readonly [number, number]): number => ease((t - a) / (b - a)), stone = part(LINES.stone), dims = 1 - ease((t - LINES.stone[1]) / 0.6); return { line: part(LINES.line) * dims, joints: part(LINES.joints) * dims, stone }; }
  letsOut(): number | null { return this.way.light !== "niches" || this.began === null ? null : this.began + CASES.sets * this.quick; }

  // ---- the light ----
  /** Where she and her arms are in the window, small: nothing else there can have a shadow or the cold on it. */
  private lit: CanvasRenderingContext2D | null = null; private asked = false; private cast: HTMLCanvasElement | null = null; private laid: CanvasRenderingContext2D | null = null;
  /** Looks at her for as long as that lasts, for she moves. What she has drawn is there to be read only until the page shows it: after her own drawing, in the same frame. */
  looks(w: number, h: number, now: number, seen: () => readonly (HTMLCanvasElement | null)[]): void {
    const t = this.t(now) - FALLS; if (inked || this.asked || this.way.light === "strips" || this.way.light === "ranks" || this.way.light === "none" || this.way.light === "niches" || this.way.light === "lines" || t < -0.1 || t > this.way.over - FALLS || seen()[0] == null) return;
    this.asked = true;
    setTimeout(() => requestAnimationFrame(() => {
      this.asked = false; this.lit ??= paper(w / 4, h / 4);
      // What was seen before goes little by little: should she not be there to be read once, the shadow doesn't blink.
      const g = this.lit; g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over";
      for (const c of seen()) { if (c === null || c.width < 2) continue; const at = c.getBoundingClientRect(); g.drawImage(c, at.left / 4, at.top / 4, at.width / 4, at.height / 4); }
    }), 0);
  }
  /** Its own outline, black and without an edge: drawn small, and small again. */
  private shape(): HTMLCanvasElement {
    if (this.cast !== null) return this.cast;
    const im = this.own() ?? picture(`foe/${this.kind}`), k = im === null ? 1 : im.height / im.width, /* a painted one keeps its points */ n = this.own() === null ? 1 : 8, a = paper(56 * n, (56 * k + 8) * n), b = paper(224 * Math.min(4, n), (224 * k + 32) * Math.min(4, n));
    if (im !== null) a.drawImage(im, 4 * n, 4 * n, 48 * n, 48 * n * k); else { a.translate(28, 32); ship(a, this.kind, 22); }
    a.globalCompositeOperation = "source-in"; a.fillStyle = "#04080c"; a.setTransform(1, 0, 0, 1, 0, 0); a.fillRect(0, 0, a.canvas.width, a.canvas.height);
    b.imageSmoothingQuality = "high"; b.drawImage(a.canvas, 0, 0, b.canvas.width, b.canvas.height);
    return (this.cast = b.canvas);
  }
  private none(): void {}
  /** What becomes of the light. */
  light(g: CanvasRenderingContext2D, w: number, h: number, now: number): void { /* under a coloured sky a shadow over her is only dirt */ if (inked && (this.way.light === "shadow" || this.way.light === "cold")) return; this[this.way.light](g, w, h, now); }
  /** Over her and nothing else, `lays` drawn at a quarter of the page. */
  private on(g: CanvasRenderingContext2D, w: number, h: number, alpha: number, lays: (l: CanvasRenderingContext2D) => void): void {
    if (this.lit === null) return;
    const l = (this.laid ??= paper(w / 4, h / 4)), { width, height } = l.canvas;
    l.globalCompositeOperation = "copy"; l.drawImage(this.lit.canvas, 0, 0); l.globalCompositeOperation = "source-in"; lays(l);
    g.save(); g.globalAlpha = alpha; g.imageSmoothingQuality = "high"; g.drawImage(l.canvas, 0, 0, width, height, 0, 0, w, h); g.restore();
  }
  /** Many small ones take no light from her. */
  private ranks(): void {}
  /** It goes over her from her head to her tail and lies on her, until what throws it goes back up. */
  private shadow(g: CanvasRenderingContext2D, w: number, h: number, now: number): void {
    const t = this.t(now), q = share((t - FALLS) / HARROW.lies), dark = DARK * (1 - ease((t - HARROW.back[0]) / (HARROW.back[1] - HARROW.back[0]))); if (q <= 0 || dark <= 0) return;
    const c = this.shape(), wide = WIDE * w, tall = Math.max((wide * c.height) / c.width, 1.25 * h);
    this.on(g, w, h, dark, (l) => l.drawImage(c, (w - 1.16 * w * (1 - (1 - q) ** 1.3)) / 4, (0.56 * h - tall / 2) / 4, wide / 4, tall / 4));
  }
  /** She turns pale from the bow to the stern, and stays so until it rests. */
  private cold(g: CanvasRenderingContext2D, w: number, h: number, now: number): void {
    const t = this.t(now), q = (t - FALLS) / PASSES; if (q <= 0) return;
    this.on(g, w, h, PALE * (1 - ease((t - OVER + 0.45) / 0.45)), (l) => {
      const { width, height } = l.canvas, edge = width * (1.3 - 1.6 * share(q)), c = l.createLinearGradient(edge - 0.3 * width, 0, edge, 0);
      c.addColorStop(0, "rgba(226,242,248,0)"); c.addColorStop(0.75, "#eaf7fb"); c.addColorStop(1, "#bcd6e2"); l.fillStyle = c; l.fillRect(0, 0, width, height);
    });
  }
  /** Sentence is drawn where it hangs (`blocks.ts`). */
  private lines(): void { /* nothing lies over her */ }
  /** That of the niches is on the wall itself (`niches.ts`). */
  private niches(): void { /* nothing lies over her */ }
  /** One after the other they fall, from her bow to her stern, over all there is; and behind the last it stands there and they open. */
  private strips(g: CanvasRenderingContext2D, w: number, h: number, now: number): void {
    const t = this.t(now) - FALLS, dark = NIGHT * (1 - ease((t + FALLS - SHUT - 0.04) / (OVER - SHUT - 0.04))), wide = w / STRIPS; if (t <= 0 || dark <= 0) return;
    g.save(); g.globalAlpha = inked ? dark / NIGHT : dark;
    for (let i = 0; i < STRIPS; i++) {
      const q = share((t - i * APIECE) / DROPS), low = h * q * q, x = w - (i + 1) * wide; if (q === 0) break;
      /* a slab of its own stone, in the dark (asked for so, 2026-12-24) */ if (inked) { g.fillStyle = INKS.paper; g.fillRect(x, 0, wide, low); g.fillStyle = INKS.black; g.fillRect(x, 0, 2, low); g.fillRect(x, low - 3, wide, 3); continue; } g.fillStyle = "#100e15"; g.fillRect(x, 0, wide - 1.5, low); g.fillStyle = "#3b3a42"; g.fillRect(x, 0, 2, low); g.fillStyle = "#a3a19b"; g.fillRect(x, low - 5, wide - 1.5, 5);
    }
    g.restore();
  }
}
