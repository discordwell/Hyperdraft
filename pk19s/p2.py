d='~/wt/pokemon/frontend/src/table/'
def sub(p,*pairs):
    s=open(d+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(d+p,'w').write(s)
sub('pace.ts',("  const nameOf = (i: number): string | undefined => {\n    const board = steps[i - 1].board, id = cardOf(steps[i], board);\n    return id === null ? undefined : (steps[i].board.cards[id] ?? board.cards[id])?.name;\n  };",
"  const nameOf = (i: number): string | null => {\n    const board = steps[i - 1].board, id = cardOf(steps[i], board), card = id === null ? undefined : steps[i].board.cards[id] ?? board.cards[id];\n    return card?.name ? `${steps[i].kind} ${card.name}` : null;\n  };"))
sub('module.ts',("   * Default: as it came, if it has something the frame can draw. */\n  beat?:","   * Default: as it came, if it has something the frame can draw. `met`: how often its side has used or played the same card before in this match. */\n  beat?:"))
