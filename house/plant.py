import subprocess,sys
R='/tmp/house/pg1/src/table/games/'
P=[('cats/promises.test.tsx','cats/beats.ts',"if (trick.why === 'smaller') return","if (trick.why === 'bigger') return"),
('cats/promises.test.tsx','cats/beats.ts',"trick.winner === trick.by ? trick.lead : trick.answer","trick.winner !== trick.by ? trick.lead : trick.answer"),
('cats/promises.test.tsx','cats/index.tsx',"(trick.by === 'foe') && (trick.lead","(trick.by !== 'foe') && (trick.lead"),
('cats/promises.test.tsx','cats/index.tsx',"wins ? 'its' : 'their'","wins ? 'their' : 'its'"),
('cats/promises.test.tsx','cats/bets.ts',"(who === 'you') ? 'good' : 'bad'","(who === 'you') ? 'bad' : 'good'"),
('cats/promises.test.tsx','cats/rounds.ts',"const tell = (line: string, cat = best) =>","const tell = (line: string, cat = other) =>"),
('finance/promises.test.tsx','finance/Street.tsx',"who === 'you' ? 'You' : 'They'} would be out","who !== 'you' ? 'You' : 'They'} would be out"),
('scp/promises.test.tsx','scp/Ending.tsx',"(sideOf(board, 'guards') === 'you') === won","(sideOf(board, 'guards') === 'you') !== won")]
for test,f,a,b in P:
    t=open(R+f).read(); assert t.count(a)==1,(f,a,t.count(a))
    open(R+f,'w').write(t.replace(a,b))
    try: r=subprocess.run(['npx','vitest','run','--maxWorkers=1','--minWorkers=1','--bail=1','src/table/games/'+test],cwd='/tmp/house/pg1',capture_output=True,text=True)
    finally: open(R+f,'w').write(t)
    print('RED ' if r.returncode else 'GREEN',f,b[:60],flush=True)
