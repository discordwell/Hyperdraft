import lite,sys,random,time
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
import sim
for k,(a,b) in enumerate((('forge','bulwark'),('mirth','ethos'))):
    t=time.time(); c=time.process_time(); r=sim.game(k,a,b,B.TRIED,B.HARD); print(a,b,r[0],r[1],'wall',round(time.time()-t,1),'cpu',round(time.process_time()-c,1))
