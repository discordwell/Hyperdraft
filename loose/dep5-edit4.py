p='beats.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""const ANSWERS = 2;
""","""const ANSWERS = 2;
/** What the one that has stepped in takes is seen for so long, while its own shot runs back. */
const RUNS_BACK = 1.65;
""")
r("""      return { kind, to: id, n: Math.abs(n), good: kind === 'mend', set,""","""      const back = step.by === 'foe' && step.beats.some((b) => b.kind === 'guard' && b.source === id);
      return { kind, to: id, n: Math.abs(n), good: kind === 'mend', set, ...(back ? { lasts: RUNS_BACK } : {}),""")
open(p,'w').write(s)
p='Board.tsx'; s=open(p).read()
r("""  const lens = useLens(root);
  const focus = ((): Set<string> | null => {
""","""  /** Who might step in front of my shot, for all I know: they are in the light with it until somebody has decided, whether one of them can or not. */
  const inWay = useRef<{ from: string; to: string; ids: string[] } | null>(null);
  if (beat?.kind === 'fire') inWay.current = { from: beat.from!, to: beat.to!, ids: beat.stirs ?? [] };
  const stirs = inWay.current && (beat?.kind === 'fire' || (shot?.from === inWay.current.from && shot.to === inWay.current.to)) ? inWay.current.ids : [];

  const lens = useLens(root);
  const focus = ((): Set<string> | null => {
""")
r("""    if (beat?.from && beat.to) return new Set([beat.from, beat.to, ...(board.shot ? [board.shot.from, board.shot.to] : [])]);
    if (shot) return new Set([shot.from, shot.to, ...guards]);
""","""    if (beat?.from && beat.to) return new Set([beat.from, beat.to, ...stirs, ...(board.shot ? [board.shot.from, board.shot.to] : [])]);
    if (shot) return new Set([shot.from, shot.to, ...guards, ...stirs]);
""")
r("if (beat.kind === 'fire') s.fire(beat.from!, beat.to!);","if (beat.kind === 'fire') s.fire(beat.from!, beat.to!, beat.stirs);")
r("""  useLayoutEffect(() => {
    const s = stage.current!;
    s.start();
""","""  // Whoever fires winds up while that is on its way: mine as soon as I let go, theirs while it is said.
  const winds = held?.sent && held.can.fire && held.target ? held.id : table.coming?.kind === 'fire' && !table.beats.length ? table.coming.source ?? table.coming.beats[0]?.source ?? null : null;
  useLayoutEffect(() => {
    if (winds !== null) stage.current?.opens(winds);
  }, [winds]);
  useLayoutEffect(() => {
    const s = stage.current!;
    s.start();
""")
open(p,'w').write(s)
