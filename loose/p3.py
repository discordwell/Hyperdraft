import sys; sys.path.insert(0,'~/lab/pk12/hard')
from ends import *
g=p3(); b=Bot(SEATS[0],"hard",random.Random(int(sys.argv[1])))
for i in range(14):
    mv=b.move(g); w=words(g,0,mv)
    print("  ",w)
    C.make(g,mv)
    if g.over or g.turn!=9: break
