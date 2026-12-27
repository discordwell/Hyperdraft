p='scene/stage.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80])
    s=s.replace(a,b)
r("""const SLIDE = 300; // ms, as the frame moves what lies over it
""","""const SLIDE = 300; // ms
/** Who dies is seen to fall before the others close up: it lies there by then, and is gone while they do. */
const FALLS = 460;
const LIES = 260;
type Curve = readonly [number, number, number, number];
const GOES: Curve = [0.2, 0.8, 0.25, 1];
const CLOSES: Curve = [0.4, 0, 0.2, 1];
/** How a figure gets to where it stands now, for the number over it to go with it: `after` ms, for `ms`, along the browser's own curve; or it comes there new. */
export interface Goes { after: number; ms: number; by: Curve | null }
/** The browser's `cubic-bezier`. */
function along([x1, y1, x2, y2]: Curve, x: number): number {
  const at = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 18; i++) {
    const u = (lo + hi) / 2;
    if (at(x1, x2, u) < x) lo = u; else hi = u;
  }
  return at(y1, y2, lo);
}
""")
r("""  from: P3;
  moved: number;
""","""  from: P3;
  /** Since when it goes from there, and how. */
  moved: number;
  by: Curve;
""")
r("""  /** It goes into the ground, not over. */
  sinks?: boolean;
""","""  /** It goes into the ground, or up and back to a hand, and not over. */
  leaves?: 'down' | 'up';
""")
r("blow?: Blow; hits: number }","blow?: Blow | 'answer'; hits: number }")
r("""const HOLD = 65; // the""","""const ANSWERS = 110; // who strikes back goes at the other so long before the two meet
const HOLD = 65; // the""")
r("""  /** How things stand now. What was there before goes where it stands now, comes or leaves. */
  show(view: View) {
    const before = this.view;""","""  /** How things stand now. What was there before goes where it stands now, comes or leaves. Told is who goes how. */
  show(view: View): Map<string, Goes> {
    const goes = new Map<string, Goes>();
    const before = this.view;""")
r("""    const ids = new Set(view.actors.map((a) => a.id));
    for (const a of view.actors) {""","""    const ids = new Set(view.actors.map((a) => a.id));
    const falls = !calm() && [...this.live].some(([id, l]) => !ids.has(id) && !l.gone && !l.leaves && l.a.fade !== 0.55 && l.a.as !== 'thing');
    for (const a of view.actors) {""")
r("{ a, from: a.at, moved: 0, born:","{ a, from: a.at, moved: 0, by: GOES, born:")
r("""        if (before && !a.fade && a.as !== 'monster') this.lands(a, t + COMES * LANDS);
""","""        if (before && !a.fade) {
          if (a.as !== 'monster') this.lands(a, t + COMES * LANDS);
          goes.set(a.id, { after: COMES * LANDS, ms: 140, by: null });
        }
""")
r("""        if (!near(was.a.at, a.at)) { was.from = this.where(was, t); was.moved = t; }
""","""        if (!near(was.a.at, a.at)) {
          const after = falls ? LIES : 0;
          was.from = this.where(was, t);
          was.moved = t + after;
          was.by = falls ? CLOSES : GOES;
          goes.set(a.id, was.let ? { after: DROPS, ms: 140, by: null } : { after, ms: SLIDE, by: was.by });
        }
""")
r("""    this.lightUp();
    this.wake(1000);
  }
""","""    this.lightUp();
    this.wake(1000);
    return goes;
  }
""")
r("""  /** One strikes another in its own way; without a target it swings where it stands. `ms`: until the board says what came of it. */
  strike(id: string, targets: string[], n = 1, blow: Blow = 'slash', ms = 380) {""","""  /** One strikes another in its own way; without a target it swings where it stands. `ms`: until the board says what came of it. `back`: what it is struck back with. */
  strike(id: string, targets: string[], n = 1, blow: Blow = 'slash', ms = 380, back = 0) {""")
r("""    const t = now();
    const hits = Math.max(MEETS[0], Math.min(MEETS[1], ms));
""","""    const hits = Math.max(MEETS[0], Math.min(MEETS[1], ms));
    const t = now() + Math.max(0, ms - hits); // a slow pace waits before the blow, and not in it
""")
r("""      for (const k of targets) if (this.live.has(k)) this.hurt(k, n, hits);
    }
    this.wake(hits + HOLD + BACK + 700);""","""      for (const k of targets) if (this.live.has(k)) this.hurt(k, n, t + hits - now());
      if (back) { // the two meet
        met.act = { how: 'strike', at: t + hits - ANSWERS, lasts: ANSWERS + HOLD + BACK, to: by.a.at, blow: 'answer', hits: ANSWERS };
        this.hurt(id, back, t + hits - now(), true);
        this.flashes.push({ at: mix(from, to, 0.55), born: t + hits, lasts: HOLD + 90, r: 0.3 + forceOf(back) * 0.6, col: [1, 0.8, 0.62], a: 0.4 + forceOf(back) * 0.4 });
      }
    }
    this.wake(t - now() + hits + HOLD + BACK + 700);""")
r("""  hurt(id: string, n = 1, after = 0) {""","""  hurt(id: string, n = 1, after = 0, back = false) {""")
r("""    l.dir = this.wayOf;
    this.burst(""","""    l.dir = back ? [-this.wayOf[0], -this.wayOf[1]] : this.wayOf;
    this.burst(""")
r("""  /** The ground takes it, once it goes. */
  sink(id: string) {
    const l = this.live.get(id);
    if (l) l.sinks = true;
  }
""","""  /** The ground takes it, once it goes, or it goes up and back to a hand: it is not dead. */
  leaves(id: string, way: 'down' | 'up') {
    const l = this.live.get(id);
    if (l) l.leaves = way;
  }
""")
r("""        else if (l.a.as === 'monster') this.burst(""","""        else if (l.a.as === 'monster' && l.leaves !== 'up') this.burst(""")
r("""    const k = Math.min(1, (t - l.moved) / SLIDE);
    return k >= 1 ? l.a.at : mix(l.from, l.a.at, ease(k));""","""    const k = (t - l.moved) / SLIDE;
    return k >= 1 ? l.a.at : k <= 0 ? l.from : mix(l.from, l.a.at, along(l.by, k));""")
r("""      const moving = t - l.moved < SLIDE;
      if (moving && a.as !== 'thing') {""","""      const moving = t - l.moved < SLIDE;
      if (moving && t >= l.moved && a.as !== 'thing') {""")
r("(a.as === 'thing' ? 120 : 520);","(a.as === 'thing' ? 120 : FALLS);")
r("""        if (l.sinks) up -= ease(k) * 1.5;
        else if (a.as !== 'thing') tip = Math.min(1, k * 1.5) ** 2 * 84 * (l.dir[0] < 0 ? 1 : -1); // over, the way it was struck
        if (!l.sinks) fade = Math.min(fade, 1.4 - k * 1.4);
""","""        const lies = LIES / FALLS;
        if (l.leaves) up += l.leaves === 'up' ? k * k * 1.8 : -ease(k) * 1.5;
        else if (a.as !== 'thing') tip = Math.min(1, k / lies) ** 2 * 84 * (l.dir[0] < 0 ? 1 : -1); // over, the way it was struck
        if (l.leaves !== 'down') fade = Math.min(fade, a.as === 'thing' ? 1 - k : (1 - k) / (1 - lies));
""")
r("""        const gone = t - act.at;
""","""        const gone = Math.max(0, t - act.at);
""")
r("""              case 'blast': { go(0.12""","""              case 'answer': { // a short blow back, from where it stands
                const far = 0.2 * (met ? 1 - back : g);
                at = [home[0] + way[0] * far, home[1], home[2] + way[2] * far];
                lean(9);
                break;
              }
              case 'blast': { go(0.12""")
open(p,'w').write(s)

p='World.tsx'; s=open(p).read()
r("import { still } from '../../kit/motion';\n","import { still } from '../../kit/motion';\n")
r("""if (name === 'Drag to the Dark') stage.sink(id);""","""if (name === 'Drag to the Dark') stage.leaves(id, 'down');""")
r("""stage.strike(beat.source, beat.targets ?? [], n, by(beat.source), beatMs);""","""stage.strike(beat.source, beat.targets ?? [], n, by(beat.source), beatMs, typeof beat.back === 'number' ? beat.back : 0);""")
r("""      stage.took(at, n);
""","""      stage.took(at, n);
      if (typeof beat.back === 'number') stage.took(beat.targets![1], beat.back);
""")
r("""  useLayoutEffect(() => { stage?.show(view); }, [stage, view]);
""","""  useNumbers(stage, view, places);
""")
r("""/** What reaches a player is felt:""","""/** The number over a figure goes with it: as late, as long and along the same way (`data-own-way`: the frame leaves it alone). */
function useNumbers(stage: Stage | null, view: View, places: Places) {
  const { el, table } = usePlay<McBoard>();
  const stood = useRef<{ places: Places; at: Map<string, { x: number; y: number }> } | null>(null);
  const { beat } = table;
  useLayoutEffect(() => {
    if (beat?.kind === 'home') stage?.leaves(beat.targets![0], 'up');
    const goes = stage?.show(view);
    const was = stood.current?.places === places ? stood.current.at : null;
    const at = new Map<string, { x: number; y: number }>();
    stood.current = { places, at };
    for (const { id } of view.actors) {
      const own = el(`thing:${id}`);
      if (!own?.classList.contains('mc-body')) continue;
      let [x, y] = [0, 0];
      for (let box: HTMLElement | null = own; box && !box.classList.contains('mc'); box = box.offsetParent as HTMLElement | null) [x, y] = [x + box.offsetLeft, y + box.offsetTop];
      at.set(id, { x, y });
      const go = goes?.get(id), from = was?.get(id);
      if (!go || still() || typeof own.animate !== 'function') continue;
      if (!go.by) own.animate([{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], { duration: go.ms, delay: go.after, easing: 'ease-out', fill: 'backwards' });
      else if (from) {
        const on = /^(-?[\\d.]+)px(?: (-?[\\d.]+)px)?/.exec(getComputedStyle(own).translate); // still on its way from before
        const [dx, dy] = [from.x - x + Number(on?.[1] ?? 0), from.y - y + Number(on?.[2] ?? 0)];
        own.getAnimations().forEach((a) => a.id === 'goes' && a.cancel());
        own.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0px 0px' }], { id: 'goes', duration: go.ms, delay: go.after, easing: `cubic-bezier(${go.by.join()})`, fill: 'backwards' });
      }
    }
    // with the figures, and not with every beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, view, places]);
}

/** What reaches a player is felt:""")
r("""import { blowOf, figOf, rowOf, viewOf, wornBy } from './scene/view';""","""import { blowOf, figOf, rowOf, viewOf, wornBy, type View } from './scene/view';""")
r("""<Thing id={real} ghost={ghost} className="mc-body" data-kind""","""<Thing id={real} ghost={ghost} className="mc-body" data-own-way="" data-kind""")
r("""<Thing id={side.id} className="mc-body mc-figure" data-kind""","""<Thing id={side.id} className="mc-body mc-figure" data-own-way="" data-kind""")
open(p,'w').write(s)
p='minecraft.css'; s=open(p).read()
r(""".mc .mc-spot::after, .mc .mc-body::after { content: none !important; }""",""".mc-spot::after, .mc-body::after { content: none !important; } /* a dead one's number lies outside the world (kit/motion.tsx) */""")
open(p,'w').write(s)
