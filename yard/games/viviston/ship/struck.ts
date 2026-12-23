// How her body takes a blow (asked for so, 2026-12-23): under 10 her back gives and she goes down and rolls a little, hardly for 2, for 8 so that nobody misses it; from 10 there is more of all that; from 15
// everything stands still for a moment, she is driven down, rolls, and her containers come after her. Nothing here draws: her skin and her places
// (index.ts) and the turn that is played out (client/fight/play.ts) go by the same numbers.

/** One dot of a page 1728 wide is the measure of every way here. */
type Weight = {
  /** Seconds in which everything stands still with the weapon in her. */ readonly stop: number;
  /** Seconds until she lies level again, the stop with them. */ readonly level: number;
  /** How far all of her goes down. */ readonly down: number;
  /** How far her back gives where she is struck. */ readonly gives: number;
  /** Degrees she rolls about her own length, and degrees she tips over that end which is struck. */ readonly roll: number; readonly tilt: number;
};
const LIGHT = Array.from({ length: 10 }, (_, harm): Weight => { const k = harm / 9; return { stop: 0, level: 0.25 + 0.15 * k, down: 26 * k ** 1.6, gives: 5 + 14 * k, roll: 2.4 * k, tilt: 1 * k }; });
const HARD: Weight = { stop: 0, level: 0.42, down: 29, gives: 20, roll: 3, tilt: 1.3 };
const HEAVY: Weight = { stop: 0.08, level: 0.68, down: 42, gives: 20, roll: 5, tilt: 3 };
export const weighs = (harm: number): Weight => (harm >= 15 ? HEAVY : harm >= 10 ? HARD : LIGHT[Math.max(0, Math.min(9, Math.floor(harm)))] as Weight);

/** A blow: at which second, how hard, where along her (-1 her stern, 1 her bow), and in how many seconds she has to lie level. */
type Blow = { readonly at: number; readonly harm: number; readonly x: number; readonly where: number; readonly room: number };
/** Where her back gives: at this x, so many dots, over so much of her length; and how far to both sides of it the push has run on along her, half of it each way. */
export type Dent = { readonly x: number; readonly deep: number; readonly wide: number; readonly runs: number };
export type Sway = { /** Dots. */ readonly down: number; /** Radians: her bow goes down by it. */ readonly tilt: number; /** Radians. */ readonly roll: number; /** Only as she drifts off (dead.ts): radians about her middle, dots to the right, and so much farther from the eye. */ readonly yaw?: number; readonly aside?: number; readonly far?: number; readonly dents: readonly Dent[]; /** How far a container is still behind her, for one at the blow and for each FAR further off. */ readonly hops: readonly [number, number, number, number]; readonly hopsAt: number };

/** So many blows can be on her at once. */
export const DENTS = 3;
/** Of her own length: from one of the four `hops` to the next. */
export const FAR = 3;
/** Seconds in which she lies level when the turn is cut short. */
const HOME = 0.1;
/** Of her own length in a second: so fast a push runs along her back. */
const RUNS = 15;
/** Her ribs hold them: of the way she goes they stay behind by no more than this share. */
const LOOSE = 0.42;
const RAD = Math.PI / 180, clamp = (x: number): number => Math.max(0, Math.min(1, x)), soft = (x: number): number => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** Driven there in `goes` seconds, and home as a heavy thing on a spring: a little past it, and at rest at `ends`. */
function thrown(t: number, goes: number, ends: number, damp: number): number {
  if (t <= 0 || t >= ends) return 0;
  if (t < goes) return Math.sin((Math.PI / 2) * (t / goes));
  const u = t - goes, rest = ends - goes, w = 2.8 / (damp * rest), d = w * Math.sqrt(1 - damp * damp);
  return Math.exp(-damp * w * u) * (Math.cos(d * u) + ((damp * w) / d) * Math.sin(d * u)) * (1 - soft((u / rest - 0.75) / 0.25));
}

export class Struck {
  private blows: readonly Blow[] = [];
  /** `room`: seconds until she is struck again. */
  add(blow: Blow): void { this.blows = [...(this.home === null ? this.blows.slice(1 - DENTS) : []), blow]; this.home = null; }
  /** Nobody waits for her any more: she is level in a tenth of a second. */
  lies(now: number): void { if (this.moves(now)) this.home ??= now; }
  private home: number | null = null;
  /** Whether anything of her is out of its place. */
  moves(now: number): boolean { if (this.blows.length > 0) this.blows = this.home !== null && now - this.home >= HOME ? [] : this.blows.filter((b) => now - b.at < Math.max(weighs(b.harm).level, b.room)); return this.blows.length > 0; }
  sway(now: number): Sway {
    const hops: [number, number, number, number] = [0, 0, 0, 0], dents: Dent[] = [], left = this.home === null ? 1 : 1 - soft((now - this.home) / HOME); let down = 0, tilt = 0, roll = 0;
    for (const b of this.blows) {
      const w = weighs(b.harm), k = Math.min(1, b.room / w.level), t = (now - b.at) / k - w.stop, ends = w.level - w.stop;
      // A blow of 17 goes a little deeper than one of 15, and the weapon is in her before she goes.
      const more = left * (b.harm < 10 ? 1 : Math.min(1.3, 0.8 + 0.2 * (b.harm / (w === HEAVY ? 16 : 12)))), stands = w.stop === 0 ? 0 : 0.4 * soft((t + w.stop) / 0.016) * (t < 0 ? 1 : 1 - soft(t / 0.05));
      const far = thrown(t, 0.09, ends, 0.62), side = b.where + (b.where < 0 ? -0.25 : 0.25);
      down += w.down * more * far; tilt += w.tilt * RAD * more * Math.max(-1, Math.min(1, side)) * thrown(t - 0.015, 0.1, ends - 0.015, 0.55); roll += w.roll * RAD * more * thrown(t - 0.03, 0.12, ends - 0.03, 0.5);
      const goes = 0.045, runs = Math.max(0, t - goes); dents.push({ x: b.x, deep: w.gives * more * Math.max(stands, t < goes ? Math.sin((Math.PI / 2) * clamp(t / goes)) : 1 - soft(runs / (Math.min(ends, 0.36) - goes))), wide: 1.1 + 2.4 * runs, runs: RUNS * runs });
      hops.forEach((h, i) => { hops[i] = h + LOOSE * w.down * more * (far - thrown(t - 0.045 - 0.02 * i, 0.09, ends - 0.045 - 0.02 * i, 0.5)); });
    }
    return { down, tilt, roll, dents, hops, hopsAt: this.blows.at(-1)?.x ?? 0 };
  }
}
/** How far her back is down at this place along her. */
export const gives = (dents: readonly Dent[], x: number): number => dents.reduce((n, d) => n + (d.deep / 2) * (Math.exp(-(((x - d.x - d.runs) / d.wide) ** 2)) + Math.exp(-(((x - d.x + d.runs) / d.wide) ** 2))), 0);
/** How far a container at this place is behind her. */
export function hop({ hops, hopsAt }: Pick<Sway, 'hops' | 'hopsAt'>, x: number): number { const f = Math.min(2.999, Math.abs(x - hopsAt) / FAR), i = Math.floor(f); return hops[i]! + (hops[i + 1]! - hops[i]!) * (f - i); }
