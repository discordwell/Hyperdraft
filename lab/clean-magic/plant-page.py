import subprocess, shutil, os, sys, threading, queue, json
B='magic/board.test.tsx'; T='magic/told.test.ts'; F='magic/fight.test.ts'; L='games/mtg/layout.test.ts'; M='games/mtg/table.test.tsx'; D='games/draft/draft.test.tsx'
MUTS=[
 ('undone cross','magic/countered.tsx',"includes(id) ? 'countered' : undefined","includes(id) ? 'back' : undefined",B),
 ('attack cost came true','magic/board.tsx',"asked: !!board.ask","asked: false",B),
 ('spell that wins no skull','magic/board.tsx',"to !== null && to <= 0 && side.life > 0;","false;",B),
 ('ninja life told twice','magic/board.tsx',"change = whole ? null : preview","change = preview",B),
 ('to combat shown','magic/board.tsx',"(more || m.kind !== 'combat')","true",B),
 ('to combat shown mtg','games/mtg/Board.tsx',"(more || m.kind !== 'combat')","true",B),
 ('pay on the big button','magic/rules.ts',"&& !/(^|: )pay /i.test(yes.label)","",B),
 ('known while asked','magic/known.tsx',".some((id) => asked.has(id)) ? []",".some((id) => !id && asked.has(id)) ? []",B),
 ('known gone','magic/known.tsx',"if (!top.length) return null;","return null;",B),
 ('under gone','magic/under.tsx',"if (!held.length) return null;","return null;",B),
 ('warp no place','magic/board.tsx',"const shown = source !== null && names.length > 0","const shown = !source && names.length > 0",B),
 ('snail of a Vehicle','magic/shape.ts',"[...board.you.creatures, ...board.you.others].includes(id)","board.you.creatures.includes(id)",B),
 ('dying tougher','games/mtg/Figure.tsx',"Math.max(0, c.toughness! - (num(c.damage) ?? 0) + flies)","c.toughness! - (num(c.damage) ?? 0) + flies",B),
 ('walker tougher','games/mtg/Figure.tsx',"Math.max(0, Math.min(says + (air ?? 0), stood.current))","Math.max(0, says + (air ?? 0))",B),
 ('exile is death','magic/board.tsx',"(fate?.kind === 'dies' && !away)","fate?.kind === 'dies'",B),
 ('loose gone','magic/loose.tsx',"if (!bits.length) return null;","return null;",B),
 ('0 power no arrow','magic/board.tsx',"!lane.struck && through !== null &&","!lane.struck && !!through &&",B),
 ('atOnce chance','magic/rules.ts',"!move.chance && ask?.most === 1","ask?.most === 1",B),
 ('atOnce touch','magic/rules.ts',"(!touch || /^Crew\\b/.test(ask.prompt))","true",B),
 ('atOnce never','magic/rules.ts',"active === 'you' && !move.chance","active === 'foe' && !move.chance",B),
 ('ghost numbers','magic/board.tsx',"card = cardAt(play, id, ghost)","card = cardAt(play, id, false)",B),
 ('last told','magic/shape.ts',"    if (!was.result) continue;\n","    if (!was.result) break;\n",F),
 ('last told blockers','magic/shape.ts',"&& l.blockers.every((b) => o.blockers.includes(b))","",F),
 ('ninja instead','magic/shape.ts',"after.has(l.attacker) ? undefined : fresh.shift()","undefined",F),
 ('athome','magic/shape.ts',"ghost: c.ghost || out.has(c.id)","ghost: c.ghost",F),
 ('done fight','magic/shape.ts","',"","",F),
 ('own burn','magic/rules.ts',"/\\bdestroy target/, ","",T),
 ('own: your ground','magic/rules.ts',"[board.you.creatures, board.you.others, board.you.lands].flat().includes(on) ? null : ","",T),
 ('mulligan turn','magic/rules.ts',"board.turn > 0 && board.step !== 'mulligan'","board.turn > 0",T),
 ('beside below','magic/beside.ts',"  if (below) return below;\n","",F),
 ('beside rests','magic/beside.ts',"if (row && foot(row) > hand.top) {","if (row && !foot(row)) {",F),
 ('askedAt','games/mtg/Board.tsx',"hand ? 'above' : 'aside';","'aside';",M),
 ('needle','games/mtg/Needle.tsx',"if (!aimed) return","if (aimed || !aimed) return",M),
 ('mana none','games/mtg/cut.ts',"return dyes.length || (card?.text && !says) ? dyes : ['C'];","return dyes.length ? dyes : ['C'];",M),
 ('edge of no width','games/mtg/cloth/ground.ts',"if (plan.border) edge","if (plan.border !== null) edge",M),
 ('forgotten cloth','games/mtg/unrolls.ts',"FORGOTTEN_MS = 5000","FORGOTTEN_MS = 5000000",M),
 ('pull','games/mtg/flights.ts',"over: 1080","over: 2080",M),
 ('flies in small','games/mtg/layout.ts',"Math.max((row.x1 - row.x0) / 5, ...stood.map(([o, s]) => o.w * s.k))","(row.x1 - row.x0) / 9",L),
 ('crowd never','games/mtg/layout.ts',"return deep(list, row, one.k) ? crowd(list, row) : one.spots;","return one.spots;",L),
 ('all drawn up anew','games/mtg/layout.ts',"if (!was) return anew();","if (!was || was) return anew();",L),
 ('few lands','games/draft/run/Build.tsx',"if (few) for","if (few && !few) for",D),
 ('kept others','games/draft/run/api.ts',"learns ? others.filter((k) => !k.learns) : others.slice(1)","others.slice(1)",D),
 ('deaf','games/draft/run/touch.tsx',"!!last && performance.now() - last.at < DEAF_MS &&","!last &&",D),
 ('deaf pack','games/draft/run/touch.tsx',"if (lay.current !== came) went.current","if (lay.current === null) went.current",D),
 ('stay sign','games/draft/run/touch.tsx',"if (was.kept) pressedLong = true;","",D),
 ('finger first','games/draft/run/touch.tsx',"!does || (was.touch && was.el.clientWidth <= READABLE)","!does",D),
 ('spoils order','games/draft/run/Spoils.tsx',"Number(pays(run.cards[b], lands)) - Number(pays(run.cards[a], lands))","0",D),
]
MUTS+=[
 ('X their hand card before turn','games/mtg/index.tsx',"return PULL.over / PACE_MS -","return 0 * PULL.over -",M),
 ('X parts','games/mtg/index.tsx',"(kind === 'part' ? 350 : 450) / PACE_MS","0",M),
 ('X great','games/mtg/index.tsx',"const most = Math.max(","const most = 0 * Math.max(",M),
 ('X foretold','magic/clock.tsx',"if (fight?.stage !== 'blocked') return","if (fight?.stage) return",B),
 ('X foretold until the end','magic/clock.tsx',"(told.current ||= yours","(told.current = yours",B),
 ('X look back','games/mtg/Board.tsx',"table.ended ? SIDES.filter((who) => table.ended!.won !==","page.over ? SIDES.filter((who) => page.over!.won !==",B),
 ('X life late','magic/board.tsx','label="Life" held late={felt}','label="Life" held late={0}',B),
 ('X life late mtg','games/mtg/Board.tsx','data-late={felt} data-came','data-came',B),
 ('X ghost mtg','games/mtg/Figure.tsx',"card = cardAt(play, id, ghost), air","card = cardAt(play, id, false), air",B),
 ('X said twice','magic/rules.ts',"saysGone: () => true","saysGone: () => false",T),
 ('X tutorial skip','games/draft/run/RunPage.tsx',"lessonAt('draft') ===","lessonAt('draft') !==",D),
 ('X who gives','magic/gift.ts',"i.test(","i.test('x' + ",T),
 ('X lay own','magic/lay.tsx',"lay.more","0",F),
 ('X won card','games/draft/run/Build.tsx',"const turns = (name: string)","const turns_ = (name: string)",D),
]
MUTS=[m for m in MUTS if m[2]]
only=sys.argv[1:] 
if only: MUTS=[m for m in MUTS if any(o in m[0] for o in only)]
SRC='~/wt/clean-magic/frontend'
q=queue.Queue()
for m in MUTS: q.put(m)
res=[]
def work(k):
    root=f'/tmp/pm/w{k}'
    subprocess.run(['rsync','-a','--delete','--exclude','node_modules','--exclude','dist','--exclude','public',SRC+'/',root+'/'],check=True)
    if not os.path.islink(root+'/node_modules'): os.symlink('~/Hyperdraft/frontend/node_modules',root+'/node_modules')
    while True:
        try: name,f,a,b,t=q.get_nowait()
        except queue.Empty: return
        p=f'{root}/src/table/{f}'
        s=open(p).read()
        if s.count(a)<1: res.append((name,'NOT FOUND',0)); print(name,'NOT FOUND',flush=True); continue
        open(p,'w').write(s.replace(a,b,1))
        r=subprocess.run(['npx','vitest','run','src/table/'+t,'--reporter=json',f'--outputFile=/tmp/pm/o{k}.json'],cwd=root,capture_output=True,text=True)
        try:
            j=json.load(open(f'/tmp/pm/o{k}.json')); failed=[x['title'][:70] for f_ in j['testResults'] for x in f_['assertionResults'] if x['status']!='passed']
        except Exception as e: failed=['no report']
        open(p,'w').write(s)
        print(('RED  ' if failed else 'GREEN'),name,'|',failed[:2],flush=True)
ts=[threading.Thread(target=work,args=(k,)) for k in range(4)]
[t.start() for t in ts];[t.join() for t in ts]
