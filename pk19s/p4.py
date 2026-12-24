R='~/wt/pokemon/frontend/src/table/games/pokemon/'
def sub(p,*pairs):
    s=open(R+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(R+p,'w').write(s)
sub('Mon.tsx',
("\n        onClick={(e) => (e.nativeEvent as PointerEvent).pointerType === 'mouse' && card.ability_finds && move && !move.why_not && !hold?.picked.length && table.yours && make(move)} {...(active",
 "\n        onPointerDown={() => { bare.current = !hold; }} onClick={(e) => bare.current && card.ability_finds && move && !move.why_not && (e.nativeEvent as PointerEvent).pointerType === 'mouse' && make(move)} {...(active"),
("again, make } = usePlay<PokemonBoard>(), told = useTold(id);\n  const source = active ?","again, make } = usePlay<PokemonBoard>(), told = useTold(id), bare = useRef(false); // nothing was held as it was pressed\n  const source = active ?"),
)
sub('types.ts',("  /** Who takes its Ability away. */","  /** Yours, and its Ability costs nothing and only finds something: one click on it, and one sees what there is. */\n  ability_finds?: boolean;\n  /** Who takes its Ability away. */"))
