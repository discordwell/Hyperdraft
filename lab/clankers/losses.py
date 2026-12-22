import lab,sys
a,b,N,dd=sys.argv[1:5]; off=int(sys.argv[5]) if len(sys.argv)>5 else 100
for k in range(int(N)):
    for d in dd.split(','):
        for seat in (0,1):
            r=lab.game(off+k,(d,d),(a,b) if seat==0 else (b,a)); print(off+k,d,'hard seat',seat,'WON' if r['win']==seat else 'LOST',r['turn'],r['life'],flush=True)
