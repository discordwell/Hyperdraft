import sys,os
sys.path.insert(0,os.getcwd())
import tests.table.lesson_play as L
for seed in map(int,sys.argv[1:]):
    for lv in ('regular','hard'):
        out=[]; r=L.play('hearthstone',lv,seed,out.append); print('=====',seed,lv,r); print('\n'.join(out))
