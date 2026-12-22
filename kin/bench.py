import sys; sys.path.insert(0,'/tmp/kin')
from sim import *
T=time.process_time()
for i in range(int(sys.argv[1])):
    t=time.process_time(); r=play(('storm','orchard',i,'hard','hard'))
    if i%10==9 or i<3: print(i,round(time.process_time()-t,2),round((time.process_time()-T)/(i+1),2),flush=True)
