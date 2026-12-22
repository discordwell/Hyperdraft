"""Clankers only: N fresh processes; four first opens at once; then one more on its own."""
import os,sys,threading,subprocess
if len(sys.argv)>1:
    sys.path.insert(0,os.getcwd()); 
    import src.server.main
    from src.table.game import Setup, table_game
    from src.table.match import Match
    g=sys.argv[1]; err=[]
    def go():
        try: r=table_game(g); f=r.first_match(); s=r.seat_for(f[0]) or 0; Match("0"*16,Setup(g,f if s==0 else f[::-1],s,"regular",1))
        except Exception as e: err.append(f"{type(e).__name__}: {e}"[:150])
    ts=[threading.Thread(target=go) for _ in range(4)]; [t.start() for t in ts]; [t.join() for t in ts]
    a=list(err); err.clear(); go(); print("at once:",a or "ok","| afterwards:",err or "ok"); sys.exit()
import collections
for g in "clankers cats hearthstone mtg yugioh depths scp pokemon finance minecraft kindling".split():
    c=collections.Counter(subprocess.run([sys.executable,__file__,g],capture_output=True,text=True).stdout.strip().splitlines()[-1:][0] for _ in range(10 if g=="clankers" else 4)); print(g,dict(c),flush=True)
