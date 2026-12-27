import json,sys,urllib.request,urllib.error,glob,os
B='https://hyperdraft.discordwell.com/api'
for f in sorted(glob.glob('/tmp/live_keep*.json'), key=os.path.getmtime)[-4:]:
    d=json.load(open(f)); print(f)
    for g,w in d.items():
        if 'id' not in w: continue
        try:
            with urllib.request.urlopen(urllib.request.Request(f"{B}/table/{w['id']}?since=99999",headers={'User-Agent':'keep-check'}),timeout=30) as a: p=json.load(a); print('  ',g,w['id'],'ok',p.get('last'),w['last'])
        except urllib.error.HTTPError as e: print('  ',g,w['id'],e.code,e.read()[:90])
