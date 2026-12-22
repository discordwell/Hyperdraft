def edit(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
F='frontend/src/table/games/mtg/'
edit(F+'Board.tsx',('''        return (
          <Thing key={k.id} id={k.id} ghost={k.ghost} className="ty-shield" data-tapped={c?.tapped ? '' : undefined} style={{ width: u(size), height: u(size), transform: `translate(${u(at.x)}, ${u(at.y)})` }}>
            {c?.art && <Painting art={drawn(c.art)} width={160} />}
            {k.ids.length > 1 ? <span className="ty-count">×{k.ids.length}</span> : !!marks && <span className="ty-marks">{marks}</span>}
          </Thing>
        );
''','''        // Those of a kind lie under the first, each to be touched there: a move of one the board does not show is asked for in words.
        return [...k.ids].reverse().map((id) => (
          <Thing key={id} id={id} ghost={k.ghost} className="ty-shield" data-tapped={c?.tapped ? '' : undefined} style={{ width: u(size), height: u(size), transform: `translate(${u(at.x)}, ${u(at.y)})` }}>
            {c?.art && <Painting art={drawn(c.art)} width={160} />}
            {id === k.id && (k.ids.length > 1 ? <span className="ty-count">×{k.ids.length}</span> : !!marks && <span className="ty-marks">{marks}</span>)}
          </Thing>
        ));
'''))
