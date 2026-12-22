from run import *
V={'fed':Rules(),'fed+food':Rules(ghosts='food'),'fed+lend':Rules(ghosts='lend'),'food+devour':Rules(ghosts='food',devour=True),'energy':Rules(energy=True),'food2':Rules(ghosts='food',ghost_lights=0),'loser':Rules(ghosts='food',prize_card='loser'),'none':Rules(ghosts='food',prize_card='none')}

F=Rules(ghosts='food')
from dataclasses import replace as rp
V.update({'one':rp(F,swap_cost='one'),'size1':rp(F,swap_cost='size1'),'one2':rp(F,swap_cost='one',ghost_lights=2),'onelend':rp(F,swap_cost='one',ghosts='lend'),'oneboth':rp(F,swap_cost='one',ghosts='both',ghost_lights=2),'onedev':rp(F,swap_cost='one',ghost_lights=2,devour=True),'oneen':rp(F,swap_cost='one',energy=True,ghosts='off'),'oneoff':rp(F,swap_cost='one',ghosts='off')})
if __name__=='__main__':
    t=time.time(); n=int(sys.argv[1]); P=int(sys.argv[2])
    with Pool(P) as pool:
        for name in sys.argv[3:]:
            if ':' in name:
                v,b=name.split(':'); res=match(pool,V[v],'full',b,n); print(name,'full wins',round(share(res,'full'),3),round(time.time()-t),flush=True)
            else:
                res=match(pool,V[name],'full','full',n,True); print(name,round(time.time()-t)); describe(res); table(res); sys.stdout.flush()
