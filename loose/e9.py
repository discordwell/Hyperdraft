def edit(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('Hand.tsx',[("export function Hand({ deals }: { deals: boolean }) {","export function Hand({ deals = false }: { deals?: boolean }) {")])
edit('Board.tsx',[("""  const [begins] = useState(() => !deal && table.steps.filter((s) => s.by === 'you').length < 2); // a lesson: its first move is made before the board is seen
""","""  const first = table.steps.filter((s) => s.by === 'you').length < 2, [begins] = useState(!deal && first); // a lesson: its first move is made before the board is seen
"""),("<Hand deals={begins} />","<Hand deals={begins && first} />")])
