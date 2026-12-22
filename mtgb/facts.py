import json,sys,glob,collections
N={"mono_red":"Red","golgari":"Golg","simic":"Simic","mono_green":"Green","izzet":"Izzet","7th_ub":"Dimir","azorius":"Azor","jeskai":"Jesk"}
sh=lambda x: next(v for k,v in N.items() if k in x)
D=collections.defaultdict(lambda:dict(first=[0,0],second=[0,0],win=[],loss=[],by=collections.Counter(),lostby=collections.Counter(),cast=collections.defaultdict(lambda:[0,0])))
n=0
for p in sys.argv[1:]:
    for f in glob.glob('/tmp/mtgb/out/'+p):
        for l in open(f):
            if not l.startswith('{"k"'): continue
            r=json.loads(l)
            if r['win'] is None or r['a']==r['b']: continue
            n+=1
            for i,d in enumerate((sh(r['a']),sh(r['b']))):
                w=r['win']==i; e=D[d]; e[('first','second')[i]][0 if w else 1]+=1; e['win' if w else 'loss'].append(r['turns']); e['by' if w else 'lostby'][r['by']]+=1
                c=r['casts']; c=c[i] if isinstance(c,list) else list(c.values())[i]
                for name in (c if not isinstance(c,dict) else c): e['cast'][name][0 if w else 1]+=1
print(n)
med=lambda x: sorted(x)[len(x)//2] if x else None
for d,e in D.items():
    print('\n##',d,'first',e['first'],'second',e['second'],'won on turn',med(e['win']),'lost on turn',med(e['loss']),'by library: won',e['by']['empty library'],'lost',e['lostby']['empty library'])
    tot=sum(e['first'])+sum(e['second']); base=(e['first'][0]+e['second'][0])/tot
    rows=sorted(((w/(w+l)-base)*(w+l)**.5,c,w,l) for c,(w,l) in e['cast'].items() if w+l>=tot*0.12)
    print('  up  ', ', '.join(f"{c} {w}-{l}" for _,c,w,l in rows[::-1][:7])); print('  down', ', '.join(f"{c} {w}-{l}" for _,c,w,l in rows[:5]))
print('\n==== with / without')
KEY={"Red":["Nova Hellkite","Sunspine Lynx","Hired Claw","Tersa Lightshatter"],"Golg":["Sentinel of the Nameless City","Badgermole Cub","Unholy Annex","Ouroboroid","Llanowar Elves"],"Simic":["Ouroboroid","Quantum Riddler","Nature's Rhythm","Badgermole Cub"],"Green":["Mightform Harmonizer","Sapling Nursery","Icetill Explorer","Bristly Bill, Spine Sower","Fecund Greenshell"],"Dimir":["Doomsday Excruciator","Deadly Cover-Up","Harvester of Misery","Quantum Riddler"],"Azor":["Ugin, Eye of the Storms","Quantum Riddler","Marang River Regent","Three Steps Ahead","Day of Judgment"],"Jesk":["Jeskai Revelation","Quantum Riddler","Marang River Regent","The Unagi of Kyoshi Island","Lightning Helix"]}
for d,cs in KEY.items():
    e=D[d]; W=len(e['win']); L=len(e['loss'])
    print(d,f"{W}-{L}",'; '.join(f"{c}: with {e['cast'][c][0]}-{e['cast'][c][1]} without {W-e['cast'][c][0]}-{L-e['cast'][c][1]}" for c in cs))
    late=[(sum(t>=20 for t in e['win']),sum(t>=20 for t in e['loss'])),(sum(t<=10 for t in e['win']),sum(t<=10 for t in e['loss']))]; print('    20 turns or more',late[0],' 10 or fewer',late[1])
