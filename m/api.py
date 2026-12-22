import time,sys,json,urllib.request as u,re
i=sys.argv[1]; g=lambda p,b=None: json.load(u.urlopen(u.Request('http://127.0.0.1:8261/api/table/'+i+p,data=None if b is None else json.dumps(b).encode(),headers={'content-type':'application/json'})))
for r in sys.argv[2:]:
    import time
    for _ in range(40):
        d=g('?since=0')
        if d['turn']=='you': break
        time.sleep(.5)
    m=next((x for x in d['moves'] if re.search(r,x['label'])),None)
    if not m: print('no',r); break
    g('/move',{'move':m['id'],'at':d['last']})
for _ in range(60):
    d=g("?since=0")
    if d["turn"]=="you": break
    time.sleep(.5)
print(d['turn'],[m['label'] for m in d['moves'] if not re.search('top at|Keep prio|Tap ',m['label'])][:14])
