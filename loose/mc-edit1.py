import re
p='scene/stage.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:90])
    s=s.replace(a,b)

r("""  act?: { how: 'strike' | 'work'; at: number; lasts: number; to?: P3; blow?: Blow };
  hurt: number;
}
""","""  act?: Act;
  hurt: number;
  /** How hard it was hit, 0 to 1, and from where: it gives way along that. */
  force: number;
  dir: [number, number];
  /** Let go by the pointer here: from there it comes down to its place, or goes into its blow. */
  let?: { at: P3; size: number; t: number };
  /** The last of its lives is gone: it falls and lies there. */
  down?: number;
}
interface Act { how: 'strike' | 'work'; at: number; lasts: number; to?: P3; from?: { at: P3; size: number }; blow?: Blow; hits: number }
""")
r("""/** How long a blow takes, and when in it the other is hit. */
const BLOWS: Record<Blow, [number, number]> = {
  slash: [440, 190], charge: [460, 230], slam: [560, 280], swoop: [540, 270], blink: [520, 210], blast: [600, 420], arrow: [460, 300], fire: [500, 330], snow: [500, 330], beam: [460, 130],
};
""","""/** A blow draws back, goes, and meets the other just as the board says what it did: the beat it has decides when. */
const WIND = 0.42; // so much of the way there is drawing back, and no more than:
const WIND_MS = 170;
const HOLD = 65; // the picture of the contact stands still
const BACK = 270;
const MEETS = [170, 460] as const; // ms from the start, whatever the beat
const GIVES = 320; // who is hit gives way and comes back
const DROPS = 210; // let go by the pointer, until it stands
const LANDS = 0.5; // so much of its coming is the fall; the rest is what the ground does to it
const COMES = 420;
/** Damage as a force from 0 to 1. */
const forceOf = (n: number) => Math.min(1, 0.16 + Math.max(0, n - 1) * 0.13);
""")
r("private shake = 0;","private jolts: { t: number; by: number }[] = [];\n  private wayOf: [number, number] = [1, 0]; // of the last blow: what it goes on to gives way the same way")
r("private held: { id: string; dx: number; dy: number; x: number; y: number } | null = null;",
  "private held: { id: string; dx: number; dy: number; x: number; y: number; px: number; py: number; lean: number; at?: P3; size?: number; stays?: boolean } | null = null;")
r("born: before && !a.fade ? t : -1e6, hurt: 0 });","born: before && !a.fade ? t : -1e6, hurt: 0, force: 0, dir: [0, 0] });\n        if (before && !a.fade && a.as !== 'monster') this.lands(a, t + COMES * LANDS);")
r("if (a.as === 'thing' && a.fig !== was.a.fig && !a.fade) was.hurt = Math.max(was.hurt, t - 1);","if (a.as === 'thing' && a.fig !== was.a.fig && !a.fade && t - was.hurt > GIVES) was.hurt = t;")
r("""  hold(id: string | null, pointer: { x: number; y: number } | null, dx = 0, dy = 0) {
    this.pointer = pointer;
    this.wish = { dx, dy };
    if (id !== this.held?.id) this.held = id && pointer ? { id, dx: 0, dy: 0, x: pointer.x, y: pointer.y } : null;
    this.wake(id ? 1e9 : 400);
  }
""","""  hold(id: string | null, pointer: { x: number; y: number } | null, dx = 0, dy = 0) {
    this.wish = { dx, dy };
    if (id !== this.held?.id) {
      this.letGo();
      this.held = id && pointer ? { id, dx: 0, dy: 0, x: pointer.x, y: pointer.y, px: pointer.x, py: pointer.y, lean: 0 } : null;
    }
    this.pointer = pointer;
    if (this.held) this.held.stays = false;
    this.wake(id ? 1e9 : 600);
  }

  /** What is held has been let go over whom it strikes: it stays up there until the blow begins. */
  poise() {
    if (this.held) this.held.stays = true;
  }

  private letGo() {
    const { held } = this;
    const l = held && this.live.get(held.id);
    if (l && held.at && !calm()) l.let = { at: held.at, size: held.size!, t: now() };
    this.held = null;
  }

  /** Something comes down on the ground: the heavier, the more of it is seen. */
  private lands(a: Actor, t: number) {
    if (a.weight < 0.3) return;
    this.dust(a.at, t, a.weight);
    if (a.weight > 0.55) this.jolts.push({ t, by: 0.5 * a.weight });
  }
""")
# strike
i=s.index("  /** One strikes another in its own way; without a target it swings where it stands. */"); j=s.index("  /** What stands there is blown up. */")
s=s[:i]+"""  /** One strikes another in its own way; without a target it swings where it stands. `ms`: until the board says what came of it. */
  strike(id: string, targets: string[], n = 1, blow: Blow = 'slash', ms = 380) {
    if (this.held?.id === id) this.letGo();
    const by = this.live.get(id);
    const met = targets.map((k) => this.live.get(k)).find((l) => l && l !== by);
    const t = now();
    const hits = Math.max(MEETS[0], Math.min(MEETS[1], ms));
    if (by) {
      by.act = { how: 'strike', at: t, lasts: hits + HOLD + BACK, to: met?.a.at, from: by.let && { at: by.let.at, size: by.let.size }, blow, hits };
      by.let = undefined;
    }
    if (by && met) {
      const force = forceOf(n);
      const away = Math.hypot(met.a.at[0] - by.a.at[0], met.a.at[2] - by.a.at[2]) || 1;
      this.wayOf = [(met.a.at[0] - by.a.at[0]) / away, (met.a.at[2] - by.a.at[2]) / away];
      const from: P3 = [by.a.at[0], by.a.at[1] + by.a.up + 0.62, by.a.at[2] + 0.15];
      const to: P3 = [met.a.at[0], met.a.at[1] + met.a.up + 0.5, met.a.at[2] + 0.1];
      const leaves = Math.min(WIND_MS, hits * WIND); // what is shot leaves when the drawing back is done
      const fly = (what: string, over: Partial<Shot>) => this.shots.push({ fig: shot(what), from, to, born: t + leaves, lasts: hits - leaves, arc: 0.5, size: 1, spin: 0, ...over });
      if (blow === 'arrow') { fly('arrow', {}); fly('arrow', { born: t + leaves + 50, from: [from[0], from[1] + 0.12, from[2]], arc: 0.7 }); }
      if (blow === 'fire') for (const k of [0, 1, 2]) fly('fire', { born: t + leaves + k * 25, arc: 0.25 + k * 0.2, size: 1.1 - k * 0.25, spin: 500, glow: [1, 0.5, 0.15] });
      if (blow === 'snow') fly('snow', { arc: 0.9, size: 1.4, spin: 400 });
      if (blow === 'beam') for (let k = 0; k <= 12; k++) this.flashes.push({ at: mix(from, to, k / 12), born: t + hits - 50, lasts: 240, r: 0.26 + force * 0.2, col: [0.55, 0.95, 1], a: 0.9 });
      if (blow === 'blast') this.boom(to, t + hits);
      else {
        this.flashes.push({ at: to, born: t + hits - 12, lasts: HOLD + 100, r: 0.5 + force * 0.75, col: [1, 0.95, 0.8], a: 0.65 + force * 0.35 });
        this.sparks(to, t + hits, force);
      }
      if (blow === 'slam') this.dust(met.a.at, t + hits, 0.8);
      for (const k of targets) if (this.live.has(k)) this.hurt(k, n, hits);
    }
    this.wake(hits + HOLD + BACK + 700);
  }

  /** The board says what a blow did. Where it is still on its way it is there now; where it has been seen it is not seen twice. */
  told_hurt(id: string, n: number) {
    const l = this.live.get(id);
    if (!l) return;
    const t = now();
    if (l.hurt > t - 260 && l.hurt < t + MEETS[1]) {
      const early = l.hurt - t;
      if (early > 0) {
        l.hurt = t;
        for (const by of this.live.values()) if (by.act?.how === 'strike' && by.act.at + by.act.hits > t) by.act.hits = Math.max(1, t - by.act.at);
        for (const b of [...this.bits, ...this.flashes, ...this.jolts.map((j) => j as unknown as Flash)]) if (b.born > t && b.born <= t + early + 20) b.born = t;
        for (const j of this.jolts) if (j.t > t) j.t = t;
      }
      l.force = Math.max(l.force, forceOf(n));
    } else this.hurt(id, n);
  }

"""+s[j:]
r("told_hurt","says",1)
s=s.replace("for (const b of [...this.bits, ...this.flashes, ...this.jolts.map((j) => j as unknown as Flash)]) if","for (const b of [...this.bits, ...this.flashes]) if")
r("""  private boom(at: P3, t: number) {
    this.shake = t;""","""  private boom(at: P3, t: number) {
    this.jolts.push({ t, by: 1 });""")
r("""  /** A ring of dust where something heavy comes down. */
  private dust(at: P3, t: number) {
    if (calm()) return;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.28;
      this.bits.push({ at: [at[0] + Math.cos(a) * 0.3, at[1] + 0.08, at[2] + Math.sin(a) * 0.25], v: [Math.cos(a) * 2, 0.5 + hash(i, 3) * 0.6, Math.sin(a) * 1.4], born: t, lasts: 420, size: 1.5, fig: chip(i & 1 ? 0xd8d0c0 : 0xb5ac9f), spin: 120, falls: 2 });
    }
  }
""","""  /** A ring of dust where something heavy comes down. */
  private dust(at: P3, t: number, weight = 1) {
    if (calm()) return;
    const many = Math.round(6 + weight * 10);
    for (let i = 0; i < many; i++) {
      const a = (i / many) * 6.28;
      const r = 1.1 + weight;
      this.bits.push({ at: [at[0] + Math.cos(a) * 0.3, at[1] + 0.08, at[2] + Math.sin(a) * 0.25], v: [Math.cos(a) * r, 0.4 + hash(i, 3) * 0.6, Math.sin(a) * r * 0.7], born: t, lasts: 300 + weight * 140, size: 0.9 + weight * 0.6, fig: chip(i & 1 ? 0xd8d0c0 : 0xb5ac9f), spin: 120, falls: 2 });
    }
  }

  /** What a contact strikes off: bright squares that go on the way the blow went. */
  private sparks(at: P3, t: number, force: number) {
    if (calm()) return;
    const [x, z] = this.wayOf;
    const many = Math.round(4 + force * 12);
    for (let i = 0; i < many; i++) {
      const wide = (hash(i, 31) - 0.5) * 1.7;
      const fast = (1.3 + hash(i, 32) * 2.4) * (0.7 + force * 0.8);
      this.bits.push({ at, v: [(x - z * wide) * fast, (hash(i, 33) - 0.15) * 2.6 * (0.6 + force), (z + x * wide) * fast], born: t, lasts: 150 + hash(i, 34) * 190, size: 0.5 + force * 0.5, fig: chip(i % 3 ? 0xffe9a8 : 0xffffff, true), spin: 500, falls: 4 });
    }
  }
""")
r("""    const t = now() + after;
    l.hurt = t;
    this.burst([l.a.at[0], l.a.at[1] + 0.5 + l.a.up, l.a.at[2]], coloursOf(l.a.fig, 6 + Math.min(8, n * 2)), 0.6, after);
    if (n >= 4) this.shake = t;
""","""    const t = now() + after;
    l.hurt = t;
    l.force = forceOf(n);
    l.dir = this.wayOf;
    this.burst([l.a.at[0], l.a.at[1] + 0.5 + l.a.up, l.a.at[2]], coloursOf(l.a.fig, 4 + Math.min(14, n * 2)), 0.45 + l.force * 0.5, after);
    if (n >= 2) this.jolts.push({ t, by: l.force });
""")
r("""  /** Somebody digs:""","""  /** The last blow of the match has fallen on it: it goes over, and lies there. */
  fell(id: string) {
    const l = this.live.get(id);
    if (!l) return;
    const t = now();
    l.down = t;
    l.dir = this.wayOf;
    this.jolts.push({ t, by: 1 });
    this.flashes.push({ at: [l.a.at[0], l.a.at[1] + 0.5, l.a.at[2] + 0.1], born: t, lasts: 420, r: 2.1, col: [1, 0.93, 0.8], a: 1 });
    this.dust(l.a.at, t + 520, 1);
    this.wake(1800);
  }

  /** Somebody digs:""")
r("if (l) l.act = { how: 'work', at: t, lasts: 460 };","if (l) l.act = { how: 'work', at: t, lasts: 460, hits: 160 };")
r("""    for (let i = 0; i < 12; i++) this.bits.push({ at: [l.a.at[0]""","""    if (!calm()) for (let i = 0; i < 12; i++) this.bits.push({ at: [l.a.at[0]""")
# draw
r("""      if (age < 420) {
        const k = Math.max(0, age / 420);
        if (a.as === 'monster') up -= (1 - ease(k)) * 1.6;
        else { up += (1 - k) ** 2 * 1.1; if (k > 0.75) { const q = Math.sin((k - 0.75) * 4 * Math.PI) * 0.14; squash[1] *= 1 - q; squash[0] *= 1 + q; squash[2] *= 1 + q; } if (k < 0.2) fade = Math.min(fade, k * 5); }
      }""","""      if (age < COMES) {
        const k = Math.max(0, age / COMES);
        if (a.as === 'monster') up -= (1 - ease(k)) * 1.6;
        else {
          up += Math.max(0, 1 - (k / LANDS) ** 2) * (0.7 + a.weight * 0.7); // it falls, and the ground takes it
          if (k > LANDS) press(squash, Math.sin(((k - LANDS) / (1 - LANDS)) * Math.PI) * (0.07 + a.weight * 0.16));
          if (k < 0.15) fade = Math.min(fade, k / 0.15);
        }
      }
      if (l.let) {
        const k = (t - l.let.t) / DROPS;
        if (k < 1) { at = mix(l.let.at, at, k * k); size = l.let.size + (size - l.let.size) * k; how = 'held'; }
        else if (k < 1.7) press(squash, Math.sin(((k - 1) / 0.7) * Math.PI) * (0.08 + a.weight * 0.12));
        else l.let = undefined;
      }""")
r("""        else if (a.as !== 'thing') tip = ease(Math.min(1, k * 1.6)) * 84;""","""        else if (a.as !== 'thing') tip = Math.min(1, k * 1.5) ** 2 * 84 * (l.dir[0] < 0 ? 1 : -1); // over, the way it was struck""")
i=s.index("      if (l.act) {\n        const k = (t - l.act.at) / l.act.lasts;"); j=s.index("      const since = t - l.hurt;")
s=s[:i]+"""      if (l.act) {
        const { act } = l;
        const gone = t - act.at;
        const over = act.how === 'work' ? act.lasts : act.hits + HOLD + BACK;
        if (gone >= over) l.act = undefined;
        else {
          how = act.how;
          const wind = Math.min(WIND_MS, act.hits * WIND);
          const w = Math.min(1, gone / wind); // drawing back
          const g = Math.max(0, Math.min(1, (gone - wind) / Math.max(1, act.hits - wind))); // going there
          const back = ease(Math.max(0, Math.min(1, (gone - act.hits - HOLD) / BACK)));
          const met = gone >= act.hits;
          if (act.to) {
            const { to, blow, from } = act;
            const home = at;
            const starts = from?.at ?? home;
            const away = Math.hypot(to[0] - starts[0], to[2] - starts[2]) || 1;
            const way: P3 = [(to[0] - starts[0]) / away, 0, (to[2] - starts[2]) / away];
            const stop: P3 = away < 0.76 ? [to[0] - way[0] * 0.4, to[1], to[2] - way[2] * 0.4] : [to[0] - way[0] * 0.75, to[1], to[2] - way[2] * 0.75];
            const drawn = (far: number): P3 => [starts[0] - way[0] * far * ease(w), starts[1], starts[2] - way[2] * far * ease(w)];
            /** Back by `far`, then there faster and faster, held, and home. */
            const go = (far: number, power = 2.4) => { at = met ? mix(stop, home, back) : mix(drawn(far), stop, g ** power); };
            if (from) size = from.size + (size - from.size) * (met ? 1 : g);
            const lean = (by: number) => { tip += (way[0] < 0 ? -1 : 1) * by * (met ? -(1 - back) : g > 0 ? -g : w * 0.7); }; // away from the blow, then into it
            const coil = met ? 0 : ease(w) * (1 - g);
            switch (blow) {
              case 'arrow': case 'fire': case 'snow': case 'beam': { // it stays where it is, and what it sends throws it back
                const kick = g > 0 ? Math.max(0, 1 - (gone - wind) / 200) : -0.5 * ease(w);
                at = [starts[0] - way[0] * 0.16 * kick, starts[1], starts[2] - way[2] * 0.16 * kick];
                if (from) at = mix(starts, home, ease(Math.min(1, gone / act.hits)));
                press(squash, coil * 0.08);
                break;
              }
              case 'charge': go(0.34, 2); lean(9); press(squash, coil * 0.12); break;
              case 'slam': go(0.18, 1.6); up += met ? 0 : (ease(w) * 0.5 + Math.sin(g * Math.PI) * 0.9) * (from ? 0 : 1); lean(10); press(squash, coil * 0.1 + (met && back < 0.4 ? 0.2 * (1 - back / 0.4) : 0)); break;
              case 'swoop': go(0.3, 2.2); up += met ? Math.sin(back * Math.PI) * 0.6 : (ease(w) * 0.6 * (1 - g)) * (from ? 0 : 1); lean(8); break;
              case 'blink': // gone while it draws back, there when it hits
                at = met ? (back < 0.5 ? stop : home) : g > 0.55 ? stop : starts;
                fade = Math.min(fade, met ? Math.abs(back - 0.5) * 2 : g > 0.55 ? 1 : Math.max(0, 1 - w));
                break;
              case 'blast': { go(0.12, 1.5); const q = g > 0.6 ? 1 + (g - 0.6) * 0.8 : 1; squash[0] *= q; squash[1] *= q; squash[2] *= q; if (met) fade = 0; break; }
              default: go(0.24); lean(12); up += met ? Math.sin(back * Math.PI) * 0.12 : Math.sin(g * Math.PI) * 0.16; press(squash, coil * 0.11); if (g > 0 && g < 0.5) how = 'walk';
            }
          } else up += Math.abs(Math.sin((gone / over) * Math.PI * 2)) * 0.1;
        }
      }
"""+s[j:]
r("""      const swells = l.act?.blow === 'blast' && l.act.to && Math.floor((t - l.act.at) / 60) % 2;
      const flash = swells ? 0.6 : since >= 0 && since < 130 ? 0.75 * (1 - since / 130) : 0;
      if (since >= 0 && since < 260) at = [at[0] + Math.sin(since / 18) * 0.05 * (1 - since / 260), at[1], at[2]];
""","""      const swells = l.act?.blow === 'blast' && l.act.to && Math.floor((t - l.act.at) / 60) % 2;
      const flash = swells ? 0.6 : since >= 0 && since < HOLD + 70 ? (0.5 + l.force * 0.4) * Math.min(1, 1 - (since - HOLD) / 70) : 0;
      if (since >= 0 && since < HOLD + GIVES && !quiet) { // the picture stands for a moment, and then it gives way
        const k = Math.max(0, (since - HOLD) / GIVES);
        const gives = Math.sin(Math.sqrt(k) * Math.PI) * (a.as === 'thing' ? 0.35 : 1);
        at = [at[0] + l.dir[0] * gives * (0.08 + l.force * 0.34), at[1], at[2] + l.dir[1] * gives * (0.08 + l.force * 0.34)];
        if (a.as !== 'thing') tip += (l.dir[0] < 0 ? 1 : -1) * gives * (4 + l.force * 14);
        press(squash, (since < HOLD ? 1 : 1 - k) * l.force * 0.14);
      }
      if (l.down) { // falls slowly at first, and stays
        const k = Math.min(1, Math.max(0, (t - l.down - HOLD) / 520));
        tip = (l.dir[0] < 0 ? 1 : -1) * (k ** 2.2) * 84;
      }
""")
r("""        const p = this.pointer!;
        const e = Math.min(1, gap / 70);
        hand.dx += (this.wish.dx - hand.dx) * e;
        hand.dy += (this.wish.dy - hand.dy) * e;
        const lean = Math.max(-16, Math.min(16, (p.x - hand.x) * 0.9));
        hand.x = p.x;
        const ray = places.cam.ray(p.x + hand.dx, p.y + hand.dy);""","""        const p = hand.stays ? hand : this.pointer!;
        const e = Math.min(1, gap / 70);
        hand.dx += (this.wish.dx - hand.dx) * e;
        hand.dy += (this.wish.dy - hand.dy) * e;
        // it follows a little behind, and hangs back the more the faster it is taken along
        const after = quiet ? 1 : 1 - Math.exp(-gap / 38);
        const was = hand.px;
        hand.px += (p.x - hand.px) * after;
        hand.py += (p.y - hand.py) * after;
        if (!hand.stays) { hand.x = p.x; hand.y = p.y; }
        const pull = Math.max(-26, Math.min(26, ((hand.px - was) / Math.max(8, gap)) * 22));
        hand.lean += (pull - hand.lean) * Math.min(1, gap / 90);
        const { lean } = hand;
        const ray = places.cam.ray(hand.px + hand.dx, hand.py + hand.dy);""")
r("""        up = 0;
        how = 'held';
        tip = -lean;""","""        up = 0;
        hand.at = at;
        hand.size = size;
        how = 'held';
        tip = -lean;""")
r("const goes = moving || age < 420 || !!l.gone || !!l.act || (since >= 0 && since < 260) || !!hand;","const goes = moving || age < COMES || !!l.gone || !!l.act || !!l.let || (l.down !== undefined && t - l.down < 700) || (since >= 0 && since < HOLD + GIVES) || !!hand;")
r("[id, a.at, yaw, size, squash, a.tint, fade, how, up, numberOf(a.fig)]","[id, a.at, yaw, size, squash, a.tint, fade, how, up, tip, numberOf(a.fig)]")
r("""    const hit = t - this.shake;
    const cam = hit >= 0 && hit < 240 && !quiet ? { ...places.cam, VP: mat.mul(mat.move(Math.sin(hit / 13) * 0.0035 * (1 - hit / 240), Math.cos(hit / 17) * 0.006 * (1 - hit / 240), 0), places.cam.VP) } : places.cam;
""","""    // the ground answers a blow by its size: for one point not at all
    this.jolts = this.jolts.filter((j) => t < j.t + 340);
    let sx = 0;
    let sy = 0;
    for (const { t: from, by } of this.jolts) {
      const k = (t - from) / 340;
      if (k < 0) continue;
      sx += Math.sin((t - from) / 13) * 0.0058 * by * (1 - k) ** 2;
      sy += Math.cos((t - from) / 17) * 0.0105 * by * (1 - k) ** 2;
    }
    const cam = (sx || sy) && !quiet ? { ...places.cam, VP: mat.mul(mat.move(sx, sy, 0), places.cam.VP) } : places.cam;
""")
r("const calm = () =>","""/** Pressed flat by a part of its height, and wider for it. */
const press = (squash: number[], by: number) => { squash[1] *= 1 - by; squash[0] *= 1 + by * 0.8; squash[2] *= 1 + by * 0.8; };
const calm = () =>""")
open(p,'w').write(s)

p='scene/view.ts'; s=open(p).read()
r("""  up: number;
  shadow: number;
}""","""  up: number;
  shadow: number;
  /** 0 a chicken, 1 a tower: how it comes down. */
  weight: number;
}""")
r("up: flies ? (card.tired ? 0.12 : 0.42) : fig.kind === 'float' ? 0.1 : 0, shadow: 0.38,","up: flies ? (card.tired ? 0.12 : 0.42) : fig.kind === 'float' ? 0.1 : 0, shadow: 0.38, weight: flies ? 0.1 : heft((card.attack ?? 0) + (card.max_health ?? card.health ?? 0), 14),")
r("shadow: fig.vox && card.name !== 'Farm Plot' ? fig.vox.w / 32 * 1.25 : 0,","shadow: fig.vox && card.name !== 'Farm Plot' ? fig.vox.w / 32 * 1.25 : 0, weight: flat ? 0.15 : heft(card.max_health ?? card.health ?? 0, 10),")
r("as: 'thing', up: 0, shadow: phone ? 0.3 : 0.5,","as: 'thing', up: 0, shadow: phone ? 0.3 : 0.5, weight: 0.4,")
r("size: size.you, as: 'folk', up: 0, shadow: 0.46,","size: size.you, as: 'folk', up: 0, shadow: 0.46, weight: 0.45,")
r("as: 'thing', fade: board.lanes[n].torch ? undefined : 0.55, up: 0, shadow: 0.2 });","as: 'thing', fade: board.lanes[n].torch ? undefined : 0.55, up: 0, shadow: 0.2, weight: 0.1 });")
r("export interface Seen {","const heft = (n: number, most: number) => Math.min(1, n / most);\n\nexport interface Seen {")
s=s.replace("0 a chicken, 1 a tower","0 a feather, 1 a tower")
open(p,'w').write(s)
