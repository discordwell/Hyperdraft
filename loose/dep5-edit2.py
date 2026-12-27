p='scene/way.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""/** So fast it goes while it is not decided who takes it: steadily for as long as an answer mostly needs, then slower and slower. It never stands, and
 * never gets as far as `FAR`, however long somebody thinks. */
const GLIDES = 0.34;
const STEADY_S = 0.85;
const FAR = 0.52;

/** Where it is so many seconds after it has left the tube, as long as nobody has decided. */
export function glide(s: number): Way {
  if (s <= STEADY_S) return { at: GLIDES * s, speed: GLIDES };
  const left = FAR - GLIDES * STEADY_S, k = left / GLIDES, slows = k / (s - STEADY_S + k);
  return { at: FAR - left * slows, speed: GLIDES * slows * slows };
}
""","""/** While it is not decided who takes it, it goes steadily up to here, which is for as long as an answer mostly needs, then slower and slower. It never
 * stands, and never gets as far as `FAR`, however long somebody thinks. */
const STEADY = 0.29;
const FAR = 0.52;
/** So fast, in parts of its way a second; where they lie close to each other faster, or it would never be out of the tube. */
export const calm = (long: number, phone: boolean): number => Math.min(0.7, Math.max(0.34, (phone ? 130 : 240) / long));

/** Where it is so many seconds after it has left the tube, as long as nobody has decided. */
export function glide(s: number, speed: number): Way {
  const slows = s * speed - STEADY;
  if (slows <= 0) return { at: s * speed, speed };
  const left = FAR - STEADY, k = left / (left + slows);
  return { at: FAR - left * k, speed: speed * k * k };
}
""")
open(p,'w').write(s)
p='scene/way.test.ts'; s=open(p).read()
r("import { glide, run } from './way';","import { calm, glide, run } from './way';")
r("""/** How far it has come at each hundredth of a second, if they answer after `answer` seconds and it strikes `dur` later. */
const goes = (answer: number, dur: number): number[] =>""","""/** How far it has come at each hundredth of a second, if they answer after `answer` seconds and it strikes `dur` later, `long` pixels off. */
const goes = (answer: number, dur: number, long = 600): number[] =>""")
r("glide(s).at","glide(s, calm(long, false)).at"); r("run(glide(answer), dur","run(glide(answer, calm(long, false)), dur")
r("[[0.3, 0.34], [0.45, 0.45], [0.7, 0.55], [3, 0.55], [20, 0.55]]","[[0.3, 0.34], [0.45, 0.45], [0.7, 0.55], [0.7, 0.55, 220], [3, 0.55], [20, 0.55]]")
r("for (const [answer, dur] of","for (const [answer, dur, long] of"); r("const way = goes(answer, dur),","const way = goes(answer, dur, long),")
open(p,'w').write(s)
p='scene/stage.ts'; s=open(p).read()
r("import { glide, line, run, type Way }","import { calm, glide, line, run, type Way }")
r("""  /** Nobody has decided yet who takes it: it has been in the water for so many seconds. Null: that is known. */
  glides: number | null;
""","""  /** Nobody has decided yet who takes it: it has been in the water for so many seconds, and goes so fast. Null: that is known. */
  glides: number | null;
  calm: number;
""")
r("({ way: OFF, glides: null,","({ way: OFF, glides: null, calm: 0.34,")
r("glides: 0, way: glide(0),","glides: 0, way: { at: 0, speed: 0.34 },")
r("o.way = glide(o.glides);","o.way = glide(o.glides, o.calm);")
r("""        o.c = this.course0(s, o.a, o.b);
        this.leaves(o);""","""        o.c = this.course0(s, o.a, o.b);
        o.calm = calm(Math.hypot(o.b.x - o.a.x, o.b.y - o.a.y), m.phone);
        this.leaves(o);""")
r("&& b.signals === null);","&& b.signals === null && b.opens === null);")
r("else this.fish(g, o.p, (m.phone ? 84 : 150) * o.size);","else this.fish(g, o.p, (m.phone ? 84 : 150) * o.size, o.from && !this.bodies.get(o.from)?.card.keys?.includes('Aircraft') ? o.a : null);")
r("""  private fish(g: CanvasRenderingContext2D, p: XY & { an: number }, long: number): void {
    const s = this.torpedo;
    if (!s) return;
    g.save();
""","""  /** `tube`: where it comes out; what is still in there is not seen. */
  private fish(g: CanvasRenderingContext2D, p: XY & { an: number }, long: number, tube: XY | null): void {
    const s = this.torpedo;
    if (!s) return;
    g.save();
    if (tube && Math.hypot(p.x - tube.x, p.y - tube.y) < long) {
      g.beginPath();
      g.rect(p.x > tube.x ? tube.x - 6 : tube.x + 6, tube.y - long * 2, p.x > tube.x ? long * 2 : -long * 2, long * 4);
      g.clip();
    }
""")
r("""    const last = this.torpedoes.find((o) => runsAt(o) && lastOf(o) && (o.blow?.n ?? 0) > 0); // the last of its way belongs to the one it strikes
""","""    const last = this.torpedoes.find((o) => runsAt(o) && lastOf(o) && (o.blow?.n ?? 0) > 0); // the last of its way belongs to the one it strikes
    this.struck = last ? { id: last.to, near: 1 - (last.dur * (1 - last.t)) / LAST_S } : null;
""")
r("""  private over: string | null = null;
""","""  private over: string | null = null;
  /** The one a torpedo is about to strike, and how near that is, 0 to 1. */
  private struck: { id: string; near: number } | null = null;
""")
r("(b.shake - 0.5) * 0.9, b.near * 0.3);","(b.shake - 0.5) * 0.9, b.near * 0.3, this.struck?.id === b.id ? this.struck.near * 0.45 : 0);")
open(p,'w').write(s)

p='sound.ts'; s=open(p).read()
r("""  runs: v(520, -13, (s) => { // it goes home
    knock(s, 0, 1200, 0.4);
    screw(s, 0, 0.48, 19, 36, 520, 1, 0.62);
    s.tone({ type: 'triangle', freq: 210, to: 390, at: 0, dur: 0.46, attack: 0.25, peak: 0.16 });
  }),
""","""  seeks: v(300, -20, (s) => s.hall(0.4, 1800, -12, () => { // its own sonar, while nobody has decided who takes it
    s.tone({ type: 'sine', freq: s.vary(1480, 0.004), at: 0, dur: 0.07, attack: 0.003, peak: 0.8 });
    knock(s, 0, 700, 0.3, 0.01);
  })),
  runs: v(400, -11, (s) => homes(s, 0.33, 5)), // it goes home, and is there as this ends
  closes: v(570, -11, (s) => homes(s, 0.5, 7)),
""")
r("""/** Steel that gives:""","""/** A torpedo that comes closer for `dur` seconds: its screws, and its sonar sooner and sooner after its own echo. */
function homes(s: Synth, dur: number, count: number): void {
  screw(s, 0, dur + 0.03, 16, 40, 560, 1, 0.9);
  s.tone({ type: 'triangle', freq: 190, to: 420, at: 0, dur: dur + 0.02, attack: dur * 0.85, peak: 0.2 });
  for (let i = 0; i < count; i++) {
    const at = dur * (1 - (1 - i / count) ** 1.8);
    s.tone({ type: 'sine', freq: 1480 + 50 * i, at, dur: 0.045, attack: 0.003, peak: 0.14 + (0.3 * i) / count });
  }
}
/** Steel that gives:""")
open(p,'w').write(s)

p='beats.ts'; s=open(p).read()
r("""  /** A guard's own torpedo leaves now, so that it is there when its number falls. */
  answer?: { by: string; at: string; blow: Blow };
""","""  /** A guard's own torpedo leaves now, so that it is there when its number falls. */
  answer?: { by: string; at: string; blow: Blow };
  /** Who might step in, for all that the one who fires knows. */
  stirs?: string[];
""")
r("""const QUIET = new Set(['enter', 'moves']);
""","""const QUIET = new Set(['enter', 'moves']);

/** Where somebody might step in, for all you know, your shot takes as long as if they had been asked: so its time never tells that nobody could.
 * As long as they mostly think, and then the way it runs when they have answered. */
const THINKS = 1.42;
const HOME = 1.01;
/** Their answer goes on with your shot, which is on its way already: nothing waits before it, and it has the time for that itself. */
const ANSWERS = 2;
export const goesOn = (step: Pick<Step<DepthsBoard>, 'kind'>, last: Pick<Step<DepthsBoard>, 'kind'>): boolean => last.kind === 'fire' && /^(let|guard)$/.test(step.kind);
""")
r("""      const found = !!step.board.cards[from]?.seen && !board.cards[from]?.seen; // it gives itself away: from here on it is the boat it is
      return { kind, from, to: id, set: { ...(found ? turnsUp(from) : {}), [`${from}.loaded`]: false } };
""","""      const found = !!step.board.cards[from]?.seen && !board.cards[from]?.seen; // it gives itself away: from here on it is the boat it is
      const stirs = Object.keys(board.cards[from]?.aims?.[id]?.guards ?? {});
      const asked = stirs.length > 0 && step.beats.some((b) => b.kind === 'run');
      return { kind, from, to: id, stirs, ...(asked ? { lasts: THINKS } : {}), set: { ...(found ? turnsUp(from) : {}), [`${from}.loaded`]: false, ...(asked ? { [`${from}.stirs`]: true } : {}) } };
""")
r("""      return { kind, from: raw.source as string, to: id, blows: { [id]: blowOn(step, raw, id) } };
""","""      return { kind, from: raw.source as string, to: id, blows: { [id]: blowOn(step, raw, id) }, ...(step.kind === 'let' && step.by === 'foe' ? { lasts: ANSWERS } : board.cards[raw.source as string]?.stirs ? { lasts: HOME } : {}) };
""")
open(p,'w').write(s)

p='index.tsx'; s=open(p).read()
r("import { beat, tell } from './beats';","import { beat, goesOn, tell } from './beats';")
r("""  tell,
  turnName""","""  goesOn,
  tell,
  turnName""")
open(p,'w').write(s)
