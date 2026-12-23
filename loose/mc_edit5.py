p='scene/stage.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80])
    s=s.replace(a,b)
r("spin: number; falls: number }\n\nconst now","spin: number; falls: number; /** Once it is up it goes there, and in. */ to?: P3 }\n\nconst now")
r("""/** Damage as a force from 0 to 1. */""","""/** What is dug comes out of the ground so long after the pick is swung, one after another, is up, and is in the purse. */
const DUG = { out: 130, apart: 45, up: 230, home: 270 };
export const inPurse = (nth: number) => DUG.out + nth * DUG.apart + DUG.up + DUG.home;
/** Damage as a force from 0 to 1. */""")
r("""  /** Somebody digs: the pile jumps and what it gives flies out of it. */
  dig(id: string, at: P3, gives: string[]) {
    const l = this.live.get(id);
    const t = now();
    if (l) l.act = { how: 'work', at: t, lasts: 460, hits: 160 };
""","""  /** Somebody digs: the pile jumps, and what it gives flies out of it and to where it is kept, a point of the page. */
  dig(id: string, at: P3, gives: string[], keeps: (stuff: string) => [number, number] | null) {
    const l = this.live.get(id);
    const t = now();
    if (l) l.act = { how: 'work', at: t, lasts: 460, hits: 160 };
    if (calm() || !this.places) return;
    const { cam } = this.places;
    const far = Math.hypot(cam.eye[0] - at[0], cam.eye[1] - at[1], cam.eye[2] - at[2]) * 0.6; // over everything that stands in between
""")
r("""      const a = hash(i, 5) * 6.28;
      this.bits.push({ at: [at[0], at[1] + 0.55, at[2] + 0.2], v: [Math.cos(a) * 1.1, 3.4 + hash(i, 6), Math.sin(a) * 0.5 + 0.7], born: t + 160 + i * 45, lasts: 780, size: 0.62, fig: cubeOf(stuff), spin: 200 + 200 * hash(i, 7), falls: 8 });
""","""      const a = hash(i, 5) * 6.28;
      const spot = keeps(stuff);
      const ray = spot && cam.ray(...spot);
      const long = ray ? far / Math.hypot(...ray) : 0;
      this.bits.push({
        at: [at[0], at[1] + 0.55, at[2] + 0.2], v: [Math.cos(a) * 1.3, 4 + hash(i, 6), Math.sin(a) * 0.5 + 0.7], born: t + DUG.out + i * DUG.apart, lasts: DUG.up + DUG.home, size: 0.7, fig: cubeOf(stuff), spin: 200 + 200 * hash(i, 7), falls: 14,
        to: ray ? [cam.eye[0] + ray[0] * long, cam.eye[1] + ray[1] * long, cam.eye[2] + ray[2] * long] : undefined,
      });
""")
r("""      const y = b.at[1] + b.v[1] * k - (b.falls * k * k) / 2;
      stirs.items.push(...b.fig.items([b.at[0] + b.v[0] * k, y, b.at[2] + b.v[2] * k], b.spin * k * 3, { root: { r: [b.spin * k * 2, 0, 0] } }, { size: b.size * Math.min(1, (b.lasts - (t - b.born)) / 180) }));
""","""      const flown = b.to ? Math.min(k, DUG.up / 1000) : k;
      let p: P3 = [b.at[0] + b.v[0] * flown, b.at[1] + b.v[1] * flown - (b.falls * flown * flown) / 2, b.at[2] + b.v[2] * flown];
      let size = b.size * Math.min(1, (b.lasts - (t - b.born)) / 180);
      if (b.to) {
        const go = Math.max(0, (k * 1000 - DUG.up) / DUG.home) ** 2;
        p = mix(p, b.to, go);
        size = b.size * (1 - 0.55 * go);
      }
      stirs.items.push(...b.fig.items(p, b.spin * k * 3, { root: { r: [b.spin * k * 2, 0, 0] } }, { size }));
""")
open(p,'w').write(s)
p='World.tsx'; s=open(p).read()
r("import { Stage } from './scene/stage';","import { Stage, inPurse } from './scene/stage';")
r("""function useHappenings(stage: Stage | null, places: Places) {
  const { table }""","""function useHappenings(stage: Stage | null, places: Places, own: RefObject<HTMLDivElement>) {
  const { table }""")
r("useHappenings(stage, places);\n  const felt","useHappenings(stage, places, own);\n  const felt")
r("""  useEffect(() => {
    if (!stage || !step || (step.kind !== 'mine' && step.kind !== 'work')) return;
    const who = step.by ?? 'you';
    const mob = step.kind === 'work' && step.source ? step.source : null;
    const side = step.board[who];
    const lane = step.board.lanes.findIndex((l) => l.name === (mob ? step.board.cards[mob]?.lane : side.stands));
    if (lane < 0) return;
    const gives = step.board.lanes[lane][who].gives;
    stage.dig(mob ?? side.id, places.node(who, lane), STUFFS.flatMap((s) => Array.from({ length: gives[s] ?? 0 }, () => s)));
    // once for each step
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, step?.n]);
""","""  const digs = (beat?.kind === 'gain' ? coming : step?.by === 'you' ? step : null) ?? null; // theirs is told in a beat, yours is there at once
  useEffect(() => {
    if (!stage || !digs || (digs.kind !== 'mine' && digs.kind !== 'work')) return;
    const who = digs.by ?? 'you';
    const mob = digs.kind === 'work' && digs.source ? digs.source : null;
    const side = digs.board[who];
    const lane = digs.board.lanes.findIndex((l) => l.name === (mob ? digs.board.cards[mob]?.lane : side.stands));
    if (lane < 0) return;
    const gives = digs.board.lanes[lane][who].gives;
    const stuffs = STUFFS.flatMap((s) => Array.from({ length: gives[s] ?? 0 }, () => s));
    const home = own.current!.getBoundingClientRect();
    const niche = (stuff: string) => own.current!.querySelector<HTMLElement>(`.mc-purse[data-who=${who}] .mc-niche[data-of=${stuff}]`);
    stage.dig(mob ?? side.id, places.node(who, lane), stuffs, (stuff) => {
      const at = niche(stuff)?.getBoundingClientRect();
      return at?.width ? [at.left + at.width / 2 - home.left, at.top + at.height / 2 - home.top] : null;
    });
    if (!still()) stuffs.slice(0, 8).forEach((stuff, i) => niche(stuff)?.animate?.([{ scale: '1' }, { scale: '1.22', offset: 0.3 }, { scale: '1' }], { duration: 200, delay: inPurse(i) - 30, easing: 'ease-out' }));
    // once for each step
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, digs?.n]);
""")
r("""<span key={s} className="mc-niche">""","""<span key={s} className="mc-niche" data-of={s}>""")
open(p,'w').write(s)
