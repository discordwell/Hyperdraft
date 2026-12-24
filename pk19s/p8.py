d='~/wt/pokemon/frontend/src/table/games/pokemon/'
def sub(p,*pairs):
    s=open(d+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(d+p,'w').write(s)
sub('Fx.tsx',
("  const { table } = usePlay<PokemonBoard>();\n  const { coming, beat, beats, beatMs, shows, step, steps, lookingBack, pace = COMMON_MS } = table;",
 "  const { table, board, laid, laying } = usePlay<PokemonBoard>();\n  const { coming, beat, beats, beatMs, shows, step, steps, lookingBack, pace = COMMON_MS } = table;"),
("  useLayoutEffect(() => {\n    if (!coming || !beat) return;\n    const key = `${coming.n}.${beats.length}`;",
 """  // Damage counters that you have laid out leave together, as you say so. The rules take them one by one, and each Hit Point goes with its own.
  const leaves = !!laying?.going && !!board.ask?.lay?.each, left = useRef(0);
  useLayoutEffect(() => {
    if (!leaves) return;
    left.current = [...laid.values()].reduce((sum, n) => sum + n, 0);
    const key = `volley ${step?.n}`, by = board.you.active ?? undefined;
    setOn((was) => [...was, { key, beat: { kind: 'volley', by, at: [...laid.keys()], ns: [...laid.values()].map((n) => 10 * n) }, ms: VOLLEY_MS }]);
    const timer = setTimeout(() => { timers.current.delete(timer); setOn((was) => was.filter((x) => x.key !== key)); }, LASTS);
    timers.current.add(timer);
  }, [leaves]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!coming || !beat) return;
    if (beat.kind === 'counters' && beat.by && left.current > 0) { left.current--; return; }
    const key = `${coming.n}.${beats.length}`;"""),
("    case 'poison': case 'burn': case 'recoil':","    case 'volley': return <><Struck beat={beat} strike={HAUNT} ms={ms} />{beat.at!.map((id, i) => <Said key={id} on={id} words={`−${beat.ns![i]}`} way=\"hurt\" type=\"Psychic\" />)}</>;\n    case 'poison': case 'burn': case 'recoil':"),
("const WARD_MS = 1100;","const VOLLEY_MS = 340; // all six of Phantom Dive in the air\nconst WARD_MS = 1100;"),
)
sub('beat.ts',("and one damage counter of several that you have laid out: the next leaves while it flies. */\nconst KNOWN = 0.5, VOLLEY = 0.12;","and each damage counter of yours: they leave together (`volley` in Fx.tsx). */\nconst KNOWN = 0.5, VOLLEY = 0.05;"))
s=open(d+'types.ts').read(); i=s.index("kind: 'strike' | 'flip'"); print(s[i-200:i+1500])
