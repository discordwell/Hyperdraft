exec(open('/tmp/pr.py').read())
def T(t,f): print('\n--',t); 
S="Sentinel of the Nameless City"; CUB="Badgermole Cub"; EL="Llanowar Elves"; WALL="Demon Wall"; QR="Qarsi Revenant"
def run(t,f):
    print('\n--',t)
    try: f()
    except Exception as e: print('!!',type(e).__name__,str(e)[:300])
def a():
    m=table({"board":["Swamp"]*2,"hand":["Bitter Triumph",QR]},{"board":[S,("Vivien Reid",{"counters":{"loyalty":5}}),"Forest"]}); print(L(m)); do(m,[l for l in L(m) if 'Bitter' in l][0]); print(L(m)); do(m,L(m)[0]); print(L(m),life(m),names(m,'you','graveyard'),names(m,'foe','graveyard'))
run('triumph',a)
def a():
    m=table({"board":["Swamp"]*9+[WALL,CUB,"Map"],"hand":["Requiting Hex"],"library":["Shock"]*5},{"board":[S,EL]}); print(L(m)); 
    do(m,next(l for l in L(m) if 'blight' in l)); print(L(m),life(m)); 
    do(m,L(m)[0]); print(L(m),life(m),names(m,'foe','creatures'))
run('wall hex',a)
def a():
    m=table({"board":["Swamp"]*9+[WALL,"Map"],"library":["Shock"]*5},{"board":[S,EL]}); do(m,next(l for l in L(m) if 'Map' in l)); print(L(m)); do(m,L(m)[0]); print(L(m))
    m=table({"board":["Swamp"]*9+[WALL,"Map"],"library":["Swamp"]*5},{"board":[S,EL]}); do(m,next(l for l in L(m) if 'Map' in l)); print(L(m)); 
    m=table({"board":["Swamp"]*9+[WALL]},{"board":[S]}); do(m,next(l for l in L(m) if 'Wall' in l)); print(L(m))
run('wall',a)
def a():
    m=table({"board":["Swamp"]*4+[EL],"graveyard":[QR]},{}); print(L(m)); do(m,L(m)[0]); print(L(m)); print([ (c['name'],c.get('keywords')) for c in m.board()['cards'].values() if c['name']==EL], names(m,'you','exile'))
run('qarsi',a)
def a():
    m=table({"board":["Swamp"]*4,"hand":["Shoot the Sheriff"]},{"board":["Tersa Lightshatter",WALL,CUB,"Burnout Bashtronaut","Soulstone Sanctuary"]}); print(L(m))
    from src.wiki.about import mtg as s; print(s.outlaws())
run('sheriff',a)
def a():
    for lf in (6,5):
        m=table({"board":["Swamp"]*2,"hand":["The End"],"life":lf},{"board":[EL],"hand":[EL,EL,"Forest"],"graveyard":[EL],"library":[EL]*2+["Forest"]*5}); print(L(m))
    do(m,[l for l in L(m) if 'End' in l][0]); print(L(m), m.board()['foe']['hand_size'], names(m,'foe','exile'), m.board()['foe']['library'])
run('the end',a)
def a():
    m=table({"board":["Swamp"]*9,"hand":["Unholy Annex"]},{}); print(L(m)); do(m,L(m)[0]); print(L(m)); do(m,next(l for l in L(m) if 'Ritual' in l)); print(L(m)); do(m,"End turn"); print(life(m),names(m,'you','creatures'))
    m=table({"board":["Swamp"]*3,"hand":["Unholy Annex"]},{}); do(m,L(m)[0]);do(m,"End turn"); print(life(m),names(m,'you','hand'))
run('annex',a)
def a():
    m=table({"board":["Swamp"]*5+[CUB],"hand":["Deadly Cover-Up"],"graveyard":["Doomsday Excruciator"]},{"board":[EL],"graveyard":[EL],"hand":[EL],"library":[EL]+["Forest"]*5}); print(L(m)); do(m,[l for l in L(m) if 'Cover' in l][-1]); print(L(m)); do(m,L(m)[0]); print(L(m), names(m,'foe','exile'),m.board()['foe']['hand_size'])
run('coverup',a)
def a():
    m=table({"board":["Swamp"]*6,"hand":["Doomsday Excruciator"],"library":["Swamp"]*20},{"library":["Forest"]*20}); do(m,L(m)[0]); print(m.board()['you']['library'],m.board()['foe']['library'],L(m))
run('excruciator',a)
def a():
    m=table({"board":["Swamp"]*5+[CUB],"hand":["Harvester of Misery"]},{"board":[EL,S]}); print(L(m)); do(m,[l for l in L(m) if 'Cast' in l][0]); print(names(m,'you','creatures'),names(m,'foe','creatures'))
    m=table({"board":["Swamp"]*5+[CUB],"hand":["Harvester of Misery"]},{"board":[EL,S]},active='foe',at='end_step'); print(L(m))
run('harvester',a)
def a():
    m=table({"board":["Swamp"]*5,"hand":["Insatiable Avarice"],"library":["Swamp"]*9+["Shock"]},{"life":3}); print(L(m)); do(m,[l for l in L(m) if 'Avarice' in l][-1]); print(L(m)[:4],m.board()['ask']['prompt'],life(m),m.ended)
    m=table({"board":["Swamp"]*5,"hand":["Insatiable Avarice"],"library":["Swamp"]*9+["Shock"]},{"life":3}); do(m,next(l for l in L(m) if 'Avarice' in l and 'on them' in l)); print(life(m),m.ended)
run('avarice',a)
