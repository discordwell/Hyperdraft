from play import *
def show(w,a):
    def nm(x): return w.names.get(x,x)
    print(w.turn,"N" if C.night(w) else "d",w.me,a[0],*[f"{nm(x)}[{x}]" if isinstance(x,str) and x in w.names else x for x in a[1:]])
def board(w):
    for s in (0,1):
        x=w.seats[s]; print("  seat",s,"hp",x.hp,"oil",x.oil,"mats",x.mats,"hand",[w.names[c] for c in x.hand],"depth",x.depth,"gear",[w.names[g] if g else None for g in x.gear])
        print("   grid",[ (w.pieces[p].card.name+"/"+str(w.pieces[p].hp)+("!" if w.pieces[p].owner!=s else "")) if p else "-" for p in w.grid[s]])
        print("   lanes",[[f"{m.card.name} {C.power(w,m)}/{m.hp}{'z' if m.tired else ''}" for m in C.mobs(w,s,n)] for n in range(3)], "torch",w.torch)
if __name__=="__main__":
    a,b,s,lv=sys.argv[1:5]; last=[-1]
    def sh(w,act):
        if w.turn!=last[0]: last[0]=w.turn; print(f"--- turn {w.turn} {'NIGHT' if C.night(w) else 'day'} seat {w.me}"); board(w)
        show(w,act)
    w,T,n,pl=match(a,b,int(s),lv,lv,show=sh); board(w); print(w.over,w.cause,w.turn,w.tally)
