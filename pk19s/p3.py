R='~/wt/pokemon/'
def sub(p,*pairs):
    s=open(R+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(R+p,'w').write(s)
sub('src/table/games/pokemon.py',
('''def only_asks(g: Game, me: int, i: int) -> bool:''','''# Abilities that cost nothing and only bring something out of the deck: what there is to choose is asked next.
FINDS = frozenset({"Recon Directive", "Quick Search", "Boom Boom Groove", "Shivery Chill", "Tandem Unit"})


def only_asks(g: Game, me: int, i: int) -> bool:'''),
('''        if whose == me == g.mover and ability is not None and ability.takes is not None:''','''        if whose == me and ability is not None and ability.name in FINDS:
            cards[m.id]["ability_finds"] = True
        if whose == me == g.mover and ability is not None and ability.takes is not None:'''),
)
G='frontend/src/table/games/pokemon/'
sub(G+'index.tsx',
("  atOnce: (move, { ask, phase }, touch) => !touch && phase !== 'setup' && ask?.final?.includes(move.id.split('|')[1]) === false,",
 "  // Of two that lie open in the tray (Recon Directive) a finger has seen both.\n  atOnce: (move, { ask, phase }, touch) => phase !== 'setup' && ask?.final?.includes(move.id.split('|')[1]) === false && (!touch || (ask.where === 'deck' && ask.options.length < 3)),"),
)
sub(G+'Mon.tsx',
("        } else if (!pointed) point();\n        else if (performance.now()","        } else if (!pointed && (f.touch || !finds)) point();\n        else if (!pointed || performance.now()"),
("function AbilityPlate({ move, by, label, says, children, ...state }: { move: Move; by: string; label: string; says: string; children: ReactNode; className: string }) {",
 "function AbilityPlate({ move, by, label, says, finds, children, ...state }: { move: Move; by: string; label: string; says: string; finds?: boolean; children: ReactNode; className: string }) {"),
(" * shows, and the big button uses it, or a second press here."," * shows, and the big button uses it, or a second press here. One that only `finds` something is used by the first click: a mouse has read it."),
("      : <AbilityPlate move={move} by={id} label={label} says={says} {...state}>","      : <AbilityPlate move={move} by={id} label={label} says={says} finds={card.ability_finds} {...state}>"),
("      <span ref={active ? bind(`thing:${source}`) : undefined} {...state} data-can={move && !move.why_not ? 'use' : undefined}",
 "      <span ref={active ? bind(`thing:${source}`) : undefined} {...state} data-can={move && !move.why_not ? 'use' : undefined}\n        onClick={(e) => (e.nativeEvent as PointerEvent).pointerType === 'mouse' && card.ability_finds && move && !move.why_not && !hold?.picked.length && table.yours && make(move)}"),
("  const { table, hold, bind, again } = usePlay<PokemonBoard>(), told","  const { table, hold, bind, again, make } = usePlay<PokemonBoard>(), told"),
)
s=open(R+G+'types.ts').read(); i=s.index('ability_silenced'); print(s[i-400:i+100])
s=open(R+G+'Mon.tsx').read(); i=s.index('onClick={(e) => (e.nativeEvent'); print(s[i-300:i+900])
