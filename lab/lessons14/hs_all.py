import sys; sys.argv=[sys.argv[0],'0']+sys.argv[1:]
exec(open('~/lab/lessons14/hs_foes.py').read().split("for foe in sys.argv")[0])
C=["Paladin","Warrior","Hunter","Mage","Shaman","Priest","Rogue","Warlock","Druid"]
for me in sys.argv[2:]:
    for foe in C:
        if foe==me: continue
        r=[one(foe,n,me) for n in range(40)]
        print(f"{me:8} {foe:8} won {sum(a for a,_,_ in r)} swept {sum(b for _,b,_ in r)} of 40, middle round {sorted(t for *_,t in r)[20]}",flush=True)
