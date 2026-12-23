/** The one sheet over the board on which all that flies, burns and breaks is drawn. It is drawn only while something is on it. */
export interface Act {
  /** When it begins, by `performance.now()`; it may lie ahead. */
  t0: number;
  ms: number;
  /** `t`: how far along it is, from 0 to 1; `s`: seconds since it began. All in pixels of the page. */
  draw(x: CanvasRenderingContext2D, t: number, s: number): void;
}

export class Sheet {
  private acts = new Set<Act>();
  private frame = 0;

  constructor(private canvas: HTMLCanvasElement) {}

  add(...acts: Act[]) {
    for (const act of acts) this.acts.add(act);
    if (this.acts.size && !this.frame) this.frame = requestAnimationFrame(this.turn);
  }

  /** The board goes. */
  end() {
    cancelAnimationFrame(this.frame);
    this.acts.clear();
  }

  private turn = (now: number) => {
    const { canvas } = this, x = canvas.getContext('2d'), k = Math.min(2, devicePixelRatio || 1);
    this.frame = 0;
    if (!x) return;
    if (canvas.width !== Math.round(innerWidth * k) || canvas.height !== Math.round(innerHeight * k)) {
      canvas.width = Math.round(innerWidth * k);
      canvas.height = Math.round(innerHeight * k);
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, canvas.width, canvas.height);
    for (const act of this.acts) {
      const t = (now - act.t0) / act.ms;
      if (t >= 1) this.acts.delete(act);
      if (t < 0 || t >= 1) continue;
      x.save();
      x.scale(k, k);
      act.draw(x, t, (now - act.t0) / 1000);
      x.restore();
    }
    if (this.acts.size) this.frame = requestAnimationFrame(this.turn);
  };
}
