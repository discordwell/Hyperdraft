def edit(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('Trader.tsx',[("""  const scale = Math.min(spot.scale * (1 + 0.035 * Math.min(8, debt)), spot.most / s.h);""","""  const scale = Math.min(spot.scale * (1 + 0.035 * Math.min(8, debt)), spot.most / s.h, phone ? 2 * (Math.min(spot.x, lay.W - spot.x) - 3 * u) / s.w : Infinity); // on a phone it never swells past the edge""")])
edit('Board.tsx',[("""    const zone = play.zone(`${who}.floor`);
""","""    const zone = play.zone(`${who}.floor`).filter((c) => !out || !stood.current.size || stood.current.has(c.id)); // nobody comes after the last blow
"""),("""  const wasOver = useRef(!!table.over);
""","""  const wasOver = useRef(!!table.over), out = board.you.capital <= 0 || board.foe.capital <= 0;
""")])
