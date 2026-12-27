import signal,sys,subprocess,socket,time,os,tempfile,http.client,json,shutil,random,re,threading
v=sys.argv[1]; s=socket.socket(); s.bind(("127.0.0.1",0)); port=s.getsockname()[1]; s.close()
t=tempfile.mkdtemp(prefix="look19-",dir="/tmp")
p=subprocess.Popen([sys.executable,"-m","uvicorn","src.server.main:socket_app","--port",str(port),"--log-level","error"],cwd=v,env={**os.environ,"HYPERDRAFT_TABLE_DIR":t},stdout=open(v+".srv","w"),stderr=subprocess.STDOUT)
def go(path,b=None,m=None,to=12):
    a=time.time(); r=_go(path,b,m,to)
    if time.time()-a>6 and 'wait=' not in path or r[0]==0 and path!='/api/health': print('SLOW',path[:70],str(b)[:120],r[0],str(r[1])[:60],round(time.time()-a,1),flush=True)
    return r
def _go(path,b,m,to):
    c=http.client.HTTPConnection("127.0.0.1",port,timeout=to)
    try:
        c.request(m or ("POST" if b is not None else "GET"),path,None if b is None else json.dumps(b),{"content-type":"application/json"}); r=c.getresponse(); d=r.read()
        try: return r.status,json.loads(d)
        except ValueError: return r.status,d[:80]
    except OSError as e: return 0,repr(e)
    finally: c.close()
bad=[]; note=lambda w,r:(bad.append((w,r[0],str(r[1])[:120])) if r[0]>=500 or r[0]==0 else None) or r
t0=time.time(); signal.signal(signal.SIGTERM,lambda *_:sys.exit(1))
try:
    while go("/api/health",to=2)[0]!=200 and time.time()-t0<60: time.sleep(.3)
    up=time.time()
    spec=go("/openapi.json")[1]["paths"]; json.dump(spec,open(v+".paths","w"),sort_keys=True); print(v,"routes",sum(len(x) for x in spec.values()))
    gets={}
    for path,ms in spec.items():
        if "get" in ms: gets[path]=note("GET "+path,go(re.sub(r"\{(game|mode)\}","cats",re.sub(r"\{(?!game|mode)[^}]*\}","zz",path))))[0]
    json.dump(gets,open(v+".gets","w"),sort_keys=True,indent=0)
    for g in "mtg hearthstone pokemon yugioh cats clankers depths draft finance kindling minecraft scp".split(): note("wiki "+g,go(f"/api/wiki/{g}")); note("entries "+g,go(f"/api/wiki/{g}/entries.json"))
    # Cats, the old match: every claim preview looked at 5 times, then taken
    rng=random.Random(4); same=diff=right=wrong=claims=refused=0; ends=0
    clean=lambda st:json.dumps({k:x for k,x in st.items() if k not in("state_seq","timestamp")},sort_keys=True)
    for n in range(4):
        m=note("create cats",go("/api/match/create",{"game_mode":"cats","ai_difficulty":"easy"}))[1]; me,U=m["player_id"],f"/api/match/{m['match_id']}"; note("start",go(U+"/start",{}))
        for _ in range(200):
            st=note("state",go(f"{U}/state?player_id={me}"))[1]; c=st.get("cats") or {}
            if st.get("is_game_over") or c.get("game_over"): break
            cl=((st.get("mode_state") or {}).get("claim") or {}); piles=cl.get("piles")
            if piles:
                claims+=1; looks={clean(go(f"{U}/state?player_id={me}")[1]) for _ in range(5)}|{clean(st)}; same+=len(looks)==1; diff+=len(looks)!=1
                ok=[k for k,x in piles.items() if x["points"] is not None]; k=rng.choice(ok); no=[x for x in piles if x not in ok]
                for x in no:
                    r=go(U+"/action",{"action_type":"CATS_CHOOSE_PILE","player_id":me,"pile_name":x if x.startswith("pile_") else "pile_"+x}); refused+=not r[1].get("success",False)
                before=c["player"]; r=note("claim",go(U+"/action",{"action_type":"CATS_CHOOSE_PILE","player_id":me,"pile_name":k if k.startswith("pile_") else "pile_"+k}))
                if n==0 and claims==1: print("claim shape",json.dumps(cl)[:200],"| score keys",[q for q in before if "score" in q or "total" in q],r[0],str(r[1])[:60])
                rp=go(f"{U}/replay?since=0")
            elif c["phase"]=="claim": time.sleep(.05)
            else:
                hand=[h["id"] for h in c["player"]["hand"]]; rng.shuffle(hand); done=False
                for h in hand:
                    r=note("play",go(U+"/action",{"action_type":"CATS_PLAY_CARD","player_id":me,"card_id":h}))
                    if r[0]==200 and r[1].get("success"): done=True; break
                if not done: ends+=1; break
        ends+=bool(st.get("is_game_over"))
    print("cats claims",claims,"unchanged by looking",same,"changed",diff,"refused piles refused",refused,"ended",ends)
    E={"mtg":["PASS"]*6,"hearthstone":["HS_END_TURN"]*4,"pokemon":["PKM_END_TURN"]*4,"yugioh":["YGO_END_TURN"]*4,"minecraft":["MC_END_TURN"]*4,"finance":["FIN_END_TURN","FIN_PASS_RESPONSE"]*3,"depths":["DEPTHS_END_TURN"]*4,"scp":["SCP_END_TURN"]*4,"clankers":["CLANKERS_END_PHASE"]*6}
    for g,acts in E.items():
        r=note("create "+g,go("/api/match/create",{"game_mode":g,"ai_difficulty":"easy"})); 
        if r[0]!=200: print(g,r); continue
        U,me=f"/api/match/{r[1]['match_id']}",r[1]["player_id"]; got=[note("start "+g,go(U+"/start",{}))[0]]
        for a in acts:
            x=note(f"{g} {a}",go(U+"/action",{"action_type":a,"player_id":me})); got.append((x[0],x[1].get("success") if isinstance(x[1],dict) else None)); got.append(note("state "+g,go(f"{U}/state?player_id={me}"))[0]); note("choice "+g,go(f"{U}/choice?player_id={me}"))
        note("replay",go(U+"/replay")); note("concede",go(f"{U}/concede?player_id={me}",{})); print(g,got)
    out={}
    def table(g):
        rng=random.Random(9); r=note("table "+g,go("/api/table",{"game":g,"seed":5,"level":"hard" if g=="minecraft" else "regular"})); pg=r[1]
        if r[0]!=200: return
        n=0; slow=0; end=time.time()+14; U=f"/api/table/{pg['id']}"
        while time.time()<end and not pg["over"]:
            if pg["turn"]=="you":
                ms=[m["id"] for m in pg["moves"] if not m["why_not"]]; k=rng.choice(ms); note("preview "+g,go(U+"/preview",{"move":k,"at":pg["last"]})); r=note("move "+g,go(U+"/move",{"move":k,"at":pg["last"]})); n+=1
            else: a=time.time(); r=note("look "+g,go(f"{U}?since={pg['last']}&wait=5")); slow=max(slow,time.time()-a)
            if r[0]!=200: break
            pg=r[1]
        out[g]=(n,"over" if pg["over"] else "on","broke" if (pg["over"] or {}).get("broke") else "",round(slow,1))
    th=[threading.Thread(target=table,args=(g,)) for g in "mtg hearthstone pokemon yugioh cats clankers depths scp finance kindling minecraft".split()]
    [x.start() for x in th]; [x.join() for x in th]; print("table (moves, state, broke, longest wait)",out)
    r=note("draft",go("/api/draft",{"seed":2})); print("draft",r[0],"bot-game",note("bot",go("/api/bot-game/start",{"game_mode":"cats"}))[0])
    print("5xx or none:",bad[:8],len(bad),"seconds",round(time.time()-up))
finally:
    p.terminate()
    try: p.wait(8)
    except subprocess.TimeoutExpired: print("did not stop by itself"); p.kill(); p.wait()
    shutil.rmtree(t,ignore_errors=True)
