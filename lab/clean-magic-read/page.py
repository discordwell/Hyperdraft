B='magic/board.test.tsx'; F='magic/fight.test.ts'; L='games/mtg/layout.test.ts'; M='games/mtg/table.test.tsx'; D='games/draft/draft.test.tsx'; PT='magic/told.test.ts'
p='frontend/src/table/'
FAULTS=[
 ("22 cloth edge never ends",p+'games/mtg/cloth/ground.ts',"if (plan.border) edge","if (plan.border !== null) edge",M),
 ("22 thirteen in a line",p+'magic/ranks.ts',None,None,F),
 ("23 the line lies in the board",p+'magic/board.tsx',"{frame && createPortal(of.targets.filter((t) => t !== from).map((t) => <Arrow key={`${of.id}${t}`} from={from} to={t} good={of.by === 'you'} />), frame)}","{frame && of.targets.filter((t) => t !== from).map((t) => <Arrow key={`${of.id}${t}`} from={from} to={t} good={of.by === 'you'} />)}",B),
 ("23 graveyards in one row",p+'magic/fit.ts',"lines = groups.reduce((sum, n) => sum + Math.ceil(n / across), 0)","lines = 1",L),
 ("23 second tap takes a card",p+'games/draft/run/touch.tsx',"!!last && performance.now() - last.at < DEAF_MS &&","!last &&",D),
 ("23 died in the row",p+'magic/Blows.tsx',None,None,B),
 ("24 Warp has no place",p+'magic/board.tsx',"const shown = source !== null && names.length > 0","const shown = !source && names.length > 0",B),
 ("24 own burn asks nothing",p+'magic/rules.ts',"/\\bdestroy target/, ","",PT),
 ("23 the life falls before the blow",p+'magic/board.tsx','label="Life" held late={felt}','label="Life" held late={0}',B),
]
FAULTS=[f for f in FAULTS if f[2]]
