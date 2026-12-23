import sys,os
sys.path.insert(0,os.getcwd())
import tests.table.lesson_play as L, time
t0=time.time()
for seed in range(1,60):
    for lv in ('regular','hard'):
        out=[]
        r=L.play('hearthstone',lv,seed,out.append)
        if r and 'over' in r:
            print(seed,lv,r); print('\n'.join(out)); sys.exit()
    if time.time()-t0>90: print('none till',seed); break
