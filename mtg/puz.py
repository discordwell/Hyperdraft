import sys; sys.path.insert(0,'~/wt/mtg')
import tests.ai.mtg.test_bot_puzzles as T
only=sys.argv[1:] 
for p in T.POSITIONS:
    if only and p["id"] not in only: continue
    try:
        built,a,n,s=T.first_action(p,"hard",0); ok=T.passes(p,built,n)
    except Exception as e:
        import traceback; traceback.print_exc(); ok,a,s=False,None,0
    print("ok  " if ok else "FAIL",p["id"],"=>",a and (a.label or a.id)[:80],round(s,2), "" if ok else "| "+(p.get("why") or p.get("note") or "")[:300])
