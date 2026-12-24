d='~/wt/pokemon/frontend/src/table/'
def sub(p,*pairs):
    s=open(d+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(d+p,'w').write(s)
sub('pace.ts',
("/** How often the same thing has been used before in this turn","/** The card with this id; one that acts with a part of itself (\"c19:ability\") is that card. */\nconst cardFor = (board: Board, id: string) => board.cards[id] ?? board.cards[id.split(':')[0]];\n\n/** How often the same thing has been used before in this turn"),
("    const { source, kind } = steps[i], card = source === null ? undefined : steps[i - 1].board.cards[source];\n    return card?.name && USES.test(kind) && !UNSEEN.test(zonesOf(steps[i - 1].board).get(source!) ?? 'hand')",
 "    const { source, kind } = steps[i], board = steps[i - 1].board, card = source === null ? undefined : cardFor(board, source);\n    return card?.name && USES.test(kind) && !UNSEEN.test(zonesOf(board).get(source!.split(':')[0]) ?? 'hand')"),
("card = id === null ? undefined : steps[i].board.cards[id] ?? board.cards[id];","card = id === null ? undefined : cardFor(steps[i].board, id) ?? cardFor(board, id);"),
)
sub('games/pokemon/beat.ts',
("export function beat(raw: Record<string, unknown>, board: PokemonBoard, step?: Pick<Step, 'kind' | 'beats'> & { by?: Step['by'] }): Beat | null {",
 "export function beat(raw: Record<string, unknown>, board: PokemonBoard, step?: Pick<Step, 'kind' | 'beats'> & { by?: Step['by'] }, met = 0): Beat | null {"),
("  const strike = b.kind === 'strike' ? strikeOf(b.name, b.type).lasts : 0;","  const strike = b.kind === 'strike' ? strikeOf(b.name, b.type).lasts * (step?.by === 'you' && step.kind === 'ability' && met > 1 ? KNOWN : 1) : 0;"),
("b.kind === 'counters' && b.by ? 0.4 :","b.kind === 'counters' && b.by ? VOLLEY :"),
("/** The step's own line names","/** An Ability of yours from the third time on in a match (theirs: `USED` in pace.ts), and one damage counter of several that you have laid out: the next leaves while it flies. */\nconst KNOWN = 0.5, VOLLEY = 0.12;\n\n/** The step's own line names"),
)
sub('games/pokemon/index.tsx',
("  // What their card or Ability asks them is one deed with it. Your blow has its time all the same.\n  goesOn: (step, last) => (step.by === 'foe' && last.by === 'foe' && /^(pick|part|stop)$/.test(step.kind) && /^(play|ability|stadium|pick|part)$/.test(last.kind) ? true : undefined),",
 "  // What their card or Ability asks them is one deed with it, and so is one Ability used again and again (Psychic Embrace). Your blow has its time all the same.\n  goesOn: (step, last) => (step.by === 'foe' && last.by === 'foe' && ((/^(pick|part|stop)$/.test(step.kind) && /^(play|ability|stadium|pick|part)$/.test(last.kind)) || (step.kind === 'ability' && last.kind === 'ability' && step.source === last.source)) ? true : undefined),"),
)
