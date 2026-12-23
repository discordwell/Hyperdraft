// How fast the train goes, and how far it has gone: one number the land, the wheels and the smoke all read, so the rods
// always pump at the ground's own pace. Pure but for its own state; the frame times are the shell's (stage/scenery.ts).
//
// It cruises while the player thinks, runs quicker while the turn's cars fire, and at a highball gathers speed until the
// land blurs, holds it while the cars run, and settles again. A long train is heavy: it takes longer to gather and longer
// to settle, and each car feels the pull after the one before it (`rushAt`).

import { CRUISE, HARD, RUN } from "./parts.ts";

/** Ms to gather a highball's speed and to lose it again, for a train of no cars, and what each car adds. */
const GATHER = { ms: 420, car: 26 } as const;
const SETTLE = { ms: 1500, car: 90 } as const;
/** A highball holds its height at least this long, however few its cars, so it is felt before it is over. */
const HOLD_MS = 900;
const RUN_UP = 260;
const RUN_DOWN = 700;
/** From a stand to the cruise: a heavy train takes the slack up first. */
const SET_OFF_MS = 3200;
/** To come to a halt beside what she stops at, and to gather way again. */
const HALT = { stops: 900, starts: 1300 } as const;
/** She pulls once more as a fight is won, before she brakes for what fell. */
const WINS = 380;
/** Without a word that the cars have fired, a run ends this long after its last one. */
const LAST_CAR = 1600;
/** The pace it starts back at as a turn comes again: some 470 px of rail in 420 ms, and then it runs on. */
const BACK = -7;
/** How long the pull is remembered: long enough for the last car of the longest train to feel it. */
const KEPT = 1600;

export class Travel {
  way = 0;
  clock = 0;
  /** Ms of running at the cruise's step: the clock a foe's legs go by, quicker as the pace rises, and never jumping with it. */
  stride = 0;
  pace = 1;
  private cars = 0;
  /** What the train is doing: standing, pulling out, cruising, running (its cars fire) or running hard. */
  private doing: "stand" | "off" | "cruise" | "run" | "hard" = "cruise";
  private from = 1;
  private since = 0;
  private until = Number.POSITIVE_INFINITY;
  private height = 0;
  private halted = false;
  private readonly past: { readonly at: number; readonly rush: number }[] = [];

  load(cars: number): void {
    this.cars = cars;
  }

  private turn(to: "off" | "cruise" | "run" | "hard"): void {
    this.doing = to;
    this.from = this.pace;
    this.since = this.clock;
  }

  whistle(): void {
    this.turn("hard");
    this.height = this.clock + this.gathers + HOLD_MS;
    this.until = this.clock + 6000;
  }

  /** One pull, and no longer: she stands after it, or goes on as she did. */
  pulls(): void {
    this.turn("hard");
    this.until = this.height = this.clock + WINS;
  }

  /** How much farther she goes until she stands, as things are now: 0 once she does. */
  get toRest(): number {
    if (!this.halted) return 0;
    const t: Travel = Object.assign(Object.create(Travel.prototype) as Travel, this, { past: [] });
    for (let ms = 0; ms < 4000 && (t.pace !== 0 || t.doing !== "cruise"); ms += 16) t.step(16);
    return t.way - this.way;
  }

  private get gathers(): number {
    return GATHER.ms + GATHER.car * this.cars;
  }

  /** A car is about to fire: the train runs quicker, or goes on running hard. */
  car(): void {
    if (this.doing === "cruise" || this.doing === "off") this.turn("run");
    this.until = this.clock + LAST_CAR;
    if (this.doing === "hard") this.until = Math.max(this.until, this.height);
  }

  /** The last car has fired: it settles, a highball once it has been held. */
  ran(): void {
    if (this.doing === "hard" && this.clock < this.height) this.until = this.height;
    else this.stop();
  }

  /** It has not left yet. */
  waits(): void {
    this.doing = "stand";
    this.pace = 0;
  }

  /** It leaves, if it stood: whether it did. */
  setOff(): boolean {
    if (this.doing !== "stand") return false;
    this.turn("off");
    this.until = Number.POSITIVE_INFINITY;
    return true;
  }

  /** Whatever it was doing is over: it settles now. */
  stop(): void {
    if (this.doing === "run" || this.doing === "hard") this.turn("cruise");
    this.until = Number.POSITIVE_INFINITY;
  }

  /** She stands, or goes on: what a page she stops at says of her. */
  stand(still: boolean, now: boolean): void {
    if (still === this.halted) return;
    this.halted = still;
    this.stop();
    this.turn("cruise");
    if (now) this.pace = this.from = still ? 0 : 1;
  }

  /** A fight opens at speed, and settles as the camera comes to rest. */
  open(pace: number): void {
    this.pace = pace;
    this.turn("cruise");
  }

  /** The fight goes back to an earlier turn, and the train rolls back with it. */
  back(): void {
    this.open(BACK);
  }

  /** How fast it goes, whichever way: what blurs and streams by it knows no way, and none of it stands still. */
  get quick(): number {
    return Math.max(1, Math.abs(this.pace));
  }

  step(dt: number): void {
    this.clock += dt;
    if (this.doing === "stand") return;
    if (this.clock >= this.until) this.stop();
    const u = (ms: number): number => Math.min(1, (this.clock - this.since) / ms);
    const rest = this.halted ? 0 : 1;
    const goal = this.doing === "hard" ? HARD : this.doing === "run" ? RUN : rest;
    const ms = this.doing === "hard" ? this.gathers : this.doing === "run" ? RUN_UP : this.doing === "off" ? SET_OFF_MS : this.halted ? HALT.stops : this.from >= 0 && this.from < 1 ? HALT.starts : this.from > RUN + 0.2 ? SETTLE.ms + SETTLE.car * this.cars : RUN_DOWN;
    const k = u(ms);
    // Gathering starts slow and bites; settling lets go at once and trails off.
    const e = this.doing === "off" ? k * k : this.doing === "cruise" ? 1 - (1 - k) ** 2.2 : k * k * (3 - 2 * k);
    this.pace = this.from + (goal - this.from) * e;
    this.way += CRUISE * this.pace * dt;
    this.stride += dt * Math.sqrt(this.doing === "off" ? this.pace : Math.max(0.6, this.pace));
    if (this.doing === "off" && k === 1) this.turn("cruise");
    this.past.push({ at: this.clock, rush: this.rush });
    while (this.past.length > 2 && this.past[0]!.at < this.clock - KEPT) this.past.shift();
  }

  get hard(): boolean {
    return this.doing === "hard";
  }

  /** 0 at a run's pace and under, 1 at a highball's height. */
  get rush(): number {
    return Math.max(0, Math.min(1, (this.pace - RUN) / (HARD - RUN)));
  }

  /** The rush `ago` ms ago: what a car down the line feels now. */
  rushAt(ago: number): number {
    const at = this.clock - ago;
    for (let i = this.past.length - 1; i >= 0; i--) if (this.past[i]!.at <= at) return this.past[i]!.rush;
    return this.past[0]?.rush ?? 0;
  }
}
