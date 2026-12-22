import json,time,urllib.request as u
def rq(p,b=None):
    r=u.Request('http://127.0.0.1:8261'+p,data=json.dumps(b).encode() if b is not None else None,headers={'content-type':'application/json'}); t=time.time(); d=json.load(u.urlopen(r)); return d,round(time.time()-t,2)
i,_=rq('/api/lay',{"you":{"board":["Island"]*2+["Mountain"]*5+["Artist's Talent","Monument to Endurance"],"hand":["Accumulate Wisdom","Combustion Technique","Shock","Firebending Lesson","Mountain"],"library":["Riverpyre Verge","Gran-Gran","Spirebluff Canal","Island"]*5},"foe":{"board":["Forest"]*6+["Monument to Endurance","Sentinel of the Nameless City"]},"decks":["sc32_2026_02_03_4th_izzet_lessons_netdeck","jeskai_control_netdeck"]})
for w in ('Cast Accum','Choose','Play Mountain','Cast Shock on them'):
    p,t0=rq('/api/table/'+i); m=next(m for m in p['moves'] if m['label'].startswith(w))
    _,t1=rq(f'/api/table/{i}/preview',{'move':m['id'],'at':p['last']}); q,t2=rq(f'/api/table/{i}/move',{'move':m['id'],'at':p['last']})
    print(w,'get',t0,'preview',t1,'move',t2,flush=True)
