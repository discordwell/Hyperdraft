import re
p='scene/stage.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""import { foamStrip, gloomShape, grainOf, seaOf, shaftsOf, type Shaft } from './paint';
""","""import { foamStrip, gloomShape, grainOf, seaOf, shaftsOf, type Shaft } from './paint';
import { glide, line, run, type Way } from './way';
""")
r("""/** The seconds a torpedo takes to get there: no more than the beat that tells of it has, so that the number changes as it hits. */
const there = (ms: number, most: number) => clamp(ms / 1000, 0.24, most);
/** A boat that fires leans back for so long first, and its tube opens. */
const WINDS_UP = 0.15;

""","""/** The seconds a torpedo has to get there: what the beat has that tells of it, so that the number changes as it hits. */
const there = (ms: number, most = 0.9) => clamp(ms / 1000, 0.24, most);
/** A boat that fires leans back for so long first, and its tube opens. */
const WINDS_UP = 0.13;
/** The last of the way belongs to the one that is struck. */
const LAST_S = 0.2;
/** What leaves the tube when everything is decided already goes off with this. */
const OFF: Way = { at: 0, speed: 0.5 };
/** While it is undecided the torpedo's own sonar is heard, `every` so many seconds, each time by `then` of that: sooner and sooner while they
 * think, and seldomer while you do, until it is quiet: nobody is to be hurried. */
const SEEKS = { they: { every: 0.36, then: 0.88, most: 8, louder: 0.9 }, you: { every: 0.42, then: 1.4, most: 4, louder: -2 } };
""")
r("""  /** Where it was last bound for. */
  goal: (XY & { depth: number }) | null;
}
""","""  /** Where it was last bound for. */
  goal: (XY & { depth: number }) | null;
  /** Its tube has been open for so many seconds: it is about to fire. */
  opens: number | null;
}
""")
r("""  c: XY;
  t: number;
  /** It hangs there until somebody has answered. */
  hold: number | null;
  dur: number;
  p: XY & { an: number };
  left: number;
  size: number;
""","""  c: XY;
  /** How far along its way it is, 0 to 1, and how fast that grows. */
  way: Way;
  /** Nobody has decided yet who takes it: it has been in the water for so many seconds. Null: that is known. */
  glides: number | null;
  /** From there on: where it was then, how many seconds it needs, and which part of them has gone by. */
  from0: Way;
  dur: number;
  t: number;
  p: XY & { an: number };
  left: number;
  size: number;
  /** Who might step in, for all that both sides know: the same whether one of them can or not. */
  stirs: readonly string[];
  /** Its sonar: how often it has been heard, and in how many seconds it will be again. */
  seeks: { n: number; in: number };
""")
r("""const flying = (o: Pick<Torpedo, 'from' | 'to' | 'a' | 'b' | 'c'> & Partial<Torpedo>): Torpedo => ({ t: 0, hold: null, dur: 0.46, p: { ...o.a, an: 0 }, left: 9, size: 1, delay: 0, ...o });
""","""const flying = (o: Pick<Torpedo, 'from' | 'to' | 'a' | 'b' | 'c'> & Partial<Torpedo>): Torpedo => ({ way: OFF, glides: null, from0: OFF, t: 0, dur: 0.46, p: { ...o.a, an: 0 }, left: 9, size: 1, delay: 0, stirs: [], seeks: { n: 0, in: 0.3 }, ...o });
/** It runs at somebody, and is in the water. */
const runsAt = (o: Torpedo) => o.as !== 'barrel' && o.as !== 'star' && o.delay <= 0 && o.left > 0;
const lastOf = (o: Torpedo) => o.glides === null && o.dur * (1 - o.t) < LAST_S;
""")
r("""const curve = (a: XY""","""/** How long a step of `t` on a curve is, in pixels. */
const pace = (a: XY, b: XY, c: XY, t: number): number => 2 * Math.hypot((1 - t) * (c.x - a.x) + t * (b.x - c.x), (1 - t) * (c.y - a.y) + t * (b.y - c.y));
const curve = (a: XY""")
r("""    const t = this.torpedoes.find((o) => o.hold !== null);
    if (view.shot""","""    const t = this.torpedoes.find((o) => o.glides !== null);
    if (view.shot""")
r("""vents: 0, falls: false, goal: null,
""","""vents: 0, falls: false, goal: null, opens: null,
""")
r("""  /** It leaves the tube and hangs on its way until it is known who takes it. */
  fire(from: string, to: string): void {
""","""  /** It is about to fire: it leans back, and air gathers at the tube. */
  opens(id: string): void {
    const b = this.bodies.get(id);
    if (!b || b.opens !== null || this.still) return;
    b.opens = 0;
    b.vx -= (b.who === 'you' ? 1 : -1) * 210;
    this.say('tube', { pan: this.pan(this.bow(id)!.x) });
  }

  /** It leaves the tube and is on its way before it is known who takes it. */
  fire(from: string, to: string, stirs: readonly string[] = []): void {
""")
r("""    // What flies drops its torpedo into the water first; the others run it level and turn to the target late.
    const c = has('Aircraft') ? { x: mix(a.x, b.x, 0.1), y: mix(a.y, b.y, 0.8) + 40 } : { x: mix(a.x, b.x, 0.5), y: a.y + (b.y - a.y) * 0.18 };
    this.torpedoes = this.torpedoes.filter((o) => o.hold === null);
    const o = flying({
      from, to, a, b, c, hold: s.who === 'you' ? 0.62 : 0.46, dur: 0.5, p: { ...a, an: s.who === 'you' ? 0 : Math.PI }, weaves: has('Homing'),
      size: clamp(0.74 + 0.07 * (s.card.power ?? 3), 0.74, 1.3), delay: this.still ? 0 : WINDS_UP, ...(thrown ? { as: s.hull } : {}),
    });
    this.torpedoes.push(o);
    if (o.delay) { // it leans back, and air gathers at the tube
      s.vx -= (s.who === 'you' ? 1 : -1) * 210;
      this.say('tube', { pan: this.pan(a.x) });
    } else this.leaves(o);
  }
""","""    this.opens(from);
    this.torpedoes = this.torpedoes.filter((o) => o.glides === null);
    const o = flying({
      from, to, a, b, c: this.course0(s, a, b), glides: 0, way: glide(0), p: { ...a, an: s.who === 'you' ? 0 : Math.PI }, weaves: has('Homing'), stirs, seeks: { n: 0, in: SEEKS[s.who === 'you' ? 'they' : 'you'].every },
      size: clamp(0.74 + 0.07 * (s.card.power ?? 3), 0.74, 1.3), delay: this.still ? 0 : Math.max(0.001, WINDS_UP - (s.opens ?? 0)), ...(thrown ? { as: s.hull } : {}),
    });
    this.torpedoes.push(o);
    if (!o.delay) this.leaves(o);
  }

  /** What flies drops its torpedo into the water first; the others run it level and turn to the target late. */
  private course0 = (s: Body, a: XY, b: XY): XY => (s.card.keys?.includes('Aircraft') ? { x: mix(a.x, b.x, 0.1), y: mix(a.y, b.y, 0.8) + 40 } : line(a, b, s.who === 'you' ? 1 : -1));
""")
r("""    const s = this.bodies.get(o.from);
    if (!s) return;
    const dir = s.who === 'you' ? 1 : -1;
    const tube""","""    const s = this.bodies.get(o.from);
    if (!s) return;
    s.opens = null;
    const dir = s.who === 'you' ? 1 : -1;
    const tube""")
r("""    if (!this.torpedoes.some((o) => o.hold !== null)) this.fire(from, to);
    const o = this.torpedoes.find((x) => x.hold !== null);
    if (o) this.release(o, to, there(ms, 0.46), blow);
""","""    if (!this.torpedoes.some((o) => o.glides !== null)) this.fire(from, to);
    const o = this.torpedoes.find((x) => x.glides !== null);
    if (o) this.release(o, to, there(ms), blow);
""")
r("""    const o = this.torpedoes.find((x) => x.hold !== null);
    const b = this.bodies.get(by);
""","""    const o = this.torpedoes.find((x) => x.glides !== null);
    const b = this.bodies.get(by);
""")
r("this.release(o, by, there(ms, 0.42), blow);","this.release(o, by, there(ms), blow);")
r("""    if (o.delay > 0) { // it has not even left
      o.delay = 0;
      this.leaves(o);
    }
    this.leavesTrail(o);
    o.a = { x: o.p.x, y: o.p.y };
    o.b = b;
    o.c = { x: mix(o.a.x, b.x, 0.5), y: mix(o.a.y, b.y, 0.35) };
    Object.assign(o, { t: 0, hold: null, dur, to, blow });
    this.say('runs', { pan: this.pan(o.p.x) });
  }

  private leavesTrail(o: Torpedo): void {
    if (o.as !== 'barrel' && o.as !== 'star') this.trails.push({ a: o.a, b: o.b, c: o.c, t: this.along(o), l: 1 });
  }
""","""    if (o.delay > 0) { // it has not even left
      o.delay = 0;
      this.leaves(o);
    }
    if (to !== o.to) { // it bends to who has come in its way, as fast as it is
      const v = o.way.speed * pace(o.a, o.b, o.c, o.way.at);
      this.leavesTrail(o);
      const [a, far] = [{ x: o.p.x, y: o.p.y }, Math.hypot(b.x - o.p.x, b.y - o.p.y) * 0.45];
      Object.assign(o, { a, b, c: { x: a.x + Math.cos(o.p.an) * far, y: a.y + Math.sin(o.p.an) * far } });
      o.way = { at: 0, speed: Math.min(0.6 / dur, v / Math.max(1, pace(a, b, o.c, 0))) };
    }
    Object.assign(o, { t: 0, glides: null, from0: o.way, dur, to, blow });
    const long = dur >= 0.52; // it is heard to come closer, and is loudest as it strikes
    this.say(long ? 'closes' : 'runs', { pan: this.pan(b.x), after: Math.max(0, dur - (long ? 0.5 : 0.33)) });
  }

  private leavesTrail(o: Torpedo): void {
    if (o.as !== 'barrel' && o.as !== 'star') this.trails.push({ a: o.a, b: o.b, c: o.c, t: o.way.at, l: 1 });
  }
""")
r("""    const late = this.torpedoes.find((o) => o.to === id && o.hold === null);
""","""    const late = this.torpedoes.find((o) => o.to === id && o.glides === null);
""")
r("""  /** Where one is aimed, or the torpedo that hangs. */
  tipAt(): XY | null {
    return this.tip ?? this.torpedoes.find((o) => o.hold !== null)?.p ?? null;
""","""  /** Where one is aimed, or the torpedo that somebody may still step in front of. */
  tipAt(): XY | null {
    return this.tip ?? this.torpedoes.find((o) => o.glides !== null)?.p ?? null;
""")
r("""this.torpedoes.find((x) => x.hold === null && x.delay""","""this.torpedoes.find((x) => x.glides === null && x.delay""")
# movement of bodies
r("""      } else if (pose?.ahead) at.x += this.ahead(b);
      const met""","""      } else if (pose?.ahead) at.x += this.ahead(b);
      if (b.sinking === null && !this.still) {
        const o = this.torpedoes.find((x) => runsAt(x) && (x.to === b.id || (x.glides !== null && x.stirs.includes(b.id))));
        if (o?.to === b.id && !o.met) { // full astern, and her bow away from what comes
          const last = lastOf(o) ? 1 : 0;
          at.x -= dir * (m.phone ? 5 : 10) * (1 + 1.4 * last);
          want = (o.p.y > b.y + this.high(b) * 0.6 ? -1 : 1) * (0.055 + 0.06 * last);
          this.churn(b, dt * (1 + last));
        } else if (o && !o.met) { // one that might step in turns to it
          at.x += this.ahead(b) * 0.5;
          want = clamp(Math.atan2(o.p.y - b.y, Math.abs(o.p.x - b.x)) * 0.16, -0.08, 0.08);
          this.churn(b, dt * 0.5);
        }
      }
      if (b.opens !== null && (b.opens += dt) < 1.2) this.gathers(b);
      else b.opens = null;
      const met""")
r("""      if (o.delay > 0) {
        o.delay -= dt;
        const s = o.hold !== null ? this.bodies.get(o.from) : undefined;
        if (!s) continue;
        const tube = this.bow(o.from)!;
        const z = m.phone ? 0.6 : 1; // air is drawn together before the tube
        const a = Math.random() * 6.3;
        this.specks.push({ x: tube.x + Math.cos(a) * 34 * z, y: tube.y + Math.sin(a) * 24 * z, vx: -Math.cos(a) * 190 * z, vy: -Math.sin(a) * 130 * z, s: (1 + Math.random() * 2) * z, l: 0.16, m: 0.3, c: '#eaf7ea' });
        if (o.delay > 0) continue;
        const b = this.nose(o.to, tube);
        o.a = tube;
        o.p = { ...tube, an: o.p.an };
        if (b) o.b = b;
        this.leaves(o);
      }
      if (o.hold !== null) {
        o.t = mix(o.t, o.hold, 1 - Math.exp(-dt * 3.4));
        if (!view.shot) o.left -= dt * 5; // nothing asks for it any more
      } else {
        o.t += dt / o.dur;
        const b = o.as === 'barrel' || o.as === 'star' ? null : this.nose(o.to, o.a); // it is where the boat is by then
        if (b) o.b = { x: mix(o.b.x, b.x, 0.3), y: mix(o.b.y, b.y, 0.3) };
      }
      o.p = curve(o.a, o.b, o.c, this.along(o));
""","""      if (o.delay > 0) {
        o.delay -= dt;
        const s = o.glides !== null ? this.bodies.get(o.from) : undefined;
        if (!s || o.delay > 0) continue;
        const tube = this.bow(o.from)!;
        const b = this.nose(o.to, tube);
        o.a = tube;
        o.p = { ...tube, an: o.p.an };
        if (b) o.b = b;
        o.c = this.course0(s, o.a, o.b);
        this.leaves(o);
      }
      if (o.glides !== null) {
        o.glides += dt;
        o.way = glide(o.glides);
        if (!view.shot) o.left -= dt * 5; // nothing asks for it any more
        if (view.shot || o.glides < 1) this.seeks(o, dt);
      } else {
        o.t += dt / o.dur;
        const at = this.along(o);
        o.way = { at, speed: (at - o.way.at) / dt };
        const b = o.as === 'barrel' || o.as === 'star' ? null : this.nose(o.to, o.a); // it is where the boat is by then
        if (b) o.b = { x: mix(o.b.x, b.x, 0.3), y: mix(o.b.y, b.y, 0.3) };
      }
      o.p = curve(o.a, o.b, o.c, o.way.at);
      if (runsAt(o)) this.bubbles(o, dt, m);
""")
r("""        const off = Math.sin(o.t * 15) * 15 * (1 - Math.min(1, o.t)) * (m.phone ? 0.6 : 1);
        o.p.y += off;
        o.p.an += Math.cos(o.t * 15) * 0.22 * (1 - Math.min(1, o.t));
""","""        const near = 1 - Math.min(1, o.way.at);
        o.p.y += Math.sin(o.way.at * 21) * 15 * near * (m.phone ? 0.6 : 1);
        o.p.an += Math.cos(o.way.at * 21) * 0.22 * near;
""")
r("if (o.hold === null && o.t >= 1 && o.left > 0) {","if (o.glides === null && o.t >= 1 && o.left > 0) {")
r("""  /** How far along its way it is: it lies in wait, or draws back a little and is fastest where it strikes. */
  private along(o: Torpedo): number {
    if (o.hold !== null) return o.t;
    const t = Math.min(1, o.t);
    if (o.as === 'barrel' || o.as === 'star' || this.still) return t * t * (1.7 - 0.7 * t);
    const s = 1.7 * (clamp(26 / Math.hypot(o.b.x - o.a.x, o.b.y - o.a.y), 0.02, 0.3) * 10) ** 0.55;
    return t * t * ((s + 1) * t - s);
  }
""","""  /** How far along its way it is, once that is decided: fastest where it strikes. */
  private along(o: Torpedo): number {
    const t = Math.min(1, o.t);
    return o.as === 'barrel' || o.as === 'star' ? t * t * (1.7 - 0.7 * t) : run(o.from0, o.dur, t);
  }

  /** Air is drawn together before the tube. */
  private gathers(b: Body): void {
    const tube = this.bow(b.id)!;
    const z = this.view!.m.phone ? 0.6 : 1;
    const a = Math.random() * 6.3;
    if (b.opens! < WINDS_UP * 1.6) this.specks.push({ x: tube.x + Math.cos(a) * 34 * z, y: tube.y + Math.sin(a) * 24 * z, vx: -Math.cos(a) * 190 * z, vy: -Math.sin(a) * 130 * z, s: (1 + Math.random() * 2) * z, l: 0.16, m: 0.3, c: '#eaf7ea' });
  }

  /** A torpedo leaves air behind that goes on rising when it has long gone by. */
  private bubbles(o: Torpedo, dt: number, m: Metrics): void {
    const z = m.phone ? 0.6 : 1;
    const back = (m.phone ? 60 : 120) * o.size;
    for (let n = dt * (60 + 90 * Math.min(1, o.way.speed)); n > Math.random(); n--) {
      this.specks.push({ x: o.p.x - Math.cos(o.p.an) * back, y: o.p.y - Math.sin(o.p.an) * back, vx: (Math.random() - 0.5) * 34 * z, vy: (-14 - Math.random() * 34) * z, s: (1.4 + Math.random() * 3.4) * z, l: 0.5 + Math.random() * 0.7, m: 1.2, c: '#eaf7ea' });
    }
  }

  /** Its screws at full speed: white water at the stern. */
  private churn(b: Body, dt: number): void {
    const z = this.view!.m.phone ? 0.55 : 1;
    const dir = b.who === 'you' ? 1 : -1;
    const c = this.centre(b);
    for (let n = dt * 70; n > Math.random(); n--) this.specks.push({ x: c.x - dir * b.long * (0.42 + Math.random() * 0.06), y: c.y + (Math.random() - 0.3) * this.high(b) * 0.24, vx: dir * (30 + Math.random() * 120) * z, vy: (Math.random() - 0.7) * 50 * z, s: (1.2 + Math.random() * 3) * z, l: 0.3 + Math.random() * 0.5, m: 0.9, c: '#eaf7ea' });
  }

  /** While nobody has decided, its own sonar is heard. */
  private seeks(o: Torpedo, dt: number): void {
    const { every, then, most, louder } = SEEKS[this.bodies.get(o.from)?.who === 'you' ? 'they' : 'you'];
    const { seeks } = o;
    if (seeks.n >= most || (seeks.in -= dt) > 0) return;
    this.say('seeks', { pan: this.pan(o.p.x), gain: louder * seeks.n });
    seeks.n++;
    seeks.in = every * then ** seeks.n;
  }
""")
r("this.wake(g, m, o, this.along(o));","this.wake(g, m, o, o.way.at);")
r("if (t1 < 0.02) return; // it still gathers itself","if (t1 < 0.02) return;")
r("export type Heard = 'tube' | 'launch' | 'rush' | 'runs' |","export type Heard = 'tube' | 'launch' | 'rush' | 'seeks' | 'runs' | 'closes' |")
# the last of the way
r("""    const near = (b: Body) => (!focus && !ends) || (!ends && focus?.has(b.id)) || b.ghost || b.sinking !== null;
""","""    const last = this.torpedoes.find((o) => runsAt(o) && lastOf(o) && (o.blow?.n ?? 0) > 0); // the last of its way belongs to the one it strikes
    const near = (b: Body) => (last ? b.id === last.to : (!focus && !ends) || (!ends && focus?.has(b.id))) || b.ghost || b.sinking !== null;
""")
r("ends ? 0.6 : ringing ? 0.5 : focus ? 0.4 : 0, 1 - Math.exp(-dt * 7));","ends ? 0.6 : last ? 0.62 : ringing ? 0.5 : focus ? 0.4 : 0, 1 - Math.exp(-dt * (last ? 14 : 7)));")
open(p,'w').write(s)
