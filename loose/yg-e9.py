def sub(p, pairs):
    t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(p,a[:60],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
sub('Field.tsx',[
("/** How heavy it comes down,","/** The one that last hung over its hollow. The answer to a move may take it away for a moment before it lies there: it is still the same stone. */\nconst hung = { id: '', at: 0, fell: true };\nconst wasHung = (id: string) => hung.id === id && performance.now() - hung.at < 1500;\n\n/** How heavy it comes down,"),
("[mine, setMine] = useState(false);","[mine, setMine] = useState(() => !ghost && wasHung(id));"),
("    if (over || held) setMine(true);\n","    if (over || held) setMine(true);\n    if (over) Object.assign(hung, { id, fell: false });\n    const drops = !over && (hangs.current.length > 0 || (!ghost && !hung.fell && wasHung(id)));\n"),
("    } else if (hangs.current.length) {","    } else if (drops) {\n      hung.fell = true;"),
("  const theirs = table.coming?.by === 'foe';","  useLayoutEffect(() => {\n    if (ghost) hung.at = performance.now();\n  });\n  const theirs = table.coming?.by === 'foe';"),
])
