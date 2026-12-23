def sub(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert a in s, (p, a[:80])
        s=s.replace(a,b,1)
    open(p,'w').write(s)
sub('Board.tsx',
("import { Corridor, HallLight } from './Corridor';","import { usePaintings } from './ahead';\nimport { Corridor, HallLight } from './Corridor';\nimport { warmGreat } from './curtain';"),
("import { Reveal, Spread, usePaintings } from './Reveal';","import { Reveal, Spread, greatPower } from './Reveal';"),
("import { useCallback, useLayoutEffect,","import { useCallback, useEffect, useLayoutEffect,"),
("veil = useLeaving(reveal, 260);","veil = useLeaving(reveal, 470);"),
("  usePaintings(table.steps);\n","""  usePaintings(table.steps);
  const hangs = run && !run.office ? board.cells[placeNumber(run.place) - 1]?.heat : undefined, at = run ? placeNumber(run.place) + 1 : 0;
  useEffect(() => { // the great curtain is painted while they are still at the doors
    if (hangs !== undefined) warmGreat(s, greatPower(hangs), at);
  }, [hangs, at, s]);
"""),
("shown={veil.shown} gone={veil.gone} />}","shown={veil.shown} gone={veil.gone} s={s} inside={board.run !== null} />}"),
)
sub('Corridor.tsx',
("import { useCarry } from './useCarry';","import { useCarry } from './useCarry';\nimport { SLAM_MS, givesTo, part, shake } from './tempo';\nimport { FRONT_ROOM } from './ahead';\nimport { say } from '../../audio';\nimport { still } from '../../kit/motion';"),
("""  const first = useRef(open), slam = first.current && !open;
  return (""","""  const first = useRef(open), slam = first.current && !open, own = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!slam) return;
    say('slam-door', { after: still() ? 0 : SLAM_MS / 1000 });
    shake(own.current, 0.9, SLAM_MS);
  }, [slam]);
  return ("""),
("""<div className="scp-leaves" data-open""","""<div ref={own} className="scp-leaves" data-open"""),
("""        </div>
      ))}
    </div>
  );
}

function Figure""","""        </div>
      ))}
      {slam && <i className="scp-sparks" aria-hidden>{SPARKS.map(([x, y, a], i) => <i key={i} style={{ '--x': x, '--y': y, '--a': `${a}deg`, '--i': i } as CSSProperties} />)}</i>}
    </div>
  );
}
/** Where they fly from the seam, how high on it, and which way. */
const SPARKS = [[-1, 18, -150], [1, 24, -35], [-1, 41, 170], [1, 47, 12], [-1, 63, -165], [1, 70, -20], [1, 82, 30], [-1, 88, 150]];

/** What was paid or lost, in chalk beside the number, for as long as it takes to see it. */
function Lost({ of, coin }: { of: number; coin?: boolean }) {
  const was = useRef(of), [gone, setGone] = useState<{ n: number; key: number } | null>(null);
  useEffect(() => {
    const n = of - was.current;
    was.current = of;
    if (!n) return;
    setGone((g) => ({ n, key: (g?.key ?? 0) + 1 }));
  }, [of]);
  return gone && <b key={gone.key} className="scp-lost" data-more={gone.n > 0 ? '' : undefined} data-coin={coin ? '' : undefined} aria-hidden>{gone.n > 0 ? '+' : '−'}{Math.abs(gone.n)}</b>;
}

function Figure"""),
("""<Painting art="scp/core/red-team-the-veil.png" width={700} />""","""<Painting art={FRONT_ROOM} width={700} />"""),
("""  const state = last ? 'last' : shut ? 'shut' : 'open';
  return (
    <div className="scp-scene\"""","""  const state = last ? 'last' : shut ? 'shut' : 'open';
  const k = beat && act ? part(table.beatMs, 'blow') : 1, [gives] = givesTo(act);
  return (
    <div className="scp-scene\""""),
("""data-act={act} data-door={door?.door ?? undefined}>""","""data-act={act} data-door={door?.door ?? undefined} style={{ '--k': k, '--gives': `${gives * k}ms` } as CSSProperties}>"""),
("""{act && <Blow act={act} />}""","""{act && <Blow act={act} way={beat!.kind as 'break' | 'way'} door={door?.door} strength={door?.strength ?? 4} k={k} />}"""),
("""floats={false} label="The thieves' money" />""","""floats={false} label="The thieves' money" /><Lost of={board[thieves].money} coin />"""),
("""floats={false} label="The thieves' cards" />""","""floats={false} label="The thieves' cards" /><Lost of={board[thieves].hand_size} />"""),
("""floats={false} label="The guards' money" />""","""floats={false} label="The guards' money" /><Lost of={board[guards].money} coin />"""),
)
sub('Screens.tsx',
("import { personOf } from './Face';","import { personOf } from './Face';\nimport { useHouseAhead } from './ahead';"),
("export function DoorPicture() {\n","export function DoorPicture() {\n  useHouseAhead();\n"),
)
sub('Reveal.test.tsx') if False else None
sub('words.ts',
("    kind: 'reveal', shows: card, outcome, sound:","    kind: 'reveal', shows: card, outcome, lasts: 2.6, sound:"),
("        kind: 'reveal', shows: b.card as string, outcome: 'locked', sound: 'block',","        kind: 'reveal', shows: b.card as string, outcome: 'locked', lasts: 2.6, sound: 'block',"),
)
