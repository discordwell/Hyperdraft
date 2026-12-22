import lab,sys
a,b,N=sys.argv[1:4]
for k in range(int(N)):
    for d in lab.C.decks():
        for seat in (0,1):
            r=lab.game(100+k,(d,d),(a,b) if seat==0 else (b,a)); print(100+k,d,'hard seat',seat,'WON' if r['win']==seat else 'LOST',r['turn'],r['life'],flush=True)
