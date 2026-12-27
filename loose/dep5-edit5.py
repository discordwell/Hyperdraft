def ed(p, rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('scene/way.ts',[
("const STEADY = 0.29;\nconst FAR = 0.52;","const STEADY = 0.36;\nconst FAR = 0.58;"),
("Math.min(0.7, Math.max(0.34, (phone ? 130 : 240) / long))","Math.min(0.75, Math.max(0.42, (phone ? 180 : 330) / long))"),
])
ed('scene/stage.ts',[
("calm: 0.34, from0","calm: 0.42, from0"),
("way: { at: 0, speed: 0.34 },","way: { at: 0, speed: 0.42 },"),
("const OFF: Way = { at: 0, speed: 0.5 };","const OFF: Way = { at: 0, speed: 0.8 };"),
("""  /** Something else than a torpedo is on its way""","""  /** Where it came out of the tube. */
  tube?: XY;
  /** Something else than a torpedo is on its way"""),
("""    s.away = o.as === s.hull;
    s.vx""","""    s.away = o.as === s.hull;
    if (!s.away && !s.card.keys?.includes('Aircraft')) o.tube = { ...o.a };
    s.vx"""),
("o.from && !this.bodies.get(o.from)?.card.keys?.includes('Aircraft') ? o.a : null);","o.tube ? { out: Math.hypot(o.p.x - o.tube.x, o.p.y - o.tube.y), bow: this.bow(o.from) ?? o.tube } : null);"),
("""  /** `tube`: where it comes out; what is still in there is not seen. */
  private fish(g: CanvasRenderingContext2D, p: XY & { an: number }, long: number, tube: XY | null): void {""","""  /** `tube`: how far it has come out of which bow; what is still in there is not seen. */
  private fish(g: CanvasRenderingContext2D, p: XY & { an: number }, long: number, tube: { out: number; bow: XY } | null): void {"""),
("""    if (tube && Math.hypot(p.x - tube.x, p.y - tube.y) < long) {
      g.beginPath();
      g.rect(p.x > tube.x ? tube.x - 6 : tube.x + 6, tube.y - long * 2, p.x > tube.x ? long * 2 : -long * 2, long * 4);
      g.clip();
    }
""","""    if (tube && tube.out < long) {
      const dir = p.x > tube.bow.x ? 1 : -1;
      g.beginPath();
      g.rect(tube.bow.x - dir * 8, tube.bow.y - long * 2, dir * long * 3, long * 4);
      g.clip();
    }
"""),
("""    const back = (m.phone ? 60 : 120) * o.size;
""","""    const back = Math.min((m.phone ? 60 : 120) * o.size, o.tube ? Math.hypot(o.p.x - o.tube.x, o.p.y - o.tube.y) : Infinity);
"""),
])
ed('Board.tsx',[
("""  const then = forecast(play, held, beat);
""","""  const then = forecast(play, held, beat);
  // Another boat has taken it: the one it was meant for is well from there on, whatever was foreseen of it.
  const answer = table.coming?.kind === 'guard' ? table.coming : table.step?.kind === 'guard' ? table.step : null;
  const meant = answer && table.steps[answer.n - 1]?.board.shot?.to;
  const saved = meant && !answer.beats.some((b) => b.kind === 'guard' && b.source === meant) ? meant : null;
  if (saved) then.delete(saved);
"""),
("""quiet={!!focus && !focus.has(b.id)}
          guards=""","""quiet={!!focus && !focus.has(b.id)} saved={b.id === saved}
          guards="""),
("function Boat({ b, m, stage, lie, then, may, quiet, guards,","function Boat({ b, m, stage, lie, then, may, quiet, saved, guards,"),
("""  quiet: boolean;
""","""  quiet: boolean;
  /** Another has taken the torpedo that was meant for it. */
  saved: boolean;
"""),
("data-quiet={quiet ? '' : undefined} data-lensed","data-quiet={quiet ? '' : undefined} data-saved={saved ? '' : undefined} data-lensed"),
])
s=open('depths.css').read()
a=".dp-boat:has(.dp-plate[data-then]) .t-fate { top: 24%; }\n"
assert s.count(a)==1
s=s.replace(a,a+".dp-boat[data-saved] .t-fate { display: none; }\n"); open('depths.css','w').write(s)
