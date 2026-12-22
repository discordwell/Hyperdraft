"""Turns the old bound called hopeless and the new one does not: how many, and which are sure wins. loose.py IN JUDGED"""
import json,sys,os,time
sys.path[:0]=[os.getcwd(),'/tmp/pksure']
from judge import *
M={m['i']:m for m in map(json.loads,open(sys.argv[1]))}
old={(r['i'],r['at']):r for r in map(json.loads,open(sys.argv[2]))}
n=t=0; T=0.0
for i in sorted({k[0] for k in old}):
    m=M[i]
    if not {'Dragapult'} & {m['a'],m['b']}: continue
    for at,g in turns(m):
        r=old.get((i,at)); t+=1
        if not r or r['sure']!='hopeless': continue
        me=g.mover; b=W.blind(g,me)
        if W.hopeless(b,me): continue
        n+=1; s=W.Search(me,g.turn,20000); x=time.time(); line=s.line(b); T+=time.time()-x
        if line: print(i,at,(m['a'],m['b'])[me],'who',m.get('who',['-','-'])[me],'won' if r['won'] else 'MISSED',20000-s.nodes,names(g,line))
print(t,'turns with Dragapult',n,'no longer hopeless',round(T,1),'s')
