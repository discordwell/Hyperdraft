from kinlab import *
import cProfile,pstats
def go():
    for i in range(3): play((list(DECKS)[i],list(DECKS)[i+3],50+i,'turns=60,deals=8,again=40,tidy=8','turns=60,deals=8,again=40,tidy=8',0))
t=time.time(); go(); print('plain',time.time()-t)
p=cProfile.Profile(); p.runcall(go); pstats.Stats(p).sort_stats('tottime').print_stats(28)
