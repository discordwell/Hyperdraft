d='~/wt/pokemon/frontend/src/table/games/pokemon/'
def sub(p,*pairs):
    s=open(d+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(d+p,'w').write(s)
sub('beat.ts',("b.kind === 'counters' && b.by ? VOLLEY :","b.kind === 'counters' && b.by ? (board.ask?.lay?.each ? VOLLEY : 0.4) :"),
("and each damage counter of yours: they leave together","and each damage counter that you have laid out: they leave together"))
sub('types.ts',("    | 'first' | 'look' | 'find' | 'recover' | 'discard' | 'draw' | 'prize' | 'mulligan' | 'nothing';","    | 'first' | 'look' | 'find' | 'recover' | 'discard' | 'draw' | 'prize' | 'mulligan' | 'nothing' | 'volley';"),
("  /** Of a strike: the attack's name, and all it hits. */\n  name?: string;\n  at?: string[];","  /** Of a strike: the attack's name, and all it hits. Of a volley (the page's own: damage counters that you have laid out, as they leave): whom, and what each gets. */\n  name?: string;\n  at?: string[];\n  ns?: number[];"))
