import sys, time, resource; sys.path[:0]=['~/wt/yugioh-balance/tests',sys.argv[1]]
resource.setrlimit(resource.RLIMIT_AS,(3<<30,3<<30))
from yugioh_scene import Scene
from src.ai.yugioh import win
M=["Elemental HERO Stratos","Elemental HERO Wildheart","Elemental HERO Stratos","Command Knight"]; H=["Marauding Captain","Marauding Captain","D.D. Warrior Lady"]
E=["Enemy Controller"]*3
for k,(mine,hand,backs,life,deck) in enumerate([(M,H,3,4500,E),(M,H,4,4500,E),(M,H,3,4500,E+["Brain Control"]*2),(M,H,2,4500,E),(M,H,3,4500,E+["Compulsory Evacuation Device","Book of Moon"]),(M,[],3,3000,E),(M,[],4,3000,E)]):
    s=Scene(mine=mine,hand=hand,theirs=["Gravekeeper's Spy/set"],their_backs=["Torrential Tribute","Book of Moon","Compulsory Evacuation Device","Brain Control"][:backs],life=(8000,life),their_deck=deck,plain=False)
    t=time.time()
    try: r=win.winning(s.d,2000)
    except MemoryError: r='MEMORY'
    print(k,len(mine),len(hand),backs,life,len(deck),r,round(time.time()-t,2),flush=True)
