W='~/wt/h-scp/frontend/src/table/games/scp/'
def sub(f,*pairs):
    s=open(W+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(W+f,'w').write(s)
sub('House.tsx',
("  const { board, table, bind } = usePlay<Scp>(), h = s.house, who = sideOf(board, 'guards'), side = board[who];\n  const rooms",
"""  const { board, table, bind, aimed } = usePlay<Scp>(), h = s.house, who = sideOf(board, 'guards'), side = board[who];
  // Where a card goes that is held over the wall and no free cell: onto the next shelf, or to what is thrown away (2026-12-28: over a full cell only its price was seen).
  const openly = who === 'you' && aimed?.kind === 'play' && aimed.placement === null && !aimed.targets.length ? board.cards[aimed.source ?? '']?.kind : undefined;
  const shelf = openly === 'post' ? h.posts[side.table.length] : undefined;
  const rooms"""),
("      {h.deck && (\n        <div ref={draw","      {shelf && <span className=\"scp-room t-place\" data-aimed=\"\" style={box(shelf)} />}\n      {h.deck && (\n        <div ref={draw"),
("""<div className="scp-room scp-pile" style={box(h.gone)}>""","""<div className={`scp-room scp-pile${openly === 'order' ? ' t-place' : ''}`} data-aimed={openly === 'order' ? '' : undefined} style={box(h.gone)}>"""),
)
