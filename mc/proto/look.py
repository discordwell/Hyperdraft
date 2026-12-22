import sys; sys.path.insert(0,'/tmp/mc/proto')
from run import *
import dataclasses as D
R=D.replace(Rules(),folk_anywhere=False)
a,b,s=sys.argv[1],sys.argv[2],int(sys.argv[3])
w,c=game(a,b,s,R,R,show=True)
print(w.over,w.turn,w.stats)
