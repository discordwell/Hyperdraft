def sub(p, pairs):
    t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(p,a[:60],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
sub('Turns.tsx',[
("""  const { board, table } = usePlay<DuelBoard>(), court = useCourt(), who = board.active, was = useRef(who), own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const light = own.current, here = light?.parentElement;
    if (was.current === who) return;
    was.current = who;
    if (!light || !here || table.lookingBack || table.over || still() || typeof light.animate !== 'function') return;
""","""  const { board, table } = usePlay<DuelBoard>(), court = useCourt(), lost = fallen(board, table.over), who = lost ? other(lost) : board.active, was = useRef({ who, lost }), own = useRef<HTMLDivElement>(null);
  const shines = (after: number) => {
    const light = own.current, here = light?.parentElement;
    if (!light || !here || still() || typeof light.animate !== 'function') return;
"""),
("{ duration: SWEEPS, easing: 'cubic-bezier(.3, .2, .5, 1)' });","{ duration: SWEEPS, delay: after, easing: 'cubic-bezier(.3, .2, .5, 1)' });"),
("const at = FIRST + i * EACH;","const at = after + FIRST + i * EACH;"),
("""    });
  }, [who]); // eslint-disable-line""","""    });
  };
  useLayoutEffect(() => {
    const before = was.current;
    was.current = { who, lost };
    if (table.lookingBack || (before.who === who && before.lost === lost)) return;
    if (lost) shines(ENDS);
    else if (!table.over) shines(0);
  }, [who, lost]); // eslint-disable-line"""),
("const SWEEPS = 640, FIRST = 170, EACH = 75;","const SWEEPS = 640, FIRST = 170, EACH = 75;\n/** At the end it goes over the side that stands, this long after the other has begun to break. */\nconst ENDS = 520;"),
("import type { DuelBoard } from './types';","import { fallen } from './Ruin';\nimport { other, type DuelBoard } from './types';"),
("/** A turn begins: the light goes","/** A turn begins, or the match is won: the light goes"),
])
sub('Ruin.tsx',[
("const FIRST = 300, ALL_WITHIN = 900, TOLD = 2000;","const FIRST = 300, ALL_WITHIN = 900, EACH = 150, TOLD = 1250;"),
("  return last && !still() && fallen(last, true) ? TOLD : PLAIN;","  const who = last && !still() ? fallen(last, true) : null;\n  return who ? TOLD + Math.min(ALL_WITHIN, EACH * [...last!.board_of(who)].length) : PLAIN;"),
("Math.min(150, ALL_WITHIN / Math.max(1, blocks.length))","Math.min(EACH, ALL_WITHIN / Math.max(1, blocks.length))"),
])
t=open('Ruin.tsx').read()
t=t.replace("EACH * [...last!.board_of(who)].length)","EACH * [...last![who].monsters, ...last![who].backs].filter(Boolean).length)")
open('Ruin.tsx','w').write(t)
