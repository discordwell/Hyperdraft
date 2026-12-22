"""twins.py pattern... : the same deal played twice with the bots changed over: who won both, and who won one each"""
import json,sys,glob,collections
sh=lambda x: next(v for k,v in {"mono_red":"Red","golgari":"Golg","simic":"Simic","mono_green":"Green","izzet":"Izzet","7th_ub":"Dimir","azorius":"Azor","jeskai":"Jesk"}.items() if k in x)
P=collections.defaultdict(list); no=[0,0]
for p in sys.argv[1:]:
    for f in glob.glob('/tmp/mtgb/out/'+p):
        for l in open(f):
            if l.startswith('{"k"'):
                r=json.loads(l); P[f,r['seed'],r['a'],r['b']].append(r['score'])
                if 'izzet' not in r['a']+r['b'] or r['a']==r['b']: no[0]+=r['score']; no[1]+=1
full=[sum(v) for v in P.values() if len(v)==2]
print(len(full),'deals twice: Hard won both',full.count(2),'one each',full.count(1),'none',full.count(0),'| without Izzet pairings',no)
