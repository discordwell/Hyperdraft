// How fast the train goes, and how far it has gone: one number the land, the wheels and the smoke all read, so the rods
// always pump at the ground's own pace. Pure but for its own state; the frame times are the shell's (stage/scenery.ts).
//
// It cruises while the player thinks, runs quicker while the turn's cars fire, and at a highball gathers speed until the
// land blurs, holds it while the cars run, and settles again. A long train is heavy: it takes longer to gather and longer
// to settle, and each car feels the pull after the one before it (`rushAt`).

import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import { STOPS_MS } from "../../audio/voices.ts";
import { CRUISE, HARD, RUN } from "./parts.ts";
import { WINS } from "./says.ts";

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
const HALT = { stops: STOPS_MS, starts: 1300 } as const;
/** The pull a won fight ends on, and the hardest she pulls, by a highball's pace: no quicker than a turn's run. */
const EASES = RUN / HARD;
const STRAINS = 2.4;
/** Whatever she was at, once her brakes are on she stands well before this many ms. */
const STANDS_BY = 4000;
/** Without a word that the cars have fired, a run ends this long after its last one. */
const LAST_CAR = 1600;
/** The pace it starts back at as a turn comes again: some 470 px of rail in 420 ms, and then it runs on. */
const BACK = -7;
/** A run lost: how long the rods and the land take to come to a stand, and for how much of it the stack still gives smoke. */
const DIES = { ms: 1200, smokes: 0.8 } as const;
/** The last field: how the way she still has to go shrinks as she rolls in, by a power of the time left; and how long after it her stack gives smoke. */
const ROLLS_IN = { by: 2.3, smokes: 1100 } as const;
/** Who beat her does not wait: how far he has got ahead, px at scale 1, by the square of the ms since. */
const GOES_ON = 0.0008;
/** How long the pull is remembered: long enough for the last car of the longest train to feel it. */
const KEPT = 1600;

export class Travel {
  way = 0;
  clock = 0;
  /** Ms of running at the cruise's step: the clock a foe's legs go by, quicker as the pace rises, and never jumping with it. */
  stride = 0;
  pace = 1;
  private cars = 0;
  /** What the train is doing: standing, pulling out, cruising, running (its cars fire), running hard, coming to a stand for good, or rolling in where the line ends. */
  private doing: "stand" | "off" | "cruise" | "run" | "hard" | "dies" | "arrives" = "cruise";
  /** How long the fire has been out, by the stage's time, ms. */
  private out = 0;
  private from = 1;
  private since = 0;
  private until = Number.POSITIVE_INFINITY;
  private height = 0;
  private halted = false;
  private in = { far: 0, ms: 0, at: 0 };
  /** What was left of it a frame ago. */
  private left0 = 0;
  /** How hard this pull is. */
  private pull = 1;
  private readonly past: { readonly at: number; readonly rush: number }[] = [];

  load(cars: number): void {
    this.cars = cars;
  }

  private turn(to: "off" | "cruise" | "run" | "hard"): void {
    if (this.dying || this.arriving) return;
    this.doing = to;
    this.pull = 1;
    this.from = this.pace;
    this.since = this.clock;
  }

  whistle(): void {
    this.turn("hard");
    this.height = this.clock + this.gathers + HOLD_MS;
    this.until = this.clock + 6000;
  }

  /**
   * One pull, and no longer: she stands after it, or goes on as she did. Where she has a wreck to leave behind her the pull
   * is as hard as it takes to bring her `least` farther, px at scale 1, within so many ms or by the time she stands, and no
   * harder than `STRAINS`. Regression (films, 2026-12-24): it was reckoned by her stand alone, and at Fast a boss's wreck
   * still stood behind what he paid as that rolled in. With nothing to leave behind she eases off at a run. Regression (the
   * look at the won fight, 2026-12-24): she put on a highball's speed first, and who fell last lay in the grass and shot
   * 550 px along with it.
   */
  pulls(least = 0, within = STANDS_BY): void {
    this.turn("hard");
    this.pull = least > 0 ? 1 : EASES;
    this.until = this.height = this.clock + WINS;
    if (!this.halted) return;
    const far = this.goes(within);
    if (far >= least) return;
    this.pull = STRAINS;
    this.pull = Math.min(STRAINS, 1 + ((STRAINS - 1) * (least - far)) / Math.max(1, this.goes(within) - far));
  }

  /** How much farther she goes until she stands, as things are now: 0 once she does. */
  get toRest(): number {
    return this.halted ? this.goes(STANDS_BY) : 0;
  }

  /** How much farther she will have to go so many ms from now. */
  toRestIn(ms: number): number {
    return Math.max(0, this.toRest - this.goes(ms));
  }

  /** How much farther she goes in `within` ms, as things are now. */
  private goes(within: number): number {
    const t: Travel = Object.assign(Object.create(Travel.prototype) as Travel, this, { past: [] });
    for (let ms = 0; ms < within && (t.pace !== 0 || t.doing !== "cruise"); ms += 16) t.step(16);
    return t.way - this.way;
  }

  /** The harder she pulls the sooner she is at it. */
  private get gathers(): number {
    return (GATHER.ms + GATHER.car * this.cars) / this.pull ** 0.7;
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
    if (this.dying || this.arriving) return;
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

  /**
   * What a scene says of her fire: out, she comes to a stand, or stands there `now`; burning, she goes on where she was
   * dead, or where the scene is `another`, a page or a fight she was not in.
   * Regression (Undo out of a lost run, 2026-12-24): the fight one came back to was the page and the fight she had died in,
   * so she stayed dead in it, and its foes, who had run on ahead of her, stood far off the page.
   */
  fire(burns: boolean, another: boolean, now: boolean): void {
    if (!burns) this.dies(now);
    else if (another || this.dying) this.lives();
  }

  /** The fire is out. */
  dies(now: boolean): void {
    if (!this.dying) {
      this.from = Math.max(0, this.pace);
      this.out = 0;
      this.doing = "dies";
      this.until = Number.POSITIVE_INFINITY;
    }
    if (now) {
      this.out = Math.max(this.out, DIES.ms);
      this.pace = 0;
    }
  }

  lives(): void {
    if (!this.dying && !this.arriving) return;
    this.doing = "cruise";
    this.from = this.pace = 1;
  }

  get dying(): boolean {
    return this.doing === "dies";
  }

  /** She rolls in over the last `far` px (at scale 1) of the line, for `ms`, and stands: there now, for none. */
  arrives(far: number, ms: number): void {
    this.doing = "arrives";
    this.until = Number.POSITIVE_INFINITY;
    this.in = { far, ms, at: this.clock };
    this.left0 = this.left;
    this.pace = 0;
    // No pull of the page before is felt here: it would hold every vehicle off its place for as long as she stands.
    this.past.length = 0;
  }

  get arriving(): boolean {
    return this.doing === "arrives";
  }

  /** How far she has still to roll in, px at scale 1. */
  get left(): number {
    if (!this.arriving || this.in.ms <= 0) return 0;
    return this.in.far * (1 - Math.min(1, (this.clock - this.in.at) / this.in.ms)) ** ROLLS_IN.by;
  }

  /**
   * How a vehicle that rides so comes in with all of the train, from past the page's edge. Regression (a film of a won run's
   * page, 2026-12-23): the stage held every vehicle inside that edge, so the first carriage stood in the tender until the
   * engine had drawn it out.
   */
  brings(c: Carry, scale: number): Carry {
    return this.arriving ? { ...c, dx: c.dx + this.left * scale, past: true } : c;
  }

  /** How long she has stood where the line ends, ms; null before. */
  get arrived(): number | null {
    const since = this.clock - this.in.at - this.in.ms;
    return this.arriving && since >= 0 ? since : null;
  }

  /** She has come to her stand: where the line ends, with her fire out, or beside what she stops at. */
  get stands(): boolean {
    return this.arriving ? this.arrived !== null : this.dying ? this.out >= DIES.ms : this.halted && this.pace === 0;
  }

  /** How much smoke the stack gives, 1 to 0. */
  get breath(): number {
    if (this.arriving) return this.in.ms <= 0 ? 0 : Math.max(0, 1 - (this.arrived ?? 0) / ROLLS_IN.smokes);
    return this.dying ? Math.max(0, 1 - this.out / (DIES.ms * DIES.smokes)) : 1;
  }

  /** How far whoever beat her has gone on ahead of her, px at scale 1. */
  get ahead(): number {
    return this.dying ? GOES_ON * this.out ** 2 : 0;
  }

  /** `c` on its way out over the page's edge with whoever beat her. */
  leads(c: Carry, scale: number): Carry {
    return this.dying ? { ...c, dx: c.dx - this.ahead * scale, past: true } : c;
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
    if (this.dying) return;
    this.pace = pace;
    this.turn("cruise");
  }

  /** The fight goes back to an earlier turn, and the train rolls back with it. */
  back(): void {
    this.open(BACK);
  }

  /** Whether her stack goes on by itself while she stands: her fire is up, and no picture of her lies over the stage's own (`waits`). */
  get idles(): boolean {
    return !this.dying && !this.arriving && this.doing !== "stand";
  }

  /** How fast it goes, whichever way: what blurs and streams by it knows no way, and none of it stands still. */
  get quick(): number {
    return this.dying || this.arriving ? this.pace : Math.max(1, Math.abs(this.pace));
  }

  /** `staged`: how far the stage's time went meanwhile, which a pass at Fast hurries; `clock`: how far its own clock goes. */
  step(dt: number, staged = dt, clock = dt): void {
    this.clock += clock;
    if (this.dying) {
      this.out += staged;
      this.pace = this.from * Math.max(0, 1 - this.out / DIES.ms) ** 1.3;
      this.way += CRUISE * this.pace * dt;
      // Whoever beat her runs on as he ran.
      this.stride += dt;
      return;
    }
    if (this.arriving) {
      const was = this.left0;
      const went = was - (this.left0 = this.left);
      this.way += went;
      this.pace = dt > 0 ? went / dt / CRUISE : 0;
      this.stride += dt;
      return;
    }
    if (this.doing === "stand") return;
    if (this.clock >= this.until) this.stop();
    const u = (ms: number): number => Math.min(1, (this.clock - this.since) / ms);
    const rest = this.halted ? 0 : 1;
    const goal = this.doing === "hard" ? HARD * this.pull : this.doing === "run" ? RUN : rest;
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
