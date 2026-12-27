import os,re
B=os.path.expanduser('~/wt/cats/')
def edit(f,pairs):
    t=open(B+f).read()
    for a,b in pairs:
        assert t.count(a)>=1,(f,a[:80]); t=t.replace(a,b)
    open(B+f,'w').write(t)
G='frontend/src/table/games/cats/'
edit(G+'Board.tsx',[
("<Sill at={at} board={board} over={over} bout={bout} />","<Sill at={at} board={board} over={over} bout={bout} stands={new Set(spots.flatMap((s) => (s.where === 'sill' ? [s.id] : [])))} />"),
("function Sill({ at, board, over, bout }: { at: Layout; board: CatsBoard; over: PlaceName | null; bout: CatBeat | null }) {","function Sill({ at, board, over, bout, stands }: { at: Layout; board: CatsBoard; over: PlaceName | null; bout: CatBeat | null; stands: Set<string> }) {"),
("(['foe', 'you'] as const).map((who) => <Words key={who}","(['foe', 'you'] as const).filter((who) => { const id = who === trick.by ? trick.lead : trick.answer; return id == null || stands.has(id); }).map((who) => <Words key={who}"),
])
