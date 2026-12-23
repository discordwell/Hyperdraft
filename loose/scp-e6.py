def sub(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert a in s, (p, a[:80])
        s=s.replace(a,b,1)
    open(p,'w').write(s)
sub('glow.ts',
("  flame?: { x: number; y: number } | null;","  flame?: { x: number; y: number } | null;\n  /** The strip lights, by their place in `lamps`: they start when the picture is first seen, and stutter when `shift` changes. */\n  strips?: number[];\n  shift?: string;"),
("  set(lit: Lit) {\n","""  set(lit: Lit) {
    const { flame, shift } = this.lit ?? {};
    if (lit.flame && !this.slow) {
      if (!flame) this.burns = calm() ? 1 : 2.1; // it is struck
      this.flameAt = lit.flame;
    }
    if (shift !== undefined && lit.shift !== shift) this.stutter();
"""),
("  /** Whether anybody sees it. What nobody","""  /** The strip lights go out for a blink and come back, as they do when somebody throws a switch elsewhere in the house. */
  private stutter() {
    if (!this.on || this.slow || calm()) return;
    this.blinks = performance.now();
    this.wake();
  }

  /** How much light a strip gives now: all of it, unless it is starting or stuttering. */
  private strip(ms: number, i: number): number {
    const t = ms - this.blinks - i * 34;
    return t >= 470 ? 1 : t < 0 ? this.dark : t < 55 ? 0.3 : t < 120 ? 0.92 : t < 205 ? 0.42 : t < 250 ? 1.12 : t < 300 ? 0.8 : 1;
  }

  /** Whether anybody sees it. What nobody"""),
("    if (this.lit.flame || was.length","    if (this.lit.flame || flame || was.length"),
("moving = !!this.lit.flame || this.now.some((v, i) => v !== goal[i]);","blinking = ms - this.blinks < 700, moving = !!this.lit.flame || this.burns > 0 || blinking || this.now.some((v, i) => v !== goal[i]);"),
("    this.tired = dt > 140","    const burn = this.lit.flame ? 1 : 0;\n    this.burns = near(this.burns, burn) ? burn : this.burns + (burn - this.burns) * (1 - Math.exp(-dt / 75));\n    this.tired = dt > 140"),
("    if (!this.drawn) this.canvas.setAttribute('data-lit', '');\n    this.drawn = true;","""    if (!this.drawn) {
      this.canvas.setAttribute('data-lit', '');
      if (this.on && !this.slow && !calm()) this.blinks = ms = performance.now(); // the lights come on
      else this.dark = 1;
    }
    this.drawn = true;"""),
("    const lamps = take(lit.lamps.length * 3), doors","    const lamps = take(lit.lamps.length * 3);\n    lit.strips?.forEach((lamp, i) => {\n      const k = this.strip(ms || performance.now(), i);\n      for (let c = 0; c < 3; c++) lamps[lamp * 3 + c] *= k;\n    });\n    const doors"),
("flame: Colour = lit.flame ? [lit.flame.x, lit.flame.y, flicker] : [0, 0, 0];","burns = this.slow ? 0 : this.burns, flame: Colour = burns > 0 ? [this.flameAt.x, this.flameAt.y, flicker * burns] : [0, 0, 0];"),
("const p = this.walls(door, !!lit.flame);","const p = this.walls(door, burns > 0);"),
)
