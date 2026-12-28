// The title takes the player's hand: which of her hands goes after the pointer, how it goes, and what she does when
// nobody is there. Places are in the window's pixels, times in seconds. Nothing here knows the page.

export type Spot = { readonly x: number; readonly y: number };
/** Where an arm of hers leaves her, the way out of her there, and how dark her skin has become. */
export type Root = Spot & { readonly nx: number; readonly ny: number; readonly tone: number; /** Where its palm lies on her back while it has nothing to do; without it, it hangs under her. */ readonly lies?: Spot };
/** A place on the page that belongs to the player's eye or finger. */
export type Clear = { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
/** The window: how large she is in it, 1 as on a desk 1728 wide, and what no hand may lie over: what is written above her, and what can be pressed below her. */
export type Room = { readonly k: number; /** Half a palm as it comes to us. */ readonly large: number; /** The same at rest; far under her without it. */ readonly small?: number; readonly above: readonly Clear[]; readonly below: readonly Clear[] };
/** What the player does. `at` is null while there is nothing she could go after: the pointer is on a button, or gone. */
export type Sees = { readonly at: Spot | null; readonly down: boolean; /** Seconds since the pointer moved or pressed. */ readonly quiet: number };

/** Half a palm at rest; how far it hangs; how far it can go. For `k` 1. */
const SMALL = 15.5, HANGS = 88, REACHES = 540;
/** A palm stays so many of its own sizes short of the pointer, open, and shut. Its fingers reach 3.6 beyond its middle. */
const SHORT = 3, HAS = 0.75, FINGERS = 3.6;
/** An arm that goes down needs so little room between its root and its palm, one that goes up over her so much: a shorter one would have to begin outside her. */
const DOWN = 1.3, UP = 4.7;
/** Another hand must be so much nearer before it takes over. */
const KEEPS = 70;
/** After so long without a movement she is curious, and after so long she has had enough. */
const CURIOUS = 1.3, ENOUGH = 5.5;
/** A closing lasts at least so long, however short the click; and a hand that has to come first closes after so long at the latest. */
const SHUTS = 0.28, COMES = 0.3;
/** Hand on a container: it goes there, has it, gives it a push, and has it again. */
const TAKES = 0.62, PUSHES = 0.95, CATCHES = 2.05, DONE = 2.5;

export const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
export const ease = (q: number): number => { const k = clamp(q); return k * k * (3 - 2 * k); };

/** One of her hands. It is written to in every picture. */
export type Hand = {
  readonly i: number;
  /** The middle of its palm, and how fast that goes. */
  x: number; y: number; vx: number; vy: number;
  /** What it goes after, which comes a little behind the pointer. */
  tx: number; ty: number;
  /** What its fingers go to; null while it hangs. */
  onX: number; onY: number; on: boolean;
  /** 0 it hangs, 1 it is out here with us. */
  near: number;
  shut: number;
  /** It cannot get there, 0 to 1. */
  strain: number;
  /** Since when it has been sent for, and since when it is on its way home. */
  since: number; home: number;
  /** How far it has grown out of her, 0 to 1. */
  out: number;
};

export type Said = "reach" | "shut" | "open" | "turn" | "beat";
/** A container in a hand: how far out of its rack, and how far rolled, in turns. */
export type Handled = { readonly box: string; out: number; roll: number };

/** How low a fingertip may come at this x, or how high. Beside a button the way down opens slowly, so that no hand falls off its edge. */
export function floor(room: Room, x: number, off: number): number {
  let y = Infinity;
  for (const c of room.below) y = Math.min(y, c.top - off + 1.1 * Math.max(0, c.left - off - x, x - c.right - off));
  return y;
}
export function roof(room: Room, x: number, off: number): number {
  let y = -Infinity;
  for (const c of room.above) y = Math.max(y, c.bottom + off - 1.1 * Math.max(0, c.left - off - x, x - c.right - off));
  return y;
}

/** How near a palm of this size may come to its own root in this direction (`dx`, `dy` as from the root, y down). */
export function nearest(dx: number, dy: number, size: number): number { return size * (DOWN + (UP - DOWN) * ease((0.45 - dy / (Math.hypot(dx, dy) || 1)) / 0.7)); }

/** The palm of a hand of this size that goes after `to`: short of it, on the way from its root. On what is too near for that it lies. */
export function short(root: Spot, to: Spot, size: number, stays: number, most: number): Spot {
  // Right at its shoulder there is no way there: it hangs.
  const by = to.x - root.x, down = to.y - root.y, hangs = 1.5 * size * (1 - ease(Math.hypot(by, down) / (2.5 * size))), far = Math.hypot(by, down + hangs) || 1, x = by / far, y = (down + hangs) / far;
  const long = Math.min(most, Math.max(nearest(x, y, size), Math.hypot(by, down) - stays * size));
  return { x: root.x + x * long, y: root.y + y * long };
}

export class Hands {
  readonly all: Hand[];
  /** The one that goes after the pointer. */
  private after: Hand | null = null;
  private pressed = -9; private closed = -9; private held = false; private went = false; private spot: Spot = { x: 0, y: 0 };
  /** What she does by herself: when, and what. */
  private next: number; private act: { readonly is: "turn"; readonly hand: Hand; readonly it: Handled; readonly from: number; said: boolean } | null = null;
  private last = ""; private born = -1; private told = -9;
  private readonly chance: () => number; private readonly says: (what: Said) => void;
  constructor(n: number, chance: () => number, says: (what: Said) => void) {
    this.chance = chance; this.says = says; this.next = 0;
    this.all = Array.from({ length: n }, (_, i): Hand => ({ i, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, onX: 0, onY: 0, on: false, near: 0, shut: 0, strain: 0, since: -9, home: -9, out: 0 }));
  }
  /** The container in her hand, for as long as it is there. */
  get handled(): Handled | null { return this.act?.it ?? null; }
  private wait(now: number): void { this.next = now + 6 + 3 * this.chance(); }

  /** `boxes`: where her containers are. `beat`: her tail strikes. */
  step(now: number, dt: number, roots: readonly (Root | null)[], room: Room, sees: Sees, boxes: () => readonly { readonly id: string; readonly at: Spot }[]): void {
    const { k } = room;
    if (this.born < 0) { this.born = now; this.wait(now + 1); }
    // A finger that is gone again still gets its whole answer.
    const wants = sees.at !== null && (sees.down || sees.quiet < ENOUGH) ? sees.at : this.after !== null && this.shut(now) ? this.spot : null;
    if (wants !== null) this.spot = wants;
    this.choose(now, roots, wants, room);
    this.press(now, sees);
    if (wants !== null || sees.quiet < 0.2) { this.wait(now); this.drop(); }
    // A hand that lies on her back has no way to what stands behind her ribs.
    else if (this.act === null && now > this.next && roots.every((r) => r?.lies === undefined)) this.begin(now, roots, room, boxes());
    for (const h of this.all) {
      const root = roots[h.i];
      if (root == null) continue;
      this.one(h, root, now, dt, room, sees, wants, boxes);
    }
    const act = this.act;
    if (act !== null && now - act.from > DONE) { act.it.out = 0; act.it.roll = 0; this.act = null; act.hand.home = now; this.wait(now - DONE); }
  }

  private choose(now: number, roots: readonly (Root | null)[], wants: Spot | null, room: Room): void {
    const { k } = room;
    if (wants === null) { if (this.after !== null) { this.after.home = now; this.after = null; } return; }
    // Once it has closed it is this one, until it opens.
    if (this.after !== null && this.shut(now)) return;
    let best: Hand | null = null, least = Infinity;
    for (const h of this.all) {
      const r = roots[h.i]; if (r == null || h.out < 0.7) continue;
      // None goes after what lies at its own shoulder while another can.
      const dx = wants.x - r.x, dy = wants.y - r.y, tight = Math.max(0, nearest(dx, dy, room.large) + SHORT * room.large - Math.hypot(dx, dy)) * ease((0.45 - dy / (Math.hypot(dx, dy) || 1)) / 0.7);
      const far = Math.hypot(dx, dy * 0.6) + 1.6 * tight - (h === this.after ? KEEPS * k : 0);
      if (far < least) { least = far; best = h; }
    }
    if (best === this.after || best === null) return;
    if (this.after !== null) this.after.home = now;
    this.after = best; best.since = now; best.tx = best.x; best.ty = best.y;
    if (now - this.told > 2.5) { this.told = now; this.says("reach"); }
  }
  private shut(now: number): boolean { return this.held || now - this.closed < SHUTS || (this.closed < this.pressed && now - this.pressed < COMES + 0.05); }
  private press(now: number, sees: Sees): void {
    const h = this.after, down = sees.down && h !== null;
    if (down && !this.held) { this.pressed = now; this.went = false; }
    this.held = down;
    // It is heard as the fingers meet, which is later where the hand had to come first.
    if (h !== null && !this.went && this.shut(now) && h.shut > 0.5) { this.went = true; this.says("shut"); }
    if (this.went && !this.shut(now)) { this.went = false; this.says("open"); }
  }
  /** Whatever she was doing by herself is let go of. */
  private drop(): void { const a = this.act; if (a !== null) { a.it.out = 0; a.it.roll = Math.round(a.it.roll); a.hand.home = 0; this.act = null; } }

  /** What she does when nobody is there: never the same thing twice running. */
  private begin(now: number, roots: readonly (Root | null)[], room: Room, boxes: readonly { readonly id: string; readonly at: Spot }[]): void {
    const near = boxes.filter((b) => b.id !== this.last && this.all.some((h) => { const r = roots[h.i]; return r != null && Math.abs(r.x - b.at.x) < 150 * room.k; }));
    if (this.last === "beat" ? near.length === 0 : near.length === 0 || this.chance() < 0.42) { this.last = "beat"; this.says("beat"); this.wait(now); return; }
    const box = near[Math.floor(this.chance() * near.length)]!;
    // The one that has just room enough to reach it.
    let hand = this.all[0]!, least = Infinity;
    for (const h of this.all) { const r = roots[h.i]; if (r == null) continue; const dx = box.at.x - r.x, dy = box.at.y - r.y, far = Math.abs(Math.hypot(dx, dy) - nearest(dx, dy, 23 * room.k) - 30 * room.k); if (far < least) { least = far; hand = h; } }
    this.last = box.id; hand.since = now; hand.tx = hand.x; hand.ty = hand.y;
    this.act = { is: "turn", hand, it: { box: box.id, out: 0, roll: 0 }, from: now, said: false };
  }

  private one(h: Hand, root: Root, now: number, dt: number, room: Room, sees: Sees, wants: Spot | null, boxes: () => readonly { readonly id: string; readonly at: Spot }[]): void {
    const { k } = room, side = h.i % 2 === 0 ? 1 : -1, act = this.act?.hand === h ? this.act : null, goes = h === this.after && wants !== null;
    // They come out of her one after the other, from the bow.
    h.out = clamp((now - this.born - 0.09 * h.i) / 0.75);
    const { lies } = root, homeX = lies !== undefined ? lies.x : root.x + (12 * side + 5 * Math.sin(now * 0.45 + h.i * 2.1)) * k, homeY = lies !== undefined ? lies.y + 1.5 * Math.sin(now * 0.9 + h.i * 1.3) * k : root.y + HANGS * (0.94 + 0.12 * ((h.i * 0.618) % 1)) * k + 4 * Math.sin(now * 0.6 + h.i * 1.3) * k;
    let toX = homeX, toY = homeY, stiff = 46, how = 0.95, near = 0, shut = 0.1, on = false, strain = 0;
    const size = this.size(h, room);
    if (goes) {
      const shuts = this.shut(now), rests = sees.quiet - CURIOUS, most = REACHES * k;
      // It comes a little after the pointer, and at first it draws back: it has to swing itself out.
      const lag = 1 - Math.exp(-dt / (shuts ? 0.02 : 0.095)); h.tx += (wants.x - h.tx) * lag; h.ty += (wants.y - h.ty) * lag;
      const set = now - h.since;
      near = 1; stiff = shuts ? 460 : 190; how = shuts ? 0.8 : 0.74; shut = 0.02; on = true;
      let x = h.tx, y = h.ty;
      if (!shuts && rests > 0) { // it feels for what is there
        const a = ease(rests / 0.6); x += 9 * k * a * Math.sin(rests * 2.3); y += 7 * k * a * Math.sin(rests * 3.1 + 1); shut = 0.46 * a * (0.5 - 0.5 * Math.cos(rests * 3.4)) ** 2;
      }
      const p = short(root, { x, y }, size, shuts ? HAS : SHORT, most), over = Math.hypot(x - root.x, y - root.y) - most - 3.4 * size;
      strain = clamp(over / (120 * k)) * (shuts ? 0.3 : 1);
      toX = p.x; toY = p.y; h.onX = x; h.onY = y;
      // It closes round what it has come to, not on the way.
      if (shuts) { if (this.closed < this.pressed && (Math.hypot(toX - h.x, toY - h.y) < 2.4 * size || now - this.pressed > COMES)) this.closed = now; if (this.closed >= this.pressed) shut = 1; }
      if (!shuts && set < 0.13 && h.near < 0.4) { const l = Math.hypot(x - h.x, y - h.y) || 1; toX = h.x - ((x - h.x) / l) * 26 * k; toY = h.y - ((y - h.y) / l) * 26 * k; shut = 0.35; on = false; near = 0.1; }
    } else if (act !== null) {
      const t = now - act.from, at = boxes().find((b) => b.id === act.it.box)?.at;
      if (at !== undefined) {
        const has = (t > TAKES && t < PUSHES) || (t > CATCHES && t < CATCHES + 0.3), p = short(root, at, size, 1, REACHES * k), flick = ease((t - PUSHES) / 0.12) - ease((t - CATCHES + 0.25) / 0.25);
        near = t < DONE - 0.3 ? 0.5 : 0; stiff = 150; how = 0.85; on = true; shut = has ? 0.85 : 0.15; h.onX = at.x; h.onY = at.y;
        // While it turns by itself the hand is out of its way, open, beside it.
        const away = (at.x < root.x ? 0.62 : -0.62) * flick, c = Math.cos(away), s = Math.sin(away), dx = p.x - root.x, dy = p.y - root.y; toX = root.x + dx * c - dy * s; toY = root.y + dx * s + dy * c;
        act.it.out = ease((t - TAKES - 0.08) / 0.3) - ease((t - CATCHES - 0.02) / 0.22);
        // Nothing holds it once it is pushed: it goes round evenly until the hand is there again.
        act.it.roll = clamp((t - PUSHES) / (CATCHES - PUSHES));
        if (!act.said && t > TAKES) { act.said = true; this.says("turn"); }
        if (t > CATCHES + 0.3) { toX = homeX; toY = homeY; on = false; stiff = 46; }
      }
    } else if (wants !== null && lies === undefined) { // the others look the same way
      const dx = wants.x - h.x, dy = wants.y - h.y, l = Math.hypot(dx, dy) || 1, much = 16 * k * clamp(1.4 - l / (900 * k)); toX += (dx / l) * much; toY += (dy / l) * much * 0.6;
    }
    // Nothing of it comes over what is written, or what can be pressed.
    h.on = on;
    if (on) { const by = this.off(h, toX, toY, size, room); toY += by; h.onY += by; }
    h.near += (near - h.near) * (1 - Math.exp(-dt * (near > h.near ? 7 : 3.2)));
    h.strain += (strain - h.strain) * (1 - Math.exp(-dt * 6));
    h.shut += (shut - h.shut) * (1 - Math.exp(-dt * (shut > 0.8 ? 40 : 9)));
    if (h.out < 1) { // out of her, a little too far, and back
      const q = h.out, e = q === 0 ? 0 : 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2; h.x = root.x + (homeX - root.x) * e; h.y = root.y - 30 * k + (homeY - root.y + 30 * k) * e; h.vx = h.vy = 0; h.tx = h.x; h.ty = h.y; return;
    }
    // The spring of a fight's hands, softer on the way home.
    const damp = 2 * Math.sqrt(stiff) * how, n = Math.max(2, Math.ceil(dt / 0.012)), s = dt / n;
    for (let i = 0; i < n; i++) { h.vx += ((toX - h.x) * stiff - h.vx * damp) * s; h.vy += ((toY - h.y) * stiff - h.vy * damp) * s; h.x += h.vx * s; h.y += h.vy * s; }
    // It swings round its shoulder, never through it.
    const dx = h.x - root.x, dy = h.y - root.y, far = Math.hypot(dx, dy) || 1, wide = 0.96 * nearest(dx, dy, size) - far;
    if (wide > 0) { const ux = dx / far, uy = dy / far, into = Math.min(0, h.vx * ux + h.vy * uy); h.x += ux * wide; h.y += uy * wide; h.vx -= ux * into; h.vy -= uy * into; }
    const by = this.off(h, h.x, h.y, size, room); if (by !== 0) { h.y += by; if (h.vy * by < 0) h.vy = 0; }
  }
  /** How far up or down a hand at this place has to go, so that neither its palm nor its fingers lie over what is the player's. */
  private off(h: Hand, x: number, y: number, size: number, room: Room): number {
    const l = Math.hypot(h.onX - x, h.onY - y) || 1, tipX = h.on ? x + ((h.onX - x) / l) * FINGERS * size : x, tipY = h.on ? y + ((h.onY - y) / l) * FINGERS * size : y + FINGERS * size, by = 10 * room.k, palm = 1.4 * size;
    const down = Math.max(0, roof(room, tipX, by) - tipY, roof(room, x, by) - y + palm), up = Math.max(0, tipY - floor(room, tipX, by), y + palm - floor(room, x, by));
    return down - up;
  }
  /** Half its palm. */
  size(h: Hand, { k, large, small = SMALL * k }: Room): number { return (small + (large - small) * h.near) * (0.3 + 0.7 * ease(h.out * 1.4)); }
}
