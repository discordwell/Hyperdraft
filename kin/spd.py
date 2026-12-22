import sys; sys.path.insert(0,'/tmp/kin')
from samp import *
T=time.process_time(); W=time.time()
for k in range(int(sys.argv[1])):
    t=time.process_time()
    for i in range(10): match(list(DECKS)[i%6],list(DECKS)[(k+i)%6],i,mk('s16/2'),mk('s16/2'))
    print(round((time.process_time()-t)/10,3),end=' ',flush=True)
print('\ncpu',round(time.process_time()-T,1),'wall',round(time.time()-W,1))
