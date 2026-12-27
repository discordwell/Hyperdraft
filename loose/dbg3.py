exec(open('/tmp/dbg2.py').read().split("for d in range(8)")[0])
re_=[t for t in tr if t.move[0]=='retreat']
print([words(g,0,t.move) for t in re_])
for d in range(8):
    w0=fork_for_seat(g,SEATS[0],PORT,random.Random(rng.getrandbits(64)))
    a=w0.copied(); la=[]; C.make(a,at.move); play(a,policy,12,la); print(d,'attack',round(chance(a,0,value),3), 'prizes',len(a.seats[0].prizes),len(a.seats[1].prizes))
    if d<3: print('    ',la)
    for t in re_[:2]:
        b=w0.copied(); lb=[]; C.make(b,t.move); strike(b,0,policy); play(b,policy,12,lb); print(d,'retreat',round(chance(b,0,value),3), 'prizes',len(b.seats[0].prizes),len(b.seats[1].prizes))
        if d<3: print('    ',lb)
