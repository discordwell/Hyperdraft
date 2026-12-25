// How each figure rides (stage/scenery.ts `carry`): the engine and the cars dip as their wheels cross the rail's joints,
// one after another down the line; the slack between them runs back at a jolt; a car that fires kicks; a highball pulls
// each car in its turn; and a foe keeps up beside the train on its own legs or wheels. A few px about each one's place:
// a drop place and a card's chip never move.
//
// A blow goes by the stage's time, as everything that lands with it does: the vehicle struck is thrown on the frame it
// lands and held there, and the couplings knock down the train after it, one by one.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import type { Ground } from "../../content/foes/rows.ts";
import { standsOf } from "../../content/keys.ts";
import FOES from "./foes.json" with { type: "json" };
import { DROPS_MS } from "../blow.ts";
import type { Missile } from "./shots.ts";
import type { Travel } from "./travel.ts";

const DEG = Math.PI / 180;
/** A horse's bound, in ms of `Travel.stride`. */
export const BOUND = 470;
/** Between two joints of the rail, in px at scale 1. */
export const JOINT = 366;

/** How a foe keeps up with the train. */
export type Gait = "paws" | "hooves" | "air" | "legs" | "wheels" | "trolley";

/**
 * A foe's row in foes.json, by its art. `gait`: a dog bounds, a horse gallops, the Drovers' horses go on cloud, a man on
 * foot beside the line runs until he boards; a machine rolls on its own wheels; and a man who stands his ground (on the
 * line ahead, or beside it) stands on a trolley that is pushed along, or he would skate. `rails`: its wheels are a
 * train's, so a track is laid under it. `stretch`: how far a runner's stretched drawing stands from its gathered one, as a
 * share of its height: the two are painted with their feet at different places, and this lays their bodies over each
 * other (measured off the finals). `rig`: the rig gear.ts drew by hand onto this very picture, for its wheels or its
 * horse. `wheels`: a machine's seen from a corner, which art/take_in.py does not find, by pose: its middle as shares of
 * the painted part's width and height, its radius as a share of the height, and how narrow it is seen; one with something
 * painted inside it, as the Company Town's have an ox each, has half as much again as its radius, which lays the glint that goes round
 * on its rim. `round`: its pictures in the game face right, where all others face left. `strikes`: it runs before the
 * train and strikes behind itself, so its blow's picture goes that way and not the way it runs. `burst`: its attack is painted as it lands, the burst
 * in it. `star`: a star, at its far end, where the weapon lands or what it throws leaves it: the stage draws none of its own over it. `rope`: it throws the loop it swings over its head (ropes.ts). `foot`: the middle of its foot in that picture, a share of the picture's width, where the burst or the weapon comes
 * down to the ground and would be read as its foot: he stood up to 190 px further back in his blow than before and after it
 * (measured off the finals, by what both pictures have the same near the ground); by pose, for one whose picture at rest
 * comes down to the ground on one side of it alone. `lies`: a thing that lies on a corner of
 * itself, going nowhere and facing nobody, as the house the Company Town throws does: the middle of its base in each picture,
 * a share of the picture's width, where the stage would take the corner for its foot. `back`: it is painted struck on its
 * back, all its legs up: how high the middle of its body lies there, a share of its height; it rolls over onto its feet (bearing.ts). `throws`: what a machine strikes with, which crosses to the train while it stays on its rail; a bolt where it does not
 * say. The other parts are art/take-in.ts's alone, which takes what is of one picture away with that picture.
 */
export type Rig = "engine" | "town" | "model" | "horse";
type Foe = { readonly gait?: Gait; readonly rails?: boolean; readonly stretch?: number; readonly rig?: Rig; readonly round?: true | "painted"; readonly strikes?: "right"; readonly burst?: boolean; readonly star?: boolean; readonly rope?: boolean; readonly foot?: number | Readonly<Record<string, number>>; readonly back?: number; readonly lies?: Readonly<Record<string, number>>; readonly throws?: "hook" | Missile; readonly wheels?: Readonly<Record<string, readonly (readonly number[])[]>>; readonly hat?: Hat };
/** Left, top, right and bottom. */
type Corners = readonly [number, number, number, number];
/** What a foe wears on its head, in the px of the painting of its rest: the `box` round it, its outline (`cut`), and what of that its head is painted over (`under`), in the colour of the brim there. */
type Hat = { readonly box: Corners; readonly cut: readonly (readonly number[])[]; readonly under: readonly (readonly number[])[]; readonly brim: string };
/** A boss with no row in foes.json yet, by what its own row says it goes on (content/foes/rows.ts `stands`). */
const BY_GROUND: Readonly<Record<Ground, Foe>> = { rails: { gait: "wheels", rails: true }, road: { gait: "wheels" }, water: { gait: "wheels" }, sky: { gait: "air" } };
const foeOf = (art: string): Foe | undefined => {
  const kind = art.replace(/^enemy\//, "");
  const on = standsOf(kind)?.on;
  return ((FOES as Readonly<Record<string, unknown>>)[kind] as Foe | undefined) ?? (on === undefined ? undefined : BY_GROUND[on]);
};
export const gaitOf = (art: string): Gait | null => foeOf(art)?.gait ?? null;
export const throwsOf = (art: string): "hook" | Missile => foeOf(art)?.throws ?? "iron";
/** Whether a foe's attack picture is of the blow as it lands, not of a blow held up. */
export const isBurst = (art: string): boolean => foeOf(art)?.burst === true;
/** Whether that picture has its star painted. */
export const starred = (art: string): boolean => foeOf(art)?.star === true;
/** Whether a foe goes on the water (content/foes/rows.ts `stands`): it heaves on it, and a river lies under it (river.ts). */
export const afloat = (art: string): boolean => standsOf(art.replace(/^enemy\//, ""))?.on === "water";
/** Whether a foe strikes with the rope it swings. */
export const ropes = (art: string): boolean => foeOf(art)?.rope === true;
/** Where in a picture a foe's foot is, as a share of its width, for one whose picture does not show it: in that of its blow, or in any it lies in. */
export function footOf(art: string, pose: string): number | null {
  const { lies, foot } = foeOf(art) ?? {};
  return lies?.[pose] ?? (typeof foot === "object" ? foot[pose] : pose === "attack" ? foot : null) ?? null;
}
/** The hat of one that climbs aboard in place of another, which hangs on the carriage it will take (../claimed.tsx). */
export const hatOf = (art: string): Hat | null => foeOf(art)?.hat ?? null;
/** How high the middle of a foe's body lies in the picture of it struck, by its height, where that has it on its back; else null. */
export const onBack = (art: string): number | null => foeOf(art)?.back ?? null;
export const rigOf = (art: string): Rig | null => foeOf(art)?.rig ?? null;
/**
 * Which way a foe's picture in a pose faces, which is the way its blow goes: the stage draws it left for right where the
 * other side is Daisy's. Null for one drawn as painted on either side of her: no foe, one that only lies there, or one on
 * its own feet that strikes behind itself, whose feet run the train's way until it strikes.
 */
export function paintedFacing(art: string, pose: string): "left" | "right" | null {
  const foe = foeOf(art);
  if (foe === undefined || foe.lies !== undefined) return null;
  if (foe.strikes !== undefined) return pose === "attack" ? foe.strikes : null;
  return foe.round === undefined ? "left" : "right";
}
/** Whether a foe beside the train rolls on rails of its own. */
export const onRails = (art: string): boolean => foeOf(art)?.rails === true || gaitOf(art) === "trolley";
/** How high a trolley's deck stands over its rail, in stage px: its wheels are on the row of the ground its man has his place at, and he stands so much higher. */
export const TROLLEY_DECK = 11;

type Jolt = { readonly at: number; readonly from: number; readonly size: number };
type Kick = { readonly at: number; readonly size: number };
/** One on a carriage or on his way up onto it; how far it goes down as he lands on it, and how far from his place its sway has him at most (px on the page). */
type Boarder = { readonly id: FigureId; readonly rides?: FigureId | undefined; readonly feet: { readonly x: number; readonly y: number } };
const LANDS = 10;
const SWAYS = 12;
/** A blow on vehicle `from`: px it is pushed, right, and radians it is turned, at scale 1, held for `hold` ms. */
type Shock = { readonly at: number; readonly from: number; readonly push: number; readonly turn: number; readonly hold: number };

/** How long after the vehicle before it each next one is reached by a blow, and how much of it. */
const KNOCKS = { ms: 46, share: 0.8 } as const;
const SHOCK_MS = 1400;
/** A blow's throw, `u` ms after it reached: at its most at once, trembling while it is held, then back and past and still. */
const thrown = (u: number, hold: number): number => {
  if (u < 0) return 0;
  if (u < hold) return 1 - 0.14 * (Math.floor(u / 28) % 2);
  const s = (u - hold) / 1000;
  return Math.exp(-6.5 * s) * Math.cos(s * 15);
};
/** One that comes down onto its flatcar hangs this long first; it bounces for so long, a share of the height it came from. */
const FALLS = { hangs: 40, bounce: 150, high: 0.07 } as const;

/** A blow down the line: a shove that comes back, dying away, over `u` seconds. */
const shove = (u: number): number => (u < 0 ? 0 : Math.exp(-6.5 * u) * Math.sin(u * 15));
/** A dip as a pair of wheels crosses a joint at `p` (0 to 1 of the way to the next): down at once, up and still. */
const dip = (p: number): number => Math.exp(-p * 9) * Math.cos(p * 26);
const frac = (x: number): number => x - Math.floor(x);

export class Ride {
  private readonly travel: Travel;
  private jolts: Jolt[] = [];
  private readonly kicks = new Map<FigureId, Kick>();
  private readonly landed = new Map<FigureId, number>();
  /** The foes on the ground, and those who have left it for a carriage and are not on it yet. */
  private ground: ReadonlySet<FigureId> = new Set();
  private readonly coming = new Set<FigureId>();
  private nextJolt = 2600;
  /** The stage's time this frame, which blows go by. */
  private now = 0;
  private shocks: Shock[] = [];
  /** The carriages coming down onto their flatcars: when each set off, and from how high. */
  private readonly falling = new Map<FigureId, { readonly at: number; readonly high: number }>();
  /** The flatcars that take a weight: when, and how far down. */
  private readonly dips = new Map<FigureId, Kick>();

  constructor(travel: Travel) {
    this.travel = travel;
  }

  /** The slack runs out or in from vehicle `from` back down the line, `size` px at scale 1 (positive: they bunch up). */
  jolt(size: number, from = 0): void {
    this.jolts.push({ at: this.travel.clock, from, size });
  }

  /** A car fires: it kicks, and its neighbours feel it. */
  kick(who: FigureId, index: number, size: number): void {
    this.kicks.set(who, { at: this.travel.clock, size });
    this.jolt(3.2, index);
  }

  /** Each frame, before `aboard`: who has left the ground for a carriage. */
  boards(figures: readonly Boarder[]): void {
    for (const f of figures) if (f.rides !== undefined && this.ground.has(f.id)) this.coming.add(f.id);
    this.ground = new Set(figures.filter((f) => f.rides === undefined).map((f) => f.id));
  }

  /**
   * One who rides on a carriage, as he is drawn this frame: it goes down as one from the ground comes down on it. Where he
   * is drawn and not where he has his place: that is on the carriage from the moment he leaps at the engine.
   */
  aboard(f: Boarder, drawn: { readonly x: number; readonly y: number }): void {
    if (f.rides === undefined || !this.coming.has(f.id) || Math.hypot(drawn.x - f.feet.x, drawn.y - f.feet.y) > SWAYS) return;
    this.coming.delete(f.id);
    this.landed.set(f.rides, this.travel.clock);
  }

  /** Vehicle `from` is struck at `at`, `push` px right and `turn` radians at scale 1, and the train behind and before it feels it. */
  strike(at: number, from: number, push: number, turn: number, hold: number): void {
    this.shocks.push({ at, from, push, turn, hold });
  }

  /** A carriage comes down onto its flatcar from `high` px over it, setting off at `at`; the train takes up the slack as it lands. */
  drops(who: FigureId, index: number, at: number, high: number): void {
    this.falling.set(who, { at, high });
    this.strike(at + DROPS_MS, index, 0, 0.7 * DEG, 0);
    this.strike(at + DROPS_MS, index - 1, -5, 0, 0);
  }

  /** A flatcar takes a card's weight. */
  dip(who: FigureId, index: number, at: number, size: number): void {
    this.dips.set(who, { at, size });
    this.strike(at, index, 0, 0.5 * DEG, 0);
  }

  /** Every blow is over. */
  still(): void {
    this.shocks = [];
    this.falling.clear();
    this.dips.clear();
  }

  /** `now`: the stage's time. */
  step(now = this.travel.clock): void {
    this.now = now;
    if (this.shocks.length > 0) this.shocks = this.shocks.filter((s) => now - s.at < SHOCK_MS);
    for (const [who, f] of this.falling) if (now - f.at > DROPS_MS + 2 * FALLS.bounce) this.falling.delete(who);
    for (const [who, d] of this.dips) if (now - d.at > 700) this.dips.delete(who);
    const t = this.travel.clock;
    if (t >= this.nextJolt && !this.travel.stands) {
      // Now and then the couplings knock on their own, front to back.
      this.jolt(2.6);
      this.nextJolt = t + 4200 + 2600 * frac(Math.sin(t) * 43758.5453);
    }
    this.jolts = this.jolts.filter((j) => t - j.at < 2600);
    for (const [who, k] of this.kicks) if (t - k.at > 1200) this.kicks.delete(who);
  }

  /** A vehicle `index` places down the line (the engine 0), its middle at `x` and `len` long, on a train drawn at `scale`. */
  vehicle(who: FigureId, index: number, x: number, len: number, scale: number): Carry {
    const { way, clock, pace, rush } = this.travel;
    // What stands does not sway.
    const goes = Math.min(1, Math.abs(pace));
    const joint = JOINT;
    // The joint comes from the left with the land, so the front wheels cross it first and each car after the last.
    const front = dip(frac((way - (x - 0.36 * len) / scale) / joint));
    const back = dip(frac((way - (x + 0.36 * len) / scale) / joint));
    const hard = 0.8 + 0.5 * Math.min(1.6, pace - 1);
    const heavy = index === 0 ? 0.75 : 1;
    const heave = Math.sin(clock / 610 + index * 1.7) * 0.7 * goes + rush * Math.sin(clock / 47 + index * 2.1) * 0.7;
    let dx = -9 * this.travel.rushAt(index * 62) + 2.2 * Math.sin(clock / 1730) * (1 - rush) * goes;
    for (const j of this.jolts) {
      const n = Math.abs(index - j.from);
      if (index < j.from) dx -= j.size * 0.5 * shove((clock - j.at) / 1000 - n * 0.055) * 0.8 ** n;
      else dx += j.size * shove((clock - j.at) / 1000 - n * 0.055);
    }
    let dy = (front + back) * 0.85 * hard * heavy * goes + heave * 0.6 * heavy;
    let turn = goes * (((back - front) * 1.5 * hard * heavy) / Math.max(60, 0.72 * (len / scale)) + 0.14 * DEG * Math.sin(clock / 890 + index * 2.4));
    const k = this.kicks.get(who);
    if (k !== undefined) {
      const u = (clock - k.at) / 1000;
      dy -= k.size * Math.max(0, Math.sin(Math.min(1, u / 0.26) * Math.PI));
      turn += 1.6 * DEG * shove(u);
      dx += k.size * 0.5 * shove(u);
    }
    // `shove` is at its most, 0.56, 77 ms in.
    const since = this.landed.get(who);
    const down = since === undefined ? 0 : (LANDS / 0.56) * shove((clock - since) / 1000);
    for (const s of this.shocks) {
      const n = Math.abs(index - s.from);
      const v = thrown(this.now - s.at - n * KNOCKS.ms, n === 0 ? s.hold : 0) * KNOCKS.share ** n;
      dx += s.push * v;
      turn += s.turn * v * (n === 0 ? 1 : 0.3);
      if (n === 0 && v > 0) dy -= 0.12 * Math.abs(s.push) * v;
    }
    const dips = this.dips.get(who);
    if (dips !== undefined && this.now >= dips.at) {
      const s = (this.now - dips.at) / 1000;
      dy += dips.size * Math.exp(-8 * s) * Math.cos(26 * s);
    }
    return { dx: dx * scale, dy: dy * scale + down + this.over(who), turn, breathes: false, value: 1 };
  }

  /** Px (up: less than 0) a carriage is still over its flatcar. */
  private over(who: FigureId): number {
    const f = this.falling.get(who);
    if (f === undefined) return 0;
    const u = Math.max(0, this.now - f.at);
    if (u < DROPS_MS) return -f.high * (1 - Math.max(0, (u - FALLS.hangs) / (DROPS_MS - FALLS.hangs)) ** 2);
    const b = (u - DROPS_MS) / FALLS.bounce;
    return -f.high * FALLS.high * Math.abs(Math.sin(b * Math.PI)) * (b < 1 ? 1 : b < 2 ? 0.35 : 0);
  }

  /** A foe keeping up, by its gait; `drawn`: in painted drawings of its stride; `ahead`: ms of the stride its own steps are before the others'; null for one the shell moves as it is. */
  foe(who: FigureId, art: string, height: number, salt: number, drawn = false, ahead = 0): Carry | null {
    const gait = gaitOf(art);
    if (gait === null) return null;
    const { clock, stride, way, rush } = this.travel;
    // It gains a little and falls back a little, never the same as its neighbour.
    const drift = Math.sin(clock / 1900 + salt * 5) * 7 + Math.sin(clock / 830 + salt * 9) * 3 + rush * 14;
    const beat = (ms: number): number => (stride + ahead) / ms + salt;
    const still = { breathes: false, value: 1 } as const;
    // What rises, bends and swings is in the drawings (strides.ts).
    if (drawn) return { dx: drift, dy: 0, turn: 0, ...still };
    if (afloat(art)) return { dx: drift * 0.6, dy: 0.013 * height * Math.sin(clock / 620 + salt), turn: 0.55 * DEG * Math.sin(clock / 910 + salt * 3), ...still };
    switch (gait) {
      case "paws": {
        // Two drawings make the gallop: gathered under itself (its rest) and stretched out (its leap at a car), a bound to
        // each, so its legs are seen to go.
        const u = frac(beat(430));
        const stretched = u >= 0.5;
        const b = Math.sin(((u * 2) % 1) * Math.PI);
        return { dx: drift + (stretched ? -0.05 : 0.05) * b * height, dy: -b * (stretched ? 0.1 : 0.05) * height, turn: Math.cos(u * Math.PI * 2) * 3.4 * DEG, ...(stretched ? { pose: "attack", lays: (foeOf(art)?.stretch ?? 0) * height } : {}), ...still };
      }
      case "hooves": {
        // Its legs run to the same beat (horse.ts).
        const p = beat(BOUND) * Math.PI * 2;
        return { dx: drift, dy: -(0.034 - 0.034 * Math.cos(p)) * height, turn: Math.sin(p) * 2.6 * DEG, ...still };
      }
      case "air": {
        const p = beat(1400) * Math.PI * 2;
        return { dx: drift, dy: -(0.5 + 0.5 * Math.sin(p)) * 0.035 * height, turn: Math.cos(p) * 1.4 * DEG, ...still };
      }
      case "legs": {
        const p = beat(330) * Math.PI;
        return { dx: drift, dy: -Math.abs(Math.sin(p)) * 0.05 * height, turn: Math.cos(p) * 1.8 * DEG, ...still };
      }
      case "wheels":
      case "trolley": {
        const d = dip(frac(way / JOINT + salt));
        return { dx: drift * 0.5, dy: d * 1.2 + Math.sin(clock / 700 + salt * 7) * 0.5 - (gait === "trolley" ? TROLLEY_DECK : 0), turn: d * 0.35 * DEG + 0.2 * DEG * Math.sin(clock / 940 + salt * 4), breathes: gait === "trolley", value: 1 };
      }
    }
  }
}

/** The ways of losing one's pace when a scratch lands (stumble.ts). Said here, for the sound asks too and must not bring the stage with it. */
export type Stumbler = "dog" | "runner" | "rider" | "man" | "post" | "machine" | "boat" | "flier";
/** When a handcar's wheel gives under a man who is struck, ms: it is heard and seen then. */
export const CLANKS_MS = 70;
/** The dogs, however they run. */
export const DOGS: ReadonlySet<string> = new Set(["enemy/heeler", "enemy/coyote", "enemy/hound"]);

/** Three posts on a sleeper: it stands on a handcar as a man does, and has no knees. */
export const FENCE = "enemy/fence";

/** How one takes it, by its art and whether it stands on a carriage; null for one that goes nowhere (the house the Town throws). */
export function stumblerOf(art: string, aboard = false): Stumbler | null {
  const gait = gaitOf(art);
  if (gait === null) return null;
  if (afloat(art)) return "boat";
  if (gait === "wheels") return "machine";
  if (DOGS.has(art)) return "dog";
  if (gait === "trolley" || aboard) return art === FENCE ? "post" : "man";
  if (gait === "hooves") return "rider";
  if (gait === "air") return "flier";
  return "runner";
}
