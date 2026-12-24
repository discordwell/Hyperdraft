def sub(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)
d='~/wt/pokemon/frontend/src/table/games/pokemon/'
sub(d+'Hand.tsx',
("interface Heap { id: string; n: number; ghost: boolean; picked: boolean; card: Card | undefined }","interface Heap { id: string; n: number; ghost: boolean; card: Card | undefined }"),
("preview, laid, table: { moves, step: last } }","preview, table: { moves, step: last, lookingBack } }"),
('''  const shown = zone('you.hand');
''','''  const all = zone('you.hand'), { ask } = board;
  const asked = ask?.where === 'hand' && inTray(board) && !lookingBack ? ask.options.map((id) => card(id)?.name) : null;
  const shown = asked ? all.filter((s) => !asked.includes(card(s.id)?.name)) : all; // those lie in the tray
'''),
('''    const chosen = new Set([...board.ask?.picked ?? [], ...laid.keys()]);
''',''),
('''      const picked = chosen.has(s.id);
''',''),
("${s.ghost ? '+' : ''}${picked ? '*' : ''}`","${s.ghost ? '+' : ''}`"),
("n: 1, ghost: s.ghost, picked, card:","n: 1, ghost: s.ghost, card:"),
("n: drawn, ghost: true, picked: false, card:","n: drawn, ghost: true, card:"),
("  }, [shown, card, moves, board.ask, preview, laid]);","  }, [shown, card, moves, preview]);"),
(" data-picked={h.picked ? '' : undefined}",""),
('''            {h.picked && <Chosen />}
''',''),
)
sub(d+'Asked.tsx',("    if (ask.lay?.counted) of![ask.options[0]].forEach((id) => lay(id));","    if (ask.lay?.counted) of![ask.options[0]].forEach((id) => !all.has(id) && lay(id));"))
