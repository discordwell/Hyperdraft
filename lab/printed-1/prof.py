import sys, time, io, contextlib, random, cProfile, pstats, gc
sys.path.insert(0, sys.argv[1]); k=int(sys.argv[2]); limit=float(sys.argv[3])
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R
    from src.ai.mtg.bot import Bot
    from src.ai.mtg.port import PORT
    from src.ai.core.uncollected import uncollected
off=uncollected(); off.__enter__()
MY=["golgari_midrange_netdeck","sc64_2026_02_02_7th_ub_netdeck","sc32_2026_02_03_1st_mono_green_landfall_netdeck","simic_ouroboroid_netdeck"]
ids=list(R._decks()); pairs=[(a,b) for a in MY for b in ids]; random.Random(5).shuffle(pairs)
a,b=pairs[k%len(pairs)]; seed=7000+k
if (k//len(pairs))%2: a,b=b,a
m=R.build_match(seed,a,b,lambda s:Bot(s,"hard",random.Random(seed),deck=a),lambda s:Bot(s,"hard",random.Random(seed+7),deck=b)); g=m.game
gc.collect(); gc.freeze(); PORT.start(g); n=0
while (d:=PORT.decision(g)) is not None and n<3000:
    n+=1
    if n%12==0: gc.collect()
    p=cProfile.Profile(); t=time.process_time(); p.enable(); act=m.bots[d.seat].decide(g,d,PORT); p.disable(); t=time.process_time()-t
    if t>limit:
        st=g.state; bf=[st.objects[i] for i in st.zones["battlefield"].objects]
        print("SLOW",round(t,1),d.kind,"turn",st.turn_number,"legal",len(PORT.legal(g,d)),"creatures",sum("CREATURE" in str(o.characteristics.types) for o in bf),"board",len(bf),"->",act.label[:80])
        s=io.StringIO(); pstats.Stats(p,stream=s).sort_stats("cumulative").print_stats(45); print("\n".join(l[-150:] for l in s.getvalue().splitlines()[6:]),flush=True); break
    PORT.apply(g,act)
