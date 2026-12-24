exec(open('/tmp/pr.py').read())
S="Sentinel of the Nameless City"; CUB="Badgermole Cub"; EL="Llanowar Elves"
def run(t,f):
    print('\n--',t)
    try: f()
    except Exception as e: print('!!',type(e).__name__,str(e)[:300])
def szs(m,side='you'): return [(m.board()['cards'][i]['name'],m.board()['cards'][i].get('power'),m.board()['cards'][i].get('toughness'),m.board()['cards'][i].get('tapped')) for i in m.board()[side]['creatures']]
def a():
    for n in (2,3,4):
        m=table({"board":["Forest"]*n+["Fabled Passage"],"library":["Forest"]*3},{}); do(m,L(m)[0]); print(n,L(m)); 
        if 'Choose' in L(m)[0]: do(m,L(m)[0])
        print([(c['name'],c.get('tapped')) for c in m.board()['cards'].values() if c['name']=='Forest' and c['id'] in m.board()['you']['lands']])
run('passage',a)
def a():
    for name,lands in (("Restless Anchorage",["Plains","Island","Island"]),("Restless Cottage",["Swamp","Forest"]*2),("Restless Reef",["Swamp","Island"]*2)):
        m=table({"board":lands+[name],"graveyard":["Shock"]},{"library":["Forest"]*9}); print(L(m)); do(m,[l for l in L(m) if name in l][0]); print(szs(m),L(m)); do(m,"Attack them with "+name); do(m,"Declare"); print(L(m)[:5],life(m),names(m,'you','others'),names(m,'foe','graveyard'))
        m=table({"board":lands[:2]+[name],"graveyard":["Shock"]},{}); print('with few lands',L(m))
run('restless',a)
def a():
    m=table({"board":["Mistrise Village","Forest"]+["Island"]*4,"hand":["Marang River Regent",S,CUB]},{"board":["Island"]*2,"hand":["Three Steps Ahead","Negate"]},bot=lambda:Passer(["Cast Three Steps","Cast Negate"])); print(L(m)); 
    do(m,[l for l in L(m) if 'Mistrise' in l][0]); print(L(m)); do(m,"Cast "+S); print(names(m,'you','creatures'),L(m)); 
run('mistrise',a)
def a():
    m=table({"board":["Forest"]*3+["Ba Sing Se"],"hand":["Shock"]},{}); print(L(m)); do(m,[l for l in L(m) if 'Ba Sing' in l][0]); print(L(m)); do(m,L(m)[0]); print(szs(m),L(m),[l for l in labels(m) if 'Tap' in l])
run('basingse',a)
def a():
    m=table({"board":["Forest"]*3+["Escape Tunnel",CUB,S],"library":["Forest"]*4},{"board":[S]},bot=lambda:Passer([S+" blocks"])); print(L(m)); do(m,[l for l in L(m) if 'Tunnel' in l and 'Cub' in l][0]); print(L(m)); do(m,"Attack them with Badg"); do(m,"Declare"); print(L(m),life(m))
run('tunnel',a)
def a():
    m=table({"board":["Forest"]*3+[EL,"Fecund Greenshell"],"hand":["Nature's Rhythm"]},{}); print(L(m))
run('x',a)
