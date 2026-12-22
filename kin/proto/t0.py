from run import *
if __name__=='__main__':
    t=time.time()
    for name,r in [('fed+ghostfood',Rules(ghosts='food'))]:
        res=[play((r,x,y,i,'full','full',True)) for i in range(2) for x,y in (('ER','LS'),('SM','RL'),('EL','ER'))]; print(name,time.time()-t); describe(res)
