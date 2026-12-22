"""use.py TREE lane lanes seconds : Hard with itself, my four decks against all eight; what every line of a card could do and did. One json a match."""
import sys, os, time, json, io, contextlib, gc, random, re
sys.path.insert(0, sys.argv[1])
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, port as P
    from src.ai.mtg.bot import Bot
    from src.ai.mtg.port import PORT
    from src.ai.core.uncollected import uncollected
    from src.ai.mtg.words import item_text
off=uncollected(); off.__enter__()
lane,lanes,secs=map(int,sys.argv[2:5])
MY=["golgari_midrange_netdeck","sc64_2026_02_02_7th_ub_netdeck","sc32_2026_02_03_1st_mono_green_landfall_netdeck","simic_ouroboroid_netdeck"]
ids=list(R._decks()); pairs=[(a,b) for a in MY for b in ids]; random.Random(5).shuffle(pairs)
if len(sys.argv)>5: pairs=[p for p in pairs if sys.argv[5] in p[0]]
t_end=time.time()+secs; k=lane-lanes
def line(g,a):
    f=P._decode(a.id); o=g.state.objects.get(a.source or "")
    n=o.name if o else "?"
    ab=f[2].get("ab","")
    if ab.startswith("activated:"):
        try: ab=(o.state.activated_abilities[int(ab.split(":")[1])].description or ab)[:60]
        except Exception: pass
    z=o.zone.name if o else ""
    return f"{n} | {a.kind} | {ab}{' m'+','.join(map(str,a.modes)) if a.modes else ''} | {z}{' none' if a.kind=='cast' and a.x is None and not a.targets and getattr(o.card_def,'target_requirements',None) else ''}"
while time.time()<t_end:
    k+=lanes; a,b=pairs[k%len(pairs)]; seed=7000+k; flip=(k//len(pairs))%2
    if flip: a,b=b,a
    clock=[0.0]
    m=R.build_match(seed,a,b,lambda s:Bot(s,"hard",random.Random(seed),deck=a),lambda s:Bot(s,"hard",random.Random(seed+7),deck=b)); g=m.game
    gc.collect(); gc.freeze(); PORT.start(g); n=0; bad=None
    could,did,asked,trig={}, {}, {}, {}
    def tell(gm,kind,source,**f):
        if kind=="resolve":
            it=f["item"]
            if getattr(it,"card_id",None): return
            o=gm.state.objects.get(source); key=(o.name if o else "?")+" | "+item_text(gm,it)[:70].replace("\n"," ")
            ev=[e.type.name for e in gm.state.event_log[f["since"]:]]
            t=trig.setdefault(key,[0,0]); t[0]+=1; t[1]+=bool(ev)
    slow=[]
    while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<80:
        n+=1
        if n%12==0: gc.collect()
        st=g.state; turn=st.turn_number
        t=time.process_time(); act=m.bots[d.seat].decide(g,d,PORT); slow.append(time.process_time()-t)
        if d.kind in ("main","respond"):
            for x in PORT.legal(g,d):
                if x.id!="pass" and not x.disabled_reason: could.setdefault(line(g,x),set()).add((x.source,turn))
            if act.id!="pass": did.setdefault(line(g,act),set()).add((act.source,turn))
        elif d.kind in ("choice","target") and st.pending_choice is not None:
            c=st.pending_choice; o=st.objects.get(c.source_id or ""); sel=P.selection(act.id)
            key=(o.name if o else "?")+" | "+re.sub(r"\d+","N",c.prompt)[:90]
            q=asked.setdefault(key,[0,0,{}]); q[0]+=1; q[1]+=bool(sel)
            if sel and not isinstance(sel[0],str) or (sel and sel[0] not in st.objects): q[2][str(sel[0])[:30]]=q[2].get(str(sel[0])[:30],0)+1
        with P.watching(tell): r=PORT.apply(g,act)
        if not r.ok: bad=f"{act.id} {r.reason}"; break
    o=PORT.outcome(g); seats=list(m.bots)
    slow.sort()
    print(json.dumps(dict(k=k,a=a,b=b,win=None if o is None or o.winner is None else [a,b][seats.index(o.winner)],bad=bad,turns=g.state.turn_number,cause=o and o.cause,
        could={x:len(v) for x,v in could.items()},did={x:len(v) for x,v in did.items()},asked=asked,trig=trig,p99=slow[int(len(slow)*.99)],worst=slow[-1])),flush=True)
