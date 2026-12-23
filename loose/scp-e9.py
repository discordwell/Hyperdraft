def sub(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert a in s, (p, a[:80])
        s=s.replace(a,b,1)
    open(p,'w').write(s)
sub('lamps.ts',
("  flame?: { x: number; y: number } | null;\n}","  flame?: { x: number; y: number } | null;\n  /** Who has won, once it is over: the house goes dark behind the thieves, or every lamp of it burns for the guards. */\n  won?: 'thieves' | 'guards' | null;\n}"),
("  const day = mood.flame ? 0.5 : mine === thieves ? 0.74 : 0.9;","  const day = mood.won ? (mood.won === 'thieves' ? 0.2 : 1.06) : mood.flame ? 0.5 : mine === thieves ? 0.74 : 0.9;"),
("  const doors: [number, number][] = places","  if (mood.won === 'thieves') lamps[2] = lamps[3] = [0.9, 0.12, 0.16]; // only the alarm is left\n  const doors: [number, number][] = places"),
("shift: board.active };","shift: mood.won ?? board.active };"),
)
sub('House.tsx',
("  const play = usePlay<Scp>(), { board, preview } = play;","  const play = usePlay<Scp>(), { board, preview, table } = play, won = table.over && table.over.won !== null && !table.lookingBack ? board[table.over.won ? 'you' : 'foe'].side : null;"),
("houseLights(board, { heat, flame })","houseLights(board, { heat, flame, won })"),
)
sub('scp.css',
("/* ---- a card */","""/* whoever steps into the drain is seen in the water */
.scp-person::before, .scp-person::after { content: ''; position: absolute; left: 50%; bottom: calc(-7 * var(--u)); width: 96%; height: calc(22 * var(--u)); margin-left: -48%; border: calc(2 * var(--u)) solid rgb(226 250 244 / .8); border-radius: 50%; opacity: 0; pointer-events: none; animation: scp-ripple .95s .12s cubic-bezier(.1, .6, .4, 1); }
.scp-person::after { animation-delay: .3s; }
@keyframes scp-ripple { 0% { opacity: 0; transform: scale(.2); } 18% { opacity: .9; } 100% { opacity: 0; transform: scale(1.7, 1.9); } }

/* ---- a card */"""),
)
