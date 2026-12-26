// One ship of the Melk as a painter would lay it down, in the dots of its own picture: quiet, as it strikes, bent over a hand, or what is left of it. Where it is, how large and how it leans is for whoever asks.
import type { Painting } from './softly.ts';
import { clamp } from './art.ts';
import { inked } from './dress.ts';
import { lays } from './ink-marks.ts';
import { isBeaten, type Knife, type P, type Ship, type Torn } from './ships.ts';
import { CRUSHED, SHEET, splinter, tornEnd } from './splinter.ts';
import { paintStone } from './stone.ts';

type G = CanvasRenderingContext2D;
export type Art = (name: string) => Painting;
export type Stands = {
  /** How far its bow stands open, or how far on it is from the one picture to the other, 0 to 1. */ readonly open: number;
  /** The same for its other half, or for what else is laid on it. */ readonly late?: number;
  /** So much of it, in dots from its bow, is below the line of her back: it went in there and is not seen. */ readonly into?: number | null;
  /** How far bow and stern hang down on both sides of a hand, in radians. */ readonly buckled: number;
  /** How plainly its plates have burst there, 0 to 1. */ readonly burst: number;
  /** Its teeth run: how many have gone by, and how fast they are gone, 0 to 1. */ readonly runs?: { readonly teeth: number; readonly fast: number };
  /** How far its drum has turned, in dots along its cable. */ readonly wound?: number;
  /** What it sends out is away from it: where the part that meets the rib is, how it is turned against how it is painted, and how the line swings, in dots. */ readonly out?: { readonly at: P; readonly turn: number; readonly swings: number; /** How much of it is left to be seen. */ readonly seen?: number } | null;
  /** How far its round blade has turned, or its folded one is open, in radians; and how much longer that is drawn. */ readonly spins?: number; readonly longer?: number;
  /** How much it has gathered, 0 to 1. */ readonly grown?: number;
  /** What it has of ours: where its middle is, if not where such a thing hangs, how it is turned, and how large it is drawn. */ readonly load?: { readonly at: P | null; readonly turn: number; readonly size: number; draw(g: G): void } | null;
  /** How far its bough hangs down, 0 to 1. */ readonly sags?: number;
  /** Its comb is bent: how far up its tip is, in dots, less than 0 down, and how much of it from its root on lies flat, 0 to 1; `long`: its blades have slid out until it is so many times as long. */ readonly bends?: { readonly by: number; readonly flat: number; readonly long: number } | null;
  /** Its loop is out on its cable: there its middle is. And whether a hand of hers hangs in it: how plainly that is seen, how large, and how it is turned so that it hangs down. */ readonly noose?: { readonly at: P | null; readonly hand: number; readonly size: number; readonly turn: number } | null;
  /** Spars of its bow are out: where the point of each goes, how far on the way it is, how far it points there, which root it has, and how thick it is against how it is painted. */ readonly spears?: readonly { readonly to: P; readonly out: number; readonly aims: number; readonly root: P; readonly thick: number }[] | null;
  /** Where along it, in dots from its bow, what it rubs is, and how far the blades there stand up. */ readonly rubs?: readonly { readonly x: number; readonly on: number }[] | null;
  /** How many small ships have flown from its perches. */ readonly gone?: number;
  /** How whole each of its panes is, row by row from the bow: 1 whole, 0.5 cracked, 0 gone. Without this all are whole. */ readonly panes?: readonly number[] | null; /** How far each of them has come home into its frame, 0 to 1: until then one sees through it there. */ readonly sets?: readonly number[] | null; /** How bright each of them is for a moment, 0 to 1: it is whole again. */ readonly gleams?: readonly number[] | null;
  /** Its knives are out: where the point of each goes, how far on the way there it is, less than 0 drawn back, how far it has swung out, and which slot it comes through. */ readonly knives?: readonly { readonly to: P; readonly out: number; readonly swings: number; readonly slot: P }[] | null;
  /** Of one of stone (stone.ts): so far each of its pieces is from where it hangs, right and down. And how much of its light is on, 0 to 1. */ readonly pieces?: readonly P[] | null; readonly lit?: number;
  /** It is about to go off: how white it is, 0 to 1. */ readonly white?: number;
  /** How far the dark has it, 0 to 1, from its stern to its bow. */ readonly dark?: number; /** And how much of it lies over all of the hull. */ readonly dusk?: number;
};
export const QUIET: Stands = { open: 0, buckled: 0, burst: 0 }, /** What is left of one: nobody sits there any more. */ LEFT: Stands = { ...QUIET, gone: Infinity };

/** How far each half of a bow opens, in radians. */
const WIDE = 0.17;
/** The plates that burst out were painted on a hull so thick, and there their middle is in their picture. */
const TORN = { thick: 158, x: 240, y: 159, w: 480, h: 310, wide: 0.74, high: 0.88 } as const;
/** How small a ship has to be for its stern, so far from its middle, to end before the next ship. One that points straight down has all the room there is, and past that its stern is on the other side. */
export const fitsIn = (free: number, astern: number, turn: number): number => { const long = astern * Math.cos(turn); return long <= 0 ? 1 : clamp((free - 6) / long, 0.7, 1); };
/** How many times as long as at rest a comb has to be to lie over all the bays it slaps, from its root, a little before the first of them, to a little beyond the last, so many dots from there. */
export const slidOver = ({ neck, tip }: { readonly neck: number; readonly tip: number }, span: number): number => clamp((span + 224) / (neck - tip), 1, 2.4);
export const turnedBy = ([x, y]: P, a: number): P => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

type Shears = Extract<Ship['made'], { t: 'shears' }>;
/** One of two blades, the upper (-1) or the lower, turned about the joint; a little of it lies under that. */
function blade(g: G, im: Painting, { hinge: [x, y], shuts }: Shears, open: number, side: 1 | -1): void {
  const w = im.width, h = im.height; g.save(); g.translate(x, y); g.rotate(side * shuts * open); g.translate(-x, -y); g.beginPath(); g.rect(-w, side < 0 ? -h : y, x + 16 + w, side < 0 ? h + y : 2 * h); g.clip(); g.drawImage(im, 0, 0); g.restore();
}
/** The blade that lies before what the two of them cut. */
export const paintFront = (g: G, art: Art, made: Shears, open: number): void => { blade(g, art(made.rest), made, open, 1); };

/** A spar that is out: stiff, and fast in the hull by its root. It swings down from where it is painted until it points where it goes, and shoots out as far as that is. Its point is never drawn out, only the rest of it. */
function shoots(g: G, art: Art, { spar, high, hides, folds, neck }: Extract<Ship['made'], { t: 'spears' }>, bow: P, { to: [tx, ty], out, aims, root: [rx, ry], thick }: NonNullable<Stands['spears']>[number]): void {
  const im = art(spar);
  if (neck !== undefined) {
    // It uncoils and turns the shorter way round, and what is drawn is never stretched: a neck has cords round it.
    const rest = Math.atan2(bow[1] - ry, bow[0] - rx), turn = Math.atan2(ty - ry, tx - rx) - rest, way = rest + Math.atan2(Math.sin(turn), Math.cos(turn)) * aims, least = hides ?? Math.hypot(bow[0] - rx, bow[1] - ry), long = Math.min(im.width, least + (Math.hypot(tx - rx, ty - ry) - least) * out);
    g.save(); g.translate(rx, ry); g.rotate(way - Math.PI); g.scale(1, thick); /* the crest lies behind its head, and is seen as soon as that is out of the nest */ const crest = clamp((long - neck.at[0] - 60) / 160); if (crest > 0) { g.save(); g.globalAlpha *= crest; g.drawImage(art(neck.crest), neck.at[0] - long, neck.at[1] - high); g.restore(); } g.drawImage(im, 0, 0, long, im.height, -long, -high, long, im.height); g.restore(); return;
  }
  const POINT = folds?.blade ?? Math.min(190, im.width), round = folds?.round ?? 0, own = im.width - 2 * round, rest = Math.atan2(bow[1] - ry, bow[0] - rx), way = rest + (Math.atan2(ty - ry, tx - rx) - rest) * aims, far = Math.hypot(tx - rx, ty - ry), least = hides ?? own + round, long = least + (far - least) * out, h = im.height * thick;
  g.save(); g.translate(rx, ry); g.rotate(way - Math.PI); g.drawImage(im, 0, 0, POINT, im.height, -long, -high * thick, POINT + 1, h); if (long - round > POINT) g.drawImage(im, POINT, 0, own - POINT, im.height, POINT - long, -high * thick, long - round - POINT, h); if (round > 0) g.drawImage(im, own - 1, 0, 2 * round + 1, im.height, -round - 1, -high * thick, 2 * round + 1, h); g.restore();
}

/** A knife on its rail, behind the hull: it turns about its slot until its point is on the way to where it goes, and then all of it slides out through there, with as much rail as that takes. */
function slices(g: G, im: Painting, { tip: [px, py], rail, again: [from, wide], hides }: Knife, { to: [tx, ty], out, swings, slot: [x, y] }: NonNullable<Stands['knives']>[number]): void {
  const aside = py - rail, long = hides + (Math.sqrt(Math.max(hides ** 2, (tx - x) ** 2 + (ty - y) ** 2 - aside ** 2)) - hides) * out, way = Math.atan2(ty - y, tx - x) - Math.atan2(aside, -long), turn = -Math.PI + (((way + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) * swings, end = px + long + 20;
  g.save(); g.translate(x, y); g.rotate(turn); g.translate(-px - long, -rail); g.drawImage(im, 0, 0, from, im.height, 0, 0, from + 0.6, im.height); for (let at = from; at < end; at += wide) { const w = Math.min(wide, end - at); g.drawImage(im, from, 0, w, im.height, at, 0, w + 0.6, im.height); } g.restore();
}

/** How far down the bough hangs there, in dots of its picture. */
export const sagAt = (s: Pick<Ship, 'sags'>, x: number): number => (s.sags === undefined ? 0 : s.sags.by * clamp((s.sags.from - x) / s.sags.from, 0, 2) ** 1.2);
/** A picture of it with the bough so much lower than it is painted, less than 0 higher: in long pieces, each slanted so that it goes on from the last. */
function sagging(g: G, im: Painting, s: Pick<Ship, 'sags'> & { readonly sags: NonNullable<Ship['sags']> }, by: number): void {
  const { from } = s.sags, N = 18, high = im.height; g.drawImage(im, from, 0, im.width - from, high, from, 0, im.width - from, high);
  for (let n = 0; n < N; n++) { const a = (from * n) / N, b = (from * (n + 1)) / N, top = by * sagAt(s, a), slant = (by * sagAt(s, b) - top) / (b - a); g.save(); g.transform(1, slant, 0, 1, 0, top - slant * a); g.drawImage(im, a, 0, b - a + 1.5, high, a, 0, b - a + 1.5, high); g.restore(); }
}

function whole(g: G, art: Art, { made, tanks, mid, bow, hangs, sags, swells }: Ship, { open, runs, wound = 0, out, white = 0, grown, load, gone = 0, bends, noose, late = 0, into = null, spears, rubs = null, panes = null, sets = null, gleams = null, knives, sags: hung = 0, pieces = null, lit = 1, spins = 0, longer = 1 }: Stands): void {
  const part = (name: string, x = 0, y = 0): void => { if (inked) lays(g, art(name), x, y); else g.drawImage(art(name), x, y); };
  const loaded = ([x, y]: P): void => { if (load == null) return; g.save(); g.translate(x, y); g.rotate(load.turn); g.scale(load.size, load.size); load.draw(g); g.restore(); };
  // A net and a hold have it behind them; a hook goes over it; and in a hollow of stone it lies before that (asked for so, 2026-12-24).
  const on = made.t === 'tool' && load?.at == null; if (!on && made.t !== 'stone' && made.t !== 'mouth') loaded(load?.at ?? hangs?.at ?? mid);
  switch (made.t) {
    case 'whole': {
      if (made.flickers === true && made.strikes !== null) { part(open > 0.05 && Math.floor(spins) % 2 !== 0 ? made.strikes : made.rest); return; }
      const far = made.strikes === null ? 0 : tanks !== undefined ? open : clamp((open - 0.35) / 0.3), was = g.globalAlpha; if (far < 1 || tanks !== undefined) part(made.rest); if (swells !== undefined && (grown ?? 0) > 0.01) { const { at: [x, y], r, by } = swells, k = 1 + by * clamp(grown ?? 0); g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.ellipse(0, 0, r[0], r[1], 0, 0, 7); g.clip(); g.translate(-x, -y); part(made.rest); g.restore(); } if (made.strikes === null) return;
      if (far > 0) { g.globalAlpha = was * far; part(made.strikes); }
      // Its own light on itself, again and again, until it is white.
      if (white > 0.01) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { g.globalAlpha = was * clamp(white * 4 - i); if (g.globalAlpha > 0) part(made.strikes); } g.globalCompositeOperation = 'source-over'; }
      g.globalAlpha = was; return;
    }
    case 'blades': {
      part(made.rest); if (open < 0.02) return; const im = art(made.strikes), high = (im.height / 2) * open;
      for (const [a, b] of made.at) g.drawImage(im, a, mid[1] - high, b - a, 2 * high, a, mid[1] - high, b - a, 2 * high); return;
    }
    case 'row': {
      part(made.rest); if (runs === undefined || runs.fast < 0.02) return;
      const { from, to, y, high, one, again } = made, wide = one * again.teeth, im = art(made.rest), was = g.globalAlpha; g.save(); g.beginPath(); g.rect(from, y, to - from, high); g.clip();
      // Twice, half a tooth apart, so that what runs that fast is a blur.
      for (const [late, seen] of [[0, 1], [0.5 * runs.fast, 0.5]] as const) { g.globalAlpha = was * seen; for (let x = from - ((((runs.teeth + late) % again.teeth) + again.teeth) % again.teeth) * one; x < to; x += wide) g.drawImage(im, again.x, y, wide, high, x, y, wide, high); }
      g.restore(); return;
    }
    case 'wheel': { const [x, y] = made.at; g.save(); g.translate(x, y); g.rotate(spins); g.translate(-x, -y); part(made.blade); g.restore(); part(made.rest); return; }
    case 'press': { const [x, y] = made.hinge, turn = made.shuts * (1 - clamp(open) * (made.opens ?? 1)); for (const [name, side] of [[made.lower, 1], [made.upper, -1]] as const) { g.save(); g.translate(x, y); g.rotate(side * turn); g.translate(-x, -y); part(name); g.restore(); } part(made.rest); return; }
    case 'grab': {
      const { elbow: [ex, ey], hinge: [hx, hy], grip: [gx, gy] } = made, was = Math.atan2(hy - ey, hx - ex), long = Math.hypot(hx - ex, hy - ey), to = noose?.at ?? null, near = Math.hypot(gx - hx, gy - hy);
      // Its boom points from the elbow to what it takes, and runs out as far as that is; the jaws are never drawn out.
      const way = to === null ? was : Math.atan2(to[1] - ey, to[0] - ex), far = to === null ? long : Math.max(0.6 * long, Math.hypot(to[0] - ex, to[1] - ey) - 0.8 * near), at: P = to === null ? [hx, hy] : [ex + far * Math.cos(way), ey + far * Math.sin(way)];
      g.save(); g.translate(ex, ey); g.rotate(way); g.scale(far / long, 1); g.rotate(-was); g.translate(-ex, -ey); part(made.beam); g.restore();
      g.save(); g.translate(...at); g.rotate(way - was); g.translate(-hx, -hy); const jaw = (name: string, side: 1 | -1): void => { g.save(); g.translate(hx, hy); g.rotate(side * made.shuts * clamp(open)); g.translate(-hx, -hy); part(name); g.restore(); };
      jaw(made.lower, 1); if (noose != null && noose.hand > 0.02) { const im = art(made.hand), [wx, wy] = made.wrist; g.save(); g.globalAlpha *= noose.hand; g.translate(gx, gy); g.rotate(noose.turn - (way - was)); g.scale(noose.size, noose.size); g.drawImage(im, -wx, -wy); g.restore(); } jaw(made.upper, -1); g.restore(); part(made.rest); return;
    }
    case 'claws': { if (open > 0.02) for (const [x, y, turn] of made.at) { g.save(); g.translate(x, y); g.rotate(turn); g.scale(0.4 + 0.6 * open, open); part(made.blade, -made.root[0], -made.root[1]); g.restore(); } part(made.rest); return; }
    case 'knife': { const [x, y] = made.hinge, way = Math.atan2(made.tip[1] - y, made.tip[0] - x); g.save(); g.translate(x, y); g.rotate(way + spins); g.scale(longer, 1); g.rotate(-way); g.translate(-x, -y); part(made.blade, ...made.lies); g.restore(); part(made.rest); return; }
    case 'mouth': { const [x, y] = made.hinge; part(made.rest); loaded(load?.at ?? hangs?.at ?? mid); part(made.near); g.save(); g.translate(x, y); g.rotate(-made.shuts * open); g.translate(-x, -y); part(made.jaw, ...made.lies); g.restore(); return; }
    case 'tool': {
      const { eye, bite, strands } = made, turn = out?.turn ?? 0, big = made.grows === true ? 1 + 0.24 * (grown ?? 0) : 1, from = ([x, y]: P): P => turnedBy([(x - eye[0]) * big, (y - eye[1]) * big], turn), [bx, by] = from(bite), at: P = out ? [out.at[0] - bx, out.at[1] - by] : made.rest;
      if (made.line !== null) for (const [[fx, fy], eyelet] of strands) {
        // Link after link from the tool back to the hull, which hides where it ends.
        const [hx, hy] = from(eyelet), x0 = at[0] + hx, y0 = at[1] + hy, im = art(made.line), dx = fx - x0, dy = fy - y0, long = Math.hypot(dx, dy); if (long < 24) continue; const n = Math.ceil((long - 24) / im.width), swing = Math.min(out?.swings ?? 0, 0.12 * long);
        const along = (u: number): P => { const s = swing * Math.sin(u * Math.PI * 2) * (1 - u); return [x0 + dx * u - (dy / long) * s, y0 + dy * u + (dx / long) * s]; };
        for (let i = n - 1; i >= 0; i--) { const [ax, ay] = along((24 + i * im.width) / long), [zx, zy] = along((24 + (i + 1) * im.width) / long); g.save(); g.translate(ax, ay); g.rotate(Math.atan2(zy - ay, zx - ax)); g.drawImage(im, 0, -im.height / 2, im.width + 0.6, im.height); g.restore(); }
      }
      const was = g.globalAlpha, tool = (): void => { g.save(); g.globalAlpha = was * (out?.seen ?? 1); g.translate(at[0], at[1]); g.rotate(turn); g.scale(big, big); part(made.tool, -eye[0], -eye[1]); g.restore(); };
      if (!on || load == null) { tool(); part(made.hull); return; }
      const [hx, hy] = from(hangs?.at ?? eye); part(made.hull); loaded([at[0] + hx, at[1] + hy]); tool(); return;
    }
    case 'jaws': {
      const [x, y] = made.hinge, { over } = made, turn = WIDE * open - (over?.parted ?? 0);
      // Dark between the jaws, and both of them open.
      if (over === undefined && open > 0.02) { const far = x - 60, c = Math.cos(WIDE * open), z = Math.sin(WIDE * open); g.fillStyle = '#17070f'; g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x - far * 0.55 * c, y - far * 0.55 * z); g.lineTo(x - far * 0.30, y); g.lineTo(x - far * 0.55 * c, y + far * 0.55 * z); g.lineTo(x, y + 26); g.closePath(); g.fill(); }
      const shut = over === undefined ? 0 : clamp(1 - open / 0.12);
      part(made.body); if (shut < 1) for (const [name, side] of [[made.beak, 1], [made.jaw, -1]] as const) { g.save(); g.translate(x, y); g.rotate(side * turn); g.translate(-x, -y); part(name); g.restore(); } if (over === undefined) return; const was = g.globalAlpha; part(over.src); if (shut > 0) { g.globalAlpha = was * shut; part(over.shut); g.globalAlpha = was; }
      // One picture of its cable, moved along by less than a strand, goes over into the next one.
      const on = (((wound % over.strand) + over.strand) % over.strand) / over.strand; if (on < 0.02 || on > 0.98) return;
      g.save(); g.beginPath(); over.drum.forEach((p, i) => (i === 0 ? g.moveTo(...p) : g.lineTo(...p))); g.clip(); part(over.src, 0, on * over.strand); g.globalAlpha = was * on; part(over.src, 0, (on - 1) * over.strand); g.restore(); return;
    }
    case 'perches': {
      if (gone < 1) { part(made.rest); return; } const im = art(made.rest), bare = art(made.empty), { y, at } = made, x = at[Math.min(gone, at.length - 1)]!;
      g.drawImage(im, 0, 0, im.width, y, 0, 0, im.width, y); if (x < im.width) g.drawImage(im, x, y, im.width - x, im.height - y, x, y, im.width - x, im.height - y); g.drawImage(bare, 0, 0, x, bare.height, 0, y, x, bare.height); return;
    }
    case 'lance': {
      const rest = art(made.rest), dives = art(made.strikes), { before, point } = made, was = g.globalAlpha, heat = clamp(grown ?? 0), on = clamp(late), high = rest.height, reach = (before - 6) * on, HOT = before + point + 100;
      g.save(); if (into !== null) { g.beginPath(); g.rect(into, -high, 2 * rest.width, 3 * high); g.clip(); }
      // Its steel is longer as it dives; behind that one picture goes over into the other.
      g.drawImage(rest, 0, 0, point, high, -reach, 0, point + reach, high); if (on < 1) { g.globalAlpha = was * clamp(2 - 2 * on); g.drawImage(rest, point, 0, rest.width - point, high, point, 0, rest.width - point, high); }
      if (on > 0) { g.globalAlpha = was * clamp(2 * on); const x = before + point; g.drawImage(dives, x, 0, dives.width - x, high, point, 0, dives.width - x, high); }
      // The heat of its point: as much of it as its blow has grown, and more as it comes down.
      const hot = Math.max(0.9 * heat, on * (0.45 + 0.55 * heat)); if (hot > 0.02) { g.globalAlpha = was * hot; g.drawImage(dives, 0, 0, HOT, high, -reach - 4, 0, HOT - before + reach + 4, high); }
      g.restore(); return;
    }
    case 'fan': {
      if (open < 0.01) { part(made.rest); return; } const { root, y, tip, neck } = made, STRIP = 10, on = clamp((open - 0.4) / 0.25), fan = art(made.rest), comb = art(made.strikes), was = g.globalAlpha;
      if (open > 0.999) {
        // One comb, bent from where it does not lie flat yet: in a few long pieces, each slanted so that it goes on from the last.
        if (bends == null || (Math.abs(bends.by) < 1 && bends.long < 1.001)) { part(made.strikes); return; } const N = 18, end = tip - 40, lies = neck + (end - neck) * bends.flat, high = (x: number): number => -bends.by * (Math.max(0, lies - x) / (neck - end)) ** 1.7; g.drawImage(comb, neck, 0, comb.width - neck, comb.height, neck, 0, comb.width - neck, comb.height);
        for (let n = 0; n < N; n++) { const a = (neck * n) / N, b = (neck * (n + 1)) / N, from = neck - (neck - a) * bends.long, slant = (high(b) - high(a)) / ((b - a) * bends.long); g.save(); g.transform(1, slant, 0, 1, 0, high(a) - slant * from); g.drawImage(comb, a, 0, b - a + 1.5, comb.height, from, 0, (b - a + 1.5) * bends.long, comb.height); g.restore(); }
        return;
      }
      // Narrower from its root on, the more the farther out, until it is as narrow as the comb; that takes its place there. All in narrow strips, one a little over the next.
      for (const [im, seen] of [[fan, on < 1 ? 1 : 0], [comb, on]] as const) {
        if (seen === 0) continue; g.globalAlpha = was * seen; g.drawImage(im, root, 0, im.width - root, im.height, root, 0, im.width - root, im.height);
        for (let x = 0; x < root; x += STRIP) { const w = Math.min(STRIP + 1.5, root - x), far = (root - x) / root, out = far * far * (3 - 2 * far), high = im === fan ? 1 - 0.54 * open * out : 1 + (0.54 / 0.46) * (1 - open) * out; g.drawImage(im, x, 0, w, im.height, x, y - y * high + (im === fan ? 12 * open * out : 0), w, im.height * high); }
      }
      g.globalAlpha = was; return;
    }
    case 'noose': {
      const { at: [ax, ay], to, eye: [ex, ey] } = made, rest = art(made.rest), was = g.globalAlpha, over = clamp(open * 1.7 - 0.35), size = 1 - 0.78 * open, [x, y] = noose?.at ?? [ax + (ex - ax) * open, ay + (ey - ay) * open], away = Math.hypot(x - ex, y - ey), body = (im: Painting, from: number, seen: number): void => { if (seen <= 0) return; g.globalAlpha = was * seen; g.drawImage(im, from, 0, im.width - from, im.height, from, 0, im.width - from, im.height); };
      const out = noose?.at != null && away > 70, way = Math.atan2(ey - y, ex - x);
      if (out) { const r = 58 * size; g.lineCap = 'round'; for (const [wide, tone] of [[8, '#1d1a20'], [5.4, '#77757c'], [2, '#d0ccd0']] as const) { g.lineWidth = wide; g.strokeStyle = tone; g.beginPath(); g.moveTo(ex + 14, ey); g.lineTo(x + r * Math.cos(way), y + r * Math.sin(way)); g.stroke(); } }
      if (out) body(art(made.strikes), 86, 1); else { body(rest, to, over < 1 ? 1 : 0); body(art(made.strikes), 108, over); } g.globalAlpha = was;
      if (noose != null && noose.hand > 0.02) { const im = art(made.hand), [wx, wy] = made.wrist; g.save(); g.globalAlpha = was * noose.hand; g.translate(x, y); g.rotate(noose.turn); g.scale(noose.size, noose.size); g.drawImage(im, -wx, -wy); g.restore(); }
      g.save(); g.translate(x, y); if (out) g.rotate(way); g.scale(size, size); g.drawImage(rest, 0, 0, to, rest.height, -ax, -ay, to, rest.height); g.restore(); return;
    }
    case 'drinks': {
      part(made.rest); const { r, round } = made; if (grown === undefined || grown < 0.004) return;
      // It fills from the drill on, and nothing is level where nothing falls: what it has drunk ends in a bow.
      round.forEach(([x, y], i) => {
        const on = clamp(grown * round.length - i); if (on < 0.01) return; const end = x - r + 2 * r * on, bow = 0.5 * r * (1 - Math.abs(2 * on - 1)); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.beginPath(); g.moveTo(x - 2 * r, y - r); g.lineTo(end - bow, y - r); g.quadraticCurveTo(end + bow, y, end - bow, y + r); g.lineTo(x - 2 * r, y + r); g.closePath(); g.save(); g.clip(); part(made.strikes); g.restore();
        if (on < 0.99) { g.beginPath(); g.moveTo(end - bow, y - r); g.quadraticCurveTo(end + bow, y, end - bow, y + r); g.lineWidth = 5; g.strokeStyle = 'rgba(255,120,96,.55)'; g.stroke(); } g.restore();
      });
      return;
    }
    case 'rasp': {
      const rest = art(made.rest), up = art(made.strikes), was = g.globalAlpha, WIDE = 20, half = made.wide / 2, stand = open < 0.01 ? [] : (rubs ?? []).filter((q) => q.on > 0.01), from = Math.max(0, Math.floor((Math.min(...stand.map((q) => q.x)) - half) / WIDE) * WIDE), to = Math.min(rest.width, Math.ceil((Math.max(...stand.map((q) => q.x)) + half) / WIDE) * WIDE);
      const piece = (im: Painting, x: number, end: number): void => { if (end > x) g.drawImage(im, x, 0, end - x, im.height, x, 0, end - x, im.height); }; if (stand.length === 0 || from >= to) { part(made.rest); return; }
      piece(rest, 0, from + 0.8); piece(rest, to, rest.width);
      for (let x = from; x < to; x += WIDE) {
        const end = Math.min(x + WIDE + 0.8, rest.width), on = clamp(open * 1.5 * Math.max(...stand.map((q) => { const far = clamp(1 - Math.abs(x + WIDE / 2 - q.x) / half); return q.on * far * far * (3 - 2 * far); })));
        if (on < 1) piece(rest, x, end); if (on > 0) { g.globalAlpha = was * on; piece(up, x, end); g.globalAlpha = was; }
      }
      return;
    }
    case 'reel': { part(made.rest); if (open > 0.01) { const was = g.globalAlpha; g.globalAlpha = was * clamp(open); part(made.strikes, ...made.at); g.globalAlpha = was; } return; }
    case 'spears': {
      const was = g.globalAlpha, on = clamp(open), out = (): void => { for (const q of spears ?? []) shoots(g, art, made, bow, q); };
      if (on < 1) { if (sags === undefined || hung < 0.01) part(made.rest); else { sagging(g, art(sags.picture), { sags }, hung - 1); if (hung < 0.35) { g.globalAlpha = was * (1 - hung / 0.35); sagging(g, art(made.rest), { sags }, hung); g.globalAlpha = was; } } }
      if (made.folds === undefined) out(); if (on > 0) { g.globalAlpha = was * on; part(made.strikes); if (made.folds !== undefined) out(); g.globalAlpha = was; } return;
    }
    case 'panes': {
      if (made.knife !== undefined) for (const q of knives ?? []) slices(g, art(made.knife.src), made.knife, q);
      if (made.plates !== undefined) {
        // Shields: one that is gone leaves the bare frame, one that is welded on again comes home from before it, and one that gives has cracks in it.
        if (panes === null && sets === null) { part(made.glass); return; } part(made.rest); const was = g.globalAlpha;
        for (const [i, [x, y, w, h]] of made.at.entries()) {
          const v = clamp(panes?.[i] ?? 1), home = sets?.[i] ?? 1; if (home >= 1 && v < 0.25) continue; const k = home < 1 ? 1.5 - 0.5 * home : 1; g.save(); g.globalAlpha = was * clamp(home * 1.6); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.translate(-w / 2, -h / 2); part(made.plates[i]!);
          if (v < 0.99) { const [a, b] = made.hub[i]!; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [wide, tone] of [[7, '#26212c'], [2, '#efe6d6']] as const) { g.lineWidth = wide; g.strokeStyle = tone; for (let n = 0; n < 5; n++) { const way = n * 1.257 + i * 0.7, far = (0.3 + 0.55 * (1 - v)) * Math.min(w, h) * (0.75 + 0.25 * Math.sin(n * 5 + i)); g.beginPath(); g.moveTo(a - x, b - y); for (let q = 1; q <= 4; q++) { const off = 0.16 * far * Math.sin(q * 2.4 + n * 3 + i) * (q < 4 ? 1 : 0); g.lineTo(a - x + ((far * q) / 4) * Math.cos(way) - off * Math.sin(way), b - y + ((far * q) / 4) * Math.sin(way) + off * Math.cos(way)); } g.stroke(); } } }
          g.restore();
        }
        return;
      }
      part(made.rest); if (panes === null && sets === null && gleams === null) { part(made.glass); return; } const glass = art(made.glass), gone = art(made.gone), cracks = art(made.cracks), was = g.globalAlpha;
      for (const [i, [x, y, w, h]] of made.cut.entries()) {
        const v = clamp(panes?.[i] ?? 1), home = sets?.[i] ?? 1, gleam = gleams?.[i] ?? 0, lay = (im: Painting, seen: number, k = 1): void => { if (seen < 0.01) return; g.globalAlpha = was * seen; g.drawImage(im, x, y, w, h, x + (w / 2) * (1 - k), y + (h / 2) * (1 - k), w * k, h * k); };
        if (home < 1) { lay(glass, home, 1.5 - 0.5 * home); continue; }
        if (v < 0.25) { lay(gone, 1); continue; }
        lay(glass, 1);
        // As it is whole again its cracks run back to where they began, and there the glass shines once.
        const runs = clamp(2 - 2 * v); if (runs > 0) { const [a, b] = made.hub[i]!, far = Math.hypot(Math.max(a - x, x + w - a), h); if (runs < 1) { g.save(); g.beginPath(); g.arc(a, b, far * runs, 0, 7); g.clip(); } lay(cracks, 1); if (runs < 1) g.restore(); }
        if (gleam > 0) { g.globalCompositeOperation = 'lighter'; lay(glass, 0.6 * gleam); g.globalCompositeOperation = 'source-over'; }
      }
      g.globalAlpha = was; return;
    }
    case 'stone': paintStone(g, art, made, pieces, lit); return loaded(load?.at ?? hangs?.at ?? mid);
    case 'shears': {
      if (Math.abs(open) < 0.01) { part(made.rest); return; } const im = art(made.rest), [x, y] = made.hinge; blade(g, im, made, open, -1); blade(g, im, made, open, 1);
      g.save(); g.beginPath(); g.rect(x, -im.height, 2 * im.width, 3 * im.height); g.moveTo(x + made.round, y); g.arc(x, y, made.round, 0, 7); g.clip(); part(made.rest); g.restore();
      // Shut, they are one point.
      if (open > 0.8) { const was = g.globalAlpha; g.globalAlpha = was * clamp((open - 0.8) / 0.15); part(made.strikes); g.globalAlpha = was; } return;
    }
    case 'rake': {
      const rest = art(made.rest), was = g.globalAlpha, on = clamp(open / 0.24), [[ux, uy], [lx, ly]] = made.hinges, [ax, ay] = made.at, far = rest.width, high = rest.height; if (on <= 0) { part(made.rest); return; }
      // Each half swings out from under the hull: shut, the lower one lies a little higher than it is painted, and both open wider than that.
      const swing = open * open * (3 - 2 * open);
      for (const [[x, y], turn, edge] of [[made.hinges[0], 0.11 * swing, [[-200, -300], [ux + 190, -300], [ux + 190, uy + 6], [ux - 40, uy + 8], [ux - 190, uy + 14], [-200, uy + 14]]], [made.hinges[1], 0.07 - 0.20 * swing, [[-200, high + 300], [lx + 130, high + 300], [lx + 130, ly - 8], [ux - 40, uy + 8], [ux - 190, uy + 14], [-200, uy + 14]]]] as const) {
        g.save(); g.globalAlpha = was * on; g.translate(x, y); g.rotate(turn); g.translate(-x, -y); g.beginPath(); edge.forEach(([a, b], i) => { if (i === 0) g.moveTo(a, b); else g.lineTo(a, b); }); g.closePath(); g.clip(); part(made.open, ax, ay); g.restore();
      }
      const stays = (seen: number, cut: boolean): void => { g.save(); g.globalAlpha = was * seen; if (cut) { g.beginPath(); ([[ux - 15, -9], [ux - 15, uy - 168], [ux, uy], [lx, ly], [lx - 7, ly + 75], [ux, high + 9], [far + 9, high + 9], [far + 9, -9]] as const).forEach(([a, b], i) => { if (i === 0) g.moveTo(a, b); else g.lineTo(a, b); }); g.closePath(); g.clip(); } part(made.rest); g.restore(); };
      if (on < 1) stays(1 - on, false); stays(1, true); return;
    }
    default: { const never: never = made; return never; }
  }
}

/** In ink one that is still far off is pale, as if there were much air before it, and never black (ink dress). It is laid down as large as it is seen. */
function paled(g: G, art: Art, s: Ship, how: Stands, much: number): void {
  const { a, b } = g.getTransform(), one = Math.min(1, Math.hypot(a, b)), left = Math.max(0, Math.ceil(-s.bow[0])) + 40, up = 160, w = left + s.w * 1.02, h = (s.high ?? s.mid[1] * 2 + 8) + 2 * up, c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w * one)), height: Math.max(1, Math.ceil(h * one)) }), o = c.getContext('2d')!;
  o.imageSmoothingQuality = 'high'; o.scale(one, one); o.translate(left, up); whole(o, art, s, how); o.globalCompositeOperation = 'source-atop'; o.fillStyle = `rgba(228,208,222,${(0.66 * much).toFixed(3)})`; o.fillRect(-left, -up, w + 1, h + 1); g.drawImage(c, -left, -up, c.width / one, c.height / one);
}
let shade: HTMLCanvasElement | null = null, /** What lies on it: one that only hangs there is not laid down again for every picture. */ laid = '';
/** The dark on a hull: by itself first, so that nothing beside it is darkened too. */
function darkened(g: G, art: Art, s: Ship, how: Stands, dark: number): void {
  if (inked) return paled(g, art, s, how, dark);
  // What it carries before its bow and beside its hull is darkened with it.
  const [left, up] = s.great === undefined ? [Math.max(0, Math.ceil(-s.bow[0])) + 40, 160] : [0, 0], w = left + Math.ceil(s.w * 1.02), h = Math.ceil(s.high ?? s.mid[1] * 2 + 8) + 2 * up; shade ??= document.createElement('canvas'); if (shade.width !== w || shade.height !== h) { shade.width = w; shade.height = h; laid = ''; } const o = shade.getContext('2d')!, asks = how.open > 0.01 || how.buckled > 0.01 || how.out != null || how.load != null || how.panes != null || (how.sags ?? 0) > 0.01 || how.sets != null || (how.runs?.fast ?? 0) > 0.02 || (how.white ?? 0) > 0.01 || how.pieces != null ? '' : `${s.w} ${s.bow.join()} ${dark.toFixed(3)} ${(how.dusk ?? 0).toFixed(3)}`; if (asks !== '' && asks === laid) { g.drawImage(shade, -left, -up); return; } laid = asks;
  o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, w, h); o.save(); o.translate(left, up); whole(o, art, s, how); o.restore(); o.globalCompositeOperation = 'source-atop';
  // As much of it as is seen is seen from the bow on; the rest is a black shape with the least of an edge.
  const from = (1 - dark) * 1.55 * w - 0.55 * w, d = o.createLinearGradient(from, 0, from + 0.55 * w, 0.16 * w); d.addColorStop(0, `rgba(6,1,9,${how.dusk ?? 0})`); d.addColorStop(1, 'rgba(6,1,9,.93)'); o.fillStyle = d; o.fillRect(0, 0, w, h);
  g.drawImage(shade, -left, -up);
}

/** It from below, over where it lies: its point and its stern where they are at its side. `broad`: how much of its breadth is seen, which is less and less as it rolls onto its side: 1 to 0. */
export function paintBelow(g: G, art: Art, s: Ship, broad: number): void {
  if (s.below === undefined) return; const { picture, from: [x, y], to: [a, b], flat } = s.below, stern = amid(s), k = (s.w - 34) / Math.hypot(a - x, b - y); g.save(); g.translate(13, stern + 8); g.scale(1, flat + (1 - flat) * broad); g.rotate(-Math.atan2(b - y, a - x)); g.scale(k, k); g.drawImage(art(picture), -x, -y); g.restore();
}

export function paintShip(g: G, art: Art, s: Ship, how: Stands): void {
  const [x, y] = s.mid, under = y + 0.55 * s.thick, was = g.globalAlpha, { buckled, burst } = how;
  // It breaks its back: bow and stern hang down on both sides of the hand.
  if ((how.dark ?? 0) > 0.01) darkened(g, art, s, how, how.dark!); else if (buckled < 0.01) whole(g, art, s, how); else for (const side of [-1, 1]) {
    const half = (): void => { g.beginPath(); g.rect(side < 0 ? x - 2 * s.w : x - 1, -s.w, side < 0 ? 2 * s.w + 1 : 2 * s.w, 3 * s.w); g.clip(); };
    // Plates part over the hand; spars bend there, and leave no gap.
    g.save(); if (s.glass !== undefined && s.forks !== true) half(); g.translate(x, under); g.rotate(side * buckled); g.translate(-x, -under); if (s.glass === undefined) half();
    if (s.forks === true) { g.beginPath(); g.rect(x - 1, y - 0.6 * s.thick, 2 * s.w, 1.2 * s.thick); if (side < 0) g.rect(-s.w, -s.w, 4 * s.w, 4 * s.w); g.clip('evenodd'); } whole(g, art, s, how); g.restore();
  }
  if (burst > 0.02 && s.glass !== undefined) splits(g, art, s, burst);
  else if (burst > 0.02 && /* no plates stand out of stone */ s.stiff !== true) { const k = s.great === undefined ? s.thick / TORN.thick : 1.1, /* a painted hull is thick for its length: its plates are never squeezed, and at most so long */ even = Math.min(0.62 * k, (0.36 * s.w) / TORN.w); g.save(); g.globalAlpha = was * Math.min(1, burst); g.translate(x, /* where its back gapes the widest */ inked ? y - 0.24 * s.thick : y); g.scale(inked ? even : TORN.wide * Math.min(1.2, k), inked ? even : TORN.high * k); g.drawImage(art('burst'), -TORN.x, -TORN.y, TORN.w, TORN.h); g.restore(); }
}

/** Where the splinters stand out of what is built of spars: which one, how far along it from the hand, and aside by parts of how thick it is; how they are turned, and how long they are on a ship of 1240. */
const SPLIT = [[0, -106, 0.02, 0.10, 190], [1, 92, 0.10, 0.07 + Math.PI, 176], [3, 10, -0.26, -0.13, 168], [4, -52, 0.24, 0.34, 66], [6, 118, -0.16, 2.84, 74], [7, -128, -0.16, -0.26, 60], [4, 84, 0.28, 2.76, 50]] as const;
/** Its side breaks open there, glass and all, and splinters stand out of it along its length: three long ones and the rest short, and no star stands in its middle (asked for so, 2026-12-23). */
function splits(g: G, art: Art, { mid: [x, y], thick, w, bare }: Ship, burst: number): void {
  const k = thick / CRUSHED.thick, im = art(CRUSHED.name), long = Math.sqrt(w / 1240); g.save(); g.globalAlpha *= Math.min(1, burst); if (bare === undefined) g.drawImage(im, x - CRUSHED.at[0] * k, y - CRUSHED.at[1] * k, CRUSHED.w * k, CRUSHED.h * k);
  for (const [n, along, aside, turn, size] of SPLIT) { g.save(); g.translate(x + along * long, (bare ?? y) + aside * thick); g.rotate(turn); splinter(g, art(SHEET), n, size * long); g.restore(); } g.restore();
}
/** The sheet of what a hull tears into (torn.webp): the open end of a piece that points to the bow and of one that points to the stern, frames and all, each with the place where it goes on as a hull and how thick it is there; and three plates. */
const ENDS = { bow: { box: [0, 0, 169, 172], at: [46, 87], thick: 150 }, stern: { box: [173, 0, 167, 164], at: [128, 82], thick: 150 } } as const;
const PLATES = [[0, 176, 277, 128], [281, 176, 294, 125], [0, 308, 285, 130]] as const;
/** One place of that sheet, in dots of a sheet 579 wide; the ink dress has it finer. */
const offSheet = (g: G, art: Art, [x, y, w, h]: readonly [number, number, number, number], tx: number, ty: number, tw: number, th: number): void => { const im = art('torn'), f = im.width / 579; g.drawImage(im, x * f, y * f, w * f, h * f, tx, ty, tw, th); };

/** How high its engines are, all of them together. */
export const amid = (s: Ship): number => s.fires.reduce((n, [, y]) => n + y, 0) / Math.max(1, s.fires.length);
/** One half of it, torn off, where it lay in the whole. */
export function paintHalf(g: G, art: Art, s: Ship, torn: Torn, side: 'bow' | 'stern', how: Stands = LEFT, /** Its engine has come off. */ bare = false): void {
  const { painted } = torn, cut = typeof painted === 'object' ? painted[side] : undefined; if (cut !== undefined) { if (inked) lays(g, art(cut[0]), cut[1], cut[2]); else g.drawImage(art(cut[0]), cut[1], cut[2]); return; }
  const { box: [, , w, h], at, thick } = ENDS[side], far = 4 * s.w, ragged = side === 'bow' ? 1 : -1; g.save(); g.beginPath();
  // Its edge goes to and fro, and further out where the open end lies over it.
  const under = (at: number): number => torn.hulls.reduce((n, [middle, one]) => Math.max(n, s.glass === undefined && Math.abs(at - middle) < 0.36 * one ? 0.36 * one : 0), 0);
  g.moveTo(torn.x - ragged * far, -far); g.lineTo(torn.x, -far); if (painted === undefined) for (let i = 0; i <= 40; i++) { const at = s.mid[1] * (i / 20); g.lineTo(torn.x + ragged * (under(at) + (i % 2 === 0 ? 0 : 0.05 * s.thick)), at); } g.lineTo(torn.x, far); g.lineTo(torn.x - ragged * far, far); if (bare && side === 'stern' && s.joint !== undefined) { const [at, high] = s.joint, y = amid(s); for (const [a, b] of [[torn.x + far, y + high], [at, y + high], [at, y - high], [torn.x + far, y - high]] as const) g.lineTo(a, b); } g.closePath(); g.clip(); if (typeof painted === 'string') g.drawImage(art(painted), 0, 0); else whole(g, art, s, how); g.restore();
  if (s.glass !== undefined) { for (const [n, [middle, one, lies]] of torn.hulls.entries()) { g.save(); g.translate(torn.x, middle); tornEnd(g, art(SHEET), side, one, lies === undefined ? null : { n, lies }); g.restore(); } return; }
  for (const [middle, one] of torn.hulls) { const k = one / thick, kx = Math.min(k * 1.15, 1.5); offSheet(g, art, ENDS[side].box, torn.x - at[0] * kx, middle - at[1] * k, w * kx, h * k); }
}
/** One of the plates that fly off, its middle at 0,0. */
export function paintPlate(g: G, art: Art, s: Ship, n: number, long: number): void { if (s.glass !== undefined) return splinter(g, art(SHEET), n, long); const at = PLATES[n % PLATES.length]!, k = long / at[2]; offSheet(g, art, at, -long / 2, (-at[3] * k) / 2, long, at[3] * k); }
/** Where the middle of what is left of it lies in the whole, and how long that is. */
export const leftOf = (s: Ship): { readonly mid: P; readonly w: number } => { if (typeof s.left === 'string') return { mid: s.mid, w: s.w }; if (isBeaten(s.left)) return { mid: [s.left.bowAt[0] + s.left.size[0] / 2, s.left.bowAt[1] + s.left.size[1] / 2], w: s.left.size[0] }; const both = s.left.painted, cut = typeof both === 'object' ? both.bow : undefined; if (cut !== undefined) return { mid: [cut[1] + cut[3] / 2, cut[2] + cut[4] / 2], w: Math.max(cut[3], cut[4]) }; const from = Math.min(0, s.bow[0]); const to = s.left.x + (s.glass === undefined ? 0 : 0.45 * Math.max(0, ...s.left.hulls.map(([, one]) => one))); return { mid: [(from + to) / 2, s.mid[1]], w: (to - from) * 1.12 }; };
/** What is left of it is higher than it is long, as a slab of stone is where it stands. */
export const standing = (s: Ship): boolean => { const both = typeof s.left === 'object' && !isBeaten(s.left) ? s.left.painted : undefined, cut = typeof both === 'object' ? both.bow : undefined; return cut !== undefined && cut[4] > 1.5 * cut[3]; };
/** How far what is left of it goes down from its middle, in parts of how long it is. */
export const deepOf = (art: Art, s: Ship): number => {
  if (typeof s.left === 'string' || isBeaten(s.left)) { const im = art(typeof s.left === 'string' ? s.left : s.left.bow); return im.height / im.width / 2; }
  const cut = typeof s.left.painted === 'object' ? s.left.painted.bow : undefined; return (cut === undefined ? s.thick : cut[4]) / 2 / leftOf(s).w;
};
/** What is left of it, its middle at 0,0 and `long` from end to end. */
export function paintWreck(g: G, art: Art, s: Ship, long: number): void {
  g.save(); if (typeof s.left === 'string' || isBeaten(s.left)) { const im = art(typeof s.left === 'string' ? s.left : s.left.bow), k = long / im.width; g.scale(k, k); g.drawImage(im, -im.width / 2, -im.height / 2); } else { const { mid, w } = leftOf(s), k = long / w; g.scale(k, k); g.translate(-mid[0], -mid[1]); paintHalf(g, art, s, s.left, 'bow'); } g.restore();
}
/** Which half of a wreck that was sawn through: 1 has its bow, 2 the end where it tore off its ship. */
export type Side = 1 | 2;
/** Each half is painted once: so many dots for the whole of it, how many teeth the saw left in the cut, how deep, and how far in the bare metal is seen there, in shares of the whole. */
const SAWN = { dots: 760, teeth: 17, deep: 0.012, bare: 0.016 }, sawn = new WeakMap<Ship, Partial<Record<Side, HTMLCanvasElement>>>();
/** The same sawn through its middle: one half of it, as large as it was in the whole, about its own middle (asked for so, 2026-12-24). */
export function paintSawn(g: G, art: Art, s: Ship, long: number, side: Side): void {
  const all = sawn.get(s) ?? {}, { dots, teeth, deep, bare } = SAWN; sawn.set(s, all);
  if (all[side] === undefined) {
    const it = (all[side] = Object.assign(document.createElement('canvas'), { width: 1.1 * dots, height: 1.1 * dots })), c = it.getContext('2d')!, way = side === 1 ? 1 : -1;
    // Along the cut from above to below, and back round what is beyond `far` of it.
    const beyond = (from: number, far: number): void => { c.beginPath(); for (let i = 0; i <= 2 * teeth; i++) c.lineTo((from + (i % 2 === 0 ? 0 : deep)) * dots, (i / (2 * teeth) - 0.5) * 1.1 * dots); c.lineTo(far * dots, 0.55 * dots); c.lineTo(far * dots, -0.55 * dots); c.fill(); };
    c.imageSmoothingQuality = 'high'; c.translate(0.55 * dots, 0.55 * dots); paintWreck(c, art, s, dots);
    c.globalCompositeOperation = 'destination-out'; beyond(0, 0.55 * way);
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(232,222,205,.78)'; beyond(-bare * way, 0.55 * way);
  }
  const k = long / dots; g.save(); g.translate(side === 1 ? long / 4 : -long / 4, 0); g.scale(k, k); g.drawImage(all[side], -0.55 * dots, -0.55 * dots); g.restore();
}
