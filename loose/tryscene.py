import sys, time, resource; sys.path[:0]=['~/wt/yugioh-balance/tests',sys.argv[1]]
resource.setrlimit(resource.RLIMIT_AS,(3<<30,3<<30))
from yugioh_scene import Scene
from src.ai.yugioh import win
M=["Elemental HERO Stratos","Elemental HERO Wildheart","Elemental HERO Stratos","Command Knight"]; T=["Enemy Controller","Enemy Controller","Brain Control","Ring of Destruction","Mirror Force","Compulsory Evacuation Device","Mystical Space Typhoon"]
for k,(mine,backs,life,deck) in enumerate([(M,3,4500,T),(M,4,4500,T),(M[:3],3,3000,T),(M,3,4500,T[:3]),(M[1:],4,3000,T[:4]),(M,2,4500,T)]):
    s=Scene(mine=mine,theirs=["Gravekeeper's Spy/set"],their_backs=["Torrential Tribute","Book of Moon","Compulsory Evacuation Device","Enemy Controller"][:backs],life=(8000,life),their_deck=deck,plain=False)
    t=time.time()
    try: r=win.winning(s.d,2000)
    except MemoryError: r='MEMORY'
    print(k,len(mine),backs,life,len(deck),r,round(time.time()-t,2),flush=True)
