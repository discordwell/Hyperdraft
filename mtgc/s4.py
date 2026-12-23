exec(open('/tmp/mtgc/pos.py').read().split("which=sys")[0])
L3=["Hallowed Fountain","Steam Vents","Hallowed Fountain"]
Q={}
sl=["Ouroboroid"]*4+["Llanowar Elves"]*4+["Forest"]*6+["Quantum Riddler"]*4+["Craterhoof Behemoth"]*2
att=dict(active="foe",at="begin_combat")
base=["Get Lost","Consult the Star Charts","Jeskai Revelation","Marang River Regent","Ultima"]
Q["end draw"]=(dict(board=J2,hand=base,library=jlib),dict(board=["Forest"]*3+["Llanowar Elves","Badgermole Cub"],hand=["Ouroboroid","Forest"],library=sl),att)
Q["end draw 3"]=(dict(board=L3,hand=base,library=jlib),dict(board=["Forest"]*3+["Formidable Speaker"],hand=["Ouroboroid","Forest"],library=sl),att)
Q["end draw 4"]=(dict(board=J2,hand=base,library=jlib),dict(board=["Forest"]*3+["Spider Manifestation"],hand=["Ouroboroid","Forest"],library=sl),att)
for k,(y,f,h) in Q.items():
    for new in (False,True): print(k,"NEW" if new else "old",dict(Counter(first(dict(y),dict(f),new,s,**h) for s in range(5))))
