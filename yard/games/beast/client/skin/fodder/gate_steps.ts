import type { Kit } from '../kit.ts';
import { mix, step, TAU } from '../big/forge.ts';
import { Clock, Penned } from './nap.ts';

const { abs, max, min, sign } = Math;

// Both walk over for a blow, run for the cage and run the other way out of it.
// Keep a separate stride clock so stopping doesn't reset the leading foot.
export class Steps {
  private readonly clock = new Clock();
  private readonly pen = new Penned();
  private pace = 0;
  private last = 0;
  private struck = false;
  phase = 0;
  run = 0;
  walk = 0;
  sleep = 0;
  cage = 0;
  ready = 0;
  hurt = 0;
  since = 10;

  at(kit: Kit, time: number, attack: number, hit: number): number {
    const t = this.clock.at(time), dt = min(.08, max(0, t - this.last)), { flees, goes, down } = kit.mood;
    this.last = t;
    this.sleep = kit.wears('sleeps', time);
    this.cage = max(down, this.pen.now(max(kit.wears('penned', time), kit.wears('shoves', time)), flees));
    this.ready = max(kit.wears('braced', time), step(0, -.68, attack));
    this.run = abs(flees);
    this.pace = t === 0 || this.run > 0 ? 0 : mix(this.pace, goes, min(1, dt * 24));
    this.walk = step(.25, 1.8, abs(this.pace)) * (1 - this.cage) * (1 - this.sleep);
    this.phase = t === 0 ? kit.who * 2.1 : this.phase + dt * TAU * (this.run > 0 ? 3.1 + .25 * kit.who : -sign(this.pace) * min(3.4, abs(this.pace) / 1.4));
    this.hurt = t === 0 ? hit : mix(this.hurt, hit, min(1, dt * (hit > this.hurt ? 32 : 18)));
    if (t === 0 || attack < .06) this.struck = false;
    this.since = t === 0 ? 10 : this.since + dt;
    if (attack > .4 && !this.struck) { this.since = 0; this.struck = true; }
    const yaw = kit.body.rotation.y;
    kit.body.rotation.set(0, mix(yaw - this.walk * .34, -sign(flees) * 1.36, this.run), 0);
    return t;
  }
}
