"""one.py GENDIR k T [tries]: TREE's Hard plays that turn against a side that only blocks; prints what it did"""
import sys
src,k,T=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); tries=int(sys.argv[4]) if len(sys.argv)>4 else 2; kind=sys.argv[5] if len(sys.argv)>5 else "win"
sys.argv=['x','0','1','0',src,'-','-','1']; exec(open('~/lab/sure-mtg/take.py').read().split("for kind,r in jobs:")[0])
m=ms[k]; s,i=next((s,i) for t,s,i in m["turns"] if t==T)
for q in range(tries):
    w=again(m,i); print(told(w.g,w.seats[s])) if q==0 else None; ok,ts,said=turn(w,w.seats[s],kind,1000+17*q+T); print(ok,"max",max(ts),"sum",round(sum(ts),2)," ; ".join(said))
