exec(open('/tmp/pr.py').read())
S="Sentinel of the Nameless City"; CUB="Badgermole Cub"; EL="Llanowar Elves"; WALL="Demon Wall"
def run(t,f):
    print('\n--',t)
    try: f()
    except Exception as e: print('!!',type(e).__name__,str(e)[:300])
def szs(m,side='you'): return [(m.board()['cards'][i]['name'],m.board()['cards'][i].get('power'),m.board()['cards'][i].get('toughness'),m.board()['cards'][i].get('tapped')) for i in m.board()[side]['creatures']]
def a():
    m=table({"board":[EL,CUB,"Forest"]},{}); do(m,"Tap Llanowar"); print(m.board()['you']['pool'], [l for l in labels(m) if 'Tap' in l])
run('cub',a)
def a():
    m=table({"board":["Forest"]*5+["Bristly Bill, Spine Sower",EL],"hand":["Forest"]},{"board":[CUB]}); do(m,"Play Forest"); print(L(m)); do(m,[l for l in L(m) if 'Elves' in l][0]); print(szs(m)); do(m,[l for l in L(m) if 'Bill' in l and '{3}' in l][0]); print(szs(m))
run('bill',a)
def a():
    m=table({"board":["Forest"]*3+[EL],"hand":["Earthbender Ascension","Forest","Fabled Passage"],"library":["Forest"]*9},{}); do(m,"Cast Earthbender"); print(L(m)); do(m,L(m)[0]); print(L(m)); 
    b=m.board(); print([(c['name'],c.get('counters')) for c in b['cards'].values() if c['name']=='Earthbender Ascension'])
run('ascension',a)
def a():
    m=table({"board":["Forest"]*8+["Fecund Greenshell"],"hand":["Icetill Explorer",CUB,"Forest"],"library":["Forest"]*9},{}); do(m,"Cast Icetill"); print(L(m)); 
    m=table({"board":["Forest"]*8,"hand":["Fecund Greenshell"],"library":["Shock"]*9},{}); do(m,"Cast Fecund"); print(L(m),names(m,'you','hand'));
    m=table({"board":["Forest"]*9+["Fecund Greenshell",CUB],"hand":["Forest"],"library":["Shock"]*9},{}); do(m,"Play Forest"); print(szs(m))
run('greenshell',a)
def a():
    m=table({"board":["Forest"]*2+["Icetill Explorer"],"hand":["Fabled Passage"],"graveyard":["Forest"],"library":["Forest"]*3+["Shock"]*9},{}); do(m,"Play Fabled"); print(L(m)); do(m,[l for l in L(m) if 'Fabled' in l][0]); print(L(m)); do(m,L(m)[0]); print(L(m),names(m,'you','graveyard')); do(m,'Play Fabled'); print(L(m))
run('icetill',a)
def a():
    m=table({"board":["Forest"]*3+["Mightform Harmonizer","Sazh's Chocobo"],"hand":["Fabled Passage"],"library":["Forest"]*9},{}); do(m,"Play Fabled"); print(L(m)); do(m,L(m)[0]); print(szs(m),L(m)); do(m,[l for l in L(m) if 'Fabled' in l][0]); print(L(m)); do(m,L(m)[0]); print(L(m)); do(m,L(m)[0]); print(szs(m), [(c['name'],c.get('tapped')) for c in m.board()['cards'].values() if c['name']=='Forest'])
run('harmonizer',a)
def a():
    for n in (5,6):
        m=table({"board":["Forest"]*n,"hand":["Sapling Nursery","Forest"]},{}); print(n,L(m))
    m=table({"board":["Forest"]*6+["Swamp"]*3,"hand":["Sapling Nursery","Forest"]},{}); do(m,"Cast Sapling"); do(m,"Play Forest"); print(szs(m),L(m))
run('nursery',a)
def a():
    V=("Vivien Reid",{"counters":{"loyalty":5}})
    m=table({"board":[V],"library":["Shock",EL,"Forest","Shock","Shock"]},{"board":["Unholy Annex","Soul-Guide Lantern","The Unagi of Kyoshi Island",CUB]}); print(L(m)); do(m,[l for l in L(m) if 'Vivien' in l][0]); print(L(m))
run('vivien',a)
def a():
    m=table({"board":["Forest"]*8+[EL,EL,CUB,CUB],"hand":["Craterhoof Behemoth"]},{}); do(m,"Cast Crater"); print(szs(m),L(m))
    m=table({"board":["Forest"]*10+[EL,EL],"hand":["Nature's Rhythm"],"library":["Craterhoof Behemoth","Ouroboroid","Forest"]},{}); print(L(m)); do(m,[l for l in L(m) if 'Rhythm' in l][-1]); print(L(m)); do(m,L(m)[0]); print(szs(m))
    m=table({"board":["Forest"]*6+["Fecund Greenshell"],"graveyard":["Nature's Rhythm"],"library":["Craterhoof Behemoth","Ouroboroid","Forest"]},{}); print(L(m));
run('hoof',a)
def a():
    m=table({"board":["Forest"]*4,"hand":["Formidable Speaker","Forest"],"library":["Shock","Ouroboroid",CUB]},{}); do(m,"Cast Formid"); print(L(m)); do(m,L(m)[0]); print(L(m)); do(m,L(m)[0]); print(L(m))
    m=table({"board":["Forest"]*1+["Formidable Speaker",(EL,{"tapped":True})]},{}); print(L(m))
run('speaker',a)
def a():
    m=table({"board":["Gene Pollinator"]},{}); print(labels(m)); 
    m=table({"board":["Gene Pollinator","Forest"],"hand":[EL]},{}); print(labels(m)); 
    m=table({"board":["Forest"],"hand":["Gene Pollinator"]},{}); do(m,"Cast Gene"); print(labels(m)); 
    m=table({"board":["Gene Pollinator","Forest"],"hand":[EL]},{}); do(m,"Cast Llan"); print(labels(m)); 
run('pollinator',a)
def a():
    m=table({"board":["Forest"]*4+["Keen-Eyed Curator"],"graveyard":["Shock","Forest"]},{"graveyard":[EL,"Stock Up"]}); print(L(m)); 
    for w in ('Shock','Forest',EL,'Stock Up'): do(m,next(l for l in L(m) if 'Curator' in l and w in l))
    print(szs(m))
run('curator',a)
def a():
    m=table({"board":["Forest"]*4+["Ouroboroid",EL]},{},); do(m,"Attack them with Llan"); do(m,"Declare"); print(szs(m)); 
    m=table({"board":["Forest"]*4+[EL],"hand":["Ouroboroid"]},{},); do(m,"Cast Our"); print(L(m)); do(m,"Attack them with Llan"); print(szs(m)); do(m,L(m)[-1]); print(szs(m),L(m))
run('ouro',a)
