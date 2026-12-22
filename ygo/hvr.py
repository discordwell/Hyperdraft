"""hvr.py <snap> <seed0>: Hard against Regular, over the pairings, seats swapped; a line per match"""
import sys,json,itertools; sys.path.insert(0,'/tmp')
import y3
from src.cards.yugioh.core_decks import DECKS
H={"tries":1200,"ahead":2}; R={"tries":60,"ahead":2,"worlds":2}
s=int(sys.argv[2]); i=0
D=list(DECKS)
while True:
    for a,b in [(D[(i+k)%5],D[(i+2*k+1)%5]) for k in range(5)]:
        hard=(i+s)%2; m=[R,R]; m[hard]=H
        o,turns,mv,cc=y3.game((a,b,s*1000+i,m[0],m[1],[])); i+=1
        w=.5 if o is None else float(o==hard)
        open('/tmp/ygo/exp/HVR_'+sys.argv[1],'a').write(json.dumps([a,b,hard,w,turns])+'\n')
