W='~/wt/h-scp/frontend/src/table/games/scp/'
def sub(f,*pairs):
    s=open(W+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(W+f,'w').write(s)
sub('House.tsx',
("  const shelf = openly === 'post' ? h.posts[side.table.length] : undefined;\n","  const goes = openly === 'post' ? h.posts[side.table.length] : openly === 'order' ? h.gone : undefined;\n"),
("      {shelf && <span className=\"scp-room t-place\" data-aimed=\"\" style={box(shelf)} />}\n",""),
("""<div className={`scp-room scp-pile${openly === 'order' ? ' t-place' : ''}`} data-aimed={openly === 'order' ? '' : undefined} style={box(h.gone)}>""","""<div className="scp-room scp-pile" style={box(h.gone)}>"""),
("      {s.phone && <span className=\"scp-vault-n","      {goes && <span className=\"scp-goes\" style={box(goes)} aria-hidden />}\n      {s.phone && <span className=\"scp-vault-n"),
)
sub('scp.css',(".scp-label { display: flex;",".scp-goes { position: absolute; z-index: 2; pointer-events: none; border-radius: 3px; box-shadow: 0 0 0 4px var(--t-aim), 0 0 26px color-mix(in srgb, var(--t-aim) 60%, transparent); animation: t-answers .2s cubic-bezier(.2, .8, .3, 1); }\n.scp-label { display: flex;"))
