/** A number that moves to where it is sent and rests there. */
export class Drift {
  private from: number;
  private t0 = 0;
  private ms = 1;
  to: number;
  constructor(at: number) { this.from = this.to = at; }
  at(t: number): number {
    const u = Math.min(1, Math.max(0, (t - this.t0) / this.ms));
    return this.from + (this.to - this.from) * u * u * (3 - 2 * u);
  }
  send(t: number, to: number, ms: number) {
    if (to === this.to) return;
    this.from = ms === 0 ? to : this.at(t);
    [this.to, this.t0, this.ms] = [to, t, Math.max(1, ms)];
  }
  still(t: number) { return t >= this.t0 + this.ms || this.from === this.to; }
}
