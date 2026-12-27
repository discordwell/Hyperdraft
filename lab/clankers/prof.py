import lite,sys,random,time,cProfile,pstats
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
lv=getattr(B,sys.argv[1].upper())
def run():
    for k,(a,b) in enumerate((('forge','bulwark'),('mirth','ethos'),('ethos','bulwark'))):
        s=C.new_game(k,a,b); t=time.time(); B.play_on(s,random.Random(k),lv); print(a,b,s.turn,round(time.time()-t,2))
run()
if len(sys.argv)>2:
    p=cProfile.Profile(); p.runcall(run); pstats.Stats(p).sort_stats('tottime').print_stats(22)
