import sys,hashlib; sys.path.insert(0,'.')
exec(open('/tmp/strong/pods.py').read().split('N=int')[0])
out=[]
for s in range(150):
    for e in ('hard','regular'):
        p=R.Pod(R.deal_packs(s,CUBE,colour_of),[Drafter(f'{s} {n}',eye=EYES[e]) for n in 'abc']); me=Drafter(f'{s} me',eye=EYES[e])
        while not p.done: names=me.choose(p.pack,min(p.take,len(p.pack)),p.part,p.number); p.pick(names); [me.take(n) for n in names]
        out.append((p.pool,[o.pool for o in p.others]))
print(hashlib.md5(repr(out).encode()).hexdigest())
